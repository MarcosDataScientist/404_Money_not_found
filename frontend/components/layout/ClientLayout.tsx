"use client";

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { AddTransactionModal } from '@/components/modals/AddTransactionModal';
import { TransactionProvider, useTransaction } from '@/context/TransactionContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/components/theme-provider';

function LayoutContent({ children }: { children: ReactNode }) {
    const { isModalOpen, closeModal } = useTransaction();
    const pathname = usePathname();
    const isLoginPage = pathname === '/login';

    if (isLoginPage) {
        return <main className="min-h-screen">{children}</main>;
    }

    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <main className="ml-64 min-h-screen p-8">
                {children}
            </main>
            <AddTransactionModal isOpen={isModalOpen} onClose={closeModal} />
        </div>
    );
}

export function ClientLayout({ children }: { children: ReactNode }) {
    return (
        <AuthProvider>
            <TransactionProvider>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <ToastProvider>
                        <LayoutContent>{children}</LayoutContent>
                    </ToastProvider>
                </ThemeProvider>
            </TransactionProvider>
        </AuthProvider>
    );
}


