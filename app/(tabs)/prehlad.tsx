import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryLegend } from "../../src/components/CategoryLegend";
import { CategoryPieChart } from "../../src/components/CategoryPieChart";
import { YearBarChart } from "../../src/components/YearBarChart";
import {
  getMonthTotal,
  getTotalsByCategory,
  getYearTotals,
} from "../../src/repositories";
import { cardShadow, colors, heroGradient, radius } from "../../src/theme";
import { CategoryTotal, YearMonthStack } from "../../src/types";
import {
  buildYearStacks,
  formatAmount,
  formatMonthLabel,
  shiftMonth,
  sumByCategory,
  todayString,
} from "../../src/utils";

type Mode = "month" | "year";

export default function OverviewScreen() {
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => todayString().slice(0, 7));
  const [data, setData] = useState<{
    total: number;
    totals: CategoryTotal[];
  } | null>(null);
  const [mode, setMode] = useState<Mode>("month");
  const [year, setYear] = useState(() => todayString().slice(0, 4));
  const [yearData, setYearData] = useState<{
    total: number;
    totals: CategoryTotal[];
    stacks: YearMonthStack[];
  } | null>(null);

  // Údaje sa načítajú znova pri každom zobrazení obrazovky aj po zmene mesiaca.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getMonthTotal(month), getTotalsByCategory(month)])
        .then(([total, totals]) => active && setData({ total, totals }))
        .catch((e) => console.error("Prehľad sa nepodarilo načítať", e));
      return () => {
        active = false;
      };
    }, [month]),
  );

  // Ročné údaje sa načítajú znova pri každom zobrazení, po zmene roka aj po prepnutí na „Rok".
  useFocusEffect(
    useCallback(() => {
      if (mode !== "year") return;
      let active = true;
      getYearTotals(year)
        .then((rows) => {
          if (!active) return;
          const totals = sumByCategory(rows);
          setYearData({
            total: totals.reduce((sum, t) => sum + t.totalCents, 0),
            totals,
            stacks: buildYearStacks(year, rows),
          });
        })
        .catch((e) => console.error("Ročný prehľad sa nepodarilo načítať", e));
      return () => {
        active = false;
      };
    }, [mode, year]),
  );

  const changeYear = (delta: number) => {
    setYearData(null); // nezobrazovať údaje predchádzajúceho roka pod novým rokom
    setYear((y) => String(Number(y) + delta));
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    if (next === "year") setYearData(null);
    setMode(next);
  };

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
          <MaterialCommunityIcons
            name="medal-outline"
            size={30}
            color={colors.primaryLight}
          />
        </View>

        <View style={styles.modeSwitch}>
          {(["month", "year"] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === m }}
              style={[styles.modeButton, mode === m && styles.modeButtonActive]}
              onPress={() => changeMode(m)}
            >
              <Text
                style={[styles.modeText, mode === m && styles.modeTextActive]}
              >
                {m === "month" ? "Mesiac" : "Rok"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.monthRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              mode === "month" ? "Predchádzajúci mesiac" : "Predchádzajúci rok"
            }
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            onPress={() =>
              mode === "month" ? changeMonth(-1) : changeYear(-1)
            }
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={28}
              color={colors.white}
            />
          </Pressable>
          <Text style={styles.monthLabel}>
            {mode === "month" ? formatMonthLabel(month) : year}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              mode === "month" ? "Nasledujúci mesiac" : "Nasledujúci rok"
            }
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            onPress={() => (mode === "month" ? changeMonth(1) : changeYear(1))}
          >
            <MaterialCommunityIcons
              name="chevron-right"
              size={28}
              color={colors.white}
            />
          </Pressable>
        </View>

        <Text style={styles.totalLabel}>
          {mode === "month" ? "Spolu za mesiac" : "Spolu za rok"}
        </Text>
        <Text style={styles.total}>
          {(() => {
            const d = mode === "month" ? data : yearData;
            return d ? formatAmount(d.total) : " ";
          })()}
        </Text>
      </LinearGradient>

      {mode === "year" ? (
        yearData === null ? null : yearData.totals.length === 0 ? (
          <View style={[styles.card, styles.emptyCard]}>
            <MaterialCommunityIcons
              name="chart-bar"
              size={56}
              color={colors.primaryLight}
            />
            <Text style={styles.empty}>V tomto roku nemáš žiadne výdavky</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Po mesiacoch</Text>
            <YearBarChart stacks={yearData.stacks} />
            <Text style={[styles.cardTitle, styles.legendTitle]}>
              Podľa kategórií
            </Text>
            <CategoryLegend totals={yearData.totals} />
          </View>
        )
      ) : data === null ? null : data.totals.length === 0 ? (
        <View style={[styles.card, styles.emptyCard]}>
          <MaterialCommunityIcons
            name="chart-donut"
            size={56}
            color={colors.primaryLight}
          />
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
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroTitle: { fontSize: 28, fontWeight: "800", color: colors.white },
  modeSwitch: {
    marginTop: 16,
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: radius.pill,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  modeButtonActive: { backgroundColor: colors.white },
  modeText: { fontSize: 15, fontWeight: "700", color: colors.sky },
  modeTextActive: { color: colors.navy },
  monthRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: radius.pill,
    padding: 4,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  pressed: { opacity: 0.6 },
  monthLabel: { fontSize: 18, fontWeight: "700", color: colors.white },
  totalLabel: {
    marginTop: 18,
    fontSize: 14,
    color: colors.sky,
    textAlign: "center",
  },
  total: {
    fontSize: 36,
    fontWeight: "800",
    textAlign: "center",
    color: colors.white,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    marginHorizontal: 16,
    marginTop: -12,
    padding: 18,
    ...cardShadow,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  legendTitle: { marginTop: 22 },
  emptyCard: { alignItems: "center", gap: 12, paddingVertical: 32 },
  empty: { fontSize: 16, textAlign: "center", color: colors.muted },
});
