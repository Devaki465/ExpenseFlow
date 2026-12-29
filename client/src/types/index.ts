export type TransactionType = 'income' | 'expense';
export type BudgetStatus = 'safe' | 'warning' | 'exceeded';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  month: string;
  category: string;
  limit: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetWithProgress extends Budget {
  spent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
}

export interface BudgetsResponse {
  month: string;
  budgets: BudgetWithProgress[];
  summary: {
    totalBudget: number;
    totalSpent: number;
    exceededCount: number;
    warningCount: number;
    safeCount: number;
  };
}

export interface DashboardSummary {
  month: string;
  currency: 'INR';
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  allTimeBalance: number;
  transactionCount: number;
  recentTransactions: Transaction[];
  alerts: BudgetWithProgress[];
}

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface CategoriesResponse {
  income: string[];
  expense: string[];
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export interface TransactionFilters {
  search?: string;
  type?: TransactionType;
  category?: string;
  month?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'date' | 'amount';
  sortOrder?: 'asc' | 'desc';
}
