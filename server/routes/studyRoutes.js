const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload-pdf', authMiddleware.protect, upload.single('file'), documentController.uploadPDFAndGenerate);

module.exports = router;
