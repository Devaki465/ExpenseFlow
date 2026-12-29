import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api, ApiError } from '../../api/client';
import type { CategoriesResponse, Transaction, TransactionType } from '../../types';
import { formatDate, getTodayDateKey } from '../../utils/format';

interface TransactionModalProps {
  open: boolean;
  categories: CategoriesResponse;
  defaultMonth: string;
  transaction?: Transaction | null;
  onClose: () => void;
  onSaved: (transaction: Transaction, mode: 'create' | 'edit') => void;
  onError: (message: string) => void;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
  notes?: string;
  form?: string;
}

function getDefaultDateForMonth(monthKey: string): string {
  const today = getTodayDateKey();
  if (today.startsWith(`${monthKey}-`)) {
    return today;
  }
  return `${monthKey}-01`;
}

export function TransactionModal({
  open,
  categories,
  defaultMonth,
  transaction,
  onClose,
  onSaved,
  onError,
}: TransactionModalProps) {
  const isEditing = Boolean(transaction);

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const availableCategories = categories[type];

  useEffect(() => {
    if (!open) return;

    if (transaction) {
      setType(transaction.type);
      setTitle(transaction.title);
      setAmount(String(transaction.amount));
      setCategory(transaction.category);
      setDate(transaction.date);
      setNotes(transaction.notes ?? '');
    } else {
      const defaultType: TransactionType = 'expense';
      setType(defaultType);
      setTitle('');
      setAmount('');
      setCategory(categories[defaultType][0] ?? '');
      setDate(getDefaultDateForMonth(defaultMonth));
      setNotes('');
    }
    setErrors({});
    setSubmitting(false);
  }, [open, transaction, categories, defaultMonth]);

  // Keep category valid when switching type
  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const list = categories[nextType];
    if (!list.includes(category)) {
      setCategory(list[0] ?? '');
    }
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  if (!open) return null;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedTitle = title.trim();
    const parsedAmount = Number(amount);

    if (!trimmedTitle) {
      next.title = 'Title is required.';
    } else if (trimmedTitle.length > 80) {
      next.title = 'Title must be at most 80 characters.';
    }

    if (!amount.trim() || Number.isNaN(parsedAmount) || !Number.isFinite(parsedAmount)) {
      next.amount = 'Enter a valid amount.';
    } else if (parsedAmount <= 0) {
      next.amount = 'Amount must be greater than ₹0.';
    } else if (parsedAmount > 100_000_000) {
      next.amount = 'Amount exceeds maximum allowed limit.';
    }

    if (!category || !availableCategories.includes(category)) {
      next.category = 'Select a valid category.';
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      next.date = 'Select a valid date.';
    }

    if (notes.trim().length > 300) {
      next.notes = 'Notes must be at most 300 characters.';
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const payload = {
        type,
        title: title.trim(),
        amount: Number(amount),
        category,
        date,
        notes: notes.trim() || undefined,
      };

      let saved: Transaction;
      if (isEditing && transaction) {
        saved = await api.updateTransaction(transaction.id, {
          ...payload,
          notes: notes.trim() ? notes.trim() : null,
        });
        onSaved(saved, 'edit');
      } else {
        saved = await api.createTransaction(payload);
        onSaved(saved, 'create');
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrors: FormErrors = { form: err.message };
        if (err.details) {
          for (const detail of err.details) {
            if (detail.field === 'title') fieldErrors.title = detail.message;
            if (detail.field === 'amount') fieldErrors.amount = detail.message;
            if (detail.field === 'category') fieldErrors.category = detail.message;
            if (detail.field === 'date') fieldErrors.date = detail.message;
            if (detail.field === 'notes') fieldErrors.notes = detail.message;
          }
        }
        setErrors(fieldErrors);
        onError(err.message);
      } else {
        const msg = 'Unable to save transaction. Please try again.';
        setErrors({ form: msg });
        onError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={submitting ? undefined : onClose}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="transaction-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              {isEditing ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="text-xs text-slate-500">
              Amounts are stored and displayed in INR (₹)
            </p>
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
          {errors.form && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errors.form}
            </div>
          )}

          {/* Type segmented toggle */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Transaction Type
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                  type === 'expense'
                    ? 'bg-white text-rose-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                  type === 'income'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="tx-title"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., DMart Monthly Groceries"
              maxLength={80}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
            )}
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                  ₹
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount) {
                      setErrors((prev) => ({ ...prev, amount: undefined }));
                    }
                  }}
                  placeholder="0.00"
                  className={`w-full rounded-xl border py-2.5 pl-8 pr-3.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.amount
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.date
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                }`}
              />
              {errors.date ? (
                <p className="mt-1 text-xs text-rose-600">{errors.date}</p>
              ) : (
                date && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Display: {formatDate(date)}
                  </p>
                )
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="tx-category"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) {
                  setErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.category
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
              }`}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-rose-600">{errors.category}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="tx-notes" className="text-xs font-medium text-slate-700">
                Notes <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <span className="text-[11px] text-slate-400">{notes.length}/300</span>
            </div>
            <textarea
              id="tx-notes"
              rows={2}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
              }}
              maxLength={300}
              placeholder="Add payment method, merchant, or memo..."
              className={`w-full resize-none rounded-xl border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.notes
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
              }`}
            />
            {errors.notes && (
              <p className="mt-1 text-xs text-rose-600">{errors.notes}</p>
            )}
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
                : isEditing
                  ? 'Save Changes'
                  : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
