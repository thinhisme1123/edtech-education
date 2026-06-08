const express = require('express');
const router = express.Router();
const vocabController = require('../controllers/vocabController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/daily', authMiddleware.protect, vocabController.getDailyVocabulary);
router.get('/quiz', authMiddleware.protect, vocabController.getQuizQuestions);
router.post('/review', authMiddleware.protect, vocabController.submitReview);

module.exports = router;
