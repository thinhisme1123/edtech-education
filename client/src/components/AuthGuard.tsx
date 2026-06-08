"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [isMounted, setIsMounted] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setIsChecking(false);
        return;
      }
      try {
        const res = await fetch("http://localhost:5000/api/auth/me", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (!res.ok) {
          throw new Error("Token không hợp lệ");
        }
        const data = await res.json();
        setAuth(data.user, token);
      } catch (err) {
        console.error("Lỗi xác thực:", err);
        clearAuth();
      } finally {
        setIsChecking(false);
      }
    };

    if (isMounted) {
      fetchMe();
    }
  }, [isMounted, token, setAuth, clearAuth]);

  useEffect(() => {
    if (isMounted && !isChecking && !token) {
      router.push("/auth");
    }
  }, [isMounted, isChecking, token, router]);

  if (!isMounted || isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!token) {
    return null;
  }

  return <>{children}</>;
}
