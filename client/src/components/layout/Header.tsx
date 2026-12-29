import { Calendar, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { formatMonth } from '../../utils/format';
import type { PageRoute } from './Sidebar';

interface HeaderProps {
  activePage: PageRoute;
  month: string;
  onChangeMonth: (month: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenMobileMenu: () => void;
}

const PAGE_META: Record<PageRoute, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Track your monthly cash flow, spending breakdown, and alerts',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Search, filter, manage, and export your income and expenses',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Set monthly category spending limits and monitor progress',
  },
};

export function Header({
  activePage,
  month,
  onChangeMonth,
  onPrevMonth,
  onNextMonth,
  onOpenMobileMenu,
}: HeaderProps) {
  const meta = PAGE_META[activePage];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Global month selector */}
        <div className="flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50/70 p-1">
          <button
            type="button"
            onClick={onPrevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-slate-900 hover:shadow-sm"
            aria-label="Previous month"
            title="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <label className="relative flex cursor-pointer items-center gap-1.5 px-2 py-1 text-sm font-medium text-slate-800 hover:text-emerald-700 sm:px-2.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
            <span className="whitespace-nowrap text-xs sm:hidden">
              {formatMonth(month, true)}
            </span>
            <span className="hidden whitespace-nowrap text-sm sm:inline">
              {formatMonth(month)}
            </span>
            <input
              type="month"
              value={month}
              onChange={(e) => onChangeMonth(e.target.value)}
              aria-label="Select month"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>

          <button
            type="button"
            onClick={onNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-slate-900 hover:shadow-sm"
            aria-label="Next month"
            title="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
