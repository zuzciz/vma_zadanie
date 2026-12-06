import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryPieChart } from '../../src/components/CategoryPieChart';
import { getMonthTotal, getTotalsByCategory } from '../../src/repositories';
import { cardShadow, colors, heroGradient, radius } from '../../src/theme';
import { CategoryTotal } from '../../src/types';
import { formatAmount, formatMonthLabel, shiftMonth, todayString } from '../../src/utils';

export default function OverviewScreen() {
  const insets = useSafeAreaInsets();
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

  const changeMonth = (delta: number) => {
    setData(null); // nezobrazovať údaje predchádzajúceho mesiaca pod novým názvom
    setMonth((m) => shiftMonth(m, delta));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <LinearGradient
        colors={heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.heroTop}>
          <Text style={styles.heroTitle}>Prehľad</Text>
          <MaterialCommunityIcons name="medal-outline" size={30} color={colors.primaryLight} />
        </View>

        <View style={styles.monthRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Predchádzajúci mesiac"
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            onPress={() => changeMonth(-1)}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color={colors.white} />
          </Pressable>
          <Text style={styles.monthLabel}>{formatMonthLabel(month)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Nasledujúci mesiac"
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            onPress={() => changeMonth(1)}
          >
            <MaterialCommunityIcons name="chevron-right" size={28} color={colors.white} />
          </Pressable>
        </View>

        <Text style={styles.totalLabel}>Spolu za mesiac</Text>
        <Text style={styles.total}>{data ? formatAmount(data.total) : ' '}</Text>
      </LinearGradient>

      {data === null ? null : data.totals.length === 0 ? (
        <View style={[styles.card, styles.emptyCard]}>
          <MaterialCommunityIcons name="chart-donut" size={56} color={colors.primaryLight} />
          <Text style={styles.empty}>V tomto mesiaci nemáš žiadne výdavky</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Podľa kategórií</Text>
          <CategoryPieChart totals={data.totals} total={data.total} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 24 },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroTitle: { fontSize: 28, fontWeight: '800', color: colors.white },
  monthRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.pill,
    padding: 4,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  pressed: { opacity: 0.6 },
  monthLabel: { fontSize: 18, fontWeight: '700', color: colors.white },
  totalLabel: { marginTop: 18, fontSize: 14, color: colors.sky, textAlign: 'center' },
  total: { fontSize: 36, fontWeight: '800', textAlign: 'center', color: colors.white },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    marginHorizontal: 16,
    marginTop: -12,
    padding: 18,
    ...cardShadow,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 12 },
  emptyCard: { alignItems: 'center', gap: 12, paddingVertical: 32 },
  empty: { fontSize: 16, textAlign: 'center', color: colors.muted },
});
