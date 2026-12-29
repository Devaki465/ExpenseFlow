import type {
  ApiErrorBody,
  BudgetsResponse,
  BudgetWithProgress,
  CategoriesResponse,
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyTrendPoint,
  Transaction,
  TransactionFilters,
  TransactionType,
} from '../types';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Array<{ field: string; message: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const hasBody = init?.body !== undefined && init?.body !== null;
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let payload: ApiErrorBody | null = null;
    try {
      payload = (await response.json()) as ApiErrorBody;
    } catch {
      payload = null;
    }

    throw new ApiError(
      response.status,
      payload?.error?.code ?? 'REQUEST_FAILED',
      payload?.error?.message ?? `Request failed with status ${response.status}`,
      payload?.error?.details
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  health: () =>
    request<{ status: string; service: string; currency: string; timestamp: string }>('/health'),

  getCategories: () => request<CategoriesResponse>('/categories'),

  listTransactions: (filters: TransactionFilters = {}) =>
    request<{ transactions: Transaction[]; count: number }>(
      `/transactions${buildQuery(filters as Record<string, string | number | undefined>)}`
    ),

  getExportUrl: (filters: TransactionFilters = {}) =>
    `/api/transactions/export${buildQuery(filters as Record<string, string | number | undefined>)}`,

  createTransaction: (payload: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTransaction: (
    id: string,
    payload: Partial<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'notes'>> & {
      notes?: string | null;
    }
  ) =>
    request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteTransaction: (id: string) =>
    request<void>(`/transactions/${id}`, { method: 'DELETE' }),

  getBudgets: (month: string) =>
    request<BudgetsResponse>(`/budgets${buildQuery({ month })}`),

  upsertBudget: (payload: { month: string; category: string; limit: number }) =>
    request<BudgetWithProgress>('/budgets', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteBudget: (id: string) =>
    request<void>(`/budgets/${id}`, { method: 'DELETE' }),

  getSummary: (month?: string) =>
    request<DashboardSummary>(`/analytics/summary${buildQuery({ month })}`),

  getMonthlyTrend: (months = 6, endMonth?: string) =>
    request<{ months: MonthlyTrendPoint[] }>(
      `/analytics/monthly${buildQuery({ months, endMonth })}`
    ),

  getCategoryBreakdown: (month?: string, type: TransactionType = 'expense') =>
    request<{
      month: string;
      type: TransactionType;
      total: number;
      items: CategoryBreakdownItem[];
    }>(`/analytics/categories${buildQuery({ month, type })}`),
};
