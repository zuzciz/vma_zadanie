# Krok 7 – Prehľad za mesiac a podľa kategórií

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 7 (user stories 4.1, 4.2)
**Base:** `a10087f`

## Zhrnutie zmeny
Záložka Prehľad: názov mesiaca („november 2026") so šípkami ‹ ›, mesačný súčet, kruhový graf `CategoryPieChart` (react-native-gifted-charts) s legendou (farba, názov, suma, percento) alebo text „V tomto mesiaci nemáš žiadne výdavky". Údaje sa načítajú pri každom zobrazení záložky a pri zmene mesiaca. Pridané závislosti `react-native-gifted-charts`, `react-native-svg` 15.16.0, `expo-linear-gradient` ~58.0.4 (verzie pre SDK 58).

## Odchýlky od plánu
- `expo-linear-gradient` nie je v návrhu, ale vyžaduje ho knižnica gifted-charts.
- Nová pomocná funkcia `formatMonthLabel(month)` s unit testom (slovenské názvy mesiacov nezávisle od jazyka telefónu).

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 6 suites / 32 testov OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK (3,2 MB). Natívne závislosti sedia s `bundledNativeModules.json` (Expo Go).
**Plan compliance:** full. AK 4.1, 4.2 a aj 3.2 AK5 / 3.3 AK3 (zmeny viditeľné v Prehľade) overené čítaním kódu.
**Findings:**
1. `src/components/CategoryPieChart.tsx`: paleta má 12 farieb, 4. vlastná kategória dostane rovnakú farbu ako Vybavenie. Medzera v návrhu (neurčuje veľkosť palety).
2. `app/(tabs)/prehlad.tsx`: zvolený mesiac ostane aj po prepnutí záložiek, nevráti sa na aktuálny mesiac. Návrh to neurčuje.
3. `app/(tabs)/prehlad.tsx`: pri prepnutí mesiaca sa na okamih zobrazí starý graf pod novým názvom mesiaca.
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
