import { StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { colors, getCategoryColor } from '../theme';
import { CategoryTotal } from '../types';
import { calcPercentages, formatAmount } from '../utils';
import { CategoryIcon } from './CategoryIcon';

export { getCategoryColor };

/** Kruhový graf rozdelenia výdavkov podľa kategórií s legendou (ikona, názov, suma, percento). */
export function CategoryPieChart({ totals, total }: { totals: CategoryTotal[]; total: number }) {
  const percentages = calcPercentages(totals.map((t) => t.totalCents));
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
      <View style={styles.legend}>
        {totals.map((t, i) => (
          <View key={t.categoryId} style={styles.legendRow}>
            <CategoryIcon categoryId={t.categoryId} name={t.name} size={34} />
            <View style={styles.legendMiddle}>
              <Text style={styles.legendName} numberOfLines={1}>
                {t.name}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.max(percentages[i], 2)}%`,
                      backgroundColor: getCategoryColor(t.categoryId),
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.legendRight}>
              <Text style={styles.legendAmount}>{formatAmount(t.totalCents)}</Text>
              <Text style={styles.legendPercent}>{percentages[i]} %</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 22 },
  center: { alignItems: 'center' },
  centerAmount: { fontSize: 18, fontWeight: '800', color: colors.navy },
  centerLabel: { fontSize: 12, color: colors.muted },
  legend: { alignSelf: 'stretch', gap: 14 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  legendMiddle: { flex: 1, gap: 6 },
  legendName: { fontSize: 15, fontWeight: '600', color: colors.text },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: colors.sky, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  legendRight: { alignItems: 'flex-end' },
  legendAmount: { fontSize: 15, fontWeight: '700', color: colors.navy },
  legendPercent: { fontSize: 13, color: colors.muted },
});
