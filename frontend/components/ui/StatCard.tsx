import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface StatCardProps {
  title: string;
  amount: number;
  currency?: string;
  trend?: number;
  trendLabel?: string;
  color: 'green' | 'teal' | 'red' | 'yellow' | 'violet' | 'pink' | 'white';
  icon: LucideIcon;
  delay?: number;
}

const colorMap = {
  green: 'bg-neo-green',
  teal: 'bg-neo-teal',
  red: 'bg-neo-red',
  yellow: 'bg-neo-yellow',
  violet: 'bg-neo-violet',
  pink: 'bg-neo-pink',
  white: 'bg-white',
};

const iconBgMap = {
  green: 'bg-card/30',
  teal: 'bg-card/30',
  red: 'bg-card/30',
  yellow: 'bg-foreground/10',
  violet: 'bg-card/30',
  pink: 'bg-foreground/10',
  white: 'bg-white/10',
};

function AnimatedNumber({ value, prefix = '', currency = '' }: { value: number; prefix?: string; currency?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(current);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return (
    <span>
      {prefix}{currency}{displayValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  );
}

export function StatCard({ 
  title, 
  amount, 
  currency = '$', 
  trend, 
  trendLabel,
  color,
  icon: Icon,
  delay = 0 
}: StatCardProps) {
  const isPositive = trend ? trend >= 0 : amount >= 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.4, 
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={{ 
        rotateX: 0,
        rotateY: 0,
        scale: 1.02,
      }}
      whileTap={{
        scale: 0.98,
      }}
      className={`
        ${colorMap[color]} 
        border-[3px] border-border rounded-xl p-6 
        shadow-neo hover:shadow-neo-lg
        cursor-pointer
      `}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg ${iconBgMap[color]} border-[2px] border-border/20`}>
          <Icon className="w-6 h-6" />
        </div>
        {trend !== undefined && (
          <div className={`
            flex items-center gap-1 px-2 py-1 rounded-full border-[2px] border-border text-xs font-bold
            ${isPositive ? 'bg-neo-green text-black' : 'bg-neo-red text-white'}
          `}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      
      <p className="font-medium text-foreground/70 mb-1">{title}</p>
      <h3 className="font-display font-bold text-3xl text-foreground mb-2">
        <AnimatedNumber value={Math.abs(amount)} prefix={amount < 0 ? '-' : ''} currency={currency} />
      </h3>
      
      {trendLabel && (
        <p className="text-sm text-foreground/60">{trendLabel}</p>
      )}
    </motion.div>
  );
}
