import { getDb } from '../db';
import { Category } from '../types';
import { validateCategoryName } from '../utils';
import { ValidationError } from './errors';

type CategoryRow = { id: number; name: string; is_default: number };

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  isDefault: r.is_default === 1,
});

/** Všetky kategórie: najprv základné v pevnom poradí, potom vlastné podľa abecedy. */
export async function getCategories(): Promise<Category[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<CategoryRow>(
    'SELECT id, name, is_default FROM categories ORDER BY id'
  );
  const all = rows.map(toCategory);
  const defaults = all.filter((c) => c.isDefault);
  const custom = all
    .filter((c) => !c.isDefault)
    .sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  return [...defaults, ...custom];
}

/** Pridá vlastnú kategóriu; pri prázdnom alebo duplicitnom názve vyhodí ValidationError. */
export async function addCategory(name: string): Promise<Category> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ name: string }>('SELECT name FROM categories');
  const result = validateCategoryName(
    name,
    rows.map((r) => r.name)
  );
  if (!result.ok) throw new ValidationError(result.error);

  const run = await db.runAsync(
    'INSERT INTO categories (name, is_default) VALUES (?, 0)',
    result.name
  );
  return { id: run.lastInsertRowId, name: result.name, isDefault: false };
}
