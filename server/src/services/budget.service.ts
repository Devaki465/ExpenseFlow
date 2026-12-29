import { randomUUID } from 'node:crypto';
import {
  BUDGET_EXCEEDED_THRESHOLD,
  BUDGET_WARNING_THRESHOLD,
} from '../config/categories.js';
import { roundCurrency, roundOneDecimal } from '../lib/format.js';
import { budgetsStore, transactionsStore } from '../lib/store.js';
import { AppError } from '../middleware/errorHandler.js';
import type {
  Budget,
  BudgetsResponse,
  BudgetStatus,
  BudgetWithProgress,
  Transaction,
} from '../types/index.js';
import type { UpsertBudgetInput } from '../validators/budget.schema.js';

function resolveBudgetStatus(percentage: number): BudgetStatus {
  if (percentage > BUDGET_EXCEEDED_THRESHOLD) {
    return 'exceeded';
  }
  if (percentage >= BUDGET_WARNING_THRESHOLD) {
    return 'warning';
  }
  return 'safe';
}

export function calculateBudgetProgress(
  budgets: Budget[],
  transactions: Transaction[],
  month: string
): BudgetWithProgress[] {
  const spendByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type === 'expense' && tx.date.startsWith(`${month}-`)) {
      const current = spendByCategory.get(tx.category) ?? 0;
      spendByCategory.set(tx.category, roundCurrency(current + tx.amount));
    }
  }

  return budgets
    .filter((budget) => budget.month === month)
    .map((budget) => {
      const spent = roundCurrency(spendByCategory.get(budget.category) ?? 0);
      const remaining = roundCurrency(budget.limit - spent);
      const percentage =
        budget.limit > 0 ? roundOneDecimal((spent / budget.limit) * 100) : 0;
      const status = resolveBudgetStatus(percentage);

      return {
        ...budget,
        spent,
        remaining,
        percentage,
        status,
      };
    })
    .sort((a, b) => b.percentage - a.percentage || a.category.localeCompare(b.category));
}

export async function getBudgetsForMonth(month: string): Promise<BudgetsResponse> {
  const [budgets, transactions] = await Promise.all([
    budgetsStore.read(),
    transactionsStore.read(),
  ]);

  const enriched = calculateBudgetProgress(budgets, transactions, month);

  const summary = enriched.reduce(
    (acc, budget) => {
      acc.totalBudget = roundCurrency(acc.totalBudget + budget.limit);
      acc.totalSpent = roundCurrency(acc.totalSpent + budget.spent);
      if (budget.status === 'exceeded') acc.exceededCount += 1;
      else if (budget.status === 'warning') acc.warningCount += 1;
      else acc.safeCount += 1;
      return acc;
    },
    {
      totalBudget: 0,
      totalSpent: 0,
      exceededCount: 0,
      warningCount: 0,
      safeCount: 0,
    }
  );

  return { month, budgets: enriched, summary };
}

export async function upsertBudget(input: UpsertBudgetInput): Promise<BudgetWithProgress> {
  const saved = await budgetsStore.update((items) => {
    const now = new Date().toISOString();
    const index = items.findIndex(
      (b) => b.month === input.month && b.category === input.category
    );

    if (index !== -1) {
      const updated: Budget = {
        ...items[index],
        limit: roundCurrency(input.limit),
        updatedAt: now,
      };
      const next = [...items];
      next[index] = updated;
      return { data: next, result: updated };
    }

    const created: Budget = {
      id: randomUUID(),
      month: input.month,
      category: input.category,
      limit: roundCurrency(input.limit),
      createdAt: now,
      updatedAt: now,
    };

    return { data: [...items, created], result: created };
  });

  const transactions = await transactionsStore.read();
  const [withProgress] = calculateBudgetProgress([saved], transactions, saved.month);
  return withProgress;
}

export async function deleteBudget(id: string): Promise<void> {
  await budgetsStore.update((items) => {
    const exists = items.some((b) => b.id === id);
    if (!exists) {
      throw new AppError(404, 'BUDGET_NOT_FOUND', `Budget not found: ${id}`);
    }
    return {
      data: items.filter((b) => b.id !== id),
      result: undefined,
    };
  });
}
