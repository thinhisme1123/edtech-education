const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/students', authMiddleware.protect, authMiddleware.verifyTeacher, teacherController.getStudentProgress);

module.exports = router;
