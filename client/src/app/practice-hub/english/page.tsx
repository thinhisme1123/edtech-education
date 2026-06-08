"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { QuizComponent, QuizQuestion } from "@/components/QuizComponent";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/Button";
import { useRouter } from "next/navigation";

export default function EnglishQuizPage() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/vocabulary/quiz", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.message || "Lỗi tải câu hỏi trắc nghiệm");
        }

        setQuestions(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchQuestions();
    }
  }, [token]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
          <p className="text-slate-500 font-medium animate-pulse">Đang chuẩn bị câu hỏi...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Không thể tải bài tập</h2>
          <p className="text-slate-600 mb-8">{error}</p>
          <Button onClick={() => router.push('/practice-hub')} variant="outline" className="w-full">
            Quay lại Practice Hub
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <QuizComponent 
      title="Trắc nghiệm Từ vựng" 
      questions={questions} 
      onComplete={(score, total) => {
        // Có thể gọi API để lưu lại điểm số nếu muốn mở rộng
        console.log(`Đạt ${score}/${total}`);
      }}
    />
  );
}
