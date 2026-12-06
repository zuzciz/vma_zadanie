import { CategoryTotal, MonthCategoryTotal, YearMonthStack } from '../types';

export const MONTH_ABBREVIATIONS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'máj',
  'jún',
  'júl',
  'aug',
  'sep',
  'okt',
  'nov',
  'dec',
];

/** Z výsledku getYearTotals vytvorí presne 12 stĺpcov (jan – dec), aj pre mesiace bez výdavkov. */
export function buildYearStacks(year: string, rows: MonthCategoryTotal[]): YearMonthStack[] {
  return MONTH_ABBREVIATIONS.map((label, i) => {
    const month = `${year}-${String(i + 1).padStart(2, '0')}`;
    const segments: CategoryTotal[] = rows
      .filter((r) => r.month === month)
      .map((r) => ({ categoryId: r.categoryId, name: r.name, totalCents: r.totalCents }))
      .sort((a, b) => a.categoryId - b.categoryId);
    const totalCents = segments.reduce((s, x) => s + x.totalCents, 0);
    return { month, label, totalCents, segments };
  });
}

/** Ročné súčty kategórií od najväčšej sumy (pri zhode podľa categoryId). */
export function sumByCategory(rows: MonthCategoryTotal[]): CategoryTotal[] {
  const map = new Map<number, CategoryTotal>();
  for (const r of rows) {
    const cur = map.get(r.categoryId);
    if (cur) cur.totalCents += r.totalCents;
    else map.set(r.categoryId, { categoryId: r.categoryId, name: r.name, totalCents: r.totalCents });
  }
  return [...map.values()].sort(
    (a, b) => b.totalCents - a.totalCents || a.categoryId - b.categoryId
  );
}
