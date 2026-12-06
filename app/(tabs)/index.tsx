import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExpenseListRow } from '../../src/components/ExpenseListRow';
import { getExpenses, getMonthTotal } from '../../src/repositories';
import { cardShadow, colors, heroGradient, radius } from '../../src/theme';
import { ExpenseListItem } from '../../src/types';
import { formatAmount, formatMonthLabel, todayString } from '../../src/utils';

type MonthSection = { title: string; totalCents: number; data: ExpenseListItem[] };

/** Rozdelí zoznam (už zoradený od najnovšieho) na mesiace s nadpisom a súčtom mesiaca. */
function groupByMonth(expenses: ExpenseListItem[]): MonthSection[] {
  const sections: MonthSection[] = [];
  let currentKey = '';
  for (const e of expenses) {
    const key = e.date.slice(0, 7);
    if (key !== currentKey) {
      sections.push({ title: formatMonthLabel(key), totalCents: 0, data: [] });
      currentKey = key;
    }
    const section = sections[sections.length - 1];
    section.data.push(e);
    section.totalCents += e.amountCents;
  }
  return sections;
}

export default function ExpensesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [expenses, setExpenses] = useState<ExpenseListItem[] | null>(null);
  const [monthTotal, setMonthTotal] = useState(0);
  const opening = useRef(false);
  const currentMonth = todayString().slice(0, 7);

  // Zoznam aj súčet aktuálneho mesiaca sa načítajú znova pri každom zobrazení obrazovky.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      opening.current = false;
      Promise.all([getExpenses(), getMonthTotal(currentMonth)])
        .then(([rows, total]) => {
          if (!active) return;
          setExpenses(rows);
          setMonthTotal(total);
        })
        .catch((e) => console.error('Výdavky sa nepodarilo načítať', e));
      return () => {
        active = false;
      };
    }, [currentMonth])
  );

  // Ochrana pred dvojitým klepnutím: formulár sa otvorí len raz.
  const open = (go: () => void) => {
    if (opening.current) return;
    opening.current = true;
    go();
  };

  const addButton = (floating: boolean) => (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.addButton,
        floating && [styles.addFloating, { bottom: 20 }],
        pressed && styles.pressed,
      ]}
      onPress={() => open(() => router.push('/expense/new'))}
    >
      <MaterialCommunityIcons name="plus" size={22} color={colors.white} />
      <Text style={styles.addButtonText}>Pridať</Text>
    </Pressable>
  );

  const hero = (
    <LinearGradient colors={heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
      <View style={styles.heroTop}>
        <Text style={styles.heroTitle}>Výdavky</Text>
        <MaterialCommunityIcons name="run-fast" size={30} color={colors.primaryLight} />
      </View>
      <Text style={styles.heroLabel}>{formatMonthLabel(currentMonth)}</Text>
      <Text style={styles.heroTotal}>{formatAmount(monthTotal)}</Text>
      <MaterialCommunityIcons
        name="trophy-outline"
        size={120}
        color="rgba(255,255,255,0.07)"
        style={styles.heroDecoration}
      />
    </LinearGradient>
  );

  if (expenses === null) return <View style={styles.container}>{hero}</View>;

  if (expenses.length === 0) {
    return (
      <View style={styles.container}>
        {hero}
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons name="run" size={56} color={colors.primary} />
          </View>
          <Text style={styles.emptyText}>Zatiaľ nemáš žiadne výdavky</Text>
          {addButton(false)}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {hero}
      <SectionList
        sections={groupByMonth(expenses)}
        keyExtractor={(e) => String(e.id)}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <View style={styles.monthHeader}>
            <View style={styles.monthBadge}>
              <MaterialCommunityIcons name="calendar-month" size={16} color={colors.primary} />
              <Text style={styles.monthTitle}>{section.title}</Text>
            </View>
            <Text style={styles.monthTotal}>{formatAmount(section.totalCents)}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <ExpenseListRow
            item={item}
            onPress={() =>
              open(() =>
                router.push({ pathname: '/expense/[id]', params: { id: String(item.id) } })
              )
            }
          />
        )}
      />
      {addButton(true)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    overflow: 'hidden',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroTitle: { fontSize: 28, fontWeight: '800', color: colors.white },
  heroLabel: { marginTop: 14, fontSize: 14, color: colors.sky },
  heroTotal: { fontSize: 34, fontWeight: '800', color: colors.white, marginTop: 2 },
  heroDecoration: { position: 'absolute', right: -10, bottom: -20 },
  list: { paddingTop: 16, paddingBottom: 100 },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  monthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.sky,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  monthTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryDark, textTransform: 'capitalize' },
  monthTotal: { fontSize: 14, fontWeight: '700', color: colors.muted },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24 },
  emptyIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: 18, color: colors.text, fontWeight: '600' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 22,
    ...cardShadow,
  },
  addFloating: { position: 'absolute', right: 20 },
  pressed: { opacity: 0.85 },
  addButtonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});