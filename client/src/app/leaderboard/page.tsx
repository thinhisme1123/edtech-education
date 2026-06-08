"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Crown, Star, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuthStore } from "@/store/authStore";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

interface LeaderboardUser {
  _id: string;
  fullname: string;
  xp: number;
  level: number;
  educationLevel: string;
}

interface LeaderboardResponse {
  leaderboard: LeaderboardUser[];
  currentUserRank: number;
}

export default function LeaderboardPage() {
  const token = useAuthStore((state) => state.token);
  const currentUser = useAuthStore((state) => state.user);

  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:5000/api/progress/leaderboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Lỗi khi tải bảng xếp hạng");
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchLeaderboard();
    }
  }, [token]);

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-6 h-6 text-amber-500 fill-amber-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-slate-400 fill-slate-300" />;
    if (index === 2) return <Medal className="w-6 h-6 text-orange-600 fill-orange-400" />;
    return <span className="text-slate-500 font-bold text-lg w-6 text-center">{index + 1}</span>;
  };

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Bảng Xếp Hạng</h1>
            <p className="text-slate-600">Top 10 học viên xuất sắc nhất</p>
          </div>

          <Card className="overflow-hidden border border-slate-200 shadow-sm">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 grid grid-cols-12 gap-4 text-sm font-semibold text-slate-500">
              <div className="col-span-2 sm:col-span-1 text-center">Hạng</div>
              <div className="col-span-6 sm:col-span-5">Học viên</div>
              <div className="col-span-4 hidden sm:block text-center">Trình độ</div>
              <div className="col-span-4 sm:col-span-2 text-right">Điểm XP</div>
            </div>

            <div className="divide-y divide-slate-100 relative min-h-[300px]">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10"
                  >
                    <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4" />
                    <p className="text-sm text-slate-500">Đang tải bảng xếp hạng...</p>
                  </motion.div>
                ) : error ? (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-20 text-red-500"
                  >
                    <AlertCircle className="w-12 h-12 mb-4" />
                    <p className="font-medium text-center mb-4">{error}</p>
                    <Button variant="ghost" onClick={fetchLeaderboard} className="text-primary-600 hover:bg-primary-50">
                      Thử lại
                    </Button>
                  </motion.div>
                ) : data?.leaderboard.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-slate-500"
                  >
                    <Star className="w-12 h-12 text-slate-300 mb-4" />
                    <p className="font-medium">Chưa có dữ liệu xếp hạng</p>
                  </motion.div>
                ) : (
                  data?.leaderboard.map((user, index) => {
                    const isCurrentUser = user._id === currentUser?.id;
                    return (
                      <motion.div
                        layout
                        key={user._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 transition-colors ${
                          isCurrentUser ? "bg-primary-50 hover:bg-primary-50" : ""
                        }`}
                      >
                        <div className="col-span-2 sm:col-span-1 flex justify-center">
                          {getRankIcon(index)}
                        </div>
                        <div className="col-span-6 sm:col-span-5 flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                            index === 0 ? "bg-gradient-to-r from-amber-400 to-amber-500" :
                            index === 1 ? "bg-gradient-to-r from-slate-300 to-slate-400" :
                            index === 2 ? "bg-gradient-to-r from-orange-400 to-orange-500" :
                            "bg-gradient-to-r from-primary-400 to-primary-500"
                          }`}>
                            {user.fullname.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className={`font-semibold ${isCurrentUser ? "text-primary-700" : "text-slate-900"}`}>
                              {user.fullname}
                              {isCurrentUser && <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-bold">Bạn</span>}
                            </p>
                            <p className="text-xs text-slate-500 hidden sm:block">Cấp {user.level || 1}</p>
                          </div>
                        </div>
                        <div className="col-span-4 hidden sm:flex items-center justify-center">
                          <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                            {user.educationLevel || "Chưa xác định"}
                          </span>
                        </div>
                        <div className="col-span-4 sm:col-span-2 text-right">
                          <span className="font-bold text-slate-900">{user.xp || 0}</span>
                          <span className="text-xs text-slate-500 ml-1">XP</span>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
            
            {data && data.currentUserRank > 10 && (
              <div className="bg-primary-50 px-6 py-4 border-t border-primary-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 font-bold text-sm">
                    {currentUser?.fullname.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-primary-700">Bạn đang ở hạng {data.currentUserRank}</p>
                    <p className="text-xs text-primary-600">Cố gắng thêm chút nữa để vào Top 10 nhé!</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-primary-700">{currentUser?.xp || 0}</span>
                  <span className="text-xs text-primary-600 ml-1">XP</span>
                </div>
              </div>
            )}
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
