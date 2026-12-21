/**
 * Vervoeg — Interactive UI Controller
 * Handles live top-down autocomplete dropdown, keyboard navigation,
 * chronological tense rendering, auxiliary switching, Dutch TTS pronunciation,
 * bookmarks, browse library, and Quick Drill mode.
 */
(function () {
  "use strict";

  const VERBS = window.DUTCH_VERBS || [];
  const C = window.DutchConjugator;
  const EXTRAS = window.DutchLearnerExtras;
  const VOCAB = window.DUTCH_VOCAB || [];
  const VOCAB_THEMES = window.DUTCH_VOCAB_THEMES || [];
  const VOCAB_THEME_MAP = new Map(VOCAB_THEMES.map((t) => [t.id, t]));
  const SEARCH_INDEX = C.buildSearchIndex(VERBS);
  const VERB_BY_INF = new Map(VERBS.map((v) => [v.inf.toLowerCase(), v]));

  const STARTER_VERBS = [
    "spreken",
    "zijn",
    "hebben",
    "gaan",
    "komen",
    "werken",
    "opbellen",
    "lopen",
    "zich aankleden",
    "worden"
  ];

  const STORAGE_KEYS = {
    saved: "vervoeg_saved_v1",
    recent: "vervoeg_recent_v1",
    theme: "studio_theme_v1",
    prefs: "vervoeg_prefs_v1"
  };

  // Application state
  const state = {
    activeView: "conjugator",
    currentVerb: VERB_BY_INF.get("spreken") || VERBS[0],
    selectedAux: null, // "hebben" | "zijn" | null (default)
    tenseGroup: "all", // "all" | "past" | "present" | "future" | "conditional"
    layout: "cards",   // "cards" | "table"
    showInversion: true,
    highlightParts: true,
    saved: loadJson(STORAGE_KEYS.saved, ["zijn", "hebben", "spreken", "opbellen"]),
    recent: loadJson(STORAGE_KEYS.recent, []),
    // Dropdown state
    dropdownOpen: false,
    suggestions: [],
    highlightedIndex: -1,
    // Library state
    libraryFilter: "saved",
    libraryQuery: "",
    // Vocabulary state
    vocabLevel: "all",
    vocabTheme: "all",
    vocabArt: "all",
    vocabQuery: "",
    vocabQuizArticles: false,
    vocabPageSize: 120,
    // Drill state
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
  if (typeof savedPrefs.showInversion === "boolean") state.showInversion = savedPrefs.showInversion;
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
    toggleInversion: document.getElementById("toggleInversion"),
    toggleHighlight: document.getElementById("toggleHighlight"),
    layoutBtns: document.querySelectorAll("[data-layout]"),
    highlightLegend: document.getElementById("highlightLegend"),
    tensesContainer: document.getElementById("tensesContainer"),
    wordOrderGrid: document.getElementById("wordOrderGrid"),
    extraFormsCard: document.getElementById("extraFormsCard"),
    extraExamplesCard: document.getElementById("extraExamplesCard"),

    kofInput: document.getElementById("kofInput"),
    kofUseCurrentBtn: document.getElementById("kofUseCurrentBtn"),
    kofSamples: document.getElementById("kofSamples"),
    kofResult: document.getElementById("kofResult"),

    vocabSubtitle: document.getElementById("vocabSubtitle"),
    vocabQuizArticles: document.getElementById("vocabQuizArticles"),
    vocabSearchInput: document.getElementById("vocabSearchInput"),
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
    drillForm: document.getElementById("drillForm"),
    drillPronoun: document.getElementById("drillPronoun"),
    drillAnswerInput: document.getElementById("drillAnswerInput"),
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

  function speakDutch(text, rowEl) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech synthesis is not available in this browser.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "nl-NL";
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const nlVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("nl"));
      if (nlVoice) utter.voice = nlVoice;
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
    const stored = loadJson(STORAGE_KEYS.theme, null) || loadJson("vervoeg_theme_v1", null);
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
      if (!els.kofInput.value.trim() && state.currentVerb) {
        els.kofInput.value = state.currentVerb.inf;
      }
      renderKofschipAnalyzer(els.kofInput.value || (state.currentVerb ? state.currentVerb.inf : "werken"));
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
      // Show recent + starter suggestions when user clicks/focuses the empty search bar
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
        header: state.recent.length ? "Recent & Popular Dutch Verbs" : "Popular Dutch Verbs to Try",
        meta: VERBS.length + " verbs indexed",
        items: picked
      };
    }

    const matches = C.searchVerbs(SEARCH_INDEX, trimmed, 10);
    const items = matches.slice();

    // Check if an exact infinitive match exists; if not and input looks like a Dutch verb, add live auto-conjugate option
    const exactExists = items.some(
      (m) => m.conj.cleanInf.toLowerCase() === trimmed.toLowerCase() || m.verb.inf.toLowerCase() === trimmed.toLowerCase()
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
        ? 'Not in curated dictionary — auto-conjugate available'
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
        '<li class="suggestions-empty">No matching verb found. Try typing a Dutch infinitive ending in <strong>-en</strong>, a past tense like <strong>kwam</strong>, or an English meaning like <strong>speak</strong>.</li>';
      return;
    }

    const html = state.suggestions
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
          if (v.refl) pills.push('<span class="pill pill-refl">zich</span>');
          if (v.aux === "zijn") pills.push('<span class="pill pill-zijn">zijn</span>');
          else if (v.aux === "both") pills.push('<span class="pill pill-zijn">heb/zijn</span>');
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

    els.suggestionsMenu.innerHTML = html;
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
      if (active) {
        row.scrollIntoView({ block: "nearest" });
      }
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
    state.selectedAux = null; // Reset to verb's default auxiliary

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
    if (verb.sep) badges.push('<span class="pill pill-sep">Separable (' + escapeHtml(verb.sep) + "-)</span>");
    if (verb.insep) badges.push('<span class="pill pill-level">Inseparable prefix</span>');
    if (verb.refl) badges.push('<span class="pill pill-refl">Reflexive (zich)</span>');
    if (verb.aux === "zijn") badges.push('<span class="pill pill-zijn">Auxiliary: zijn</span>');
    else if (verb.aux === "both") badges.push('<span class="pill pill-zijn">Auxiliary: hebben / zijn</span>');
    else if (!verb.noCompound) badges.push('<span class="pill pill-level">Auxiliary: hebben</span>');
    if (verb.impersonal) badges.push('<span class="pill pill-level">Usually impersonal (het)</span>');
    if (verb.isCustom) badges.push('<span class="pill pill-custom">Auto-conjugated</span>');
    els.verbBadges.innerHTML = badges.join("");

    // Auxiliary switcher (only for dual-aux verbs like lopen, rijden, reizen, vergeten)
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

    // 2. Principal Parts Strip (Stamtijden)
    const pp = data.principalParts;
    els.stamtijdenStrip.innerHTML =
      '<div class="stam-cell"><span class="stam-label">Infinitief</span><span class="stam-value">' +
      escapeHtml(pp.infinitief) +
      '</span><span class="stam-sub">' +
      escapeHtml(pp.teInfinitief) +
      "</span></div>" +
      '<div class="stam-cell"><span class="stam-label">Stam (ik-vorm)</span><span class="stam-value">' +
      escapeHtml(pp.stam) +
      '</span><span class="stam-sub">present singular stem</span></div>' +
      '<div class="stam-cell"><span class="stam-label">O.V.T. (Simple Past)</span><span class="stam-value">' +
      escapeHtml(pp.ovtSg) +
      '</span><span class="stam-sub">pl: ' +
      escapeHtml(pp.ovtPl) +
      "</span></div>" +
      '<div class="stam-cell"><span class="stam-label">Voltooid deelwoord</span><span class="stam-value">' +
      escapeHtml(pp.voltooidDeelwoord) +
      '</span><span class="stam-sub">past participle</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Hulpwerkwoord</span><span class="stam-value">' +
      escapeHtml(pp.hulpwerkwoord) +
      '</span><span class="stam-sub">' +
      (verb.aux === "both" ? "active: " + data.activeAux : "perfect auxiliary") +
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
        '<button type="button" class="grammar-guide-link" id="openGuideForVerbBtn">Explore this rule in the Visual Grammar Guide →</button>';
    } else {
      els.grammarNotes.hidden = true;
    }

    // 3b. Fixed Prepositions & Often Confused With Strip (#3)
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

    // 5b. Real-Life Word Order Patterns (#2)
    renderWordOrderPatterns(verb, data);

    // 6. Extra Forms & Context Examples
    renderExtras(data);
  }

  function renderCardsView(tenses) {
    const phases = [
      { id: "past", title: "Past · Verleden Tijd" },
      { id: "present", title: "Present · Tegenwoordige Tijd" },
      { id: "future", title: "Future · Toekomende Tijd" },
      { id: "conditional", title: "Conditional · Verleden Toekomende Tijd" }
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
          "</div>" +
          '<span class="tense-english">' +
          escapeHtml(tense.englishName) +
          "</span>" +
          "</div>" +
          '<div class="tense-dutch-name">' +
          escapeHtml(tense.dutchName) +
          "</div>" +
          '<div class="tense-formula">' +
          escapeHtml(tense.formula) +
          "</div>" +
          "</div>";

        if (tense.disabled) {
          html +=
            '<div class="tense-disabled-msg">Not used for <strong>zullen</strong>, because <em>zullen</em> is itself the auxiliary that builds future &amp; conditional tenses.</div>';
        } else {
          html += '<div class="conj-rows">';
          tense.rows.forEach((row) => {
            const spokenPhrase = row.pronoun.label.split(" / ")[0] + " " + row.text.split(" / ")[0];
            const invHtml =
              state.showInversion && row.inversion
                ? '<span class="conj-inversion" title="Question / inversion order">' +
                  escapeHtml(row.inversion) +
                  "</span>"
                : "";
            html +=
              '<div class="conj-row" data-speak="' +
              escapeHtml(spokenPhrase) +
              '" title="Click to hear pronunciation">' +
              '<span class="conj-pronoun">' +
              escapeHtml(row.pronoun.label) +
              "</span>" +
              '<div class="conj-form-col">' +
              '<span class="conj-form">' +
              renderSegmentsHtml(row.segments) +
              "</span>" +
              invHtml +
              "</div>" +
              '<span class="row-speak-hint">' +
              speakerSvg +
              "</span>" +
              "</div>";
          });
          html += "</div>";
        }
        html += "</article>";
      });
      html += "</div></section>";
    });

    els.tensesContainer.innerHTML = html;
  }

  function renderMatrixView(tenses) {
    const activeTenses = tenses.filter((t) => !t.disabled);
    if (activeTenses.length === 0) {
      els.tensesContainer.innerHTML =
        '<div class="empty-state">No compound forms apply to <strong>zullen</strong> in this filter. Switch to <em>All Tenses</em> or <em>Present / Past</em>.</div>';
      return;
    }

    let html = '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Pronoun</th>';
    activeTenses.forEach((t) => {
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
      activeTenses.forEach((t) => {
        const row = t.rows[rowIdx];
        const spokenPhrase = p.label.split(" / ")[0] + " " + row.text.split(" / ")[0];
        const invHtml =
          state.showInversion && row.inversion
            ? '<div style="margin-top:4px"><span class="conj-inversion">' + escapeHtml(row.inversion) + "</span></div>"
            : "";
        html +=
          '<td class="matrix-cell" data-speak="' +
          escapeHtml(spokenPhrase) +
          '" title="Click to hear">' +
          renderSegmentsHtml(row.segments) +
          invHtml +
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
        '<div class="meta-card-head"><h3 class="meta-card-title">Common Prepositions</h3><span class="extra-card-sub">Click to listen</span></div>' +
        '<div class="prep-list">' +
        preps
          .map(
            (p) =>
              '<div class="prep-row" data-speak="' +
              escapeHtml(p.ex) +
              '" title="Click to hear Dutch example">' +
              '<div class="prep-top">' +
              '<span class="prep-combo">' +
              escapeHtml(data.principalParts.infinitief) +
              ' <span class="prep-badge">' +
              escapeHtml(p.prep) +
              "</span></span>" +
              '<span class="prep-en">— ' +
              escapeHtml(p.en) +
              "</span>" +
              "</div>" +
              '<span class="prep-ex">“' +
              escapeHtml(p.ex) +
              "”</span>" +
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
          '" title="Click to hear in Dutch">' +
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

  function renderKofschipAnalyzer(rawInput) {
    if (!EXTRAS || !els.kofResult) return;
    const res = EXTRAS.analyzeKofschip(rawInput, VERB_BY_INF);
    if (!res) {
      els.kofResult.innerHTML = '<div class="kof-verdict">Type any Dutch infinitive above (e.g. <strong>werken</strong>, <strong>leven</strong>, <strong>reizen</strong>) to see the rule step by step.</div>';
      return;
    }
    if (res.error) {
      els.kofResult.innerHTML = '<div class="kof-verdict">' + escapeHtml(res.error) + "</div>";
      return;
    }

    const tiles = [
      { ch: "t", c: true },
      { ch: "e", c: false },
      { ch: "x", c: true },
      { ch: "f", c: true },
      { ch: "o", c: false },
      { ch: "k", c: true },
      { ch: "s", c: true },
      { ch: "ch", c: true },
      { ch: "a", c: false },
      { ch: "a", c: false },
      { ch: "p", c: true }
    ];

    const stemPrefix = res.rawStem.slice(0, res.rawStem.length - res.lastSound.length);
    const tileHtml = tiles
      .map((tile) => {
        const isHit = tile.c && tile.ch === res.lastSound;
        return (
          '<span class="kof-tile ' +
          (tile.c ? "is-consonant" : "is-vowel") +
          (isHit ? " is-hit" : "") +
          '">' +
          tile.ch +
          "</span>"
        );
      })
      .join("");

    let verdictClass = "kof-verdict";
    let verdictHtml = "";

    if (!res.isWeak && !res.isMixed) {
      verdictClass += " is-strong";
      verdictHtml =
        "<strong>Heads up — '" +
        escapeHtml(res.verb.inf) +
        "' is a " +
        escapeHtml(res.verb.type) +
        " verb!</strong> The <em>'t ex-fokschaap</em> rule only applies to regular (weak) verbs. Strong/irregular verbs change their vowel instead: <strong>" +
        escapeHtml(res.ovtSg + " / " + res.ovtPl) +
        "</strong> → <strong>" +
        escapeHtml(res.pp) +
        '</strong>. <button type="button" class="grammar-guide-link" data-jump-verb="' +
        escapeHtml(res.verb.inf) +
        '" style="margin-left:6px">Open full table →</button>';
    } else {
      if (res.inKofschip) verdictClass += " is-hit";
      const suffixText = res.inKofschip ? "-te / -ten / -t" : "-de / -den / -d";
      const devoiceTip = res.devoiced
        ? " <strong>Watch out!</strong> Even though the present ik-form changes to <code>" +
          escapeHtml(res.conj.stem) +
          "</code>, you ALWAYS test the raw infinitive letter <code>" +
          escapeHtml(res.lastSound) +
          "</code> — that's why it stays <strong>" +
          escapeHtml(res.ovtSg) +
          "</strong> and <strong>" +
          escapeHtml(res.pp) +
          "</strong>!"
        : "";
      const mixedTip = res.isMixed
        ? " (Note: '" +
          escapeHtml(res.verb.inf) +
          "' is a mixed verb — its past tense follows this rule, while its participle is strong: <strong>" +
          escapeHtml(res.pp) +
          "</strong>.)"
        : "";

      verdictHtml =
        "<strong>" +
        (res.inKofschip ? "✓ Match!" : "✗ Not in 't ex-fokschaap") +
        "</strong> The raw stem ends in <strong>'" +
        escapeHtml(res.lastSound) +
        "'</strong> → use <strong>" +
        suffixText +
        "</strong>: <strong>" +
        escapeHtml(res.ovtSg + " / " + res.ovtPl) +
        "</strong> and <strong>" +
        escapeHtml(res.pp) +
        "</strong>." +
        devoiceTip +
        mixedTip;
    }

    els.kofResult.innerHTML =
      '<div class="kof-steps-row">' +
      '<div class="kof-step-box"><span class="kof-step-label">1. Infinitive (base)</span><span class="kof-step-val">' +
      escapeHtml(res.baseInf) +
      "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">2. Drop -en → Check last letter</span><span class="kof-step-val">' +
      escapeHtml(stemPrefix) +
      '<span class="kof-letter-box' +
      (res.inKofschip ? "" : " is-miss") +
      '">' +
      escapeHtml(res.lastSound) +
      "</span></span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">3. Past &amp; Participle</span><span class="kof-step-val">' +
      escapeHtml(res.ovtSg) +
      " · " +
      escapeHtml(res.pp) +
      "</span></div>" +
      "</div>" +
      '<div class="kof-strip-label">Check the consonants in <strong>\'t ex-fokschaap</strong> (ignore the faded vowels):</div>' +
      '<div class="kof-tiles">' +
      tileHtml +
      "</div>" +
      '<div class="' +
      verdictClass +
      '">' +
      verdictHtml +
      "</div>";
  }

  function renderExtras(data) {
    const pp = data.principalParts;
    const imp = data.imperative;

    els.extraFormsCard.innerHTML =
      '<h3 class="extra-card-title">Imperative &amp; Non-Finite Forms <span class="extra-card-sub">Gebiedende wijs &amp; deelwoorden</span></h3>' +
      '<div class="extra-list">' +
      buildExtraRow("Imperative (informal)", imp.singular) +
      buildExtraRow("Imperative (polite u)", imp.polite) +
      buildExtraRow("te + infinitief", pp.teInfinitief) +
      buildExtraRow("Onvoltooid deelwoord (present part.)", pp.onvoltooidDeelwoord) +
      buildExtraRow("Voltooid deelwoord (past part.)", pp.voltooidDeelwoord) +
      "</div>";

    const ex = data.examples;
    const exRows = [
      { tag: "O.T.T.", text: ex.ott },
      { tag: "O.V.T.", text: ex.ovt },
      { tag: "V.T.T.", text: ex.vtt },
      { tag: "Future", text: ex.fut }
    ].filter((r) => r.text);

    els.extraExamplesCard.innerHTML =
      '<h3 class="extra-card-title">Examples in Context <span class="extra-card-sub">Click any sentence to listen</span></h3>' +
      '<div class="extra-list">' +
      exRows
        .map(
          (r) =>
            '<div class="example-item" data-speak="' +
            escapeHtml(r.text) +
            '" title="Click to listen in Dutch">' +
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
      '<div class="future-note-title">Good to know about talking about the future</div>' +
      '<ol class="future-note-list">' +
      '<li>Usually in Dutch, the <strong>present simple (O.T.T.)</strong> is used in a sentence about the future — e.g. <span class="future-note-ex" data-speak="Volgend jaar spreek jij vloeiend Nederlands." title="Click to listen">Volgend jaar spreek jij vloeiend Nederlands.</span></li>' +
      '<li>Sometimes <strong>gaan</strong> is used instead, which is more colloquial than <em>zullen</em> — e.g. <span class="future-note-ex" data-speak="Jij gaat binnen een jaar vloeiend Nederlands spreken." title="Click to listen">Jij gaat binnen een jaar vloeiend Nederlands spreken.</span></li>' +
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
  // Vocabulary Lists (CEFR & Themes, de/het & Plurals)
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
            (item.infl || "") +
            " " +
            (item.comp || "") +
            " " +
            item.en).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const deCount = list.filter((x) => x.art === "de").length;
    const hetCount = list.filter((x) => x.art === "het").length;
    const adjAdvCount = list.filter((x) => !x.art).length;
    els.vocabSubtitle.textContent =
      "Showing " +
      list.length +
      " of " +
      VOCAB.length +
      " words (" +
      deCount +
      " de · " +
      hetCount +
      " het · " +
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
          bottomLabel = "Forms";
          const parts = [];
          if (item.infl) parts.push(item.infl);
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
          '" title="Click to hear Dutch pronunciation">' +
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
          escapeHtml(themeObj ? themeObj.label + " · " + themeObj.nl : item.theme) +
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

    let list = VERBS.filter((v) => {
      if (f === "saved") return state.saved.includes(v.inf);
      if (f === "all") return true;
      if (f === "A1" || f === "A2" || f === "B1" || f === "B2" || f === "C1" || f === "C2") return v.level === f;
      if (f === "strong") return v.type === "strong" || v.type === "irregular" || v.type === "mixed" || v.type === "modal";
      if (f === "weak") return v.type === "weak";
      if (f === "sep") return Boolean(v.sep);
      if (f === "refl") return Boolean(v.refl);
      if (f === "zijn") return v.aux === "zijn" || v.aux === "both";
      return true;
    });

    if (q) {
      list = list.filter((v) => v.inf.toLowerCase().includes(q) || v.en.toLowerCase().includes(q));
    }

    els.librarySubtitle.textContent =
      "Showing " + list.length + " of " + VERBS.length + " curated Dutch verbs.";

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
          escapeHtml(pp.stam + " · " + pp.ovtSg + " · " + pp.voltooidDeelwoord) +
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
    let pool = VERBS.filter((v) => !v.noCompound && !v.impersonal);
    if (mode === "a1a2") pool = pool.filter((v) => v.level === "A1" || v.level === "A2");
    else if (mode === "strong") pool = pool.filter((v) => v.type === "strong" || v.type === "irregular" || v.type === "mixed");
    else if (mode === "sep") pool = pool.filter((v) => Boolean(v.sep));
    else if (mode === "saved") {
      const savedPool = pool.filter((v) => state.saved.includes(v.inf));
      if (savedPool.length > 0) pool = savedPool;
    }
    return pool;
  }

  function getDrillTenseIds() {
    const t = els.drillTenseSelect.value;
    if (t === "core") return ["ott", "ovt", "vtt", "ottt"];
    if (t === "all8") return ["vvt", "ovt", "vtt", "ott", "ottt", "vttt", "ovtt", "vvtt"];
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

    // Accept variants separated by " / " (e.g. "kunt / kan") and also accept both V.T.T.T./V.V.T.T. word orders
    const accepted = new Set();
    const rawVariants = row.text.split(" / ").map((s) => s.trim().toLowerCase());
    rawVariants.forEach((x) => accepted.add(x));
    if (row.text.includes(" / ")) {
      // Handle e.g. "zult / zal werken" -> ["zult werken", "zal werken"]
      const m = row.text.match(/^([^/]+?)\s*\/\s*(\S+)(.*)$/);
      if (m) {
        accepted.add((m[1].trim() + m[3]).trim().toLowerCase());
        accepted.add((m[2].trim() + m[3]).trim().toLowerCase());
      }
    }
    // For V.T.T.T. / V.V.T.T. also allow participle-before-aux order (e.g. "zal gewerkt hebben")
    if ((tenseId === "vttt" || tenseId === "vvtt") && conj.principalParts.voltooidDeelwoord !== "—") {
      const auxInf = conj.activeAux;
      const pp = conj.principalParts.voltooidDeelwoord;
      const needle = " " + auxInf + " " + pp;
      Array.from(accepted).forEach((ans) => {
        if (ans.endsWith(needle)) {
          accepted.add(ans.slice(0, -needle.length) + " " + pp + " " + auxInf);
        }
      });
    }

    state.drill.current = {
      verb: verb,
      tense: tense,
      row: row,
      accepted: accepted,
      displayAnswer: row.text
    };
    state.drill.answered = false;

    els.drillTenseBadge.textContent = tense.code + " · " + tense.dutchName;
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
        "✓ Correct! <strong>" +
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
    // Nav tabs & brand
    els.brandBtn.addEventListener("click", () => switchView("conjugator"));
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    // Random verb & Theme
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
    els.searchInput.addEventListener("focus", () => {
      openDropdown();
    });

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

    // Click / hover inside dropdown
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

    // Close dropdown on outside click
    document.addEventListener("click", (e) => {
      if (state.dropdownOpen && !els.searchBoxWrap.contains(e.target)) {
        closeDropdown();
      }
    });

    // Global keyboard shortcut: "/" to focus search
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") {
        e.preventDefault();
        if (state.activeView !== "conjugator") switchView("conjugator");
        els.searchInput.focus();
        els.searchInput.select();
      }
    });

    // Quick chips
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

    // Hero buttons
    els.speakVerbBtn.addEventListener("click", () => {
      const conj = C.conjugate(state.currentVerb);
      speakDutch(conj.principalParts.infinitief);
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
        pp.infinitief +
        " (" +
        state.currentVerb.en +
        ") — stam: " +
        pp.stam +
        " | O.V.T.: " +
        pp.ovtSg +
        " / " +
        pp.ovtPl +
        " | V.D.: " +
        pp.voltooidDeelwoord +
        " (" +
        pp.hulpwerkwoord +
        ")";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(line).then(() => showToast("Copied principal parts to clipboard"));
      } else {
        showToast(line);
      }
    });

    // Timeline filter pills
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

    // Learner toggles
    els.toggleInversion.checked = state.showInversion;
    els.toggleHighlight.checked = state.highlightParts;
    els.layoutBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.layout === state.layout));

    els.toggleInversion.addEventListener("change", () => {
      state.showInversion = els.toggleInversion.checked;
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
        els.kofInput.value = state.currentVerb ? state.currentVerb.inf : "werken";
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
      speakDutch(speakTarget.dataset.speak, speakTarget);
    });

    // Grammar Guide interactions (#4)
    els.kofInput.addEventListener("input", () => {
      renderKofschipAnalyzer(els.kofInput.value);
    });
    els.kofUseCurrentBtn.addEventListener("click", () => {
      const inf = state.currentVerb ? state.currentVerb.inf : "werken";
      els.kofInput.value = inf;
      renderKofschipAnalyzer(inf);
    });
    els.kofSamples.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-kof-sample]");
      if (!btn) return;
      els.kofInput.value = btn.dataset.kofSample;
      renderKofschipAnalyzer(btn.dataset.kofSample);
    });
    els.views.guide.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) {
        const target = VERB_BY_INF.get(jumpBtn.dataset.jumpVerb.toLowerCase());
        if (target) selectVerb(target, { updateInput: true });
        return;
      }
      const speakEl = e.target.closest("[data-guide-speak]");
      if (speakEl) {
        speakDutch(speakEl.dataset.guideSpeak, speakEl);
      }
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
        speakDutch(card.dataset.vocabSpeak, card);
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
      showInversion: state.showInversion,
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
