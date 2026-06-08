const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware.protect, progressController.getDashboardStats);
router.post('/add-xp', authMiddleware.protect, progressController.addXP);
router.get('/leaderboard', authMiddleware.protect, progressController.getLeaderboard);
router.get('/weekly', authMiddleware.protect, progressController.getWeeklyProgress);

module.exports = router;
