import { useEffect, useMemo, useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import {
  CategoryBreakdownItem,
  CategoryDonutChart,
  MonthlyBarChart,
  MonthlySummaryItem,
} from '../components/Charts';
import { CurrencyCode, Transaction } from '../types/expense';
import {
  formatCurrency,
  getCategoryColor,
  getFullMonthLabel,
  getTodayISO,
} from '../utils/format';

interface AnalyticsPageProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onOpenAddModal: () => void;
}

export function AnalyticsPage({
  transactions,
  currency,
  onOpenAddModal,
}: AnalyticsPageProps) {
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        months.add(t.date.slice(0, 7));
      }
    });
    const list = Array.from(months).sort((a, b) => b.localeCompare(a));
    if (list.length === 0) {
      list.push(getTodayISO().slice(0, 7));
    }
    return list;
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState<string>(
    availableMonths[0]
  );

  useEffect(() => {
    if (!availableMonths.includes(selectedMonth)) {
      setSelectedMonth(availableMonths[0]);
    }
  }, [availableMonths, selectedMonth]);

  // Monthly Income vs Expense data across all active months (chronological, up to last 6)
  const monthlyComparisonData: MonthlySummaryItem[] = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    transactions.forEach((t) => {
      const monthKey = t.date.slice(0, 7);
      if (!monthKey) return;
      const entry = map.get(monthKey) ?? { income: 0, expense: 0 };
      if (t.type === 'income') entry.income += t.amount;
      else entry.expense += t.amount;
      map.set(monthKey, entry);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, val]) => ({
        monthKey,
        income: val.income,
        expense: val.expense,
      }));
  }, [transactions]);

  // Selected month calculations
  const monthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const monthIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthSpending = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthNet = monthIncome - monthSpending;

  const monthCategoryBreakdown: CategoryBreakdownItem[] = useMemo(() => {
    const map = new Map<string, { amount: number; count: number }>();
    monthTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const entry = map.get(t.category) ?? { amount: 0, count: 0 };
        entry.amount += t.amount;
        entry.count += 1;
        map.set(t.category, entry);
      });

    return Array.from(map.entries())
      .map(([category, val]) => ({
        category: category as Transaction['category'],
        amount: val.amount,
        count: val.count,
        percentage: monthSpending > 0 ? (val.amount / monthSpending) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthTransactions, monthSpending]);

  if (transactions.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E4E7F0] bg-white p-10 text-center shadow-xs">
        <h2 className="text-lg font-bold text-[#243B64]">
          No analytics data available
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
          Add income and expense transactions to view monthly comparisons and
          category-wise spending breakdowns.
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Month Selection & Monthly Totals */}
      <section className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#243B64]">
              Selected Month Summary
            </h2>
            <p className="text-xs text-[#64748B]">
              Total spending and cash flow for{' '}
              <span className="font-semibold text-[#243B64]">
                {getFullMonthLabel(selectedMonth)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Calendar
              className="h-4 w-4 shrink-0 text-[#4A6FA5]"
              aria-hidden="true"
            />
            <label htmlFor="analytics-month-select" className="sr-only">
              Select Month
            </label>
            <select
              id="analytics-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#243B64] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            >
              {availableMonths.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {getFullMonthLabel(monthKey)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E4E7F0] pt-5 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F7F8FC] p-4">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Spending ({getFullMonthLabel(selectedMonth)})
            </span>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#243B64]">
              {formatCurrency(monthSpending, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F8FC] p-4">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Income
            </span>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#16A34A]">
              {formatCurrency(monthIncome, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F8FC] p-4">
            <span className="text-xs font-semibold text-[#64748B]">
              Net Monthly Savings
            </span>
            <p
              className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
                monthNet < 0 ? 'text-[#DC2626]' : 'text-[#243B64]'
              }`}
            >
              {formatCurrency(monthNet, currency)}
            </p>
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-3">
            <h2 className="text-base font-bold text-[#243B64]">
              Monthly Income vs. Expenses
            </h2>
            <p className="text-xs text-[#64748B]">
              Side-by-side cash flow comparison across active months
            </p>
          </div>
          <MonthlyBarChart
            data={monthlyComparisonData}
            currency={currency}
            mode="comparison"
          />
        </div>

        <div className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#243B64]">
              Category-wise Spending Breakdown
            </h2>
            <p className="text-xs text-[#64748B]">
              {getFullMonthLabel(selectedMonth)} expense distribution
            </p>
          </div>
          <CategoryDonutChart
            items={monthCategoryBreakdown}
            totalAmount={monthSpending}
            currency={currency}
          />
        </div>
      </section>

      {/* Detailed Category Table for Selected Month */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E7F0] bg-white shadow-xs">
        <div className="border-b border-[#E4E7F0] px-6 py-4">
          <h2 className="text-base font-bold text-[#243B64]">
            Category Spending Details — {getFullMonthLabel(selectedMonth)}
          </h2>
        </div>

        {monthCategoryBreakdown.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-[#64748B]">
            No expenses recorded for {getFullMonthLabel(selectedMonth)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E7F0] bg-[#F7F8FC] text-xs font-semibold text-[#64748B]">
                  <th className="px-6 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Transactions</th>
                  <th className="px-4 py-3 text-right">Share</th>
                  <th className="px-6 py-3 text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7F0]">
                {monthCategoryBreakdown.map((item) => (
                  <tr key={item.category} className="hover:bg-[#F7F8FC]/80">
                    <td className="px-6 py-3 font-medium text-[#1E293B]">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-xs"
                          style={{
                            backgroundColor: getCategoryColor(item.category),
                          }}
                        />
                        <span>{item.category}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#475569]">
                      {item.count}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#475569]">
                      {item.percentage.toFixed(1)}%
                    </td>
                    <td className="px-6 py-3 text-right font-mono font-semibold tabular-nums text-[#243B64]">
                      {formatCurrency(item.amount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
