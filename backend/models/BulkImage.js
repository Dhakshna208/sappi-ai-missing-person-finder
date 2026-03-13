const mongoose = require('mongoose');

const BulkImageSchema = new mongoose.Schema({
    image_id: { type: String, required: true, unique: true },
    pinecone_vector_id: { type: String, required: true },
    source: { type: String, default: 'Bulk Upload' },
    location: { type: String, default: 'Unknown' },
    uploaderEmail: { type: String },
    uploaderPhone: { type: String },
    uploaded_at: { type: Date, default: Date.now },
    filePath: { type: String } // Path to the local file
});


module.exports = mongoose.model('BulkImage', BulkImageSchema);
