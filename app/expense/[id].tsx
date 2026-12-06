import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ExpenseForm } from '../../src/components/ExpenseForm';
import { deleteExpense, getExpense, updateExpense } from '../../src/repositories';
import { Expense } from '../../src/types';

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const expenseId = Number(id);
  const [expense, setExpense] = useState<Expense | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getExpense(expenseId)
      .then((e) => active && setExpense(e ?? null))
      .catch((e) => {
        console.error('Výdavok sa nepodarilo načítať', e);
        if (active) setExpense(null);
      });
    return () => {
      active = false;
    };
  }, [expenseId]);

  return (
    <>
      <Stack.Screen options={{ title: 'Upraviť výdavok' }} />
      {expense === undefined ? (
        <View style={styles.center} />
      ) : expense === null ? (
        <View style={styles.center}>
          <Text style={styles.message}>Výdavok sa nenašiel</Text>
        </View>
      ) : (
        <ExpenseForm
          initialValues={{
            amountCents: expense.amountCents,
            date: expense.date,
            categoryId: expense.categoryId,
            note: expense.note,
          }}
          onSubmit={async ({ amountCents, date, categoryId, note }) => {
            await updateExpense(expense.id, amountCents, date, categoryId, note);
            router.back();
          }}
          onDelete={async () => {
            await deleteExpense(expense.id);
            router.back();
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  message: { fontSize: 18 },
});
