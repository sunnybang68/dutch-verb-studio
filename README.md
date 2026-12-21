# Language Studio

A personal, zero-dependency suite of tailored language learning companions sharing a unified design system, 1-click topbar language switcher (`shared/lang-switcher.js`), and synchronized light/dark mode (`studio_theme_v1`).

> **Design rule:** Every language studio implements its own **complete canonical tense & mood system** — never forced into a fixed count across languages.

## Included Studios

### 1. Vervoeg — Dutch Verb Studio (`dutch/`) — **8 Tenses**
- All 8 canonical Dutch tenses (`V.V.T.`, `O.V.T.`, `V.T.T.`, `O.T.T.`, `O.T.T.T.`, `V.T.T.T.`, `O.V.T.T.`, `V.V.T.T.`), live `'t ex-fokschaap` checker, `hebben`/`zijn` switcher, `jij`-inversion hints, 1,300+ CEFR `de`/`het` vocabulary, `nl-NL` audio, and Quick Drill.

### 2. Konjugier — German Verb Studio (`german/`) — **12 Tenses & Moods**
- All 12 canonical German tenses & moods: 6 Indikativ (`Plusquamperfekt`, `Präteritum`, `Perfekt`, `Präsens`, `Futur I`, `Futur II`), 4 Konjunktiv I (`Präsens`, `Perfekt`, `Futur I`, `Futur II` for indirect speech), and 2 Konjunktiv II (`Präteritum/würde`, `Perfekt`).
- 364 curated verbs with case tags (`+ Dat`/`+ Akk`/`+ Gen`), live `Partizip II` analyzer, 4-case cheat sheet, 455 CEFR `der`/`die`/`das` vocabulary words, `de-DE` audio, and Quick Drill with `ä ö ü ß` keys.

### 3. Conjugue — French Verb Studio (`french/`) — **15 Tenses & Moods**
- All 15 Bescherelle tenses & moods: 8 Indicatif (`Passé composé`, `Imparfait`, `Plus-que-parfait`, `Passé simple`, `Passé antérieur`, `Présent`, `Futur simple`, `Futur antérieur`) + `Futur proche`, 2 Conditionnel (`Présent`, `Passé`), and all 4 Subjonctif (`Présent`, `Passé`, `Imparfait`, `Plus-que-parfait`).
- 216 curated verbs, auto-elision (`j'`, `m'`, `t'`, `s'`), `-ger`/`-cer`/boot spelling rules, `DR & MRS VANDERTRAMP` `avoir`/`être` guide, 307 CEFR `le`/`la`/`l'` vocabulary words, `fr-FR` audio, and Quick Drill with accent keys.

### 4. Conjuga — Spanish Verb Studio (`spanish/`) — **17 Tenses & Moods**
- All 17 RAE tenses & moods: 10 Indicativo (`Indefinido`, `Imperfecto`, `Pretérito perfecto`, `Pluscuamperfecto`, `Pretérito anterior`, `Presente`, `Futuro simple`, `Futuro perfecto`, `Condicional simple`, `Condicional compuesto`) + `Futuro próximo`, and all 6 Subjuntivo (`Presente`, `Imperfecto -ra/-se`, `Perfecto`, `Pluscuamperfecto`, `Futuro`, `Futuro perfecto`).
- 210 curated verbs, boot stem-changes (`e→ie`, `o→ue`, `e→i`, `u→ue`), `-car`/`-gar`/`-zar` & `-go`/`-zco` rules, `ser`/`estar` & `por`/`para` guide, optional `vosotros` toggle, 300 CEFR `el`/`la` vocabulary words, `es-ES` audio, and Quick Drill with accent keys.

### 5. Coniugā — Latin Verb Studio (`latin/`) — **10 Tenses & Moods × Active / Passive (20 Paradigms)**
- All 10 canonical Classical Latin finite tenses & moods across **both Active and Passive voices**: 6 Indicative (`Praesens`, `Imperfectum`, `Futūrum I`, `Perfectum`, `Plūsquamperfectum`, `Futūrum II`) + all 4 Subjunctive / `Coniūnctīvus` (`Praesens`, `Imperfectum`, `Perfectum`, `Plūsquamperfectum`), plus Imperatives, all 4 Participles, Gerundive, and Infinitives.
- 175 curated DCC Core Latin verbs across irregulars (`sum`, `possum`, `volō`, `nōlō`, `mālō`, `eō`, `ferō`, `fīō`, `dō`), 1st–4th conjugations, deponents, and semi-deponents, with toggleable Classical macrons (`ā ē ī ō ū`), 6-case & 5-declension visual guide, 329 core vocabulary words (`m`/`f`/`n` quiz mode), and macron-optional Quick Drill (text-only, no TTS).

## Structure

```text
lang-learning/
├── index.html          # Language Studio hub
├── shared/             # Shared CSS, synchronized theme, and 1-click language switcher
│   ├── style.css
│   ├── theme.js
│   └── lang-switcher.js
├── dutch/              # Vervoeg — Dutch Verb Studio (8 tenses)
├── german/             # Konjugier — German Verb Studio (12 tenses & moods)
├── french/             # Conjugue — French Verb Studio (15 tenses & moods)
├── spanish/            # Conjuga — Spanish Verb Studio (17 tenses & moods)
└── latin/              # Coniugā — Classical Latin Verb Studio (10 tenses × Act/Pass)
```

## How to Open

Double-click `index.html` in your browser, or run a local static server from the project root:

```powershell
npx serve .
```
