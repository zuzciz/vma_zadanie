# Krok 4 – Formulár nového výdavku a zoznam výdavkov

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 4 (user stories 1.1, 1.2, 1.3, 2.1, 3.1)
**Base:** `a3e95ab`

## Zhrnutie zmeny
Záložka Výdavky so zoznamom (`FlatList`, prázdny stav, tlačidlo „Pridať", načítanie pri každom zobrazení). Obrazovka `app/expense/new.tsx` s formulárom: suma, dátum (systémový výber, predvolene dnes, DD.MM.RRRR), kategória (výber zo zoznamu), poznámka (max. 200 znakov), validácia so slovenskými hláškami. Pridaná závislosť `@react-native-community/datetimepicker` 9.2.1 (verzia pre SDK 58).

## Odchýlky od plánu
- Formulár je samostatný komponent `ExpenseForm` v `src/components/`, aby ho krok 5 mohol použiť aj na úpravu.
- Riadky zoznamu sa zatiaľ nedajú otvoriť (úprava je krok 5).

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 6 suites / 31 testov OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK.
**Plan compliance:** full. Všetky AK user stories 1.1, 1.2, 1.3, 2.1 a 3.1 overené čítaním kódu.
**Findings:**
1. `app/(tabs)/index.tsx`: pri chybe načítania zoznamu sa zobrazí prázdna obrazovka bez hlášky (nepravdepodobné).
2. `app/(tabs)/index.tsx`: rýchle dvojité klepnutie na „Pridať" otvorí formulár dvakrát.
3. `src/components/ExpenseForm.tsx`: pri chybe načítania kategórií je výber prázdny bez hlášky.
4. `src/components/CategoryPicker.tsx`: klepnutie do okna mimo položky výber zatvorí.
5. `src/components/ExpenseForm.tsx`: na iOS môže klávesnica čiastočne prekryť „Uložiť" (dá sa k nemu posunúť).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
