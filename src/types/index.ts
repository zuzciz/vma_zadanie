export type Category = {
  id: number;
  name: string;
  isDefault: boolean;
};

export type Expense = {
  id: number;
  amountCents: number;
  date: string; // RRRR-MM-DD
  categoryId: number;
  note: string | null;
  createdAt: string; // ISO
};

export type ExpenseListItem = Expense & {
  categoryName: string;
};

export type CategoryTotal = {
  categoryId: number;
  name: string;
  totalCents: number;
};

/** Súčet jednej kategórie v jednom mesiaci (pre ročný prehľad). */
export type MonthCategoryTotal = {
  month: string; // RRRR-MM
  categoryId: number;
  name: string;
  totalCents: number;
};

/** Jeden stĺpec ročného grafu. */
export type YearMonthStack = {
  month: string; // RRRR-MM
  label: string; // skratka mesiaca, napríklad „máj"
  totalCents: number;
  segments: CategoryTotal[];
};
