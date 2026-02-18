"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRightLeft, Calendar } from 'lucide-react';

interface TransferModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TransferModal({ isOpen, onClose }: TransferModalProps) {
    const [fromAccount, setFromAccount] = useState('');
    const [toAccount, setToAccount] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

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
                                <ArrowRightLeft className="w-5 h-5" />
                            </div>
                            <h3 className="font-display font-bold text-2xl text-foreground">Transfer Money</h3>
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

                    <div className="space-y-4">
                        {/* From Account */}
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">From Account</label>
                            <select
                                value={fromAccount}
                                onChange={(e) => setFromAccount(e.target.value)}
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground cursor-pointer"
                            >
                                <option value="" disabled>Select account</option>
                                <option value="checking">Main Checking ****4528</option>
                                <option value="savings">Savings Account ****8821</option>
                                <option value="investment">Investment Portfolio</option>
                            </select>
                        </div>

                        {/* To Account */}
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">To Account</label>
                            <select
                                value={toAccount}
                                onChange={(e) => setToAccount(e.target.value)}
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground cursor-pointer"
                            >
                                <option value="" disabled>Select account</option>
                                <option value="checking">Main Checking ****4528</option>
                                <option value="savings">Savings Account ****8821</option>
                                <option value="investment">Investment Portfolio</option>
                            </select>
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Amount</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-foreground">$</span>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-lg font-bold text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        {/* Date */}
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        className="
                            w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 
                            bg-neo-teal text-black
                            font-display font-bold rounded-lg border-[3px] border-border shadow-neo
                            transition-all cursor-pointer
                        "
                        whileHover={{ scale: 1.02, x: -2, y: -2, boxShadow: '8px 8px 0px 0px var(--border)' }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <ArrowRightLeft className="w-5 h-5" />
                        <span>Transfer Money</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
