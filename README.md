# Language Studio

A personal, zero-dependency suite of tailored language learning companions sharing a unified design system and synchronized light/dark mode (`studio_theme_v1`).

## Included Studios

### 1. Vervoeg — Dutch Verb Studio (`dutch/`)
- **Top-Down Autocomplete Search**: Instant matches across Dutch infinitives, conjugated forms (`kwam`, `gekocht`, `opgebeld`), English meanings, and live auto-conjugation for unlisted regular `-en` verbs.
- **All 8 Dutch Tenses**: `V.V.T.`, `O.V.T.`, `V.T.T.`, `O.T.T.`, `O.T.T.T.`, `V.T.T.T.`, `O.V.T.T.`, `V.V.T.T.`, plus Imperative, Participles, `te` + infinitief, `jij`-inversion hints, and `hebben`/`zijn` switcher.
- **Visual Grammar Guide**: Live `'t ex-fokschaap` checker, `hebben` vs `zijn`, separable vs inseparable prefixes, and `jij`-inversion / `-dt` rules.
- **Vocabulary & Practice**: 1,300+ CEFR A1–C2 Dutch words (`de`/`het` quiz mode), Dutch audio (`nl-NL`), Saved library, and Quick Drill.

### 2. Konjugier — German Verb Studio (`german/`)
- **Umlaut-Tolerant Autocomplete Search**: Search by German infinitive (including `ae/oe/ue/ss` or plain vowels like `koennen`, `heissen`), conjugated forms (`sprach`, `fuhr`, `angerufen`, `wusste`), English meanings, or live auto-conjugation for unlisted regular `-en`/`-eln`/`-ern`/`-ieren` verbs.
- **All 8 German Tenses & Moods**: `Plusquamperfekt`, `Präteritum`, `Perfekt`, `Präsens`, `Futur I`, `Futur II`, `Konjunktiv II` (direct synthetic forms for auxiliaries/modals + `würde` with synthetic hints), and `Konjunktiv II Perfekt`, plus `du`/`ihr`/`Sie` Imperativ, Partizip I & II, `zu` + Infinitiv, and `haben`/`sein` switcher.
- **German-Specific Helpers**: Case governance badges (`+ Dat`, `+ Akk`, `+ Gen`), Verb + Preposition (+ Case) collocations, confusable pairs (`wissen`/`kennen`/`können`, `bekommen`/`werden`, `liegen`/`legen`), and `Satzbau` word-order patterns (V2, V1 question, Perfekt, `weil`-Nebensatz).
- **Visual Grammar Guide**: Live `Partizip II` (`ge-` / `-t` / `-en` / `-ieren`) analyzer, `haben` vs `sein`, Trennbare vs Untrennbare Verben, and a 4-case (`Nominativ`, `Akkusativ`, `Dativ`, `Genitiv`) cheat sheet + Dativ verbs.
- **Vocabulary & Practice**: 450+ CEFR A1–C2 German words with color-coded `der`/`die`/`das` articles + quiz mode, exact plurals, German audio (`de-DE`), Saved library (360+ curated verbs), and Quick Drill with `ä ö ü ß` quick-insert buttons.

## Structure

```text
lang-learning/
├── index.html          # Language Studio hub / switcher
├── shared/             # Shared CSS design system & synchronized theme controller
│   ├── style.css
│   └── theme.js
├── dutch/              # Vervoeg — Dutch Verb Studio
└── german/             # Konjugier — German Verb Studio
```

## How to Open

Double-click `index.html` in your browser, or run a local static server from the project root:

```powershell
npx serve .
```
