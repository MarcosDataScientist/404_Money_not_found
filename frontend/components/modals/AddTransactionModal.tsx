"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react';
import { getAccounts, getCategories, createTransaction, updateTransaction, type ApiAccount } from '@/lib/api';
import type { Transaction } from '@/types';
import { useToast } from '@/context/ToastContext';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: () => void;
    initialData?: Transaction | null;
}

export function AddTransactionModal({ isOpen, onClose, onCreated, initialData }: AddTransactionModalProps) {
    const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [accountId, setAccountId] = useState<string>('');
    const [categoryId, setCategoryId] = useState<string>('');
    const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [submitting, setSubmitting] = useState(false);
    const [accounts, setAccounts] = useState<ApiAccount[]>([]);
    const [categories, setCategories] = useState<{ id: number; name: string; type: string }[]>([]);
    const toast = useToast();

    // Initialize/Reset form when opening or changing initialData
    useEffect(() => {
        if (initialData) {
            setType(initialData.type === 'income' ? 'INCOME' : 'EXPENSE');
            setAmount(String(initialData.amount));
            setDescription(initialData.description);
            setAccountId(initialData.accountId);
            // We'd need category ID here, but transaction might only have name. 
            // Ideally Transaction type should have categoryId. 
            // If not, we might fail to pre-select category unless we match by name.
            // For now let's try to match by name if we have categories loaded.
        } else {
            resetForm();
        }
    }, [initialData, isOpen]);
    
    // Effect to match category name to ID if editing
    useEffect(() => {
        if (initialData && categories.length > 0 && !categoryId) {
            const cat = categories.find(c => c.name === initialData.category);
            if (cat) setCategoryId(String(cat.id));
        }
    }, [initialData, categories, categoryId]);

    useEffect(() => {
        if (!isOpen) return;
        loadSelectors();
    }, [isOpen]);

    async function loadSelectors() {
        try {
            const [accs, cats] = await Promise.all([getAccounts(), getCategories()]);
            setAccounts(accs);
            setCategories(cats);
            if (accs.length > 0 && !accountId) setAccountId(String(accs[0].id));
            if (cats.length > 0 && !categoryId) setCategoryId(String(cats[0].id));
        } catch (error) {
            console.error('Failed to load selectors:', error);
        }
    }

    const filteredCategories = categories.filter(c => c.type === type);

    function resetForm() {
        setType('EXPENSE');
        setAmount('');
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
    }

    async function handleSubmit() {
        if (!amount || parseFloat(amount) <= 0) {
            toast.warning('Missing amount', 'Please enter a valid amount.');
            return;
        }
        if (!accountId) {
            toast.warning('Missing account', 'Please select an account.');
            return;
        }

        setSubmitting(true);
        try {
            if (initialData) {
                await updateTransaction(parseInt(initialData.id), {
                    account_id: parseInt(accountId),
                    category_id: categoryId ? parseInt(categoryId) : undefined,
                    type,
                    amount: parseFloat(amount),
                    description: description.trim() || undefined,
                    date,
                });
                toast.success('Transaction updated', 'Changes saved successfully.');
            } else {
                await createTransaction({
                    account_id: parseInt(accountId),
                    category_id: categoryId ? parseInt(categoryId) : undefined,
                    type,
                    amount: parseFloat(amount),
                    description: description.trim() || undefined,
                    date,
                });
                toast.success('Transaction added', `$${parseFloat(amount).toFixed(2)} ${type} recorded.`);
            }
            
            if (!initialData) resetForm(); // Only reset if adding new
            onCreated?.();
            onClose();
        } catch (error) {
            console.error('Failed to create transaction:', error);
            toast.error('Failed to add transaction', 'Please check your connection and try again.');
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
                        <h3 className="font-display font-bold text-2xl text-foreground">
                            {initialData ? 'Edit Transaction' : 'Add Transaction'}
                        </h3>
                        <motion.button
                            onClick={onClose}
                            className="p-2 hover:bg-neo-red/30 rounded-lg transition-colors text-foreground cursor-pointer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <X className="w-5 h-5" />
                        </motion.button>
                    </div>

                    {/* Type Selector */}
                    <div className="flex gap-2 mb-6">
                        <motion.button
                            onClick={() => setType('EXPENSE')}
                            className={`
                                flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-[3px] font-display font-bold transition-all cursor-pointer
                                ${type === 'EXPENSE'
                                    ? 'bg-neo-red text-white border-black shadow-neo-sm'
                                    : 'bg-card text-foreground border-border'
                                }
                            `}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <ArrowUpRight className="w-5 h-5" />
                            <span>Expense</span>
                        </motion.button>
                        <motion.button
                            onClick={() => setType('INCOME')}
                            className={`
                                flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-[3px] font-display font-bold transition-all cursor-pointer
                                ${type === 'INCOME'
                                    ? 'bg-neo-green text-black border-black shadow-neo-sm'
                                    : 'bg-card text-foreground border-border'
                                }
                            `}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <ArrowDownLeft className="w-5 h-5" />
                            <span>Income</span>
                        </motion.button>
                    </div>

                    {/* Form */}
                    <div className="space-y-4">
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

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Description</label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="What was this for?"
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                            />
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground"
                            />
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Account</label>
                            <select
                                value={accountId}
                                onChange={(e) => setAccountId(e.target.value)}
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground cursor-pointer"
                            >
                                {accounts.length === 0 && <option value="">No accounts found</option>}
                                {accounts.map(a => (
                                    <option key={a.id} value={a.id}>{a.name} ({a.type})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Category</label>
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground cursor-pointer"
                            >
                                {filteredCategories.length === 0 && <option value="">No categories</option>}
                                {filteredCategories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className={`
                            w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 
                            font-display font-bold rounded-lg border-[3px] border-border shadow-neo
                            transition-all cursor-pointer
                            ${submitting ? 'opacity-70 cursor-not-allowed' : ''}
                            ${type === 'INCOME' ? 'bg-neo-green text-black' : 'bg-neo-red text-white'}
                        `}
                        whileHover={submitting ? {} : { scale: 1.02, x: -2, y: -2, boxShadow: '8px 8px 0px 0px var(--border)' }}
                        whileTap={submitting ? {} : { scale: 0.98 }}
                    >
                        {submitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Plus className="w-5 h-5" />
                        )}
                        <span>{submitting ? 'Saving...' : (initialData ? 'Save Changes' : 'Add Transaction')}</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
