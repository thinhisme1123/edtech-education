const User = require('../models/User');

exports.getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    const { wordsLearned, currentStreak, totalSessions, correctAnswers, totalQuestions } = user.progress || {};

    let accuracy = 0;
    if (totalQuestions && totalQuestions > 0) {
      accuracy = Math.round((correctAnswers / totalQuestions) * 100);
    }

    res.status(200).json({
      wordsLearned: wordsLearned || 0,
      currentStreak: currentStreak || 0,
      totalSessions: totalSessions || 0,
      accuracy,
      xp: user.xp || 0,
      level: user.level || 1,
      badges: user.badges || [],
    });
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu thống kê:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu thống kê' });
  }
};

exports.addXP = async (req, res) => {
  try {
    const { correctAnswers = 0, streak = 0 } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    const xpEarned = (correctAnswers * 10) + (streak * 5);
    const newTotalXP = (user.xp || 0) + xpEarned;
    const newLevel = Math.floor(Math.sqrt(newTotalXP / 100)) + 1;
    
    const leveledUp = newLevel > (user.level || 1);

    user.xp = newTotalXP;
    user.level = newLevel;
    
    if (!user.progress) {
        user.progress = { wordsLearned: 0, currentStreak: 0, totalSessions: 0, correctAnswers: 0, totalQuestions: 0, lastActiveDate: null };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (user.progress.lastActiveDate) {
        const lastActive = new Date(user.progress.lastActiveDate);
        lastActive.setHours(0, 0, 0, 0);

        if (lastActive.getTime() === yesterday.getTime()) {
            user.progress.currentStreak += 1;
        } else if (lastActive.getTime() < yesterday.getTime()) {
            user.progress.currentStreak = 1;
        }
        // If lastActive is today, keep streak unchanged
    } else {
        user.progress.currentStreak = 1;
    }

    user.progress.lastActiveDate = new Date();
    user.progress.totalSessions += 1;

    await user.save();

    res.status(200).json({
      xpEarned,
      totalXP: newTotalXP,
      level: newLevel,
      leveledUp
    });
  } catch (error) {
    console.error('Lỗi khi thêm XP:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật XP' });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await User.find({})
      .sort({ xp: -1 })
      .limit(10)
      .select('fullname xp level educationLevel');

    const currentUser = await User.findById(req.user._id);
    const currentUserRank = await User.countDocuments({ xp: { $gt: currentUser.xp || 0 } }) + 1;

    res.status(200).json({
      leaderboard,
      currentUserRank
    });
  } catch (error) {
    console.error('Lỗi khi lấy bảng xếp hạng:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy bảng xếp hạng' });
  }
};

exports.getWeeklyProgress = async (req, res) => {
  try {
    // Để cho mục đích demo, chúng ta sẽ trả về mock data dựa trên xu hướng học tập
    // Trong thực tế, bạn sẽ query từ một collection như SessionLogs hoặc ActivityLogs
    
    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const currentDayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday
    
    // Xoay mảng để ngày hiện tại ở cuối
    const adjustedDays = [];
    for (let i = 6; i >= 0; i--) {
      const idx = (currentDayIndex - i + 7) % 7;
      adjustedDays.push(idx === 0 ? 'CN' : `T${idx + 1}`);
    }

    const mockData = adjustedDays.map((day, index) => {
      // Giả lập xu hướng tăng dần về cuối tuần
      const baseXP = 50 + (index * 20);
      const randomVariance = Math.floor(Math.random() * 40) - 20; // -20 to +20
      const xp = Math.max(0, baseXP + randomVariance);
      
      const accuracy = Math.min(100, Math.max(60, 75 + Math.floor(Math.random() * 20)));

      return {
        day,
        xp,
        accuracy
      };
    });

    res.status(200).json(mockData);
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu theo tuần:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu theo tuần' });
  }
};
