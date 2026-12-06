import { getDb } from '../db';
import { CategoryTotal } from '../types';
import { getMonthRange } from '../utils';

/** Súčet výdavkov za mesiac (RRRR-MM) v centoch; 0, ak nie sú výdavky. */
export async function getMonthTotal(month: string): Promise<number> {
  const { start, end } = getMonthRange(month);
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount_cents) AS total FROM expenses WHERE date BETWEEN ? AND ?',
    start,
    end
  );
  return row?.total ?? 0;
}

/** Súčty za mesiac podľa kategórie od najväčšieho; len kategórie s výdavkami. */
export async function getTotalsByCategory(month: string): Promise<CategoryTotal[]> {
  const { start, end } = getMonthRange(month);
  const db = await getDb();
  const rows = await db.getAllAsync<{ category_id: number; name: string; total: number }>(
    `SELECT c.id AS category_id, c.name AS name, SUM(e.amount_cents) AS total
       FROM expenses e
       JOIN categories c ON c.id = e.category_id
      WHERE e.date BETWEEN ? AND ?
      GROUP BY c.id, c.name
      ORDER BY total DESC, c.id ASC`,
    start,
    end
  );
  return rows.map((r) => ({ categoryId: r.category_id, name: r.name, totalCents: r.total }));
}
