"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    ArrowRightLeft,
    TrendingUp,
    Wallet,
    MoreVertical,
    Edit,
    Eye,
    EyeOff
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AccountCard } from '@/components/ui/AccountCard';
import { getAccounts, deleteAccount, type ApiAccount } from '@/lib/api';
import type { Account } from '@/types';
import { useToast } from '@/context/ToastContext';

import { AddAccountModal } from '@/components/modals/AddAccountModal';
import { TransferModal } from '@/components/modals/TransferModal';
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal';

// Map API account to frontend Account type
function mapAccount(a: ApiAccount): Account {
    return {
        id: a.id,
        name: a.name,
        type: a.type,
        balance: a.current_balance,
        initial_balance: a.initial_balance,
        closing_day: a.closing_day,
        due_day: a.due_day,
        limit: a.limit,
        user_id: a.user_id,
        user_name: a.user_name,
        household_id: a.household_id,
    };
}

export default function Accounts() {
    const [showBalances, setShowBalances] = useState(true);
    const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);
    const toast = useToast();

    useEffect(() => {
        loadAccounts();
    }, []);

    async function loadAccounts() {
        try {
            const data = await getAccounts();
            setAccounts(data.map(mapAccount));
        } catch (error) {
            console.error('Failed to load accounts:', error);
            toast.error('Failed to load accounts', 'Could not connect to server.');
        } finally {
            setLoading(false);
        }
    }

    const totalAssets = accounts
        .filter(a => a.balance > 0)
        .reduce((acc, a) => acc + a.balance, 0);

    const totalLiabilities = accounts
        .filter(a => a.balance < 0)
        .reduce((acc, a) => acc + Math.abs(a.balance), 0);

    const netWorth = totalAssets - totalLiabilities;

    if (loading) {
        return (
            <>
                <Header title="Accounts" subtitle="Loading..." />
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
                </div>
            </>
        );
    }

    return (
        <>
            <Header title="Accounts" subtitle="Manage your bank accounts and credit cards" />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
            >

                {/* Main Content */}
                <div className="space-y-6">
                    {/* Top Section - Stats & Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Net Worth Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-500 border-[3px] border-black rounded-xl p-8 shadow-neo"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-white/60 font-medium mb-1">Total Net Worth</p>
                                    <div className="flex items-center gap-3">
                                        <h2 className="font-display font-bold text-5xl text-white">
                                            {showBalances ? `$${netWorth.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '****'}
                                        </h2>
                                        <motion.button
                                            onClick={() => setShowBalances(!showBalances)}
                                            className="p-2 bg-white/10 rounded-lg border-[2px] border-white/20 hover:bg-white/20 transition-colors cursor-pointer"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            {showBalances ? <EyeOff className="w-5 h-5 text-white" /> : <Eye className="w-5 h-5 text-white" />}
                                        </motion.button>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <div className="bg-white/10 rounded-lg p-4 border-[2px] border-white/20">
                                    <p className="text-white/60 text-sm mb-1">Total Assets</p>
                                    <p className="font-display font-bold text-2xl text-neo-green">
                                        {showBalances ? `$${totalAssets.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '****'}
                                    </p>
                                </div>
                                <div className="bg-white/10 rounded-lg p-4 border-[2px] border-white/20">
                                    <p className="text-white/60 text-sm mb-1">Total Liabilities</p>
                                    <p className="font-display font-bold text-2xl text-neo-red">
                                        {showBalances ? `$${totalLiabilities.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '****'}
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Quick Stats */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
                        >
                            <h3 className="font-display font-bold text-xl mb-4">Account Stats</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-neo-yellow/30 rounded-lg border-[2px] border-black/20">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-neo-green rounded-lg border-[2px] border-black">
                                            <Wallet className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium">Active Accounts</span>
                                    </div>
                                    <span className="font-display font-bold">{accounts.length}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-neo-yellow/30 rounded-lg border-[2px] border-black/20">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-neo-teal rounded-lg border-[2px] border-black">
                                            <TrendingUp className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium">Avg. Balance</span>
                                    </div>
                                    <span className="font-display font-bold">
                                        ${accounts.length > 0 ? (netWorth / accounts.length).toLocaleString('en-US', { minimumFractionDigits: 0 }) : '0'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-neo-yellow/30 rounded-lg border-[2px] border-black/20">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-neo-violet rounded-lg border-[2px] border-black">
                                            <ArrowRightLeft className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium">This Month</span>
                                    </div>
                                    <span className="font-display font-bold text-neo-green">+12.5%</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Account Actions */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
                        >
                            <h3 className="font-display font-bold text-xl mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                {[
                                    { icon: ArrowRightLeft, label: 'Transfer Money', color: 'bg-neo-teal' },
                                    { icon: Plus, label: 'Add Funds', color: 'bg-neo-green' },
                                    { icon: Edit, label: 'Edit Accounts', color: 'bg-neo-yellow' },
                                ].map((action, index) => (
                                    <motion.button
                                        key={action.label}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 + index * 0.05 }}
                                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-neo-yellow/20 transition-colors text-left cursor-pointer"
                                        whileHover={{ x: 4 }}
                                    >
                                        <div className={`p-2 ${action.color} rounded-lg border-[2px] border-black`}>
                                            <action.icon className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium">{action.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Accounts List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-display font-bold text-xl">Your Accounts</h3>
                            <div className="flex items-center gap-2">
                                <motion.button
                                    onClick={() => setIsTransferModalOpen(true)}
                                    className="flex items-center gap-2 px-3 py-2 bg-white border-[3px] border-black rounded-lg shadow-neo-sm hover:shadow-neo text-sm font-medium cursor-pointer"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <ArrowRightLeft className="w-4 h-4" />
                                    <span>Transfer</span>
                                </motion.button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {accounts.map((account, index) => (
                                <AccountCard
                                    key={account.id}
                                    account={account}
                                    index={index}
                                    onDelete={(a) => setAccountToDelete(a)}
                                />
                            ))}
                        </div>

                        {/* Add Account Placeholder */}
                        <motion.button
                            onClick={() => setIsAddAccountModalOpen(true)}
                            className="w-full py-6 border-[3px] border-dashed border-black/30 rounded-xl hover:border-black hover:bg-neo-yellow/20 transition-all flex items-center justify-center gap-2 text-neo-gray hover:text-black cursor-pointer"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                        >
                            <Plus className="w-5 h-5" />
                            <span className="font-display font-bold">Add New Account</span>
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            <AddAccountModal
                isOpen={isAddAccountModalOpen}
                onClose={() => setIsAddAccountModalOpen(false)}
                onCreated={loadAccounts}
            />
            <TransferModal
                isOpen={isTransferModalOpen}
                onClose={() => setIsTransferModalOpen(false)}
            />
            <ConfirmDeleteModal
                isOpen={!!accountToDelete}
                onClose={() => setAccountToDelete(null)}
                onConfirm={async () => {
                    if (!accountToDelete) return;
                    try {
                        await deleteAccount(accountToDelete.id);
                        toast.success('Account deleted', `"${accountToDelete.name}" was removed.`);
                        setAccountToDelete(null);
                        loadAccounts();
                    } catch (error) {
                        console.error('Failed to delete account:', error);
                        toast.error('Failed to delete', 'Could not delete this account.');
                    }
                }}
                title="Delete Account"
                message="Are you sure you want to delete this account? This action cannot be undone."
                itemName={accountToDelete?.name}
            />
        </>
    );
}
