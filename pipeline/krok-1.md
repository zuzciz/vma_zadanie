# Krok 1 – Expo projekt, databáza, Jest

**Návrh:** [DESIGN.md](../DESIGN.md), časť „Poradie implementácie", krok 1
**Base:** `00c3232`

## Zhrnutie zmeny
Expo projekt (SDK 58, Expo Router, TypeScript), dve záložky Výdavky a Prehľad (zatiaľ iba nadpis), databáza `vydavky.db` cez `getDb()`, migrácia v1 (tabuľky `categories`, `expenses`, index na `expenses.date`, 9 základných kategórií), typy v `src/types/`, Jest (jest-expo), ESLint a skripty `test`, `typecheck`, `lint`.

## Odchýlky od plánu
- Šablóna Expo dáva obrazovky do `src/app/`, tie sú presunuté do `app/` podľa štruktúry v DESIGN.md. Ukážkové obrazovky a nepoužité závislosti šablóny sú odstránené.
- `npx expo install` v sandboxe nefungoval (bez prístupu k React Native Directory), balíky sú nainštalované cez `npm install` vo verziách pre SDK 58 (verifier ich porovnal s `bundledNativeModules.json`).
- ESLint je pridaný ručne ako devDependency, lebo `expo lint` si ho bez internetu nevedel nainštalovať.
- Unit test migrácie beží nad falošnou databázou v pamäti. Skutočné SQL overil verifier cez `node:sqlite`.

## Verification Report (finálny)
**Verdict:** PASS
**Root cause of FAIL:** n/a
**Own test run:** `npm test` 3/3 OK; `npm run typecheck` OK; `npm run lint` OK; `npx expo export --platform android` OK (2,6 MB .hbc). Navyše SQL migrácie spustené cez `node:sqlite`: tabuľky, index, cudzí kľúč a `CHECK amount_cents > 0` fungujú, druhé spustenie nevytvorí duplikáty.
**Plan compliance:** full
**Findings:**
1. `src/db/__tests__/migrations.test.ts`: falošná DB neoveruje samotné SQL, len logiku (slabšie pokrytie, nie chyba).
2. `src/db/migrations.ts`: ak je `user_version` vyšší ako najnovšia verzia (stará appka, nová DB), migrácia nič nerobí; návrh downgrade nerieši (informatívne).
3. `app/_layout.tsx`: chyba otvorenia DB sa iba zaloguje; zobrazenie chyby je na neskoršie kroky (informatívne).
4. Podporu SDK 58 v Expo Go treba overiť pri prvom `npx expo start` (obmedzenie prostredia).
**Recommendation:** merge

## Log behov
| Kolo | Kto | Výsledok | Čo sa poslalo späť |
|---|---|---|---|
| 1 | implementer (sonnet) | complete, testy a build zelené | – |
| 1 | verifier (opus) | PASS | – |
