import { formatDate, formatMonthLabel, getMonthRange, shiftMonth, todayString } from '../date';

describe('U3 getMonthRange', () => {
  it.each([
    ['2026-11', '2026-11-01', '2026-11-30'],
    ['2026-02', '2026-02-01', '2026-02-28'],
    ['2028-02', '2028-02-01', '2028-02-29'],
  ])('%s', (month, start, end) => {
    expect(getMonthRange(month)).toEqual({ start, end });
  });
});

describe('U4 shiftMonth', () => {
  it('cez prelom roka', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(shiftMonth('2026-05', 1)).toBe('2026-06');
  });
});

describe('U4 formatDate, todayString', () => {
  it('formatDate', () => {
    expect(formatDate('2026-11-03')).toBe('03.11.2026');
  });
  it('todayString má tvar RRRR-MM-DD a používa miestny čas', () => {
    expect(todayString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayString(new Date(2026, 10, 3, 0, 30))).toBe('2026-11-03');
  });
});

describe('formatMonthLabel', () => {
  it('vráti slovenský názov mesiaca a rok', () => {
    expect(formatMonthLabel('2026-11')).toBe('november 2026');
    expect(formatMonthLabel('2027-01')).toBe('január 2027');
    expect(formatMonthLabel('2026-05')).toBe('máj 2026');
  });
});
