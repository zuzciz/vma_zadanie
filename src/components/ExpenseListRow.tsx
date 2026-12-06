import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExpenseListItem } from '../types';
import { formatAmount, formatDate } from '../utils';

/** Jeden riadok zoznamu: suma, dátum, názov kategórie a poznámka (ak existuje). */
export function ExpenseListRow({
  item,
  onPress,
}: {
  item: ExpenseListItem;
  onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" style={styles.row} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.amount}>{formatAmount(item.amountCents)}</Text>
        <Text style={styles.date}>{formatDate(item.date)}</Text>
      </View>
      <Text style={styles.category}>{item.categoryName}</Text>
      {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
    backgroundColor: '#fff',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  amount: { fontSize: 18, fontWeight: '600' },
  date: { fontSize: 14, color: '#555' },
  category: { fontSize: 15, marginTop: 2 },
  note: { fontSize: 14, color: '#666', marginTop: 2 },
});
