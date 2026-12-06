# Implementácia cez pipeline /implement

Aplikácia vznikla z návrhu [DESIGN.md](../DESIGN.md) pomocou pipeline v `.claude/`:

- `.claude/skills/implement/SKILL.md`: orchestrátor (`/implement DESIGN.md <krok>`)
- `.claude/agents/implementer.md`: implementer (model sonnet), píše kód podľa návrhu
- `.claude/agents/verifier.md`: verifier (model opus), s čistým kontextom kontroluje diff voči návrhu, sám spúšťa testy a build

Každý z 8 krokov z časti „Poradie implementácie" bol jeden beh pipeline a jeden commit. Pri každom kroku je v samostatnom súbore popis zmeny (ako pull request), odchýlky od plánu, finálny Verification Report a log behov.

| Krok | Obsah | Commit | Verdikt verifiera | Kolá |
|---|---|---|---|---|
| 0 | Doplnenie DESIGN.md o „Cieľ a rozsah" a tabuľku „Príkazy" (krok 0 pipeline ich vyžaduje), pridanie `.claude/` | `8b7b23c` | – | – |
| [1](krok-1.md) | Expo projekt, databáza, Jest | `177b3b1` | PASS | 1 |
| [2](krok-2.md) | Pomocné funkcie a unit testy U1–U6 | `9c61e21` | PASS | 1 |
| [3](krok-3.md) | Dátová vrstva | `a3e95ab` | PASS | 1 |
| [4](krok-4.md) | Formulár nového výdavku a zoznam | `6e6ffc6` | PASS | 1 |
| [5](krok-5.md) | Úprava a mazanie výdavku | `628a560` | PASS | 1 |
| [6](krok-6.md) | Vlastné kategórie | `a1671ea` | PASS | 1 |
| [7](krok-7.md) | Prehľad s kruhovým grafom | `5f7945d` | PASS | 1 |
| – | Nový vzhľad (modrá paleta, športové ikony, karty) – mimo pipeline, zapísané v DESIGN.md „Vzhľad" | `bbe4bd1` | – | – |
| [8](krok-8.md) | Ročný prehľad so stĺpcovým grafom (user story 4.3) | pozri `git log` | PASS | 1 |

Žiadny krok sa nemusel vracať implementerovi ani architektovi.

## Stav po poslednom kroku

- `npm test`: 7 suites, 39 testov OK
- `npm run typecheck`, `npm run lint`: bez chýb
- `npx expo export --platform android`: OK

Funkčné testy T… a nefunkčné testy N… z `BACKLOG.md` sú ručné v telefóne cez Expo Go a zatiaľ neboli spustené. Výsledky sa zapisujú do tabuľky „Záznam z testovania" v `BACKLOG.md`.

## Nálezy verifierov na neskôr

Nič z toho neblokuje akceptačné kritériá, ide o vylepšenia alebo medzery v návrhu:

- **Návrh:** DESIGN.md neurčuje maximálnu sumu (krok 2) ani veľkosť palety farieb grafu, takže 4. vlastná kategória má rovnakú farbu ako Vybavenie (krok 7). Neurčuje ani, či sa Prehľad pri návrate na záložku vráti na aktuálny mesiac (krok 7).
- **iOS:** dialóg „+ Nová kategória" sa na iPhone nemusí otvoriť, keď sa práve zatvára výber kategórie (krok 6). Treba overiť testom T2.2-1 na iOS.
- **Drobnosti:** dvojité klepnutie na „Pridať" otvorí formulár dvakrát (krok 4), chýbajúce chybové hlášky pri zlyhaní databázy (kroky 4 a 7).
