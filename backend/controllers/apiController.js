const fs = require('fs');
const BulkImage = require('../models/BulkImage');
const MissingCase = require('../models/MissingCase');
const faceEmbeddingService = require('../services/faceEmbeddingService');
const pineconeService = require('../services/pineconeService');
const alertService = require('../services/alertService');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to delete local file after processing
const cleanupFile = (path) => {
    try { fs.unlinkSync(path); } catch (e) { console.error('Error deleting file:', e); }
};

// Auth Handlers
exports.signup = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: 'User already exists' });

        const user = new User({ name, email, password, phone });
        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.status(201).json({ token, user: { name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.json({ token, user: { name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.bulkUpload = async (req, res) => {
    try {
        const files = req.files;
        const { uploaderEmail, uploaderPhone, location, source } = req.body;
        const results = [];
        const errors = [];

        if (!files || files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        console.log(`Processing ${files.length} images for bulk upload...`);

        for (const file of files) {
            try {
                // 1. Get Embedding
                const embedding = await faceEmbeddingService.getLocalEmbedding(file.path);

                if (!embedding) {
                    errors.push({ file: file.originalname, error: 'No face detected' });
                    cleanupFile(file.path);
                    continue;
                }

                const imageId = file.filename;
                const pineconeId = `vec_${imageId}`;

                // 2. Store in Pinecone with contact metadata
                const metadata = {
                    image_id: imageId,
                    uploader_email: uploaderEmail || 'Anonymous',
                    uploader_phone: uploaderPhone || 'Unknown',
                    source: source || 'Bulk Upload',
                    location: location || 'Unknown',
                    uploaded_at: new Date().toISOString()
                };

                await pineconeService.upsertVector(pineconeId, embedding, metadata);

                // 3. Store in MongoDB
                const newImage = new BulkImage({
                    image_id: imageId,
                    pinecone_vector_id: pineconeId,
                    source: metadata.source,
                    location: metadata.location,
                    uploaderEmail: metadata.uploader_email,
                    uploaderPhone: metadata.uploader_phone,
                    filePath: file.path
                });
                await newImage.save();

                results.push({ file: file.originalname, status: 'Success', id: imageId });

                // 4. FUTURE ALERT LOGIC: Check if this new image matches any existing "MissingCase"
                const activeCases = await MissingCase.find({ status: 'ACTIVE' });
                for (const mCase of activeCases) {
                    const confidence = await faceEmbeddingService.compareEmbeddings(embedding, mCase.embedding_reference);

                    if (confidence > 0.8) { // 80% Match Threshold
                        console.log(`[ALERT] Future Match Found! Case: ${mCase.case_id} matched ${imageId} with ${confidence.toFixed(2)} confidence.`);

                        // Send Alert to the person who was searching
                        await alertService.sendMatchAlert(mCase.user_email, {
                            confidence,
                            location: metadata.location,
                            uploaderEmail: metadata.uploader_email,
                            uploaderPhone: metadata.uploader_phone,
                            source: metadata.source,
                            imageUrl: `http://localhost:5000/uploads/${imageId}`
                        });

                        // Optionally mark case as matched
                        mCase.status = 'MATCHED';
                        await mCase.save();
                    }
                }

            } catch (err) {
                console.error(`Error processing ${file.originalname}:`, err);
                errors.push({ file: file.originalname, error: 'Processing Failed' });
            }
        }

        res.json({ message: 'Bulk upload completed', results, errors });

    } catch (error) {
        console.error('Bulk Upload Error:', error);
        res.status(500).json({ message: 'Server Error during bulk upload' });
    }
};

exports.searchMissing = async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ message: 'No image uploaded' });

        console.log(`Searching for missing person: ${file.originalname}`);

        // 1. Get Embedding
        const embedding = await faceEmbeddingService.getLocalEmbedding(file.path);
        if (!embedding) {
            cleanupFile(file.path);
            return res.status(400).json({ message: 'No face detected in image' });
        }

        // 2. Query Pinecone
        const searchResults = await pineconeService.queryVector(embedding, 5); // Top 5

        // 3. Process matches (Include uploader details)
        const matches = searchResults.matches.map(match => ({
            image_id: match.metadata.image_id,
            confidence: match.score,
            source: match.metadata.source,
            location: match.metadata.location,
            uploaderEmail: match.metadata.uploader_email,
            uploaderPhone: match.metadata.uploader_phone,
            imageUrl: `http://localhost:5000/uploads/${match.metadata.image_id}`
        }));

        // 4. Send Email Alert if strong match found
        const topMatch = matches[0];
        const userEmail = req.body.email; // From Search.jsx input

        if (topMatch && topMatch.confidence > 0.8 && userEmail) {
            console.log(`Strong match found (${(topMatch.confidence * 100).toFixed(1)}%). Sending alert to ${userEmail}...`);
            alertService.sendMatchAlert(userEmail, topMatch);
        } else if (userEmail) {
            // Save as an active case for future alerts if no STRONG match is found
            console.log(`No strong match for ${userEmail}. Saving case for future matching...`);
            const newCase = new MissingCase({
                case_id: `case_${Date.now()}`,
                user_email: userEmail,
                embedding_reference: embedding,
                image_path: file.path
            });
            await newCase.save();
        }

        res.json({ matches });

    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ message: 'Server Error during search' });
    }
};

