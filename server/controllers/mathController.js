const MathExercise = require('../models/MathExercise');
const User = require('../models/User');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Khởi tạo Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateMathExercise = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    const educationLevel = user.educationLevel || 'Lớp 8'; // Mặc định nếu không có

    const prompt = `Bạn là một giáo viên Toán giỏi. Hãy tạo 1 bài tập toán trắc nghiệm ngẫu nhiên phù hợp hoàn toàn với trình độ ${educationLevel}. 
Các công thức toán học PHẢI được viết dưới dạng mã LaTeX chuẩn và bọc trong ký hiệu $...$ (cho inline) hoặc $$...$$ (cho block), ví dụ: $x^2 + 2x = 0$ hoặc $\\frac{a}{b}$. 
Trả về kết quả NGHIÊM NGẶT dưới dạng JSON với cấu trúc chính xác sau:
{
  "topic": "Tên chủ đề (ví dụ: Đại số, Hình học...)",
  "problem": "Nội dung đề bài...",
  "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
  "correctAnswer": "A", 
  "steps": [
    { "title": "Bước 1: ...", "content": "..." },
    { "title": "Bước 2: ...", "content": "..." }
  ]
}
Chỉ trả về chuỗi JSON, không giải thích gì thêm, không bọc trong markdown code block (không dùng \`\`\`json). correctAnswer chỉ là chữ cái A, B, C, hoặc D tương ứng với đáp án đúng trong options.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Xóa các backticks markdown có thể có nếu AI vẫn trả về
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();

    let exerciseData;
    try {
      exerciseData = JSON.parse(text);
    } catch (parseError) {
      console.error('Lỗi khi parse JSON từ Gemini:', text);
      return res.status(500).json({ message: 'Lỗi khi parse kết quả từ AI' });
    }

    // Lưu vào database
    const newExercise = await MathExercise.create({
      userId: user._id,
      educationLevel: educationLevel,
      topic: exerciseData.topic || 'Toán học',
      problem: exerciseData.problem,
      options: exerciseData.options,
      correctAnswer: exerciseData.correctAnswer,
      steps: exerciseData.steps
    });

    res.status(200).json(newExercise);

  } catch (error) {
    console.error('Lỗi khi tạo bài tập toán:', error);
    res.status(500).json({ message: 'Lỗi server khi tạo bài tập toán', error: error.message });
  }
};
