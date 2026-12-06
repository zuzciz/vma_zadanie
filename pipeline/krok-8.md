# Krok 8 – Ročný prehľad so stĺpcovým grafom

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 8 (user story 4.3)
**Base:** `0b4766d`

## Zhrnutie zmeny
Na záložke Prehľad je prepínač „Mesiac" / „Rok" (predvolene Mesiac). V režime Rok sa zobrazí rok so šípkami, ročný súčet, skladaný stĺpcový graf `YearBarChart` s 12 mesiacmi (časti stĺpca vo farbách kategórií) a legenda `CategoryLegend` (spoločná s kruhovým grafom). Nová funkcia `getYearTotals(year)`, pomocné funkcie `buildYearStacks` a `sumByCategory` s unit testami U7 a U8, typy `MonthCategoryTotal` a `YearMonthStack`.

## Odchýlky od plánu
Žiadne. Kde návrh nechával voľnosť: šírka stĺpcov sa počíta zo šírky obrazovky (graf bez posúvania), prázdny mesiac má nulový priehľadný stĺpec, os Y má 4 úseky.

Po PASS od verifiera orchestrátor ešte upravil vzhľad grafu podľa náhľadu: krok osi Y sa zaokrúhľuje na okrúhle čísla (50, 100, 150…) a vpravo je rezerva, aby sa popis „dec" neorezal (`src/components/YearBarChart.tsx`). Testy, lint, typová kontrola aj build po úprave prešli.

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 7 suites / 39 testov OK (vrátane U7, U8 a testov `getYearTotals`); `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK. Overené aj použité vlastnosti `BarChart` v zdrojoch react-native-gifted-charts.
**Plan compliance:** full. AK1–AK7 user story 4.3 overené čítaním kódu, mesačný režim (4.1, 4.2) funguje ako predtým.
**Findings:**
1. `app/(tabs)/prehlad.tsx`: zvolený rok ostane aj po prepnutí na Mesiac a späť (napríklad 2025). AK2 hovorí „zobrazí sa aktuálny rok"; návrh nerieši, či sa má rok vynulovať (nejasnosť v návrhu).
2. `app/(tabs)/prehlad.tsx`: zvolený režim Rok ostane aj po prepnutí záložiek; mesačný režim sa správa rovnako (nejasnosť v návrhu).
3. `src/components/YearBarChart.tsx`: na veľmi úzkom displeji (320 dp) sa skratky mesiacov môžu orezať (kozmetické).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
