import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { ExpenseListRow } from '../../src/components/ExpenseListRow';
import { getExpenses } from '../../src/repositories';
import { ExpenseListItem } from '../../src/types';

export default function ExpensesScreen() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseListItem[] | null>(null);

  // Zoznam sa načíta znova pri každom zobrazení obrazovky.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getExpenses()
        .then((rows) => active && setExpenses(rows))
        .catch((e) => console.error('Výdavky sa nepodarilo načítať', e));
      return () => {
        active = false;
      };
    }, [])
  );

  const addButton = (
    <Pressable
      accessibilityRole="button"
      style={styles.addButton}
      onPress={() => router.push('/expense/new')}
    >
      <Text style={styles.addButtonText}>Pridať</Text>
    </Pressable>
  );

  if (expenses === null) return <View style={styles.container} />;

  if (expenses.length === 0) {
    return (
      <View style={[styles.container, styles.empty]}>
        <Text style={styles.emptyText}>Zatiaľ nemáš žiadne výdavky</Text>
        {addButton}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>{addButton}</View>
      <FlatList
        data={expenses}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <ExpenseListRow
            item={item}
            onPress={() => router.push({ pathname: '/expense/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { fontSize: 18 },
  header: { padding: 12, alignItems: 'flex-end' },
  addButton: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
