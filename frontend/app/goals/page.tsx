"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Target, Plus, TrendingUp, Calendar } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { GoalCard } from '@/components/ui/GoalCard';
import { AddGoalModal } from '@/components/modals/AddGoalModal';
import { getGoals, type ApiGoal } from '@/lib/api';
import type { FinancialGoal } from '@/types';
import { useToast } from '@/context/ToastContext';

const goalColors = ['#6bcf7f', '#4ecdc4', '#a78bfa', '#ffe66d', '#ff6b6b', '#ffb347'];

function mapGoal(g: ApiGoal, index: number): FinancialGoal {
    return {
        id: String(g.id),
        name: g.name,
        targetAmount: g.target_amount,
        currentAmount: g.current_amount,
        deadline: g.deadline || undefined,
        color: goalColors[index % goalColors.length],
        icon: 'Target',
    };
}

export default function Goals() {
    const [goals, setGoals] = useState<FinancialGoal[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddGoalModalOpen, setIsAddGoalModalOpen] = useState(false);
    const toast = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await getGoals();
            setGoals(data.map((g, i) => mapGoal(g, i)));
        } catch (error) {
            console.error('Failed to load goals:', error);
            toast.error('Failed to load goals', 'Could not connect to server.');
        } finally {
            setLoading(false);
        }
    };

    const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const overallProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

    if (loading) {
        return (
            <>
                <Header title="Goals" subtitle="Loading..." />
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
                </div>
            </>
        );
    }

    return (
        <>
            <Header title="Financial Goals" subtitle="Track and achieve your savings targets" />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
            >
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-neo-green border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="w-5 h-5" />
                            <span className="font-medium text-sm">Total Saved</span>
                        </div>
                        <p className="font-display font-bold text-3xl">${totalSaved.toLocaleString()}</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-neo-teal border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <Target className="w-5 h-5" />
                            <span className="font-medium text-sm">Total Target</span>
                        </div>
                        <p className="font-display font-bold text-3xl">${totalTarget.toLocaleString()}</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-neo-yellow border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <Calendar className="w-5 h-5" />
                            <span className="font-medium text-sm">Overall Progress</span>
                        </div>
                        <p className="font-display font-bold text-3xl">{overallProgress}%</p>
                        <div className="neo-progress mt-3">
                            <motion.div
                                className="neo-progress-bar rounded-full border-r-[3px] border-black bg-black"
                                initial={{ width: 0 }}
                                animate={{ width: `${overallProgress}%` }}
                                transition={{ duration: 1, delay: 0.3 }}
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Goals Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {goals.map((goal, index) => (
                        <GoalCard key={goal.id} goal={goal} index={index} />
                    ))}

                    {/* Add Goal Placeholder */}
                    <motion.button
                        onClick={() => setIsAddGoalModalOpen(true)}
                        className="min-h-[200px] border-[3px] border-dashed border-black/30 rounded-xl hover:border-black hover:bg-neo-yellow/20 transition-all flex flex-col items-center justify-center gap-2 text-neo-gray hover:text-black cursor-pointer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Plus className="w-8 h-8" />
                        <span className="font-display font-bold">Add New Goal</span>
                    </motion.button>
                </div>
            </motion.div>

            <AddGoalModal
                isOpen={isAddGoalModalOpen}
                onClose={() => setIsAddGoalModalOpen(false)}
                onCreated={loadData}
            />
        </>
    );
}
