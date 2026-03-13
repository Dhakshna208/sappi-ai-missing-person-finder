const faceapi = require('face-api.js');
const canvas = require('canvas');
const path = require('path');
const fs = require('fs');

const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

let modelsLoaded = false;

async function loadModels() {
    if (modelsLoaded) return;

    const modelPath = path.join(__dirname, '../models/face-models');

    try {
        console.log('--- FACE-API INITIALIZATION ---');
        console.log('Loading high-accuracy models from:', modelPath);

        // Use SsdMobilenetv1 for highest accuracy (vs TinyFaceDetector)
        await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath);
        await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath);
        await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath);

        modelsLoaded = true;
        console.log('SUCCESS: Face-API models loaded');
    } catch (error) {
        console.error('CRITICAL ERROR: Failed to load Face-API models:', error.message);
        throw error;
    }
}

async function getLocalEmbedding(imagePath) {
    try {
        await loadModels();

        if (!fs.existsSync(imagePath)) {
            console.error('Image path does not exist:', imagePath);
            return null;
        }

        const img = await canvas.loadImage(imagePath);

        // detectSingleFace uses SsdMobilenetv1 by default
        // We set minConfidence to 0.5 to ensure we only get clear faces
        const detection = await faceapi.detectSingleFace(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!detection) {
            console.warn(`[FaceAPI] No face detected in: ${path.basename(imagePath)}`);
            return null;
        }

        // The descriptor is a Float32Array of 128 values
        const descriptor = Array.from(detection.descriptor);

        console.log(`[FaceAPI] Embedding generated successfully. Dimension: ${descriptor.length}`);
        return descriptor;

    } catch (error) {
        console.error('[FaceAPI] Error during embedding extraction:', error.message);
        return null;
    }
}

async function compareEmbeddings(embedding1, embedding2) {
    // Check if embeddings are valid arrays
    if (!embedding1 || !embedding2 || embedding1.length !== embedding2.length) {
        return 0;
    }

    // Calculate Cosine Similarity
    // dotProduct / (magA * magB)
    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < embedding1.length; i++) {
        dotProduct += embedding1[i] * embedding2[i];
        magA += embedding1[i] * embedding1[i];
        magB += embedding2[i] * embedding2[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;

    const similarity = dotProduct / (magA * magB);
    return similarity; // Range -1 to 1. Higher is better.
}

module.exports = { getLocalEmbedding, compareEmbeddings };
