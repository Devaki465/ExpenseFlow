import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { api, ApiError } from './api/client';
import { Header } from './components/layout/Header';
import { type PageRoute, Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/layout/Toast';
import { TransactionModal } from './components/transactions/TransactionModal';
import { useMonthFilter } from './hooks/useMonthFilter';
import { useToast } from './hooks/useToast';
import { BudgetsPage } from './pages/BudgetsPage';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import type { CategoriesResponse, Transaction } from './types';

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<CategoriesResponse | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [alertCount, setAlertCount] = useState(0);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const { month, setMonth, goToPreviousMonth, goToNextMonth } = useMonthFilter();
  const { toasts, showToast, dismissToast } = useToast();

  const loadCategories = useCallback(async () => {
    setInitError(null);
    try {
      const data = await api.getCategories();
      setCategories(data);
    } catch (err) {
      setInitError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the ExpenseFlow API server.'
      );
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  // Keep the sidebar budget alert badge accurate while on the Transactions view
  // without issuing duplicate requests when Dashboard or Budgets already fetch it.
  useEffect(() => {
    if (!categories || activePage !== 'transactions') return;
    let active = true;
    api
      .getBudgets(month)
      .then((res) => {
        if (active) {
          setAlertCount(res.summary.exceededCount + res.summary.warningCount);
        }
      })
      .catch(() => {
        // Non-blocking badge sync
      });
    return () => {
      active = false;
    };
  }, [categories, activePage, month, refreshKey]);

  const bumpRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleOpenAddTransaction = useCallback(() => {
    setEditingTx(null);
    setTxModalOpen(true);
  }, []);

  const handleOpenEditTransaction = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  }, []);

  const handleTransactionSaved = useCallback(
    (saved: Transaction, mode: 'create' | 'edit') => {
      showToast(
        mode === 'create'
          ? `Added "${saved.title}".`
          : `Updated "${saved.title}".`,
        'success'
      );
      bumpRefresh();
    },
    [showToast, bumpRefresh]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        alertCount={alertCount}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          activePage={activePage}
          month={month}
          onChangeMonth={setMonth}
          onPrevMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-10">
          {initError ? (
            <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                Backend connection failed
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                {initError}
              </p>
              <button
                type="button"
                onClick={() => void loadCategories()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </button>
            </div>
          ) : !categories ? (
            <div className="space-y-4">
              <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : activePage === 'dashboard' ? (
            <DashboardPage
              month={month}
              refreshKey={refreshKey}
              onNavigateTransactions={() => setActivePage('transactions')}
              onNavigateBudgets={() => setActivePage('budgets')}
              onOpenAddTransaction={handleOpenAddTransaction}
              onAlertCountChange={setAlertCount}
            />
          ) : activePage === 'transactions' ? (
            <TransactionsPage
              month={month}
              categories={categories}
              refreshKey={refreshKey}
              onAddTransaction={handleOpenAddTransaction}
              onEditTransaction={handleOpenEditTransaction}
              onDataChanged={bumpRefresh}
              onToast={showToast}
            />
          ) : (
            <BudgetsPage
              month={month}
              expenseCategories={categories.expense}
              refreshKey={refreshKey}
              onDataChanged={bumpRefresh}
              onAlertCountChange={setAlertCount}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {categories && (
        <TransactionModal
          open={txModalOpen}
          categories={categories}
          defaultMonth={month}
          transaction={editingTx}
          onClose={() => setTxModalOpen(false)}
          onSaved={handleTransactionSaved}
          onError={(msg) => showToast(msg, 'error')}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
