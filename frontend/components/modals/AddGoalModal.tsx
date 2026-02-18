"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Plus,
    Target,
    Loader2,
    Calendar,
    DollarSign,
} from 'lucide-react';
import { createGoal } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

interface AddGoalModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: () => void;
}

export function AddGoalModal({ isOpen, onClose, onCreated }: AddGoalModalProps) {
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [currentAmount, setCurrentAmount] = useState('');
    const [deadline, setDeadline] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    function resetForm() {
        setName('');
        setTargetAmount('');
        setCurrentAmount('');
        setDeadline('');
    }

    async function handleSubmit() {
        if (!name.trim()) {
            toast.warning('Missing name', 'Please enter a goal name.');
            return;
        }
        if (!targetAmount || parseFloat(targetAmount) <= 0) {
            toast.warning('Invalid target', 'Please enter a valid target amount.');
            return;
        }

        setSubmitting(true);
        try {
            await createGoal({
                name: name.trim(),
                target_amount: parseFloat(targetAmount),
                current_amount: currentAmount ? parseFloat(currentAmount) : 0,
                deadline: deadline || undefined,
            });
            toast.success('Goal created', `"${name}" was added successfully.`);
            resetForm();
            onCreated?.();
            onClose();
        } catch (error) {
            console.error('Failed to create goal:', error);
            toast.error('Failed to create goal', 'Please check your connection and try again.');
        } finally {
            setSubmitting(false);
        }
    }

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="bg-card border-[3px] border-border rounded-xl p-6 w-full max-w-md shadow-neo-lg"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-neo-teal rounded-lg border-[2px] border-black">
                                <Target className="w-5 h-5 text-black" />
                            </div>
                            <h3 className="font-display font-bold text-2xl text-foreground">Add Goal</h3>
                        </div>
                        <motion.button
                            onClick={onClose}
                            className="p-2 hover:bg-neo-red/30 rounded-lg transition-colors text-foreground cursor-pointer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <X className="w-5 h-5" />
                        </motion.button>
                    </div>

                    {/* Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Goal Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="E.g. New Car, Vacation"
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                            />
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Target Amount</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-foreground">$</span>
                                <input
                                    type="number"
                                    value={targetAmount}
                                    onChange={(e) => setTargetAmount(e.target.value)}
                                    placeholder="10000.00"
                                    className="w-full pl-10 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-lg font-bold text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Current Progress (Optional)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-foreground">$</span>
                                <input
                                    type="number"
                                    value={currentAmount}
                                    onChange={(e) => setCurrentAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-lg font-bold text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Target Date (Optional)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground">
                                    <Calendar className="w-5 h-5" />
                                </span>
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(e) => setDeadline(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className={`
                            w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 
                            font-display font-bold rounded-lg border-[3px] border-border shadow-neo
                            transition-all cursor-pointer bg-neo-green text-black
                            ${submitting ? 'opacity-70 cursor-not-allowed' : ''}
                        `}
                        whileHover={submitting ? {} : { scale: 1.02, x: -2, y: -2, boxShadow: '8px 8px 0px 0px var(--border)' }}
                        whileTap={submitting ? {} : { scale: 0.98 }}
                    >
                        {submitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Plus className="w-5 h-5" />
                        )}
                        <span>{submitting ? 'Creating...' : 'Create Goal'}</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
