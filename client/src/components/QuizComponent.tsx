"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ArrowRight, Trophy } from "lucide-react";
import { Button } from "./Button";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "./DashboardLayout";

export interface QuizQuestion {
  id: string;
  question: string;
  pronunciation?: string;
  options: string[];
  correctAnswer: string;
}

interface QuizComponentProps {
  title: string;
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}

export function QuizComponent({ title, questions, onComplete }: QuizComponentProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);

    if (option === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      handleNext();
    }, 1500);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      if (onComplete) {
        onComplete(score + (selectedAnswer === currentQuestion.correctAnswer ? 1 : 0), questions.length);
      }
    }
  };

  if (isFinished) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto py-12 flex flex-col items-center justify-center min-h-[60vh]">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full bg-white rounded-3xl p-10 text-center shadow-xl shadow-slate-200/50 border border-slate-100"
          >
            <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Hoàn thành bài tập!</h2>
            <p className="text-lg text-slate-600 mb-8">Bạn trả lời đúng <span className="font-bold text-primary-600">{score}/{questions.length}</span> câu.</p>
            
            <Button className="w-full py-6 font-bold text-lg" onClick={() => router.push('/practice-hub')}>
              Quay về Practice Hub
            </Button>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  if (!currentQuestion) return null;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <div className="text-sm font-bold text-primary-600 bg-primary-50 px-4 py-2 rounded-xl">
            Câu {currentIndex + 1} / {questions.length}
          </div>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
          <div className="p-8 text-center bg-slate-50 border-b border-slate-100">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">{currentQuestion.question}</h2>
            {currentQuestion.pronunciation && (
              <span className="text-xl text-slate-500 font-medium px-4 py-1 bg-white rounded-full shadow-sm">{currentQuestion.pronunciation}</span>
            )}
          </div>

          <div className="p-8 grid gap-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              
              let btnClass = "bg-white text-slate-700 border-slate-200 hover:border-primary-400 hover:bg-primary-50";
              
              if (isAnswered) {
                if (isCorrect) {
                  btnClass = "bg-emerald-50 text-emerald-700 border-emerald-500 font-bold z-10 scale-[1.02] shadow-md shadow-emerald-500/20";
                } else if (isSelected && !isCorrect) {
                  btnClass = "bg-red-50 text-red-700 border-red-400 opacity-80";
                } else {
                  btnClass = "bg-white text-slate-400 border-slate-100 opacity-50";
                }
              }

              return (
                <motion.button
                  key={idx}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  onClick={() => handleSelect(option)}
                  disabled={isAnswered}
                  className={`w-full text-left p-6 rounded-2xl border-2 transition-all flex items-center justify-between text-lg font-medium ${btnClass}`}
                >
                  {option}
                  {isAnswered && isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500" />}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
