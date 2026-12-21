/**
 * Konjugier — German Verb Studio UI Controller
 * Handles live top-down autocomplete dropdown (umlaut-tolerant), keyboard navigation,
 * chronological tense & Konjunktiv II rendering, haben/sein switching, German TTS (de-DE),
 * live Partizip II analyzer, der/die/das vocabulary quiz, bookmarks, and Quick Drill.
 */
(function () {
  "use strict";

  const VERBS = window.GERMAN_VERBS || [];
  const C = window.GermanConjugator;
  const EXTRAS = window.GermanLearnerExtras;
  const VOCAB = window.GERMAN_VOCAB || [];
  const VOCAB_THEMES = window.GERMAN_VOCAB_THEMES || [];
  const VOCAB_THEME_MAP = new Map(VOCAB_THEMES.map((t) => [t.id, t]));
  const SEARCH_INDEX = C.buildSearchIndex(VERBS);
  const VERB_BY_INF = new Map(VERBS.map((v) => [v.inf.toLowerCase(), v]));

  const STARTER_VERBS = [
    "sprechen",
    "sein",
    "haben",
    "werden",
    "gehen",
    "fahren",
    "anrufen",
    "arbeiten",
    "studieren",
    "sich freuen"
  ];

  const STORAGE_KEYS = {
    saved: "konjugier_saved_v1",
    recent: "konjugier_recent_v1",
    theme: "studio_theme_v1",
    prefs: "konjugier_prefs_v1"
  };

  // Application state
  const state = {
    activeView: "conjugator",
    currentVerb: VERB_BY_INF.get("sprechen") || VERBS[0],
    selectedAux: null, // "haben" | "sein" | null
    tenseGroup: "all", // "all" | "past" | "present" | "future" | "conditional"
    layout: "cards",   // "cards" | "table"
    showKonjAlt: true,
    highlightParts: true,
    saved: loadJson(STORAGE_KEYS.saved, ["sein", "haben", "sprechen", "anrufen"]),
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
    drill: {
      current: null,
      streak: 0,
      correct: 0,
      total: 0,
      answered: false
    }
  };

  // Restore saved display preferences
  const savedPrefs = loadJson(STORAGE_KEYS.prefs, {});
  if (typeof savedPrefs.showKonjAlt === "boolean") state.showKonjAlt = savedPrefs.showKonjAlt;
  if (typeof savedPrefs.highlightParts === "boolean") state.highlightParts = savedPrefs.highlightParts;
  if (savedPrefs.layout === "cards" || savedPrefs.layout === "table") state.layout = savedPrefs.layout;

  // DOM references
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
    auxSwitcher: document.getElementById("auxSwitcher"),
    saveVerbBtn: document.getElementById("saveVerbBtn"),
    saveVerbText: document.getElementById("saveVerbText"),
    copyPartsBtn: document.getElementById("copyPartsBtn"),
    copyPartsText: document.getElementById("copyPartsText"),
    stamtijdenStrip: document.getElementById("stamtijdenStrip"),
    grammarNotes: document.getElementById("grammarNotes"),
    learnerMetaGrid: document.getElementById("learnerMetaGrid"),
    prepositionsCard: document.getElementById("prepositionsCard"),
    confusablesCard: document.getElementById("confusablesCard"),

    tlPills: document.querySelectorAll(".tl-pill"),
    toggleKonjAlt: document.getElementById("toggleKonjAlt"),
    toggleHighlight: document.getElementById("toggleHighlight"),
    layoutBtns: document.querySelectorAll("[data-layout]"),
    highlightLegend: document.getElementById("highlightLegend"),
    tensesContainer: document.getElementById("tensesContainer"),
    wordOrderGrid: document.getElementById("wordOrderGrid"),
    extraFormsCard: document.getElementById("extraFormsCard"),
    extraExamplesCard: document.getElementById("extraExamplesCard"),

    // Guide
    ppInput: document.getElementById("ppInput"),
    ppUseCurrentBtn: document.getElementById("ppUseCurrentBtn"),
    ppSamples: document.getElementById("ppSamples"),
    ppResult: document.getElementById("ppResult"),

    // Vocabulary
    vocabSubtitle: document.getElementById("vocabSubtitle"),
    vocabSearchInput: document.getElementById("vocabSearchInput"),
    vocabQuizArticles: document.getElementById("vocabQuizArticles"),
    vocabLevelFilters: document.getElementById("vocabLevelFilters"),
    vocabArtFilters: document.getElementById("vocabArtFilters"),
    vocabThemeFilters: document.getElementById("vocabThemeFilters"),
    vocabGrid: document.getElementById("vocabGrid"),
    vocabLoadMore: document.getElementById("vocabLoadMore"),
    vocabLoadMoreBtn: document.getElementById("vocabLoadMoreBtn"),

    // Library
    librarySubtitle: document.getElementById("librarySubtitle"),
    libraryFilterInput: document.getElementById("libraryFilterInput"),
    libraryFilters: document.getElementById("libraryFilters"),
    libraryGrid: document.getElementById("libraryGrid"),

    // Drill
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
    drillUmlautBar: document.getElementById("drillUmlautBar"),
    drillFeedback: document.getElementById("drillFeedback"),
    drillHintBtn: document.getElementById("drillHintBtn"),
    drillInspectBtn: document.getElementById("drillInspectBtn"),
    drillNextBtn: document.getElementById("drillNextBtn"),

    toast: document.getElementById("toast")
  };

  // =========================================================================
  // Helpers
  // =========================================================================
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota / private mode issues
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const cleanQ = query.trim().toLowerCase().replace(/^to\s+/, "");
    if (!cleanQ) return escapeHtml(text);
    const idx = text.toLowerCase().indexOf(cleanQ);
    if (idx < 0) return escapeHtml(text);
    return (
      escapeHtml(text.slice(0, idx)) +
      "<mark>" +
      escapeHtml(text.slice(idx, idx + cleanQ.length)) +
      "</mark>" +
      escapeHtml(text.slice(idx + cleanQ.length))
    );
  }

  function formatSplitInf(displaySplit, query) {
    if (query) {
      return highlightMatch(displaySplit.replace(/·/g, ""), query);
    }
    if (displaySplit.includes("·")) {
      const parts = displaySplit.split("·");
      return escapeHtml(parts[0]) + '<span class="sep-dot">·</span>' + escapeHtml(parts.slice(1).join("·"));
    }
    return escapeHtml(displaySplit);
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2200);
  }

  function speakGerman(text, rowEl) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech synthesis is not available in this browser.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "de-DE";
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const deVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("de"));
      if (deVoice) utter.voice = deVoice;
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

  function typeLabel(type) {
    const map = {
      weak: "Weak (Regular)",
      strong: "Strong",
      irregular: "Irregular",
      modal: "Modal",
      mixed: "Mixed"
    };
    return map[type] || type;
  }

  // =========================================================================
  // Theme & Navigation
  // =========================================================================
  function initTheme() {
    if (window.StudioTheme) {
      window.StudioTheme.init();
      return;
    }
    const stored = loadJson(STORAGE_KEYS.theme, null);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = stored || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  }

  function toggleTheme() {
    if (window.StudioTheme) {
      window.StudioTheme.toggle();
      return;
    }
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    saveJson(STORAGE_KEYS.theme, next);
  }

  function switchView(viewName) {
    state.activeView = viewName;
    els.navTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.view === viewName);
    });
    Object.keys(els.views).forEach((key) => {
      const isMatch = key === viewName;
      els.views[key].hidden = !isMatch;
      els.views[key].classList.toggle("is-active", isMatch);
    });
    if (viewName === "library") {
      renderLibrary();
    } else if (viewName === "vocab") {
      renderVocabThemes();
      renderVocab();
    } else if (viewName === "guide") {
      if (!els.ppInput.value.trim() && state.currentVerb) {
        els.ppInput.value = state.currentVerb.inf;
      }
      renderPartizipAnalyzer(els.ppInput.value || (state.currentVerb ? state.currentVerb.inf : "arbeiten"));
    } else if (viewName === "drill" && !state.drill.current) {
      nextDrillQuestion();
    }
  }

  // =========================================================================
  // Top-Down Search Suggestion Dropdown
  // =========================================================================
  function buildSuggestions(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      const picked = [];
      const seen = new Set();
      state.recent.forEach((inf) => {
        const v = VERB_BY_INF.get(inf.toLowerCase());
        if (v && !seen.has(v.inf)) {
          seen.add(v.inf);
          picked.push({ verb: v, conj: C.conjugate(v), matchType: "recent", matchHint: "recent" });
        }
      });
      STARTER_VERBS.forEach((inf) => {
        const v = VERB_BY_INF.get(inf.toLowerCase());
        if (v && !seen.has(v.inf) && picked.length < 8) {
          seen.add(v.inf);
          picked.push({ verb: v, conj: C.conjugate(v), matchType: "starter", matchHint: null });
        }
      });
      return {
        header: state.recent.length ? "Recent & Popular German Verbs" : "Popular German Verbs to Try",
        meta: VERBS.length + " verbs indexed",
        items: picked
      };
    }

    const matches = C.searchVerbs(SEARCH_INDEX, trimmed, 10);
    const items = matches.slice();

    const exactExists = items.some(
      (m) =>
        m.conj.cleanInf.toLowerCase() === trimmed.toLowerCase() ||
        m.verb.inf.toLowerCase() === trimmed.toLowerCase() ||
        C.normalizeGerman(m.conj.cleanInf) === C.normalizeGerman(trimmed)
    );
    if (!exactExists) {
      const customVerb = C.createCustomRegularVerb(trimmed);
      if (customVerb) {
        items.push({
          verb: customVerb,
          conj: C.conjugate(customVerb),
          matchType: "custom",
          matchHint: "auto-conjugate"
        });
      }
    }

    return {
      header: matches.length
        ? 'Suggestions for "' + trimmed + '"'
        : items.length
        ? "Not in curated dictionary — auto-conjugate available"
        : 'No matching verbs for "' + trimmed + '"',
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
    if (state.suggestions.length === 0) {
      els.suggestionsMenu.innerHTML =
        '<li class="suggestions-empty">No matching verb found. Try a German infinitive ending in <strong>-en</strong>, a past tense like <strong>fuhr</strong> or <strong>sprach</strong>, or an English meaning like <strong>speak</strong>.</li>';
      return;
    }

    els.suggestionsMenu.innerHTML = state.suggestions
      .map((item, idx) => {
        const v = item.verb;
        const isActive = idx === state.highlightedIndex;
        const isCustom = item.matchType === "custom";
        const wordHtml = isCustom
          ? 'Auto-conjugate "' + escapeHtml(v.inf) + '"'
          : item.matchType === "inf-exact" || item.matchType === "inf-prefix" || item.matchType === "base-prefix" || item.matchType === "inf-sub"
          ? formatSplitInf(item.conj.displaySplit, query)
          : formatSplitInf(item.conj.displaySplit, "");

        const enHtml = item.matchType === "en" ? highlightMatch(v.en, query) : escapeHtml(v.en);

        const pills = [];
        if (isCustom) {
          pills.push('<span class="pill pill-custom">Regular estimate</span>');
        } else {
          if (v.sep) pills.push('<span class="pill pill-sep">sep</span>');
          if (v.refl) pills.push('<span class="pill pill-refl">sich</span>');
          if (v.gov === "Dat") pills.push('<span class="pill pill-case">+Dat</span>');
          if (v.aux === "sein") pills.push('<span class="pill pill-zijn">sein</span>');
          else if (v.aux === "both") pills.push('<span class="pill pill-zijn">hab/sein</span>');
          pills.push('<span class="pill pill-' + v.type + '">' + escapeHtml(v.type) + "</span>");
          pills.push('<span class="pill pill-level">' + escapeHtml(v.level) + "</span>");
        }

        const hintBadge =
          item.matchHint && item.matchType !== "recent" && !isCustom
            ? '<span class="suggestion-match-hint">' + escapeHtml(item.matchHint) + "</span>"
            : item.matchType === "recent"
            ? '<span class="pill pill-level">recent</span>'
            : "";

        return (
          '<li class="suggestion-item' +
          (isActive ? " is-highlighted" : "") +
          (isCustom ? " is-custom-option" : "") +
          '" role="option" id="sugg-' +
          idx +
          '" aria-selected="' +
          (isActive ? "true" : "false") +
          '" data-idx="' +
          idx +
          '">' +
          '<div class="suggestion-left">' +
          '<div class="suggestion-word-row">' +
          '<span class="suggestion-word">' +
          wordHtml +
          "</span>" +
          hintBadge +
          "</div>" +
          '<div class="suggestion-en">' +
          enHtml +
          "</div>" +
          "</div>" +
          '<div class="suggestion-right">' +
          pills.join("") +
          "</div>" +
          "</li>"
        );
      })
      .join("");
  }

  function updateDropdownHighlight(newIdx) {
    if (state.suggestions.length === 0) return;
    const len = state.suggestions.length;
    state.highlightedIndex = ((newIdx % len) + len) % len;
    const rows = els.suggestionsMenu.querySelectorAll(".suggestion-item");
    rows.forEach((row, i) => {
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

  // =========================================================================
  // Verb Selection & Rendering
  // =========================================================================
  function selectVerb(verb, opts) {
    const options = opts || {};
    state.currentVerb = verb;
    state.selectedAux = null;

    if (!verb.isCustom) {
      state.recent = [verb.inf].concat(state.recent.filter((x) => x !== verb.inf)).slice(0, 8);
      saveJson(STORAGE_KEYS.recent, state.recent);
    }

    if (options.updateInput) {
      els.searchInput.value = verb.inf;
      syncSearchClearBtn();
    }

    if (state.activeView !== "conjugator") {
      switchView("conjugator");
    }

    renderQuickChips();
    renderConjugationView();
  }

  function renderQuickChips() {
    const list = [];
    const seen = new Set();
    state.recent.slice(0, 5).forEach((inf) => {
      if (VERB_BY_INF.has(inf.toLowerCase()) && !seen.has(inf)) {
        seen.add(inf);
        list.push(inf);
      }
    });
    STARTER_VERBS.forEach((inf) => {
      if (list.length < 9 && !seen.has(inf) && VERB_BY_INF.has(inf.toLowerCase())) {
        seen.add(inf);
        list.push(inf);
      }
    });

    const label = state.recent.length ? "Recent & Try:" : "Try a verb:";
    els.quickChipsBar.innerHTML =
      '<span class="quick-chips-label">' +
      label +
      "</span>" +
      list
        .map((inf) => {
          const isCur = state.currentVerb && state.currentVerb.inf === inf;
          return (
            '<button type="button" class="quick-chip' +
            (isCur ? " is-current" : "") +
            '" data-quick-verb="' +
            escapeHtml(inf) +
            '">' +
            escapeHtml(inf) +
            "</button>"
          );
        })
        .join("");
  }

  function renderSegmentsHtml(segments) {
    let html = "";
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (i > 0 && !segments[i - 1].glue) {
        html += " ";
      }
      const cls = seg.role ? "seg-" + seg.role : "";
      html += '<span class="' + cls + '">' + escapeHtml(seg.text) + "</span>";
    }
    return html;
  }

  function renderConjugationView() {
    const verb = state.currentVerb;
    const data = C.conjugate(verb, { aux: state.selectedAux });

    // 1. Hero Header
    els.verbHeadline.innerHTML = formatSplitInf(data.displaySplit, "");
    els.verbEnglish.textContent = verb.en;

    const badges = [];
    badges.push('<span class="pill pill-' + verb.type + '">' + escapeHtml(typeLabel(verb.type)) + "</span>");
    if (verb.level) badges.push('<span class="pill pill-level">CEFR ' + escapeHtml(verb.level) + "</span>");
    if (verb.vowelChange) badges.push('<span class="pill pill-vowel">Stem change: ' + escapeHtml(verb.vowelChange) + "</span>");
    if (verb.gov) badges.push('<span class="pill pill-case">+ ' + escapeHtml(verb.gov) + "</span>");
    if (verb.sep) badges.push('<span class="pill pill-sep">Separable (' + escapeHtml(verb.sep) + "-)</span>");
    if (verb.insep) badges.push('<span class="pill pill-level">Inseparable prefix</span>');
    if (data.isIeren) badges.push('<span class="pill pill-level">-ieren (no ge-)</span>');
    if (verb.refl) {
      badges.push(
        '<span class="pill pill-refl">Reflexive (sich · ' +
          (verb.reflCase === "dat" ? "Dativ" : "Akkusativ") +
          ")</span>"
      );
    }
    if (verb.aux === "sein") badges.push('<span class="pill pill-zijn">Auxiliary: sein</span>');
    else if (verb.aux === "both") badges.push('<span class="pill pill-zijn">Auxiliary: haben / sein</span>');
    else badges.push('<span class="pill pill-level">Auxiliary: haben</span>');
    if (verb.impersonal) badges.push('<span class="pill pill-level">Usually impersonal (es)</span>');
    if (verb.isCustom) badges.push('<span class="pill pill-custom">Auto-conjugated</span>');
    els.verbBadges.innerHTML = badges.join("");

    // Auxiliary switcher (for dual-aux verbs like fahren, fliegen, schwimmen, ziehen)
    if (verb.aux === "both") {
      els.auxSwitcher.hidden = false;
      els.auxSwitcher.querySelectorAll("[data-aux]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.aux === data.activeAux);
      });
    } else {
      els.auxSwitcher.hidden = true;
    }

    // Save button state
    const isSaved = state.saved.includes(verb.inf);
    els.saveVerbBtn.classList.toggle("is-saved", isSaved);
    els.saveVerbBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
    els.saveVerbText.textContent = isSaved ? "Saved" : "Save";
    els.saveVerbBtn.disabled = Boolean(verb.isCustom);

    // 2. Principal Parts Strip (Stammformen)
    const pp = data.principalParts;
    els.stamtijdenStrip.innerHTML =
      '<div class="stam-cell"><span class="stam-label">Infinitiv</span><span class="stam-value">' +
      escapeHtml(pp.infinitiv) +
      '</span><span class="stam-sub">' +
      escapeHtml(pp.zuInfinitiv) +
      "</span></div>" +
      '<div class="stam-cell"><span class="stam-label">Präsens (er/sie/es)</span><span class="stam-value">' +
      escapeHtml(pp.praesEr) +
      '</span><span class="stam-sub">' +
      (verb.vowelChange ? "change: " + escapeHtml(verb.vowelChange) : "3rd person singular") +
      "</span></div>" +
      '<div class="stam-cell"><span class="stam-label">Präteritum</span><span class="stam-value">' +
      escapeHtml(pp.praetEr) +
      '</span><span class="stam-sub">simple past (er/sie/es)</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Partizip II</span><span class="stam-value">' +
      escapeHtml(pp.partizip2) +
      '</span><span class="stam-sub">past participle</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Hilfsverb</span><span class="stam-value">' +
      escapeHtml(pp.hilfsverb) +
      '</span><span class="stam-sub">' +
      (verb.aux === "both" ? "active: " + data.activeAux : "Perfekt auxiliary") +
      "</span></div>";

    // 3. Grammar Notes
    if (data.notes.length > 0) {
      els.grammarNotes.hidden = false;
      els.grammarNotes.innerHTML =
        data.notes
          .map(
            (note) =>
              '<div class="grammar-note-row"><span class="grammar-note-icon" aria-hidden="true">✦</span><span>' +
              escapeHtml(note) +
              "</span></div>"
          )
          .join("") +
        '<button type="button" class="grammar-guide-link" id="openGuideForVerbBtn">Analyze this verb in the Visual Grammar Guide →</button>';
    } else {
      els.grammarNotes.hidden = true;
    }

    // 3b. Fixed Prepositions (+ Case) & Confusables
    renderLearnerMeta(verb, data);

    // 4. Highlight legend visibility
    els.highlightLegend.hidden = !state.highlightParts;

    // 5. Render Tenses (Cards or Matrix)
    const filteredTenses =
      state.tenseGroup === "all"
        ? data.tenses
        : data.tenses.filter((t) => t.group === state.tenseGroup);

    els.tensesContainer.classList.toggle("hl-on", state.highlightParts);

    if (state.layout === "table") {
      renderMatrixView(filteredTenses);
    } else {
      renderCardsView(filteredTenses);
    }

    // 5b. Real-Life Word Order Patterns (Satzbau)
    renderWordOrderPatterns(verb, data);

    // 6. Extra Forms & Context Examples
    renderExtras(data);
  }

  function renderCardsView(tenses) {
    const phases = [
      { id: "past", title: "Past · Vergangenheit" },
      { id: "present", title: "Present · Gegenwart & Spoken Past" },
      { id: "future", title: "Future · Zukunft" },
      { id: "subjunctive", title: "Konjunktiv I · Indirect Speech (Indirekte Rede)" },
      { id: "conditional", title: "Konjunktiv II · Conditional & Politeness" }
    ];

    const speakerSvg =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8v4h3.5L11 16V4L6.5 8H3Z"/><path d="M14 7.5a3.5 3.5 0 0 1 0 5"/></svg>';

    let html = "";
    phases.forEach((phase) => {
      const groupTenses = tenses.filter((t) => t.group === phase.id);
      if (groupTenses.length === 0) return;

      html += '<section class="tense-phase-section phase-' + phase.id + '">';
      if (state.tenseGroup === "all") {
        html +=
          '<div class="phase-header"><span class="phase-marker"></span><h2 class="phase-title">' +
          phase.title +
          '</h2><span class="phase-line"></span></div>';
      }

      html += '<div class="tense-grid">';
      groupTenses.forEach((tense) => {
        html +=
          '<article class="tense-card group-' +
          tense.group +
          (tense.isNow ? " is-now" : "") +
          '">' +
          '<div class="tense-card-head">' +
          '<div class="tense-head-top">' +
          '<div class="tense-code-wrap">' +
          '<span class="tense-code">' +
          escapeHtml(tense.code) +
          "</span>" +
          (tense.isNow ? '<span class="now-pill">Now</span>' : "") +
          (tense.isLiterary ? '<span class="literary-pill">' + escapeHtml(tense.literaryLabel || "Literary") + "</span>" : "") +
          "</div>" +
          '<span class="tense-english">' +
          escapeHtml(tense.englishName) +
          "</span>" +
          "</div>" +
          '<div class="tense-dutch-name">' +
          escapeHtml(tense.germanName) +
          "</div>" +
          '<div class="tense-formula">' +
          escapeHtml(tense.formula) +
          "</div>" +
          "</div>";

        html += '<div class="conj-rows">';
        tense.rows.forEach((row) => {
          const spokenPron = row.pronoun.label.split(" / ")[0];
          const spokenPhrase = spokenPron + " " + row.text.split(" / ")[0];
          const altHtml =
            state.showKonjAlt && row.altKonj2
              ? '<span class="konj-alt-hint" title="Direct synthetic Konjunktiv II">also: ' +
                escapeHtml(row.altKonj2) +
                "</span>"
              : "";
          html +=
            '<div class="conj-row" data-speak="' +
            escapeHtml(spokenPhrase) +
            '" title="Click to hear German pronunciation">' +
            '<span class="conj-pronoun">' +
            escapeHtml(row.pronoun.label) +
            "</span>" +
            '<div class="conj-form-col">' +
            '<span class="conj-form">' +
            renderSegmentsHtml(row.segments) +
            "</span>" +
            altHtml +
            "</div>" +
            '<span class="row-speak-hint">' +
            speakerSvg +
            "</span>" +
            "</div>";
        });
        html += "</div></article>";
      });
      html += "</div></section>";
    });

    els.tensesContainer.innerHTML = html;
  }

  function renderMatrixView(tenses) {
    let html = '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Pronoun</th>';
    tenses.forEach((t) => {
      html +=
        '<th><span class="matrix-th-code">' +
        escapeHtml(t.code) +
        '</span><span class="matrix-th-en">' +
        escapeHtml(t.englishName) +
        "</span></th>";
    });
    html += "</tr></thead><tbody>";

    C.PRONOUNS.forEach((p, rowIdx) => {
      html += '<tr><td class="matrix-pronoun-cell">' + escapeHtml(p.label) + "</td>";
      tenses.forEach((t) => {
        const row = t.rows[rowIdx];
        const spokenPhrase = p.label.split(" / ")[0] + " " + row.text.split(" / ")[0];
        const altHtml =
          state.showKonjAlt && row.altKonj2
            ? '<div class="konj-alt-hint">' + escapeHtml(row.altKonj2) + "</div>"
            : "";
        html +=
          '<td class="matrix-cell" data-speak="' +
          escapeHtml(spokenPhrase) +
          '" title="Click to hear">' +
          renderSegmentsHtml(row.segments) +
          altHtml +
          "</td>";
      });
      html += "</tr>";
    });

    html += "</tbody></table></div>";
    els.tensesContainer.innerHTML = html;
  }

  function renderLearnerMeta(verb, data) {
    if (!EXTRAS) return;
    const preps = EXTRAS.getPrepositions(verb);
    const confusables = EXTRAS.getConfusables(verb);

    if (preps.length === 0 && confusables.length === 0) {
      els.learnerMetaGrid.hidden = true;
      return;
    }

    els.learnerMetaGrid.hidden = false;
    els.learnerMetaGrid.classList.toggle("is-single", preps.length === 0 || confusables.length === 0);

    if (preps.length > 0) {
      els.prepositionsCard.hidden = false;
      els.prepositionsCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Common Prepositions (+ Case)</h3><span class="extra-card-sub">Click to listen</span></div>' +
        '<div class="prep-list">' +
        preps
          .map(
            (p) =>
              '<div class="prep-row" data-speak="' +
              escapeHtml(p.ex) +
              '" title="Click to hear German example">' +
              '<div class="prep-top">' +
              '<span class="prep-combo">' +
              escapeHtml(data.principalParts.infinitief || data.principalParts.infinitiv) +
              ' <span class="prep-badge">' +
              escapeHtml(p.prep) +
              "</span>" +
              (p.kase ? '<span class="prep-case-tag">+ ' + escapeHtml(p.kase) + "</span>" : "") +
              "</span>" +
              '<span class="prep-en">— ' +
              escapeHtml(p.en) +
              "</span>" +
              "</div>" +
              '<span class="prep-ex">„' +
              escapeHtml(p.ex) +
              "“</span>" +
              "</div>"
          )
          .join("") +
        "</div>";
    } else {
      els.prepositionsCard.hidden = true;
    }

    if (confusables.length > 0) {
      els.confusablesCard.hidden = false;
      els.confusablesCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Don’t Mix Up With</h3><span class="extra-card-sub">Click a verb to compare</span></div>' +
        '<div class="confuse-list">' +
        confusables
          .map(
            (c) =>
              '<div class="confuse-item">' +
              '<div class="confuse-links">' +
              '<span class="confuse-label">Often confused with:</span>' +
              c.others
                .map(
                  (otherInf) =>
                    '<button type="button" class="confuse-jump-btn" data-jump-verb="' +
                    escapeHtml(otherInf) +
                    '">' +
                    escapeHtml(otherInf) +
                    " →</button>"
                )
                .join("") +
              "</div>" +
              '<p class="confuse-tip">' +
              escapeHtml(c.tip) +
              "</p>" +
              "</div>"
          )
          .join("") +
        "</div>";
    } else {
      els.confusablesCard.hidden = true;
    }
  }

  function renderWordOrderPatterns(verb, data) {
    if (!EXTRAS || !els.wordOrderGrid) return;
    const patterns = EXTRAS.buildWordOrderPatterns(verb, data);
    const speakerSvg =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="15" height="15" aria-hidden="true"><path d="M3 8v4h3.5L11 16V4L6.5 8H3Z"/><path d="M14 7.5a3.5 3.5 0 0 1 0 5"/></svg>';

    els.wordOrderGrid.innerHTML = patterns
      .map((pat) => {
        let sentenceHtml = "";
        for (let i = 0; i < pat.parts.length; i++) {
          const part = pat.parts[i];
          if (i > 0 && !part.glue) sentenceHtml += " ";
          if (part.r) {
            sentenceHtml += '<span class="wo-part-' + part.r + '">' + escapeHtml(part.t) + "</span>";
          } else {
            sentenceHtml += escapeHtml(part.t);
          }
        }
        return (
          '<article class="wo-card" data-speak="' +
          escapeHtml(pat.text.replace(/^…\s*/, "")) +
          '" title="Click to hear in German">' +
          '<div class="wo-top">' +
          '<span class="wo-kind">' +
          escapeHtml(pat.kind) +
          "</span>" +
          '<span class="row-speak-hint" style="opacity:0.65">' +
          speakerSvg +
          "</span>" +
          "</div>" +
          '<div class="wo-sentence">' +
          sentenceHtml +
          "</div>" +
          '<div class="wo-rule">' +
          escapeHtml(pat.rule) +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderPartizipAnalyzer(rawInput) {
    if (!EXTRAS || !els.ppResult) return;
    const res = EXTRAS.analyzePartizip(rawInput, VERB_BY_INF);
    if (!res) {
      els.ppResult.innerHTML =
        '<div class="kof-verdict">Type any German infinitive above (e.g. <strong>arbeiten</strong>, <strong>studieren</strong>, <strong>aufmachen</strong>, <strong>bezahlen</strong>) to see its Partizip II built step by step.</div>';
      return;
    }
    if (res.error) {
      els.ppResult.innerHTML = '<div class="kof-verdict">' + escapeHtml(res.error) + "</div>";
      return;
    }

    let verdictClass = "kof-verdict";
    if (res.verb.type === "strong" || res.verb.type === "irregular" || res.verb.type === "mixed") {
      verdictClass += " is-strong";
    } else if (res.prefixTag === "no-ge") {
      verdictClass += " is-hit";
    }

    const prefixSummary =
      res.prefixTag === "front-ge"
        ? "ge- + stem"
        : res.prefixTag === "insert-ge"
        ? res.sep + " + ge + stem"
        : "No ge-!";

    els.ppResult.innerHTML =
      '<div class="kof-steps-row">' +
      '<div class="kof-step-box"><span class="kof-step-label">1. Prefix &amp; -ieren Check</span><span class="kof-step-val">' +
      escapeHtml(prefixSummary) +
      "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">2. Partizip II</span><span class="kof-step-val">' +
      escapeHtml(res.pp) +
      "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">3. Spoken Perfekt</span><span class="kof-step-val" data-guide-speak="' +
      escapeHtml(res.perfIch) +
      '" style="cursor:pointer" title="Click to hear">' +
      escapeHtml(res.perfIch) +
      "</span></div>" +
      "</div>" +
      '<div class="' +
      verdictClass +
      '">' +
      "<strong>" +
      escapeHtml(res.verb.inf) +
      "</strong> (" +
      escapeHtml(typeLabel(res.verb.type)) +
      ", auxiliary: <strong>" +
      escapeHtml(res.activeAux) +
      "</strong>): " +
      escapeHtml(res.prefixRule) +
      " · " +
      escapeHtml(res.endingRule) +
      '. <button type="button" class="grammar-guide-link" data-jump-verb="' +
      escapeHtml(res.verb.inf) +
      '" style="margin-left:6px">Open full table →</button>' +
      "</div>";
  }

  function renderExtras(data) {
    const pp = data.principalParts;
    const imp = data.imperative;

    els.extraFormsCard.innerHTML =
      '<h3 class="extra-card-title">Imperativ &amp; Non-Finite Forms <span class="extra-card-sub">Befehlsform &amp; Partizipien</span></h3>' +
      '<div class="extra-list">' +
      buildExtraRow("Imperativ (du — informal)", imp.du) +
      buildExtraRow("Imperativ (ihr — plural)", imp.ihr) +
      buildExtraRow("Imperativ (Sie — formal)", imp.sie) +
      buildExtraRow("zu + Infinitiv", pp.zuInfinitiv) +
      buildExtraRow("Partizip I (present part.)", pp.partizip1) +
      buildExtraRow("Partizip II (past part.)", pp.partizip2) +
      "</div>";

    const ex = data.examples;
    const exRows = [
      { tag: "Präsens", text: ex.praes },
      { tag: "Präteritum", text: ex.praet },
      { tag: "Perfekt", text: ex.perf },
      { tag: "Futur I", text: ex.fut }
    ].filter((r) => r.text);

    els.extraExamplesCard.innerHTML =
      '<h3 class="extra-card-title">Examples in Context <span class="extra-card-sub">Click any sentence to listen</span></h3>' +
      '<div class="extra-list">' +
      exRows
        .map(
          (r) =>
            '<div class="example-item" data-speak="' +
            escapeHtml(r.text) +
            '" title="Click to listen in German">' +
            '<span class="example-tag">' +
            escapeHtml(r.tag) +
            "</span>" +
            '<span class="example-text">' +
            escapeHtml(r.text) +
            "</span>" +
            "</div>"
        )
        .join("") +
      "</div>" +
      '<div class="future-usage-note">' +
      '<div class="future-note-title">Good to know about spoken German tenses</div>' +
      '<ol class="future-note-list">' +
      '<li>For the <strong>past</strong>, everyday spoken German uses <strong>Perfekt</strong> (e.g. <span class="future-note-ex" data-speak="Ich habe gestern Deutsch gelernt." title="Click to listen">Ich habe gestern Deutsch gelernt.</span>) — EXCEPT for <code>sein</code>, <code>haben</code>, and modals, which prefer <strong>Präteritum</strong> (<em>ich war, ich hatte, ich konnte</em>).</li>' +
      '<li>For the <strong>future</strong>, Germans usually just use <strong>Präsens + a time word</strong> — e.g. <span class="future-note-ex" data-speak="Morgen fahre ich nach Hamburg." title="Click to listen">Morgen fahre ich nach Hamburg.</span></li>' +
      "</ol>" +
      "</div>";
  }

  function buildExtraRow(label, value) {
    const cleanSpeak = value && value !== "—" ? value.replace(/!$/, "") : "";
    return (
      '<div class="extra-row"' +
      (cleanSpeak ? ' data-speak="' + escapeHtml(cleanSpeak) + '" title="Click to listen"' : "") +
      ">" +
      '<span class="extra-label">' +
      escapeHtml(label) +
      "</span>" +
      '<span class="extra-value">' +
      escapeHtml(value) +
      "</span>" +
      "</div>"
    );
  }

  // =========================================================================
  // Vocabulary Lists (CEFR & Themes, der/die/das & Plurals)
  // =========================================================================
  function renderVocabThemes() {
    if (!els.vocabThemeFilters) return;
    const chips = [
      '<button type="button" class="filter-chip' +
        (state.vocabTheme === "all" ? " is-active" : "") +
        '" data-vocab-theme="all">All Themes (' +
        VOCAB.length +
        ")</button>"
    ];
    VOCAB_THEMES.forEach((t) => {
      const count = VOCAB.filter((w) => w.theme === t.id).length;
      chips.push(
        '<button type="button" class="filter-chip' +
          (state.vocabTheme === t.id ? " is-active" : "") +
          '" data-vocab-theme="' +
          escapeHtml(t.id) +
          '">' +
          escapeHtml(t.label) +
          " (" +
          count +
          ")</button>"
      );
    });
    els.vocabThemeFilters.innerHTML = chips.join("");
  }

  function renderVocab() {
    if (!els.vocabGrid) return;
    const q = state.vocabQuery.trim().toLowerCase();
    const qNorm = C.normalizeGerman(q);

    const list = VOCAB.filter((item) => {
      if (state.vocabLevel !== "all" && item.level !== state.vocabLevel) return false;
      if (state.vocabTheme !== "all" && item.theme !== state.vocabTheme) return false;
      if (state.vocabArt !== "all") {
        const kind = item.art || item.pos;
        if (kind !== state.vocabArt) return false;
      }
      if (q) {
        const hay =
          ((item.art || "") +
            " " +
            item.word +
            " " +
            (item.plural || "") +
            " " +
            (item.comp || "") +
            " " +
            (item.sup || "") +
            " " +
            item.en).toLowerCase();
        if (!hay.includes(q) && !C.normalizeGerman(hay).includes(qNorm)) return false;
      }
      return true;
    });

    const derCount = list.filter((x) => x.art === "der").length;
    const dieCount = list.filter((x) => x.art === "die").length;
    const dasCount = list.filter((x) => x.art === "das").length;
    const adjAdvCount = list.filter((x) => !x.art).length;
    els.vocabSubtitle.textContent =
      "Showing " +
      list.length +
      " of " +
      VOCAB.length +
      " words (" +
      derCount +
      " der · " +
      dieCount +
      " die · " +
      dasCount +
      " das · " +
      adjAdvCount +
      " adj/adv).";

    els.vocabGrid.classList.toggle("is-quiz-mode", state.vocabQuizArticles);

    if (list.length === 0) {
      els.vocabGrid.innerHTML =
        '<div class="empty-state">No vocabulary words match this combination of CEFR level, theme, and filter. Try switching to <strong>All Levels</strong> or <strong>All Themes</strong>.</div>';
      if (els.vocabLoadMore) els.vocabLoadMore.hidden = true;
      return;
    }

    const visible = list.slice(0, state.vocabPageSize);
    const remaining = list.length - visible.length;

    els.vocabGrid.innerHTML = visible
      .map((item) => {
        const themeObj = VOCAB_THEME_MAP.get(item.theme);
        const isNoun = Boolean(item.art);
        const badgeKind = isNoun ? item.art : item.pos || "adj";
        const speakText = isNoun
          ? item.plural
            ? item.art + " " + item.word + ". " + item.plural.split(" / ")[0]
            : item.art + " " + item.word
          : item.word;

        let bottomLabel = "Plural";
        let bottomValHtml = "";

        if (isNoun) {
          bottomValHtml = item.plural
            ? '<span class="vocab-plural-val">' +
              escapeHtml(item.plural) +
              (item.pluralNote ? ' <span class="stam-sub">(' + escapeHtml(item.pluralNote) + ")</span>" : "") +
              "</span>"
            : '<span class="vocab-plural-val is-uncountable">' +
              escapeHtml(item.pluralNote || "singular only") +
              "</span>";
        } else if (badgeKind === "adj") {
          bottomLabel = "Comparison";
          const parts = [];
          if (item.comp) parts.push(item.comp);
          if (item.sup) parts.push(item.sup);
          bottomValHtml =
            '<span class="vocab-plural-val">' +
            escapeHtml(parts.length ? parts.join(" · ") : item.note || "invariable") +
            "</span>";
        } else {
          bottomLabel = "Usage";
          bottomValHtml =
            '<span class="vocab-plural-val is-uncountable">' +
            escapeHtml(item.note || "adverb / connector") +
            "</span>";
        }

        return (
          '<article class="vocab-card" data-has-article="' +
          (isNoun ? "true" : "false") +
          '" data-vocab-speak="' +
          escapeHtml(speakText) +
          '" title="Click to hear German pronunciation">' +
          '<div class="vocab-card-top">' +
          '<div class="vocab-word-line">' +
          '<span class="vocab-art-badge is-' +
          badgeKind +
          '"><span class="art-text">' +
          badgeKind +
          "</span></span>" +
          '<span class="vocab-word">' +
          escapeHtml(item.word) +
          "</span>" +
          "</div>" +
          '<span class="pill pill-level">' +
          escapeHtml(item.level) +
          "</span>" +
          "</div>" +
          '<div class="vocab-en">' +
          escapeHtml(item.en) +
          "</div>" +
          '<div class="vocab-plural-row">' +
          '<span class="vocab-plural-label">' +
          bottomLabel +
          "</span>" +
          bottomValHtml +
          "</div>" +
          '<div class="vocab-card-meta">' +
          "<span>" +
          escapeHtml(themeObj ? themeObj.label + " · " + themeObj.de : item.theme) +
          "</span>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    if (els.vocabLoadMore) {
      els.vocabLoadMore.hidden = remaining <= 0;
      if (remaining > 0) {
        els.vocabLoadMoreBtn.textContent = "Show more words (" + remaining + " remaining)";
      }
    }
  }

  // =========================================================================
  // Saved & Browse Library
  // =========================================================================
  function updateSavedBadge() {
    els.savedCountBadge.textContent = String(state.saved.length);
  }

  function toggleSaveCurrentVerb() {
    const verb = state.currentVerb;
    if (!verb || verb.isCustom) return;
    const idx = state.saved.indexOf(verb.inf);
    if (idx >= 0) {
      state.saved.splice(idx, 1);
      showToast('Removed "' + verb.inf + '" from Saved');
    } else {
      state.saved.unshift(verb.inf);
      showToast('Saved "' + verb.inf + '"');
    }
    saveJson(STORAGE_KEYS.saved, state.saved);
    updateSavedBadge();
    renderConjugationView();
  }

  function renderLibrary() {
    const f = state.libraryFilter;
    const q = state.libraryQuery.trim().toLowerCase();
    const qNorm = C.normalizeGerman(q);

    let list = VERBS.filter((v) => {
      if (f === "saved") return state.saved.includes(v.inf);
      if (f === "all") return true;
      if (f === "A1" || f === "A2" || f === "B1" || f === "B2" || f === "C1" || f === "C2") return v.level === f;
      if (f === "strong") return v.type === "strong" || v.type === "irregular" || v.type === "mixed" || v.type === "modal";
      if (f === "weak") return v.type === "weak";
      if (f === "sep") return Boolean(v.sep);
      if (f === "refl") return Boolean(v.refl);
      if (f === "sein") return v.aux === "sein" || v.aux === "both";
      if (f === "dat") return v.gov === "Dat";
      return true;
    });

    if (q) {
      list = list.filter(
        (v) =>
          v.inf.toLowerCase().includes(q) ||
          C.normalizeGerman(v.inf).includes(qNorm) ||
          v.en.toLowerCase().includes(q)
      );
    }

    els.librarySubtitle.textContent =
      "Showing " + list.length + " of " + VERBS.length + " curated German verbs.";

    if (list.length === 0) {
      els.libraryGrid.innerHTML =
        '<div class="empty-state">' +
        (f === "saved" && !q
          ? "You have no saved verbs yet. Star any verb in the Conjugator to build your personal study list!"
          : "No verbs match this filter.") +
        "</div>";
      return;
    }

    els.libraryGrid.innerHTML = list
      .map((v) => {
        const conj = C.conjugate(v);
        const pp = conj.principalParts;
        return (
          '<button type="button" class="lib-card" data-lib-verb="' +
          escapeHtml(v.inf) +
          '">' +
          '<div class="lib-card-top">' +
          '<span class="lib-verb">' +
          formatSplitInf(conj.displaySplit, "") +
          "</span>" +
          '<span class="pill pill-level">' +
          escapeHtml(v.level) +
          "</span>" +
          "</div>" +
          '<span class="lib-en">' +
          escapeHtml(v.en) +
          "</span>" +
          '<span class="lib-parts">' +
          escapeHtml(pp.praesEr + " · " + pp.praetEr + " · " + pp.partizip2) +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  // =========================================================================
  // Quick Drill Mode
  // =========================================================================
  function getDrillPool() {
    const mode = els.drillPoolSelect.value;
    let pool = VERBS.filter((v) => !v.impersonal);
    if (mode === "a1a2") pool = pool.filter((v) => v.level === "A1" || v.level === "A2");
    else if (mode === "strong") pool = pool.filter((v) => v.type === "strong" || v.type === "irregular" || v.type === "mixed");
    else if (mode === "sep") pool = pool.filter((v) => Boolean(v.sep));
    else if (mode === "dat") pool = pool.filter((v) => v.gov === "Dat");
    else if (mode === "saved") {
      const savedPool = pool.filter((v) => state.saved.includes(v.inf));
      if (savedPool.length > 0) pool = savedPool;
    }
    return pool;
  }

  function getDrillTenseIds() {
    const t = els.drillTenseSelect.value;
    if (t === "core") return ["praes", "praet", "perf", "konj2"];
    if (t === "all12") return ["plusq", "praet", "perf", "praes", "fut1", "fut2", "konj1praes", "konj1perf", "konj1fut1", "konj1fut2", "konj2", "konj2perf"];
    return [t];
  }

  function nextDrillQuestion() {
    const pool = getDrillPool();
    const tenseIds = getDrillTenseIds();
    const verb = pool[Math.floor(Math.random() * pool.length)];
    const tenseId = tenseIds[Math.floor(Math.random() * tenseIds.length)];
    const conj = C.conjugate(verb);
    const tense = conj.tenses.find((t) => t.id === tenseId);
    const row = tense.rows[Math.floor(Math.random() * tense.rows.length)];

    const accepted = new Set();
    accepted.add(row.text.trim().toLowerCase());
    if (row.altKonj2) {
      accepted.add(row.altKonj2.trim().toLowerCase());
    }

    state.drill.current = {
      verb: verb,
      tense: tense,
      row: row,
      accepted: accepted,
      displayAnswer: row.text
    };
    state.drill.answered = false;

    els.drillTenseBadge.textContent = tense.code;
    els.drillTenseEn.textContent = tense.englishName;
    els.drillInfinitive.innerHTML = formatSplitInf(conj.displaySplit, "");
    els.drillMeaning.textContent = verb.en;
    els.drillPronoun.textContent = row.pronoun.label.split(" / ")[0];
    els.drillAnswerInput.value = "";
    els.drillFeedback.hidden = true;
    els.drillFeedback.className = "drill-feedback";
    els.drillAnswerInput.focus();
  }

  function checkDrillAnswer(e) {
    e.preventDefault();
    const cur = state.drill.current;
    if (!cur) return;
    if (state.drill.answered) {
      nextDrillQuestion();
      return;
    }

    const userVal = els.drillAnswerInput.value.trim().toLowerCase().replace(/\s+/g, " ");
    if (!userVal) return;

    state.drill.answered = true;
    state.drill.total += 1;

    if (cur.accepted.has(userVal)) {
      state.drill.correct += 1;
      state.drill.streak += 1;
      els.drillFeedback.className = "drill-feedback is-correct";
      els.drillFeedback.innerHTML =
        "✓ Richtig! <strong>" +
        escapeHtml(cur.row.pronoun.label.split(" / ")[0] + " " + cur.displayAnswer) +
        "</strong> — press Enter for the next verb.";
    } else {
      state.drill.streak = 0;
      els.drillFeedback.className = "drill-feedback is-wrong";
      els.drillFeedback.innerHTML =
        "✗ Expected: <strong>" +
        escapeHtml(cur.row.pronoun.label.split(" / ")[0] + " " + cur.displayAnswer) +
        "</strong> (you typed: " +
        escapeHtml(userVal) +
        ")";
    }
    els.drillFeedback.hidden = false;
    els.drillStreak.textContent = String(state.drill.streak);
    els.drillScore.textContent = state.drill.correct + " / " + state.drill.total;
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  function syncSearchClearBtn() {
    const hasVal = els.searchInput.value.length > 0;
    els.searchClearBtn.hidden = !hasVal;
    els.searchKbd.hidden = hasVal;
  }

  function bindEvents() {
    els.brandBtn.addEventListener("click", () => switchView("conjugator"));
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    els.randomVerbBtn.addEventListener("click", () => {
      const rand = VERBS[Math.floor(Math.random() * VERBS.length)];
      selectVerb(rand, { updateInput: false });
      els.searchInput.value = "";
      syncSearchClearBtn();
      closeDropdown();
      showToast("Loaded random verb: " + rand.inf);
    });
    els.themeToggleBtn.addEventListener("click", toggleTheme);

    // Search input & top-down dropdown
    els.searchInput.addEventListener("focus", () => openDropdown());
    els.searchInput.addEventListener("input", () => {
      syncSearchClearBtn();
      openDropdown();
    });

    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!state.dropdownOpen) openDropdown();
        else updateDropdownHighlight(state.highlightedIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!state.dropdownOpen) openDropdown();
        else updateDropdownHighlight(state.highlightedIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (state.dropdownOpen && state.highlightedIndex >= 0) {
          selectSuggestion(state.highlightedIndex);
        } else if (state.suggestions.length > 0) {
          selectSuggestion(0);
        }
      } else if (e.key === "Escape") {
        closeDropdown();
        els.searchInput.blur();
      }
    });

    els.searchClearBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      syncSearchClearBtn();
      els.searchInput.focus();
      openDropdown();
    });

    els.suggestionsMenu.addEventListener("mousedown", (e) => {
      const li = e.target.closest(".suggestion-item");
      if (!li) return;
      e.preventDefault();
      selectSuggestion(Number(li.dataset.idx));
    });

    els.suggestionsMenu.addEventListener("mousemove", (e) => {
      const li = e.target.closest(".suggestion-item");
      if (!li) return;
      const idx = Number(li.dataset.idx);
      if (idx !== state.highlightedIndex) {
        updateDropdownHighlight(idx);
      }
    });

    document.addEventListener("click", (e) => {
      if (state.dropdownOpen && !els.searchBoxWrap.contains(e.target)) {
        closeDropdown();
      }
    });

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
      if (v) {
        selectVerb(v, { updateInput: false });
        els.searchInput.value = "";
        syncSearchClearBtn();
      }
    });

    els.speakVerbBtn.addEventListener("click", () => {
      const conj = C.conjugate(state.currentVerb);
      speakGerman(conj.principalParts.infinitiv);
    });

    els.auxSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-aux]");
      if (!btn) return;
      state.selectedAux = btn.dataset.aux;
      renderConjugationView();
    });

    els.saveVerbBtn.addEventListener("click", toggleSaveCurrentVerb);

    els.copyPartsBtn.addEventListener("click", () => {
      const conj = C.conjugate(state.currentVerb, { aux: state.selectedAux });
      const pp = conj.principalParts;
      const line =
        pp.infinitiv +
        " (" +
        state.currentVerb.en +
        ") — Präsens: " +
        pp.praesEr +
        " | Präteritum: " +
        pp.praetEr +
        " | Partizip II: " +
        pp.partizip2 +
        " (" +
        pp.hilfsverb +
        ")";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(line).then(() => showToast("Copied Stammformen to clipboard"));
      } else {
        showToast(line);
      }
    });

    els.tlPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.tenseGroup = pill.dataset.group;
        els.tlPills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderConjugationView();
      });
    });

    els.toggleKonjAlt.checked = state.showKonjAlt;
    els.toggleHighlight.checked = state.highlightParts;
    els.layoutBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.layout === state.layout));

    els.toggleKonjAlt.addEventListener("change", () => {
      state.showKonjAlt = els.toggleKonjAlt.checked;
      savePrefs();
      renderConjugationView();
    });

    els.toggleHighlight.addEventListener("change", () => {
      state.highlightParts = els.toggleHighlight.checked;
      savePrefs();
      renderConjugationView();
    });

    els.layoutBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        els.layoutBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        savePrefs();
        renderConjugationView();
      });
    });

    // Click-to-pronounce & jump links delegated on verbStage
    document.getElementById("verbStage").addEventListener("click", (e) => {
      if (e.target.closest("#openGuideForVerbBtn")) {
        els.ppInput.value = state.currentVerb ? state.currentVerb.inf : "arbeiten";
        switchView("guide");
        return;
      }
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) {
        const target = VERB_BY_INF.get(jumpBtn.dataset.jumpVerb.toLowerCase());
        if (target) selectVerb(target, { updateInput: true });
        return;
      }
      const speakTarget = e.target.closest("[data-speak]");
      if (!speakTarget) return;
      speakGerman(speakTarget.dataset.speak, speakTarget);
    });

    // Grammar Guide interactions
    els.ppInput.addEventListener("input", () => renderPartizipAnalyzer(els.ppInput.value));
    els.ppUseCurrentBtn.addEventListener("click", () => {
      const inf = state.currentVerb ? state.currentVerb.inf : "arbeiten";
      els.ppInput.value = inf;
      renderPartizipAnalyzer(inf);
    });
    els.ppSamples.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pp-sample]");
      if (!btn) return;
      els.ppInput.value = btn.dataset.ppSample;
      renderPartizipAnalyzer(btn.dataset.ppSample);
    });
    els.views.guide.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) {
        const target = VERB_BY_INF.get(jumpBtn.dataset.jumpVerb.toLowerCase());
        if (target) selectVerb(target, { updateInput: true });
        return;
      }
      const speakEl = e.target.closest("[data-guide-speak]");
      if (speakEl) speakGerman(speakEl.dataset.guideSpeak, speakEl);
    });

    // Vocabulary controls
    els.vocabLevelFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vocab-level]");
      if (!btn) return;
      state.vocabLevel = btn.dataset.vocabLevel;
      state.vocabPageSize = 120;
      els.vocabLevelFilters.querySelectorAll("[data-vocab-level]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderVocab();
    });

    els.vocabArtFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vocab-art]");
      if (!btn) return;
      state.vocabArt = btn.dataset.vocabArt;
      state.vocabPageSize = 120;
      els.vocabArtFilters.querySelectorAll("[data-vocab-art]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderVocab();
    });

    els.vocabThemeFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vocab-theme]");
      if (!btn) return;
      state.vocabTheme = btn.dataset.vocabTheme;
      state.vocabPageSize = 120;
      renderVocabThemes();
      renderVocab();
    });

    els.vocabSearchInput.addEventListener("input", () => {
      state.vocabQuery = els.vocabSearchInput.value;
      state.vocabPageSize = 120;
      renderVocab();
    });

    els.vocabLoadMoreBtn.addEventListener("click", () => {
      state.vocabPageSize += 180;
      renderVocab();
    });

    els.vocabQuizArticles.addEventListener("change", () => {
      state.vocabQuizArticles = els.vocabQuizArticles.checked;
      renderVocab();
    });

    els.vocabGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".vocab-card");
      if (!card) return;
      if (state.vocabQuizArticles) {
        card.classList.toggle("is-revealed");
      }
      if (card.dataset.vocabSpeak) {
        speakGerman(card.dataset.vocabSpeak, card);
      }
    });

    // Library controls
    els.libraryFilters.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-filter]");
      if (!chip) return;
      state.libraryFilter = chip.dataset.filter;
      els.libraryFilters.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderLibrary();
    });

    els.libraryFilterInput.addEventListener("input", () => {
      state.libraryQuery = els.libraryFilterInput.value;
      renderLibrary();
    });

    els.libraryGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-lib-verb]");
      if (!card) return;
      const v = VERB_BY_INF.get(card.dataset.libVerb.toLowerCase());
      if (v) selectVerb(v, { updateInput: true });
    });

    // Drill controls
    els.drillForm.addEventListener("submit", checkDrillAnswer);
    els.drillNextBtn.addEventListener("click", nextDrillQuestion);
    els.drillPoolSelect.addEventListener("change", nextDrillQuestion);
    els.drillTenseSelect.addEventListener("change", nextDrillQuestion);

    els.drillUmlautBar.addEventListener("click", (e) => {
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
      const reveal = ans.slice(0, Math.max(2, Math.ceil(ans.length / 2))) + "…";
      els.drillFeedback.className = "drill-feedback is-hint";
      els.drillFeedback.innerHTML =
        "Hint: starts with <strong>" +
        escapeHtml(reveal) +
        "</strong> (" +
        escapeHtml(cur.tense.formula) +
        ")";
      els.drillFeedback.hidden = false;
      els.drillAnswerInput.focus();
    });

    els.drillInspectBtn.addEventListener("click", () => {
      if (state.drill.current) {
        selectVerb(state.drill.current.verb, { updateInput: true });
      }
    });
  }

  function savePrefs() {
    saveJson(STORAGE_KEYS.prefs, {
      showKonjAlt: state.showKonjAlt,
      highlightParts: state.highlightParts,
      layout: state.layout
    });
  }

  // =========================================================================
  // Initialize
  // =========================================================================
  initTheme();
  updateSavedBadge();
  bindEvents();
  renderQuickChips();
  renderConjugationView();
})();
