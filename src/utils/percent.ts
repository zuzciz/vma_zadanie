/** Percentá zo súm zaokrúhlené na celé čísla. Pri nulovom súčte vráti samé nuly. */
export function calcPercentages(amounts: number[]): number[] {
  const total = amounts.reduce((a, b) => a + b, 0);
  if (total <= 0) return amounts.map(() => 0);
  return amounts.map((a) => Math.round((a / total) * 100));
}
