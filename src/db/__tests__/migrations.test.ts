import { DEFAULT_CATEGORIES, LATEST_VERSION, MigrationDb, runMigrations } from '../migrations';

function createFakeDb(initialVersion = 0, initialDefaults = 0) {
  const state = { version: initialVersion, defaults: initialDefaults, inserted: [] as string[], sql: [] as string[] };
  const db: MigrationDb = {
    async execAsync(sql) {
      state.sql.push(sql);
      const m = /PRAGMA user_version = (\d+)/.exec(sql);
      if (m) state.version = Number(m[1]);
    },
    async runAsync(_sql, ...params) {
      state.inserted.push(params[0]);
      state.defaults++;
    },
    async getFirstAsync(sql: string): Promise<any> {
      if (sql.includes('user_version')) return { user_version: state.version };
      if (sql.includes('COUNT(*)')) return { count: state.defaults };
      return null;
    },
    async withTransactionAsync(task) {
      await task();
    },
  };
  return { db, state };
}

describe('runMigrations', () => {
  it('na čistej databáze vytvorí tabuľky, vloží 9 základných kategórií a nastaví verziu', async () => {
    const { db, state } = createFakeDb();
    await runMigrations(db);
    expect(state.inserted).toEqual([...DEFAULT_CATEGORIES]);
    expect(state.inserted).toHaveLength(9);
    expect(state.version).toBe(LATEST_VERSION);
    expect(state.sql.join('\n')).toContain('CREATE TABLE IF NOT EXISTS expenses');
  });

  it('pri druhom spustení nič nevloží znova', async () => {
    const { db, state } = createFakeDb();
    await runMigrations(db);
    await runMigrations(db);
    expect(state.inserted).toHaveLength(9);
  });

  it('nevloží duplikáty, ak základné kategórie už existujú', async () => {
    const { db, state } = createFakeDb(0, 9);
    await runMigrations(db);
    expect(state.inserted).toHaveLength(0);
    expect(state.version).toBe(LATEST_VERSION);
  });
});
