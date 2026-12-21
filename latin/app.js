/**
 * Coniugā — Classical Latin Verb Studio UI Controller
 * Text-focused design (no TTS/audio) with Active/Passive voice switching,
 * toggleable Classical macrons (ā ē ī ō ū), and macron-insensitive search & drills.
 */
(function () {
  "use strict";

  const VERBS = window.LATIN_VERBS || [];
  const C = window.LatinConjugator;
  const EXTRAS = window.LatinLearnerExtras;
  const VOCAB = window.LATIN_VOCAB || [];
  const VOCAB_THEMES = window.LATIN_VOCAB_THEMES || [];
  const VOCAB_THEME_MAP = new Map(VOCAB_THEMES.map((t) => [t.id, t]));
  const SEARCH_INDEX = C.buildSearchIndex(VERBS);

  // Macron-insensitive lookup map supporting both 1st principal part (amo) and infinitive (amare)
  const VERB_LOOKUP = new Map();
  VERBS.forEach((v) => {
    VERB_LOOKUP.set(C.stripMacrons(v.p1).toLowerCase(), v);
    if (v.p2) VERB_LOOKUP.set(C.stripMacrons(v.p2).toLowerCase(), v);
  });

  function findVerbByKey(key) {
    if (!key) return null;
    return VERB_LOOKUP.get(C.stripMacrons(key).trim().toLowerCase()) || null;
  }

  function verbKey(v) {
    return C.stripMacrons(v.p1).toLowerCase();
  }

  const STARTER_VERBS = [
    "amō",
    "sum",
    "moneō",
    "dūcō",
    "capiō",
    "audiō",
    "ferō",
    "volō",
    "loquor",
    "vincō"
  ];

  const STORAGE_KEYS = {
    saved: "coniuga_saved_v1",
    recent: "coniuga_recent_v1",
    theme: "studio_theme_v1",
    prefs: "coniuga_prefs_v1"
  };

  const state = {
    activeView: "conjugator",
    currentVerb: findVerbByKey("amō") || VERBS[0],
    voice: "active",
    tenseGroup: "all",
    layout: "cards",
    showMacrons: true,
    highlightParts: true,
    saved: loadJson(STORAGE_KEYS.saved, ["sum", "amo", "duco", "fero", "loquor"]),
    recent: loadJson(STORAGE_KEYS.recent, []),
    dropdownOpen: false,
    suggestions: [],
    highlightedIndex: -1,
    libraryFilter: "saved",
    libraryQuery: "",
    vocabLevel: "all",
    vocabTheme: "all",
    vocabGen: "all",
    vocabQuery: "",
    vocabQuizGender: false,
    vocabPageSize: 120,
    drill: { current: null, streak: 0, correct: 0, total: 0, answered: false }
  };

  const savedPrefs = loadJson(STORAGE_KEYS.prefs, {});
  if (typeof savedPrefs.showMacrons === "boolean") state.showMacrons = savedPrefs.showMacrons;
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
    voiceSwitcher: document.getElementById("voiceSwitcher"),
    voiceBtns: document.querySelectorAll("[data-voice]"),
    saveVerbBtn: document.getElementById("saveVerbBtn"),
    saveVerbText: document.getElementById("saveVerbText"),
    copyPartsBtn: document.getElementById("copyPartsBtn"),
    stamtijdenStrip: document.getElementById("stamtijdenStrip"),
    grammarNotes: document.getElementById("grammarNotes"),
    learnerMetaGrid: document.getElementById("learnerMetaGrid"),
    idiomsCard: document.getElementById("idiomsCard"),
    confusablesCard: document.getElementById("confusablesCard"),

    tlPills: document.querySelectorAll(".tl-pill"),
    toggleMacrons: document.getElementById("toggleMacrons"),
    toggleHighlight: document.getElementById("toggleHighlight"),
    layoutBtns: document.querySelectorAll("[data-layout]"),
    highlightLegend: document.getElementById("highlightLegend"),
    tensesContainer: document.getElementById("tensesContainer"),
    wordOrderGrid: document.getElementById("wordOrderGrid"),
    extraFormsCard: document.getElementById("extraFormsCard"),
    extraExamplesCard: document.getElementById("extraExamplesCard"),

    laInput: document.getElementById("laInput"),
    laUseCurrentBtn: document.getElementById("laUseCurrentBtn"),
    laSamples: document.getElementById("laSamples"),
    laResult: document.getElementById("laResult"),

    vocabSubtitle: document.getElementById("vocabSubtitle"),
    vocabSearchInput: document.getElementById("vocabSearchInput"),
    vocabQuizGender: document.getElementById("vocabQuizGender"),
    vocabLevelFilters: document.getElementById("vocabLevelFilters"),
    vocabGenFilters: document.getElementById("vocabGenFilters"),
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
    drillVoiceSelect: document.getElementById("drillVoiceSelect"),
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
  function mac(str) {
    return C.applyMacronMode(str, state.showMacrons);
  }
  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const cleanQ = C.stripMacrons(query.trim().toLowerCase().replace(/^to\s+/, ""));
    if (!cleanQ) return escapeHtml(text);
    const stripped = C.stripMacrons(text).toLowerCase();
    const idx = stripped.indexOf(cleanQ);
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
      if (!els.laInput.value.trim() && state.currentVerb) els.laInput.value = mac(state.currentVerb.p1);
      renderLatinAnalyzer(els.laInput.value || "amō");
    } else if (viewName === "drill" && !state.drill.current) {
      nextDrillQuestion();
    }
  }

  function buildSuggestions(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      const picked = [];
      const seen = new Set();
      state.recent.forEach((k) => {
        const v = findVerbByKey(k);
        if (v && !seen.has(verbKey(v))) {
          seen.add(verbKey(v));
          picked.push({ verb: v, conj: C.conjugate(v, { showMacrons: state.showMacrons }), matchType: "recent", matchHint: "recent" });
        }
      });
      STARTER_VERBS.forEach((k) => {
        const v = findVerbByKey(k);
        if (v && !seen.has(verbKey(v)) && picked.length < 8) {
          seen.add(verbKey(v));
          picked.push({ verb: v, conj: C.conjugate(v, { showMacrons: state.showMacrons }), matchType: "starter", matchHint: null });
        }
      });
      return { header: state.recent.length ? "Recent & Popular Latin Verbs" : "Essential Latin Verbs to Try", meta: VERBS.length + " verbs indexed", items: picked };
    }

    const matches = C.searchVerbs(SEARCH_INDEX, trimmed, 10);
    const items = matches.slice();
    const qPlain = C.stripMacrons(trimmed).toLowerCase();
    const exactExists = items.some((m) => C.stripMacrons(m.verb.p1).toLowerCase() === qPlain || C.stripMacrons(m.verb.p2).toLowerCase() === qPlain);
    if (!exactExists) {
      const customVerb = C.createCustomRegularVerb(trimmed);
      if (customVerb) items.push({ verb: customVerb, conj: C.conjugate(customVerb, { showMacrons: state.showMacrons }), matchType: "custom", matchHint: "auto-conjugate" });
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
      els.suggestionsMenu.innerHTML = '<li class="suggestions-empty">No matching verb found. Try a Latin verb (e.g. <strong>amo</strong>, <strong>amare</strong>, <strong>dixi</strong>, <strong>tuli</strong>, <strong>loquor</strong>), any regular <strong>-are / -ire</strong> infinitive, or an English meaning.</li>';
      return;
    }
    const shortConj = { "1": "1st", "2": "2nd", "3": "3rd", "3io": "3rd -iō", "4": "4th", irreg: "Irreg." };
    els.suggestionsMenu.innerHTML = state.suggestions.map((item, idx) => {
      const v = item.verb;
      const isActive = idx === state.highlightedIndex;
      const isCustom = item.matchType === "custom";
      const label = mac(v.p1 + ", " + v.p2);
      const wordHtml = isCustom ? 'Auto-conjugate "' + escapeHtml(label) + '"' : highlightMatch(label, item.matchType === "en" ? "" : query);
      const enHtml = item.matchType === "en" ? highlightMatch(v.en, query) : escapeHtml(v.en);
      const pills = [];
      if (isCustom) pills.push('<span class="pill pill-custom">Regular estimate</span>');
      else {
        if (v.deponent) pills.push('<span class="pill pill-deponent">Deponent</span>');
        else if (v.semiDeponent) pills.push('<span class="pill pill-deponent">Semi-Dep.</span>');
        if (v.gov) pills.push('<span class="pill pill-case">+' + escapeHtml(v.gov) + "</span>");
        pills.push('<span class="pill pill-conj">' + escapeHtml(mac(shortConj[v.conj] || v.conj)) + "</span>");
        pills.push('<span class="pill pill-level">' + escapeHtml(v.level) + "</span>");
      }
      const hintBadge = item.matchHint && item.matchType !== "recent" && !isCustom
        ? '<span class="suggestion-match-hint">' + escapeHtml(mac(item.matchHint)) + "</span>"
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
    // Reset to Active when picking a verb that cannot be Passive (deponents handle their own passive form)
    const testConj = C.conjugate(verb, { voice: state.voice, showMacrons: state.showMacrons });
    if (!testConj.canPassive) state.voice = "active";

    if (!verb.isCustom) {
      const key = verbKey(verb);
      state.recent = [key].concat(state.recent.filter((x) => x !== key)).slice(0, 8);
      saveJson(STORAGE_KEYS.recent, state.recent);
    }
    if (options.updateInput) {
      els.searchInput.value = mac(verb.p1);
      syncSearchClearBtn();
    }
    if (state.activeView !== "conjugator") switchView("conjugator");
    renderQuickChips();
    renderConjugationView();
  }

  function renderQuickChips() {
    const list = [];
    const seen = new Set();
    state.recent.slice(0, 5).forEach((k) => {
      const v = findVerbByKey(k);
      if (v && !seen.has(verbKey(v))) { seen.add(verbKey(v)); list.push(v); }
    });
    STARTER_VERBS.forEach((k) => {
      const v = findVerbByKey(k);
      if (list.length < 9 && v && !seen.has(verbKey(v))) { seen.add(verbKey(v)); list.push(v); }
    });
    const curKey = state.currentVerb ? verbKey(state.currentVerb) : "";
    els.quickChipsBar.innerHTML = '<span class="quick-chips-label">' + (state.recent.length ? "Recent & Try:" : "Try a verb:") + "</span>" +
      list.map((v) => '<button type="button" class="quick-chip' + (verbKey(v) === curKey ? " is-current" : "") + '" data-quick-verb="' + escapeHtml(verbKey(v)) + '">' + escapeHtml(mac(v.p1)) + "</button>").join("");
  }

  function renderSegmentsHtml(segments) {
    let html = "";
    for (let i = 0; i < segments.length; i++) {
      if (i > 0 && !segments[i - 1].glue) html += " ";
      html += '<span class="' + (segments[i].role ? "seg-" + segments[i].role : "") + '">' + escapeHtml(segments[i].text) + "</span>";
    }
    return html;
  }

  function renderConjugationView() {
    const verb = state.currentVerb;
    const data = C.conjugate(verb, { voice: state.voice, showMacrons: state.showMacrons });

    els.verbHeadline.textContent = mac(verb.p1 + ", " + verb.p2);
    els.verbEnglish.textContent = verb.en;

    const badges = [];
    badges.push('<span class="pill pill-conj">' + escapeHtml(data.conjLabel) + "</span>");
    if (verb.level) badges.push('<span class="pill pill-level">' + escapeHtml(verb.level) + "</span>");
    if (verb.deponent) badges.push('<span class="pill pill-deponent">Deponent (Active meaning)</span>');
    else if (verb.semiDeponent) badges.push('<span class="pill pill-deponent">Semi-Deponent</span>');
    else if (data.canPassive) badges.push('<span class="pill pill-weak">' + (data.voice === "passive" ? "Passīvum (Passive)" : "Actīvum (Active)") + "</span>");
    else badges.push('<span class="pill pill-level">Active only</span>');
    if (verb.gov) badges.push('<span class="pill pill-case">Takes +' + escapeHtml(verb.gov) + "</span>");
    if (verb.isCustom) badges.push('<span class="pill pill-custom">Auto-conjugated</span>');
    els.verbBadges.innerHTML = badges.join("");

    // Voice switcher (only shown for verbs that support both Active and Passive)
    els.voiceSwitcher.hidden = !data.canPassive;
    els.voiceBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.voice === data.voice));

    const key = verbKey(verb);
    const isSaved = state.saved.includes(key);
    els.saveVerbBtn.classList.toggle("is-saved", isSaved);
    els.saveVerbBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
    els.saveVerbText.textContent = isSaved ? "Saved" : "Save";
    els.saveVerbBtn.disabled = Boolean(verb.isCustom);

    const pp = data.principalParts;
    els.stamtijdenStrip.innerHTML =
      '<div class="stam-cell"><span class="stam-label">1st Principal Part</span><span class="stam-value">' + escapeHtml(pp.p1) + '</span><span class="stam-sub">1st sg present</span></div>' +
      '<div class="stam-cell"><span class="stam-label">2nd Principal Part</span><span class="stam-value">' + escapeHtml(pp.p2) + '</span><span class="stam-sub">present infinitive</span></div>' +
      '<div class="stam-cell"><span class="stam-label">3rd Principal Part</span><span class="stam-value">' + escapeHtml(pp.p3) + '</span><span class="stam-sub">1st sg perfect</span></div>' +
      '<div class="stam-cell"><span class="stam-label">4th Principal Part</span><span class="stam-value">' + escapeHtml(pp.p4) + '</span><span class="stam-sub">supine / PPP</span></div>' +
      '<div class="stam-cell"><span class="stam-label">Conjugation</span><span class="stam-value">' + escapeHtml(pp.conj.replace(/\s*\(.+\)/, "")) + '</span><span class="stam-sub">' + escapeHtml(verb.deponent ? "deponent" : verb.semiDeponent ? "semi-deponent" : data.voice) + "</span></div>";

    if (data.notes.length) {
      els.grammarNotes.hidden = false;
      els.grammarNotes.innerHTML =
        data.notes.map((n) => '<div class="grammar-note-row"><span class="grammar-note-icon" aria-hidden="true">✦</span><span>' + escapeHtml(n) + "</span></div>").join("") +
        '<button type="button" class="grammar-guide-link" id="openGuideForVerbBtn">Analyze this verb in the Visual Grammar Guide →</button>';
    } else {
      els.grammarNotes.hidden = true;
    }

    renderLearnerMeta(verb);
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
      { id: "past", title: mac("Past · Praeteritum (Indicātīvus)") },
      { id: "present", title: mac("Present · Praesens (Indicātīvus)") },
      { id: "future", title: mac("Future · Futūrum (Indicātīvus)") },
      { id: "subjunctive", title: mac("Subjunctive · Coniūnctīvus (All 4 Tenses)") }
    ];
    let html = "";
    phases.forEach((phase) => {
      const groupTenses = tenses.filter((t) => t.group === phase.id);
      if (!groupTenses.length) return;
      html += '<section class="tense-phase-section phase-' + phase.id + '">';
      if (state.tenseGroup === "all") {
        html += '<div class="phase-header"><span class="phase-marker"></span><h2 class="phase-title">' + escapeHtml(phase.title) + '</h2><span class="phase-line"></span></div>';
      }
      html += '<div class="tense-grid">';
      groupTenses.forEach((tense) => {
        html +=
          '<article class="tense-card group-' + tense.group + (tense.isNow ? " is-now" : "") + '">' +
          '<div class="tense-card-head"><div class="tense-head-top"><div class="tense-code-wrap"><span class="tense-code">' +
          escapeHtml(mac(tense.code)) + "</span>" + (tense.isNow ? '<span class="now-pill">Now</span>' : "") +
          '</div><span class="tense-english">' + escapeHtml(tense.englishName) + '</span></div>' +
          '<div class="tense-dutch-name">' + escapeHtml(mac(tense.latinName)) + '</div>' +
          '<div class="tense-formula">' + escapeHtml(tense.formula) + '</div></div><div class="conj-rows">';
        tense.rows.forEach((row) => {
          html +=
            '<div class="conj-row is-static">' +
            '<span class="conj-pronoun">' + escapeHtml(row.pronoun.label) + '</span>' +
            '<div class="conj-form-col"><span class="conj-form">' + renderSegmentsHtml(row.segments) + "</span></div></div>";
        });
        html += "</div></article>";
      });
      html += "</div></section>";
    });
    els.tensesContainer.innerHTML = html;
  }

  function renderMatrixView(tenses) {
    let html = '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Person</th>';
    tenses.forEach((t) => {
      html += '<th><span class="matrix-th-code">' + escapeHtml(mac(t.code)) + '</span><span class="matrix-th-en">' + escapeHtml(t.englishName) + "</span></th>";
    });
    html += "</tr></thead><tbody>";
    C.PRONOUNS.forEach((p, idx) => {
      html += '<tr><td class="matrix-pronoun-cell">' + escapeHtml(mac(p.label)) + "</td>";
      tenses.forEach((t) => {
        const row = t.rows[idx];
        html += '<td class="matrix-cell is-static">' + renderSegmentsHtml(row.segments) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table></div>";
    els.tensesContainer.innerHTML = html;
  }

  function renderLearnerMeta(verb) {
    const idioms = EXTRAS.getIdioms(verb);
    const confusables = EXTRAS.getConfusables(verb);
    if (!idioms.length && !confusables.length) { els.learnerMetaGrid.hidden = true; return; }
    els.learnerMetaGrid.hidden = false;
    els.learnerMetaGrid.classList.toggle("is-single", !idioms.length || !confusables.length);

    if (idioms.length) {
      els.idiomsCard.hidden = false;
      els.idiomsCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Case Collocations &amp; Idioms</h3><span class="extra-card-sub">Classical usage</span></div><div class="prep-list">' +
        idioms.map((p) =>
          '<div class="prep-row is-static"><div class="prep-top"><span class="prep-combo"><span class="prep-badge">' +
          escapeHtml(mac(p.combo)) + '</span></span><span class="prep-en">— ' + escapeHtml(p.en) +
          '</span></div><span class="prep-ex">“' + escapeHtml(mac(p.ex)) + "”</span></div>"
        ).join("") + "</div>";
    } else els.idiomsCard.hidden = true;

    if (confusables.length) {
      els.confusablesCard.hidden = false;
      els.confusablesCard.innerHTML =
        '<div class="meta-card-head"><h3 class="meta-card-title">Don’t Mix Up With</h3><span class="extra-card-sub">Click a verb to compare</span></div><div class="confuse-list">' +
        confusables.map((c) =>
          '<div class="confuse-item"><div class="confuse-links"><span class="confuse-label">Often confused with:</span>' +
          c.others.map((o) => '<button type="button" class="confuse-jump-btn" data-jump-verb="' + escapeHtml(C.stripMacrons(o).toLowerCase()) + '">' + escapeHtml(mac(o)) + " →</button>").join("") +
          '</div><p class="confuse-tip">' + escapeHtml(mac(c.tip)) + "</p></div>"
        ).join("") + "</div>";
    } else els.confusablesCard.hidden = true;
  }

  function renderWordOrderPatterns(verb, data) {
    const patterns = EXTRAS.buildWordOrderPatterns(verb, data, state.showMacrons);
    els.wordOrderGrid.innerHTML = patterns.map((pat) => {
      let sHtml = "";
      for (let i = 0; i < pat.parts.length; i++) {
        const part = pat.parts[i];
        if (i > 0 && !pat.parts[i - 1].glue && !part.glue) sHtml += " ";
        sHtml += part.r ? '<span class="wo-part-' + part.r + '">' + escapeHtml(part.t) + "</span>" : escapeHtml(part.t);
      }
      return '<article class="wo-card is-static"><div class="wo-top"><span class="wo-kind">' +
        escapeHtml(pat.kind) + '</span></div><div class="wo-sentence">' +
        sHtml + '</div><div class="wo-rule">' + escapeHtml(mac(pat.rule)) + "</div></article>";
    }).join("");
  }

  function renderLatinAnalyzer(rawInput) {
    const res = EXTRAS.analyzeLatinVerb(rawInput, VERB_LOOKUP, state.showMacrons);
    if (!res) {
      els.laResult.innerHTML = '<div class="kof-verdict">Type any Latin verb above (e.g. <strong>amo</strong>, <strong>moneo</strong>, <strong>duco</strong>, <strong>capio</strong>, <strong>loquor</strong>, <strong>sum</strong>) to inspect its principal parts, Future, and Subjunctive rules.</div>';
      return;
    }
    if (res.error) {
      els.laResult.innerHTML = '<div class="kof-verdict">' + escapeHtml(res.error) + "</div>";
      return;
    }
    els.laResult.innerHTML =
      '<div class="kof-steps-row">' +
      '<div class="kof-step-box"><span class="kof-step-label">1. Conjugation &amp; Principal Parts</span><span class="kof-step-val">' + escapeHtml(res.partsLine) + "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">2. Simple Future Rule</span><span class="kof-step-val">' + escapeHtml(res.futTip) + "</span></div>" +
      '<div class="kof-step-box"><span class="kof-step-label">3. Subjunctive (Pres / Imp)</span><span class="kof-step-val">' + escapeHtml(res.subjTip + " · Imp: " + res.impSubj1) + "</span></div>" +
      "</div>" +
      '<div class="kof-verdict' + (res.verb.conj === "irreg" || res.verb.deponent || res.verb.semiDeponent ? " is-strong" : " is-hit") + '">' +
      "<strong>" + escapeHtml(mac(res.verb.p1 + ", " + res.verb.p2)) + "</strong> — " + escapeHtml(res.conjLabel) +
      (res.verb.deponent ? " (Deponent)" : res.verb.semiDeponent ? " (Semi-Deponent)" : "") +
      '. <button type="button" class="grammar-guide-link" data-jump-verb="' + escapeHtml(verbKey(res.verb)) + '" style="margin-left:6px">Open full table →</button></div>';
  }

  function renderExtras(data) {
    const nf = data.nonFinite;
    const row = (label, val) =>
      '<div class="extra-row is-static"><span class="extra-label">' + escapeHtml(label) + '</span><span class="extra-value">' + escapeHtml(val) + "</span></div>";

    const impCombined = nf.impSg === "—" && nf.impPl === "—" ? "—" : nf.impSg + " (sg) · " + nf.impPl + " (pl)";
    els.extraFormsCard.innerHTML =
      '<h3 class="extra-card-title">Imperatives, Participles &amp; Infinitives <span class="extra-card-sub">Non-finite forms</span></h3><div class="extra-list">' +
      row(mac("Imperātīvus (Command)"), impCombined) +
      row("Present Active Participle", nf.partPres) +
      row(data.verb.deponent ? "Perfect Active Participle" : "Perfect Passive Participle (PPP)", nf.partPerf) +
      row("Future Active Participle", nf.partFut) +
      row("Gerundive (-ndus)", nf.gerundive) +
      row("Present Infinitive (Active / Passive)", nf.infPresAct + " / " + nf.infPresPass) +
      row("Perfect Infinitive", nf.infPerfAct) + "</div>";

    const ex = data.examples;
    const exRows = [
      { tag: "Praesens", text: ex.pres },
      { tag: "Imperfectum", text: ex.imp },
      { tag: "Perfectum", text: ex.perf },
      { tag: mac("Futūrum"), text: ex.fut }
    ].filter((r) => r.text);

    els.extraExamplesCard.innerHTML =
      '<h3 class="extra-card-title">Examples in Context <span class="extra-card-sub">Classical Latin sentences</span></h3><div class="extra-list">' +
      exRows.map((r) => '<div class="example-item is-static"><span class="example-tag">' + escapeHtml(r.tag) + '</span><span class="example-text">' + escapeHtml(r.text) + "</span></div>").join("") +
      '</div><div class="future-usage-note"><div class="future-note-title">Good to know about Latin Voices &amp; Macrons</div><ol class="future-note-list">' +
      '<li><strong>Active &amp; Passive (20 paradigms):</strong> Latin verbs have 6 Indicative + 4 Subjunctive tenses in both Active and Passive voices (Latin uses Subjunctive rather than a separate Conditional mood).</li>' +
      '<li><strong>Why macrons matter:</strong> Vowel length marks (<code>ā ē ī ō ū</code>) distinguish <code>venit</code> (comes) from <code>vēnit</code> (came), and 1st-declension Nominative <code>puella</code> from Ablative <code>puellā</code>. Toggle them off anytime to practice reading real inscriptions and manuscripts!</li></ol></div>';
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
    const qStrip = C.stripMacrons(q);
    const list = VOCAB.filter((item) => {
      if (state.vocabLevel !== "all" && item.level !== state.vocabLevel) return false;
      if (state.vocabTheme !== "all" && item.theme !== state.vocabTheme) return false;
      if (state.vocabGen !== "all") {
        const kind = item.gen || item.pos;
        if (kind !== state.vocabGen) return false;
      }
      if (q) {
        const hay = ((item.gen || "") + " " + item.word + " " + (item.genitive || "") + " " + (item.forms || "") + " " + (item.decl || "") + " " + item.en).toLowerCase();
        if (!hay.includes(q) && !C.stripMacrons(hay).includes(qStrip)) return false;
      }
      return true;
    });

    const mCount = list.filter((x) => x.gen === "m").length;
    const fCount = list.filter((x) => x.gen === "f").length;
    const nCount = list.filter((x) => x.gen === "n").length;
    const otherCount = list.filter((x) => !x.gen).length;
    els.vocabSubtitle.textContent = "Showing " + list.length + " of " + VOCAB.length + " words (" + mCount + " m · " + fCount + " f · " + nCount + " n · " + otherCount + " adj/adv).";
    els.vocabGrid.classList.toggle("is-quiz-mode", state.vocabQuizGender);

    if (!list.length) {
      els.vocabGrid.innerHTML = '<div class="empty-state">No Latin vocabulary words match this filter. Try switching to <strong>All Tiers</strong> or <strong>All Themes</strong>.</div>';
      els.vocabLoadMore.hidden = true;
      return;
    }

    const visible = list.slice(0, state.vocabPageSize);
    const remaining = list.length - visible.length;
    els.vocabGrid.innerHTML = visible.map((item) => {
      const themeObj = VOCAB_THEME_MAP.get(item.theme);
      const isNoun = Boolean(item.gen);
      const badgeCls = isNoun ? item.gen : item.pos || "adj";
      const badgeText = isNoun ? item.gen : item.pos || "adj";
      const staticCls = !state.vocabQuizGender || !isNoun ? " is-static-audio" : "";

      let bottomLabel = "Genitive";
      let bottomHtml = "";
      if (isNoun) {
        bottomHtml = '<span class="vocab-plural-val">' + escapeHtml(mac(item.genitive) + " (" + item.decl + " decl.)") + "</span>";
      } else if (item.pos === "adj") {
        bottomLabel = "Forms";
        bottomHtml = '<span class="vocab-plural-val">' + escapeHtml(mac(item.forms || item.word) + (item.note ? " · " + mac(item.note) : "")) + "</span>";
      } else {
        bottomLabel = "Usage";
        bottomHtml = '<span class="vocab-plural-val is-uncountable">' + escapeHtml(mac(item.note || "particle / adverb")) + "</span>";
      }

      return (
        '<article class="vocab-card' + staticCls + '" data-has-article="' + (isNoun ? "true" : "false") + '"' +
        (state.vocabQuizGender && isNoun ? ' title="Click to reveal gender (m / f / n)"' : "") + ">" +
        '<div class="vocab-card-top"><div class="vocab-word-line"><span class="vocab-art-badge is-' + badgeCls + '"><span class="art-text">' + escapeHtml(badgeText) + '</span></span><span class="vocab-word">' +
        escapeHtml(mac(item.word)) + '</span></div><span class="pill pill-level">' + escapeHtml(item.level) + '</span></div><div class="vocab-en">' + escapeHtml(item.en) +
        '</div><div class="vocab-plural-row"><span class="vocab-plural-label">' + bottomLabel + "</span>" + bottomHtml +
        '</div><div class="vocab-card-meta"><span>' + escapeHtml(themeObj ? themeObj.label + " · " + mac(themeObj.la) : item.theme) + "</span></div></article>"
      );
    }).join("");

    els.vocabLoadMore.hidden = remaining <= 0;
    if (remaining > 0) els.vocabLoadMoreBtn.textContent = "Show more words (" + remaining + " remaining)";
  }

  function updateSavedBadge() { els.savedCountBadge.textContent = String(state.saved.length); }

  function toggleSaveCurrentVerb() {
    const verb = state.currentVerb;
    if (!verb || verb.isCustom) return;
    const key = verbKey(verb);
    const idx = state.saved.indexOf(key);
    if (idx >= 0) { state.saved.splice(idx, 1); showToast('Removed "' + mac(verb.p1) + '" from Saved'); }
    else { state.saved.unshift(key); showToast('Saved "' + mac(verb.p1) + '"'); }
    saveJson(STORAGE_KEYS.saved, state.saved);
    updateSavedBadge();
    renderConjugationView();
  }

  function renderLibrary() {
    const f = state.libraryFilter;
    const q = state.libraryQuery.trim().toLowerCase();
    const qStrip = C.stripMacrons(q);
    let list = VERBS.filter((v) => {
      if (f === "saved") return state.saved.includes(verbKey(v));
      if (f === "all") return true;
      if (["Intro", "Core", "Intermediate", "Advanced"].includes(f)) return v.level === f;
      if (["1", "2", "3", "3io", "4", "irreg"].includes(f)) return v.conj === f;
      if (f === "deponent") return Boolean(v.deponent || v.semiDeponent);
      if (f === "gov") return Boolean(v.gov && v.gov !== "Nom");
      return true;
    });
    if (q) {
      list = list.filter((v) => {
        const hay = (v.p1 + " " + v.p2 + " " + (v.p3 || "") + " " + (v.p4 || "") + " " + v.en).toLowerCase();
        return hay.includes(q) || C.stripMacrons(hay).includes(qStrip);
      });
    }
    els.librarySubtitle.textContent = "Showing " + list.length + " of " + VERBS.length + " curated Classical Latin verbs.";
    if (!list.length) {
      els.libraryGrid.innerHTML = '<div class="empty-state">' + (f === "saved" && !q ? "You have no saved verbs yet. Star any verb in the Conjugator!" : "No verbs match this filter.") + "</div>";
      return;
    }
    els.libraryGrid.innerHTML = list.map((v) => {
      const parts = [v.p3, v.deponent ? "deponent" : v.p4].filter((x) => x && x !== "—").join(" · ");
      return '<button type="button" class="lib-card" data-lib-verb="' + escapeHtml(verbKey(v)) + '"><div class="lib-card-top"><span class="lib-verb">' + escapeHtml(mac(v.p1 + ", " + v.p2)) +
        '</span><span class="pill pill-level">' + escapeHtml(v.level) + '</span></div><span class="lib-en">' + escapeHtml(v.en) +
        '</span><span class="lib-parts">' + escapeHtml(mac(parts || v.conj)) + "</span></button>";
    }).join("");
  }

  // Expand passive/deponent perfect display like "amātus (-a, -um) sum" into all gender-agreed macron-free answers
  function buildLatinAcceptedAnswers(rawText) {
    const out = new Set();
    const plain = C.stripMacrons(rawText).trim().toLowerCase().replace(/\s+/g, " ");
    out.add(plain);

    // Singular: "amatus (-a, -um) sum" -> "amatus sum", "amata sum", "amatum sum"
    const sgMatch = plain.match(/^([a-z]+)us\s*\(-a,\s*-um\)\s+(.+)$/);
    if (sgMatch) {
      out.add(sgMatch[1] + "us " + sgMatch[2]);
      out.add(sgMatch[1] + "a " + sgMatch[2]);
      out.add(sgMatch[1] + "um " + sgMatch[2]);
    }

    // Plural: "amati (-ae, -a) sumus" -> "amati sumus", "amatae sumus", "amata sumus"
    const plMatch = plain.match(/^([a-z]+)i\s*\(-ae,\s*-a\)\s+(.+)$/);
    if (plMatch) {
      out.add(plMatch[1] + "i " + plMatch[2]);
      out.add(plMatch[1] + "ae " + plMatch[2]);
      out.add(plMatch[1] + "a " + plMatch[2]);
    }

    return out;
  }

  function getDrillPool(voicePref) {
    const mode = els.drillPoolSelect.value;
    let pool = VERBS.slice();
    if (mode === "introCore") pool = pool.filter((v) => v.level === "Intro" || v.level === "Core");
    else if (mode === "conj12") pool = pool.filter((v) => v.conj === "1" || v.conj === "2");
    else if (mode === "conj34") pool = pool.filter((v) => v.conj === "3" || v.conj === "3io" || v.conj === "4");
    else if (mode === "irreg") pool = pool.filter((v) => v.conj === "irreg");
    else if (mode === "deponent") pool = pool.filter((v) => Boolean(v.deponent || v.semiDeponent));
    else if (mode === "saved") {
      const sp = pool.filter((v) => state.saved.includes(verbKey(v)));
      if (sp.length) pool = sp;
    }

    if (voicePref === "passive") {
      const passPool = pool.filter((v) => v.deponent || C.conjugate(v, { voice: "passive" }).canPassive);
      if (passPool.length) pool = passPool;
    }
    return pool;
  }

  function getDrillTenseIds() {
    const t = els.drillTenseSelect.value;
    if (t === "core") return ["pres", "imp", "perf", "fut1"];
    if (t === "indicative") return ["pres", "imp", "fut1", "perf", "plup", "fut2"];
    if (t === "subjunctive") return ["subjPres", "subjImp", "subjPerf", "subjPlup"];
    if (t === "all10") return ["pres", "imp", "fut1", "perf", "plup", "fut2", "subjPres", "subjImp", "subjPerf", "subjPlup"];
    return [t];
  }

  function nextDrillQuestion() {
    const voiceSel = els.drillVoiceSelect.value;
    const desiredVoice = voiceSel === "both" ? (Math.random() < 0.5 ? "active" : "passive") : voiceSel;
    const pool = getDrillPool(desiredVoice);
    const tenseIds = getDrillTenseIds();

    let verb = pool[Math.floor(Math.random() * pool.length)];
    let tenseId = tenseIds[Math.floor(Math.random() * tenseIds.length)];
    let conj = C.conjugate(verb, { voice: desiredVoice, showMacrons: state.showMacrons });
    let tense = conj.tenses.find((t) => t.id === tenseId);
    let row = tense.rows[Math.floor(Math.random() * tense.rows.length)];

    // Guard against any edge-case "—" row (retry up to 10 times)
    let guard = 0;
    while (row.text === "—" && guard < 10) {
      verb = pool[Math.floor(Math.random() * pool.length)];
      tenseId = tenseIds[Math.floor(Math.random() * tenseIds.length)];
      conj = C.conjugate(verb, { voice: desiredVoice, showMacrons: state.showMacrons });
      tense = conj.tenses.find((t) => t.id === tenseId);
      row = tense.rows[Math.floor(Math.random() * tense.rows.length)];
      guard++;
    }

    const accepted = buildLatinAcceptedAnswers(row.text);
    const voiceTag = verb.deponent
      ? "Deponent"
      : verb.semiDeponent && ["perf", "plup", "fut2", "subjPerf", "subjPlup"].includes(tense.id)
      ? "Semi-Deponent"
      : conj.voice === "passive"
      ? "Passive"
      : "Active";

    state.drill.current = { verb, conj, tense, row, accepted, displayAnswer: row.text, voiceTag };
    state.drill.answered = false;

    els.drillTenseBadge.textContent = mac(tense.code) + " · " + voiceTag;
    els.drillTenseEn.textContent = tense.englishName;
    els.drillInfinitive.textContent = mac(verb.p1 + ", " + verb.p2);
    els.drillMeaning.textContent = verb.en;
    els.drillPronoun.textContent = row.pronoun.short;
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
    const rawUser = els.drillAnswerInput.value.trim();
    if (!rawUser) return;
    const normalized = C.stripMacrons(rawUser).toLowerCase().replace(/\s+/g, " ");

    state.drill.answered = true;
    state.drill.total += 1;
    if (cur.accepted.has(normalized)) {
      state.drill.correct += 1;
      state.drill.streak += 1;
      els.drillFeedback.className = "drill-feedback is-correct";
      els.drillFeedback.innerHTML = "✓ Optime! <strong>" + escapeHtml(cur.row.pronoun.short + " → " + cur.displayAnswer) + "</strong> — press Enter for the next verb.";
    } else {
      state.drill.streak = 0;
      els.drillFeedback.className = "drill-feedback is-wrong";
      els.drillFeedback.innerHTML = "✗ Expected: <strong>" + escapeHtml(cur.displayAnswer) + "</strong> (you typed: " + escapeHtml(rawUser) + ")";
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
      showToast("Loaded random verb: " + mac(rand.p1));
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
      const v = findVerbByKey(btn.dataset.quickVerb);
      if (v) { selectVerb(v, { updateInput: false }); els.searchInput.value = ""; syncSearchClearBtn(); }
    });

    els.voiceBtns.forEach((btn) => btn.addEventListener("click", () => {
      state.voice = btn.dataset.voice;
      renderConjugationView();
    }));

    els.saveVerbBtn.addEventListener("click", toggleSaveCurrentVerb);
    els.copyPartsBtn.addEventListener("click", () => {
      const pp = C.conjugate(state.currentVerb, { showMacrons: state.showMacrons }).principalParts;
      const line = [pp.p1, pp.p2, pp.p3, state.currentVerb.deponent ? null : pp.p4].filter((x) => x && x !== "—").join(", ") + " (" + state.currentVerb.en + ")";
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(() => showToast("Copied principal parts to clipboard"));
      else showToast(line);
    });

    els.tlPills.forEach((pill) => pill.addEventListener("click", () => {
      state.tenseGroup = pill.dataset.group;
      els.tlPills.forEach((p) => { p.classList.toggle("is-active", p === pill); p.setAttribute("aria-selected", p === pill ? "true" : "false"); });
      renderConjugationView();
    }));

    els.toggleMacrons.checked = state.showMacrons;
    els.toggleHighlight.checked = state.highlightParts;
    els.layoutBtns.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.layout === state.layout));
    els.toggleMacrons.addEventListener("change", () => {
      state.showMacrons = els.toggleMacrons.checked;
      savePrefs();
      renderQuickChips();
      renderConjugationView();
      if (state.activeView === "vocab") renderVocab();
      if (state.activeView === "library") renderLibrary();
    });
    els.toggleHighlight.addEventListener("change", () => { state.highlightParts = els.toggleHighlight.checked; savePrefs(); renderConjugationView(); });
    els.layoutBtns.forEach((btn) => btn.addEventListener("click", () => {
      state.layout = btn.dataset.layout;
      els.layoutBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      savePrefs();
      renderConjugationView();
    }));

    document.getElementById("verbStage").addEventListener("click", (e) => {
      if (e.target.closest("#openGuideForVerbBtn")) { els.laInput.value = state.currentVerb ? mac(state.currentVerb.p1) : "amō"; switchView("guide"); return; }
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) { const t = findVerbByKey(jumpBtn.dataset.jumpVerb); if (t) selectVerb(t, { updateInput: true }); }
    });

    els.laInput.addEventListener("input", () => renderLatinAnalyzer(els.laInput.value));
    els.laUseCurrentBtn.addEventListener("click", () => { const p1 = state.currentVerb ? mac(state.currentVerb.p1) : "amō"; els.laInput.value = p1; renderLatinAnalyzer(p1); });
    els.laSamples.addEventListener("click", (e) => { const btn = e.target.closest("[data-la-sample]"); if (btn) { els.laInput.value = btn.dataset.laSample; renderLatinAnalyzer(btn.dataset.laSample); } });
    els.views.guide.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-verb]");
      if (jumpBtn) { const t = findVerbByKey(jumpBtn.dataset.jumpVerb); if (t) selectVerb(t, { updateInput: true }); }
    });

    els.vocabLevelFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-level]"); if (btn) { state.vocabLevel = btn.dataset.vocabLevel; state.vocabPageSize = 120; els.vocabLevelFilters.querySelectorAll("[data-vocab-level]").forEach((b) => b.classList.toggle("is-active", b === btn)); renderVocab(); } });
    els.vocabGenFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-gen]"); if (btn) { state.vocabGen = btn.dataset.vocabGen; state.vocabPageSize = 120; els.vocabGenFilters.querySelectorAll("[data-vocab-gen]").forEach((b) => b.classList.toggle("is-active", b === btn)); renderVocab(); } });
    els.vocabThemeFilters.addEventListener("click", (e) => { const btn = e.target.closest("[data-vocab-theme]"); if (btn) { state.vocabTheme = btn.dataset.vocabTheme; state.vocabPageSize = 120; renderVocabThemes(); renderVocab(); } });
    els.vocabSearchInput.addEventListener("input", () => { state.vocabQuery = els.vocabSearchInput.value; state.vocabPageSize = 120; renderVocab(); });
    els.vocabLoadMoreBtn.addEventListener("click", () => { state.vocabPageSize += 180; renderVocab(); });
    els.vocabQuizGender.addEventListener("change", () => { state.vocabQuizGender = els.vocabQuizGender.checked; renderVocab(); });
    els.vocabGrid.addEventListener("click", (e) => {
      if (!state.vocabQuizGender) return;
      const card = e.target.closest(".vocab-card");
      if (card && card.dataset.hasArticle === "true") card.classList.toggle("is-revealed");
    });

    els.libraryFilters.addEventListener("click", (e) => { const chip = e.target.closest("[data-filter]"); if (chip) { state.libraryFilter = chip.dataset.filter; els.libraryFilters.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("is-active", c === chip)); renderLibrary(); } });
    els.libraryFilterInput.addEventListener("input", () => { state.libraryQuery = els.libraryFilterInput.value; renderLibrary(); });
    els.libraryGrid.addEventListener("click", (e) => { const card = e.target.closest("[data-lib-verb]"); if (card) { const v = findVerbByKey(card.dataset.libVerb); if (v) selectVerb(v, { updateInput: true }); } });

    els.drillForm.addEventListener("submit", checkDrillAnswer);
    els.drillNextBtn.addEventListener("click", nextDrillQuestion);
    els.drillPoolSelect.addEventListener("change", nextDrillQuestion);
    els.drillTenseSelect.addEventListener("change", nextDrillQuestion);
    els.drillVoiceSelect.addEventListener("change", nextDrillQuestion);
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

  function savePrefs() { saveJson(STORAGE_KEYS.prefs, { showMacrons: state.showMacrons, highlightParts: state.highlightParts, layout: state.layout }); }

  initTheme();
  updateSavedBadge();
  bindEvents();
  renderQuickChips();
  renderConjugationView();
})();
