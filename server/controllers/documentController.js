const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const UserVocabulary = require('../models/UserVocabulary');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.uploadPDFAndGenerate = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng tải lên một file PDF.' });
    }

    // 1. Trích xuất text từ PDF buffer
    const pdfData = await pdfParse(req.file.buffer);
    let extractedText = pdfData.text;

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ message: 'Không tìm thấy chữ trong file PDF này.' });
    }

    // Cắt text nếu quá dài (lấy 15000 ký tự đầu tiên)
    if (extractedText.length > 15000) {
      extractedText = extractedText.substring(0, 15000);
    }

    // 2. Gửi text cho Gemini để trích xuất flashcard
    const prompt = `Bạn là chuyên gia giáo dục. Hãy đọc đoạn văn bản sau và trích xuất ra 10 từ vựng quan trọng nhất HOẶC 10 khái niệm cốt lõi nhất. Trả về kết quả NGHIÊM NGẶT dưới dạng mảng JSON với cấu trúc giống Flashcard:
[
  { "word": "Tên khái niệm/Từ vựng", "pronunciation": "Phát âm (nếu có) hoặc loại từ", "definition": "Định nghĩa ngắn gọn, dễ hiểu", "example": "Ví dụ minh họa" }
]
Không giải thích gì thêm, không bọc trong markdown code block (không dùng \`\`\`json).

Văn bản:
${extractedText}`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    let textResult = result.response.text();

    // Làm sạch kết quả JSON
    textResult = textResult.replace(/```json/gi, '').replace(/```/g, '').trim();

    let flashcards;
    try {
      flashcards = JSON.parse(textResult);
    } catch (parseError) {
      console.error('Lỗi khi parse JSON từ Gemini:', textResult);
      return res.status(500).json({ message: 'Lỗi định dạng dữ liệu từ AI.' });
    }

    if (!Array.isArray(flashcards)) {
      return res.status(500).json({ message: 'AI trả về dữ liệu không phải mảng.' });
    }

    // 3. Lưu mảng flashcard vào UserVocabulary
    const newVocabs = flashcards.map(card => ({
      userId: req.user._id,
      word: card.word,
      pronunciation: card.pronunciation || '',
      definition: card.definition || '',
      example: card.example || '',
      difficulty: 'medium',
      interval: 0, // sẵn sàng để học ngay
      repetition: 0,
      easeFactor: 2.5
    }));

    await UserVocabulary.insertMany(newVocabs);

    res.status(200).json({
      message: 'Đã tạo xong bài học từ tài liệu!',
      count: newVocabs.length,
      data: newVocabs
    });

  } catch (error) {
    console.error('Lỗi upload PDF:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi xử lý PDF.' });
  }
};
