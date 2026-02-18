"use client";

import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { Transaction, Category } from '@/types';

interface BudgetDonutProps {
  categories: Category[];
  transactions: Transaction[];
}

export function BudgetDonut({ categories, transactions }: BudgetDonutProps) {
  // Calculate spending by category
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const data = expenseCategories.map(cat => {
    const spent = transactions
      .filter(t => t.category === cat.name && t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      name: cat.name,
      value: spent,
      color: cat.color || '#ccc',
      budget: 0,
    };
  }).filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = item.budget > 0 ? Math.round((item.value / item.budget) * 100) : 0;
      return (
        <div className="bg-white border-[3px] border-black rounded-lg p-3 shadow-neo">
          <p className="font-display font-bold mb-1">{item.name}</p>
          <p className="text-sm">Spent: ${item.value.toLocaleString()}</p>
          {item.budget > 0 && (
            <p className="text-sm">Budget: ${item.budget.toLocaleString()}</p>
          )}
          {item.budget > 0 && (
            <p className={`text-sm font-bold mt-1 ${percentage > 100 ? 'text-neo-red' : 'text-neo-green'}`}>
              {percentage}% used
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white border-[3px] border-black rounded-xl p-6 shadow-neo"
    >
      <h3 className="font-display font-bold text-xl mb-4">Budget Overview</h3>

      {data.length === 0 ? (
        <p className="text-neo-gray text-center py-8">No expense data yet</p>
      ) : (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="#000"
                  strokeWidth={3}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      className="transition-all duration-300"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            {data.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="flex items-center gap-2"
              >
                <div
                  className="w-4 h-4 rounded border-[2px] border-black"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm font-medium truncate">{item.name}</span>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
