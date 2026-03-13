const mongoose = require('mongoose');

const MissingCaseSchema = new mongoose.Schema({
    case_id: { type: String, required: true, unique: true },
    user_email: { type: String, required: true },
    embedding_reference: { type: Array, required: true }, // Store embedding locally or ref
    image_path: { type: String },
    status: { type: String, enum: ['ACTIVE', 'MATCHED'], default: 'ACTIVE' },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MissingCase', MissingCaseSchema);
