export interface Account {
    id: number;
    name: string;
    type: string;
    balance: number;
    initial_balance: number;
    closing_day: number | null;
    due_day: number | null;
    limit: number | null;
    user_id: number | null;
    user_name?: string | null;
    household_id: number;
}

export interface Transaction {
    id: string;
    accountId: string;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    description: string;
    category: string;
    date: string;
    icon?: string;
}

export interface Category {
    id: number;
    name: string;
    type: 'income' | 'expense';
    color: string | null;
    parent_id: number | null;
}

export interface FinancialGoal {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    deadline?: string;
    color: string;
    icon: string;
}

export interface Budget {
    id: string;
    categoryId: string;
    limit: number;
    spent: number;
    period: 'monthly' | 'weekly' | 'yearly';
}

export interface MonthlyData {
    month: string;
    income: number;
    expenses: number;
}

export interface GroceryItem {
    id: number;
    name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    category: string | null;
}

export interface GroceryBill {
    id: number;
    store_name: string;
    date: string;
    total_amount: number;
    transaction_id: number | null;
    items: GroceryItem[];
}

export type ViewType = 'dashboard' | 'flow-cash' | 'accounts' | 'goals' | 'grocery-bills' | 'configs';
