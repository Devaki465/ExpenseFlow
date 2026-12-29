import { AlertTriangle, ArrowRight } from 'lucide-react';
import type { BudgetWithProgress } from '../../types';
import { formatINR, formatPercentage } from '../../utils/format';

interface AlertBannerProps {
  alerts: BudgetWithProgress[];
  onManageBudgets: () => void;
}

export function AlertBanner({ alerts, onManageBudgets }: AlertBannerProps) {
  if (alerts.length === 0) return null;

  const exceeded = alerts.filter((a) => a.status === 'exceeded');
  const warning = alerts.filter((a) => a.status === 'warning');
  const hasExceeded = exceeded.length > 0;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        hasExceeded
          ? 'border-rose-200 bg-rose-50/70'
          : 'border-amber-200 bg-amber-50/70'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              hasExceeded
                ? 'bg-rose-100 text-rose-600'
                : 'bg-amber-100 text-amber-600'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h2
              className={`text-sm font-semibold ${
                hasExceeded ? 'text-rose-900' : 'text-amber-900'
              }`}
            >
              {hasExceeded
                ? `${exceeded.length} budget${exceeded.length > 1 ? 's' : ''} exceeded${
                    warning.length > 0
                      ? ` · ${warning.length} approaching limit`
                      : ''
                  }`
                : `${warning.length} budget${warning.length > 1 ? 's' : ''} approaching monthly limit`}
            </h2>

            <div className="mt-2 flex flex-wrap gap-2">
              {alerts.map((alert) => {
                const isExceeded = alert.status === 'exceeded';
                return (
                  <span
                    key={alert.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums ${
                      isExceeded
                        ? 'border-rose-200 bg-white text-rose-700'
                        : 'border-amber-200 bg-white text-amber-700'
                    }`}
                  >
                    <span>{alert.category}:</span>
                    <span>
                      {formatINR(alert.spent)} / {formatINR(alert.limit)} (
                      {formatPercentage(alert.percentage)})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onManageBudgets}
          className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            hasExceeded
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          }`}
        >
          Manage Budgets
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
