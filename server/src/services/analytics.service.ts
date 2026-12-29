import {
  formatMonthLabel,
  getCurrentMonth,
  getRecentMonthKeys,
  roundCurrency,
  roundOneDecimal,
} from '../lib/format.js';
import { budgetsStore, transactionsStore } from '../lib/store.js';
import { calculateBudgetProgress } from './budget.service.js';
import type {
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyTrendPoint,
  TransactionType,
} from '../types/index.js';

export async function getDashboardSummary(month?: string): Promise<DashboardSummary> {
  const targetMonth = month ?? getCurrentMonth();
  const [transactions, budgets] = await Promise.all([
    transactionsStore.read(),
    budgetsStore.read(),
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  let allTimeIncome = 0;
  let allTimeExpenses = 0;

  const monthlyTransactions = transactions
    .filter((tx) => {
      if (tx.type === 'income') allTimeIncome += tx.amount;
      else allTimeExpenses += tx.amount;

      if (tx.date.startsWith(`${targetMonth}-`)) {
        if (tx.type === 'income') totalIncome += tx.amount;
        else totalExpenses += tx.amount;
        return true;
      }
      return false;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });

  const roundedIncome = roundCurrency(totalIncome);
  const roundedExpenses = roundCurrency(totalExpenses);
  const alerts = calculateBudgetProgress(budgets, transactions, targetMonth).filter(
    (budget) => budget.status === 'exceeded' || budget.status === 'warning'
  );

  return {
    month: targetMonth,
    currency: 'INR',
    totalIncome: roundedIncome,
    totalExpenses: roundedExpenses,
    balance: roundCurrency(roundedIncome - roundedExpenses),
    allTimeBalance: roundCurrency(allTimeIncome - allTimeExpenses),
    transactionCount: monthlyTransactions.length,
    recentTransactions: monthlyTransactions.slice(0, 5),
    alerts,
  };
}

export async function getMonthlyTrend(
  monthsCount: number,
  endMonth?: string
): Promise<MonthlyTrendPoint[]> {
  const targetEndMonth = endMonth ?? getCurrentMonth();
  const monthKeys = getRecentMonthKeys(targetEndMonth, monthsCount);
  const transactions = await transactionsStore.read();

  const totals = new Map<string, { income: number; expense: number }>();
  for (const key of monthKeys) {
    totals.set(key, { income: 0, expense: 0 });
  }

  for (const tx of transactions) {
    const key = tx.date.slice(0, 7);
    const bucket = totals.get(key);
    if (!bucket) continue;

    if (tx.type === 'income') {
      bucket.income = roundCurrency(bucket.income + tx.amount);
    } else {
      bucket.expense = roundCurrency(bucket.expense + tx.amount);
    }
  }

  return monthKeys.map((month) => {
    const bucket = totals.get(month) ?? { income: 0, expense: 0 };
    return {
      month,
      label: formatMonthLabel(month),
      income: bucket.income,
      expense: bucket.expense,
      balance: roundCurrency(bucket.income - bucket.expense),
    };
  });
}

export async function getCategoryBreakdown(
  month: string | undefined,
  type: TransactionType
): Promise<{ month: string; type: TransactionType; total: number; items: CategoryBreakdownItem[] }> {
  const targetMonth = month ?? getCurrentMonth();
  const transactions = await transactionsStore.read();

  const byCategory = new Map<string, { amount: number; count: number }>();
  let total = 0;

  for (const tx of transactions) {
    if (tx.type !== type || !tx.date.startsWith(`${targetMonth}-`)) continue;

    const current = byCategory.get(tx.category) ?? { amount: 0, count: 0 };
    current.amount = roundCurrency(current.amount + tx.amount);
    current.count += 1;
    byCategory.set(tx.category, current);
    total = roundCurrency(total + tx.amount);
  }

  const items: CategoryBreakdownItem[] = Array.from(byCategory.entries())
    .map(([category, stats]) => ({
      category,
      amount: stats.amount,
      count: stats.count,
      percentage: total > 0 ? roundOneDecimal((stats.amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return { month: targetMonth, type, total, items };
}
