import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

type TransactionType = 'income' | 'expense';
type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

interface TransactionRecord {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  description?: string;
  createdAt: number;
}

interface DatabaseSchema {
  transactions: TransactionRecord[];
  currency: CurrencyCode;
}

const EXPENSE_CATEGORIES = new Set([
  'Food',
  'Transportation',
  'Shopping',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Others',
]);

const INCOME_CATEGORIES = new Set([
  'Salary',
  'Allowance',
  'Freelance',
  'Other Income',
]);

const ALLOWED_CURRENCIES = new Set<CurrencyCode>(['USD', 'INR', 'EUR', 'GBP']);

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'spendwise-db.json');

if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database path configuration');
}

const EMPTY_DB: DatabaseSchema = {
  transactions: [],
  currency: 'USD',
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(EMPTY_DB, null, 2), 'utf8');
  }
}

async function readDb(): Promise<DatabaseSchema> {
  await ensureDbFile();
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const transactions = Array.isArray(parsed.transactions)
      ? parsed.transactions
      : [];
    const currency =
      parsed.currency && ALLOWED_CURRENCIES.has(parsed.currency)
        ? parsed.currency
        : 'USD';
    return { transactions, currency };
  } catch {
    return { ...EMPTY_DB, transactions: [] };
  }
}

function writeDb(data: DatabaseSchema): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await ensureDbFile();
    const tmpPath = path.resolve(DATA_DIR, `spendwise-db.${process.pid}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
  });
  return writeQueue;
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

interface ValidationResult {
  error?: string;
  value?: {
    title: string;
    amount: number;
    type: TransactionType;
    category: string;
    date: string;
    description?: string;
  };
}

function validateTransactionPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid request body.' };
  }

  const input = body as Record<string, unknown>;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (!title || title.length > 120) {
    return { error: 'Transaction title is required (max 120 characters).' };
  }

  const amountNum =
    typeof input.amount === 'number' ? input.amount : Number(input.amount);
  if (
    !Number.isFinite(amountNum) ||
    amountNum <= 0 ||
    amountNum > 1_000_000_000
  ) {
    return { error: 'Amount must be a valid number greater than zero.' };
  }
  const amount = Math.round(amountNum * 100) / 100;

  if (input.type !== 'income' && input.type !== 'expense') {
    return { error: 'Transaction type must be income or expense.' };
  }
  const type = input.type;

  const category =
    typeof input.category === 'string' ? input.category.trim() : '';
  const validCategories =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  if (!validCategories.has(category)) {
    return { error: 'Selected category is invalid for this transaction type.' };
  }

  const date = typeof input.date === 'string' ? input.date.trim() : '';
  if (!isValidCalendarDate(date)) {
    return { error: 'A valid date (YYYY-MM-DD) is required.' };
  }

  let description: string | undefined;
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description !== 'string') {
      return { error: 'Description must be text.' };
    }
    const trimmed = input.description.trim();
    if (trimmed.length > 500) {
      return { error: 'Description cannot exceed 500 characters.' };
    }
    if (trimmed.length > 0) {
      description = trimmed;
    }
  }

  return {
    value: {
      title,
      amount,
      type,
      category,
      date,
      description,
    },
  };
}

async function startServer() {
  await ensureDbFile();

  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/transactions', async (_req: Request, res: Response) => {
    try {
      const db = await readDb();
      const sorted = [...db.transactions].sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });
      res.json({ transactions: sorted });
    } catch {
      res.status(500).json({ error: 'Failed to load transactions.' });
    }
  });

  app.post('/api/transactions', async (req: Request, res: Response) => {
    const validated = validateTransactionPayload(req.body);
    if (validated.error || !validated.value) {
      res.status(400).json({ error: validated.error ?? 'Invalid payload.' });
      return;
    }

    try {
      const db = await readDb();
      const created: TransactionRecord = {
        id: `txn-${crypto.randomUUID()}`,
        ...validated.value,
        createdAt: Date.now(),
      };
      const updatedDb: DatabaseSchema = {
        ...db,
        transactions: [created, ...db.transactions],
      };
      await writeDb(updatedDb);
      res.status(201).json({ transaction: created });
    } catch {
      res.status(500).json({ error: 'Failed to save transaction.' });
    }
  });

  app.put('/api/transactions/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      res.status(400).json({ error: 'Invalid transaction ID.' });
      return;
    }

    const validated = validateTransactionPayload(req.body);
    if (validated.error || !validated.value) {
      res.status(400).json({ error: validated.error ?? 'Invalid payload.' });
      return;
    }

    try {
      const db = await readDb();
      const existingIndex = db.transactions.findIndex((t) => t.id === id);
      if (existingIndex === -1) {
        res.status(404).json({ error: 'Transaction not found.' });
        return;
      }

      const updatedItem: TransactionRecord = {
        ...db.transactions[existingIndex],
        ...validated.value,
      };
      const nextTransactions = [...db.transactions];
      nextTransactions[existingIndex] = updatedItem;

      await writeDb({ ...db, transactions: nextTransactions });
      res.json({ transaction: updatedItem });
    } catch {
      res.status(500).json({ error: 'Failed to update transaction.' });
    }
  });

  app.delete('/api/transactions/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      res.status(400).json({ error: 'Invalid transaction ID.' });
      return;
    }

    try {
      const db = await readDb();
      const exists = db.transactions.some((t) => t.id === id);
      if (!exists) {
        res.status(404).json({ error: 'Transaction not found.' });
        return;
      }

      const nextTransactions = db.transactions.filter((t) => t.id !== id);
      await writeDb({ ...db, transactions: nextTransactions });
      res.json({ deletedId: id });
    } catch {
      res.status(500).json({ error: 'Failed to delete transaction.' });
    }
  });

  app.delete('/api/transactions', async (_req: Request, res: Response) => {
    try {
      const db = await readDb();
      await writeDb({ ...db, transactions: [] });
      res.json({ transactions: [] });
    } catch {
      res.status(500).json({ error: 'Failed to clear transactions.' });
    }
  });

  app.get('/api/settings', async (_req: Request, res: Response) => {
    try {
      const db = await readDb();
      res.json({ currency: db.currency });
    } catch {
      res.status(500).json({ error: 'Failed to load settings.' });
    }
  });

  app.put('/api/settings', async (req: Request, res: Response) => {
    const currency =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>).currency
        : undefined;

    if (
      typeof currency !== 'string' ||
      !ALLOWED_CURRENCIES.has(currency as CurrencyCode)
    ) {
      res.status(400).json({ error: 'Unsupported currency code.' });
      return;
    }

    try {
      const db = await readDb();
      const nextCurrency = currency as CurrencyCode;
      await writeDb({ ...db, currency: nextCurrency });
      res.json({ currency: nextCurrency });
    } catch {
      res.status(500).json({ error: 'Failed to update settings.' });
    }
  });

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SpendWise server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SpendWise server:', err);
  process.exit(1);
});
