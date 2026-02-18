import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  DollarSign,
  Zap,
  Briefcase,
  Car,
  ArrowRightLeft,
  Utensils,
  Film,
  Pencil,
  Trash2
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Transaction } from '@/types';

const iconMap: Record<string, LucideIcon> = {
  ShoppingCart,
  DollarSign,
  Zap,
  Briefcase,
  Car,
  ArrowRightLeft,
  Utensils,
  Film,
};

// Map category names to colors
const categoryColorMap: Record<string, string> = {
  'Food': '#ff6b6b',
  'Transport': '#4ecdc4',
  'Utilities': '#ffe66d',
  'Entertainment': '#a78bfa',
  'Salary': '#6bcf7f',
  'Freelance': '#95e1d3',
  'Savings': '#ffb347',
};

interface TransactionListProps {
  transactions: Transaction[];
  limit?: number;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
}

export function TransactionList({ transactions, limit, onEdit, onDelete }: TransactionListProps) {
  const displayTransactions = limit ? transactions.slice(0, limit) : transactions;

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {displayTransactions.map((transaction, index) => {
          const color = categoryColorMap[transaction.category] || 'var(--muted)';
          const Icon = transaction.icon ? iconMap[transaction.icon] : ShoppingCart;
          const isIncome = transaction.type === 'income';

          return (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: [0.16, 1, 0.3, 1]
              }}
              whileHover={{
                scale: 1.02,
                backgroundColor: 'var(--accent)',
              }}
              className="
                flex items-center justify-between p-4 
                bg-card border-[3px] border-border rounded-xl 
                shadow-neo-sm hover:shadow-neo
                duration-50 cursor-pointer
              "
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-lg border-[3px] border-border flex items-center justify-center"
                  style={{ backgroundColor: color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-foreground">{transaction.description}</h4>
                  <div className="flex items-center gap-2 text-sm text-neo-gray">
                    <span>{transaction.category}</span>
                    <span>•</span>
                    <span>{new Date(transaction.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <motion.span
                  className={`
                    font-display font-bold text-xl
                    ${isIncome ? 'text-neo-green' : 'text-neo-red'}
                  `}
                  whileHover={{ scale: 1.1 }}
                >
                  {isIncome ? '+' : '-'}${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </motion.span>

                {(onEdit || onDelete) && (
                  <div className="flex items-center gap-2">
                    {onEdit && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onEdit(transaction); }}
                        className="p-2 text-muted-foreground hover:text-neo-blue hover:bg-neo-blue/10 rounded-lg transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(transaction); }}
                        className="p-2 text-muted-foreground hover:text-neo-red hover:bg-neo-red/10 rounded-lg transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
