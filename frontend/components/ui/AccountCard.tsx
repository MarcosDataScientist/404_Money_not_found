"use client";

import { motion } from 'framer-motion';
import { Wallet, CreditCard, TrendingUp, ArrowUpRight, ArrowDownRight, Trash2, Users, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Account } from '@/types';

const typeIconMap: Record<string, LucideIcon> = {
  CHECKING: Wallet,
  CASH: Wallet,
  CREDIT_CARD: CreditCard,
  INVESTMENT: TrendingUp,
};

const typeColorMap: Record<string, string> = {
  CHECKING: '#4ecdc4',
  CASH: '#6bcf7f',
  CREDIT_CARD: '#ff6b6b',
  INVESTMENT: '#a78bfa',
};

const typeLabels: Record<string, string> = {
  CHECKING: 'Checking Account',
  CASH: 'Cash',
  CREDIT_CARD: 'Credit Card',
  INVESTMENT: 'Investment',
};

interface AccountCardProps {
  account: Account;
  index: number;
  onDelete?: (account: Account) => void;
}

export function AccountCard({ account, index, onDelete }: AccountCardProps) {
  const Icon = typeIconMap[account.type] || Wallet;
  const color = typeColorMap[account.type] || '#4ecdc4';
  const isNegative = account.balance < 0;

  const ownerLabel = account.user_name || 'Couple';
  const OwnerIcon = account.user_id === null ? Users : User;

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1]
      }}
      whileTap={{
        scale: 0.98
      }}
      className="
        bg-white border-[3px] border-black rounded-xl p-5 
        shadow-neo relative group
      "
    >
      {/* Delete button — top right */}
      {onDelete && (
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(account);
          }}
          className="
            absolute bottom-3 right-3 p-1.5 rounded-lg
            text-neo-gray/40 hover:text-neo-red hover:bg-neo-red/10
            transition-colors cursor-pointer z-10
          "
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-lg border-[3px] border-black flex items-center justify-center"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg">{account.name}</h4>
            <span className="text-sm text-neo-gray">{typeLabels[account.type] || account.type}</span>
            <div className="flex items-center gap-1 mt-0.5">
              <OwnerIcon className="w-3 h-3 text-neo-gray/60" />
              <span className="text-xs text-neo-gray/60">{ownerLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className="text-sm text-neo-gray">Balance</span>
          <motion.p
            className={`font-display font-bold text-2xl ${isNegative ? 'text-neo-red' : 'text-black'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            {isNegative ? '-' : ''}${Math.abs(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </motion.p>
        </div>
        {account.type === 'CREDIT_CARD' && account.limit && (
          <span className="text-sm font-medium text-neo-gray mr-20">Limit: ${account.limit.toLocaleString()}</span>
        )}
      </div>
    </motion.div>
  );
}
