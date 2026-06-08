"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Loader2, Calculator, CheckCircle2, XCircle, ChevronRight, BrainCircuit, Lightbulb, AlertCircle } from "lucide-react";
import { Button } from "@/components/Button";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import 'katex/dist/katex.min.css';
import { toast } from "sonner";

interface MathStep {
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
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  
  const [exercise, setExercise] = useState<MathExercise | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const fetchMathProblem = async () => {
    setIsLoading(true);
    setError(null);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setShowSteps(false);

    try {
      const res = await fetch("http://localhost:5000/api/math/generate", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Lỗi khi sinh bài tập toán.");
      }

      setExercise(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMathProblem();
    }
  }, [token]);

  const handleSelectAnswer = (option: string) => {
    if (isAnswered || !exercise) return;
    
    setSelectedAnswer(option);
    setIsAnswered(true);

    const isCorrect = option.startsWith(exercise.correctAnswer);
    
    if (isCorrect) {
      toast.success("Tuyệt vời! Bạn đã trả lời đúng.", {
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />
      });
    } else {
      toast.error("Rất tiếc! Đáp án chưa chính xác.", {
        icon: <XCircle className="w-5 h-5 text-red-500" />
      });
    }

    // Tự động hiện lời giải sau 1 giây
    setTimeout(() => {
      setShowSteps(true);
    }, 1000);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[70vh]">
          <div className="relative w-24 h-24 mb-8">
            <motion.div 
              className="absolute inset-0 border-4 border-amber-200 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
              className="absolute inset-2 border-4 border-amber-400 rounded-full border-t-transparent"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-amber-500">
              <BrainCircuit className="w-10 h-10 animate-pulse" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">AI đang thiết kế bài toán</h2>
          <p className="text-slate-500 font-medium max-w-sm text-center">Hệ thống đang phân tích trình độ và sinh ra một thử thách Toán học dành riêng cho bạn...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !exercise) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Không thể tạo bài tập</h2>
          <p className="text-slate-600 mb-8">{error || "Đã có lỗi xảy ra."}</p>
          <Button onClick={fetchMathProblem} className="w-full">
            Thử lại
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-8 px-4 pb-24">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Thử thách Toán học</h1>
              <p className="text-sm font-medium text-amber-600">Chủ đề: {exercise.topic}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => router.push('/practice-hub')}>
            Thoát
          </Button>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          {/* Đề bài */}
          <div className="p-8 bg-slate-50 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Câu hỏi</h3>
            <div className="prose prose-slate max-w-none text-xl font-medium text-slate-800">
              <ReactMarkdown 
                remarkPlugins={[remarkMath]} 
                rehypePlugins={[rehypeKatex]}
              >
                {exercise.problem}
              </ReactMarkdown>
            </div>
          </div>

          {/* Đáp án */}
          <div className="p-8 grid sm:grid-cols-2 gap-4 bg-white">
            {exercise.options.map((option, idx) => {
              const isCorrectOption = option.startsWith(exercise.correctAnswer);
              const isSelectedOption = selectedAnswer === option;
              
              let btnClass = "bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50";
              
              if (isAnswered) {
                if (isCorrectOption) {
                  btnClass = "bg-emerald-50 text-emerald-800 border-emerald-500 font-bold z-10 shadow-md shadow-emerald-500/20";
                } else if (isSelectedOption && !isCorrectOption) {
                  btnClass = "bg-red-50 text-red-800 border-red-400 opacity-90";
                } else {
                  btnClass = "bg-white text-slate-400 border-slate-100 opacity-50";
                }
              }

              return (
                <motion.button
                  key={idx}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  onClick={() => handleSelectAnswer(option)}
                  disabled={isAnswered}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between text-lg ${btnClass}`}
                >
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {option}
                    </ReactMarkdown>
                  </div>
                  {isAnswered && isCorrectOption && <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 ml-4" />}
                  {isAnswered && isSelectedOption && !isCorrectOption && <XCircle className="w-6 h-6 text-red-500 shrink-0 ml-4" />}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Lời giải chi tiết */}
        <AnimatePresence>
          {showSteps && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-primary-50 rounded-3xl p-8 border border-primary-100 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Lightbulb className="w-48 h-48" />
              </div>

              <div className="flex items-center gap-2 mb-6 text-primary-700">
                <Lightbulb className="w-6 h-6" />
                <h3 className="text-xl font-bold">Lời giải chi tiết từ AI Tutor</h3>
              </div>
              
              <div className="space-y-6 relative z-10">
                {exercise.steps.map((step, idx) => (
                  <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-primary-100/50">
                    <h4 className="font-bold text-slate-900 mb-2">{step.title}</h4>
                    <div className="prose prose-slate max-w-none text-slate-600">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {step.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center">
                <Button onClick={fetchMathProblem} className="px-8 py-4 font-bold text-lg rounded-full shadow-lg shadow-primary-500/30">
                  Làm câu tiếp theo <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
