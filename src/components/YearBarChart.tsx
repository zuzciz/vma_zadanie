import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { colors, getCategoryColor } from '../theme';
import { YearMonthStack } from '../types';

const Y_AXIS_WIDTH = 44;
// Šírka obrazovky mínus okraje karty (2 x 16) a jej vnútorné odsadenie (2 x 18).
const CARD_HORIZONTAL_SPACE = 68;

/** Skladaný stĺpcový graf výdavkov po mesiacoch (12 stĺpcov, os Y v eurách), bez posúvania. */
export function YearBarChart({ stacks }: { stacks: YearMonthStack[] }) {
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(width - CARD_HORIZONTAL_SPACE - Y_AXIS_WIDTH, 120);
  // Stĺpce nechajú vpravo rezervu, aby sa popis posledného mesiaca („dec“) neorezal.
  const slot = (chartWidth - 18) / stacks.length;
  const barWidth = Math.floor(slot * 0.62);
  const spacing = slot - barWidth;

  const stackData = stacks.map((s) => ({
    label: s.label,
    stacks:
      s.segments.length === 0
        ? [{ value: 0, color: 'transparent' }]
        : s.segments.map((seg) => ({
            value: seg.totalCents / 100,
            color: getCategoryColor(seg.categoryId),
          })),
  }));

  const maxEuros = Math.max(...stacks.map((s) => s.totalCents / 100), 0);
  // Zaokrúhlené maximum osi Y, aby boli popisy osi celé čísla.
  const noOfSections = 4;
  const step = niceStep(maxEuros / noOfSections);

  return (
    <View
      testID="year-bar-chart"
      accessibilityLabel="Stĺpcový graf výdavkov po mesiacoch"
      style={styles.container}
    >
      <BarChart
        stackData={stackData}
        width={chartWidth}
        height={190}
        barWidth={barWidth}
        spacing={spacing}
        initialSpacing={spacing / 2}
        endSpacing={spacing / 2}
        disableScroll
        noOfSections={noOfSections}
        maxValue={step * noOfSections}
        stepValue={step}
        yAxisLabelWidth={Y_AXIS_WIDTH}
        yAxisTextStyle={styles.axisText}
        xAxisLabelTextStyle={styles.axisText}
        labelWidth={Math.ceil(slot) + 6}
        yAxisColor={colors.border}
        xAxisColor={colors.border}
        rulesColor={colors.sky}
        formatYLabel={(label: string) => String(Math.round(Number(label)))}
        isAnimated={false}
      />
      <Text style={styles.unit}>Sumy v eurách</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 6, overflow: 'hidden' },
  axisText: { fontSize: 10, color: colors.muted },
  unit: { fontSize: 12, color: colors.muted },
});

/** Zaokrúhli krok osi Y nahor na „pekné“ číslo (1, 2, 5, 10, 20, 50, 100…), aby boli popisy okrúhle. */
function niceStep(raw: number): number {
  if (raw <= 1) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const nice = [1, 2, 2.5, 5, 10].find((m) => m * magnitude >= raw) ?? 10;
  return nice * magnitude;
}
