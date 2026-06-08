const User = require('../models/User');

exports.getNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    const notifications = [];
    const p = user.progress || {};

    if (p.currentStreak > 0) {
      notifications.push({
        id: `streak-${Date.now()}`,
        type: 'streak',
        message: `🔥 Bạn đang có chuỗi ${p.currentStreak} ngày học liên tiếp!`,
        time: new Date().toISOString(),
        read: false
      });
    }

    if (p.wordsLearned > 0) {
      notifications.push({
        id: `words-${Date.now()}`,
        type: 'achievement',
        message: `📚 Bạn đã thuộc ${p.wordsLearned} từ vựng! Cố lên nhé.`,
        time: new Date().toISOString(),
        read: false
      });
    }

    if (user.level > 1) {
      notifications.push({
        id: `level-${Date.now()}`,
        type: 'level',
        message: `🏆 Chúc mừng bạn đã đạt Cấp ${user.level}!`,
        time: new Date().toISOString(),
        read: false
      });
    }

    // Default notification if empty
    if (notifications.length === 0) {
      notifications.push({
        id: `welcome-${Date.now()}`,
        type: 'system',
        message: `👋 Chào mừng bạn đến với Learnify. Hãy bắt đầu học ngay!`,
        time: new Date().toISOString(),
        read: false
      });
    }

    res.status(200).json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy thông báo' });
  }
};
