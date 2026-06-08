const UserVocabulary = require('../models/UserVocabulary');
const User = require('../models/User');
const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.getDailyVocabulary = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    // Lấy limit từ query, mặc định là 5
    const limit = parseInt(req.query.limit) || 5;

    // 1. Fetch due words (nextReviewDate <= today)
    const today = new Date();
    const dueWords = await UserVocabulary.find({
      userId,
      nextReviewDate: { $lte: today }
    });

    // 2. Avoid duplicates: get up to 300 recently learned words
    const recentWords = await UserVocabulary.find({ userId })
      .sort({ createdAt: -1 })
      .limit(300)
      .select('word');
    
    const exclusionList = recentWords.map(w => w.word);

    // Check if we already generated words today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const generatedTodayCount = await UserVocabulary.countDocuments({
      userId,
      createdAt: { $gte: todayStart },
      repetition: 1 // Only new words start with repetition 1
    });

    let insertedWords = [];
    
    // Tính toán số từ còn thiếu để đạt mục tiêu `limit`
    const generateCount = limit - generatedTodayCount;

    if (generateCount > 0) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "Chưa cấu hình API Key AI." });
      }
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const prompt = `
Bạn là một chuyên gia giáo dục. Hãy tạo một danh sách ĐÚNG ${generateCount} từ vựng Tiếng Anh cốt lõi phù hợp nhất cho người học ở trình độ [${user.educationLevel}] với mục tiêu học tập là [${user.learningGoal || 'Giao tiếp'}].
KHÔNG ĐƯỢC chứa các từ sau đây: ${exclusionList.join(', ')}.

Trả về KẾT QUẢ NGHIÊM NGẶT DƯỚI DẠNG JSON MẢNG CHỨA CÁC OBJECT. Không bao gồm markdown hay bất kỳ ký tự nào khác.
Cấu trúc JSON yêu cầu:
[
  {
    "word": "từ vựng",
    "pronunciation": "/phiên âm/",
    "definition": "giải nghĩa Tiếng Việt ngắn gọn",
    "example": "câu ví dụ tiếng Anh có chứa từ đó",
    "difficulty": "Dễ"
  }
]
`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      
      let newWordsData = [];
      try {
        newWordsData = JSON.parse(cleanText);
      } catch (parseError) {
        console.error('Lỗi parse JSON:', cleanText);
        return res.status(500).json({ message: 'Lỗi parse dữ liệu từ AI' });
      }

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const newDocs = newWordsData.map(item => ({
        userId,
        word: item.word,
        pronunciation: item.pronunciation,
        definition: item.definition,
        example: item.example,
        difficulty: item.difficulty || 'Trung bình',
        nextReviewDate: tomorrow,
        interval: 1,
        repetition: 1,
        easeFactor: 2.5
      }));

      await UserVocabulary.insertMany(newDocs);
    }
    
    // Sau khi đã tạo thêm (nếu cần), truy vấn tất cả từ mới sinh ra hôm nay
    insertedWords = await UserVocabulary.find({
      userId,
      createdAt: { $gte: todayStart },
      repetition: 1
    }).limit(limit); // Trả về tối đa theo limit đã chọn

    res.status(200).json({
      dueWords,
      newWords: insertedWords
    });

  } catch (error) {
    console.error('Lỗi API vocabulary/daily:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy từ vựng' });
  }
};

exports.submitReview = async (req, res) => {
  try {
    const { wordId, isCorrect } = req.body;
    const wordRecord = await UserVocabulary.findOne({ _id: wordId, userId: req.user._id });
    
    if (!wordRecord) {
      return res.status(404).json({ message: 'Không tìm thấy từ vựng' });
    }

    // SM-2 logic simplified for Right/Wrong
    // If correct -> Quality = 4. If wrong -> Quality = 1
    const quality = isCorrect ? 4 : 1;
    let { interval, repetition, easeFactor } = wordRecord;
    const initialRepetition = repetition;

    if (quality < 3) {
      // User got it wrong -> Reset repetition
      repetition = 0;
      interval = 1;
    } else {
      if (repetition === 0) {
        interval = 1;
      } else if (repetition === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetition += 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    wordRecord.interval = interval;
    wordRecord.repetition = repetition;
    wordRecord.easeFactor = easeFactor;
    
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);
    wordRecord.nextReviewDate = nextDate;

    await wordRecord.save();

    // Update user stats progress correctAnswers/totalQuestions
    const user = await User.findById(req.user._id);
    if (user) {
        if (!user.progress) {
            user.progress = { wordsLearned: 0, currentStreak: 0, totalSessions: 0, correctAnswers: 0, totalQuestions: 0, lastActiveDate: new Date() };
        }
        user.progress.totalQuestions += 1;
        if (isCorrect) {
            user.progress.correctAnswers += 1;
        }
        // Update wordsLearned roughly (if first time correct)
        // If it's the first time they see the word and correct
        if (initialRepetition === 1 && isCorrect) {
            user.progress.wordsLearned += 1;
        }
        await user.save();
    }

    res.status(200).json({ message: 'Cập nhật thành công', wordRecord });
  } catch (error) {
    console.error('Lỗi API vocabulary/review:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật đánh giá' });
  }
};

// API Endpoint sinh câu hỏi Trắc nghiệm tiếng Anh
exports.getQuizQuestions = async (req, res) => {
  try {
    const userId = req.user._id;

    // Lấy tối đa 10 từ vựng đã học (repetition > 0)
    const learnedWords = await UserVocabulary.find({ userId, repetition: { $gt: 0 } })
      .limit(10);

    if (!learnedWords || learnedWords.length === 0) {
      return res.status(400).json({ message: "Bạn cần học thêm từ vựng trước khi có thể luyện tập trắc nghiệm." });
    }

    // Dummy definitions phòng trường hợp user có quá ít từ vựng trong CSDL để làm đáp án sai
    const dummyDefinitions = [
      "Quả táo", "Chạy bộ", "Xinh đẹp", "Trời mưa", "Máy tính", "Quyển sách", "Con mèo", "Uống nước"
    ];

    // Lấy tất cả nghĩa từ CSDL của người dùng này để làm kho đáp án sai
    const allUserWords = await UserVocabulary.find({ userId }).select('definition');
    const allDefinitions = allUserWords.map(w => w.definition).concat(dummyDefinitions);

    const questions = learnedWords.map(word => {
      const correctDef = word.definition;
      
      // Chọn 3 đáp án sai ngẫu nhiên
      let incorrectOptions = allDefinitions.filter(def => def !== correctDef);
      // Xáo trộn đáp án sai
      incorrectOptions = incorrectOptions.sort(() => 0.5 - Math.random()).slice(0, 3);

      const options = [correctDef, ...incorrectOptions].sort(() => 0.5 - Math.random());

      return {
        id: word._id,
        question: word.word,
        pronunciation: word.pronunciation,
        options: options,
        correctAnswer: correctDef
      };
    });

    res.status(200).json(questions);
  } catch (error) {
    console.error('Lỗi sinh câu hỏi trắc nghiệm:', error);
    res.status(500).json({ message: 'Lỗi server khi sinh bài tập' });
  }
};
