import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsCards } from "@/components/StatsCards";
import { DailyChallenge } from "@/components/DailyChallenge";
import { ProgressChart } from "@/components/ProgressChart";

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome back, Jane! 👋</h1>
        <p className="text-slate-600">You're on a 12-day streak. Keep up the great work!</p>
      </div>

      <StatsCards />

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <DailyChallenge />
        </div>
        <div className="lg:col-span-1">
          <ProgressChart />
        </div>
      </div>
    </DashboardLayout>
  );
}
