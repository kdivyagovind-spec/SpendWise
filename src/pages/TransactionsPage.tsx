import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  CurrencyCode,
  Transaction,
} from '../types/expense';
import {
  formatCurrency,
  formatDate,
  getFullMonthLabel,
} from '../utils/format';

interface TransactionsPageProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onOpenAddModal: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onRequestDelete: (transaction: Transaction) => void;
}

export function TransactionsPage({
  transactions,
  currency,
  onOpenAddModal,
  onEditTransaction,
  onRequestDelete,
}: TransactionsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>(
    'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        months.add(t.date.slice(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...transactions]
      .filter((txn) => {
        if (query) {
          const matchesTitle = txn.title.toLowerCase().includes(query);
          const matchesDesc = (txn.description ?? '')
            .toLowerCase()
            .includes(query);
          if (!matchesTitle && !matchesDesc) return false;
        }
        if (typeFilter !== 'all' && txn.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && txn.category !== categoryFilter)
          return false;
        if (monthFilter !== 'all' && !txn.date.startsWith(monthFilter))
          return false;
        if (dateFilter && txn.date !== dateFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });
  }, [
    transactions,
    searchQuery,
    typeFilter,
    categoryFilter,
    monthFilter,
    dateFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all' ||
    dateFilter !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
    setDateFilter('');
  };

  const filteredIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <section
        aria-label="Filter and search transactions"
        className="rounded-2xl border border-[#E4E7F0] bg-white p-5 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search by title */}
          <div className="relative lg:col-span-4">
            <label htmlFor="txn-search" className="sr-only">
              Search transactions by title
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              id="txn-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or note..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            />
          </div>

          {/* Type filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-type" className="sr-only">
              Filter by transaction type
            </label>
            <select
              id="filter-type"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as 'all' | 'income' | 'expense')
              }
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            >
              <option value="all">All Types</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            >
              <option value="all">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Month filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-month" className="sr-only">
              Filter by month
            </label>
            <select
              id="filter-month"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                if (e.target.value !== 'all') setDateFilter('');
              }}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            >
              <option value="all">All Months</option>
              {availableMonths.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {getFullMonthLabel(monthKey)}
                </option>
              ))}
            </select>
          </div>

          {/* Exact date filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-date" className="sr-only">
              Filter by exact date
            </label>
            <input
              id="filter-date"
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                if (e.target.value) setMonthFilter('all');
              }}
              aria-label="Filter by specific date"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 font-mono text-sm text-[#1E293B] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            />
          </div>
        </div>

        {/* Filter summary bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7F0] pt-3.5 text-xs text-[#64748B]">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Showing{' '}
              <strong className="font-mono text-[#243B64]">
                {filteredTransactions.length}
              </strong>{' '}
              {filteredTransactions.length === 1
                ? 'transaction'
                : 'transactions'}
            </span>
            {filteredTransactions.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Income:{' '}
                  <strong className="font-mono tabular-nums text-[#16A34A]">
                    {formatCurrency(filteredIncome, currency)}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Expenses:{' '}
                  <strong className="font-mono tabular-nums text-[#243B64]">
                    {formatCurrency(filteredExpense, currency)}
                  </strong>
                </span>
              </>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#243B64] hover:bg-[#EEF0FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Transactions Table / Cards */}
      {transactions.length === 0 ? (
        <section className="rounded-2xl border border-[#E4E7F0] bg-white p-10 text-center shadow-xs">
          <h2 className="text-base font-bold text-[#243B64]">
            No transactions saved yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
            Add your first income or expense transaction to start building your
            personal ledger.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2E4F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Transaction</span>
          </button>
        </section>
      ) : filteredTransactions.length === 0 ? (
        <section className="rounded-2xl border border-[#E4E7F0] bg-white p-10 text-center shadow-xs">
          <h2 className="text-base font-bold text-[#243B64]">
            No matching transactions found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
            Try adjusting your search term or clearing one of your active
            filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#E4E7F0] bg-white px-4 py-2 text-sm font-semibold text-[#243B64] hover:bg-[#EEF0FF]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#E4E7F0] bg-white shadow-xs">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E7F0] bg-[#F7F8FC] text-xs font-semibold text-[#64748B]">
                  <th className="px-6 py-3.5">Title</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7F0]">
                {filteredTransactions.map((txn) => {
                  const isIncome = txn.type === 'income';
                  return (
                    <tr
                      key={txn.id}
                      className="transition-colors hover:bg-[#F7F8FC]/80"
                    >
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-[#1E293B]">
                          {txn.title}
                        </div>
                        {txn.description && (
                          <div className="mt-0.5 max-w-xs truncate text-xs text-[#64748B]">
                            {txn.description}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[#475569]">
                        {txn.category}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#475569] whitespace-nowrap">
                        {formatDate(txn.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isIncome ? 'text-[#16A34A]' : 'text-[#DC2626]'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <ArrowDownRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>{isIncome ? 'Income' : 'Expense'}</span>
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          isIncome ? 'text-[#16A34A]' : 'text-[#243B64]'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(txn.amount, currency)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditTransaction(txn)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#EEF0FF] hover:text-[#243B64]"
                            aria-label={`Edit ${txn.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(txn)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2]"
                            aria-label={`Delete ${txn.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List View */}
          <div className="divide-y divide-[#E4E7F0] md:hidden">
            {filteredTransactions.map((txn) => {
              const isIncome = txn.type === 'income';
              return (
                <div key={txn.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1E293B]">
                        {txn.title}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                        <span>{txn.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{formatDate(txn.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            isIncome ? 'text-[#16A34A]' : 'text-[#DC2626]'
                          }`}
                        >
                          {isIncome ? 'Income' : 'Expense'}
                        </span>
                      </p>
                      {txn.description && (
                        <p className="mt-1 text-xs text-[#64748B]">
                          {txn.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 font-mono text-sm font-bold tabular-nums ${
                        isIncome ? 'text-[#16A34A]' : 'text-[#243B64]'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(txn.amount, currency)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(txn)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E7F0] px-3 py-1.5 text-xs font-medium text-[#243B64] hover:bg-[#EEF0FF]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(txn)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
