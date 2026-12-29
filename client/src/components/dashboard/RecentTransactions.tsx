import { ArrowRight } from 'lucide-react';
import type { Transaction } from '../../types';
import { getCategoryColor, getCategoryIcon } from '../../utils/categories';
import { formatDate, formatINR } from '../../utils/format';

interface RecentTransactionsProps {
  transactions: Transaction[];
  monthLabel: string;
  onViewAll: () => void;
}

export function RecentTransactions({
  transactions,
  monthLabel,
  onViewAll,
}: RecentTransactionsProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Transactions
          </h2>
          <p className="text-xs text-slate-500">Latest activity in {monthLabel}</p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
          No transactions recorded in {monthLabel}.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {transactions.map((tx) => {
            const Icon = getCategoryIcon(tx.category);
            const color = getCategoryColor(tx.category);
            const isIncome = tx.type === 'income';

            return (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${color}15`, color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {tx.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {tx.category} · {formatDate(tx.date)}
                    </p>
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
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
