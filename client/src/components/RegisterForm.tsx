"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, UserPlus } from "lucide-react";
import { InputField } from "@/components/InputField";
import { Button } from "@/components/Button";
import { apiPost } from "@/lib/api";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "Họ và tên phải có ít nhất 2 ký tự")
      .max(50, "Họ và tên không được quá 50 ký tự"),
    email: z.string().min(1, "Email là bắt buộc").email("Email không hợp lệ"),
    password: z
      .string()
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .regex(/[A-Z]/, "Mật khẩu phải chứa ít nhất 1 chữ hoa")
      .regex(/[0-9]/, "Mật khẩu phải chứa ít nhất 1 chữ số"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await apiPost('/api/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
      });
      toast.success("Đăng ký thành công! Đang chuyển hướng...");
      setTimeout(() => onSwitchToLogin(), 1500);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const formVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const, staggerChildren: 0.07 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
  };

  return (
    <motion.div
      variants={formVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-5 w-full"
    >
      <motion.div variants={itemVariants} className="flex flex-col gap-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <UserPlus className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Tạo tài khoản</h1>
        </div>
        <p className="text-sm text-slate-500">
          Đã có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-primary-600 font-semibold hover:underline"
          >
            Đăng nhập
          </button>
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
        <motion.div variants={itemVariants}>
          <InputField
            id="register-fullname"
            label="Họ và tên"
            type="text"
            placeholder="Nguyễn Văn A"
            icon={<User className="w-4 h-4" />}
            error={errors.fullName?.message}
            {...register("fullName")}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <InputField
            id="register-email"
            label="Email"
            type="email"
            placeholder="ban@example.com"
            icon={<Mail className="w-4 h-4" />}
            error={errors.email?.message}
            {...register("email")}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <InputField
            id="register-password"
            label="Mật khẩu"
            type={showPassword ? "text" : "password"}
            placeholder="Tối thiểu 8 ký tự"
            icon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 -top-[2.6rem] text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Hiện/Ẩn mật khẩu"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <InputField
            id="register-confirm-password"
            label="Xác nhận mật khẩu"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Nhập lại mật khẩu"
            icon={<Lock className="w-4 h-4" />}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowConfirmPassword((p) => !p)}
              className="absolute right-3 -top-[2.6rem] text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Hiện/Ẩn mật khẩu xác nhận"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="pt-1">
          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Đang tạo tài khoản...
              </span>
            ) : (
              "Đăng ký ngay"
            )}
          </Button>
        </motion.div>
      </form>

      <motion.p variants={itemVariants} className="text-xs text-slate-400 text-center">
        Bằng cách đăng ký, bạn đồng ý với{" "}
        <a href="#" className="text-primary-600 hover:underline">Điều khoản sử dụng</a>
        {" "}và{" "}
        <a href="#" className="text-primary-600 hover:underline">Chính sách bảo mật</a>.
      </motion.p>
    </motion.div>
  );
}
