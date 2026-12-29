import { randomUUID } from 'node:crypto';
import { isValidCategoryForType } from '../config/categories.js';
import { roundCurrency } from '../lib/format.js';
import { transactionsStore } from '../lib/store.js';
import { AppError } from '../middleware/errorHandler.js';
import type { Transaction, TransactionFilters } from '../types/index.js';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../validators/transaction.schema.js';

export function applyTransactionFilters(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const normalizedSearch = filters.search?.toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filters.type && tx.type !== filters.type) {
      return false;
    }

    if (filters.category && tx.category.toLowerCase() !== filters.category.toLowerCase()) {
      return false;
    }

    if (filters.month && !tx.date.startsWith(`${filters.month}-`)) {
      return false;
    }

    if (filters.startDate && tx.date < filters.startDate) {
      return false;
    }

    if (filters.endDate && tx.date > filters.endDate) {
      return false;
    }

    if (normalizedSearch) {
      const haystack = `${tx.title} ${tx.category} ${tx.notes ?? ''}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });

  const multiplier = filters.sortOrder === 'asc' ? 1 : -1;

  return filtered.sort((a, b) => {
    if (filters.sortBy === 'amount') {
      if (a.amount !== b.amount) {
        return (a.amount - b.amount) * multiplier;
      }
    } else if (a.date !== b.date) {
      return a.date.localeCompare(b.date) * multiplier;
    }

    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function listTransactions(filters: TransactionFilters): Promise<Transaction[]> {
  const all = await transactionsStore.read();
  return applyTransactionFilters(all, filters);
}

export async function getTransactionById(id: string): Promise<Transaction> {
  const all = await transactionsStore.read();
  const found = all.find((tx) => tx.id === id);
  if (!found) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', `Transaction not found: ${id}`);
  }
  return found;
}

export async function createTransaction(input: CreateTransactionInput): Promise<Transaction> {
  const now = new Date().toISOString();
  const transaction: Transaction = {
    id: randomUUID(),
    type: input.type,
    title: input.title,
    amount: roundCurrency(input.amount),
    category: input.category,
    date: input.date,
    ...(input.notes ? { notes: input.notes } : {}),
    createdAt: now,
    updatedAt: now,
  };

  return transactionsStore.update((items) => ({
    data: [transaction, ...items],
    result: transaction,
  }));
}

export async function updateTransaction(
  id: string,
  input: UpdateTransactionInput
): Promise<Transaction> {
  return transactionsStore.update((items) => {
    const index = items.findIndex((tx) => tx.id === id);
    if (index === -1) {
      throw new AppError(404, 'TRANSACTION_NOT_FOUND', `Transaction not found: ${id}`);
    }

    const existing = items[index];
    const nextType = input.type ?? existing.type;
    const nextCategory = input.category ?? existing.category;

    if (!isValidCategoryForType(nextType, nextCategory)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid category for transaction type', [
        {
          field: 'category',
          message: `Category "${nextCategory}" is not valid for ${nextType} transactions`,
        },
      ]);
    }

    let nextNotes = existing.notes;
    if (input.notes === null || input.notes === '') {
      nextNotes = undefined;
    } else if (input.notes !== undefined) {
      nextNotes = input.notes;
    }

    const updated: Transaction = {
      ...existing,
      type: nextType,
      title: input.title ?? existing.title,
      amount: input.amount !== undefined ? roundCurrency(input.amount) : existing.amount,
      category: nextCategory,
      date: input.date ?? existing.date,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    if (nextNotes !== undefined) {
      updated.notes = nextNotes;
    } else {
      delete updated.notes;
    }

    const nextItems = [...items];
    nextItems[index] = updated;

    return { data: nextItems, result: updated };
  });
}

export async function deleteTransaction(id: string): Promise<void> {
  await transactionsStore.update((items) => {
    const exists = items.some((tx) => tx.id === id);
    if (!exists) {
      throw new AppError(404, 'TRANSACTION_NOT_FOUND', `Transaction not found: ${id}`);
    }
    return {
      data: items.filter((tx) => tx.id !== id),
      result: undefined,
    };
  });
}
