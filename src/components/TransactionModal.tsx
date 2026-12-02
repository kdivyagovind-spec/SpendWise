import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/expense';
import { getTodayISO } from '../utils/format';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  currency: CurrencyCode;
  isSaving?: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    amount: number;
    type: TransactionType;
    category: TransactionCategory;
    date: string;
    description?: string;
  }) => void;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  currency,
  isSaving = false,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(getTodayISO());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description ?? '');
      setErrors({});
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(getTodayISO());
      setDescription('');
      setErrors({});
    }
  }, [isOpen, editingTransaction]);

  if (!isOpen) return null;

  const availableCategories =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const currencySymbol =
    CURRENCY_OPTIONS.find((c) => c.code === currency)?.symbol ?? '$';

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const validList: readonly string[] =
      nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!validList.includes(category)) {
      setCategory(nextType === 'expense' ? 'Food' : 'Salary');
    }
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      nextErrors.title = 'Transaction title is required.';
    }
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than zero.';
    }
    if (!category) {
      nextErrors.category = 'Please select a category.';
    }
    if (!date) {
      nextErrors.date = 'Date is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingTransaction?.id,
      title: title.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      type,
      category,
      date,
      description: description.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#243B64]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E4E7F0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4E7F0] pb-4">
          <h2
            id="transaction-modal-title"
            className="text-lg font-bold text-[#243B64]"
          >
            {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F7F8FC] hover:text-[#243B64]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Transaction Type */}
          <div>
            <span className="block text-xs font-semibold text-[#475569]">
              Transaction Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F7F8FC] p-1 border border-[#E4E7F0]">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  type === 'expense'
                    ? 'bg-[#243B64] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#243B64]'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  type === 'income'
                    ? 'bg-[#16A34A] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#243B64]'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Transaction Title */}
          <div>
            <label
              htmlFor="txn-title"
              className="block text-xs font-semibold text-[#475569]"
            >
              Transaction Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="txn-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
              placeholder={
                type === 'expense'
                  ? 'e.g., Weekly Groceries'
                  : 'e.g., Monthly Salary'
              }
              className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#CBD5E1] focus:border-[#243B64] focus:ring-[#243B64]/15'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-[#DC2626]">
                {errors.title}
              </p>
            )}
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="txn-amount"
                className="block text-xs font-semibold text-[#475569]"
              >
                Amount <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-medium text-[#64748B]">
                  {currencySymbol}
                </span>
                <input
                  id="txn-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount)
                      setErrors((p) => ({ ...p, amount: undefined }));
                  }}
                  placeholder="0.00"
                  className={`w-full rounded-xl border bg-white py-2.5 pl-8 pr-3.5 font-mono text-sm tabular-nums text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 ${
                    errors.amount
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                      : 'border-[#CBD5E1] focus:border-[#243B64] focus:ring-[#243B64]/15'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="txn-date"
                className="block text-xs font-semibold text-[#475569]"
              >
                Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="txn-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                }}
                className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm text-[#1E293B] focus:outline-none focus:ring-2 ${
                  errors.date
                    ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] focus:border-[#243B64] focus:ring-[#243B64]/15'
                }`}
              />
              {errors.date && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="txn-category"
              className="block text-xs font-semibold text-[#475569]"
            >
              Category <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="txn-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as TransactionCategory);
                if (errors.category)
                  setErrors((p) => ({ ...p, category: undefined }));
              }}
              className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 ${
                errors.category
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#CBD5E1] focus:border-[#243B64] focus:ring-[#243B64]/15'
              }`}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-[#DC2626]">
                {errors.category}
              </p>
            )}
          </div>

          {/* Optional Description */}
          <div>
            <label
              htmlFor="txn-description"
              className="block text-xs font-semibold text-[#475569]"
            >
              Description <span className="font-normal text-[#94A3B8]">(Optional)</span>
            </label>
            <textarea
              id="txn-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes or details about this transaction"
              className="mt-1.5 w-full resize-none rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#243B64] focus:outline-none focus:ring-2 focus:ring-[#243B64]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E4E7F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-[#E4E7F0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F7F8FC] hover:text-[#1E293B] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2E4F] disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : editingTransaction
                  ? 'Save Changes'
                  : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
