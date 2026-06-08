"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Target, Zap, Search, Eye } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Card } from "@/components/Card";

interface StudentProgress {
  _id: string;
  fullname: string;
  email: string;
  educationLevel: string;
  wordsLearned: number;
  accuracy: number;
  totalSessions: number;
  xp: number;
  currentStreak: number;
}

export default function TeacherDashboard() {
  const token = useAuthStore((state) => state.token);
  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/teacher/students", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setStudents(data);
        }
      } catch (error) {
        console.error("Lỗi khi tải danh sách học viên:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchStudents();
    }
  }, [token]);

  const filteredStudents = students.filter(student => 
    student.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.educationLevel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStudents = students.length;
  const avgAccuracy = totalStudents > 0 
    ? Math.round(students.reduce((acc, s) => acc + s.accuracy, 0) / totalStudents)
    : 0;
  const totalSessions = students.reduce((acc, s) => acc + s.totalSessions, 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Tổng quan Học viên</h1>
        <p className="text-slate-600 mt-1">Theo dõi tiến độ học tập và quản lý học viên trên hệ thống</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div variants={itemVariants}>
              <Card className="p-6 flex items-center gap-4 border-l-4 border-l-primary-500">
                <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Tổng số Học viên</p>
                  <p className="text-2xl font-bold text-slate-900">{totalStudents}</p>
                </div>
              </Card>
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <Card className="p-6 flex items-center gap-4 border-l-4 border-l-emerald-500">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Độ chính xác Trung bình</p>
                  <p className="text-2xl font-bold text-slate-900">{avgAccuracy}%</p>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="p-6 flex items-center gap-4 border-l-4 border-l-amber-500">
                <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Tổng Lượt học</p>
                  <p className="text-2xl font-bold text-slate-900">{totalSessions}</p>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Student Table Section */}
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-slate-900">Danh sách Học viên</h2>
                
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm tên, lớp..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 rounded-lg py-2 pl-10 pr-4 text-sm transition-all outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-100">
                      <th className="p-4 font-medium">Họ và tên</th>
                      <th className="p-4 font-medium">Cấp học</th>
                      <th className="p-4 font-medium">Từ vựng đã học</th>
                      <th className="p-4 font-medium">Độ chính xác (%)</th>
                      <th className="p-4 font-medium">XP & Chuỗi</th>
                      <th className="p-4 font-medium text-center">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <p className="font-medium text-slate-900">{student.fullname}</p>
                            <p className="text-xs text-slate-500">{student.email}</p>
                          </td>
                          <td className="p-4 text-slate-600">{student.educationLevel}</td>
                          <td className="p-4 text-slate-600 font-medium">{student.wordsLearned}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className={`font-medium ${student.accuracy >= 80 ? 'text-emerald-600' : student.accuracy >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                {student.accuracy}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className="text-primary-600 font-bold">{student.xp} XP</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              🔥 {student.currentStreak} ngày
                            </p>
                          </td>
                          <td className="p-4 text-center">
                            <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors inline-flex" title="Xem chi tiết">
                              <Eye className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-500">
                          Không tìm thấy học viên nào phù hợp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>

        </motion.div>
      )}
    </div>
  );
}
