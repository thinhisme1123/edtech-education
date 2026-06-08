"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudUpload, FileText, File as FileIcon, X, CheckCircle, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

export function DocumentUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const token = useAuthStore((state) => state.token);
  const router = useRouter();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFile = (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      setError("Chỉ hỗ trợ định dạng file PDF.");
      return false;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Kích thước file vượt quá 5MB.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("token") : "");
      
      const res = await fetch("http://localhost:5000/api/study/upload-pdf", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${authToken}`
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Có lỗi xảy ra khi xử lý file.");
      }

      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || "Lỗi kết nối máy chủ.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <FileText className="text-primary-600" /> Biến Tài Liệu Thành Bài Học
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          AI sẽ đọc đề cương PDF của bạn và tự động thiết kế một bộ Flashcard gồm các từ vựng/khái niệm cốt lõi.
        </p>

        <AnimatePresence mode="wait">
          {!isSuccess ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                  isDragging
                    ? "border-primary-500 bg-primary-50"
                    : "border-slate-300 hover:border-primary-400 bg-slate-50/50"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !file && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden"
                />

                {!file ? (
                  <div className="flex flex-col items-center cursor-pointer">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-4"
                    >
                      <CloudUpload className="w-8 h-8" />
                    </motion.div>
                    <p className="font-semibold text-slate-700 mb-1">
                      Kéo thả file PDF vào đây
                    </p>
                    <p className="text-sm text-slate-500">
                      Hoặc click để chọn file. Kích thước tối đa 5MB.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                      <FileIcon className="w-8 h-8" />
                    </div>
                    <p className="font-semibold text-slate-700 mb-1">{file.name}</p>
                    <p className="text-sm text-slate-500 mb-4">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setError(null);
                      }}
                      className="text-sm text-red-500 font-medium hover:underline flex items-center gap-1"
                    >
                      <X className="w-4 h-4" /> Bỏ chọn file
                    </button>
                  </div>
                )}

                {error && (
                  <div className="mt-4 text-sm text-red-500 bg-red-50 py-2 px-4 rounded-lg">
                    {error}
                  </div>
                )}
              </div>

              {file && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleUpload}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" /> AI Đang Phân Tích...
                      </>
                    ) : (
                      "Bắt Đầu Phân Tích"
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Đã tạo xong bài học!</h3>
              <p className="text-slate-500 mb-8">
                Tài liệu của bạn đã được AI phân tích và tạo thành Flashcard thành công. Các khái niệm cốt lõi đã sẵn sàng để luyện tập.
              </p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    setFile(null);
                  }}
                  className="px-6 py-2.5 rounded-xl font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Tải thêm file
                </button>
                <button
                  onClick={() => router.push("/practice")}
                  className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors"
                >
                  Bắt Đầu Học Ngay
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
