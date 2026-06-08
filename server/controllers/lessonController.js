const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.generateLesson = async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("FATAL ERROR: GEMINI_API_KEY is missing from .env file.");
      return res.status(500).json({ message: "Lỗi hệ thống: Chưa cấu hình khóa API AI." });
    }
    const genAI = new GoogleGenerativeAI(apiKey);

    const { educationLevel, learningGoal } = req.body;

    if (!educationLevel) {
      return res.status(400).json({ message: 'Vui lòng cung cấp educationLevel' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Cấu trúc prompt chi tiết để yêu cầu kết quả JSON
    const prompt = `
Bạn là một chuyên gia giáo dục. Hãy tạo một danh sách 3 từ vựng Tiếng Anh cốt lõi phù hợp nhất cho người học ở trình độ [${educationLevel}] với mục tiêu học tập là [${learningGoal || 'Giao tiếp'}].

Trả về KẾT QUẢ NGHIÊM NGẶT DƯỚI DẠNG JSON với cấu trúc mảng 'words'. Không bao gồm markdown hay bất kỳ chữ nào khác.
Cấu trúc JSON yêu cầu:
{
  "words": [
    {
      "word": "từ vựng",
      "pronunciation": "/phiên âm/",
      "definition": "giải nghĩa tiếng Anh đơn giản",
      "example": "câu ví dụ tiếng Anh có chứa từ đó",
      "difficulty": "Dễ" // (chọn Dễ, Trung bình, hoặc Khó)
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Loại bỏ markdown code block nếu có
    const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      const jsonData = JSON.parse(cleanText);
      res.status(200).json(jsonData);
    } catch (parseError) {
      console.error('Lỗi parse JSON:', cleanText);
      res.status(500).json({ message: 'Lỗi parse dữ liệu từ AI', raw: cleanText });
    }

  } catch (error) {
    console.error('Gemini Error:', error);
    res.status(500).json({ message: 'Lỗi khi gọi API Gemini', error: error.message });
  }
};
