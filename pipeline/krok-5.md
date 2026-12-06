# Krok 5 – Úprava a mazanie výdavku

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 5 (user stories 3.2, 3.3)
**Base:** `6e6ffc6`

## Zhrnutie zmeny
Klepnutím na výdavok v zozname sa otvorí `app/expense/[id].tsx` s predvyplneným formulárom. Uloženie volá `updateExpense`, tlačidlo „Zmazať" (len pri existujúcom výdavku) otvorí potvrdenie „Zmazať výdavok?" s možnosťami „Zrušiť" a „Zmazať". Neexistujúci výdavok zobrazí „Výdavok sa nenašiel".

## Odchýlky od plánu
Návrh pri kroku 5 uvádza len `app/expense/`. Upravené sú aj `src/components/ExpenseForm.tsx`, `src/components/ExpenseListRow.tsx`, `app/(tabs)/index.tsx` a `app/_layout.tsx`. Bez nich sa výdavok nedá otvoriť ani predvyplniť, a pridávajú sa len nepovinné vlastnosti komponentov.

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 6 suites / 31 testov OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK.
**Plan compliance:** full (s jednou zdokumentovanou odchýlkou v zozname súborov). AK 3.2 a 3.3 overené čítaním kódu. Časť „zmena sa prejaví v Prehľade" doplní krok 7.
**Findings:**
1. `src/components/ExpenseListRow.tsx`: riadok má rolu tlačidla aj bez `onPress` (drobnosť, všetky volania ho majú).
2. DESIGN.md, krok 5: zoznam súborov je neúplný (patria tam aj `src/components/` a `app/(tabs)/index.tsx`).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
