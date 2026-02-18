"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

// ── Types ──────────────────────────────────────────

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
    id: string;
    type: ToastType;
    title: string;
    message?: string;
    duration?: number;
}

interface ToastContextType {
    toasts: Toast[];
    addToast: (toast: Omit<Toast, 'id'>) => void;
    removeToast: (id: string) => void;
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
    warning: (title: string, message?: string) => void;
    info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// ── Style maps ─────────────────────────────────────

const iconMap = {
    success: CheckCircle2,
    error: XCircle,
    warning: AlertTriangle,
    info: Info,
};

const styleMap = {
    success: {
        bg: 'bg-neo-green',
        border: 'border-black',
        icon: 'text-black',
    },
    error: {
        bg: 'bg-neo-red',
        border: 'border-black',
        icon: 'text-white',
        text: 'text-white',
    },
    warning: {
        bg: 'bg-neo-yellow',
        border: 'border-black',
        icon: 'text-black',
    },
    info: {
        bg: 'bg-neo-teal',
        border: 'border-black',
        icon: 'text-black',
    },
};

// ── Toast component ────────────────────────────────

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
    const Icon = iconMap[toast.type];
    const styles = styleMap[toast.type];
    const textColor = (styles as any).text || 'text-black';

    React.useEffect(() => {
        const timer = setTimeout(onRemove, toast.duration || 5000);
        return () => clearTimeout(timer);
    }, [toast.duration, onRemove]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`
        relative flex items-start gap-3 p-4 pr-10 rounded-xl
        border-[3px] ${styles.border} ${styles.bg}
        shadow-neo-sm min-w-[320px] max-w-[420px]
      `}
        >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${styles.icon}`} />
            <div className="flex-1 min-w-0">
                <p className={`font-display font-bold text-sm ${textColor}`}>{toast.title}</p>
                {toast.message && (
                    <p className={`text-xs mt-0.5 ${textColor} opacity-80`}>{toast.message}</p>
                )}
            </div>
            <button
                onClick={onRemove}
                className={`absolute top-3 right-3 p-0.5 rounded-md hover:bg-black/10 transition-colors cursor-pointer ${textColor}`}
            >
                <X className="w-4 h-4" />
            </button>

            {/* Progress bar */}
            <motion.div
                className="absolute bottom-0 left-0 h-1 bg-black/20 rounded-b-lg"
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: (toast.duration || 5000) / 1000, ease: 'linear' }}
            />
        </motion.div>
    );
}

// ── Provider ───────────────────────────────────────

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        setToasts(prev => [...prev, { ...toast, id }]);
    }, []);

    const success = useCallback((title: string, message?: string) => {
        addToast({ type: 'success', title, message });
    }, [addToast]);

    const error = useCallback((title: string, message?: string) => {
        addToast({ type: 'error', title, message, duration: 7000 });
    }, [addToast]);

    const warning = useCallback((title: string, message?: string) => {
        addToast({ type: 'warning', title, message });
    }, [addToast]);

    const info = useCallback((title: string, message?: string) => {
        addToast({ type: 'info', title, message });
    }, [addToast]);

    return (
        <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
            {children}

            {/* Toast container — fixed top-right */}
            <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {toasts.map(toast => (
                        <div key={toast.id} className="pointer-events-auto">
                            <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
                        </div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

// ── Hook ───────────────────────────────────────────

export function useToast() {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
