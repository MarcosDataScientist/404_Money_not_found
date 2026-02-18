"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Store,
    CalendarDays,
    Package,
    ShoppingCart,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { getGroceryBill, type ApiGroceryBill } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

const categoryColors: Record<string, string> = {
    Produce: '#6bcf7f',
    Dairy: '#4ecdc4',
    Meat: '#ff6b6b',
    Bakery: '#ffb347',
    Beverages: '#a78bfa',
    Snacks: '#ffe66d',
    Household: '#95e1d3',
};

export default function GroceryBillDetail() {
    const params = useParams();
    const router = useRouter();
    const [bill, setBill] = useState<ApiGroceryBill | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const toast = useToast();

    useEffect(() => {
        async function loadData() {
            try {
                const id = Number(params.id);
                const data = await getGroceryBill(id);
                setBill(data);
            } catch (err) {
                setError(true);
                toast.error('Failed to load bill', 'Could not find this grocery bill.');
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [params.id]);

    if (loading) {
        return (
            <>
                <Header title="Loading..." subtitle="" />
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
                </div>
            </>
        );
    }

    if (error || !bill) {
        return (
            <>
                <Header title="Bill Not Found" subtitle="This grocery bill doesn't exist" />
                <div className="flex flex-col items-center justify-center py-20">
                    <ShoppingCart className="w-16 h-16 text-neo-gray mb-4" />
                    <p className="text-neo-gray font-medium mb-6">We couldn't find that bill.</p>
                    <motion.button
                        onClick={() => router.push('/grocery-bills')}
                        className="flex items-center gap-2 px-4 py-2 bg-neo-yellow border-[3px] border-black rounded-lg shadow-neo font-display font-bold cursor-pointer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Bills
                    </motion.button>
                </div>
            </>
        );
    }

    // Category breakdown for this bill
    const categoryTotals: Record<string, number> = {};
    bill.items.forEach(item => {
        const cat = item.category || 'Other';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + item.total_price;
    });
    const sortedCategories = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a);
    const maxCat = sortedCategories.length > 0 ? sortedCategories[0][1] : 1;

    return (
        <>
            <Header title={bill.store_name} subtitle={`Bill from ${new Date(bill.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`} />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
            >
                {/* Back button */}
                <motion.button
                    onClick={() => router.push('/grocery-bills')}
                    className="flex items-center gap-2 px-4 py-2 bg-white border-[3px] border-black rounded-lg shadow-neo-sm hover:shadow-neo font-medium text-sm cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Bills
                </motion.button>

                {/* Bill Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-neo-yellow rounded-lg border-[2px] border-black">
                                <Store className="w-5 h-5" />
                            </div>
                            <p className="text-neo-gray font-medium text-sm">Store</p>
                        </div>
                        <p className="font-display font-bold text-2xl">{bill.store_name}</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-neo-teal rounded-lg border-[2px] border-black">
                                <Package className="w-5 h-5" />
                            </div>
                            <p className="text-neo-gray font-medium text-sm">Items</p>
                        </div>
                        <p className="font-display font-bold text-2xl">{bill.items.length} items</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gray-500 border-[3px] border-black rounded-xl p-6 shadow-neo"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-neo-green rounded-lg border-[2px] border-black">
                                <ShoppingCart className="w-5 h-5" />
                            </div>
                            <p className="text-white/60 font-medium text-sm">Total</p>
                        </div>
                        <p className="font-display font-bold text-3xl text-white">
                            ${bill.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                    </motion.div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Items Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-2"
                    >
                        <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo">
                            <h3 className="font-display font-bold text-xl mb-5">Items Purchased</h3>

                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-3 text-xs text-neo-gray font-bold uppercase tracking-wider pb-3 border-b-[3px] border-black/10">
                                <span className="col-span-4">Item</span>
                                <span className="col-span-2 text-center">Category</span>
                                <span className="col-span-2 text-center">Unit Price</span>
                                <span className="col-span-2 text-center">Qty</span>
                                <span className="col-span-2 text-right">Subtotal</span>
                            </div>

                            {/* Items */}
                            <div className="divide-y-[2px] divide-black/5">
                                {bill.items.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: -15 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 + index * 0.04 }}
                                        className="grid grid-cols-12 gap-3 items-center py-4 hover:bg-neo-yellow/10 transition-colors rounded-lg px-1"
                                    >
                                        <span className="col-span-4 font-medium">{item.name}</span>
                                        <span className="col-span-2 flex justify-center">
                                            <span
                                                className="text-xs font-bold px-2.5 py-1 rounded-full border-[2px] border-black/20"
                                                style={{ backgroundColor: categoryColors[item.category || ''] || '#e5e5e5' }}
                                            >
                                                {item.category || 'Other'}
                                            </span>
                                        </span>
                                        <span className="col-span-2 text-center text-sm text-neo-gray">
                                            ${item.unit_price.toFixed(2)}
                                        </span>
                                        <span className="col-span-2 text-center">
                                            <span className="inline-flex items-center justify-center w-8 h-8 bg-neo-yellow/30 rounded-lg border-[2px] border-black/10 font-bold text-sm">
                                                {item.quantity}
                                            </span>
                                        </span>
                                        <span className="col-span-2 text-right font-display font-bold">
                                            ${item.total_price.toFixed(2)}
                                        </span>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Total Row */}
                            <div className="grid grid-cols-12 gap-3 pt-4 mt-2 border-t-[3px] border-black">
                                <span className="col-span-10 text-right font-display font-bold text-lg">Total</span>
                                <span className="col-span-2 text-right font-display font-bold text-xl text-neo-green">
                                    ${bill.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Category Breakdown for this bill */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo">
                            <h3 className="font-display font-bold text-xl mb-5">Category Breakdown</h3>
                            <div className="space-y-4">
                                {sortedCategories.map(([category, amount], index) => {
                                    const percentage = bill.total_amount > 0 ? (amount / bill.total_amount) * 100 : 0;
                                    const barWidth = (amount / maxCat) * 100;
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
                                            <p className="text-xs text-neo-gray mt-1">{percentage.toFixed(1)}% of bill</p>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </>
    );
}
