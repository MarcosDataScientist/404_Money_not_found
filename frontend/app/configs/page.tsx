"use client";

import { motion } from 'framer-motion';
import {
    User,
    Bell,
    Shield,
    CreditCard,
    Globe,
    Moon,
    ChevronRight,
    Check,
    Mail,
    Smartphone,
    Lock,
    Eye,
    EyeOff,
    Save,
    LogOut,
    Users
} from 'lucide-react';
import { Header } from '@/components/layout/Header';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/context/AuthContext';
import { ApiUser, getHouseholdUsers, updateUser } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/navigation';

export default function Configs() {
    const { user, logout, refreshUser, loading } = useAuth();
    const { success, error: toastError } = useToast();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        sms: false,
        marketing: false,
    });

    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Profile State
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Household State
    const [householdMembers, setHouseholdMembers] = useState<ApiUser[]>([]);

    useEffect(() => {
        setMounted(true);
        if (!loading && !user) {
            router.push('/login');
            return;
        }

        if (user) {
            const names = user.name.split(' ');
            setFirstName(names[0] || '');
            setLastName(names.slice(1).join(' ') || '');
            setUsername(user.username || '');
            setEmail(user.email);

            // Fetch household members
            getHouseholdUsers(user.household_id).then(members => {
                setHouseholdMembers(members.filter(m => m.id !== user.id));
            }).catch(err => console.error(err));
        }
    }, [user, loading, router]);

    const [currency, setCurrency] = useState('USD');
    const [language, setLanguage] = useState('en');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'household', label: 'Household', icon: Users },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'preferences', label: 'Preferences', icon: Globe },
    ];

    const handleSaveProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            const fullName = `${firstName} ${lastName}`.trim();
            await updateUser(user.id, {
                name: fullName,
                username: username,
                email: email
            });
            await refreshUser();
            success('Profile updated successfully');
        } catch (error) {
            toastError('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    if (!mounted) return null;

    return (
        <>
            <Header title="Configs" subtitle="Manage your preferences" />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
            >
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Sidebar */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0 }}
                        className="lg:col-span-1"
                    >
                        {/* User Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border-[3px] border-border rounded-xl p-6 shadow-neo mb-4"
                        >
                            <div className="flex items-center">
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mr-4">
                                    <User className="w-8 h-8 text-primary-foreground" />
                                </div>
                                <div>
                                    <h4 className="font-display font-bold text-lg">{user?.name || 'User'}</h4>
                                    <p className="text-sm text-neo-gray truncate max-w-[150px]">{user?.email || ''}</p>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t-[2px] border-border/10">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-neo-gray">Member since</span>
                                    <span className="font-medium">
                                        {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                        <div className="bg-card border-[3px] border-border rounded-xl p-4 shadow-neo">
                            <nav className="space-y-2">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const isActive = activeTab === tab.id;

                                    return (
                                        <motion.button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`
                        w-full flex items-center gap-3 px-4 py-3 rounded-lg font-display font-medium border-[3px] cursor-pointer
                        ${isActive
                                                    ? 'bg-neo-yellow text-black border-primary'
                                                    : 'bg-card text-foreground hover:border-border'
                                                }
                      `}
                                            whileHover={{ x: 4 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span>{tab.label}</span>
                                            <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${isActive ? 'rotate-90' : ''}`} />
                                        </motion.button>
                                    );
                                })}

                                <div className="my-2 border-t border-border/20"></div>

                                <motion.button
                                    onClick={logout}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-display font-medium border-[3px] border-transparent text-red-500 hover:bg-red-50 hover:border-red-200 cursor-pointer"
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>Logout</span>
                                </motion.button>
                            </nav>
                        </div>
                    </motion.div>

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-3"
                    >
                        <div className="bg-card border-[3px] border-border rounded-xl p-6 shadow-neo h-full">
                            {/* Profile Tab */}
                            {activeTab === 'profile' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-display font-bold text-2xl">Profile Settings</h3>
                                        <motion.button
                                            onClick={handleSaveProfile}
                                            disabled={isSaving}
                                            className="flex items-center gap-2 px-4 py-2 bg-neo-green text-black font-display font-bold rounded-lg border-[3px] border-border shadow-neo-sm hover:shadow-neo cursor-pointer disabled:opacity-50"
                                            whileHover={{ scale: 1.02, x: -2, y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <Save className="w-4 h-4" />
                                            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                                        </motion.button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block font-display font-bold mb-2">First Name</label>
                                            <input
                                                type="text"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-display font-bold mb-2">Last Name</label>
                                            <input
                                                type="text"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block font-display font-bold mb-2">Username</label>
                                            <input
                                                type="text"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block font-display font-bold mb-2">Email</label>
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Household Tab */}
                            {activeTab === 'household' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <h3 className="font-display font-bold text-2xl">Household Members</h3>
                                    <p className="text-neo-gray">Manage who has access to this household.</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Current User (You) */}
                                        <div className="bg-neo-yellow/20 border-[3px] border-neo-yellow rounded-xl p-6 relative">
                                            <div className="absolute top-4 right-4 bg-neo-yellow text-black text-xs font-bold px-2 py-1 rounded border-2 border-black">
                                                YOU
                                            </div>
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-16 h-16 bg-neo-yellow rounded-full flex items-center justify-center border-[3px] border-black">
                                                    <User className="w-8 h-8 text-black" />
                                                </div>
                                                <div>
                                                    <h4 className="font-display font-bold text-xl">{firstName} {lastName}</h4>
                                                    <p className="text-sm text-neo-gray">{email}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Other Members */}
                                        {householdMembers.map(member => (
                                            <div key={member.id} className="bg-card border-[3px] border-border rounded-xl p-6">
                                                <div className="flex items-center gap-4 mb-4">
                                                    <div className="w-16 h-16 bg-neo-blue rounded-full flex items-center justify-center border-[3px] border-black">
                                                        <User className="w-8 h-8 text-black" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-display font-bold text-xl">{member.name}</h4>
                                                        <p className="text-sm text-neo-gray">{member.email}</p>
                                                        <p className="text-xs text-neo-gray mt-1">Partner</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {householdMembers.length === 0 && (
                                            <div className="col-span-1 md:col-span-2 p-8 text-center border-[3px] border-dashed border-border/30 rounded-xl">
                                                <p className="text-neo-gray">No other members in this household yet.</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* Notifications Tab */}
                            {activeTab === 'notifications' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <h3 className="font-display font-bold text-2xl">Notification Preferences</h3>

                                    <div className="space-y-4">
                                        {[
                                            { id: 'email', label: 'Email Notifications', description: 'Receive updates via email', icon: Mail },
                                            { id: 'push', label: 'Push Notifications', description: 'Receive push notifications', icon: Bell },
                                            { id: 'sms', label: 'SMS Notifications', description: 'Receive text messages', icon: Smartphone },
                                            { id: 'marketing', label: 'Marketing Emails', description: 'Receive promotional content', icon: Mail },
                                        ].map((item) => {
                                            const Icon = item.icon;
                                            const isEnabled = notifications[item.id as keyof typeof notifications];

                                            return (
                                                <motion.div
                                                    key={item.id}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="flex items-center justify-between p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                            <Icon className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <p className="font-display font-bold">{item.label}</p>
                                                            <p className="text-sm text-neo-gray">{item.description}</p>
                                                        </div>
                                                    </div>
                                                    <motion.button
                                                        onClick={() => setNotifications(prev => ({ ...prev, [item.id]: !isEnabled }))}
                                                        className={`
                                  w-14 h-8 rounded-full border-[3px] border-border transition-colors relative cursor-pointer
                                  ${isEnabled ? 'bg-neo-green' : 'bg-gray-300'}
                                `}
                                                        whileTap={{ scale: 0.95 }}
                                                    >
                                                        <motion.div
                                                            className="w-5 h-5 bg-card rounded-full border-[2px] border-border absolute top-1/2 -translate-y-1/2"
                                                            animate={{ left: isEnabled ? 'calc(100% - 22px)' : '4px' }}
                                                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                        />
                                                    </motion.button>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {/* Security Tab */}
                            {activeTab === 'security' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <h3 className="font-display font-bold text-2xl">Security Settings</h3>

                                    <div className="space-y-4">
                                        <div className="p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                    <Lock className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-display font-bold">Change Password</p>
                                                    <p className="text-sm text-neo-gray">Update your password regularly</p>
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? 'text' : 'password'}
                                                        placeholder="Current Password"
                                                        className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                                    />
                                                    <button
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                                    >
                                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                    </button>
                                                </div>
                                                <input
                                                    type="password"
                                                    placeholder="New Password"
                                                    className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                                />
                                                <input
                                                    type="password"
                                                    placeholder="Confirm New Password"
                                                    className="w-full px-4 py-3 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div className="p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                        <Shield className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="font-display font-bold">Two-Factor Authentication</p>
                                                        <p className="text-sm text-neo-gray">Add an extra layer of security</p>
                                                    </div>
                                                </div>
                                                <motion.button
                                                    className="px-4 py-2 bg-neo-green text-black font-display font-bold rounded-lg border-[3px] border-border shadow-neo-sm hover:shadow-neo cursor-pointer"
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                >
                                                    Enable
                                                </motion.button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Preferences Tab */}
                            {activeTab === 'preferences' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <h3 className="font-display font-bold text-2xl">App Preferences</h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                    <Moon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-display font-bold">Dark Mode</p>
                                                    <p className="text-sm text-neo-gray ">Toggle dark theme</p>
                                                </div>
                                            </div>
                                            <motion.button
                                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                                className={`
                          w-14 h-8 rounded-full border-[3px] border-border transition-colors relative cursor-pointer
                          ${theme === 'dark' ? 'bg-neo-violet' : 'bg-gray-300'}
                        `}
                                                whileTap={{ scale: 0.95 }}
                                            >
                                                <motion.div
                                                    className="w-5 h-5 bg-card rounded-full border-[2px] border-border absolute top-1/2 -translate-y-1/2"
                                                    animate={{ left: theme === 'dark' ? 'calc(100% - 22px)' : '4px' }}
                                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                />
                                            </motion.button>
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                    <Globe className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-display font-bold">Currency</p>
                                                    <p className="text-sm text-neo-gray">Select your preferred currency</p>
                                                </div>
                                            </div>
                                            <select
                                                value={currency}
                                                onChange={(e) => setCurrency(e.target.value)}
                                                className="px-4 py-2 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all font-medium cursor-pointer"
                                            >
                                                <option value="USD">USD ($)</option>
                                                <option value="EUR">EUR (€)</option>
                                                <option value="GBP">GBP (£)</option>
                                                <option value="JPY">JPY (¥)</option>
                                            </select>
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-neo-yellow/20 rounded-lg border-[2px] border-border/10">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-card rounded-lg border-[2px] border-border">
                                                    <Globe className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-display font-bold">Language</p>
                                                    <p className="text-sm text-neo-gray">Select your language</p>
                                                </div>
                                            </div>
                                            <select
                                                value={language}
                                                onChange={(e) => setLanguage(e.target.value)}
                                                className="px-4 py-2 bg-card border-[3px] border-border rounded-lg shadow-neo-sm focus:outline-none focus:shadow-neo transition-all font-medium cursor-pointer"
                                            >
                                                <option value="en">English</option>
                                                <option value="es">Español</option>
                                                <option value="fr">Français</option>
                                                <option value="de">Deutsch</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </>
    );
}
