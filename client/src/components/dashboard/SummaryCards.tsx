import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatINR, formatPercentage } from '../../utils/format';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  allTimeBalance: number;
  monthLabel: string;
}

export function SummaryCards({
  totalIncome,
  totalExpenses,
  balance,
  allTimeBalance,
  monthLabel,
}: SummaryCardsProps) {
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : null;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Total Income */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Income</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatINR(totalIncome)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">Inflow for {monthLabel}</p>
      </div>

      {/* Total Expenses */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Expenses</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatINR(totalExpenses)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">Outflow for {monthLabel}</p>
      </div>

      {/* Current Balance */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">Current Balance</p>
            <p
              className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${
                balance >= 0 ? 'text-slate-900' : 'text-rose-600'
              }`}
            >
              {formatINR(balance)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 tabular-nums">
            All-time: <strong className="font-medium text-slate-700">{formatINR(allTimeBalance)}</strong>
          </span>
          {savingsRate !== null && (
            <span
              className={`rounded-full px-2 py-0.5 font-medium ${
                savingsRate >= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {savingsRate >= 0
                ? `${formatPercentage(savingsRate)} saved`
                : `${formatPercentage(Math.abs(savingsRate))} deficit`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
