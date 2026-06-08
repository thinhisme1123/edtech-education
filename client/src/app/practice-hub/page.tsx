"use client";

import { motion } from "framer-motion";
import { BookOpen, Calculator } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DocumentUploader } from "@/components/DocumentUploader";

export default function PracticeHub() {
  const router = useRouter();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-12">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-slate-900 mb-4"
          >
            Chọn môn luyện tập hôm nay
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-500"
          >
            Củng cố kiến thức và chinh phục thử thách
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Card Tiếng Anh */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/practice-hub/english')}
            className="group cursor-pointer bg-white rounded-3xl p-8 border-2 border-transparent hover:border-primary-400 shadow-xl shadow-slate-200/50 hover:shadow-primary-500/20 transition-all"
          >
            <div className="w-20 h-20 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary-500 group-hover:text-white transition-colors">
              <BookOpen className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-primary-600 transition-colors">Tiếng Anh (Từ vựng)</h2>
            <p className="text-slate-500">Ôn tập lại các từ vựng đã học qua hệ thống trắc nghiệm nhanh.</p>
          </motion.div>

          {/* Card Toán học */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/practice-hub/math')}
            className="group cursor-pointer bg-white rounded-3xl p-8 border-2 border-transparent hover:border-amber-400 shadow-xl shadow-slate-200/50 hover:shadow-amber-500/20 transition-all"
          >
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Calculator className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-amber-500 transition-colors">Toán học</h2>
            <p className="text-slate-500">Làm bài tập toán được sinh ra dành riêng cho trình độ của bạn.</p>
          </motion.div>
        </div>

        {/* AI Document Uploader Section */}
        <div className="mt-16">
          <DocumentUploader />
        </div>
      </div>
    </DashboardLayout>
  );
}
