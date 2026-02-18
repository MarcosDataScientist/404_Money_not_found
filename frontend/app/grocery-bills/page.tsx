"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Receipt,
  TrendingDown,
  ChevronRight,
  Plus,
  Store,
  CalendarDays,
  Package,
} from 'lucide-react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { AddGroceryBillModal } from '@/components/modals/AddGroceryBillModal';
import { getGroceryBills, type ApiGroceryBill } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

// Category color palette
const categoryColors: Record<string, string> = {
  Produce: '#6bcf7f',
  Dairy: '#4ecdc4',
  Meat: '#ff6b6b',
  Bakery: '#ffb347',
  Beverages: '#a78bfa',
  Snacks: '#ffe66d',
  Household: '#95e1d3',
};

export default function GroceryBills() {
  const [isAddBillModalOpen, setIsAddBillModalOpen] = useState(false);
  const [bills, setBills] = useState<ApiGroceryBill[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getGroceryBills();
        setBills(data);
      } catch (error) {
        console.error('Failed to load grocery bills:', error);
        toast.error('Failed to load grocery bills', 'Could not connect to server.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Summary calculations
  const totalSpent = bills.reduce((acc, b) => acc + b.total_amount, 0);
  const avgBill = bills.length > 0 ? totalSpent / bills.length : 0;
  const totalTrips = bills.length;

  // Category breakdown across all bills
  const allItems = bills.flatMap(b => b.items);
  const categoryTotals: Record<string, number> = {};
  allItems.forEach(item => {
    const cat = item.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + item.total_price;
  });
  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a);
  const maxCategorySpend = sortedCategories.length > 0 ? sortedCategories[0][1] : 1;

  if (loading) {
    return (
      <>
        <Header title="Grocery Bills" subtitle="Loading..." />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Grocery Bills" subtitle="Track your grocery shopping expenses" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Total Spent',
              value: `$${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
              icon: ShoppingCart,
              color: 'bg-neo-red',
              valueColor: 'text-neo-red',
            },
            {
              label: 'Avg. per Trip',
              value: `$${avgBill.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
              icon: Receipt,
              color: 'bg-neo-yellow',
              valueColor: 'text-black',
            },
            {
              label: 'Shopping Trips',
              value: totalTrips.toString(),
              icon: TrendingDown,
              color: 'bg-neo-green',
              valueColor: 'text-neo-green',
            },
          ].map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-neo-gray font-medium text-sm">{card.label}</p>
                <div className={`p-2 ${card.color} rounded-lg border-[2px] border-black`}>
                  <card.icon className="w-5 h-5 text-black" />
                </div>
              </div>
              <p className={`font-display font-bold text-3xl ${card.valueColor}`}>
                {card.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Main Content: Bills + Category Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bills List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-xl">Recent Bills</h3>
                <span className="text-sm text-neo-gray font-medium">{totalTrips} bills</span>
              </div>

              <div className="space-y-3">
                {bills.map((bill, index) => (
                  <motion.div
                    key={bill.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.05 }}
                  >
                    <Link href={`/grocery-bills/${bill.id}`}>
                      <motion.div
                        className="w-full flex items-center justify-between p-4 bg-neo-yellow/10 hover:bg-neo-yellow/25 rounded-xl border-[3px] border-black/10 hover:border-black/30 transition-all cursor-pointer"
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-neo-yellow rounded-lg border-[2px] border-black">
                            <Store className="w-5 h-5" />
                          </div>
                          <div className="text-left">
                            <p className="font-display font-bold text-base">{bill.store_name}</p>
                            <div className="flex items-center gap-2 text-sm text-neo-gray">
                              <CalendarDays className="w-3.5 h-3.5" />
                              <span>{new Date(bill.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              <span className="mx-1">·</span>
                              <Package className="w-3.5 h-3.5" />
                              <span>{bill.items.length} items</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-display font-bold text-xl">
                            ${bill.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                          <ChevronRight className="w-5 h-5 text-neo-gray" />
                        </div>
                      </motion.div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Add New Bill Button */}
              <motion.button
                onClick={() => setIsAddBillModalOpen(true)}
                className="w-full mt-4 py-5 border-[3px] border-dashed border-black/30 rounded-xl hover:border-black hover:bg-neo-yellow/20 transition-all flex items-center justify-center gap-2 text-neo-gray hover:text-black cursor-pointer"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Plus className="w-5 h-5" />
                <span className="font-display font-bold">Add New Bill</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Category Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo">
              <h3 className="font-display font-bold text-xl mb-5">Spend by Category</h3>
              <div className="space-y-4">
                {sortedCategories.map(([category, amount], index) => {
                  const percentage = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
                  const barWidth = (amount / maxCategorySpend) * 100;
                  return (
                    <motion.div
                      key={category}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.05 }}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded border-[2px] border-black"
                            style={{ backgroundColor: categoryColors[category] || '#e5e5e5' }}
                          />
                          <span className="font-medium text-sm">{category}</span>
                        </div>
                        <span className="font-bold text-sm">${amount.toFixed(2)}</span>
                      </div>
                      <div className="neo-progress h-3">
                        <motion.div
                          className="h-full rounded-full border-r-[2px] border-black"
                          style={{ backgroundColor: categoryColors[category] || '#e5e5e5' }}
                          initial={{ width: 0 }}
                          animate={{ width: `${barWidth}%` }}
                          transition={{ duration: 0.8, delay: 0.7 + index * 0.05 }}
                        />
                      </div>
                      <p className="text-xs text-neo-gray mt-1">{percentage.toFixed(1)}% of total</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Store Breakdown */}
            <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo mt-6">
              <h3 className="font-display font-bold text-xl mb-4">By Store</h3>
              <div className="space-y-3">
                {Object.entries(
                  bills.reduce<Record<string, { count: number; total: number }>>((acc, bill) => {
                    if (!acc[bill.store_name]) acc[bill.store_name] = { count: 0, total: 0 };
                    acc[bill.store_name].count++;
                    acc[bill.store_name].total += bill.total_amount;
                    return acc;
                  }, {})
                )
                  .sort(([, a], [, b]) => b.total - a.total)
                  .map(([store, data], index) => (
                    <motion.div
                      key={store}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.05 }}
                      className="flex items-center justify-between p-3 bg-neo-yellow/20 rounded-lg border-[2px] border-black/15"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-neo-teal rounded-lg border-[2px] border-black">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{store}</p>
                          <p className="text-xs text-neo-gray">{data.count} visit{data.count > 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      <span className="font-display font-bold">
                        ${data.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </motion.div>
                  ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <AddGroceryBillModal
        isOpen={isAddBillModalOpen}
        onClose={() => setIsAddBillModalOpen(false)}
      />
    </>
  );
}
