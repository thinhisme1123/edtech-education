"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { BookOpen, Backpack, GraduationCap, Briefcase, Target, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { AuthGuard } from "@/components/AuthGuard";

const mainLevels = [
  { id: "Cấp 1", title: "Cấp 1", subtitle: "Lớp 1 - 5", icon: BookOpen },
  { id: "Cấp 2", title: "Cấp 2", subtitle: "Lớp 6 - 9", icon: Backpack },
  { id: "Cấp 3", title: "Cấp 3", subtitle: "Lớp 10 - 12", icon: GraduationCap },
  { id: "Đại học / Sinh viên", title: "Đại học / Sinh viên", subtitle: "Bậc Đại học", icon: Briefcase },
  { id: "Người đi làm", title: "Người đi làm", subtitle: "Mục tiêu công việc", icon: Target },
];

const subGrades: Record<string, string[]> = {
  "Cấp 1": ["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"],
  "Cấp 2": ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"],
  "Cấp 3": ["Lớp 10", "Lớp 11", "Lớp 12"],
};

const learningGoals = [
  { id: "Giao tiếp", title: "Giao tiếp", icon: Target },
  { id: "Lấy gốc", title: "Lấy gốc", icon: BookOpen },
  { id: "Nâng cao", title: "Nâng cao", icon: GraduationCap },
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [mainLevel, setMainLevel] = useState<string | null>(null);
  const [specificGrade, setSpecificGrade] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setAuth = useAuthStore((state) => state.setAuth);
  const token = useAuthStore((state) => state.token);

  const handleNext = () => {
    if (step < 2) setStep(step + 1);
    else handleSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    const finalEducationLevel = specificGrade || mainLevel;
    if (!finalEducationLevel || !selectedGoal) return;
    setIsSubmitting(true);
    try {
      // Vì là endpoint PUT, nhưng hàm helper hiện tại apiPost dùng cho mọi request.
      // Cần chắc chắn apiPost hỗ trợ hoặc tạo thêm logic gửi kèm Token (sẽ gọi fetch trực tiếp ở đây)
      const res = await fetch("http://localhost:5000/api/auth/onboarding", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          educationLevel: finalEducationLevel,
          learningGoal: selectedGoal
        })
      });

      if (!res.ok) {
        let errorMsg = 'Lỗi máy chủ hoặc API không tồn tại (404)';
        try {
          const errorData = await res.json();
          errorMsg = errorData.message || errorMsg;
        } catch (e) {
          // Bỏ qua lỗi parse JSON nếu server trả về HTML
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();

      // Update Zustand
      setAuth(data.user, token as string);
      toast.success("Thiết lập thành công! Đang chuyển đến bảng điều khiển...");
      router.push("/home");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Progress Bar */}
          <div className="flex gap-2 mb-12">
            {[1, 2].map((i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                  i <= step ? "bg-primary-500" : "bg-slate-200"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-slate-900 mb-3">Bạn đang học lớp mấy?</h2>
                  <p className="text-slate-600">Thông tin này giúp chúng tôi tạo ra bài học cá nhân hóa cho bạn.</p>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {mainLevels.map((level) => {
                    const Icon = level.icon;
                    const isSelected = mainLevel === level.id;
                    
                    return (
                      <Card
                        key={level.id}
                        onClick={() => {
                          setMainLevel(level.id);
                          setSpecificGrade(null);
                        }}
                        className={`cursor-pointer transition-all ${
                          isSelected 
                            ? "border-primary-500 ring-2 ring-primary-500 ring-offset-2 bg-primary-50" 
                            : "hover:border-primary-200 hover:shadow-md"
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                          isSelected ? "bg-primary-500 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{level.title}</h3>
                        <p className="text-sm text-slate-500">{level.subtitle}</p>
                      </Card>
                    );
                  })}
                </div>

                {/* Specific Grade Selection */}
                <AnimatePresence>
                  {mainLevel && subGrades[mainLevel] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden"
                    >
                      <label className="block text-sm font-medium text-slate-500 mb-3 text-center sm:text-left">
                        Chọn lớp học cụ thể
                      </label>
                      <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                        {subGrades[mainLevel].map((grade) => {
                          const isGradeSelected = specificGrade === grade;
                          return (
                            <button
                              key={grade}
                              type="button"
                              onClick={() => setSpecificGrade(grade)}
                              className={`px-5 py-2.5 rounded-xl font-medium transition-colors border-2 ${
                                isGradeSelected
                                  ? "border-primary-500 bg-primary-500 text-white"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-primary-300"
                              }`}
                            >
                              {grade}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-slate-900 mb-3">Mục tiêu học tập của bạn là gì?</h2>
                  <p className="text-slate-600">Chọn định hướng mà bạn muốn cải thiện.</p>
                </div>
                
                <div className="grid sm:grid-cols-3 gap-4">
                  {learningGoals.map((goal) => {
                    const Icon = goal.icon;
                    const isSelected = selectedGoal === goal.id;
                    return (
                      <Card
                        key={goal.id}
                        onClick={() => setSelectedGoal(goal.id)}
                        className={`cursor-pointer text-center flex flex-col items-center justify-center py-8 transition-all ${
                          isSelected
                            ? "border-primary-500 ring-2 ring-primary-500 ring-offset-2 bg-primary-50"
                            : "hover:border-primary-200 hover:shadow-md"
                        }`}
                      >
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${
                          isSelected ? "bg-primary-500 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                          <Icon className="w-7 h-7" />
                        </div>
                        <h3 className="font-bold text-slate-900">{goal.title}</h3>
                      </Card>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mt-12 pt-8 border-t border-slate-200">
            <Button variant="ghost" onClick={handleBack} className="gap-2" disabled={step === 1}>
              <ArrowLeft className="w-4 h-4" /> Quay lại
            </Button>
            <Button 
              variant="primary" 
              onClick={handleNext} 
              disabled={
                (step === 1 && (!mainLevel || (["Cấp 1", "Cấp 2", "Cấp 3"].includes(mainLevel) && !specificGrade))) || 
                (step === 2 && !selectedGoal) || 
                isSubmitting
              }
              className="gap-2 min-w-[140px]"
            >
              {isSubmitting ? (
                <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
              ) : step === 2 ? "Hoàn tất" : "Tiếp tục"} 
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
