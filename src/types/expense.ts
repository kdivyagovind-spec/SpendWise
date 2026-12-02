export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Shopping'
  | 'Education'
  | 'Entertainment'
  | 'Healthcare'
  | 'Bills'
  | 'Others';

export type IncomeCategory =
  | 'Salary'
  | 'Allowance'
  | 'Freelance'
  | 'Other Income';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Shopping',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Others',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'Allowance',
  'Freelance',
  'Other Income',
];

export const ALL_CATEGORIES: TransactionCategory[] = [
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES,
];

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  description?: string;
  createdAt: number;
}

export type PageId = 'dashboard' | 'transactions' | 'analytics' | 'settings';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar (USD)', locale: 'en-US' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (INR)', locale: 'en-IN' },
  { code: 'EUR', symbol: '€', label: 'Euro (EUR)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', label: 'British Pound (GBP)', locale: 'en-GB' },
];
