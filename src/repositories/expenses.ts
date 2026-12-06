import { getDb } from '../db';
import { Expense, ExpenseListItem } from '../types';
import { ValidationError } from './errors';

export const MAX_NOTE_LENGTH = 200;

type ExpenseRow = {
  id: number;
  amount_cents: number;
  date: string;
  category_id: number;
  note: string | null;
  created_at: string;
};

const toExpense = (r: ExpenseRow): Expense => ({
  id: r.id,
  amountCents: r.amount_cents,
  date: r.date,
  categoryId: r.category_id,
  note: r.note,
  createdAt: r.created_at,
});

async function validate(
  amountCents: number,
  date: string,
  categoryId: number,
  note: string | null
): Promise<string | null> {
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    throw new ValidationError('Suma musí byť väčšia ako 0');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ValidationError('Neplatný dátum');
  }
  if (!Number.isInteger(categoryId)) {
    throw new ValidationError('Vyber kategóriu');
  }
  const db = await getDb();
  const cat = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE id = ?',
    categoryId
  );
  if (!cat) throw new ValidationError('Vyber kategóriu');

  const trimmed = note == null ? '' : note.trim();
  if (trimmed.length > MAX_NOTE_LENGTH) {
    throw new ValidationError(`Poznámka môže mať najviac ${MAX_NOTE_LENGTH} znakov`);
  }
  return trimmed === '' ? null : trimmed;
}

/** Uloží nový výdavok a vráti jeho id. */
export async function addExpense(
  amountCents: number,
  date: string,
  categoryId: number,
  note: string | null = null
): Promise<number> {
  const cleanNote = await validate(amountCents, date, categoryId, note);
  const db = await getDb();
  const run = await db.runAsync(
    'INSERT INTO expenses (amount_cents, date, category_id, note, created_at) VALUES (?, ?, ?, ?, ?)',
    amountCents,
    date,
    categoryId,
    cleanNote,
    new Date().toISOString()
  );
  return run.lastInsertRowId;
}

/** Zoznam výdavkov od najnovšieho (date, potom created_at, potom id zostupne). */
export async function getExpenses(): Promise<ExpenseListItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ExpenseRow & { category_name: string }>(
    `SELECT e.id, e.amount_cents, e.date, e.category_id, e.note, e.created_at,
            c.name AS category_name
       FROM expenses e
       JOIN categories c ON c.id = e.category_id
      ORDER BY e.date DESC, e.created_at DESC, e.id DESC`
  );
  return rows.map((r) => ({ ...toExpense(r), categoryName: r.category_name }));
}

/** Jeden výdavok na úpravu alebo undefined, ak neexistuje. */
export async function getExpense(id: number): Promise<Expense | undefined> {
  const db = await getDb();
  const row = await db.getFirstAsync<ExpenseRow>(
    'SELECT id, amount_cents, date, category_id, note, created_at FROM expenses WHERE id = ?',
    id
  );
  return row ? toExpense(row) : undefined;
}

/** Uloží zmeny existujúceho výdavku (created_at sa nemení). */
export async function updateExpense(
  id: number,
  amountCents: number,
  date: string,
  categoryId: number,
  note: string | null = null
): Promise<void> {
  const cleanNote = await validate(amountCents, date, categoryId, note);
  const db = await getDb();
  await db.runAsync(
    'UPDATE expenses SET amount_cents = ?, date = ?, category_id = ?, note = ? WHERE id = ?',
    amountCents,
    date,
    categoryId,
    cleanNote,
    id
  );
}

/** Zmaže výdavok. */
export async function deleteExpense(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
}
