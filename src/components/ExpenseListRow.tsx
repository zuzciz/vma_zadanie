import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, radius } from '../theme';
import { ExpenseListItem } from '../types';
import { formatAmount, formatDate } from '../utils';
import { CategoryIcon } from './CategoryIcon';

/** Jeden riadok zoznamu ako karta: ikona kategórie, kategória, poznámka, dátum a suma. */
export function ExpenseListRow({
  item,
  onPress,
}: {
  item: ExpenseListItem;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <CategoryIcon categoryId={item.categoryId} name={item.categoryName} size={44} />
      <View style={styles.middle}>
        <Text style={styles.category} numberOfLines={1}>
          {item.categoryName}
        </Text>
        {item.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {item.note}
          </Text>
        ) : null}
        <Text style={styles.date}>{formatDate(item.date)}</Text>
      </View>
      <Text style={styles.amount}>{formatAmount(item.amountCents)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    ...cardShadow,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  middle: { flex: 1, gap: 2 },
  category: { fontSize: 16, fontWeight: '600', color: colors.text },
  note: { fontSize: 14, color: colors.muted },
  date: { fontSize: 13, color: colors.primary },
  amount: { fontSize: 17, fontWeight: '700', color: colors.navy },
});
