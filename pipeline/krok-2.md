# Krok 2 – Pomocné funkcie a unit testy U1–U6

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 2
**Base:** `177b3b1`

## Zhrnutie zmeny
Pomocné funkcie v `src/utils/`: `parseAmount`, `formatAmount`, `getMonthRange`, `shiftMonth`, `formatDate`, `todayString`, `calcPercentages`, `validateCategoryName`, a unit testy U1–U6 z `BACKLOG.md` v `src/utils/__tests__/`.

## Odchýlky od plánu
Žiadne. Návrh nehovoril, ako funkcia „vráti chybu", zvolený tvar je `{ ok: true, ... } | { ok: false, error }` s hláškami presne podľa „Pravidlá validácie". Neplatný text (napríklad `abc`) dáva hlášku „Zadaj sumu".

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 5 suites / 24 testov OK (aj pod TZ=Europe/Bratislava a TZ=America/Los_Angeles); `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK.
**Plan compliance:** full
**Findings:**
1. `src/utils/amount.ts`: suma nemá hornú hranicu, obrovské číslo stratí presnosť. Medzera v návrhu (SPEC ani DESIGN maximum neurčuje), malý dopad.
2. `src/utils/amount.ts`: vstup `,5` dostane hlášku „Zadaj sumu" namiesto prijatia 0,50 € (menšia nepresnosť).
3. `src/utils/__tests__/date.test.ts`: test miestneho času odhalí chybu len v pásme východne od UTC.
4. `src/utils/date.ts`: `formatDate` nekontroluje, či dátum skutočne existuje (dátumy prichádzajú z DB a výberu dátumu, v praxi nenastane).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
