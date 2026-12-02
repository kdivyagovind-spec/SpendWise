import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  TransactionCategory,
} from '../types/expense';

export function formatCurrency(
  amount: number,
  currencyCode: CurrencyCode = 'USD'
): string {
  const option =
    CURRENCY_OPTIONS.find((c) => c.code === currencyCode) ?? CURRENCY_OPTIONS[0];
  return new Intl.NumberFormat(option.locale, {
    style: 'currency',
    currency: option.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function getFullMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  Food: '#243B64',
  Transportation: '#4A6FA5',
  Shopping: '#6C7EE1',
  Education: '#3B82A6',
  Entertainment: '#8B7AE0',
  Healthcare: '#16A34A',
  Bills: '#D97706',
  Others: '#64748B',
  Salary: '#15803D',
  Allowance: '#2563EB',
  Freelance: '#0F766E',
  'Other Income': '#475569',
};

export function getCategoryColor(category: TransactionCategory): string {
  return CATEGORY_COLORS[category] ?? '#4A6FA5';
}
