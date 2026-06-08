"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { ArrowLeft, Trophy, RotateCw, Zap, Mic } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

interface WordRecord {
  _id: string;
  word: string;
  pronunciation: string;
  definition: string;
  example: string;
}

// Flashcard Component extracted to maintain its own motion values and drag state securely
const Flashcard = ({ 
  currentWord, 
  isFlipped, 
  setIsFlipped, 
  onSwipe, 
  exitDirection 
}: { 
  currentWord: WordRecord; 
  isFlipped: boolean; 
  setIsFlipped: (val: boolean | ((prev: boolean) => boolean)) => void; 
  onSwipe: (dir: number) => void;
  exitDirection: number;
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const rightBadgeOpacity = useTransform(x, [0, 50, 100], [0, 0.5, 1]);
  const leftBadgeOpacity = useTransform(x, [0, -50, -100], [0, 0.5, 1]);

  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setIsSpeechSupported(false);
      }
    }
  }, []);

  const handleMicClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Ngăn lật thẻ
    if (!isSpeechSupported) {
      toast.error("Trình duyệt của bạn không hỗ trợ tính năng thu âm.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
      const targetWord = currentWord.word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

      if (transcript === targetWord) {
        toast.success("Phát âm chuẩn xác! 🎉");
        setIsFlipped(true); // Lật thẻ nếu đúng
      } else {
        toast.error(`Bạn đọc là: '${transcript}'. Hãy thử lại nhé! 🤔`);
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech') {
        toast.error("Có lỗi xảy ra khi thu âm. Hãy thử lại.");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 150;
    if (info.offset.x > threshold) {
      onSwipe(1); // Swipe Right - Easy
    } else if (info.offset.x < -threshold) {
      onSwipe(-1); // Swipe Left - Hard
    }
  };

  return (
    <motion.div
      className="relative w-full aspect-[3/4] cursor-pointer"
      custom={exitDirection}
      initial={{ scale: 0.9, opacity: 0, y: 50 }}
      animate={{ scale: 1, opacity: 1, y: 0, x: 0, rotate: 0 }}
      exit={(direction) => ({
        x: direction === 1 ? 500 : direction === -1 ? -500 : 0,
        opacity: 0,
        rotate: direction === 1 ? 20 : direction === -1 ? -20 : 0,
        transition: { duration: 0.2 }
      })}
      style={{ x, rotate, perspective: 1000 }}
      drag={isFlipped ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.05 }}
    >
      <motion.div
        className="w-full h-full relative"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6 }}
        onTap={() => setIsFlipped(prev => !prev)}
      >
        {/* Mặt trước */}
        <Card 
          className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center p-8 text-center shadow-xl border border-slate-100 rounded-3xl"
          style={{ backfaceVisibility: "hidden" }}
        >
          <h2 className="text-5xl font-extrabold text-slate-900 mb-6">{currentWord.word}</h2>
          <p className="text-2xl text-slate-500 font-medium bg-slate-50 px-6 py-2 rounded-2xl">{currentWord.pronunciation}</p>
          
          <div className="mt-8 flex flex-col items-center relative z-20">
            <motion.button
              onClick={handleMicClick}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`relative flex items-center justify-center w-16 h-16 rounded-full transition-colors ${
                isListening ? 'bg-red-500 text-white shadow-lg shadow-red-500/40' : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
              } ${!isSpeechSupported && 'opacity-50 cursor-not-allowed'}`}
            >
              <Mic className="w-8 h-8 relative z-10" />
              {isListening && (
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-red-500"
                  animate={{
                    scale: [1, 1.5, 2],
                    opacity: [1, 0.5, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
            </motion.button>
            <p className="mt-3 text-sm text-slate-400 font-medium h-4">
              {isListening ? "Đang lắng nghe..." : "Bấm để luyện phát âm"}
            </p>
          </div>

          <div className="absolute bottom-10 animate-bounce text-primary-500 flex flex-col items-center gap-2 text-sm font-bold bg-primary-50 px-6 py-3 rounded-full pointer-events-none">
            <RotateCw className="w-5 h-5" /> LẬT THẺ ĐỂ NHỚ TỪ
          </div>
        </Card>

        {/* Mặt sau */}
        <Card 
          className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center p-8 text-center shadow-xl border border-slate-100 rounded-3xl"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <motion.div 
            className="absolute top-8 left-8 border-4 border-green-500 text-green-500 rounded-xl px-4 py-2 font-black text-2xl rotate-[-15deg] pointer-events-none"
            style={{ opacity: rightBadgeOpacity }}
          >
            ĐÃ THUỘC
          </motion.div>
          <motion.div 
            className="absolute top-8 right-8 border-4 border-red-500 text-red-500 rounded-xl px-4 py-2 font-black text-2xl rotate-[15deg] pointer-events-none"
            style={{ opacity: leftBadgeOpacity }}
          >
            KHÓ NHỚ
          </motion.div>

          <h3 className="text-4xl font-bold text-primary-600 mb-8">{currentWord.definition}</h3>
          <div className="bg-slate-50 p-6 rounded-2xl text-slate-600 italic font-medium w-full text-lg border border-slate-100">
            "{currentWord.example}"
          </div>
          
          <div className="absolute bottom-8 w-full px-8 flex justify-between text-xs font-bold text-slate-400">
            <span>← VUỐT TRÁI (KHÓ)</span>
            <span>VUỐT PHẢI (DỄ) →</span>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default function PracticePage() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);
  
  const [words, setWords] = useState<WordRecord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [exitDirection, setExitDirection] = useState(0);
  
  const [correctCount, setCorrectCount] = useState(0);
  const [xpResult, setXpResult] = useState<{ earned: number, newLevel: number, leveledUp: boolean } | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('dailyVocab');
    if (stored) {
      setWords(JSON.parse(stored));
    } else {
      router.push('/home');
    }
  }, [router]);

  useEffect(() => {
    if (words.length > 0 && currentIndex >= words.length && !isFinished) {
      handleFinishSession();
    }
  }, [currentIndex, words, isFinished]);

  const handleFinishSession = async () => {
    setIsFinished(true);
    try {
      const res = await fetch("http://localhost:5000/api/progress/add-xp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          correctAnswers: correctCount,
          streak: 1 // Example simple streak
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setXpResult({ earned: data.xpEarned, newLevel: data.level, leveledUp: data.leveledUp });
        updateUser({ xp: data.totalXP, level: data.level });
        
        toast.success(`Bạn nhận được +${data.xpEarned} XP!`, {
          icon: <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
        });
        
        if (data.leveledUp) {
          toast.success(`Chúc mừng! Bạn đã thăng lên cấp ${data.level}!`, {
            duration: 5000,
            icon: <Trophy className="w-5 h-5 text-amber-500" />
          });
        }
      }
    } catch (error) {
      console.error("Lỗi khi cộng XP:", error);
    }
  };

  const submitReview = async (isCorrect: boolean) => {
    const currentWord = words[currentIndex];
    if (!currentWord) return;
    try {
      await fetch("http://localhost:5000/api/vocabulary/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          wordId: currentWord._id,
          isCorrect
        })
      });
    } catch (err) {
      console.error("Lỗi khi nộp kết quả review:", err);
    }
  };

  const handleSwipe = (direction: number) => {
    // direction: 1 for Easy (Right), -1 for Hard (Left)
    setExitDirection(direction);
    submitReview(direction === 1);
    
    if (direction === 1) {
      setCorrectCount(prev => prev + 1);
    }
    
    // Immediate state update correctly triggers AnimatePresence unmount
    // and wait mode automatically holds the next card until exit completes.
    setCurrentIndex(prev => prev + 1);
    setIsFlipped(false);
  };

  if (isFinished) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-sm border border-slate-100"
        >
          <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Tuyệt vời!</h2>
          <p className="text-slate-600 mb-6">Bạn đã hoàn thành tất cả từ vựng hôm nay.</p>
          
          {xpResult && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-8"
            >
              <div className="flex items-center justify-center gap-2 mb-1 text-amber-600 font-bold text-xl">
                <Zap className="w-6 h-6 fill-amber-500 text-amber-500" />
                +{xpResult.earned} XP
              </div>
              <p className="text-sm text-amber-700">Điểm kinh nghiệm nhận được</p>
            </motion.div>
          )}

          <Button className="w-full py-6 font-bold" onClick={() => router.push('/home')}>
            Quay về Trang chủ
          </Button>
        </motion.div>
      </div>
    );
  }

  if (words.length === 0) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-hidden">
      <div className="p-4 flex items-center bg-white border-b border-slate-100 z-10 relative">
        <button onClick={() => router.push('/home')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 mx-6 bg-slate-100 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-primary-500 h-full transition-all duration-300 rounded-full"
            style={{ width: `${(currentIndex / words.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-lg">
          {Math.min(currentIndex + 1, words.length)} / {words.length}
        </span>
      </div>

      <div className="flex-1 p-4 flex flex-col items-center justify-center max-w-md mx-auto w-full relative z-0">
        <p className="text-slate-500 font-bold mb-6 uppercase tracking-wider text-sm text-center h-5">
          {isFlipped ? "Vuốt trái nếu khó nhớ - Vuốt phải nếu đã thuộc" : "Bấm vào thẻ để xem nghĩa"}
        </p>

        <AnimatePresence mode="wait" custom={exitDirection}>
          {currentIndex < words.length && (
            <Flashcard
              key={currentIndex}
              currentWord={words[currentIndex]}
              isFlipped={isFlipped}
              setIsFlipped={setIsFlipped}
              onSwipe={handleSwipe}
              exitDirection={exitDirection}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
