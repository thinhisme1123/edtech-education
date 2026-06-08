"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrainCircuit, Home, Target, TrendingUp, Settings, Menu, X, Bell, Search, LogOut, Trophy, Zap, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { AITutor } from "./AITutor";

const navItems = [
  { name: "Trang chủ", href: "/home", icon: Home },
  { name: "Luyện tập", href: "/practice-hub", icon: Target },
  { name: "Học Toán", href: "/math-practice", icon: BrainCircuit },
  { name: "Bảng xếp hạng", href: "/leaderboard", icon: Trophy },
  { name: "Tiến trình", href: "/dashboard/progress", icon: TrendingUp },
  { name: "Cài đặt", href: "/settings", icon: Settings },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    if (token) {
      fetch('http://localhost:5000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setNotifications(data);
        })
        .catch(err => console.error("Lỗi lấy thông báo:", err));
    }
  }, [token]);

  const handleLogout = () => {
    clearAuth();
    toast.success("Đăng xuất thành công");
    router.push("/auth");
  };

  // Get initials from fullname
  const initials = user?.fullname
    ? user.fullname.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
    : 'U';

  const userLevel = user?.level || 1;
  const userXP = user?.xp || 0;
  const xpForCurrentLevel = Math.pow(userLevel - 1, 2) * 100;
  const xpForNextLevel = Math.pow(userLevel, 2) * 100;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((userXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100)
  );

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center gap-2 border-b border-slate-100">
        <BrainCircuit className="w-8 h-8 text-primary-600" />
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-500">
          Learnify
        </span>
      </div>
      <nav className="p-4 space-y-1 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-primary-600" : "text-slate-400"}`} />
              {item.name}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute left-0 w-1 h-8 bg-primary-600 rounded-r-full"
                />
              )}
            </Link>
          );
        })}
        {(user?.role === 'teacher' || user?.role === 'admin') && (
          <Link
            href="/teacher"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors mt-4 border border-dashed border-primary-200 ${
              pathname === '/teacher'
                ? "bg-primary-50 text-primary-700 font-medium"
                : "text-primary-600 hover:bg-primary-50"
            }`}
          >
            <Users className={`w-5 h-5 ${pathname === '/teacher' ? "text-primary-600" : "text-primary-400"}`} />
            Quản lý Học viên
            {pathname === '/teacher' && (
              <motion.div
                layoutId="activeTab"
                className="absolute left-0 w-1 h-8 bg-primary-600 rounded-r-full"
              />
            )}
          </Link>
        )}
      </nav>
      <div className="p-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-accent-400 to-accent-500 flex items-center justify-center text-white font-bold">
            {initials}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-slate-900 truncate">{user?.fullname || 'User'}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{user?.role === 'learner' ? 'Học viên' : 'Giáo viên'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Đăng xuất"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 fixed h-full z-10">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white z-50 flex flex-col lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 max-w-xl hidden sm:flex items-center ml-4 lg:ml-0">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm kiếm chủ đề, bài tập..."
                className="w-full bg-slate-100 border-transparent focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 rounded-xl py-2 pl-10 pr-4 text-sm transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            {/* XP Progress Bar */}
            <div className="hidden md:flex items-center gap-3 bg-slate-100 p-1.5 rounded-full px-3">
              <div className="flex items-center gap-1.5">
                <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" />
                  Cấp {userLevel}
                </span>
              </div>
              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                <motion.div 
                  layout
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {userXP} / {xpForNextLevel}
              </span>
            </div>

            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.read) && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"
                  />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div 
                      className="fixed inset-0 z-40"
                      onClick={() => setShowNotifications(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                        <h3 className="font-bold text-slate-900">Thông báo</h3>
                        <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-full">Mới nhất</span>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map((notif) => (
                            <div key={notif.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                              <p className="text-sm text-slate-800">{notif.message}</p>
                              <p className="text-xs text-slate-400 mt-1">Vừa xong</p>
                            </div>
                          ))
                        ) : (
                          <div className="p-8 text-center text-slate-500 text-sm">
                            Không có thông báo nào.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8 flex-1">
          {children}
        </div>
      </main>

      {/* Floating AI Tutor */}
      <AITutor />
    </div>
  );
}
