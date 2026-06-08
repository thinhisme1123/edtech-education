"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, AlertCircle, Play } from "lucide-react";
import { Card } from "./Card";
import { Button } from "./Button";
import { useAuthStore } from "@/store/authStore";

export function DailyChallenge() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  
  const [selectedGoal, setSelectedGoal] = useState<number>(5);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDaily = async () => {
    if (!user?.educationLevel || !token) {
      setError("Vui lòng cập nhật thông tin học tập trong mục Cài đặt hoặc Onboarding.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:5000/api/vocabulary/daily?limit=${selectedGoal}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Lỗi tạo bài học AI");
      
      // Save for practice page to use
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('dailyVocab', JSON.stringify([...(data.dueWords || []), ...(data.newWords || [])]));
      }

      // Automatically route to practice page
      router.push('/practice');

    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const goals = [5, 10, 15, 20];

  return (
    <Card className="relative overflow-hidden border-t-4 border-t-primary-500 h-full flex flex-col min-h-[300px]">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Sparkles className="w-24 h-24 text-primary-500" />
      </div>
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-500" />
            AI Vocabulary Challenge
          </h2>
          <p className="text-sm text-slate-500">Trình độ: {user?.educationLevel || 'Chưa cập nhật'}</p>
        </div>
      </div>

      <div className="space-y-4 flex-1 relative z-10 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-4"
            >
              <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
              <p className="text-sm text-slate-500 animate-pulse">Đang thiết kế lộ trình {selectedGoal} từ hôm nay cho bạn...</p>
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex flex-col items-center justify-center gap-2 text-red-500"
            >
              <AlertCircle className="w-10 h-10 mb-2" />
              <p className="text-sm font-medium text-center">{error}</p>
              <Button variant="ghost" size="sm" onClick={() => setError(null)} className="mt-2 text-primary-600 hover:bg-primary-50">
                Thử lại
              </Button>
            </motion.div>
          ) : (
            <motion.div key="selection" className="text-center">
               <h3 className="text-slate-700 font-semibold mb-6">Mục tiêu hôm nay của bạn là bao nhiêu từ?</h3>
               <div className="flex justify-center gap-3">
                  {goals.map(goal => (
                    <button
                      key={goal}
                      onClick={() => setSelectedGoal(goal)}
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold transition-all ${
                        selectedGoal === goal 
                          ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30 scale-110' 
                          : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {goal}
                    </button>
                  ))}
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {!isLoading && !error && (
        <Button 
          className="w-full mt-8 relative z-10 gap-2 font-bold py-6 text-lg" 
          onClick={fetchDaily}
        >
          <Play className="w-5 h-5 fill-current" />
          Tạo bài học & Bắt đầu
        </Button>
      )}
    </Card>
  );
}
