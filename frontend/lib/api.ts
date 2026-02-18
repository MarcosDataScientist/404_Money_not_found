const API_BASE = '/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${url}`, {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options,
    });

    if (!res.ok) {
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

// ============================================
// Dashboard
// ============================================

export interface DashboardSummary {
    total_balance: number;
    monthly_income: number;
    monthly_expenses: number;
    savings_rate: number;
}

export interface MonthlyDataPoint {
    month: string;
    income: number;
    expenses: number;
}

export interface DailyDataPoint {
    day: string;
    income: number;
    expenses: number;
}


export const getDashboardSummary = () =>
    fetchApi<DashboardSummary>('/dashboard/summary');


export const getMonthlyData = () =>
    fetchApi<MonthlyDataPoint[]>('/dashboard/monthly-data');

export const getDailyData = () =>
    fetchApi<DailyDataPoint[]>('/dashboard/daily-data');


// ============================================
// Accounts
// ============================================

export interface ApiAccount {
    id: number;
    name: string;
    type: string;
    initial_balance: number;
    current_balance: number;
    closing_day: number | null;
    due_day: number | null;
    limit: number | null;
    user_id: number | null;
    user_name: string | null;
    household_id: number;
}

export const getAccounts = () =>
    fetchApi<ApiAccount[]>('/accounts');

export const createAccount = (data: {
    name: string;
    type: string;
    initial_balance?: number;
    closing_day?: number;
    due_day?: number;
    limit?: number;
    user_id?: number | null;
}) => fetchApi<{ id: number; message: string }>('/accounts', {
    method: 'POST',
    body: JSON.stringify(data),
});

export const updateAccount = (id: number, data: Partial<ApiAccount>) =>
    fetchApi<{ message: string }>(`/accounts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });

export const deleteAccount = (id: number) =>
    fetchApi<{ message: string }>(`/accounts/${id}`, {
        method: 'DELETE',
    });

// ============================================
// Transactions
// ============================================

export interface ApiTransaction {
    id: number;
    account_id: number;
    category_id: number | null;
    category_name: string | null;
    invoice_id: number | null;
    description: string;
    amount: number;
    date: string;
    type: string;
}

export const getTransactions = (params?: {
    account_id?: number;
    type?: string;
    category_id?: number;
    limit?: number;
}) => {
    const searchParams = new URLSearchParams();
    if (params?.account_id) searchParams.set('account_id', String(params.account_id));
    if (params?.type) searchParams.set('type', params.type);
    if (params?.category_id) searchParams.set('category_id', String(params.category_id));
    if (params?.limit) searchParams.set('limit', String(params.limit));

    const qs = searchParams.toString();
    return fetchApi<ApiTransaction[]>(`/transactions${qs ? `?${qs}` : ''}`);
};

export const createTransaction = (data: {
    account_id: number;
    category_id?: number;
    description?: string;
    amount: number;
    type: string;
    date?: string;
}) => fetchApi<{ id: number; message: string }>('/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
});


export const updateTransaction = (id: number, data: Partial<ApiTransaction>) =>
    fetchApi<{ message: string }>(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });

export const deleteTransaction = (id: number) =>
    fetchApi<{ message: string }>(`/transactions/${id}`, {
        method: 'DELETE',
    });

// ============================================
// Categories
// ============================================

export interface ApiCategory {
    id: number;
    name: string;
    type: string;
    parent_id: number | null;
    color: string | null;
}

export const getCategories = () =>
    fetchApi<ApiCategory[]>('/categories');

export const createCategory = (data: {
    name: string;
    type: string;
    color?: string;
}) => fetchApi<{ id: number; message: string }>('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
});

// ============================================
// Goals
// ============================================

export interface ApiGoal {
    id: number;
    household_id: number;
    name: string;
    target_amount: number;
    current_amount: number;
    deadline: string | null;
}

export const getGoals = () =>
    fetchApi<ApiGoal[]>('/goals');

export const createGoal = (data: {
    name: string;
    target_amount: number;
    current_amount?: number;
    deadline?: string;
}) => fetchApi<{ id: number; message: string }>('/goals', {
    method: 'POST',
    body: JSON.stringify(data),
});

export const updateGoal = (id: number, data: Partial<ApiGoal>) =>
    fetchApi<{ message: string }>(`/goals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });

// ============================================
// Grocery Bills
// ============================================

export interface ApiGroceryItem {
    id: number;
    name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    category: string | null;
}

export interface ApiGroceryBill {
    id: number;
    transaction_id: number | null;
    store_name: string;
    date: string;
    total_amount: number;
    items: ApiGroceryItem[];
}

export const getGroceryBills = () =>
    fetchApi<ApiGroceryBill[]>('/grocery-bills');

export const getGroceryBill = (id: number) =>
    fetchApi<ApiGroceryBill>(`/grocery-bills/${id}`);

export const createGroceryBill = (data: {
    store_name: string;
    date?: string;
    total_amount: number;
    transaction_id?: number;
    items: {
        name: string;
        quantity?: number;
        unit_price: number;
        total_price?: number;
        category?: string;
    }[];
}) => fetchApi<{ id: number; message: string }>('/grocery-bills', {
    method: 'POST',
    body: JSON.stringify(data),
});
// ============================================
// Auth & Users
// ============================================

export interface ApiUser {
    id: number;
    household_id: number;
    name: string;
    username: string;
    email: string;
    created_at: string;
}

export const login = (data: { email: string; password: string }) =>
    fetchApi<{ message: string; user: ApiUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
    });

export const logout = () =>
    fetchApi<{ message: string }>('/auth/logout', {
        method: 'POST',
    });

export const getMe = () =>
    fetchApi<ApiUser>('/auth/me');

export const updateUser = (id: number, data: { name?: string; username?: string; email?: string; password?: string }) =>
    fetchApi<ApiUser>(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });

export const getHouseholdUsers = (householdId: number) =>
    fetchApi<ApiUser[]>(`/users/household/${householdId}`);
