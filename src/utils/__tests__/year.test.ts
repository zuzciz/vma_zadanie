import { MonthCategoryTotal } from "../../types";
import { buildYearStacks, sumByCategory } from "../year";

const rows: MonthCategoryTotal[] = [
  { month: "2026-01", categoryId: 1, name: "Vybavenie", totalCents: 5000 },
  { month: "2026-03", categoryId: 5, name: "Doprava", totalCents: 2000 },
  {
    month: "2026-03",
    categoryId: 7,
    name: "Strava a doplnky",
    totalCents: 1000,
  },
  { month: "2026-11", categoryId: 1, name: "Vybavenie", totalCents: 4000 },
];

describe("U7 buildYearStacks", () => {
  it("vráti 12 stĺpcov jan – dec", () => {
    const s = buildYearStacks("2026", rows);
    expect(s).toHaveLength(12);
    expect(s.map((x) => x.label)).toEqual([
      "jan",
      "feb",
      "mar",
      "apr",
      "máj",
      "jún",
      "júl",
      "aug",
      "sep",
      "okt",
      "nov",
      "dec",
    ]);
    expect(s[0].month).toBe("2026-01");
    expect(s[11].month).toBe("2026-12");
  });

  it("rozdelí stĺpce na časti a prázdny mesiac má súčet 0", () => {
    const s = buildYearStacks("2026", rows);
    expect(s[0].segments).toEqual([
      { categoryId: 1, name: "Vybavenie", totalCents: 5000 },
    ]);
    expect(s[2].segments.map((x) => [x.name, x.totalCents])).toEqual([
      ["Doprava", 2000],
      ["Strava a doplnky", 1000],
    ]);
    expect(s[2].totalCents).toBe(3000);
    expect(s[1].segments).toEqual([]);
    expect(s[1].totalCents).toBe(0);
    expect(s.reduce((a, x) => a + x.totalCents, 0)).toBe(12000);
  });

  it("bez riadkov vráti 12 prázdnych stĺpcov", () => {
    const s = buildYearStacks("2025", []);
    expect(s).toHaveLength(12);
    expect(s.every((x) => x.totalCents === 0 && x.segments.length === 0)).toBe(
      true,
    );
  });
});

describe("U8 sumByCategory", () => {
  it("spočíta ročné súčty od najväčšej", () => {
    expect(sumByCategory(rows).map((x) => [x.name, x.totalCents])).toEqual([
      ["Vybavenie", 9000],
      ["Doprava", 2000],
      ["Strava a doplnky", 1000],
    ]);
  });
  it("prázdny vstup vráti []", () => {
    expect(sumByCategory([])).toEqual([]);
  });
});
