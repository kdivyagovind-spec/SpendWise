import { Download, Trash2 } from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  Transaction,
} from '../types/expense';

interface SettingsPageProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onRequestClearAll: () => void;
  onExportSuccess: () => void;
}

export function SettingsPage({
  transactions,
  currency,
  onCurrencyChange,
  onRequestClearAll,
  onExportSuccess,
}: SettingsPageProps) {
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Title',
      'Type',
      'Category',
      'Amount',
      'Date',
      'Description',
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = transactions.map((t) =>
      [
        escapeCell(t.id),
        escapeCell(t.title),
        escapeCell(t.type),
        escapeCell(t.category),
        String(t.amount),
        escapeCell(t.date),
        escapeCell(t.description ?? ''),
      ].join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'spendwise-transactions.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportSuccess();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Currency Preferences */}
      <section className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#243B64]">
          Display Preferences
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Choose how monetary amounts are formatted across the dashboard and
          reports.
        </p>

        <div className="mt-4 max-w-xs">
          <label
            htmlFor="currency-select"
            className="block text-xs font-semibold text-[#475569]"
          >
            Currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
          >
            {CURRENCY_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.symbol} — {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#243B64]">
          Data & Server Storage
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          SpendWise stores all{' '}
          <strong className="font-mono text-[#243B64]">
            {transactions.length}
          </strong>{' '}
          saved {transactions.length === 1 ? 'transaction' : 'transactions'} on
          the backend server.
        </p>

        <div className="mt-5 divide-y divide-[#E4E7F0] border-t border-[#E4E7F0]">
          {/* Export CSV */}
          <div className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B]">
                Export Transactions (CSV)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Download a spreadsheet-ready CSV copy of your current ledger.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={transactions.length === 0}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#243B64] transition-colors hover:bg-[#EEF0FF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Clear All Transactions */}
          <div className="flex flex-col justify-between gap-4 pt-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B]">
                Clear All Transactions
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Permanently remove all stored transactions from the backend
                ledger.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestClearAll}
              disabled={transactions.length === 0}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-white px-4 py-2 text-sm font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
