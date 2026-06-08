const User = require('../models/User');
const jwt = require('jsonwebtoken');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

exports.register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Kiểm tra xem email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    // Tạo user mới (map fullName từ frontend -> fullname của model)
    const newUser = await User.create({
      fullname: fullName,
      email,
      password,
    });

    res.status(201).json({
      message: 'Đăng ký thành công',
      user: {
        id: newUser._id,
        fullname: newUser.fullname,
        email: newUser.email,
        role: newUser.role,
        xp: newUser.xp || 0,
        level: newUser.level || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Đã có lỗi xảy ra', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Kiểm tra user có tồn tại không
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Email không tồn tại' });
    }

    // Kiểm tra mật khẩu
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Sai mật khẩu' });
    }

    // Tạo token
    const token = signToken(user._id);

    res.status(200).json({
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
        educationLevel: user.educationLevel,
        learningGoal: user.learningGoal,
        xp: user.xp || 0,
        level: user.level || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Đã có lỗi xảy ra', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }
    res.status(200).json({
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
        educationLevel: user.educationLevel,
        learningGoal: user.learningGoal,
        xp: user.xp || 0,
        level: user.level || 1,
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Đã có lỗi xảy ra', error: error.message });
  }
};

exports.updateOnboarding = async (req, res) => {
  try {
    const { educationLevel, learningGoal } = req.body;
    
    // req.user is populated by the authMiddleware (protect)
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { educationLevel, learningGoal },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Cập nhật thông tin thành công',
      user: {
        id: updatedUser._id,
        fullname: updatedUser.fullname,
        email: updatedUser.email,
        role: updatedUser.role,
        educationLevel: updatedUser.educationLevel,
        learningGoal: updatedUser.learningGoal,
        xp: updatedUser.xp || 0,
        level: updatedUser.level || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Đã có lỗi xảy ra', error: error.message });
  }
};
