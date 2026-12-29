import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { api, ApiError } from '../api/client';
import { AlertBanner } from '../components/dashboard/AlertBanner';
import { CategoryPieChart } from '../components/dashboard/CategoryPieChart';
import { MonthlyBarChart } from '../components/dashboard/MonthlyBarChart';
import { MonthlyOverviewCard } from '../components/dashboard/MonthlyOverviewCard';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import type {
  BudgetsResponse,
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyTrendPoint,
} from '../types';
import { formatMonth } from '../utils/format';

interface DashboardPageProps {
  month: string;
  refreshKey: number;
  onNavigateTransactions: () => void;
  onNavigateBudgets: () => void;
  onOpenAddTransaction: () => void;
  onAlertCountChange: (count: number) => void;
}

interface DashboardState {
  summary: DashboardSummary;
  trend: MonthlyTrendPoint[];
  breakdown: { items: CategoryBreakdownItem[]; total: number };
  budgetSummary: BudgetsResponse['summary'];
}

export function DashboardPage({
  month,
  refreshKey,
  onNavigateTransactions,
  onNavigateBudgets,
  onOpenAddTransaction,
  onAlertCountChange,
}: DashboardPageProps) {
  const [data, setData] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [summary, trendRes, categoryRes, budgetsRes] = await Promise.all([
        api.getSummary(month),
        api.getMonthlyTrend(6, month),
        api.getCategoryBreakdown(month, 'expense'),
        api.getBudgets(month),
      ]);

      setData({
        summary,
        trend: trendRes.months,
        breakdown: { items: categoryRes.items, total: categoryRes.total },
        budgetSummary: budgetsRes.summary,
      });
      onAlertCountChange(summary.alerts.length);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to load dashboard data. Please ensure the backend server is running.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [month, onAlertCountChange]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, refreshKey]);

  const monthLabel = formatMonth(month);

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-40 rounded bg-slate-200" />
              <div className="mt-4 h-3 w-28 rounded bg-slate-100" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-2" />
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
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
          Unable to load dashboard
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{error}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AlertBanner
        alerts={data.summary.alerts}
        onManageBudgets={onNavigateBudgets}
      />

      <SummaryCards
        totalIncome={data.summary.totalIncome}
        totalExpenses={data.summary.totalExpenses}
        balance={data.summary.balance}
        allTimeBalance={data.summary.allTimeBalance}
        monthLabel={monthLabel}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonthlyBarChart data={data.trend} />
        </div>
        <div>
          <CategoryPieChart
            items={data.breakdown.items}
            total={data.breakdown.total}
            monthLabel={monthLabel}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={data.summary.recentTransactions}
            monthLabel={monthLabel}
            onViewAll={onNavigateTransactions}
          />
        </div>
        <div>
          <MonthlyOverviewCard
            totalIncome={data.summary.totalIncome}
            totalExpenses={data.summary.totalExpenses}
            transactionCount={data.summary.transactionCount}
            budgetSummary={data.budgetSummary}
            monthLabel={monthLabel}
            onAddTransaction={onOpenAddTransaction}
            onViewBudgets={onNavigateBudgets}
          />
        </div>
      </div>
    </div>
  );
}
