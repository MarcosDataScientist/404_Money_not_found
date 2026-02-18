"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  Calendar,
  Search,
  Download,
  ChevronDown
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { TransactionList } from '@/components/ui/TransactionList';
import { BudgetDonut } from '@/components/ui/BudgetDonut';
import { AddTransactionModal } from '@/components/modals/AddTransactionModal';
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal';
import { getTransactions, getCategories, deleteTransaction, type ApiTransaction, type ApiCategory } from '@/lib/api';
import type { Transaction, Category } from '@/types';
import { useToast } from '@/context/ToastContext';

// Map API transaction to frontend type
function mapTransaction(t: ApiTransaction): Transaction {
  return {
    id: String(t.id),
    accountId: String(t.account_id),
    type: t.type.toLowerCase() as 'income' | 'expense' | 'transfer',
    amount: t.amount,
    description: t.description,
    category: t.category_name || '',
    date: t.date,
  };
}

// Map API category to frontend type
function mapCategory(c: ApiCategory): Category {
  return {
    id: c.id,
    name: c.name,
    type: c.type.toLowerCase() as 'income' | 'expense',
    color: c.color,
    parent_id: c.parent_id,
  };
}

export default function FlowCash() {
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit/Delete State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);

  const toast = useToast();

  async function loadData() {
    try {
      const [txData, catData] = await Promise.all([
        getTransactions(),
        getCategories(),
      ]);
      setTransactions(txData.map(mapTransaction));
      setCategories(catData.map(mapCategory));
    } catch (error) {
      console.error('Failed to load flow cash data:', error);
      toast.error('Failed to load transactions', 'Could not connect to server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Handlers
  function handleEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setIsEditModalOpen(true);
  }

  function handleDelete(transaction: Transaction) {
    setDeletingTransaction(transaction);
    setIsDeleteModalOpen(true);
  }

  async function confirmDelete() {
    if (!deletingTransaction) return;

    try {
      await deleteTransaction(parseInt(deletingTransaction.id));
      toast.success('Transaction deleted', 'The transaction has been removed.');
      loadData();
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      toast.error('Failed to delete', 'Could not delete the transaction.');
    } finally {
      setIsDeleteModalOpen(false);
      setDeletingTransaction(null);
    }
  }

  function handleTransactionSaved() {
    loadData();
  }

  const filteredTransactions = transactions.filter(t => {
    const matchesFilter = filter === 'all' || t.type === filter;
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  // Calculate category breakdown
  const categoryBreakdown = categories
    .filter(c => c.type === 'expense')
    .map(cat => {
      const spent = transactions
        .filter(t => t.category === cat.name && t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);
      return { ...cat, spent };
    })
    .filter(c => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  if (loading) {
    return (
      <>
        <Header title="Flow Cash" subtitle="Loading..." />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Flow Cash" subtitle="Track your income and expenses" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        {/* Transactions & Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="bg-card border-[3px] border-border h-[calc(100vh-9rem)] rounded-xl p-6 shadow-neo flex flex-col">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 shrink-0">
                <h3 className="font-display font-bold text-xl">All Transactions</h3>

                <div className="flex items-center gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo text-sm"
                    />
                  </div>

                  {/* Filter Button */}
                  <motion.button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-3 py-2 bg-card border-[3px] border-border rounded-lg shadow-neo-sm hover:shadow-neo transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Filter className="w-4 h-4" />
                    <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </motion.button>

                  {/* Export Button */}
                  <motion.button
                    className="flex items-center gap-2 px-3 py-2 bg-neo-yellow border-[3px] border-border rounded-lg shadow-neo-sm hover:shadow-neo transition-all cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Download className="w-4 h-4 text-black" />
                  </motion.button>
                </div>
              </div>

              {/* Filter Tabs */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden shrink-0"
                  >
                    <div className="flex items-center gap-2 mb-4 pb-4 border-b-[2px] border-border/10">
                      {(['all', 'income', 'expense'] as const).map((type) => (
                        <motion.button
                          key={type}
                          onClick={() => setFilter(type)}
                          className={`
                            px-4 py-2 rounded-lg border-[3px] font-display font-medium capitalize transition-all cursor-pointer
                            ${filter === type
                              ? 'bg-primary text-primary-foreground border-primary shadow-neo-sm'
                              : 'bg-card text-foreground border-border hover:shadow-neo-sm'
                            }
                          `}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {type}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Transactions */}
              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                <TransactionList
                  transactions={filteredTransactions}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            </div>
          </motion.div>

          {/* Category Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo mb-6 h-1/2">
              <h3 className="font-display font-bold text-xl mb-4">By Category</h3>
              <div className="space-y-4">
                {categoryBreakdown.map((cat, index) => {
                  const percentage = totalExpenses > 0 ? (cat.spent / totalExpenses) * 100 : 0;
                  return (
                    <motion.div
                      key={cat.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.05 }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded border-[2px] border-black"
                            style={{ backgroundColor: cat.color || '#ccc' }}
                          />
                          <span className="font-medium text-sm">{cat.name}</span>
                        </div>
                        <span className="font-bold text-sm">${cat.spent.toLocaleString()}</span>
                      </div>
                      <div className="neo-progress h-3">
                        <motion.div
                          className="h-full rounded-full border-r-[2px] border-black"
                          style={{ backgroundColor: cat.color || '#ccc' }}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.7 + index * 0.05 }}
                        />
                      </div>
                      <p className="text-xs text-neo-gray mt-1">{percentage.toFixed(1)}% of expenses</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
            {/* Budget Overview */}
            <BudgetDonut categories={categories} transactions={transactions} />
          </motion.div>
        </div>
      </motion.div>

      {/* Modals */}
      <AddTransactionModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTransaction(null);
        }}
        onCreated={handleTransactionSaved}
        initialData={editingTransaction}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Transaction?"
        message="This action cannot be undone."
        itemName={deletingTransaction?.description}
      />
    </>
  );
}
