import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { Sidebar } from './components/Sidebar';
import { Toast, ToastMessage } from './components/Toast';
import { TopBar } from './components/TopBar';
import { TransactionModal } from './components/TransactionModal';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import {
  CurrencyCode,
  PageId,
  Transaction,
  TransactionCategory,
  TransactionType,
} from './types/expense';
import {
  clearAllTransactions,
  createTransaction,
  deleteTransaction,
  fetchSettings,
  fetchTransactions,
  updateSettings,
  updateTransaction,
} from './utils/api';

type ConfirmState =
  | { type: 'delete'; transaction: Transaction }
  | { type: 'clear' }
  | null;

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), type, message });
  };

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [loadedTxns, settings] = await Promise.all([
        fetchTransactions(),
        fetchSettings(),
      ]);
      setTransactions(loadedTxns);
      setCurrency(settings.currency);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load data from the server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (txn: Transaction) => {
    setEditingTransaction(txn);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (data: {
    id?: string;
    title: string;
    amount: number;
    type: TransactionType;
    category: TransactionCategory;
    date: string;
    description?: string;
  }) => {
    setIsSaving(true);
    try {
      if (data.id) {
        const updatedItem = await updateTransaction(data.id, {
          title: data.title,
          amount: data.amount,
          type: data.type,
          category: data.category,
          date: data.date,
          description: data.description,
        });
        setTransactions((prev) =>
          prev.map((t) => (t.id === updatedItem.id ? updatedItem : t))
        );
        showToast('Transaction updated successfully.');
      } else {
        const createdItem = await createTransaction({
          title: data.title,
          amount: data.amount,
          type: data.type,
          category: data.category,
          date: data.date,
          description: data.description,
        });
        setTransactions((prev) => [createdItem, ...prev]);
        showToast('Transaction added successfully.');
      }
      setIsModalOpen(false);
      setEditingTransaction(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save transaction.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;

    try {
      if (confirmState.type === 'delete') {
        const deletedId = await deleteTransaction(confirmState.transaction.id);
        setTransactions((prev) => prev.filter((t) => t.id !== deletedId));
        showToast(`Deleted "${confirmState.transaction.title}".`);
      } else if (confirmState.type === 'clear') {
        const cleared = await clearAllTransactions();
        setTransactions(cleared);
        showToast('All transactions cleared.');
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Operation failed.',
        'error'
      );
    } finally {
      setConfirmState(null);
    }
  };

  const handleCurrencyChange = async (nextCurrency: CurrencyCode) => {
    const previous = currency;
    setCurrency(nextCurrency);
    try {
      const saved = await updateSettings(nextCurrency);
      setCurrency(saved.currency);
      showToast(`Display currency changed to ${saved.currency}.`);
    } catch (err) {
      setCurrency(previous);
      showToast(
        err instanceof Error ? err.message : 'Failed to update currency.',
        'error'
      );
    }
  };

  const getConfirmCopy = () => {
    if (!confirmState) {
      return {
        title: '',
        description: '',
        confirmLabel: 'Confirm',
        tone: 'danger' as const,
      };
    }
    if (confirmState.type === 'delete') {
      return {
        title: 'Delete Transaction',
        description: `Are you sure you want to delete "${confirmState.transaction.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete',
        tone: 'danger' as const,
      };
    }
    return {
      title: 'Clear All Transactions',
      description:
        'Are you sure you want to delete all saved transactions from the server? This will empty your ledger permanently.',
      confirmLabel: 'Clear All',
      tone: 'danger' as const,
    };
  };

  const confirmCopy = getConfirmCopy();

  return (
    <div className="flex min-h-screen bg-[#F7F8FC] text-[#1E293B]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAddModal={handleOpenAddModal}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {isLoading ? (
            <div className="space-y-6" aria-label="Loading financial data">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-2xl border border-[#E4E7F0] bg-white p-5"
                  />
                ))}
              </div>
              <div className="h-64 animate-pulse rounded-2xl border border-[#E4E7F0] bg-white p-6" />
            </div>
          ) : loadError ? (
            <section className="rounded-2xl border border-[#FECACA] bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#243B64]">
                Failed to connect to backend
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
                {loadError}
              </p>
              <button
                type="button"
                onClick={loadInitialData}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#243B64] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2E4F]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </section>
          ) : (
            <>
              {activePage === 'dashboard' && (
                <DashboardPage
                  transactions={transactions}
                  currency={currency}
                  onNavigate={setActivePage}
                  onOpenAddModal={handleOpenAddModal}
                />
              )}

              {activePage === 'transactions' && (
                <TransactionsPage
                  transactions={transactions}
                  currency={currency}
                  onOpenAddModal={handleOpenAddModal}
                  onEditTransaction={handleOpenEditModal}
                  onRequestDelete={(txn) =>
                    setConfirmState({ type: 'delete', transaction: txn })
                  }
                />
              )}

              {activePage === 'analytics' && (
                <AnalyticsPage
                  transactions={transactions}
                  currency={currency}
                  onOpenAddModal={handleOpenAddModal}
                />
              )}

              {activePage === 'settings' && (
                <SettingsPage
                  transactions={transactions}
                  currency={currency}
                  onCurrencyChange={handleCurrencyChange}
                  onRequestClearAll={() => setConfirmState({ type: 'clear' })}
                  onExportSuccess={() =>
                    showToast('Transactions exported as CSV.')
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        editingTransaction={editingTransaction}
        currency={currency}
        isSaving={isSaving}
        onClose={() => {
          if (isSaving) return;
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
      />

      <ConfirmModal
        isOpen={confirmState !== null}
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={confirmCopy.confirmLabel}
        tone={confirmCopy.tone}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
