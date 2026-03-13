const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const apiController = require('../controllers/apiController');

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Ensure this directory exists
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

const authMiddleware = require('../middleware/authMiddleware');

// Routes
router.post('/signup', apiController.signup);
router.post('/login', apiController.login);
router.post('/bulk-upload', upload.array('images', 20), apiController.bulkUpload); // Limit 20 at a time
router.post('/search-missing', authMiddleware, upload.single('image'), apiController.searchMissing);


module.exports = router;
