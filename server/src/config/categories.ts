export const TRANSACTION_TYPES = ['income', 'expense'] as const;

export const EXPENSE_CATEGORIES = [
  'Food',
  'Housing',
  'Utilities',
  'Transport',
  'Healthcare',
  'Entertainment',
  'Shopping',
  'Education',
  'Other',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other',
] as const;

export const CATEGORIES_BY_TYPE = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
} as const;

export const BUDGET_WARNING_THRESHOLD = 80;
export const BUDGET_EXCEEDED_THRESHOLD = 100;

export function isValidCategoryForType(type: 'income' | 'expense', category: string): boolean {
  const allowed: readonly string[] = CATEGORIES_BY_TYPE[type];
  return allowed.includes(category);
}
