import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  CategoryBreakdownItem,
  CategoryDonutChart,
  MonthlyBarChart,
  MonthlySummaryItem,
} from '../components/Charts';
import { CurrencyCode, PageId, Transaction } from '../types/expense';
import { formatCurrency, formatDate } from '../utils/format';

interface DashboardPageProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onNavigate: (page: PageId) => void;
  onOpenAddModal: () => void;
}

export function DashboardPage({
  transactions,
  currency,
  onNavigate,
  onOpenAddModal,
}: DashboardPageProps) {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = totalIncome - totalExpenses;
  const transactionCount = transactions.length;

  // Sort transactions newest first
  const sortedTransactions = [...transactions].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  const recentTransactions = sortedTransactions.slice(0, 6);

  // Monthly summary (last 6 active months sorted chronologically)
  const monthlyMap = new Map<string, { income: number; expense: number }>();
  transactions.forEach((t) => {
    const monthKey = t.date.slice(0, 7);
    if (!monthKey) return;
    const entry = monthlyMap.get(monthKey) ?? { income: 0, expense: 0 };
    if (t.type === 'income') {
      entry.income += t.amount;
    } else {
      entry.expense += t.amount;
    }
    monthlyMap.set(monthKey, entry);
  });

  const monthlyData: MonthlySummaryItem[] = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([monthKey, val]) => ({
      monthKey,
      income: val.income,
      expense: val.expense,
    }));

  // Category-wise expense breakdown
  const categoryMap = new Map<string, { amount: number; count: number }>();
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const entry = categoryMap.get(t.category) ?? { amount: 0, count: 0 };
      entry.amount += t.amount;
      entry.count += 1;
      categoryMap.set(t.category, entry);
    });

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(
    categoryMap.entries()
  )
    .map(([category, val]) => ({
      category: category as Transaction['category'],
      amount: val.amount,
      count: val.count,
      percentage: totalExpenses > 0 ? (val.amount / totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <section
        aria-label="Financial summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#243B64]">
              <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-bold tabular-nums ${
              totalBalance < 0 ? 'text-[#DC2626]' : 'text-[#243B64]'
            }`}
          >
            {formatCurrency(totalBalance, currency)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Net income minus expenses
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Income
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#16A34A]">
              <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[#16A34A]">
            {formatCurrency(totalIncome, currency)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            All recorded earnings
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Expenses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
              <TrendingDown className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[#DC2626]">
            {formatCurrency(totalExpenses, currency)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            All recorded spending
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Transactions
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#4A6FA5]">
              <Receipt className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[#243B64]">
            {transactionCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Saved entries in ledger
          </p>
        </div>
      </section>

      {transactions.length === 0 ? (
        <section className="rounded-2xl border border-[#E4E7F0] bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#243B64]">
            <Receipt className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#243B64]">
            No transactions recorded yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
            Start tracking your personal finances by adding your first income or
            expense entry. Your dashboard totals and charts will update
            automatically.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2E4F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add First Transaction</span>
          </button>
        </section>
      ) : (
        <>
          {/* Charts Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-7">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#243B64]">
                    Monthly Expense Overview
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Total spending across recent months
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A6FA5] hover:text-[#243B64] whitespace-nowrap"
                >
                  <span>Full Analytics</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <MonthlyBarChart
                data={monthlyData}
                currency={currency}
                mode="expenses"
              />
            </div>

            <div className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-[#243B64]">
                  Category-wise Expense Breakdown
                </h2>
                <p className="text-xs text-[#64748B]">
                  Share of total spending by category
                </p>
              </div>
              <CategoryDonutChart
                items={categoryBreakdown}
                totalAmount={totalExpenses}
                currency={currency}
              />
            </div>
          </section>

          {/* Recent Transactions */}
          <section className="rounded-2xl border border-[#E4E7F0] bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E4E7F0] px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-[#243B64]">
                  Recent Transactions
                </h2>
                <p className="text-xs text-[#64748B]">
                  Latest recorded income and expenses
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#243B64] hover:bg-[#EEF0FF] whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#E4E7F0]">
              {recentTransactions.map((txn) => {
                const isIncome = txn.type === 'income';
                return (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-[#F7F8FC]/80"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isIncome
                            ? 'bg-[#ECFDF5] text-[#16A34A]'
                            : 'bg-[#EEF0FF] text-[#243B64]'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1E293B]">
                          {txn.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-[#64748B]">
                          <span>{txn.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{formatDate(txn.date)}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                        isIncome ? 'text-[#16A34A]' : 'text-[#243B64]'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(txn.amount, currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
