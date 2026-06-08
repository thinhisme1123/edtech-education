"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuthStore } from "@/store/authStore";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { toast } from "sonner";
import { CheckCircle2, XCircle, ChevronRight, Zap, RefreshCw, Calculator } from "lucide-react";

interface MathStep {
  _id?: string;
  title: string;
  content: string;
}

interface MathExercise {
  _id: string;
  topic: string;
  problem: string;
  options: string[];
  correctAnswer: string;
  steps: MathStep[];
}

export default function MathPracticePage() {
  const token = useAuthStore((state) => state.token);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [exercise, setExercise] = useState<MathExercise | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const fetchMathExercise = async () => {
    setIsLoading(true);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowSolution(false);
    setExercise(null);
    
    try {
      const res = await fetch("http://localhost:5000/api/math/generate", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Lỗi khi tải bài tập");
      const data = await res.json();
      setExercise(data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải bài tập Toán mới. Vui lòng thử lại!");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMathExercise();
    }
  }, [token]);

  const handleSelectAnswer = async (option: string) => {
    if (selectedAnswer) return; // Prevent multiple selections

    const optionLetter = option.split(".")[0].trim();
    setSelectedAnswer(optionLetter);
    
    const isAnsCorrect = optionLetter === exercise?.correctAnswer;
    setIsCorrect(isAnsCorrect);

    if (isAnsCorrect) {
      // Award XP
      try {
        const res = await fetch("http://localhost:5000/api/progress/add-xp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            correctAnswers: 1,
            streak: 0 
          })
        });
        
        if (res.ok) {
          const data = await res.json();
          updateUser({ xp: data.totalXP, level: data.level });
          toast.success(`Chính xác! Bạn nhận được +${data.xpEarned} XP!`, {
            icon: <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
          });
        }
      } catch (err) {
        console.error("Lỗi cộng XP", err);
      }
    } else {
      toast.error("Rất tiếc, chưa chính xác. Bạn có thể xem lại lời giải chi tiết nhé.");
    }
  };

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="max-w-3xl mx-auto pb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="w-8 h-8 text-primary-600" />
                Học Toán Cùng AI
              </h1>
              <p className="text-slate-600 mt-1">Các bài tập được tự động tạo dựa trên trình độ của bạn</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center min-h-[400px]"
              >
                <RefreshCw className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                <p className="text-lg font-medium text-slate-600">Đang tạo bài tập phù hợp...</p>
              </motion.div>
            ) : exercise ? (
              <motion.div
                key="exercise"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="p-8 mb-8 border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-primary-100 text-primary-700 px-4 py-1 rounded-bl-xl font-medium text-sm">
                    {exercise.topic}
                  </div>
                  
                  <div className="mb-8 mt-2 text-lg text-slate-800">
                    <MarkdownRenderer content={exercise.problem} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {exercise.options.map((opt, i) => {
                      const letter = opt.split(".")[0].trim();
                      const isSelected = selectedAnswer === letter;
                      const isTargetCorrect = exercise.correctAnswer === letter;
                      
                      let btnStateClasses = "bg-white border-slate-200 text-slate-700 hover:border-primary-300 hover:bg-slate-50";
                      
                      if (selectedAnswer) {
                        if (isTargetCorrect) {
                          btnStateClasses = "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500";
                        } else if (isSelected && !isCorrect) {
                          btnStateClasses = "bg-red-50 border-red-500 text-red-800 opacity-70 ring-1 ring-red-500";
                        } else {
                          btnStateClasses = "bg-white border-slate-200 text-slate-400 opacity-50";
                        }
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => handleSelectAnswer(opt)}
                          disabled={selectedAnswer !== null}
                          className={`w-full text-left p-6 rounded-xl border-2 transition-all duration-300 text-lg flex items-center justify-between ${btnStateClasses}`}
                        >
                          <div className="flex-1">
                            <MarkdownRenderer content={opt} className="!text-current" />
                          </div>
                          
                          {selectedAnswer && isTargetCorrect && (
                            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 ml-4" />
                          )}
                          {selectedAnswer && isSelected && !isCorrect && (
                            <XCircle className="w-6 h-6 text-red-500 shrink-0 ml-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </Card>

                <AnimatePresence>
                  {selectedAnswer && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex gap-4 items-center justify-center"
                    >
                      {!isCorrect && !showSolution && (
                        <Button 
                          variant="outline"
                          onClick={() => setShowSolution(true)}
                          className="px-6 py-3 border-orange-200 text-orange-600 hover:bg-orange-50 font-bold"
                        >
                          Xem lời giải chi tiết
                        </Button>
                      )}
                      
                      <Button 
                        onClick={fetchMathExercise}
                        className="px-6 py-3 font-bold"
                      >
                        Tiếp tục bài khác <ChevronRight className="ml-2 w-5 h-5" />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showSolution && exercise.steps && exercise.steps.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8"
                    >
                      <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">i</span>
                        Lời giải chi tiết
                      </h3>
                      
                      <div className="space-y-4">
                        {exercise.steps.map((step, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.2 }}
                            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
                          >
                            <h4 className="font-bold text-primary-600 mb-3">{step.title}</h4>
                            <div className="text-slate-700">
                              <MarkdownRenderer content={step.content} />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
