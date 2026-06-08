"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, Sparkles, Star, BookOpen, Users, TrendingUp } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { RegisterForm } from "@/components/RegisterForm";

const stats = [
  { icon: Users, label: "Học sinh", value: "12.000+" },
  { icon: BookOpen, label: "Bài học", value: "500+" },
  { icon: TrendingUp, label: "Cải thiện", value: "94%" },
];

const floatingQuotes = [
  { text: "\"AI giúp tôi học tiếng Anh nhanh gấp 3 lần!\"", author: "Nguyễn Minh, Lớp 10" },
  { text: "\"Nội dung được cá nhân hóa thực sự hiệu quả.\"", author: "Trần Lan, ĐH Bách Khoa" },
];

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="min-h-screen flex bg-white">
      {/* ── Left Panel: Decorative ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-800 flex-col items-center justify-center p-12">
        {/* Abstract background shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full" />
          <div className="absolute top-1/3 -right-32 w-80 h-80 bg-purple-500/20 rounded-full" />
          <div className="absolute -bottom-20 left-1/4 w-64 h-64 bg-white/5 rounded-full" />
          {/* Grid dots pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
        </div>

        {/* Logo */}
        <div className="absolute top-8 left-8 flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">Learnify AI</span>
        </div>

        {/* Central illustration / hero text */}
        <div className="relative z-10 text-center max-w-md">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-28 h-28 mx-auto mb-8 rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-2xl"
          >
            <Sparkles className="w-14 h-14 text-white" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-3xl font-extrabold text-white leading-tight mb-4"
          >
            Nền tảng học tập <br />
            <span className="text-white/70">được cá nhân hóa bởi AI</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="text-white/70 text-base leading-relaxed mb-10"
          >
            Từ Lớp 1 đến Đại học — nội dung học tập thông minh tự thích ứng theo trình độ và tốc độ của bạn.
          </motion.p>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex justify-center gap-8 mb-12"
          >
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon className="w-5 h-5 text-white/60 mb-1" />
                <span className="text-2xl font-bold text-white">{value}</span>
                <span className="text-xs text-white/60 font-medium">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Testimonial cards */}
          <div className="flex flex-col gap-3">
            {floatingQuotes.map((q, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.65 + i * 0.15, duration: 0.6 }}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-left border border-white/20"
              >
                <div className="flex gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <Star key={si} className="w-3.5 h-3.5 text-accent-500 fill-accent-500" />
                  ))}
                </div>
                <p className="text-white/90 text-sm italic mb-1">{q.text}</p>
                <p className="text-white/50 text-xs font-medium">— {q.author}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-slate-50">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <BrainCircuit className="w-7 h-7 text-primary-600" />
          <span className="text-xl font-bold text-slate-800">Learnify AI</span>
        </div>

        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
              >
                <LoginForm onSwitchToRegister={() => setMode("register")} />
              </motion.div>
            ) : (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
              >
                <RegisterForm onSwitchToLogin={() => setMode("login")} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-10 text-xs text-slate-400">
          © {new Date().getFullYear()} Learnify AI. Bảo lưu mọi quyền.
        </p>
      </div>
    </div>
  );
}
