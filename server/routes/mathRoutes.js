const express = require('express');
const router = express.Router();
const mathController = require('../controllers/mathController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/generate', authMiddleware.protect, mathController.generateMathExercise);

module.exports = router;
