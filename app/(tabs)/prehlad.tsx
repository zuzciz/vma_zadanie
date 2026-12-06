import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryPieChart } from '../../src/components/CategoryPieChart';
import { getMonthTotal, getTotalsByCategory } from '../../src/repositories';
import { CategoryTotal } from '../../src/types';
import { formatAmount, formatMonthLabel, shiftMonth, todayString } from '../../src/utils';

export default function OverviewScreen() {
  const [month, setMonth] = useState(() => todayString().slice(0, 7));
  const [data, setData] = useState<{ total: number; totals: CategoryTotal[] } | null>(null);

  // Údaje sa načítajú znova pri každom zobrazení obrazovky aj po zmene mesiaca.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getMonthTotal(month), getTotalsByCategory(month)])
        .then(([total, totals]) => active && setData({ total, totals }))
        .catch((e) => console.error('Prehľad sa nepodarilo načítať', e));
      return () => {
        active = false;
      };
    }, [month])
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.monthRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Predchádzajúci mesiac"
          style={styles.arrow}
          onPress={() => setMonth((m) => shiftMonth(m, -1))}
        >
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>{formatMonthLabel(month)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nasledujúci mesiac"
          style={styles.arrow}
          onPress={() => setMonth((m) => shiftMonth(m, 1))}
        >
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
      </View>

      {data === null ? null : (
        <>
          <Text style={styles.total}>{formatAmount(data.total)}</Text>
          {data.totals.length === 0 ? (
            <Text style={styles.empty}>V tomto mesiaci nemáš žiadne výdavky</Text>
          ) : (
            <CategoryPieChart totals={data.totals} />
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 20, alignItems: 'stretch' },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { paddingHorizontal: 20, paddingVertical: 8 },
  arrowText: { fontSize: 32, fontWeight: '600', color: '#208AEF' },
  monthLabel: { fontSize: 22, fontWeight: '600' },
  total: { fontSize: 32, fontWeight: '700', textAlign: 'center' },
  empty: { fontSize: 18, textAlign: 'center', color: '#555', marginTop: 20 },
});
