const User = require('../models/User');

exports.getStudentProgress = async (req, res) => {
  try {
    // Tìm tất cả users có role là student hoặc learner
    const students = await User.find({ role: { $in: ['student', 'learner'] } })
      .select('fullname email educationLevel progress xp')
      .sort({ createdAt: -1 });

    // Format dữ liệu trước khi trả về
    const formattedStudents = students.map(student => {
      const p = student.progress || {};
      let accuracy = 0;
      if (p.totalQuestions && p.totalQuestions > 0) {
        accuracy = Math.round((p.correctAnswers / p.totalQuestions) * 100);
      }

      return {
        _id: student._id,
        fullname: student.fullname,
        email: student.email,
        educationLevel: student.educationLevel || 'Chưa cập nhật',
        wordsLearned: p.wordsLearned || 0,
        accuracy: accuracy,
        totalSessions: p.totalSessions || 0,
        xp: student.xp || 0,
        currentStreak: p.currentStreak || 0
      };
    });

    res.status(200).json(formattedStudents);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách học viên:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu học viên' });
  }
};
