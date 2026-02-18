"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Plus,
    Wallet,
    Banknote,
    CreditCard,
    TrendingUp,
    Loader2,
    Users,
    User,
} from 'lucide-react';
import { createAccount, getHouseholdUsers, ApiUser } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';

const accountTypes = [
    { value: 'CHECKING', label: 'Checking', icon: Wallet, color: 'bg-neo-yellow' },
    { value: 'CREDIT_CARD', label: 'Credit Card', icon: CreditCard, color: 'bg-neo-red' },
    { value: 'INVESTMENT', label: 'Investment', icon: TrendingUp, color: 'bg-neo-teal' },
    { value: 'CASH', label: 'Cash', icon: Banknote, color: 'bg-neo-green' },
] as const;

const userColors = ['bg-neo-yellow', 'bg-neo-teal', 'bg-neo-purple', 'bg-neo-red', 'bg-neo-green'];

interface AddAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: () => void;
}

export function AddAccountModal({ isOpen, onClose, onCreated }: AddAccountModalProps) {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [type, setType] = useState<string>('CHECKING');
    const [owner, setOwner] = useState<number | 'couple'>('couple');
    const [initialBalance, setInitialBalance] = useState('');
    const [creditLimit, setCreditLimit] = useState('');
    const [closingDay, setClosingDay] = useState('');
    const [dueDay, setDueDay] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [householdUsers, setHouseholdUsers] = useState<ApiUser[]>([]);
    const toast = useToast();

    useEffect(() => {
        if (isOpen && user?.household_id) {
            console.log('Fetching household users for ID:', user.household_id);
            getHouseholdUsers(user.household_id)
                .then(users => {
                    console.log('Fetched users:', users);
                    setHouseholdUsers(users);
                })
                .catch(err => console.error('Failed to fetch household users:', err));
        }
    }, [isOpen, user]);

    const isCreditCard = type === 'CREDIT_CARD';

    const ownerOptions = [
        { value: 'couple', label: 'Couple', icon: Users, color: 'bg-neo-purple' },
        ...householdUsers.map((u, i) => {
            let label = u.name;
            if (u.id === 1) label = 'Husband';
            else if (u.id === 2) label = 'Wife';
            else if (u.username) label = u.username;

            return {
                value: u.id,
                label: label,
                icon: User,
                color: userColors[i % userColors.length]
            };
        })
    ];

    function resetForm() {
        setName('');
        setType('CHECKING');
        setOwner('couple');
        setInitialBalance('');
        setCreditLimit('');
        setClosingDay('');
        setDueDay('');
    }

    async function handleSubmit() {
        if (!name.trim()) {
            toast.warning('Missing name', 'Please enter an account name.');
            return;
        }

        setSubmitting(true);
        try {
            const userId = owner === 'couple' ? null : (owner as number);
            await createAccount({
                name: name.trim(),
                type,
                initial_balance: initialBalance ? parseFloat(initialBalance) : 0,
                user_id: userId,
                ...(isCreditCard && creditLimit ? { limit: parseFloat(creditLimit) } : {}),
                ...(isCreditCard && closingDay ? { closing_day: parseInt(closingDay) } : {}),
                ...(isCreditCard && dueDay ? { due_day: parseInt(dueDay) } : {}),
            });
            toast.success('Account created', `"${name}" was added successfully.`);
            resetForm();
            onCreated?.();
            onClose();
        } catch (error) {
            console.error('Failed to create account:', error);
            toast.error('Failed to create account', 'Please check your connection and try again.');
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
                        <h3 className="font-display font-bold text-2xl text-foreground">Add Account</h3>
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
                    <div className="grid grid-cols-2 gap-2 mb-6">
                        {accountTypes.map((at) => (
                            <motion.button
                                key={at.value}
                                onClick={() => setType(at.value)}
                                className={`
                                    flex items-center gap-2 px-3 py-2.5 rounded-lg border-[3px] font-display font-bold text-sm transition-all cursor-pointer
                                    ${type === at.value
                                        ? `${at.color} text-black border-black shadow-neo-sm`
                                        : 'bg-card text-foreground border-border'
                                    }
                                `}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <at.icon className="w-4 h-4" />
                                <span>{at.label}</span>
                            </motion.button>
                        ))}
                    </div>

                    {/* Owner Selector */}
                    <div className="mb-6">
                        <label className="block font-display font-bold mb-2 text-foreground text-sm">Owner</label>
                        <div className="flex gap-2">
                            {ownerOptions.map((opt) => (
                                <motion.button
                                    key={opt.value}
                                    onClick={() => setOwner(opt.value as any)}
                                    className={`
                                        flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border-[3px] font-display font-bold text-xs transition-all cursor-pointer
                                        ${owner === opt.value
                                            ? `${opt.color} text-black border-black shadow-neo-sm`
                                            : 'bg-card text-foreground border-border'
                                        }
                                    `}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <opt.icon className="w-3.5 h-3.5" />
                                    <span>{opt.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Account Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="E.g. Main Checking"
                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                            />
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">
                                {isCreditCard ? 'Current Balance' : 'Initial Balance'}
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-foreground">$</span>
                                <input
                                    type="number"
                                    value={initialBalance}
                                    onChange={(e) => setInitialBalance(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-lg font-bold text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        {/* Credit Card specific fields */}
                        {isCreditCard && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4"
                            >
                                <div>
                                    <label className="block font-display font-bold mb-2 text-foreground">Credit Limit</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-foreground">$</span>
                                        <input
                                            type="number"
                                            value={creditLimit}
                                            onChange={(e) => setCreditLimit(e.target.value)}
                                            placeholder="5000.00"
                                            className="w-full pl-10 pr-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-lg font-bold text-foreground placeholder:text-muted-foreground"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-display font-bold mb-2 text-foreground text-sm">Closing Day</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="31"
                                            value={closingDay}
                                            onChange={(e) => setClosingDay(e.target.value)}
                                            placeholder="15"
                                            className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-display font-bold mb-2 text-foreground text-sm">Due Day</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="31"
                                            value={dueDay}
                                            onChange={(e) => setDueDay(e.target.value)}
                                            placeholder="25"
                                            className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all text-foreground placeholder:text-muted-foreground"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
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
                            ${accountTypes.find(a => a.value === type)?.color || 'bg-neo-yellow'} text-black
                        `}
                        whileHover={submitting ? {} : { scale: 1.02, x: -2, y: -2, boxShadow: '8px 8px 0px 0px var(--border)' }}
                        whileTap={submitting ? {} : { scale: 0.98 }}
                    >
                        {submitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Plus className="w-5 h-5" />
                        )}
                        <span>{submitting ? 'Creating...' : 'Add Account'}</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
