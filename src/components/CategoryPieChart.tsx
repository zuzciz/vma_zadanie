import { StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { colors, getCategoryColor } from '../theme';
import { CategoryTotal } from '../types';
import { formatAmount } from '../utils';
import { CategoryLegend } from './CategoryLegend';

export { getCategoryColor };

/** Kruhový graf rozdelenia výdavkov podľa kategórií s legendou (ikona, názov, suma, percento). */
export function CategoryPieChart({ totals, total }: { totals: CategoryTotal[]; total: number }) {
  const data = totals.map((t) => ({ value: t.totalCents, color: getCategoryColor(t.categoryId) }));

  return (
    <View style={styles.container}>
      <View testID="category-pie-chart" accessibilityLabel={`Graf: ${totals.length} kategórií`}>
        <PieChart
          data={data}
          donut
          radius={110}
          innerRadius={68}
          innerCircleColor={colors.card}
          centerLabelComponent={() => (
            <View style={styles.center}>
              <Text style={styles.centerAmount}>{formatAmount(total)}</Text>
              <Text style={styles.centerLabel}>spolu</Text>
            </View>
          )}
        />
      </View>
      <CategoryLegend totals={totals} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 22 },
  center: { alignItems: 'center' },
  centerAmount: { fontSize: 18, fontWeight: '800', color: colors.navy },
  centerLabel: { fontSize: 12, color: colors.muted },
});
