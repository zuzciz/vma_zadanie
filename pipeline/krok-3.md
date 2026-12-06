# Krok 3 – Dátová vrstva

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 3
**Base:** `feeb946`

## Zhrnutie zmeny
Funkcie dátovej vrstvy v `src/repositories/` podľa tabuliek „Rozhranie dátovej vrstvy (API)": `getCategories`, `addCategory`, `addExpense`, `getExpenses`, `getExpense`, `updateExpense`, `deleteExpense`, `getMonthTotal`, `getTotalsByCategory`. Navyše testy, ktoré spúšťajú skutočné SQL nad `node:sqlite`.

## Odchýlky od plánu
- Trieda `ValidationError` pre „chybu validácie" (návrh nehovoril, ako ju vrátiť).
- Dve hlášky navyše na úrovni dátovej vrstvy („Neplatný dátum", „Poznámka môže mať najviac 200 znakov").
- Zoznam sa pri zhode `date` a `created_at` radí ešte podľa `id`.
- Poznámka sa oreže, prázdna sa uloží ako NULL.

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 6 suites / 31 testov OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK.
**Plan compliance:** full
**Findings:**
1. `src/repositories/expenses.ts`: kontrola dátumu pozerá len na formát (`2026-02-31` prejde). Riziko nízke, UI používa systémový výber dátumu.
2. `src/repositories/categories.ts`: dvojité klepnutie na „Uložiť" môže pridať kategóriu dvakrát (čítanie a zápis nie sú v transakcii). V kroku 6 treba počas ukladania zablokovať tlačidlo.
3. `src/repositories/expenses.ts`: necelé číslo centov dostane nepresnú hlášku (UI posiela vždy celé centy).
4. `src/repositories/expenses.ts`: `updateExpense` s neexistujúcim id nič neurobí a nevráti chybu (v súlade s návrhom).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
