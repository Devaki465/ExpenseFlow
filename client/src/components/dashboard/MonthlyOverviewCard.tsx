import { PiggyBank, Plus, ReceiptText } from 'lucide-react';
import type { BudgetsResponse } from '../../types';
import { formatINR, formatPercentage } from '../../utils/format';

interface MonthlyOverviewCardProps {
  totalIncome: number;
  totalExpenses: number;
  transactionCount: number;
  budgetSummary: BudgetsResponse['summary'];
  monthLabel: string;
  onAddTransaction: () => void;
  onViewBudgets: () => void;
}

export function MonthlyOverviewCard({
  totalIncome,
  totalExpenses,
  transactionCount,
  budgetSummary,
  monthLabel,
  onAddTransaction,
  onViewBudgets,
}: MonthlyOverviewCardProps) {
  const netCashFlow = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netCashFlow / totalIncome) * 100 : 0;
  const budgetUsage =
    budgetSummary.totalBudget > 0
      ? (budgetSummary.totalSpent / budgetSummary.totalBudget) * 100
      : 0;
  const clampedUsage = Math.min(100, Math.max(0, budgetUsage));

  const usageColor =
    budgetUsage > 100
      ? 'bg-rose-500'
      : budgetUsage >= 80
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Monthly Financial Overview
        </h2>
        <p className="text-xs text-slate-500">Key metrics for {monthLabel}</p>
      </div>

      <div className="flex-1 space-y-4">
        {/* Savings rate */}
        <div className="rounded-xl bg-slate-50 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">Net Savings Rate</span>
            <span
              className={`font-semibold tabular-nums ${
                savingsRate >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {totalIncome > 0 ? formatPercentage(savingsRate) : '—'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {netCashFlow >= 0
              ? `Saved ${formatINR(netCashFlow)} this month`
              : `Overspent by ${formatINR(Math.abs(netCashFlow))} this month`}
          </p>
        </div>

        {/* Budget utilization */}
        <div className="rounded-xl bg-slate-50 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">Budget Utilization</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {budgetSummary.totalBudget > 0 ? formatPercentage(budgetUsage) : 'No budgets'}
            </span>
          </div>
          {budgetSummary.totalBudget > 0 ? (
            <>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${usageColor}`}
                  style={{ width: `${clampedUsage}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>{formatINR(budgetSummary.totalSpent)} spent</span>
                <span>{formatINR(budgetSummary.totalBudget)} limit</span>
              </div>
            </>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">
              Set monthly category limits to track spending alerts.
            </p>
          )}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-100 px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <ReceiptText className="h-3.5 w-3.5 text-slate-400" />
              Transactions
            </div>
            <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
              {transactionCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <PiggyBank className="h-3.5 w-3.5 text-slate-400" />
              Active Alerts
            </div>
            <p
              className={`mt-1 text-lg font-semibold tabular-nums ${
                budgetSummary.exceededCount > 0
                  ? 'text-rose-600'
                  : budgetSummary.warningCount > 0
                    ? 'text-amber-600'
                    : 'text-emerald-600'
              }`}
            >
              {budgetSummary.exceededCount + budgetSummary.warningCount}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onAddTransaction}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add Transaction
        </button>
        <button
          type="button"
          onClick={onViewBudgets}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <PiggyBank className="h-4 w-4" />
          View Budgets
        </button>
      </div>
    </div>
  );
}
