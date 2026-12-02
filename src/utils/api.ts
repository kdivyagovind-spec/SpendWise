import {
  CurrencyCode,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/expense';

export interface TransactionPayload {
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string;
  description?: string;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchTransactions(): Promise<Transaction[]> {
  const res = await fetch('/api/transactions');
  const data = await parseJsonResponse<{ transactions: Transaction[] }>(res);
  return data.transactions;
}

export async function createTransaction(
  payload: TransactionPayload
): Promise<Transaction> {
  const res = await fetch('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ transaction: Transaction }>(res);
  return data.transaction;
}

export async function updateTransaction(
  id: string,
  payload: TransactionPayload
): Promise<Transaction> {
  const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ transaction: Transaction }>(res);
  return data.transaction;
}

export async function deleteTransaction(id: string): Promise<string> {
  const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await parseJsonResponse<{ deletedId: string }>(res);
  return data.deletedId;
}

export async function clearAllTransactions(): Promise<Transaction[]> {
  const res = await fetch('/api/transactions', {
    method: 'DELETE',
  });
  const data = await parseJsonResponse<{ transactions: Transaction[] }>(res);
  return data.transactions;
}

export async function fetchSettings(): Promise<{ currency: CurrencyCode }> {
  const res = await fetch('/api/settings');
  return parseJsonResponse<{ currency: CurrencyCode }>(res);
}

export async function updateSettings(
  currency: CurrencyCode
): Promise<{ currency: CurrencyCode }> {
  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currency }),
  });
  return parseJsonResponse<{ currency: CurrencyCode }>(res);
}
