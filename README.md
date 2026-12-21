# Vervoeg — Dutch Verb Studio

A personal, zero-dependency Dutch verb conjugation app with instant top-down search suggestions and all 8 Dutch tenses from past to future.

## Features

- **Top-Down Autocomplete Search Bar**: Live suggestions appear as you type (`/` shortcut to focus, `↑`/`↓` + `Enter` to select). Matches:
  - Dutch infinitives (prefix, separable base, and substring)
  - Conjugated forms (type `kwam`, `gekocht`, `opgebeld` to jump straight to `komen`, `kopen`, `opbellen`)
  - English meanings (type `arrive`, `speak`, `remember`)
  - Any unlisted regular Dutch verb ending in `-en` via live auto-conjugation
- **All 8 Dutch Tenses (Chronological: Past → Present → Future → Conditional)**:
  - **Past**: `V.V.T.` (Past Perfect) & `O.V.T.` (Simple Past)
  - **Present**: `V.T.T.` (Present Perfect) & `O.T.T.` (Simple Present)
  - **Future**: `O.T.T.T.` (Simple Future) & `V.T.T.T.` (Future Perfect)
  - **Conditional**: `O.V.T.T.` (Conditional) & `V.V.T.T.` (Conditional Perfect)
  - Plus **Gebiedende wijs** (Imperative), **Deelwoorden** (Present & Past Participles), **`te` + infinitief**, and example sentences.
- **Learner Helpers**:
  - **Real-Life Word Order Patterns**: Statement (V2), Question (inversion), Casual Future (`gaan`), and Subordinate Clause (`omdat` — verb-to-end & prefix rejoining) for every verb
  - **Common Prepositions & "Don't Mix Up With" Pairs**: Fixed verb+preposition collocations (e.g. `houden van`, `wachten op`, `denken aan`) and clickable links between classic confusable Dutch verbs (`weten`/`kennen`, `liggen`/`leggen`, `verstaan`/`begrijpen`, `lijden`/`leiden`)
  - **Interactive Visual Grammar Guide**: Live `'t ex-fokschaap` letter checker, `hebben` vs `zijn` flowchart, separable vs inseparable prefix breakdown, and `jij`-inversion / `-dt` rules
  - **CEFR & Theme Vocabulary Lists**: 240+ Dutch nouns grouped by CEFR level (`A1`–`B2`) and 10 everyday themes (Fruits & Vegetables, Household, Food & Dining, Office & Work, Travel, Health, Nature, Society & Politics, Media & Tech, Daily Life), complete with `de`/`het` articles, plural forms, Dutch audio, and a *"Hide de/het (quiz me)"* practice toggle
  - `jij`-inversion hints (`werk jij?`, `bel jij op?`, `kleed jij je aan?`)
  - Color-coded stem, ending, auxiliary, separable prefix, and reflexive pronoun highlighting
  - Interactive `hebben` / `zijn` switcher for dual-auxiliary verbs (`lopen`, `rijden`, `reizen`, `vergeten`, etc.)
  - Click any row, pattern, or example to hear Dutch pronunciation (`nl-NL` Web Speech API)
  - **Cards** and **Matrix** layout modes, Dark/Light theme, **Saved & Browse** library, and **Quick Drill** practice mode.

## How to Open

Simply double-click `index.html` in your browser, or run a local static server inside this folder:

```powershell
npx serve .
```
