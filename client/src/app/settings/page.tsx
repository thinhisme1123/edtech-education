"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { UserCircle, Mail, BookOpen, Target, Save, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { AuthGuard } from "@/components/AuthGuard";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

const mainLevels = [
  { id: "Cấp 1", title: "Cấp 1" },
  { id: "Cấp 2", title: "Cấp 2" },
  { id: "Cấp 3", title: "Cấp 3" },
  { id: "Đại học / Sinh viên", title: "Đại học / Sinh viên" },
  { id: "Người đi làm", title: "Người đi làm" },
];

const subGrades: Record<string, string[]> = {
  "Cấp 1": ["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"],
  "Cấp 2": ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"],
  "Cấp 3": ["Lớp 10", "Lớp 11", "Lớp 12"],
};

const learningGoals = [
  { id: "Giao tiếp thực tế", title: "Giao tiếp thực tế" },
  { id: "Lấy lại căn bản", title: "Lấy lại căn bản" },
  { id: "Nâng cao từ vựng", title: "Nâng cao từ vựng" },
  { id: "Luyện thi", title: "Luyện thi" },
];

export default function Settings() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [mainLevel, setMainLevel] = useState<string | null>(null);
  const [specificGrade, setSpecificGrade] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.educationLevel) {
        const level = user.educationLevel;
        if (["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"].includes(level)) {
          setMainLevel("Cấp 1");
          setSpecificGrade(level);
        } else if (["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"].includes(level)) {
          setMainLevel("Cấp 2");
          setSpecificGrade(level);
        } else if (["Lớp 10", "Lớp 11", "Lớp 12"].includes(level)) {
          setMainLevel("Cấp 3");
          setSpecificGrade(level);
        } else {
          setMainLevel(level);
          setSpecificGrade(null);
        }
      }
      if (user.learningGoal) setSelectedGoal(user.learningGoal);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalEducationLevel = specificGrade || mainLevel;
    if (!finalEducationLevel || !selectedGoal) {
      toast.error("Vui lòng chọn đầy đủ Trình độ và Mục tiêu học tập.");
      return;
    }
    if (["Cấp 1", "Cấp 2", "Cấp 3"].includes(mainLevel as string) && !specificGrade) {
      toast.error("Vui lòng chọn lớp cụ thể.");
      return;
    }

    setIsSubmitting(true);
    try {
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

      setAuth(data.user, token as string);
      toast.success("Cập nhật thông tin thành công!");
      router.push("/home");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="max-w-4xl mx-auto py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Cài đặt tài khoản</h1>
            <p className="text-slate-600">Quản lý thông tin cá nhân và cá nhân hóa lộ trình học tập của bạn.</p>
          </div>

          <div className="grid gap-8">
            {/* Card 1: Thông tin cá nhân */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="p-8 border border-slate-100 shadow-sm bg-white rounded-2xl">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                  <div className="p-2 bg-primary-50 text-primary-600 rounded-lg">
                    <UserCircle className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Thông tin cá nhân</h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Họ và tên</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <UserCircle className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-900 font-medium">{user?.fullname || 'Chưa cập nhật'}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Email</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <Mail className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-900 font-medium">{user?.email || 'Chưa cập nhật'}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Card 2: Hồ sơ học tập */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="p-8 border border-slate-100 shadow-sm bg-white rounded-2xl">
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
                  <div className="p-2 bg-accent-50 text-accent-600 rounded-lg">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Hồ sơ học tập</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Trình độ hiện tại */}
                  <div>
                    <label className="flex items-center gap-2 text-base font-bold text-slate-900 mb-4">
                      <BookOpen className="w-5 h-5 text-slate-400" />
                      Trình độ hiện tại
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {mainLevels.map((level) => {
                        const isSelected = mainLevel === level.id;
                        return (
                          <button
                            key={level.id}
                            type="button"
                            onClick={() => {
                              setMainLevel(level.id);
                              setSpecificGrade(null);
                            }}
                            className={`relative p-4 rounded-xl text-left transition-all duration-200 border-2 ${
                              isSelected
                                ? "border-primary-500 bg-primary-50 shadow-sm"
                                : "border-slate-100 bg-white hover:border-primary-200 hover:bg-slate-50"
                            }`}
                          >
                            <span className={`block font-medium ${isSelected ? "text-primary-700" : "text-slate-700"}`}>
                              {level.title}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-primary-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {/* Render Specific Grade if needed */}
                    <AnimatePresence>
                      {mainLevel && subGrades[mainLevel] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          className="overflow-hidden"
                        >
                          <label className="block text-sm font-medium text-slate-500 mb-3">
                            Chọn lớp học cụ thể
                          </label>
                          <div className="flex flex-wrap gap-3">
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
                  </div>

                  {/* Mục tiêu học tập */}
                  <div>
                    <label className="flex items-center gap-2 text-base font-bold text-slate-900 mb-4">
                      <Target className="w-5 h-5 text-slate-400" />
                      Mục tiêu học tập
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {learningGoals.map((goal) => {
                        const isSelected = selectedGoal === goal.id;
                        return (
                          <button
                            key={goal.id}
                            type="button"
                            onClick={() => setSelectedGoal(goal.id)}
                            className={`relative p-4 rounded-xl text-center transition-all duration-200 border-2 ${
                              isSelected
                                ? "border-primary-500 bg-primary-50 shadow-sm"
                                : "border-slate-100 bg-white hover:border-primary-200 hover:bg-slate-50"
                            }`}
                          >
                            <span className={`block font-medium text-sm ${isSelected ? "text-primary-700" : "text-slate-700"}`}>
                              {goal.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nút lưu */}
                  <div className="pt-6 mt-8 border-t border-slate-100 flex justify-end">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="gap-2 px-8"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                          Đang lưu...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Lưu thay đổi
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
