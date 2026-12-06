/** Základné kategórie v pevnom poradí (SPEC.md, user story 2.1). */
export const DEFAULT_CATEGORIES = [
  'Vybavenie',
  'Štartovné a súťaže',
  'Tréner a tréningy',
  'Členské a poplatky',
  'Doprava',
  'Ubytovanie',
  'Strava a doplnky',
  'Zdravie a regenerácia',
  'Iné',
] as const;

/** Najmenšie rozhranie databázy, ktoré migrácie potrebujú (kompatibilné s SQLiteDatabase z expo-sqlite). */
export interface MigrationDb {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: any[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, ...params: any[]): Promise<T | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

/** Aktuálna verzia databázy (PRAGMA user_version). */
export const LATEST_VERSION = 1;

async function migrateToV1(db: MigrationDb): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      is_default INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
      date TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      note TEXT CHECK (note IS NULL OR length(note) <= 200),
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
  `);

  // Základné kategórie sa vložia len ak ešte žiadne neexistujú (bez duplikátov).
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM categories WHERE is_default = 1'
  );
  if (!row || row.count === 0) {
    for (const name of DEFAULT_CATEGORIES) {
      await db.runAsync('INSERT INTO categories (name, is_default) VALUES (?, 1)', name);
    }
  }
}

/** Kroky migrácie podľa verzie; existujúce kroky sa už nemenia. */
const STEPS: ((db: MigrationDb) => Promise<void>)[] = [migrateToV1];

/** Spustí iba chýbajúce kroky podľa PRAGMA user_version. */
export async function runMigrations(db: MigrationDb): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (let version = current + 1; version <= LATEST_VERSION; version++) {
    await db.withTransactionAsync(async () => {
      await STEPS[version - 1](db);
      await db.execAsync(`PRAGMA user_version = ${version}`);
    });
  }
}
