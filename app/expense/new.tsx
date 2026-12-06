import { Stack, useRouter } from 'expo-router';

import { ExpenseForm } from '../../src/components/ExpenseForm';
import { addExpense } from '../../src/repositories';

export default function NewExpenseScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: 'Nový výdavok' }} />
      <ExpenseForm
        onSubmit={async ({ amountCents, date, categoryId, note }) => {
          await addExpense(amountCents, date, categoryId, note);
          router.back();
        }}
      />
    </>
  );
}
