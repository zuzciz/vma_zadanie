import { StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { CategoryTotal } from '../types';
import { calcPercentages, formatAmount } from '../utils';

// Pevná paleta: farba kategórie sa určí z jej id, takže je rovnaká vo všetkých mesiacoch.
// Základné kategórie majú id 1 – 9, vlastné dostanú ďalšie farby (po vyčerpaní paleta pokračuje odznova).
const PALETTE = [
  '#208AEF',
  '#F28E2B',
  '#59A14F',
  '#E15759',
  '#B07AA1',
  '#76B7B2',
  '#EDC948',
  '#9C755F',
  '#7F7F7F',
  '#17BECF',
  '#FF9DA7',
  '#8CD17D',
];

export function getCategoryColor(categoryId: number): string {
  const index = (((categoryId - 1) % PALETTE.length) + PALETTE.length) % PALETTE.length;
  return PALETTE[index];
}

/** Kruhový graf rozdelenia výdavkov podľa kategórií s legendou (farba, názov, suma, percento). */
export function CategoryPieChart({ totals }: { totals: CategoryTotal[] }) {
  const percentages = calcPercentages(totals.map((t) => t.totalCents));
  const data = totals.map((t) => ({ value: t.totalCents, color: getCategoryColor(t.categoryId) }));

  return (
    <View style={styles.container}>
      <View testID="category-pie-chart" accessibilityLabel={`Graf: ${totals.length} kategórií`}>
        <PieChart data={data} radius={110} />
      </View>
      <View style={styles.legend}>
        {totals.map((t, i) => (
          <View key={t.categoryId} style={styles.legendRow}>
            <View style={[styles.swatch, { backgroundColor: getCategoryColor(t.categoryId) }]} />
            <Text style={styles.legendName}>{t.name}</Text>
            <Text style={styles.legendAmount}>{formatAmount(t.totalCents)}</Text>
            <Text style={styles.legendPercent}>{percentages[i]} %</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 20 },
  legend: { alignSelf: 'stretch', gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  legendName: { flex: 1, fontSize: 16 },
  legendAmount: { fontSize: 16, fontWeight: '600' },
  legendPercent: { fontSize: 16, width: 52, textAlign: 'right', color: '#555' },
});
