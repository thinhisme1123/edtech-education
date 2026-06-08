"use client";

import { motion } from "framer-motion";
import { BookOpen, Sparkles, TrendingUp, ArrowRight, BrainCircuit } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary-600" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-500">
            Learnify AI
          </span>
        </div>
        <div className="hidden md:flex gap-8 text-slate-600 font-medium">
          <Link href="#features" className="hover:text-primary-600 transition-colors">Tính năng</Link>
          <Link href="#how-it-works" className="hover:text-primary-600 transition-colors">Cách hoạt động</Link>
          <Link href="#pricing" className="hover:text-primary-600 transition-colors">Bảng giá</Link>
        </div>
        <Link href="/auth">
          <Button variant="primary">Bắt đầu ngay</Button>
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
        <div className="absolute -bottom-8 left-1/2 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-slate-100 mb-8">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-slate-700">Nền tảng giáo dục được hỗ trợ bởi AI</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6">
            Học thông minh hơn với <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600">
              AI cá nhân hóa
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Nội dung học tập được tạo động theo trình độ của bạn. Từ Lớp 1 đến Đại học — chinh phục các môn học nhanh hơn với bài tập do AI tạo ra.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth">
              <Button size="lg" className="w-full sm:w-auto gap-2 text-lg">
                Bắt đầu học ngay <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="secondary" size="lg" className="w-full sm:w-auto text-lg">
              Xem thử demo
            </Button>
          </div>
        </motion.div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Tại sao chọn Learnify AI?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">
              Nền tảng của chúng tôi thích ứng với phong cách và tốc độ học tập riêng của bạn.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <Card className="h-full hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mb-6">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Nội dung cá nhân hóa</h3>
                <p className="text-slate-600 leading-relaxed">AI tạo ra tài liệu luyện tập nhắm đúng vào điểm yếu và chương trình học hiện tại của bạn.</p>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <Card className="h-full hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-6">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Độ khó thích ứng</h3>
                <p className="text-slate-600 leading-relaxed">Khi bạn tiến bộ, hệ thống tự động điều chỉnh mức độ thử thách để duy trì sự hứng thú học tập.</p>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
              <Card className="h-full hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Theo dõi tiến trình</h3>
                <p className="text-slate-600 leading-relaxed">Trực quan hóa hành trình học tập với phân tích chi tiết và thông tin về hiệu suất hàng ngày của bạn.</p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-center">
        <p>© 2026 Learnify AI. Bảo lưu mọi quyền.</p>
      </footer>
    </div>
  );
}
