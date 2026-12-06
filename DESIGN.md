# Návrh: aplikácia na evidenciu výdavkov športovca

Tento dokument opisuje dátový model, rozhranie na prácu s dátami (API), štruktúru projektu a spôsob testovania. Zatiaľ neobsahuje žiadny kód. Vychádza zo `SPEC.md` (vrátane časti Rozhodnutia) a `BACKLOG.md` (user stories, akceptačné kritériá a testy).

## Cieľ a rozsah

**Cieľ:** mobilná aplikácia, v ktorej si športovec zapíše výdavok do 15 sekúnd a mesačný súčet podľa kategórií vidí do 2 klepnutí (initiative v `BACKLOG.md`).

**V rozsahu:** user stories 1.1 – 4.3 z `BACKLOG.md` (zápis výdavku, kategórie, zoznam s úpravou a mazaním, mesačný prehľad s kruhovým grafom, ročný prehľad so stĺpcovým grafom) a unit testy U1 – U8.

**Mimo rozsahu:** všetko z časti „Mimo rozsahu" v `SPEC.md` (OCR, účty, rozpočty, export, mazanie kategórií…).

**Dotknuté súbory a moduly:** celý projekt podľa časti Štruktúra projektu. Pri každom kroku implementácie sú uvedené priečinky, ktorých sa krok týka.

## Prehľad architektúry

Aplikácia nemá server. Všetko beží v telefóne a dáta sú uložené lokálne v SQLite. Vrstvy:

1. **Obrazovky** (React Native): zobrazujú údaje a reagujú na klepnutia.
2. **Dátová vrstva** (repozitáre): jediné miesto, ktoré komunikuje s databázou. Obrazovky nikdy nepíšu SQL priamo.
3. **Databáza** (SQLite cez expo-sqlite): ukladá výdavky a kategórie.

Slovo „API" tu znamená funkcie dátovej vrstvy, ktoré volajú obrazovky. Nejde o internetové API. Všetky funkcie dátovej vrstvy sú asynchrónne (vracajú `Promise`), lebo expo-sqlite pracuje asynchrónne. Pripojenie k databáze je jedno pre celú appku: funkcia `getDb()` v `src/db/` otvorí databázu `vydavky.db` (`openDatabaseAsync`) pri prvom volaní, spustí migrácie (časť Verzia databázy) a ďalej vracia to isté pripojenie.

```mermaid
flowchart TD
  subgraph Telefón
    UI["Obrazovky<br/>app/ (React Native)"] --> UT["Pomocné funkcie<br/>src/utils/"]
    UI --> REP["Dátová vrstva<br/>src/repositories/"]
    REP --> DB[("SQLite<br/>expo-sqlite")]
  end
```

Obrazovky môžu volať pomocné funkcie (formátovanie sumy, dátumu, výpočet percent) aj dátovú vrstvu. Pomocné funkcie nepoznajú databázu ani obrazovky, preto sa dajú samostatne testovať.

## Technológie

| Oblasť | Voľba | Prečo |
|---|---|---|
| Jazyk a rozhranie | TypeScript, React Native | jeden kód pre Android aj iOS, typová kontrola údajov (napríklad suma v centoch je vždy číslo) |
| Spustenie a zostavenie | Expo, testovanie v Expo Go | aplikácia sa spustí v telefóne naskenovaním QR kódu, netreba Android Studio ani Mac |
| Navigácia | Expo Router (priečinok `app/`) | obrazovky sa definujú súbormi, dolná lišta so záložkami cez `(tabs)` |
| Databáza | SQLite cez expo-sqlite | funguje bez internetu, podporuje SQL dotazy so súčtom a zoskupením (`SUM`, `GROUP BY`) na prehľad |
| Výber dátumu | @react-native-community/datetimepicker | systémový výber dátumu v Androide aj iOS, funguje v Expo Go |
| Graf | react-native-gifted-charts (s react-native-svg) | hotový kruhový graf, funguje v Expo Go |
| Testy | Jest (jest-expo) | unit testy pomocných funkcií bez telefónu |

## Dátový model

### Tabuľka `categories` (kategórie)

| Stĺpec | Typ | Popis |
|---|---|---|
| `id` | celé číslo, primárny kľúč | Jedinečný identifikátor |
| `name` | text, povinný, jedinečný | Názov kategórie (napríklad „Vybavenie") |
| `is_default` | 0 alebo 1 | 1 = základná kategória, 0 = vlastná kategória športovca |

### Tabuľka `expenses` (výdavky)

| Stĺpec | Typ | Popis |
|---|---|---|
| `id` | celé číslo, primárny kľúč | Jedinečný identifikátor |
| `amount_cents` | celé číslo, povinné, väčšie ako 0 | Suma v centoch (12,50 € sa uloží ako 1250) |
| `date` | text, povinný | Dátum výdavku vo formáte RRRR-MM-DD |
| `category_id` | celé číslo, povinné | Cudzí kľúč na `categories.id` |
| `note` | text, nepovinný, najviac 200 znakov | Poznámka k výdavku |
| `created_at` | text, povinný | Čas vytvorenia záznamu (ISO formát) |

### Vzťahy

- Jedna kategória má viac výdavkov (1 : N). Každý výdavok patrí práve do jednej kategórie.

```mermaid
erDiagram
  CATEGORIES ||--o{ EXPENSES : "category_id"
  CATEGORIES {
    int id PK
    text name
    int is_default
  }
  EXPENSES {
    int id PK
    int amount_cents
    text date
    int category_id FK
    text note
    text created_at
  }
```

### Typy v aplikácii (`src/types/`)

| Typ | Polia |
|---|---|
| `Category` | `id`, `name`, `isDefault` |
| `Expense` | `id`, `amountCents`, `date`, `categoryId`, `note`, `createdAt` |
| `ExpenseListItem` | `Expense` + `categoryName` (na zobrazenie v zozname) |
| `CategoryTotal` | `categoryId`, `name`, `totalCents` (na graf a legendu) |
| `MonthCategoryTotal` | `month` (RRRR-MM), `categoryId`, `name`, `totalCents` (súčet jednej kategórie v jednom mesiaci, pre ročný prehľad) |
| `YearMonthStack` | `month` (RRRR-MM), `label` (skratka mesiaca, napríklad „máj"), `totalCents`, `segments: CategoryTotal[]` (jeden stĺpec ročného grafu) |

### Rozhodnutia v modeli

- **Suma v centoch:** Ukladá sa ako celé číslo, aby sa predišlo chybám pri zaokrúhľovaní desatinných čísel. Na obrazovke sa zobrazí v eurách.
- **Dátum ako text RRRR-MM-DD:** Dá sa jednoducho zoradiť a filtrovať podľa mesiaca. Na obrazovke sa zobrazí ako DD.MM.RRRR.
- **Zoradenie zoznamu:** podľa `date` zostupne, pri rovnakom dátume podľa `created_at` zostupne.
- **Základné kategórie:** Vložia sa do databázy pri prvom spustení appky, len ak tabuľka `categories` ešte nemá žiadne základné kategórie (aby pri ďalšom spustení nevznikli duplikáty): vybavenie, štartovné a súťaže, tréner a tréningy, členské a poplatky, doprava, ubytovanie, strava a doplnky, zdravie a regenerácia, iné.
- **Mazanie kategórií:** Podľa rozhodnutia v `SPEC.md` sa kategórie v prvej verzii nemažú ani nepremenúvajú. Dátová vrstva preto nemá funkciu na zmazanie kategórie a nevzniká výdavok bez kategórie.

### Verzia databázy

Číslo verzie databázy sa ukladá v SQLite (`PRAGMA user_version`). Pri každom spustení appka verziu skontroluje a spustí iba chýbajúce kroky:

| Verzia | Obsah |
|---|---|
| 1 | tabuľky `categories` a `expenses`, index na `expenses.date`, vloženie základných kategórií |

Keď sa v ďalšej verzii zmení dátový model (napríklad pribudnú opakované výdavky), pridá sa verzia 2 s vlastným krokom (napríklad `ALTER TABLE`). Existujúce kroky sa už nemenia, aby športovec po aktualizácii appky neprišiel o zapísané výdavky.

## Rozhranie dátovej vrstvy (API)

### Kategórie

| Funkcia | Čo robí | Vráti | Pre user story |
|---|---|---|---|
| `getCategories()` | Vráti všetky kategórie (základné aj vlastné), najprv základné v pevnom poradí, potom vlastné podľa abecedy | `Category[]` | 2.1 |
| `addCategory(name)` | Pridá vlastnú kategóriu, odmietne prázdny alebo duplicitný názov | nová `Category` alebo chyba validácie | 2.2 |

### Výdavky

| Funkcia | Čo robí | Vráti | Pre user story |
|---|---|---|---|
| `addExpense(amountCents, date, categoryId, note)` | Uloží nový výdavok | `id` nového výdavku | 1.1, 1.2, 1.3 |
| `getExpenses()` | Vráti zoznam výdavkov od najnovšieho, aj s názvom kategórie | `ExpenseListItem[]` | 3.1 |
| `getExpense(id)` | Vráti jeden výdavok na úpravu | `Expense` alebo nič, ak neexistuje | 3.2 |
| `updateExpense(id, amountCents, date, categoryId, note)` | Uloží zmeny existujúceho výdavku | – | 3.2 |
| `deleteExpense(id)` | Zmaže výdavok | – | 3.3 |

### Prehľad

Parameter `month` je text vo formáte RRRR-MM (napríklad `"2026-11"`).

| Funkcia | Čo robí | Vráti | Pre user story |
|---|---|---|---|
| `getMonthTotal(month)` | Vráti súčet výdavkov za vybraný mesiac | súčet v centoch (0, ak nie sú výdavky) | 4.1 |
| `getTotalsByCategory(month)` | Vráti súčet výdavkov za mesiac zoskupený podľa kategórie, od najväčšieho. Obsahuje len kategórie s výdavkami. Tieto údaje slúžia na kruhový graf aj na legendu | `CategoryTotal[]` (prázdny zoznam, ak nie sú výdavky) | 4.2 |
| `getYearTotals(year)` | Vráti súčty výdavkov za kalendárny rok zoskupené podľa mesiaca a kategórie (len dvojice s výdavkami), zoradené podľa mesiaca a `categoryId`. Parameter `year` je text RRRR (napríklad `"2026"`) | `MonthCategoryTotal[]` (prázdny zoznam, ak nie sú výdavky) | 4.3 |

### Pomocné funkcie (`src/utils/`)

Čisté funkcie bez databázy, preto sa dajú testovať unit testami (pozri časť Testovanie v `BACKLOG.md`).

| Funkcia | Čo robí | Unit test |
|---|---|---|
| `parseAmount(text)` | Prevedie zadaný text na centy, prijme čiarku aj bodku, pri neplatnej sume vráti chybu | U1 |
| `formatAmount(cents)` | Prevedie centy na text v eurách (1250 → „12,50 €") | U2 |
| `getMonthRange(month)` | Vráti prvý a posledný deň mesiaca (RRRR-MM-DD) | U3 |
| `shiftMonth(month, delta)` | Posunie mesiac o +1 alebo −1, aj cez prelom roka | U4 |
| `formatDate(date)`, `todayString()` | Zobrazenie dátumu ako DD.MM.RRRR a dnešný dátum ako RRRR-MM-DD | U4 |
| `calcPercentages(amounts)` | Vypočíta percentá zo súm, zaokrúhlené na celé čísla | U5 |
| `validateCategoryName(name, existing)` | Oreže medzery a skontroluje prázdny a duplicitný názov | U6 |
| `buildYearStacks(year, rows)` | Z výsledku `getYearTotals` vytvorí presne 12 položiek `YearMonthStack` (január – december) aj pre mesiace bez výdavkov (prázdne `segments`, `totalCents` 0). Časti stĺpca sú zoradené podľa `categoryId` | U7 |
| `sumByCategory(rows)` | Z výsledku `getYearTotals` spočíta ročné súčty kategórií pre legendu, zoradené od najväčšej sumy | U8 |

### Pravidlá validácie

- Suma je povinná, musí byť väčšia ako 0 a zadáva sa v eurách s najviac dvoma desatinnými miestami. Ako oddeľovač sa prijme čiarka aj bodka.
- Dátum je povinný, predvolene dnešný. Môže byť aj v budúcnosti.
- Kategória je povinná a musí existovať.
- Poznámka je nepovinná, najviac 200 znakov.
- Názov novej kategórie sa oreže o medzery na začiatku a konci, nesmie byť prázdny a nesmie sa zhodovať s existujúcou kategóriou bez ohľadu na veľké a malé písmená. Porovnanie robí dátová vrstva (`toLocaleLowerCase('sk')`), pretože SQLite pri porovnaní bez ohľadu na veľkosť písmen nezvláda slovenské znaky s diakritikou.
- Pri chybe validácie sa záznam neuloží a pri poli sa zobrazí hláška: „Zadaj sumu", „Suma musí byť väčšia ako 0", „Suma môže mať najviac dve desatinné miesta", „Vyber kategóriu", „Zadaj názov kategórie", „Kategória už existuje".

## Kruhový graf (Prehľad)

- **Knižnica:** react-native-gifted-charts, jej kruhový graf (pie chart).
- **Zdroj údajov:** funkcia `getTotalsByCategory(month)`. Graf nemá vlastné dáta, len zobrazuje jej výsledok pre vybraný mesiac.
- **Komponent:** `CategoryPieChart` v `src/components/`. Dostane zoznam kategórií so sumami a vykreslí graf aj legendu.
- **Legenda:** Pri každej kategórii je farba, názov, suma v eurách a percento z mesačného súčtu zaokrúhlené na celé číslo. Percentá sa počítajú v appke zo súm (`calcPercentages`), preto po zaokrúhlení nemusia dať presne 100 %.
- **Farby:** Každá kategória má pevne priradenú farbu, aby bola rovnaká pri prepnutí mesiaca. Vlastné kategórie dostanú ďalšie farby z palety.
- **Prázdny stav:** Podľa rozhodnutia v `SPEC.md` sa pri mesiaci bez výdavkov namiesto grafu zobrazí text „V tomto mesiaci nemáš žiadne výdavky".
- **Prepínanie mesiacov:** Po zmene mesiaca sa graf aj mesačný súčet načítajú znova.

## Stĺpcový graf (ročný prehľad)

- **Knižnica:** react-native-gifted-charts, jej stĺpcový graf `BarChart` so skladanými stĺpcami (`stackData`).
- **Zdroj údajov:** `getYearTotals(year)`, z ktorého pomocné funkcie `buildYearStacks` (stĺpce) a `sumByCategory` (legenda) pripravia údaje. Ročný súčet je súčet legendy.
- **Komponent:** `YearBarChart` v `src/components/`. Dostane 12 stĺpcov a vykreslí graf. Popisy pod stĺpcami sú skratky mesiacov: jan, feb, mar, apr, máj, jún, júl, aug, sep, okt, nov, dec. Os Y ukazuje sumy v eurách (centy / 100). Celý graf sa zmestí na šírku obrazovky bez vodorovného posúvania.
- **Farby:** každá časť stĺpca má farbu svojej kategórie (`getCategoryColor` zo `src/theme/`), takže farby sedia s kruhovým grafom.
- **Legenda:** rovnaká podoba ako legenda kruhového grafu (ikona kategórie, názov, suma, percento z ročného súčtu, pruh s podielom). Spoločná časť sa vyčlení do komponentu `CategoryLegend`, ktorý použijú oba grafy.
- **Prázdny stav:** ak v roku nie sú výdavky, namiesto grafu a legendy sa zobrazí text „V tomto roku nemáš žiadne výdavky".
- **Prepínanie rokov:** šípky ‹ › menia rok o 1. Po zmene roka sa údaje načítajú znova a staré údaje sa nezobrazujú pod novým rokom.

## Vzhľad

- **Farby a štýly:** sú na jednom mieste v `src/theme/`. Prevládajú odtiene modrej: tmavomodrá `#0B2545`, modrá `#1E6FD9`, svetlomodrá `#5AA9F0` a pozadie `#F2F7FD`. Zlatá `#F2A541` slúži ako doplnková farba.
- **Hlavičky záložiek:** záložky Výdavky a Prehľad majú hlavičku s modrým prechodom (expo-linear-gradient) a športovou ikonou. Hlavička záložky Výdavky ukazuje súčet aktuálneho mesiaca.
- **Ikony:** používajú sa ikony `@expo/vector-icons` (MaterialCommunityIcons). Každá základná kategória má športovú ikonu:

  | Kategória | Ikona |
  |---|---|
  | Vybavenie | teniska |
  | Štartovné a súťaže | pohár |
  | Tréner a tréningy | píšťalka |
  | Členské a poplatky | preukaz |
  | Doprava | auto |
  | Ubytovanie | posteľ |
  | Strava a doplnky | jablko |
  | Zdravie a regenerácia | srdce s pulzom |
  | Iné | tri bodky |

  Vlastné kategórie majú ikonu štítka. Ikona sa zobrazuje vo farbe kategórie v zozname, vo výbere kategórie aj v legende grafu.
- **Prvky obrazoviek:**
  - výdavky v zozname sú karty s jemným tieňom,
  - tlačidlá majú zaoblený tvar,
  - graf je medzikružie (donut) so súčtom v strede,
  - pri každej položke legendy je vodorovný pruh s podielom.
- **Paleta grafu:** má 16 farieb. Prvých 9 patrí základným kategóriám, ďalšie dostanú vlastné kategórie.

## Obrazovky a navigácia

Dolná lišta s dvoma záložkami:

| Obrazovka | Účel | User stories |
|---|---|---|
| **Výdavky** (záložka) | Zoznam výdavkov od najnovšieho rozdelený podľa mesiacov (nadpis mesiaca so súčtom, `SectionList`), tlačidlo „Pridať", prázdny stav „Zatiaľ nemáš žiadne výdavky" | 3.1 |
| **Prehľad** (záložka) | Prepínač „Mesiac" / „Rok" v hlavičke (predvolene „Mesiac"). Mesiac: mesačný súčet, prepínanie mesiacov, kruhový graf s legendou. Rok: ročný súčet, prepínanie rokov, stĺpcový graf po mesiacoch s legendou | 4.1, 4.2, 4.3 |
| **Nový / upraviť výdavok** | Formulár so sumou, dátumom, kategóriou a poznámkou; pri úprave aj tlačidlo „Zmazať" s potvrdením | 1.1 – 1.3, 3.2, 3.3 |
| **Nová kategória** | Dialóg alebo malá obrazovka s jedným poľom na názov | 2.2 |

Prechody: zo záložky Výdavky sa dá otvoriť formulár (nový alebo existujúci výdavok). Z formulára sa dá otvoriť dialóg na novú kategóriu a po uložení sa vybraná kategória nastaví na novú. Zoznam aj Prehľad sa pri každom zobrazení načítajú znova, aby ukazovali zmeny bez reštartu.

## Rozhodnutia a alternatívy

| Rozhodnutie | Zvažované alternatívy | Prečo takto |
|---|---|---|
| Mobilná appka v React Native + Expo | webová appka (PWA), natívna appka v Kotline | jeden kód pre Android aj iOS, testovanie v telefóne cez Expo Go bez Macu a bez plateného účtu |
| SQLite (expo-sqlite) | AsyncStorage, Firebase | dáta sú štruktúrované (výdavky a kategórie) a prehľad potrebuje súčty a zoskupenie, čo SQL robí priamo; Firebase by vyžadoval internet a účet |
| Suma v centoch ako celé číslo | desatinné číslo (REAL) | pri desatinných číslach vznikajú chyby zaokrúhlenia (0,1 + 0,2 ≠ 0,3) |
| Dátum ako text RRRR-MM-DD | časová pečiatka v milisekundách | dá sa čítať, zoradiť aj filtrovať podľa mesiaca (`LIKE '2026-11-%'`) bez prepočtu časových pásiem |
| Percentá sa počítajú v appke | počítať ich v SQL | jednoduchší dotaz, výpočet sa dá otestovať unit testom |
| Kategórie sa nemažú | mazanie s presunom výdavkov do „Iné" | prvá verzia je jednoduchšia a nikdy nevznikne výdavok bez kategórie |
| Ročný prehľad ako skladaný stĺpcový graf | vedľa seba stĺpce pre každú kategóriu, čiarový graf | jeden stĺpec na mesiac ukáže celkovú sumu aj podiel kategórií; pri 9 a viac kategóriách by stĺpce vedľa seba boli príliš úzke |
| Ročný prehľad za kalendárny rok | sezóna (september – jún) | jednoduchšie prepínanie a filtrovanie podľa `date LIKE 'RRRR-%'`; sezóna je mimo rozsahu |

## Riziká

| Riziko | Dopad | Opatrenie |
|---|---|---|
| Športovec vymaže dáta Expo Go alebo zmení telefón | stratia sa všetky výdavky | upozornenie v README; záloha a export v ďalšej verzii |
| Nová verzia Expo Go nepodporuje verziu Expo SDK v projekte | appka sa v telefóne nespustí | držať projekt na verzii SDK, ktorú podporuje aktuálne Expo Go, a po aktualizácii znova spustiť testy |
| Dnešný dátum sa určí v UTC namiesto miestneho času | medzi polnocou a 1:00 (v lete 2:00) by sa predvyplnil včerajší dátum | `todayString()` skladá dátum z miestneho času (`getFullYear`, `getMonth`, `getDate`), nie z `toISOString()` |
| Percentá v legende nedajú spolu 100 % | športovec si môže myslieť, že je chyba vo výpočte | sumy v legende sa vždy zhodujú s mesačným súčtom (test T4.2-5) |
| Veľa výdavkov v zozname | pomalé posúvanie zoznamu | zoznam cez `FlatList`, ktorý vykresľuje len viditeľné riadky |

## Testovanie

Podrobný zoznam testov je v `BACKLOG.md`: funkčné testy pri každej user story, ostatné v časti Testovanie na konci súboru.

- **Funkčné testy:** ručne v telefóne cez Expo Go, podľa tabuliek pri user stories v `BACKLOG.md`. Každý test overuje akceptačné kritériá danej story.
- **Nefunkčné testy:** overujú obmedzenia zo `SPEC.md` a ciele z initiative (offline, rýchlosť zápisu, zachovanie dát po aktualizácii).
- **Unit testy:** Jest s predvoľbou `jest-expo` pre pomocné funkcie v `src/utils/`. Súbory testov sú v `src/utils/__tests__/` a spúšťajú sa príkazom `npx jest`.
- **Kontrola kódu pred každým push:** príkazy z tabuľky nižšie.
- User story je hotová, keď prešli všetky jej testy. Výsledok sa zapíše do tabuľky „Záznam z testovania" v `BACKLOG.md`.

### Príkazy (záväzné, používa ich aj implementer a verifier)

Všetky sa spúšťajú z koreňa projektu.

| Účel | Príkaz | Poznámka |
|---|---|---|
| Inštalácia závislostí | `npm install` | |
| Unit testy | `npm test` | alias pre `jest` (predvoľba `jest-expo`), bez sledovania zmien |
| Typová kontrola | `npm run typecheck` | alias pre `tsc --noEmit` |
| Lint | `npm run lint` | alias pre `expo lint` |
| Build (zostavenie JS balíka bez telefónu) | `npx expo export --platform android --output-dir /tmp/expo-export` | overí, že sa celá appka dá zostaviť; výstup sa necommituje |

Funkčné testy T… a nefunkčné testy N… sa robia ručne v telefóne cez Expo Go (`npx expo start`), agenti ich nespúšťajú. Pri každom kroku implementácie musia prejsť všetky príkazy z tabuľky, ktoré v tom kroku už existujú.

## Štruktúra projektu

```
vma_zadanie/
├── app/                  obrazovky a navigácia
│   ├── (tabs)/           záložky Výdavky a Prehľad
│   └── expense/          formulár nového a upravovaného výdavku
├── src/
│   ├── db/               pripojenie k databáze, vytvorenie tabuliek, základné kategórie
│   ├── repositories/     funkcie dátovej vrstvy (výdavky, kategórie, prehľad)
│   ├── components/       opakovane použité časti rozhrania (napríklad kruhový graf CategoryPieChart)
│   ├── utils/            práca so sumami (cent na euro), dátumami, percentami a validácia
│   │   └── __tests__/    unit testy pomocných funkcií (Jest)
│   └── types/            typy údajov (Expense, Category)
├── README.md             plán projektu
├── SPEC.md               špecifikácia a rozhodnutia
├── DESIGN.md             tento návrh
└── BACKLOG.md            initiative, epics, user stories, akceptačné kritériá, testy
```

## Poradie implementácie

1. Založiť Expo projekt a vytvoriť databázu s tabuľkami a základnými kategóriami. Nastaviť Jest a skripty z tabuľky Príkazy. (Súbory: koreň projektu, `app/`, `src/db/`, `src/types/`.)
   - Najnovšia verzia Expo SDK, ktorú podporuje aktuálne Expo Go, šablóna s Expo Router a TypeScriptom. Ukážkové obrazovky zo šablóny sa nahradia dvoma záložkami Výdavky a Prehľad (zatiaľ len nadpis).
   - Existujúce MD súbory a priečinok `.claude/` sa nesmú prepísať ani zmazať.
2. Pomocné funkcie v `src/utils/` spolu s unit testami U1 – U6. (Súbory: `src/utils/`.)
3. Dátová vrstva pre kategórie a výdavky vrátane prehľadu (`getMonthTotal`, `getTotalsByCategory`). (Súbory: `src/repositories/`.)
4. Formulár nového výdavku a zoznam výdavkov (epic 1, 2.1 a 3.1). (Súbory: `app/`, `src/components/`.)
5. Úprava a mazanie výdavku (3.2, 3.3). (Súbory: `app/expense/`, `app/(tabs)/index.tsx`, `src/components/`.)
6. Vlastné kategórie (2.2). (Súbory: `app/`, `src/components/`.)
7. Prehľad za mesiac a podľa kategórií (epic 4). (Súbory: `app/(tabs)/`, `src/components/`.)

8. Ročný prehľad so stĺpcovým grafom (4.3): typy `MonthCategoryTotal` a `YearMonthStack`, funkcia `getYearTotals`, pomocné funkcie `buildYearStacks` a `sumByCategory` s unit testami U7 a U8, komponenty `YearBarChart` a `CategoryLegend`, prepínač „Mesiac" / „Rok" na záložke Prehľad. (Súbory: `src/types/`, `src/repositories/`, `src/utils/`, `src/components/`, `app/(tabs)/prehlad.tsx`.)

Každý krok je jeden beh pipeline `/implement DESIGN.md <číslo kroku>`. Beh implementuje len svoj krok, predchádzajúce kroky považuje za hotové a musí skončiť so zelenými príkazmi z tabuľky Príkazy. Po každom kroku sa ručne spustia funkčné testy k hotovým user stories z `BACKLOG.md`.
