"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2 } from 'lucide-react';

interface AddGroceryBillModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const groceryCategories = ['Produce', 'Dairy', 'Meat', 'Bakery', 'Beverages', 'Snacks', 'Household'];

interface ItemRow {
    name: string;
    quantity: string;
    unitPrice: string;
    category: string;
}

const emptyItem: ItemRow = { name: '', quantity: '1', unitPrice: '', category: 'Produce' };

export function AddGroceryBillModal({ isOpen, onClose }: AddGroceryBillModalProps) {
    const [store, setStore] = useState('');
    const [date, setDate] = useState('');
    const [items, setItems] = useState<ItemRow[]>([{ ...emptyItem }]);

    const addItem = () => setItems([...items, { ...emptyItem }]);

    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const updateItem = (index: number, field: keyof ItemRow, value: string) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setItems(updated);
    };

    const total = items.reduce((acc, item) => {
        const qty = parseFloat(item.quantity) || 0;
        const price = parseFloat(item.unitPrice) || 0;
        return acc + qty * price;
    }, 0);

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
                    className="bg-card border-[3px] border-border rounded-xl p-6 w-full max-w-2xl shadow-neo-lg max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-display font-bold text-2xl text-foreground">Add Grocery Bill</h3>
                        <motion.button
                            onClick={onClose}
                            className="p-2 hover:bg-neo-red/30 rounded-lg transition-colors text-foreground cursor-pointer"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <X className="w-5 h-5" />
                        </motion.button>
                    </div>

                    {/* Store & Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div>
                            <label className="block font-display font-bold mb-2 text-foreground">Store</label>
                            <input
                                type="text"
                                value={store}
                                onChange={(e) => setStore(e.target.value)}
                                placeholder="E.g. Whole Foods Market"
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
                    </div>

                    {/* Items */}
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-3">
                            <label className="font-display font-bold text-foreground">Items</label>
                            <motion.button
                                onClick={addItem}
                                className="flex items-center gap-1 px-3 py-1.5 bg-neo-teal text-black border-[2px] border-black rounded-lg font-bold text-sm cursor-pointer"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Add Item
                            </motion.button>
                        </div>

                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="grid grid-cols-12 gap-2 items-center"
                                >
                                    {/* Name */}
                                    <input
                                        type="text"
                                        value={item.name}
                                        onChange={(e) => updateItem(index, 'name', e.target.value)}
                                        placeholder="Item name"
                                        className="col-span-4 px-3 py-2 bg-card border-[2px] border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:shadow-neo-sm"
                                    />
                                    {/* Category */}
                                    <select
                                        value={item.category}
                                        onChange={(e) => updateItem(index, 'category', e.target.value)}
                                        className="col-span-3 px-2 py-2 bg-card border-[2px] border-border rounded-lg text-sm text-foreground focus:outline-none focus:shadow-neo-sm"
                                    >
                                        {groceryCategories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    {/* Qty */}
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                        placeholder="Qty"
                                        min="1"
                                        className="col-span-2 px-2 py-2 bg-card border-[2px] border-border rounded-lg text-sm text-center text-foreground focus:outline-none focus:shadow-neo-sm"
                                    />
                                    {/* Price */}
                                    <input
                                        type="number"
                                        value={item.unitPrice}
                                        onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                                        placeholder="$0.00"
                                        step="0.01"
                                        className="col-span-2 px-2 py-2 bg-card border-[2px] border-border rounded-lg text-sm text-center text-foreground focus:outline-none focus:shadow-neo-sm"
                                    />
                                    {/* Remove */}
                                    <motion.button
                                        onClick={() => removeItem(index)}
                                        className="col-span-1 flex items-center justify-center p-2 hover:bg-neo-red/20 rounded-lg transition-colors cursor-pointer"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        disabled={items.length <= 1}
                                    >
                                        <Trash2 className={`w-4 h-4 ${items.length <= 1 ? 'text-muted-foreground' : 'text-neo-red'}`} />
                                    </motion.button>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Running Total */}
                    <div className="flex items-center justify-between p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-black/10 mb-6">
                        <span className="font-display font-bold text-lg">Estimated Total</span>
                        <span className="font-display font-bold text-2xl">
                            ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* Submit */}
                    <motion.button
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-neo-green text-black font-display font-bold rounded-lg border-[3px] border-border shadow-neo transition-all cursor-pointer"
                        whileHover={{ scale: 1.02, x: -2, y: -2, boxShadow: '8px 8px 0px 0px var(--border)' }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Plus className="w-5 h-5" />
                        <span>Add Bill</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
