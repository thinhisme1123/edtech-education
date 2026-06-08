"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsCards, StatsData } from "@/components/StatsCards";
import { DailyChallenge } from "@/components/DailyChallenge";
import { ProgressChart } from "@/components/ProgressChart";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuthStore } from "@/store/authStore";

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  const [statsData, setStatsData] = useState<StatsData>({
    wordsLearned: 0,
    currentStreak: 0,
    totalSessions: 0,
    accuracy: 0,
    xp: 0,
    level: 1,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/progress", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error("Lỗi API");
        const data = await res.json();
        setStatsData(data);
      } catch (error) {
        console.error("Lỗi khi tải thống kê:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchStats();
    }
  }, [token]);

  return (
    <AuthGuard>
      <DashboardLayout>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Xin chào, {user?.fullname} 👋</h1>
          {isLoading ? (
            <div className="h-6 w-64 bg-slate-200 animate-pulse rounded mt-2"></div>
          ) : (
            <p className="text-slate-600">Bạn đang trong chuỗi {statsData.currentStreak} ngày. Tiếp tục phát huy!</p>
          )}
        </div>

        <StatsCards statsData={statsData} isLoading={isLoading} />

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <DailyChallenge />
          </div>
          <div className="lg:col-span-1">
            <ProgressChart />
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
