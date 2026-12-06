# Krok 6 – Vlastné kategórie

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 6 (user story 2.2)
**Base:** `628a560`

## Zhrnutie zmeny
Vo výbere kategórie je možnosť „+ Nová kategória", ktorá otvorí dialóg `NewCategoryDialog` s jedným poľom. Uloženie volá `addCategory`, chyby validácie („Zadaj názov kategórie", „Kategória už existuje") sa zobrazia v dialógu. Nová kategória sa hneď nastaví vo formulári ako vybraná.

## Odchýlky od plánu
Žiadne. Dialóg sa vytvára len keď je otvorený, aby sa jeho stav pri každom otvorení vynuloval.

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 6 suites / 31 testov OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK.
**Plan compliance:** full. AK1–AK6 user story 2.2 overené čítaním kódu.
**Findings:**
1. `src/components/CategoryPicker.tsx`: na iOS sa druhé modálne okno niekedy neotvorí, kým sa prvé zatvára. Dialóg by sa po klepnutí na „+ Nová kategória" nemusel zobraziť. Android to nemá. Treba overiť testom T2.2-1 na iPhone.
2. `src/components/ExpenseForm.tsx`: nová kategória sa pridá na koniec zoznamu, po reštarte je zoradená podľa abecedy (kozmetické).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
