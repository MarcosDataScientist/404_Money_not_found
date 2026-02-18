"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ApiUser, getMe, login as apiLogin, logout as apiLogout } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: ApiUser | null;
    loading: boolean;
    login: (data: { email: string; password: string }) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<ApiUser | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        refreshUser();
    }, []);

    const refreshUser = async () => {
        try {
            const userData = await getMe();
            setUser(userData);
        } catch (error) {
            console.error('Failed to fetch user', error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (data: { email: string; password: string }) => {
        try {
            const res = await apiLogin(data);
            setUser(res.user);
            router.push('/dashboard'); // or wherever
        } catch (error: any) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await apiLogout();
            setUser(null);
            router.push('/login');
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
