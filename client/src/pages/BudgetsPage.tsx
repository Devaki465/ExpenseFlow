import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  PiggyBank,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { BudgetModal } from '../components/budgets/BudgetModal';
import { DeleteConfirmModal } from '../components/transactions/DeleteConfirmModal';
import type { BudgetsResponse, BudgetWithProgress } from '../types';
import { formatINR, formatMonth, formatPercentage } from '../utils/format';

interface BudgetsPageProps {
  month: string;
  expenseCategories: string[];
  refreshKey: number;
  onDataChanged: () => void;
  onAlertCountChange: (count: number) => void;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function BudgetsPage({
  month,
  expenseCategories,
  refreshKey,
  onDataChanged,
  onAlertCountChange,
  onToast,
}: BudgetsPageProps) {
  const [data, setData] = useState<BudgetsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetWithProgress | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<BudgetWithProgress | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBudgets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getBudgets(month);
      setData(response);
      onAlertCountChange(response.summary.exceededCount + response.summary.warningCount);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load budgets. Please check the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, [month, onAlertCountChange]);

  useEffect(() => {
    void loadBudgets();
  }, [loadBudgets, refreshKey]);

  const handleOpenAdd = () => {
    setEditingBudget(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (budget: BudgetWithProgress) => {
    setEditingBudget(budget);
    setModalOpen(true);
  };

  const handleSaved = (saved: BudgetWithProgress, updatedExisting: boolean) => {
    onToast(
      updatedExisting
        ? `Updated ${saved.category} budget to ${formatINR(saved.limit)}.`
        : `Set ${saved.category} budget to ${formatINR(saved.limit)}.`,
      'success'
    );
    onDataChanged();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteBudget(deleteTarget.id);
      onToast(`Deleted ${deleteTarget.category} budget.`, 'success');
      setDeleteTarget(null);
      onDataChanged();
    } catch (err) {
      onToast(
        err instanceof ApiError ? err.message : 'Failed to delete budget.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  const monthLabel = formatMonth(month);

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading budgets">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Unable to load budgets
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{error}</p>
        <button
          type="button"
          onClick={() => void loadBudgets()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const remaining = data.summary.totalBudget - data.summary.totalSpent;
  const overallPercent =
    data.summary.totalBudget > 0
      ? (data.summary.totalSpent / data.summary.totalBudget) * 100
      : 0;
  const barColor =
    overallPercent > 100
      ? 'bg-rose-500'
      : overallPercent >= 80
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          Category spending limits for{' '}
          <strong className="font-semibold text-slate-900">{monthLabel}</strong>
        </p>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add Budget
        </button>
      </div>

      {/* Monthly budget overview card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Monthly Budget</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {formatINR(data.summary.totalBudget)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Spent (Budgeted)</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {formatINR(data.summary.totalSpent)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              {remaining >= 0 ? 'Total Remaining' : 'Over Budget By'}
            </p>
            <p
              className={`mt-1 text-2xl font-semibold tabular-nums ${
                remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {formatINR(Math.abs(remaining))}
            </p>
          </div>
        </div>

        {data.summary.totalBudget > 0 && (
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Overall Utilization</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatPercentage(overallPercent)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(0, overallPercent))}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {data.summary.safeCount} Safe
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            {data.summary.warningCount} Warning
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
            <ShieldAlert className="h-3.5 w-3.5" />
            {data.summary.exceededCount} Exceeded
          </span>
        </div>
      </section>

      {/* Budget cards grid */}
      {data.budgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <PiggyBank className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            No budgets set for {monthLabel}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
            Add monthly category limits to get automatic warnings before overspending.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add First Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={handleOpenEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Upsert Modal */}
      <BudgetModal
        open={modalOpen}
        month={month}
        expenseCategories={expenseCategories}
        existingBudgets={data.budgets}
        budget={editingBudget}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
        onError={(msg) => onToast(msg, 'error')}
      />

      {/* Delete confirm */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete budget?"
        description={
          deleteTarget
            ? `Remove the ${formatINR(deleteTarget.limit)} monthly limit for ${deleteTarget.category} in ${monthLabel}? Your transactions will not be deleted.`
            : ''
        }
        confirmLabel="Delete Budget"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
