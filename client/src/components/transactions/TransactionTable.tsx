import { Pencil, ReceiptText, Trash2 } from 'lucide-react';
import type { Transaction } from '../../types';
import { getCategoryColor, getCategoryIcon } from '../../utils/categories';
import { formatDate, formatINR } from '../../utils/format';

interface TransactionTableProps {
  transactions: Transaction[];
  loading: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionTable({
  transactions,
  loading,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
          <ReceiptText className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No transactions found
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Try adjusting your search or filter criteria, or add a new transaction.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Desktop / Tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="whitespace-nowrap px-3.5 py-3 xl:px-5 xl:py-3.5">Date</th>
              <th className="px-3.5 py-3 xl:px-5 xl:py-3.5">Title</th>
              <th className="whitespace-nowrap px-3 py-3 xl:px-5 xl:py-3.5">Category</th>
              <th className="whitespace-nowrap px-3 py-3 xl:px-5 xl:py-3.5">Type</th>
              <th className="whitespace-nowrap px-3.5 py-3 text-right xl:px-5 xl:py-3.5">Amount</th>
              <th className="whitespace-nowrap px-3 py-3 text-right xl:px-5 xl:py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => {
              const Icon = getCategoryIcon(tx.category);
              const color = getCategoryColor(tx.category);
              const isIncome = tx.type === 'income';

              return (
                <tr
                  key={tx.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-3.5 py-3 text-xs font-medium text-slate-600 tabular-nums xl:px-5 xl:py-3.5">
                    {formatDate(tx.date)}
                  </td>
                  <td className="max-w-[210px] px-3.5 py-3 xl:max-w-xs xl:px-5 xl:py-3.5">
                    <p className="truncate font-medium text-slate-900" title={tx.title}>
                      {tx.title}
                    </p>
                    {tx.notes && (
                      <p className="mt-0.5 truncate text-xs text-slate-400" title={tx.notes}>
                        {tx.notes}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 xl:px-5 xl:py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
                      <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                      {tx.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 xl:px-5 xl:py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                        isIncome
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-3.5 py-3 text-right font-semibold tabular-nums xl:px-5 xl:py-3.5 ${
                      isIncome ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right xl:px-5 xl:py-3.5">
                    <div className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                        aria-label={`Edit ${tx.title}`}
                        title="Edit transaction"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${tx.title}`}
                        title="Delete transaction"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {transactions.map((tx) => {
          const Icon = getCategoryIcon(tx.category);
          const color = getCategoryColor(tx.category);
          const isIncome = tx.type === 'income';

          return (
            <li key={tx.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${color}15`, color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {tx.category} · {formatDate(tx.date)}
                    </p>
                    {tx.notes && (
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                        {tx.notes}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`shrink-0 text-sm font-semibold tabular-nums ${
                    isIncome ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatINR(tx.amount)}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between pl-12">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                    isIncome
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {tx.type}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(tx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
