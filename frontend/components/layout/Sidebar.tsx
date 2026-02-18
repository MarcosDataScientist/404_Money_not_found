"use client";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ShoppingCart,
  Target,
  Settings,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useTransaction } from '@/context/TransactionContext';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/flow-cash', label: 'Flow Cash', icon: ArrowLeftRight },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/grocery-bills', label: 'Grocery Bills', icon: ShoppingCart },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/configs', label: 'Configs', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { openModal } = useTransaction();

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-0 h-full w-64 bg-card border-r-[3px] border-border z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b-[3px] border-border">
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          <div className="w-10 h-10 bg-neo-yellow border-[3px] border-border rounded-lg flex items-center justify-center shadow-neo-sm">
            <span className="font-display font-bold text-xl text-black">F</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-xl leading-none">404</h1>
            <span className="font-display font-bold text-xl leading-none">Money Not Found</span>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link key={item.href} href={item.href} passHref>
              <motion.div
                initial={{ opacity: 0, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg font-display font-medium border-[3px] cursor-pointer my-3
                    ${isActive
                    ? 'bg-neo-yellow text-black border-primary'
                    : 'bg-card text-foreground hover:border-border '
                  }
                `}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Add Transaction Button */}
      <div className="p-4 border-t-[3px] border-border">
        <motion.button
          onClick={openModal}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-neo-green text-black font-display font-bold rounded-lg border-[3px] border-border shadow-neo cursor-pointer"
          whileHover={{
            scale: 1.02,
            translateX: -2,
            translateY: -2,
          }}
          whileTap={{
            scale: 0.98,
            translateX: 2,
            translateY: 2,
          }}
          transition={{
            scale: {
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1]
            }
          }}
        >
          <Plus className="w-5 h-5" />
          <span>Add Transaction</span>
        </motion.button>
      </div>
    </motion.aside>
  );
}
