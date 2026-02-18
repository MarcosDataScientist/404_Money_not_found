"use client";

import { Bell, Search, User } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between mb-8"
    >
      <div>
        <motion.h1
          className="font-display font-bold text-3xl text-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            className="text-neo-gray mt-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {subtitle}
          </motion.p>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <motion.div
          className="relative"
          whileHover={{ scale: 1.02 }}
        >
          <input
            type="text"
            placeholder="Search..."
            className="w-64 px-4 py-2 pl-10 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all duration-200"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        </motion.div>

        {/* Notifications */}
        <motion.button
          className="relative p-2 bg-card border-[3px] border-border rounded-lg shadow-neo-sm hover:shadow-neo cursor-pointer"
          whileHover={{ scale: 1.05, translateY: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <Bell className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-neo-red text-white text-xs font-bold rounded-full flex items-center justify-center border-[2px] border-border">
            3
          </span>
        </motion.button>

        {/* Profile */}
        <motion.button
          className="flex items-center gap-2 px-1 py-1 bg-card border-[3px] border-black rounded-lg shadow-neo-sm hover:shadow-neo cursor-pointer"
          whileHover={{ scale: 1.02, translateY: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-8 h-8 bg-neo-teal rounded-full border-[2px] border-black flex items-center justify-center">
            <User className="w-4 h-4 text-black" />
          </div>
        </motion.button>
      </div>
    </motion.header>
  );
}
