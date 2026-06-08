const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.chatWithTutor = async (req, res) => {
  try {
    const { history, message } = req.body;
    
    // Fetch education level from DB
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }
    const educationLevel = user.educationLevel || "Chưa cập nhật cấp học";

    const systemInstruction = `Bạn là Gia sư AI thân thiện trên nền tảng Learnify. Học sinh của bạn đang ở trình độ [${educationLevel}]. Chuyên môn của bạn là Toán học và Tiếng Anh. QUY TẮC TỐI THƯỢNG: KHÔNG BAO GIỜ đưa ra đáp án cuối cùng ngay lập tức. Hãy sử dụng phương pháp Socratic: đặt câu hỏi gợi mở, giải thích từng bước (step-by-step) và khuyến khích học sinh tự suy nghĩ. Sử dụng định dạng Markdown và LaTeX (bọc trong $ hoặc $$) khi viết công thức toán học. Trả lời hoàn toàn bằng tiếng Việt thân thiện, tự nhiên.`;

    // Khởi tạo model với system instructions (sử dụng gemini-2.5-flash theo yêu cầu)
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: systemInstruction 
    });

    // Parse history thành định dạng của Gemini API (role: "user" | "model")
    const formattedHistory = (history || []).map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user',
      parts: [{ text: msg.content || msg.text || "" }],
    }));

    // Bắt đầu chat session với history đã format (không chứa tin nhắn cuối cùng mới nhất nếu frontend chưa chèn vào mảng history)
    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.status(200).json({
      role: 'ai',
      content: text
    });
  } catch (error) {
    console.error("GEMINI API ERROR:", error);
    res.status(500).json({ message: "Lỗi kết nối AI" });
  }
};
