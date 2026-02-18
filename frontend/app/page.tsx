"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowRight,
  Plus
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/ui/StatCard';
import { TransactionList } from '@/components/ui/TransactionList';
import { MonthlyChart } from '@/components/ui/MonthlyChart';
import { DailyChart } from '@/components/ui/DailyChart';
import { GoalCard } from '@/components/ui/GoalCard';
import { useTransaction } from '@/context/TransactionContext';
import { useToast } from '@/context/ToastContext';
import {
  getDashboardSummary,
  getAccounts,
  getTransactions,
  getGoals,
  getMonthlyData,
  getDailyData,
  type DashboardSummary,
  type ApiAccount,
  type ApiTransaction,
  type ApiGoal,
  type MonthlyDataPoint,
  type DailyDataPoint,
} from '@/lib/api';
import type { Transaction, FinancialGoal } from '@/types';

// Map API transaction to frontend Transaction type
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

// Map API goal to frontend FinancialGoal type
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

export default function Dashboard() {
  const { openModal } = useTransaction();
  const toast = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [accounts, setAccounts] = useState<ApiAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyDataPoint[]>([]);
  const [dailyData, setDailyData] = useState<DailyDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [summaryData, accountsData, txData, goalsData, monthlyDataRes, dailyDataRes] = await Promise.all([
          getDashboardSummary(),
          getAccounts(),
          getTransactions({ limit: 8 }),
          getGoals(),
          getMonthlyData(),
          getDailyData(),
        ]);

        setSummary(summaryData);
        setAccounts(accountsData);
        setTransactions(txData.map(mapTransaction));
        setGoals(goalsData.map((g, i) => mapGoal(g, i)));
        setMonthlyData(monthlyDataRes);
        setDailyData(dailyDataRes);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        toast.error('Failed to load dashboard', 'Could not connect to server. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <>
        <Header title="Dashboard" subtitle="Loading..." />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
        </div>
      </>
    );
  }

  const totalBalance = summary?.total_balance ?? 0;
  const monthlyIncome = summary?.monthly_income ?? 0;
  const monthlyExpenses = summary?.monthly_expenses ?? 0;
  const savingsRate = summary?.savings_rate ?? 0;

  return (
    <>
      <Header title="Dashboard" subtitle="Welcome back" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Stats Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <StatCard
            title="Total Balance"
            amount={totalBalance}
            trend={5.2}
            trendLabel="vs last month"
            color="green"
            icon={Wallet}
            delay={0}
          />
          <StatCard
            title="Monthly Income"
            amount={monthlyIncome}
            trend={12.5}
            trendLabel="vs last month"
            color="teal"
            icon={TrendingUp}
            delay={0.1}
          />
          <StatCard
            title="Monthly Expenses"
            amount={monthlyExpenses}
            trend={-8.3}
            trendLabel="vs last month"
            color="red"
            icon={TrendingDown}
          />
          <StatCard
            title="Savings Rate"
            amount={savingsRate}
            currency="%"
            trend={3.1}
            trendLabel="vs last month"
            color="white"
            icon={PiggyBank}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="lg:col-span-2 space-y-6">
            <MonthlyChart data={monthlyData} />
            <DailyChart data={dailyData} />
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-4"
          >
            

            {/* Account Summary */}
            <div className="bg-card border-[3px] border-border rounded-xl p-6 shadow-neo">
              <h3 className="font-display font-bold text-xl mb-4">Account Summary</h3>
              <div className="space-y-3">
                {accounts.slice(0, 3).map((account, index) => (
                  <motion.div
                    key={account.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-neo-yellow/30 rounded-lg border-[2px] border-border/20"
                  >
                    <span className="font-medium">{account.name}</span>
                    <span className={`font-bold ${account.current_balance < 0 ? 'text-neo-red' : 'text-foreground'}`}>
                      {account.current_balance < 0 ? '-' : ''}${Math.abs(account.current_balance).toLocaleString()}
                    </span>
                  </motion.div>
                ))}
              </div>
              <motion.button
                className="w-full mt-4 flex items-center justify-center gap-2 text-sm font-bold text-neo-gray hover:text-foreground transition-colors"
                whileHover={{ x: 4 }}
              >
                <span>View All Accounts</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              
            </div>
          </motion.div>
        </div>
        {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-xl">Recent Transactions</h3>
              <motion.button
                className="flex items-center gap-1 text-sm font-bold text-neo-gray hover:text-foreground transition-colors"
                whileHover={{ x: 4 }}
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
            <TransactionList transactions={transactions} limit={4} />
          </motion.div>

        {/* Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Financial Goals */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-xl">Financial Goals</h3>
              <motion.button
                className="flex items-center gap-1 text-sm font-bold text-neo-gray hover:text-foreground transition-colors"
                whileHover={{ x: 4 }}
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {goals.slice(0, 2).map((goal, index) => (
                <GoalCard key={goal.id} goal={goal} index={index} />
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
