import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert, Trash2 } from 'lucide-react';
import type { BudgetStatus, BudgetWithProgress } from '../../types';
import { getCategoryColor, getCategoryIcon } from '../../utils/categories';
import { formatINR, formatPercentage } from '../../utils/format';

interface BudgetCardProps {
  budget: BudgetWithProgress;
  onEdit: (budget: BudgetWithProgress) => void;
  onDelete: (budget: BudgetWithProgress) => void;
}

const STATUS_CONFIG: Record<
  BudgetStatus,
  {
    label: string;
    badge: string;
    bar: string;
    icon: typeof CheckCircle2;
  }
> = {
  safe: {
    label: 'Safe',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  warning: {
    label: 'Warning',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    bar: 'bg-amber-500',
    icon: AlertTriangle,
  },
  exceeded: {
    label: 'Exceeded',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
    icon: ShieldAlert,
  },
};

export function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
  const Icon = getCategoryIcon(budget.category);
  const color = getCategoryColor(budget.category);
  const status = STATUS_CONFIG[budget.status];
  const StatusIcon = status.icon;
  const clampedWidth = Math.min(100, Math.max(0, budget.percentage));
  const isOver = budget.remaining < 0;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${color}15`, color }}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {budget.category}
            </h3>
            <p className="whitespace-nowrap text-xs text-slate-500 tabular-nums">
              Limit: {formatINR(budget.limit)}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.badge}`}
        >
          <StatusIcon className="h-3 w-3" />
          {status.label}
        </span>
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between text-xs tabular-nums">
          <span className="font-medium text-slate-700">
            Spent: <strong className="text-slate-900">{formatINR(budget.spent)}</strong>
          </span>
          <span
            className={`font-semibold ${
              budget.status === 'exceeded'
                ? 'text-rose-600'
                : budget.status === 'warning'
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}
          >
            {formatPercentage(budget.percentage)}
          </span>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${status.bar}`}
            style={{ width: `${clampedWidth}%` }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
          <span className="text-slate-500">{isOver ? 'Exceeded by' : 'Remaining'}</span>
          <span
            className={`font-semibold ${isOver ? 'text-rose-600' : 'text-emerald-700'}`}
          >
            {formatINR(Math.abs(budget.remaining))}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onEdit(budget)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(budget)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
