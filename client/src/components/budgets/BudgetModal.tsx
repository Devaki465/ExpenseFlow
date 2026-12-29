import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api, ApiError } from '../../api/client';
import type { BudgetWithProgress } from '../../types';
import { formatINR, formatMonth } from '../../utils/format';

interface BudgetModalProps {
  open: boolean;
  month: string;
  expenseCategories: string[];
  existingBudgets: BudgetWithProgress[];
  budget?: BudgetWithProgress | null;
  onClose: () => void;
  onSaved: (budget: BudgetWithProgress, updatedExisting: boolean) => void;
  onError: (message: string) => void;
}

export function BudgetModal({
  open,
  month,
  expenseCategories,
  existingBudgets,
  budget,
  onClose,
  onSaved,
  onError,
}: BudgetModalProps) {
  const isEditing = Boolean(budget);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<{ category?: string; limit?: string; form?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (budget) {
      setCategory(budget.category);
      setLimit(String(budget.limit));
    } else {
      const existingSet = new Set(existingBudgets.map((b) => b.category));
      const firstAvailable =
        expenseCategories.find((cat) => !existingSet.has(cat)) ??
        expenseCategories[0] ??
        '';
      setCategory(firstAvailable);
      setLimit('');
    }
    setError({});
    setSubmitting(false);
  }, [open, budget, expenseCategories, existingBudgets]);

  if (!open) return null;

  const matchingExisting = existingBudgets.find((b) => b.category === category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLimit = Number(limit);
    const nextErrors: { category?: string; limit?: string } = {};

    if (!category || !expenseCategories.includes(category)) {
      nextErrors.category = 'Select a valid expense category.';
    }

    if (!limit.trim() || Number.isNaN(parsedLimit) || !Number.isFinite(parsedLimit)) {
      nextErrors.limit = 'Enter a valid budget limit.';
    } else if (parsedLimit <= 0) {
      nextErrors.limit = 'Budget limit must be greater than ₹0.';
    } else if (parsedLimit > 100_000_000) {
      nextErrors.limit = 'Budget limit exceeds maximum allowed value.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setError(nextErrors);
      return;
    }

    setSubmitting(true);
    setError({});

    try {
      const saved = await api.upsertBudget({
        month,
        category,
        limit: parsedLimit,
      });
      onSaved(saved, Boolean(matchingExisting));
      onClose();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Failed to save budget. Please try again.';
      setError({ form: message });
      onError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={submitting ? undefined : onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="budget-modal-title" className="text-base font-semibold text-slate-900">
              {isEditing ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
            </h2>
            <p className="text-xs text-slate-500">{formatMonth(month)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          {error.form && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error.form}
            </div>
          )}

          <div>
            <label
              htmlFor="budget-category"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Expense Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="budget-category"
              value={category}
              disabled={isEditing}
              onChange={(e) => {
                setCategory(e.target.value);
                if (error.category) setError((prev) => ({ ...prev, category: undefined }));
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-50 disabled:text-slate-500"
            >
              {expenseCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {error.category && (
              <p className="mt-1 text-xs text-rose-600">{error.category}</p>
            )}
            {!isEditing && matchingExisting && (
              <p className="mt-1.5 text-[11px] text-amber-700">
                Current limit for {category} is {formatINR(matchingExisting.limit)}. Saving
                will update it.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Monthly Limit (₹) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                ₹
              </span>
              <input
                id="budget-limit"
                type="number"
                step="1"
                min="1"
                value={limit}
                onChange={(e) => {
                  setLimit(e.target.value);
                  if (error.limit) setError((prev) => ({ ...prev, limit: undefined }));
                }}
                placeholder="e.g., 12000"
                className={`w-full rounded-xl border py-2.5 pl-8 pr-3.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  error.limit
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                }`}
              />
            </div>
            {error.limit && <p className="mt-1 text-xs text-rose-600">{error.limit}</p>}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEditing || matchingExisting
                  ? 'Update Budget'
                  : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
