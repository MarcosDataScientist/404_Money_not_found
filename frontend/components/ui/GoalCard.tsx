"use client";

import { motion } from 'framer-motion';
import { Shield, Plane, Car, Home, Target } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { FinancialGoal } from '@/types';

const iconMap: Record<string, LucideIcon> = {
  Shield,
  Plane,
  Car,
  Home,
  Target,
};

interface GoalCardProps {
  goal: FinancialGoal;
  index: number;
}

export function GoalCard({ goal, index }: GoalCardProps) {
  const Icon = iconMap[goal.icon] || Target;
  const progress = Math.round((goal.currentAmount / goal.targetAmount) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={{
        scale: 1.03,
        rotate: 2,
        zIndex: 10,
      }}
      whileTap={{
        scale: 0.98,
      }}
      className="
        bg-card border-[3px] border-border rounded-xl p-6 
        shadow-neo hover:shadow-neo-lg cursor-pointer
      "
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-14 h-14 rounded-xl border-[3px] border-border flex items-center justify-center"
          style={{ backgroundColor: goal.color }}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div className="text-right">
          <span className="font-display font-bold text-2xl">{progress}%</span>
        </div>
      </div>

      <h4 className="font-display font-bold text-xl mb-2">{goal.name}</h4>

      <div className="flex items-center justify-between text-sm mb-3">
        <span className="text-neo-gray">Saved</span>
        <span className="font-bold">${goal.currentAmount.toLocaleString()}</span>
      </div>

      {/* Progress Bar */}
      <div className="neo-progress mb-3">
        <motion.div
          className="neo-progress-bar rounded-full border-r-[3px] border-border"
          style={{ backgroundColor: goal.color }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-neo-gray">Goal</span>
        <span className="font-bold">${goal.targetAmount.toLocaleString()}</span>
      </div>

      {goal.deadline && (
        <div className="mt-3 pt-3 border-t-[2px] border-border/10">
          <span className="text-xs text-neo-gray">
            Target: {new Date(goal.deadline).toLocaleDateString()}
          </span>
        </div>
      )}
    </motion.div>
  );
}
