# Language Studio

A personal, zero-dependency suite of tailored language learning companions sharing a unified design system, 1-click topbar language switcher (`shared/lang-switcher.js`), and synchronized light/dark mode (`studio_theme_v1`).

## Included Studios

### 1. Vervoeg — Dutch Verb Studio (`dutch/`)
- All 8 Dutch tenses (`V.V.T.`, `O.V.T.`, `V.T.T.`, `O.T.T.`, `O.T.T.T.`, `V.T.T.T.`, `O.V.T.T.`, `V.V.T.T.`), live `'t ex-fokschaap` checker, `hebben`/`zijn` switcher, `jij`-inversion hints, 1,300+ CEFR `de`/`het` vocabulary, `nl-NL` audio, and Quick Drill.

### 2. Konjugier — German Verb Studio (`german/`)
- All 8 German tenses & moods (`Plusquamperfekt`, `Präteritum`, `Perfekt`, `Präsens`, `Futur I`, `Futur II`, `Konjunktiv II`, `Konjunktiv II Perfekt`), 360+ curated verbs with case tags (`+ Dat`/`+ Akk`/`+ Gen`), live `Partizip II` analyzer, 4-case cheat sheet, 455 CEFR `der`/`die`/`das` vocabulary words, `de-DE` audio, and Quick Drill with `ä ö ü ß` keys.

### 3. Conjugue — French Verb Studio (`french/`)
- All 8 essential French tenses & moods (`Plus-que-parfait`, `Imparfait`, `Passé composé`, `Présent`, `Futur simple`, `Futur proche`, `Conditionnel`, `Subjonctif`), auto-elision (`j'`, `m'`, `t'`, `s'`), `-ger`/`-cer`/boot spelling rules, `DR & MRS VANDERTRAMP` `avoir`/`être` guide, CEFR `le`/`la`/`l'` vocabulary, `fr-FR` audio, and Quick Drill with accent keys.

### 4. Conjuga — Spanish Verb Studio (`spanish/`)
- All 8 core Spanish tenses & moods (`Pretérito indefinido`, `Imperfecto`, `Pretérito perfecto`, `Presente`, `Futuro simple`, `Futuro próximo`, `Condicional`, `Subjuntivo`), boot stem-changes (`e→ie`, `o→ue`, `e→i`, `u→ue`), `-car`/`-gar`/`-zar` & `-go`/`-zco` rules, `ser`/`estar` & `por`/`para` guide, optional `vosotros` toggle, CEFR `el`/`la` vocabulary, `es-ES` audio, and Quick Drill with accent keys.

## Structure

```text
lang-learning/
├── index.html          # Language Studio hub
├── shared/             # Shared CSS, synchronized theme, and 1-click language switcher
│   ├── style.css
│   ├── theme.js
│   └── lang-switcher.js
├── dutch/              # Vervoeg — Dutch Verb Studio
├── german/             # Konjugier — German Verb Studio
├── french/             # Conjugue — French Verb Studio
└── spanish/            # Conjuga — Spanish Verb Studio
```

## How to Open

Double-click `index.html` in your browser, or run a local static server from the project root:

```powershell
npx serve .
```
