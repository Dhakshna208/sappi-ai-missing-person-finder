const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function fullCleanup() {
    console.log('🚀 STARTING SYSTEM RESET...');

    try {
        // 1. CLEAN LOCAL IMAGES
        const uploadDir = path.join(__dirname, 'uploads');
        const files = fs.readdirSync(uploadDir);
        let deletedFiles = 0;
        for (const file of files) {
            if (file !== '.gitkeep') {
                fs.unlinkSync(path.join(uploadDir, file));
                deletedFiles++;
            }
        }
        console.log(`✅ Cleared ${deletedFiles} images from /uploads`);

        // 2. CLEAN MONGODB
        await mongoose.connect(process.env.MONGO_URI);
        const BulkImage = require('./models/BulkImage');
        const MissingCase = require('./models/MissingCase');

        const bulkRes = await BulkImage.deleteMany({});
        const caseRes = await MissingCase.deleteMany({});
        console.log(`✅ Cleared MongoDB: ${bulkRes.deletedCount} images, ${caseRes.deletedCount} cases.`);

        // 3. CLEAN PINECONE
        const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
        const index = pc.index(process.env.PINECONE_INDEX_NAME);
        await index.deleteAll();
        console.log('✅ Cleared all AI Vectors from Pinecone.');

        console.log('\n✨ SYSTEM RESET COMPLETE. Your database is now fresh!');
        process.exit(0);

    } catch (error) {
        console.error('❌ CLEANUP ERROR:', error.message);
        process.exit(1);
    }
}

fullCleanup();
