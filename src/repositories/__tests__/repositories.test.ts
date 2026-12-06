/** @jest-environment node */
import { DatabaseSync } from 'node:sqlite';

import { LATEST_VERSION, MigrationDb, runMigrations } from '../../db/migrations';

import {
  ValidationError,
  addCategory,
  addExpense,
  deleteExpense,
  getCategories,
  getExpense,
  getExpenses,
  getMonthTotal,
  getTotalsByCategory,
  getYearTotals,
  updateExpense,
} from '..';

let mockSqlite: DatabaseSync;

jest.mock('../../db', () => ({
  getDb: async () => ({
    getAllAsync: async (sql: string, ...p: any[]) => mockSqlite.prepare(sql).all(...p),
    getFirstAsync: async (sql: string, ...p: any[]) => mockSqlite.prepare(sql).get(...p) ?? null,
    runAsync: async (sql: string, ...p: any[]) => {
      const r = mockSqlite.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
  }),
}));

beforeEach(async () => {
  mockSqlite = new DatabaseSync(':memory:');
  mockSqlite.exec('PRAGMA foreign_keys = ON;');
  const mdb: MigrationDb = {
    execAsync: async (sql) => void mockSqlite.exec(sql),
    runAsync: async (sql, ...p) => mockSqlite.prepare(sql).run(...p),
    getFirstAsync: async (sql, ...p) => (mockSqlite.prepare(sql).get(...p) as any) ?? null,
    withTransactionAsync: async (t) => t(),
  };
  await runMigrations(mdb);
  expect(LATEST_VERSION).toBe(1);
});

describe('kategórie', () => {
  it('vráti 9 základných v pevnom poradí a vlastné abecedne', async () => {
    await addCategory('Zebra');
    await addCategory('  Čln ');
    const cats = await getCategories();
    expect(cats).toHaveLength(11);
    expect(cats[0].name).toBe('Vybavenie');
    expect(cats[8].name).toBe('Iné');
    expect(cats.slice(9).map((c) => c.name)).toEqual(['Čln', 'Zebra']);
    expect(cats[9].isDefault).toBe(false);
  });

  it('odmietne prázdny a duplicitný názov (aj bez ohľadu na veľkosť písmen)', async () => {
    await expect(addCategory('   ')).rejects.toThrow('Zadaj názov kategórie');
    await expect(addCategory('doprava')).rejects.toBeInstanceOf(ValidationError);
    await expect(addCategory('ŠTARTOVNÉ A SÚŤAŽE')).rejects.toThrow('Kategória už existuje');
  });
});

describe('výdavky', () => {
  it('pridá, načíta, upraví a zmaže', async () => {
    const id = await addExpense(1250, '2026-11-05', 1, ' ahoj ');
    const e = await getExpense(id);
    expect(e).toMatchObject({ amountCents: 1250, date: '2026-11-05', categoryId: 1, note: 'ahoj' });
    await updateExpense(id, 999, '2026-11-06', 2, '');
    expect(await getExpense(id)).toMatchObject({ amountCents: 999, categoryId: 2, note: null });
    await deleteExpense(id);
    expect(await getExpense(id)).toBeUndefined();
  });

  it('validuje vstup', async () => {
    await expect(addExpense(0, '2026-11-05', 1, null)).rejects.toBeInstanceOf(ValidationError);
    await expect(addExpense(10.5, '2026-11-05', 1, null)).rejects.toBeInstanceOf(ValidationError);
    await expect(addExpense(100, '5.11.2026', 1, null)).rejects.toBeInstanceOf(ValidationError);
    await expect(addExpense(100, '2026-11-05', 999, null)).rejects.toThrow('Vyber kategóriu');
    await expect(addExpense(100, '2026-11-05', 1, 'x'.repeat(201))).rejects.toBeInstanceOf(ValidationError);
    await expect(addExpense(100, '2026-11-05', 1, 'x'.repeat(200))).resolves.toBeGreaterThan(0);
  });

  it('zoradí od najnovšieho a pridá názov kategórie', async () => {
    const a = await addExpense(100, '2026-11-01', 1);
    const b = await addExpense(200, '2026-11-03', 5);
    const c = await addExpense(300, '2026-11-03', 5);
    const list = await getExpenses();
    expect(list.map((x) => x.id)).toEqual([c, b, a]);
    expect(list[0].categoryName).toBe('Doprava');
  });
});

describe('prehľad', () => {
  it('prázdny mesiac vráti 0 a prázdny zoznam', async () => {
    expect(await getMonthTotal('2026-11')).toBe(0);
    expect(await getTotalsByCategory('2026-11')).toEqual([]);
  });

  it('sčíta len vybraný mesiac vrátane hraničných dní a zoradí od najväčšieho', async () => {
    await addExpense(1000, '2026-11-01', 1);
    await addExpense(500, '2026-11-30', 1);
    await addExpense(2000, '2026-11-15', 5);
    await addExpense(9999, '2026-10-31', 1);
    await addExpense(9999, '2026-12-01', 1);
    expect(await getMonthTotal('2026-11')).toBe(3500);
    const totals = await getTotalsByCategory('2026-11');
    expect(totals).toEqual([
      { categoryId: 5, name: 'Doprava', totalCents: 2000 },
      { categoryId: 1, name: 'Vybavenie', totalCents: 1500 },
    ]);
    expect(totals.reduce((s, t) => s + t.totalCents, 0)).toBe(await getMonthTotal('2026-11'));
  });
});

describe('ročný prehľad', () => {
  it('prázdny rok vráti prázdny zoznam', async () => {
    expect(await getYearTotals('2026')).toEqual([]);
  });

  it('zoskupí podľa mesiaca a kategórie, len vybraný rok', async () => {
    await addExpense(5000, '2026-01-10', 1);
    await addExpense(2000, '2026-03-05', 5);
    await addExpense(1000, '2026-03-06', 7);
    await addExpense(1000, '2026-03-07', 7);
    await addExpense(4000, '2026-11-24', 1);
    await addExpense(9999, '2025-12-31', 1);
    await addExpense(9999, '2027-01-01', 1);
    expect(await getYearTotals('2026')).toEqual([
      { month: '2026-01', categoryId: 1, name: 'Vybavenie', totalCents: 5000 },
      { month: '2026-03', categoryId: 5, name: 'Doprava', totalCents: 2000 },
      { month: '2026-03', categoryId: 7, name: 'Strava a doplnky', totalCents: 2000 },
      { month: '2026-11', categoryId: 1, name: 'Vybavenie', totalCents: 4000 },
    ]);
  });
});
