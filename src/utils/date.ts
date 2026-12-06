const pad = (n: number, len = 2) => String(n).padStart(len, '0');

function parseMonth(month: string): { year: number; m: number } {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) throw new Error(`Neplatný mesiac: ${month}`);
  const m = Number(match[2]);
  if (m < 1 || m > 12) throw new Error(`Neplatný mesiac: ${month}`);
  return { year: Number(match[1]), m };
}

/** Prvý a posledný deň mesiaca (RRRR-MM-DD) pre mesiac vo formáte RRRR-MM. */
export function getMonthRange(month: string): { start: string; end: string } {
  const { year, m } = parseMonth(month);
  const lastDay = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const prefix = `${pad(year, 4)}-${pad(m)}`;
  return { start: `${prefix}-01`, end: `${prefix}-${pad(lastDay)}` };
}

/** Posunie mesiac (RRRR-MM) o delta mesiacov, aj cez prelom roka. */
export function shiftMonth(month: string, delta: number): string {
  const { year, m } = parseMonth(month);
  const index = year * 12 + (m - 1) + delta;
  const newYear = Math.floor(index / 12);
  const newMonth = index - newYear * 12 + 1;
  return `${pad(newYear, 4)}-${pad(newMonth)}`;
}

/** RRRR-MM-DD -> DD.MM.RRRR */
export function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`Neplatný dátum: ${date}`);
  return `${match[3]}.${match[2]}.${match[1]}`;
}

/** Dnešný dátum v miestnom čase ako RRRR-MM-DD (nie cez toISOString, ktorý je v UTC). */
export function todayString(now: Date = new Date()): string {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const MONTH_NAMES = [
  'január',
  'február',
  'marec',
  'apríl',
  'máj',
  'jún',
  'júl',
  'august',
  'september',
  'október',
  'november',
  'december',
];

/** RRRR-MM -> „november 2026" (slovenský názov mesiaca, nezávislý od jazyka zariadenia). */
export function formatMonthLabel(month: string): string {
  const { year, m } = parseMonth(month);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}
