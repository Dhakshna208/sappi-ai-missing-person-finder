const { Pinecone } = require('@pinecone-database/pinecone');

let pinecone;
let indexReady = false;

async function initPinecone() {
    if (!process.env.PINECONE_API_KEY) {
        throw new Error('MISSING PINECONE_API_KEY in .env');
    }

    if (!pinecone) {
        console.log('[Pinecone] Creating client instance...');
        pinecone = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY,
        });
    }

    const indexName = process.env.PINECONE_INDEX_NAME || 'missing-person-index';

    if (!indexReady) {
        try {
            console.log('--- PINECONE INITIALIZATION ---');
            console.log(`[Pinecone] Checking for index: ${indexName}`);

            const listResponse = await pinecone.listIndexes();
            const indexesArray = Array.isArray(listResponse) ? listResponse : listResponse.indexes;
            const indexExists = (indexesArray || []).some(idx => idx.name === indexName);

            if (!indexExists) {
                console.log(`[Pinecone] Index not found. Creating new index: ${indexName} (128d, cosine)`);
                await pinecone.createIndex({
                    name: indexName,
                    dimension: 128, // Matches face-api.js ResNet-34
                    metric: 'cosine',
                    spec: {
                        serverless: {
                            cloud: 'aws',
                            region: 'us-east-1', // Adjust if needed
                        },
                    },
                });
                console.log('[Pinecone] SUCCESS: Index creation triggered');
                // Wait for index to be ready
                await new Promise(resolve => setTimeout(resolve, 3000));
            } else {
                console.log('[Pinecone] SUCCESS: Index found');
            }
            indexReady = true;
        } catch (error) {
            console.error('[Pinecone] Init Error:', error.message);
            if (error.stack) console.error(error.stack);
            throw error; // Re-throw so controller knows it failed
        }
    }
    return pinecone;
}

async function upsertVector(id, vector, metadata) {
    try {
        await initPinecone();
        const indexName = process.env.PINECONE_INDEX_NAME;
        console.log(`[Pinecone] Upserting to index: ${indexName}`);
        const index = pinecone.index(indexName);

        await index.upsert([
            {
                id: id,
                values: vector,
                metadata: metadata
            }
        ]);
        console.log(`[Pinecone] SUCCESS: Upserted ${id}`);
    } catch (error) {
        console.error(`[Pinecone] Upsert Error:`, error.message);
        throw error;
    }
}

async function queryVector(vector, topK = 5) {
    try {
        await initPinecone();
        const indexName = process.env.PINECONE_INDEX_NAME;
        console.log(`[Pinecone] Querying index: ${indexName}`);
        const index = pinecone.index(indexName);

        const queryResponse = await index.query({
            vector: vector,
            topK: topK,
            includeMetadata: true
        });

        return queryResponse;
    } catch (error) {
        console.error(`[Pinecone] Query Error:`, error.message);
        throw error;
    }
}

module.exports = { upsertVector, queryVector };
