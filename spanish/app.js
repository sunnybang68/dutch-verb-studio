/**
 * Conjuga — Spanish Verb Studio UI Controller
 */
(function () {
  "use strict";

  const VERBS = window.SPANISH_VERBS || [];
  const C = window.SpanishConjugator;
  const EXTRAS = window.SpanishLearnerExtras;
  const VOCAB = window.SPANISH_VOCAB || [];
  const VOCAB_THEMES = window.SPANISH_VOCAB_THEMES || [];
  const VOCAB_THEME_MAP = new Map(VOCAB_THEMES.map((t) => [t.id, t]));
  const SEARCH_INDEX = C.buildSearchIndex(VERBS);
  const VERB_BY_INF = new Map(VERBS.map((v) => [v.inf.toLowerCase(), v]));

  const STARTER_VERBS = [
    "hablar",
    "ser",
    "estar",
    "ir",
    "tener",
    "hacer",
    "poder",
    "querer",
    "pensar",
    "levantarse"
  ];

  const STORAGE_KEYS = {
    saved: "conjuga_saved_v1",
    recent: "conjuga_recent_v1",
    theme: "studio_theme_v1",
    prefs: "conjuga_prefs_v1"
  };

  const state = {
    activeView: "conjugator",
    currentVerb: VERB_BY_INF.get("hablar") || VERBS[0],
    tenseGroup: "all",
    layout: "cards",
    showVosotros: true,
    highlightParts: true,
    saved: loadJson(STORAGE_KEYS.saved, ["ser", "estar", "tener", "hablar"]),
    recent: loadJson(STORAGE_KEYS.recent, []),
    dropdownOpen: false,
    suggestions: [],
    highlightedIndex: -1,
    libraryFilter: "saved",
    libraryQuery: "",
    vocabLevel: "all",
    vocabTheme: "all",
    vocabArt: "all",
    vocabQuery: "",
    vocabQuizArticles: false,
    vocabPageSize: 120,
    drill: { current: null, streak: 0, correct: 0, total: 0, answered: false }
  };

  const savedPrefs = loadJson(STORAGE_KEYS.prefs, {});
  if (typeof savedPrefs.showVosotros === "boolean") state.showVosotros = savedPrefs.showVosotros;
  if (typeof savedPrefs.highlightParts === "boolean") state.highlightParts = savedPrefs.highlightParts;
  if (savedPrefs.layout === "cards" || savedPrefs.layout === "table") state.layout = savedPrefs.layout;

  const els = {
    brandBtn: document.getElementById("brandBtn"),
    navTabs: document.querySelectorAll(".nav-tab"),
    savedCountBadge: document.getElementById("savedCountBadge"),
    randomVerbBtn: document.getElementById("randomVerbBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    views: {
      conjugator: document.getElementById("view-conjugator"),
      guide: document.getElementById("view-guide"),
      vocab: document.getElementById("view-vocab"),
      library: document.getElementById("view-library"),
      drill: document.getElementById("view-drill")
    },
    searchBoxWrap: document.getElementById("searchBoxWrap"),
    searchField: document.querySelector(".search-field"),
    searchInput: document.getElementById("verbSearchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    searchKbd: document.getElementById("searchKbd"),
    suggestionsDropdown: document.getElementById("suggestionsDropdown"),
    suggestionsHeader: document.getElementById("suggestionsHeader"),
    suggestionsMenu: document.getElementById("suggestionsMenu"),
    suggestionsMeta: document.getElementById("suggestionsMeta"),
    quickChipsBar: document.getElementById("quickChipsBar"),

    verbHeadline: document.getElementById("verbHeadline"),
    verbEnglish: document.getElementById("verbEnglish"),
    verbBadges: document.getElementById("verbBadges"),
    speakVerbBtn: document.getElementById("speakVerbBtn"),
    saveVerbBtn: document.getElementById("saveVerbBtn"),
    saveVerbText: document.getElementById("saveVerbText"),
    copyPartsBtn: document.getElementById("copyPartsBtn"),
    stamtijdenStrip: document.getElementById("stamtijdenStrip"),
    grammarNotes: document.getElementById("grammarNotes"),
    learnerMetaGrid: document.getElementById("learnerMetaGrid"),
    prepositionsCard: document.getElementById("prepositionsCard"),
    confusablesCard: document.getElementById("confusablesCard"),

    tlPills: document.querySelectorAll(".tl-pill"),
    toggleVosotros: document.getElementById("toggleVosotros"),
    toggleHighlight: document.getElementById("toggleHighlight"),
    layoutBtns: document.querySelectorAll("[data-layout]"),
    highlightLegend: document.getElementById("highlightLegend"),
    tensesContainer: document.getElementById("tensesContainer"),
    wordOrderGrid: document.getElementById("wordOrderGrid"),
    extraFormsCard: document.getElementById("extraFormsCard"),
    extraExamplesCard: document.getElementById("extraExamplesCard"),

    esInput: document.getElementById("esInput"),
    esUseCurrentBtn: document.getElementById("esUseCurrentBtn"),
    esSamples: document.getElementById("esSamples"),
    esResult: document.getElementById("esResult"),

    vocabSubtitle: document.getElementById("vocabSubtitle"),
    vocabSearchInput: document.getElementById("vocabSearchInput"),
    vocabQuizArticles: document.getElementById("vocabQuizArticles"),
    vocabLevelFilters: document.getElementById("vocabLevelFilters"),
    vocabArtFilters: document.getElementById("vocabArtFilters"),
    vocabThemeFilters: document.getElementById("vocabThemeFilters"),
    vocabGrid: document.getElementById("vocabGrid"),
    vocabLoadMore: document.getElementById("vocabLoadMore"),
    vocabLoadMoreBtn: document.getElementById("vocabLoadMoreBtn"),

    librarySubtitle: document.getElementById("librarySubtitle"),
    libraryFilterInput: document.getElementById("libraryFilterInput"),
    libraryFilters: document.getElementById("libraryFilters"),
    libraryGrid: document.getElementById("libraryGrid"),

    drillStreak: document.getElementById("drillStreak"),
    drillScore: document.getElementById("drillScore"),
    drillPoolSelect: document.getElementById("drillPoolSelect"),
    drillTenseSelect: document.getElementById("drillTenseSelect"),
    drillTenseBadge: document.getElementById("drillTenseBadge"),
    drillTenseEn: document.getElementById("drillTenseEn"),
    drillInfinitive: document.getElementById("drillInfinitive"),
    drillMeaning: document.getElementById("drillMeaning"),
    drillPronoun: document.getElementById("drillPronoun"),
    drillForm: document.getElementById("drillForm"),
    drillAnswerInput: document.getElementById("drillAnswerInput"),
    drillAccentBar: document.getElementById("drillAccentBar"),
    drillFeedback: document.getElementById("drillFeedback"),
    drillHintBtn: document.getElementById("drillHintBtn"),
    drillInspectBtn: document.getElementById("drillInspectBtn"),
    drillNextBtn: document.getElementById("drillNextBtn"),

    toast: document.getElementById("toast")
  };

  function loadJson(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }
  function saveJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const cleanQ = query.trim().toLowerCase().replace(/^to\s+/, "");
    if (!cleanQ) return escapeHtml(text);
    const idx = text.toLowerCase().indexOf(cleanQ);
    if (idx < 0) return escapeHtml(text);
    return escapeHtml(text.slice(0, idx)) + "<mark>" + escapeHtml(text.slice(idx, idx + cleanQ.length)) + "</mark>" + escapeHtml(text.slice(idx + cleanQ.length));
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2200);
  }

  function speakSpanish(text, rowEl) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech synthesis is not available in this browser.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "es-ES";
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("es"));
      if (esVoice) utter.voice = esVoice;
      if (rowEl) {
        rowEl.classList.add("is-speaking");
        utter.onend = () => rowEl.classList.remove("is-speaking");
        utter.onerror = () => rowEl.classList.remove("is-speaking");
      }
      window.speechSynthesis.speak(utter);
    } catch (_) {
      showToast("Could not play audio.");
    }
  }

  function initTheme() {
    if (window.StudioTheme) { window.StudioTheme.init(); return; }
    const stored = loadJson(STORAGE_KEYS.theme, null);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute("data-theme", stored || (prefersDark ? "dark" : "light"));
  }
  function toggleTheme() {
    if (window.StudioTheme) { window.StudioTheme.toggle(); return; }
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    saveJson(STORAGE_KEYS.theme, next);
  }

  function switchView(viewName) {
    state.activeView = viewName;
    els.navTabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.view === viewName));
    Object.keys(els.views).forEach((key) => {
      const isMatch = key === viewName;
      els.views[key].hidden = !isMatch;
      els.views[key].classList.toggle("is-active", isMatch);
    });
    if (viewName === "library") renderLibrary();
    else if (viewName === "vocab") { renderVocabThemes(); renderVocab(); }
    else if (viewName === "guide") {
      if (!els.esInput.value.trim() && state.currentVerb) els.esInput.value = state.currentVerb.inf;
      renderSpanishAnalyzer(els.esInput.value || "buscar");
    } else if (viewName === "drill" && !state.drill.current) {
      nextDrillQuestion();
    }
  }

  function buildSuggestions(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      const picked = [];
      const seen = new Set();
      state.recent.forEach((inf) => {
        const v = VERB_BY_INF.get(inf.toLowerCase());
        if (v && !seen.has(v.inf)) { seen.add(v.inf); picked.push({ verb: v, conj: C.conjugate(v), matchType: "recent", matchHint: "recent" }); }
      });
      STARTER_VERBS.forEach((inf) => {
        const v = VERB_BY_INF.get(inf.toLowerCase());
        if (v && !seen.has(v.inf) && picked.length < 8) { seen.add(v.inf); picked.push({ verb: v, conj: C.conjugate(v), matchType: "starter", matchHint: null }); }
      });
      return { header: state.recent.length ? "Recent & Popular Spanish Verbs" : "Popular Spanish Verbs to Try", meta: VERBS.length + " verbs indexed", items: picked };
    }
    const matches = C.searchVerbs(SEARCH_INDEX, trimmed, 10);
    const items = matches.slice();
    const exactExists = items.some((m) => C.stripSpanishAccents(m.verb.inf) === C.stripSpanishAccents(trimmed));
    if (!exactExists) {
      const customVerb = C.createCustomRegularVerb(trimmed);
      if (customVerb) items.push({ verb: customVerb, conj: C.conjugate(customVerb), matchType: "custom", matchHint: "auto-conjugate" });
    }
    return {
      header: matches.length ? 'Suggestions for "' + trimmed + '"' : items.length ? "Not in curated dictionary — auto-conjugate available" : 'No matching verbs for "' + trimmed + '"',
      meta: matches.length + (matches.length === 1 ? " match" : " matches"),
      items: items
    };
  }

  function openDropdown() {
    const query = els.searchInput.value;
    const data = buildSuggestions(query);
    state.suggestions = data.items;
    state.highlightedIndex = data.items.length > 0 ? 0 : -1;
    state.dropdownOpen = true;
    els.searchBoxWrap.classList.add("is-open");
    els.searchField.setAttribute("aria-expanded", "true");
    els.suggestionsDropdown.hidden = false;
    els.suggestionsHeader.textContent = data.header;
    els.suggestionsMeta.textContent = data.meta;
    renderSuggestionsList(query);
  }
  function closeDropdown() {
    state.dropdownOpen = false;
    state.highlightedIndex = -1;
    els.searchBoxWrap.classList.remove("is-open");
    els.searchField.setAttribute("aria-expanded", "false");
    els.suggestionsDropdown.hidden = true;
  }

  function renderSuggestionsList(query) {
    if (!state.suggestions.length) {
      els.suggestionsMenu.innerHTML = '<li class="suggestions-empty">No matching verb found. Try a Spanish infinitive ending in <strong>-ar</strong>, <strong>-er</strong>, or <strong>-ir</strong>, a form like <strong>tuve</strong> or <strong>hice</strong>, or an English meaning.</li>';
      return;
    }
    els.suggestionsMenu.innerHTML = state.suggestions.map((item, idx) => {
      const v = item.verb;
      const isActive = idx === state.highlightedIndex;
      const isCustom = item.matchType === "custom";
      const wordHtml = isCustom ? 'Auto-conjugate "' + escapeHtml(v.inf) + '"' : highlightMatch(v.inf, item.matchType === "en" ? "" : query);
      const enHtml = item.matchType === "en" ? highlightMatch(v.en, query) : escapeHtml(v.en);
      const pills = [];
      if (isCustom) pills.push('<span class="pill pill-custom">Regular estimate</span>');
      else {
        if (v.refl) pills.push('<span class="pill pill-refl">-se</span>');
        if (v.stemChange) pills.push('<span class="pill pill-boot">' + escapeHtml(v.stemChange) + "</span>");
        pills.push('<span class="pill pill-ending">-' + item.conj.ending + "</span>");
        pills.push('<span class="pill pill-level">' + escapeHtml(v.level) + "</span>");
      }
      const hintBadge = item.matchHint && item.matchType !== "recent" && !isCustom
        ? '<span class="suggestion-match-hint">' + escapeHtml(item.matchHint) + "</span>"
        : item.matchType === "recent" ? '<span class="pill pill-level">recent</span>' : "";
      return (
        '<li class="suggestion-item' + (isActive ? " is-highlighted" : "") + (isCustom ? " is-custom-option" : "") +
        '" role="option" aria-selected="' + (isActive ? "true" : "false") + '" data-idx="' + idx + '">' +
        '<div class="suggestion-left"><div class="suggestion-word-row"><span class="suggestion-word">' + wordHtml + "</span>" + hintBadge +
        '</div><div class="suggestion-en">' + enHtml + '</div></div><div class="suggestion-right">' + pills.join("") + "</div></li>"
      );
    }).join("");
  }

  function updateDropdownHighlight(newIdx) {
    if (!state.suggestions.length) return;
    state.highlightedIndex = ((newIdx % state.suggestions.length) + state.suggestions.length) % state.suggestions.length;
    els.suggestionsMenu.querySelectorAll(".suggestion-item").forEach((row, i) => {
      const active = i === state.highlightedIndex;
      row.classList.toggle("is-highlighted", active);
      row.setAttribute("aria-selected", active ? "true" : "false");
      if (active) row.scrollIntoView({ block: "nearest" });
    });
  }

  function selectSuggestion(idx) {
    const item = state.suggestions[idx];
    if (!item) return;
    selectVerb(item.verb, { updateInput: true });
    closeDropdown();
    els.searchInput.blur();
  }

  function selectVerb(verb, opts) {
    const options = opts || {};
    state.currentVerb = verb;
    if (!verb.isCustom) {
      state.recent = [verb.inf].concat(state.recent.filter((x) => x !== verb.inf)).slice(0, 8);
      saveJson(STORAGE_KEYS.recent, state.recent);
    }
    if (options.updateInput) {
      els.searchInput.value = verb.inf;
      syncSearchClearBtn();
    }
    if (state.activeView !== "conjugator") switchView("conjugator");
    renderQuickChips();
    renderConjugationView();
  }

  function renderQuickChips() {
    const list = [];
    const seen = new Set();
    state.recent.slice(0, 5).forEach((inf) => { if (VERB_BY_INF.has(inf.toLowerCase()) && !seen.has(inf)) { seen.add(inf); list.push(inf); } });
    STARTER_VERBS.forEach((inf) => { if (list.length < 9 && !seen.has(inf) && VERB_BY_INF.has(inf.toLowerCase())) { seen.add(inf); list.push(inf); } });
    els.quickChipsBar.innerHTML = '<span class="quick-chips-label">' + (state.recent.length ? "Recent & Try:" : "Try a verb:") + "</span>" +
      list.map((inf) => '<button type="button" class="quick-chip' + (state.currentVerb && state.currentVerb.inf === inf ? " is-current" : "") + '" data-quick-verb="' + escapeHtml(inf) + '">' + escapeHtml(inf) + "</button>").join("");
  }

  function renderSegmentsHtml(segments) {
    let html = "";
    for (let i = 0; i < segments.length; i++) {
      if (i > 0 && !segments[i - 1].glue) html += " ";
      html += '<span class="' + (segments[i].role ? "seg-" + segments[i].role : "") + '">' + escapeHtml(segments[i].text) + "</span>";
    }
    return html;
  }

  function visibleRows(rows) {
    return state.showVosotros ? rows : rows.filter((r) => !r.pronoun.isVos);
  }

  function renderConjugationView() {
    const verb = state.currentVerb;
    const data = C.conjugate(verb);

    els.verbHeadline.textContent = verb.inf;
    els.verbEnglish.textContent = verb.en;

    const badges = [];
    badges.push('<span class="pill pill-ending">-' + data.ending + " Verb</span>");
    badges.push('<span class="pill pill-' + (verb.type === "regular" ? "weak" : verb.type === "stem" ? "strong" : "irregular") + '">' + (verb.type === "regular" ? "Regular" : verb.type === "stem" ? "Stem-Changing" : "Irregular") + "</span>");
    if (verb.level) badges.push('<span class="pill pill-level">CEFR ' + escapeHtml(verb.level) + "</span>");
    if (verb.stemChange) badges.push('<span class="pill pill-boot">Boot: ' + escapeHtml(verb.stemChange) + "</span>");
    if (verb.refl) badges.push('<span class="pill pill-refl">Reflexive (-se)</span>');
    if (verb.impersonal) badges.push('<span class="pill pill-level">Impersonal</span>');
    if (verb.isCustom) badges.push('<span class="pill pill-custom">Auto-conjugated</span>');
    els.verbBadges.innerHTML = badges.join("");

    const isSaved = state.saved.includes(verb.inf);
    els.saveVerbBtn.classList.toggle("is-saved", isSaved);
    els.saveVerbBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
    els.saveVerbText.textContent = isSaved ? "Saved" : "Save";
    els.saveVerbBtn.disabled = Boolean(verb.isCustom);

    const pp = data.principalParts;
    els.stamtijdenStrip.innerHTML =
      '<div class="stam-cell"><span class="stam-label">Infinitivo</span><span class="stam-value">' + escapeHtml(pp.infinitivo) + '</span><span class="stam-sub">-' + data.ending + " group</span></div>" +
      '<div class="stam-cell"><span class="stam-label">Presente (yo)</span><span class="stam-value">' + escapeHtml(pp.presenteYo) + '</span><span class="stam-sub">drives Subjuntivo</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Indefinido (él/ella)</span><span class="stam-value">' + escapeHtml(pp.preteritoEl) + '</span><span class="stam-sub">preterite 3rd sg</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Gerundio</span><span class="stam-value">' + escapeHtml(pp.gerundio) + '</span><span class="stam-sub">estar + -ando/-iendo</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Participio</span><span class="stam-value">' + escapeHtml(pp.participio) + '</span><span class="stam-sub">haber + participio</span></div>';

    if (data.notes.length) {
      els.grammarNotes.hidden = false;
      els.grammarNotes.innerHTML =
        data.notes.map((n) => '<div class="grammar-note-row"><span class="grammar-note-icon" aria-hidden="true">✦</span><span>' + escapeHtml(n) + "</span></div>").join("") +
        '<button type="button" class="grammar-guide-link" id="openGuideForVerbBtn">Analyze this verb in the Visual Grammar Guide →</button>';
    } else {
      els.grammarNotes.hidden = true;
    }

    renderLearnerMeta(verb, data);
    els.highlightLegend.hidden = !state.highlightParts;

    const filteredTenses = state.tenseGroup === "all" ? data.tenses : data.tenses.filter((t) => t.group === state.tenseGroup);
    els.tensesContainer.classList.toggle("hl-on", state.highlightParts);
    if (state.layout === "table") renderMatrixView(filteredTenses);
    else renderCardsView(filteredTenses);

    renderWordOrderPatterns(verb, data);
    renderExtras(data);
  }

  function renderCardsView(tenses) {
    const phases = [
      { id: "past", title: "Past · Pasado (Indicativo)" },
      { id: "present", title: "Present · Presente" },
      { id: "future", title: "Future · Futuro" },
      { id: "conditional", title: "Condicional · Conditional" },
      { id: "subjunctive", title: "Subjuntivo · All 6 Subjunctive Tenses" }
    ];
    const speakerSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8v4h3.5L11 16V4L6.5 8H3Z"/><path d="M14 7.5a3.5 3.5 0 0 1 0 5"/></svg>';
    let html = "";
    phases.forEach((phase) => {
      const groupTenses = tenses.filter((t) => t.group === phase.id);
      if (!groupTenses.length) return;
      html += '<section class="tense-phase-section phase-' + phase.id + '">';
      if (state.tenseGroup === "all") {
        html += '<div class="phase-header"><span class="phase-marker"></span><h2 class="phase-title">' + phase.title + '</h2><span class="phase-line"></span></div>';
      }
      html += '<div class="tense-grid">';
      groupTenses.forEach((tense) => {
        html +=
          '<article class="tense-card group-' + tense.group + (tense.isNow ? " is-now" : "") + '">' +
          '<div class="tense-card-head"><div class="tense-head-top"><div class="tense-code-wrap"><span class="tense-code">' +
          escapeHtml(tense.code) + "</span>" + (tense.isNow ? '<span class="now-pill">Now</span>' : "") +
          (tense.isLiterary ? '<span class="literary-pill">' + escapeHtml(tense.literaryLabel || "Literary") + "</span>" : "") +
          '</div><span class="tense-english">' + escapeHtml(tense.englishName) + '</span></div>' +
          '<div class="tense-dutch-name">' + escapeHtml(tense.spanishName) + '</div>' +
          '<div class="tense-formula">' + escapeHtml(tense.formula) + '</div></div><div class="conj-rows">';
        visibleRows(tense.rows).forEach((row) => {
          const spokenPron = row.pronoun.label.split(" / ")[0];
          const spoken = (tense.isSubj ? "que " : "") + spokenPron + " " + row.text.split(" / ")[0];
          const dispPron = tense.isSubj ? "que " + row.pronoun.label : row.pronoun.label;
          html +=
            '<div class="conj-row" data-speak="' + escapeHtml(spoken) + '" title="Click to hear Spanish pronunciation">' +
            '<span class="conj-pronoun">' + escapeHtml(dispPron) + '</span>' +
            '<div class="conj-form-col"><span class="conj-form">' + renderSegmentsHtml(row.segments) + "</span></div>" +
            '<span class="row-speak-hint">' + speakerSvg + "</span></div>";
        });
        html += "</div></article>";
      });
      html += "</div></section>";
    });
    els.tensesContainer.innerHTML = html;
  }

  function renderMatrixView(tenses) {
    const pronouns = state.showVosotros ? C.PRONOUNS : C.PRONOUNS.filter((p) => !p.isVos);
    let html = '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Pronoun</th>';
    tenses.forEach((t) => { html += '<th><span class="matrix-th-code">' + escapeHtml(t.code) + '</span><span class="matrix-th-en">' + escapeHtml(t.englishName) + "</span></th>"; });
    html += "</tr></thead><tbody>";
    pronouns.forEach((p) => {
      const idx = C.PRONOUNS.indexOf(p);
      html += '<tr><td class="matrix-pronoun-cell">' + escapeHtml(p.label) + "</td>";
      tenses.forEach((t) => {
        const row = t.rows[idx];
        const spoken = p.label.split(" / ")[0] + " " + row.text.split(" / ")[0];
        html += '<td class="matrix-cell" data-speak="' + escapeHtml(spoken) + '" title="Click to hear">' + renderSegmentsHtml(row.segments) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table></div>";
    els.tensesContainer.innerHTML = html;
  }

  function renderLearnerMeta(verb, data) {
    const preps = EXTRAS.getPrepositions(verb);
    const confusables = EXTRAS.getConfusables(verb);
    if (!preps.length && !confusables.length) { els.learnerMetaGrid.hidden = true; return; }
    els.learnerMetaGrid.hidden = false;
    els.learnerMetaGrid.classList.toggle("is-single", !preps.length || !confusables.length);

    if (preps.length) {
      els.prepositionsCard.hidden = false;
      els.prepositionsCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Common Prepositions</h3><span class="extra-card-sub">Click to listen</span></div><div class="prep-list">' +
        preps.map((p) =>
          '<div class="prep-row" data-speak="' + escapeHtml(p.ex) + '" title="Click to hear Spanish example"><div class="prep-top"><span class="prep-combo">' +
          escapeHtml(verb.inf) + ' <span class="prep-badge">' + escapeHtml(p.prep) + '</span></span><span class="prep-en">— ' + escapeHtml(p.en) +
          '</span></div><span class="prep-ex">«' + escapeHtml(p.ex) + "»</span></div>"
        ).join("") + "</div>";
    } else els.prepositionsCard.hidden = true;

    if (confusables.length) {
      els.confusablesCard.hidden = false;
      els.confusablesCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Don’t Mix Up With</h3><span class="extra-card-sub">Click a verb to compare</span></div><div class="confuse-list">' +
        confusables.map((c) =>
          '<div class="confuse-item"><div class="confuse-links"><span class="confuse-label">Often confused with:</span>' +
          c.others.map((o) => '<button type="button" class="confuse-jump-btn" data-jump-verb="' + escapeHtml(o) + '">' + escapeHtml(o) + " →</button>").join("") +
          '</div><p class="confuse-tip">' + escapeHtml(c.tip) + "</p></div>"
        ).join("") + "</div>";
    } else els.confusablesCard.hidden = true;
  }

  function renderWordOrderPatterns(verb, data) {
    const patterns = EXTRAS.buildWordOrderPatterns(verb, data);
    const speakerSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="15" height="15" aria-hidden="true"><path d="M3 8v4h3.5L11 16V4L6.5 8H3Z"/><path d="M14 7.5a3.5 3.5 0 0 1 0 5"/></svg>';
    els.wordOrderGrid.innerHTML = patterns.map((pat) => {
      let sHtml = "";
      for (let i = 0; i < pat.parts.length; i++) {
        const part = pat.parts[i];
        if (i > 0 && !pat.parts[i - 1].glue && !part.glue) sHtml += " ";
        sHtml += part.r ? '<span class="wo-part-' + part.r + '">' + escapeHtml(part.t) + "</span>" : escapeHtml(part.t);
      }
      return '<article class="wo-card" data-speak="' + escapeHtml(pat.text) + '" title="Click to hear in Spanish"><div class="wo-top"><span class="wo-kind">' +
        escapeHtml(pat.kind) + '</span><span class="row-speak-hint" style="opacity:0.65">' + speakerSvg + '</span></div><div class="wo-sentence">' +
        sHtml + '</div><div class="wo-rule">' + escapeHtml(pat.rule) + "</div></article>";
    }).join("");
  }

  function renderSpanishAnalyzer(rawInput) {
    const res = EXTRAS.analyzeSpanishVerb(rawInput, VERB_BY_INF);
    if (!res) {
      els.esResult.innerHTML = '<div class="kof-verdict">Type any Spanish infinitive above (e.g. <strong>buscar</strong>, <strong>pensar</strong>, <strong>dormir</strong>, <strong>tener</strong>) to inspect its rules step by step.</div>';
      return;
    }
    if (res.error) {
      els.esResult.innerHTML = '<div class="kof-verdict">' + escapeHtml(res.error) + "</div>";
      return;
    }
    els.esResult.innerHTML =
      '<div class="kof-steps-row">' +
      '<div class="kof-step-box"><span class="kof-step-label">1. Presente (yo)</span><span class="kof-step-val">' + escapeHtml(res.presYo) + "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">2. Indefinido (yo)</span><span class="kof-step-val">' + escapeHtml(res.pretYo) + "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">3. Subjuntivo &amp; Participio</span><span class="kof-step-val">' + escapeHtml(res.subjYo + " · " + res.pp) + "</span></div>" +
      "</div>" +
      '<div class="kof-verdict' + (res.verb.type !== "regular" ? " is-strong" : " is-hit") + '">' +
      "<strong>" + escapeHtml(res.verb.inf) + "</strong> (" + escapeHtml(res.ending) + "): " + escapeHtml(res.ruleSummary) +
      '. <button type="button" class="grammar-guide-link" data-jump-verb="' + escapeHtml(res.verb.inf) + '" style="margin-left:6px">Open full table →</button></div>';
  }

  function renderExtras(data) {
    const pp = data.principalParts;
    const imp = data.imperative;
    const row = (label, val) => {
      const clean = val ? val.replace(/[¡!]/g, "") : "";
      return '<div class="extra-row"' + (clean ? ' data-speak="' + escapeHtml(clean) + '" title="Click to listen"' : "") + '><span class="extra-label">' + escapeHtml(label) + '</span><span class="extra-value">' + escapeHtml(val) + "</span></div>";
    };
    els.extraFormsCard.innerHTML =
      '<h3 class="extra-card-title">Imperativo &amp; Non-Finite Forms <span class="extra-card-sub">Commands, gerundio &amp; participio</span></h3><div class="extra-list">' +
      row("Imperativo afirmativo (tú)", imp.tuAf) +
      row("Imperativo negativo (tú)", imp.tuNeg) +
      row("Imperativo (usted — formal)", imp.udAf) +
      (state.showVosotros ? row("Imperativo (vosotros — Spain)", imp.vosAf) : "") +
      row("Gerundio (-ando / -iendo)", pp.gerundio) +
      row("Participio (-ado / -ido)", pp.participio) + "</div>";

    const ex = data.examples;
    const exRows = [{ tag: "Presente", text: ex.pres }, { tag: "Indefinido", text: ex.pret }, { tag: "Perfecto", text: ex.perf }, { tag: "Futuro", text: ex.fut }].filter((r) => r.text);
    els.extraExamplesCard.innerHTML =
      '<h3 class="extra-card-title">Examples in Context <span class="extra-card-sub">Click any sentence to listen</span></h3><div class="extra-list">' +
      exRows.map((r) => '<div class="example-item" data-speak="' + escapeHtml(r.text) + '" title="Click to listen in Spanish"><span class="example-tag">' + escapeHtml(r.tag) + '</span><span class="example-text">' + escapeHtml(r.text) + "</span></div>").join("") +
      '</div><div class="future-usage-note"><div class="future-note-title">Good to know about Spain vs. Latin America</div><ol class="future-note-list">' +
      '<li><strong>Spain</strong> uses <code>vosotros</code> for informal plural "you" and <strong>Pretérito perfecto</strong> (<em>Hoy he hablado</em>) for events today.</li>' +
      '<li><strong>Latin America</strong> uses <code>ustedes</code> for all plural "you" (you can toggle <em>Show vosotros</em> off above!) and prefers <strong>Indefinido</strong> (<em>Hoy hablé</em>) even for today.</li></ol></div>';
  }

  function renderVocabThemes() {
    const chips = ['<button type="button" class="filter-chip' + (state.vocabTheme === "all" ? " is-active" : "") + '" data-vocab-theme="all">All Themes (' + VOCAB.length + ")</button>"];
    VOCAB_THEMES.forEach((t) => {
      const count = VOCAB.filter((w) => w.theme === t.id).length;
      chips.push('<button type="button" class="filter-chip' + (state.vocabTheme === t.id ? " is-active" : "") + '" data-vocab-theme="' + escapeHtml(t.id) + '">' + escapeHtml(t.label) + " (" + count + ")</button>");
    });
    els.vocabThemeFilters.innerHTML = chips.join("");
  }

  function renderVocab() {
    const q = state.vocabQuery.trim().toLowerCase();
    const qStrip = C.stripSpanishAccents(q);
    const list = VOCAB.filter((item) => {
      if (state.vocabLevel !== "all" && item.level !== state.vocabLevel) return false;
      if (state.vocabTheme !== "all" && item.theme !== state.vocabTheme) return false;
      if (state.vocabArt !== "all") {
        const kind = item.art === "las" ? "la" : item.art === "los" ? "el" : item.art || item.pos;
        if (kind !== state.vocabArt) return false;
      }
      if (q) {
        const hay = ((item.art || "") + " " + item.word + " " + (item.plural || "") + " " + (item.fem || "") + " " + item.en).toLowerCase();
        if (!hay.includes(q) && !C.stripSpanishAccents(hay).includes(qStrip)) return false;
      }
      return true;
    });

    const elCount = list.filter((x) => x.art === "el" || x.art === "los").length;
    const laCount = list.filter((x) => x.art === "la" || x.art === "las").length;
    const otherCount = list.filter((x) => !x.art).length;
    els.vocabSubtitle.textContent = "Showing " + list.length + " of " + VOCAB.length + " words (" + elCount + " el · " + laCount + " la · " + otherCount + " adj/adv).";
    els.vocabGrid.classList.toggle("is-quiz-mode", state.vocabQuizArticles);

    if (!list.length) {
      els.vocabGrid.innerHTML = '<div class="empty-state">No vocabulary words match this filter. Try switching to <strong>All Levels</strong> or <strong>All Themes</strong>.</div>';
      els.vocabLoadMore.hidden = true;
      return;
    }

    const visible = list.slice(0, state.vocabPageSize);
    const remaining = list.length - visible.length;
    els.vocabGrid.innerHTML = visible.map((item) => {
      const themeObj = VOCAB_THEME_MAP.get(item.theme);
      const isNoun = Boolean(item.art);
      const badgeCls = isNoun ? (item.art === "la" || item.art === "las" ? "la" : "el") : item.pos || "adj";
      const badgeText = isNoun ? item.art : item.pos || "adj";
      const speakText = isNoun ? item.art + " " + item.word + (item.plural ? ". " + item.plural : "") : item.word;

      let bottomLabel = "Plural";
      let bottomHtml = "";
      if (isNoun) {
        bottomHtml = item.plural
          ? '<span class="vocab-plural-val">' + escapeHtml(item.plural) + "</span>"
          : '<span class="vocab-plural-val is-uncountable">' + escapeHtml(item.pluralNote || "singular only") + "</span>";
      } else if (item.pos === "adj") {
        bottomLabel = "Feminine";
        bottomHtml = '<span class="vocab-plural-val">' + escapeHtml((item.fem || item.word) + (item.note ? " · " + item.note : "")) + "</span>";
      } else {
        bottomLabel = "Usage";
        bottomHtml = '<span class="vocab-plural-val is-uncountable">' + escapeHtml(item.note || "adverb / connector") + "</span>";
      }

      return (
        '<article class="vocab-card" data-has-article="' + (isNoun ? "true" : "false") + '" data-vocab-speak="' + escapeHtml(speakText) + '" title="Click to hear Spanish pronunciation">' +
        '<div class="vocab-card-top"><div class="vocab-word-line"><span class="vocab-art-badge is-' + badgeCls + '"><span class="art-text">' + escapeHtml(badgeText) + '</span></span><span class="vocab-word">' +
        escapeHtml(item.word) + '</span></div><span class="pill pill-level">' + escapeHtml(item.level) + '</span></div><div class="vocab-en">' + escapeHtml(item.en) +
        '</div><div class="vocab-plural-row"><span class="vocab-plural-label">' + bottomLabel + "</span>" + bottomHtml +
        '</div><div class="vocab-card-meta"><span>' + escapeHtml(themeObj ? themeObj.label + " · " + themeObj.es : item.theme) + "</span></div></article>"
      );
    }).join("");

    els.vocabLoadMore.hidden = remaining <= 0;
    if (remaining > 0) els.vocabLoadMoreBtn.textContent = "Show more words (" + remaining + " remaining)";
  }

  function updateSavedBadge() { els.savedCountBadge.textContent = String(state.saved.length); }

  function toggleSaveCurrentVerb() {
    const verb = state.currentVerb;
    if (!verb || verb.isCustom) return;
    const idx = state.saved.indexOf(verb.inf);
    if (idx >= 0) { state.saved.splice(idx, 1); showToast('Removed "' + verb.inf + '" from Saved'); }
    else { state.saved.unshift(verb.inf); showToast('Saved "' + verb.inf + '"'); }
    saveJson(STORAGE_KEYS.saved, state.saved);
    updateSavedBadge();
    renderConjugationView();
  }

  function renderLibrary() {
    const f = state.libraryFilter;
    const q = state.libraryQuery.trim().toLowerCase();
    const qStrip = C.stripSpanishAccents(q);
    let list = VERBS.filter((v) => {
      const base = v.refl && v.inf.endsWith("se") ? v.inf.slice(0, -2) : v.inf;
      if (f === "saved") return state.saved.includes(v.inf);
      if (f === "all") return true;
      if (["A1", "A2", "B1", "B2", "C1", "C2"].includes(f)) return v.level === f;
      if (f === "ar") return base.endsWith("ar");
      if (f === "er") return base.endsWith("er");
      if (f === "ir") return base.endsWith("ir") || base.endsWith("ír");
      if (f === "stem") return Boolean(v.stemChange);
      if (f === "irregular") return v.type === "irregular";
      if (f === "refl") return Boolean(v.refl);
      return true;
    });
    if (q) list = list.filter((v) => v.inf.toLowerCase().includes(q) || C.stripSpanishAccents(v.inf).includes(qStrip) || v.en.toLowerCase().includes(q));
    els.librarySubtitle.textContent = "Showing " + list.length + " of " + VERBS.length + " curated Spanish verbs.";
    if (!list.length) {
      els.libraryGrid.innerHTML = '<div class="empty-state">' + (f === "saved" && !q ? "You have no saved verbs yet. Star any verb in the Conjugator!" : "No verbs match this filter.") + "</div>";
      return;
    }
    els.libraryGrid.innerHTML = list.map((v) => {
      const pp = C.conjugate(v).principalParts;
      return '<button type="button" class="lib-card" data-lib-verb="' + escapeHtml(v.inf) + '"><div class="lib-card-top"><span class="lib-verb">' + escapeHtml(v.inf) +
        '</span><span class="pill pill-level">' + escapeHtml(v.level) + '</span></div><span class="lib-en">' + escapeHtml(v.en) +
        '</span><span class="lib-parts">' + escapeHtml(pp.presenteYo + " · " + pp.preteritoEl + " · " + pp.participio) + "</span></button>";
    }).join("");
  }

  function getDrillPool() {
    const mode = els.drillPoolSelect.value;
    let pool = VERBS.filter((v) => !v.impersonal && v.inf !== "haber");
    if (mode === "a1a2") pool = pool.filter((v) => v.level === "A1" || v.level === "A2");
    else if (mode === "irregular") pool = pool.filter((v) => v.type === "irregular");
    else if (mode === "stem") pool = pool.filter((v) => Boolean(v.stemChange));
    else if (mode === "refl") pool = pool.filter((v) => Boolean(v.refl));
    else if (mode === "saved") {
      const sp = pool.filter((v) => state.saved.includes(v.inf));
      if (sp.length) pool = sp;
    }
    return pool;
  }

  function getDrillTenseIds() {
    const t = els.drillTenseSelect.value;
    if (t === "core") return ["pres", "pret", "imp", "subj"];
    if (t === "everyday") return ["pret", "imp", "perf", "plusc", "pres", "fp", "fut", "futperf", "cond", "condcomp", "subj", "subjimp", "subjperf", "subjplusc"];
    if (t === "all17") return ["pret", "imp", "perf", "plusc", "pretant", "pres", "fp", "fut", "futperf", "cond", "condcomp", "subj", "subjimp", "subjperf", "subjplusc", "subjfut", "subjfutperf"];
    return [t];
  }

  function nextDrillQuestion() {
    const pool = getDrillPool();
    const tenseIds = getDrillTenseIds();
    const verb = pool[Math.floor(Math.random() * pool.length)];
    const tenseId = tenseIds[Math.floor(Math.random() * tenseIds.length)];
    const conj = C.conjugate(verb);
    const tense = conj.tenses.find((t) => t.id === tenseId);
    const rows = visibleRows(tense.rows);
    const row = rows[Math.floor(Math.random() * rows.length)];

    // Accept both -ra and -se variants for Imperfecto / Pluscuamperfecto de subjuntivo!
    const accepted = new Set();
    const rawText = row.text.trim().toLowerCase();
    accepted.add(rawText);
    if (rawText.includes(" / ")) {
      const m = rawText.match(/^((?:me|te|se|nos|os)\s+)?([^/]+?)\s*\/\s*(\S+)(.*)$/);
      if (m) {
        const reflP = m[1] || "";
        const tail = m[4] || "";
        accepted.add((reflP + m[2].trim() + tail).trim());
        accepted.add((reflP + m[3].trim() + tail).trim());
      } else {
        rawText.split(" / ").forEach((v) => accepted.add(v.trim()));
      }
    }
    state.drill.current = { verb, tense, row, accepted, displayAnswer: row.text };
    state.drill.answered = false;

    els.drillTenseBadge.textContent = tense.code;
    els.drillTenseEn.textContent = tense.englishName;
    els.drillInfinitive.textContent = verb.inf;
    els.drillMeaning.textContent = verb.en;
    els.drillPronoun.textContent = (tense.isSubj ? "que " : "") + row.pronoun.label.split(" / ")[0];
    els.drillAnswerInput.value = "";
    els.drillFeedback.hidden = true;
    els.drillFeedback.className = "drill-feedback";
    els.drillAnswerInput.focus();
  }

  function checkDrillAnswer(e) {
    e.preventDefault();
    const cur = state.drill.current;
    if (!cur) return;
    if (state.drill.answered) { nextDrillQuestion(); return; }
    const userVal = els.drillAnswerInput.value.trim().toLowerCase().replace(/\s+/g, " ");
    if (!userVal) return;

    state.drill.answered = true;
    state.drill.total += 1;
    const pron = (cur.tense.isSubj ? "que " : "") + cur.row.pronoun.label.split(" / ")[0];
    if (cur.accepted.has(userVal)) {
      state.drill.correct += 1;
      state.drill.streak += 1;
      els.drillFeedback.className = "drill-feedback is-correct";
      els.drillFeedback.innerHTML = "✓ ¡Exacto! <strong>" + escapeHtml(pron + " " + cur.displayAnswer) + "</strong> — press Enter for the next verb.";
    } else {
      state.drill.streak = 0;
      els.drillFeedback.className = "drill-feedback is-wrong";
      els.drillFeedback.innerHTML = "✗ Expected: <strong>" + escapeHtml(pron + " " + cur.displayAnswer) + "</strong> (you typed: " + escapeHtml(userVal) + ")";
    }
    els.drillFeedback.hidden = false;
    els.drillStreak.textContent = String(state.drill.streak);
    els.drillScore.textContent = state.drill.correct + " / " + state.drill.total;
  }

  function syncSearchClearBtn() {
    const hasVal = els.searchInput.value.length > 0;
    els.searchClearBtn.hidden = !hasVal;
    els.searchKbd.hidden = hasVal;
  }

  function bindEvents() {
    els.brandBtn.addEventListener("click", () => switchView("conjugator"));
    els.navTabs.forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));
    els.randomVerbBtn.addEventListener("click", () => {
      const rand = VERBS[Math.floor(Math.random() * VERBS.length)];
      selectVerb(rand, { updateInput: false });
      els.searchInput.value = "";
      syncSearchClearBtn();
      closeDropdown();
      showToast("Loaded random verb: " + rand.inf);
    });
    els.themeToggleBtn.addEventListener("click", toggleTheme);

    els.searchInput.addEventListener("focus", () => openDropdown());
    els.searchInput.addEventListener("input", () => { syncSearchClearBtn(); openDropdown(); });
    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (!state.dropdownOpen) openDropdown(); else updateDropdownHighlight(state.highlightedIndex + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (!state.dropdownOpen) openDropdown(); else updateDropdownHighlight(state.highlightedIndex - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (state.dropdownOpen && state.highlightedIndex >= 0) selectSuggestion(state.highlightedIndex); else if (state.suggestions.length) selectSuggestion(0); }
      else if (e.key === "Escape") { closeDropdown(); els.searchInput.blur(); }
    });
    els.searchClearBtn.addEventListener("click", () => { els.searchInput.value = ""; syncSearchClearBtn(); els.searchInput.focus(); openDropdown(); });
    els.suggestionsMenu.addEventListener("mousedown", (e) => { const li = e.target.closest(".suggestion-item"); if (li) { e.preventDefault(); selectSuggestion(Number(li.dataset.idx)); } });
    els.suggestionsMenu.addEventListener("mousemove", (e) => { const li = e.target.closest(".suggestion-item"); if (li) { const idx = Number(li.dataset.idx); if (idx !== state.highlightedIndex) updateDropdownHighlight(idx); } });
    document.addEventListener("click", (e) => { if (state.dropdownOpen && !els.searchBoxWrap.contains(e.target)) closeDropdown(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") {
        e.preventDefault();
        if (state.activeView !== "conjugator") switchView("conjugator");
        els.searchInput.focus();
        els.searchInput.select();
      }
    });

    els.quickChipsBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-verb]");
      if (!btn) return;
      const v = VERB_BY_INF.get(btn.dataset.quickVerb.toLowerCase());
      if (v) { selectVerb(v, { updateInput: false }); els.searchInput.value = ""; syncSearchClearBtn(); }
    });
    els.speakVerbBtn.addEventListener("click", () => speakSpanish(state.currentVerb.inf));
    els.saveVerbBtn.addEventListener("click", toggleSaveCurrentVerb);
    els.copyPartsBtn.addEventListener("click", () => {
      const pp = C.conjugate(state.currentVerb).principalParts;
      const line = pp.infinitivo + " (" + state.currentVerb.en + ") — yo: " + pp.presenteYo + " | pret: " + pp.preteritoEl + " | ger: " + pp.gerundio + " | pp: " + pp.participio;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(() => showToast("Copied principal parts to clipboard"));
      else showToast(line);
    });

    els.tlPills.forEach((pill) => pill.addEventListener("click", () => {
      state.tenseGroup = pill.dataset.group;
      els.tlPills.forEach((p) => { p.classList.toggle("is-active", p === pill); p.setAttribute("aria-selected", p === pill ? "true" : "false"); });
      renderConjugationView();
    }));

    els.toggleVosotros.checked = state.showVosotros;
    els.toggleHighlight.checked = state.highlightParts;
    els.layoutBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.layout === state.layout));
    els.toggleVosotros.addEventListener("change", () => { state.showVosotros = els.toggleVosotros.checked; savePrefs(); renderConjugationView(); });
    els.toggleHighlight.addEventListener("change", () => { state.highlightParts = els.toggleHighlight.checked; savePrefs(); renderConjugationView(); });
    els.layoutBtns.forEach((btn) => btn.addEventListener("click", () => {
      state.layout = btn.dataset.layout;
      els.layoutBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      savePrefs();
      renderConjugationView();
    }));

    document.getElementById("verbStage").addEventListener("click", (e) => {
      if (e.target.closest("#openGuideForVerbBtn")) { els.esInput.value = state.currentVerb ? state.currentVerb.inf : "buscar"; switchView("guide"); return; }
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) { const t = VERB_BY_INF.get(jumpBtn.dataset.jumpVerb.toLowerCase()); if (t) selectVerb(t, { updateInput: true }); return; }
      const speakTarget = e.target.closest("[data-speak]");
      if (speakTarget) speakSpanish(speakTarget.dataset.speak, speakTarget);
    });

    els.esInput.addEventListener("input", () => renderSpanishAnalyzer(els.esInput.value));
    els.esUseCurrentBtn.addEventListener("click", () => { const inf = state.currentVerb ? state.currentVerb.inf : "buscar"; els.esInput.value = inf; renderSpanishAnalyzer(inf); });
    els.esSamples.addEventListener("click", (e) => { const btn = e.target.closest("[data-es-sample]"); if (btn) { els.esInput.value = btn.dataset.esSample; renderSpanishAnalyzer(btn.dataset.esSample); } });
    els.views.guide.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) { const t = VERB_BY_INF.get(jumpBtn.dataset.jumpVerb.toLowerCase()); if (t) selectVerb(t, { updateInput: true }); return; }
      const speakEl = e.target.closest("[data-guide-speak]");
      if (speakEl) speakSpanish(speakEl.dataset.guideSpeak, speakEl);
    });

    els.vocabLevelFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-level]"); if (btn) { state.vocabLevel = btn.dataset.vocabLevel; state.vocabPageSize = 120; els.vocabLevelFilters.querySelectorAll("[data-vocab-level]").forEach((b) => b.classList.toggle("is-active", b === btn)); renderVocab(); } });
    els.vocabArtFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-art]"); if (btn) { state.vocabArt = btn.dataset.vocabArt; state.vocabPageSize = 120; els.vocabArtFilters.querySelectorAll("[data-vocab-art]").forEach((b) => b.classList.toggle("is-active", b === btn)); renderVocab(); } });
    els.vocabThemeFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-theme]"); if (btn) { state.vocabTheme = btn.dataset.vocabTheme; state.vocabPageSize = 120; renderVocabThemes(); renderVocab(); } });
    els.vocabSearchInput.addEventListener("input", () => { state.vocabQuery = els.vocabSearchInput.value; state.vocabPageSize = 120; renderVocab(); });
    els.vocabLoadMoreBtn.addEventListener("click", () => { state.vocabPageSize += 180; renderVocab(); });
    els.vocabQuizArticles.addEventListener("change", () => { state.vocabQuizArticles = els.vocabQuizArticles.checked; renderVocab(); });
    els.vocabGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".vocab-card");
      if (!card) return;
      if (state.vocabQuizArticles) card.classList.toggle("is-revealed");
      if (card.dataset.vocabSpeak) speakSpanish(card.dataset.vocabSpeak, card);
    });

    els.libraryFilters.addEventListener("click", (e) => { const chip = e.target.closest("[data-filter]"); if (chip) { state.libraryFilter = chip.dataset.filter; els.libraryFilters.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("is-active", c === chip)); renderLibrary(); } });
    els.libraryFilterInput.addEventListener("input", () => { state.libraryQuery = els.libraryFilterInput.value; renderLibrary(); });
    els.libraryGrid.addEventListener("click", (e) => { const card = e.target.closest("[data-lib-verb]"); if (card) { const v = VERB_BY_INF.get(card.dataset.libVerb.toLowerCase()); if (v) selectVerb(v, { updateInput: true }); } });

    els.drillForm.addEventListener("submit", checkDrillAnswer);
    els.drillNextBtn.addEventListener("click", nextDrillQuestion);
    els.drillPoolSelect.addEventListener("change", nextDrillQuestion);
    els.drillTenseSelect.addEventListener("change", nextDrillQuestion);
    els.drillAccentBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-insert-char]");
      if (!btn) return;
      const ch = btn.dataset.insertChar;
      const input = els.drillAnswerInput;
      const start = input.selectionStart || input.value.length;
      const end = input.selectionEnd || input.value.length;
      input.value = input.value.slice(0, start) + ch + input.value.slice(end);
      input.focus();
      input.setSelectionRange(start + ch.length, start + ch.length);
    });
    els.drillHintBtn.addEventListener("click", () => {
      const cur = state.drill.current;
      if (!cur) return;
      const ans = cur.displayAnswer;
      els.drillFeedback.className = "drill-feedback is-hint";
      els.drillFeedback.innerHTML = "Hint: starts with <strong>" + escapeHtml(ans.slice(0, Math.max(2, Math.ceil(ans.length / 2))) + "…") + "</strong> (" + escapeHtml(cur.tense.formula) + ")";
      els.drillFeedback.hidden = false;
      els.drillAnswerInput.focus();
    });
    els.drillInspectBtn.addEventListener("click", () => { if (state.drill.current) selectVerb(state.drill.current.verb, { updateInput: true }); });
  }

  function savePrefs() { saveJson(STORAGE_KEYS.prefs, { showVosotros: state.showVosotros, highlightParts: state.highlightParts, layout: state.layout }); }

  initTheme();
  updateSavedBadge();
  bindEvents();
  renderQuickChips();
  renderConjugationView();
})();
