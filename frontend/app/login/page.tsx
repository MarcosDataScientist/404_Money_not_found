"use client";

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function LoginPage() {
    const { login } = useAuth();
    const { success, error: toastError } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await login({ email, password });
            success('Welcome back!');
        } catch (error) {
            toastError('Invalid email or password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="absolute inset-0 bg-neo-image opacity-5 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="bg-card border-[3px] border-border rounded-xl p-8 shadow-neo relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-neo-violet" />

                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-neo-yellow rounded-full flex items-center justify-center mx-auto mb-4 border-[3px] border-border shadow-neo-sm">
                            <Lock className="w-8 h-8 text-black" />
                        </div>
                        <h1 className="font-display font-bold text-3xl mb-2">Welcome Back</h1>
                        <p className="text-neo-gray">Enter your credentials to access your finances</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block font-display font-bold mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neo-gray" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-background border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo focus:border-neo-violet transition-all"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display font-bold mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neo-gray" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-background border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo focus:border-neo-violet transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 bg-black text-white font-display font-bold text-lg rounded-lg border-[3px] border-transparent hover:bg-neo-gray hover:border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Sign In</span>
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </motion.button>
                    </form>

                    <div className="mt-6 text-center text-sm text-neo-gray">
                        <p>Don&apos;t have an account? Ask admin for access.</p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
