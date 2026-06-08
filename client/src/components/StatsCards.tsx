"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Flame, Target, CheckCircle2 } from "lucide-react";
import { Card } from "./Card";
export interface StatsData {
  wordsLearned: number;
  currentStreak: number;
  totalSessions: number;
  accuracy: number;
  xp?: number;
  level?: number;
}

interface StatsCardsProps {
  statsData: StatsData;
  isLoading: boolean;
}

export function StatsCards({ statsData, isLoading }: StatsCardsProps) {

  const stats = [
    { label: "Tổng XP", value: statsData.xp || 0, icon: Flame, color: "text-amber-600", bg: "bg-amber-100" },
    { label: "Từ vựng đã học", value: statsData.wordsLearned, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Chuỗi ngày", value: statsData.currentStreak, icon: Target, color: "text-orange-600", bg: "bg-orange-100" },
    { label: "Độ chính xác", value: `${statsData.accuracy}%`, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                {isLoading ? (
                  <div className="h-8 w-16 bg-slate-200 animate-pulse rounded mt-1"></div>
                ) : (
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                )}
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
