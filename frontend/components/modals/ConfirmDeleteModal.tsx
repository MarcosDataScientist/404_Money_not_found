"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    title: string;
    message: string;
    itemName?: string;
}

export function ConfirmDeleteModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    itemName,
}: ConfirmDeleteModalProps) {
    const [deleting, setDeleting] = useState(false);

    if (!isOpen) return null;

    async function handleConfirm() {
        setDeleting(true);
        try {
            await onConfirm();
        } finally {
            setDeleting(false);
        }
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="bg-card border-[3px] border-border rounded-xl p-6 w-full max-w-sm shadow-neo-lg"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Icon */}
                    <div className="flex justify-center mb-4">
                        <div className="w-14 h-14 rounded-full bg-neo-red/20 border-[3px] border-neo-red flex items-center justify-center">
                            <AlertTriangle className="w-7 h-7 text-neo-red" />
                        </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-display font-bold text-xl text-foreground text-center mb-2">{title}</h3>
                    <p className="text-sm text-muted-foreground text-center mb-1">{message}</p>
                    {itemName && (
                        <p className="text-center font-display font-bold text-foreground mb-6">
                            &quot;{itemName}&quot;
                        </p>
                    )}

                    {/* Buttons */}
                    <div className="flex gap-3 mt-6">
                        <motion.button
                            onClick={onClose}
                            disabled={deleting}
                            className="flex-1 px-4 py-2.5 rounded-lg border-[3px] border-border font-display font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Cancel
                        </motion.button>
                        <motion.button
                            onClick={handleConfirm}
                            disabled={deleting}
                            className={`
                                flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-[3px] border-black 
                                bg-neo-red text-white font-display font-bold shadow-neo-sm
                                cursor-pointer transition-all
                                ${deleting ? 'opacity-70 cursor-not-allowed' : ''}
                            `}
                            whileHover={deleting ? {} : { scale: 1.02 }}
                            whileTap={deleting ? {} : { scale: 0.98 }}
                        >
                            {deleting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : null}
                            <span>{deleting ? 'Deleting...' : 'Delete'}</span>
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
