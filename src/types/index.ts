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
