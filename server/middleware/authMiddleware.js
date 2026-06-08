const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Bạn chưa đăng nhập. Vui lòng đăng nhập để truy cập.' });
    }

    // Xác thực token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Kiểm tra xem user có còn tồn tại không
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({ message: 'Người dùng thuộc về token này không còn tồn tại.' });
    }

    // Cấp quyền truy cập
    req.user = currentUser;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
};

exports.verifyTeacher = async (req, res, next) => {
  try {
    if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
      next();
    } else {
      res.status(403).json({ message: 'Bạn không có quyền truy cập trang này' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xác thực quyền' });
  }
};
