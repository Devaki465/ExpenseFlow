import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Download, Plus, RefreshCw } from 'lucide-react';
import { api, ApiError } from '../api/client';
import { DeleteConfirmModal } from '../components/transactions/DeleteConfirmModal';
import {
  type DateScope,
  type SortOption,
  TransactionFilters,
} from '../components/transactions/TransactionFilters';
import { TransactionTable } from '../components/transactions/TransactionTable';
import type {
  CategoriesResponse,
  Transaction,
  TransactionFilters as ApiTransactionFilters,
  TransactionType,
} from '../types';
import { formatINR } from '../utils/format';

interface TransactionsPageProps {
  month: string;
  categories: CategoriesResponse;
  refreshKey: number;
  onAddTransaction: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDataChanged: () => void;
  onToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function TransactionsPage({
  month,
  categories,
  refreshKey,
  onAddTransaction,
  onEditTransaction,
  onDataChanged,
  onToast,
}: TransactionsPageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [type, setType] = useState<'' | TransactionType>('');
  const [category, setCategory] = useState('');
  const [dateScope, setDateScope] = useState<DateScope>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sort, setSort] = useState<SortOption>('date-desc');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryFilters = useMemo<ApiTransactionFilters>(() => {
    const [sortBy, sortOrder] = sort.split('-') as ['date' | 'amount', 'asc' | 'desc'];
    return {
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(type ? { type } : {}),
      ...(category ? { category } : {}),
      ...(dateScope === 'month' ? { month } : {}),
      ...(dateScope === 'range' && startDate ? { startDate } : {}),
      ...(dateScope === 'range' && endDate ? { endDate } : {}),
      sortBy,
      sortOrder,
    };
  }, [debouncedSearch, type, category, dateScope, month, startDate, endDate, sort]);

  const loadTransactions = useCallback(async () => {
    if (dateScope === 'range' && startDate && endDate && startDate > endDate) {
      setError('End date must be on or after start date.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.listTransactions(queryFilters);
      setTransactions(res.transactions);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Failed to load transactions. Please check the backend server.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [queryFilters, dateScope, startDate, endDate]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions, refreshKey]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.type === 'income') acc.income += tx.amount;
        else acc.expense += tx.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [transactions]);

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      type ||
      category ||
      dateScope !== 'month' ||
      startDate ||
      endDate ||
      sort !== 'date-desc'
  );

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setType('');
    setCategory('');
    setDateScope('month');
    setStartDate('');
    setEndDate('');
    setSort('date-desc');
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const url = api.getExportUrl(queryFilters);
      const response = await fetch(url);
      if (!response.ok) {
        let message = 'Failed to export CSV file.';
        try {
          const data = (await response.json()) as { error?: { message?: string } };
          if (data?.error?.message) message = data.error.message;
        } catch {
          // ignore non-JSON body
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const disposition = response.headers.get('content-disposition') ?? '';
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] ?? 'expenseflow-transactions.csv';

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);

      onToast(`Exported ${transactions.length} transaction(s) to CSV.`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to export CSV.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTransaction(deleteTarget.id);
      onToast(`Deleted "${deleteTarget.title}".`, 'success');
      setDeleteTarget(null);
      onDataChanged();
    } catch (err) {
      onToast(
        err instanceof ApiError ? err.message : 'Failed to delete transaction.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 tabular-nums">
          <span>
            <strong className="font-semibold text-slate-900">
              {transactions.length}
            </strong>{' '}
            record{transactions.length === 1 ? '' : 's'}
          </span>
          <span>
            Income:{' '}
            <strong className="font-semibold text-emerald-600">
              {formatINR(totals.income)}
            </strong>
          </span>
          <span>
            Expenses:{' '}
            <strong className="font-semibold text-rose-600">
              {formatINR(totals.expense)}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            disabled={exporting || Boolean(error)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        type={type}
        onTypeChange={setType}
        category={category}
        onCategoryChange={setCategory}
        dateScope={dateScope}
        onDateScopeChange={setDateScope}
        month={month}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        sort={sort}
        onSortChange={setSort}
        categories={categories}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {/* Error banner */}
      {error && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadTransactions()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      <TransactionTable
        transactions={transactions}
        loading={loading}
        onEdit={onEditTransaction}
        onDelete={setDeleteTarget}
      />

      {/* Delete confirm */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete transaction?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" (${formatINR(deleteTarget.amount)})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Transaction"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
