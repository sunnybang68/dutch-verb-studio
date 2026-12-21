/**
 * French Verb Conjugation Engine (Conjugue)
 * Computes 8 essential French tenses & moods (Past → Present → Future → Conditional & Subjunctive):
 *  - Plus-que-parfait (Past Perfect)
 *  - Imparfait (Imperfect)
 *  - Passé composé (Present Perfect / Spoken Past)
 *  - Présent (Simple Present)
 *  - Futur simple (Simple Future)
 *  - Futur proche (Near Future: aller + infinitif)
 *  - Conditionnel présent (Conditional / Polite)
 *  - Subjonctif présent (Present Subjunctive)
 * Plus Impératif (tu / nous / vous), Participe présent & passé, auto-elision (j', m', t', s'),
 * spelling-change rules (-ger, -cer, -eler/-eter, -yer, e/é → è), avoir/être agreement,
 * accent-tolerant search, and live regular auto-conjugation.
 */
(function (global) {
  "use strict";

  const PRONOUNS = [
    { id: "je", label: "je", elideLabel: "j'", en: "I", refl: "me", reflElide: "m'", num: "sg" },
    { id: "tu", label: "tu", en: "you (informal)", refl: "te", reflElide: "t'", num: "sg" },
    { id: "il", label: "il / elle / on", en: "he / she / one", refl: "se", reflElide: "s'", num: "sg" },
    { id: "nous", label: "nous", en: "we", refl: "nous", num: "pl" },
    { id: "vous", label: "vous", en: "you (pl / formal)", refl: "vous", num: "pl" },
    { id: "ils", label: "ils / elles", en: "they", refl: "se", reflElide: "s'", num: "pl" }
  ];

  const AUX_TABLES = {
    avoir: {
      pres: { je: "ai", tu: "as", il: "a", nous: "avons", vous: "avez", ils: "ont" },
      imp: { je: "avais", tu: "avais", il: "avait", nous: "avions", vous: "aviez", ils: "avaient" },
      ps: { je: "eus", tu: "eus", il: "eut", nous: "eûmes", vous: "eûtes", ils: "eurent" },
      fut: { je: "aurai", tu: "auras", il: "aura", nous: "aurons", vous: "aurez", ils: "auront" },
      cond: { je: "aurais", tu: "aurais", il: "aurait", nous: "aurions", vous: "auriez", ils: "auraient" },
      subj: { je: "aie", tu: "aies", il: "ait", nous: "ayons", vous: "ayez", ils: "aient" },
      subjImp: { je: "eusse", tu: "eusses", il: "eût", nous: "eussions", vous: "eussiez", ils: "eussent" }
    },
    "être": {
      pres: { je: "suis", tu: "es", il: "est", nous: "sommes", vous: "êtes", ils: "sont" },
      imp: { je: "étais", tu: "étais", il: "était", nous: "étions", vous: "étiez", ils: "étaient" },
      ps: { je: "fus", tu: "fus", il: "fut", nous: "fûmes", vous: "fûtes", ils: "furent" },
      fut: { je: "serai", tu: "seras", il: "sera", nous: "serons", vous: "serez", ils: "seront" },
      cond: { je: "serais", tu: "serais", il: "serait", nous: "serions", vous: "seriez", ils: "seraient" },
      subj: { je: "sois", tu: "sois", il: "soit", nous: "soyons", vous: "soyez", ils: "soient" },
      subjImp: { je: "fusse", tu: "fusses", il: "fût", nous: "fussions", vous: "fussiez", ils: "fussent" }
    }
  };

  // Exact Bescherelle Passé simple stems for 3rd-group irregular French verbs
  const PASSE_SIMPLE_IRREG = {
    "être": { type: "u", stem: "f" },
    avoir: { type: "u", stem: "e" },
    faire: { type: "i", stem: "f" },
    pouvoir: { type: "u", stem: "p" },
    vouloir: { type: "u", stem: "voul" },
    devoir: { type: "u", stem: "d" },
    savoir: { type: "u", stem: "s" },
    falloir: { type: "u", stem: "fall" },
    venir: { type: "in", stem: "v" },
    revenir: { type: "in", stem: "rev" },
    devenir: { type: "in", stem: "dev" },
    souvenir: { type: "in", stem: "souv" },
    tenir: { type: "in", stem: "t" },
    obtenir: { type: "in", stem: "obt" },
    maintenir: { type: "in", stem: "maint" },
    "naître": { type: "i", stem: "naqu" },
    mourir: { type: "u", stem: "mour" },
    dire: { type: "i", stem: "d" },
    voir: { type: "i", stem: "v" },
    prendre: { type: "i", stem: "pr" },
    comprendre: { type: "i", stem: "compr" },
    apprendre: { type: "i", stem: "appr" },
    mettre: { type: "i", stem: "m" },
    permettre: { type: "i", stem: "perm" },
    promettre: { type: "i", stem: "prom" },
    lire: { type: "u", stem: "l" },
    "écrire": { type: "i", stem: "écriv" },
    "décrire": { type: "i", stem: "décriv" },
    boire: { type: "u", stem: "b" },
    "connaître": { type: "u", stem: "conn" },
    "reconnaître": { type: "u", stem: "reconn" },
    "paraître": { type: "u", stem: "par" },
    "disparaître": { type: "u", stem: "dispar" },
    courir: { type: "u", stem: "cour" },
    recevoir: { type: "u", stem: "reç" },
    apercevoir: { type: "u", stem: "aperç" },
    "décevoir": { type: "u", stem: "déç" },
    croire: { type: "u", stem: "cr" },
    vivre: { type: "u", stem: "véc" },
    suivre: { type: "i", stem: "suiv" },
    conduire: { type: "i", stem: "conduis" },
    traduire: { type: "i", stem: "traduis" },
    produire: { type: "i", stem: "produis" },
    construire: { type: "i", stem: "construis" },
    "détruire": { type: "i", stem: "détruis" },
    rire: { type: "i", stem: "r" },
    sourire: { type: "i", stem: "sour" },
    plaire: { type: "u", stem: "pl" },
    taire: { type: "u", stem: "t" },
    pleuvoir: { type: "u", stem: "pl" },
    valoir: { type: "u", stem: "val" },
    craindre: { type: "i", stem: "craign" },
    rejoindre: { type: "i", stem: "rejoign" },
    peindre: { type: "i", stem: "peign" },
    "éteindre": { type: "i", stem: "éteign" },
    atteindre: { type: "i", stem: "atteign" },
    plaindre: { type: "i", stem: "plaign" },
    "résoudre": { type: "u", stem: "résol" },
    convaincre: { type: "i", stem: "convainqu" },
    asseoir: { type: "i", stem: "ass" }
  };

  const ALLER_PRES = {
    je: "vais",
    tu: "vas",
    il: "va",
    nous: "allons",
    vous: "allez",
    ils: "vont"
  };

  const IMP_ENDINGS = { je: "ais", tu: "ais", il: "ait", nous: "ions", vous: "iez", ils: "aient" };
  const FUT_ENDINGS = { je: "ai", tu: "as", il: "a", nous: "ons", vous: "ez", ils: "ont" };
  const SUBJ_ENDINGS = { je: "e", tu: "es", il: "e", nous: "ions", vous: "iez", ils: "ent" };

  function stripFrenchAccents(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae");
  }

  function startsWithVowelSound(word, hAspire) {
    if (!word) return false;
    const w = word.trim().toLowerCase();
    if (/^[aàâäeéèêëiîïoôöuùûüyœæ]/.test(w)) return true;
    if (w.startsWith("h") && !hAspire) return true;
    return false;
  }

  function getCleanInfinitive(verb) {
    let raw = verb.inf.replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (raw.startsWith("s'")) return raw.slice(2).trim();
    if (raw.startsWith("se ")) return raw.slice(3).trim();
    return raw;
  }

  function inferGroup(verb, cleanInf) {
    if (verb.group) return verb.group;
    if (cleanInf === "aller") return 3;
    if (cleanInf.endsWith("er")) return 1;
    if (cleanInf.endsWith("ir") && verb.type === "regular") return 2;
    return 3;
  }

  // Spelling helpers for -ger, -cer, -yer, e->è, é->è, double-l/t
  function applyOrtBeforeAO(stem, verb) {
    if (verb.orth === "ger" || (!verb.orth && stem.endsWith("g") && getCleanInfinitive(verb).endsWith("ger"))) {
      return stem + "e";
    }
    if (verb.orth === "cer" || (!verb.orth && stem.endsWith("c") && getCleanInfinitive(verb).endsWith("cer"))) {
      return stem.slice(0, -1) + "ç";
    }
    return stem;
  }

  function computeBootStem(stem, verb) {
    if (verb.bootStem) return verb.bootStem;
    if (verb.orth === "e-grave") {
      const idx = stem.lastIndexOf("e");
      if (idx >= 0) return stem.slice(0, idx) + "è" + stem.slice(idx + 1);
    }
    if (verb.orth === "eacute-grave") {
      const idx = stem.lastIndexOf("é");
      if (idx >= 0) return stem.slice(0, idx) + "è" + stem.slice(idx + 1);
    }
    if (verb.orth === "double-l") return stem + "l";
    if (verb.orth === "double-t") return stem + "t";
    if (verb.orth === "yer") {
      if (stem.endsWith("y")) return stem.slice(0, -1) + "i";
    }
    return stem;
  }

  function computePresent(verb, cleanInf, group) {
    if (verb.pres) return verb.pres;

    if (group === 1 && cleanInf.endsWith("er")) {
      const stem = cleanInf.slice(0, -2);
      const boot = computeBootStem(stem, verb);
      const nousStem = applyOrtBeforeAO(stem, verb);
      return {
        je: boot + "e",
        tu: boot + "es",
        il: boot + "e",
        nous: nousStem + "ons",
        vous: stem + "ez",
        ils: boot + "ent"
      };
    }

    if (group === 2 && cleanInf.endsWith("ir")) {
      const stem = cleanInf.slice(0, -2);
      return {
        je: stem + "is",
        tu: stem + "is",
        il: stem + "it",
        nous: stem + "issons",
        vous: stem + "issez",
        ils: stem + "issent"
      };
    }

    // Regular -re verbs (vendre, attendre, entendre, répondre, perdre, descendre)
    if (cleanInf.endsWith("re")) {
      const stem = cleanInf.slice(0, -2);
      const ilEnd = /[dt]$/.test(stem) ? "" : "t";
      return {
        je: stem + "s",
        tu: stem + "s",
        il: stem + ilEnd,
        nous: stem + "ons",
        vous: stem + "ez",
        ils: stem + "ent"
      };
    }

    const stem = cleanInf.slice(0, -2);
    return {
      je: stem + "s",
      tu: stem + "s",
      il: stem + "t",
      nous: stem + "ons",
      vous: stem + "ez",
      ils: stem + "ent"
    };
  }

  function computeImparfait(verb, pres, cleanInf) {
    if (verb.imp) return verb.imp;
    let impStem = verb.impStem;
    if (!impStem) {
      if (cleanInf === "être") {
        impStem = "ét";
      } else {
        // Strip -ons from nous present (handles -ger: mangeons -> mange -> drop e before i!)
        const nous = pres.nous || "";
        impStem = nous.endsWith("ons") ? nous.slice(0, -3) : cleanInf.slice(0, -2);
      }
    }
    const isGer = verb.orth === "ger" || cleanInf.endsWith("ger");
    const isCer = verb.orth === "cer" || cleanInf.endsWith("cer");
    const cleanStemI = isGer && impStem.endsWith("ge")
      ? impStem.slice(0, -1)
      : isCer && impStem.endsWith("ç")
      ? impStem.slice(0, -1) + "c"
      : impStem;

    return {
      je: impStem + IMP_ENDINGS.je,
      tu: impStem + IMP_ENDINGS.tu,
      il: impStem + IMP_ENDINGS.il,
      nous: cleanStemI + IMP_ENDINGS.nous,
      vous: cleanStemI + IMP_ENDINGS.vous,
      ils: impStem + IMP_ENDINGS.ils
    };
  }

  function computeFutureStem(verb, cleanInf, group) {
    if (verb.futStem) return verb.futStem;
    if (group === 1 && cleanInf.endsWith("er")) {
      const stem = cleanInf.slice(0, -2);
      if (verb.orth === "e-grave" || verb.orth === "double-l" || verb.orth === "double-t" || verb.orth === "yer") {
        return computeBootStem(stem, verb) + "er";
      }
      return cleanInf; // parler -> parler-ai, préférer -> préférer-ai
    }
    if (cleanInf.endsWith("re")) {
      return cleanInf.slice(0, -1); // vendre -> vendr-ai
    }
    return cleanInf; // finir -> finir-ai
  }

  function computeSubjunctive(verb, pres, cleanInf) {
    if (verb.subj) return verb.subj;
    if (verb.subjStem) {
      const s = verb.subjStem;
      const nv = verb.subjNousStem || s;
      return {
        je: s + "e",
        tu: s + "es",
        il: s + "e",
        nous: nv + "ions",
        vous: nv + "iez",
        ils: s + "ent"
      };
    }
    // Standard French rule: ils-present minus -ent for je/tu/il/ils; nous-present minus -ons for nous/vous
    const ilsStem = (pres.ils || "").endsWith("ent") ? pres.ils.slice(0, -3) : cleanInf.slice(0, -2);
    let nousStem = (pres.nous || "").endsWith("ons") ? pres.nous.slice(0, -3) : ilsStem;
    if ((verb.orth === "ger" || cleanInf.endsWith("ger")) && nousStem.endsWith("ge")) {
      nousStem = nousStem.slice(0, -1);
    }
    if ((verb.orth === "cer" || cleanInf.endsWith("cer")) && nousStem.endsWith("ç")) {
      nousStem = nousStem.slice(0, -1) + "c";
    }
    return {
      je: ilsStem + SUBJ_ENDINGS.je,
      tu: ilsStem + SUBJ_ENDINGS.tu,
      il: ilsStem + SUBJ_ENDINGS.il,
      nous: nousStem + SUBJ_ENDINGS.nous,
      vous: nousStem + SUBJ_ENDINGS.vous,
      ils: ilsStem + SUBJ_ENDINGS.ils
    };
  }

  function computePasseSimple(verb, cleanInf, group) {
    if (verb.ps) return verb.ps;
    if (cleanInf === "rendre compte") {
      return { je: "rendis compte", tu: "rendis compte", il: "rendit compte", nous: "rendîmes compte", vous: "rendîtes compte", ils: "rendirent compte" };
    }

    let forms;
    const irreg = PASSE_SIMPLE_IRREG[cleanInf];
    if (irreg) {
      const s = irreg.stem;
      if (irreg.type === "i") {
        forms = { je: s + "is", tu: s + "is", il: s + "it", nous: s + "îmes", vous: s + "îtes", ils: s + "irent" };
      } else if (irreg.type === "u") {
        forms = { je: s + "us", tu: s + "us", il: s + "ut", nous: s + "ûmes", vous: s + "ûtes", ils: s + "urent" };
      } else {
        forms = { je: s + "ins", tu: s + "ins", il: s + "int", nous: s + "înmes", vous: s + "întes", ils: s + "inrent" };
      }
    } else if (group === 1 || cleanInf === "aller") {
      const stem = cleanInf.slice(0, -2);
      const aStem = applyOrtBeforeAO(stem, verb);
      forms = {
        je: aStem + "ai",
        tu: aStem + "as",
        il: aStem + "a",
        nous: aStem + "âmes",
        vous: aStem + "âtes",
        ils: stem + "èrent"
      };
    } else {
      // 2nd group (-ir), regular -re, and remaining 3rd-group -ir (partir, dormir, ouvrir...)
      const stem = cleanInf.slice(0, -2);
      forms = {
        je: stem + "is",
        tu: stem + "is",
        il: stem + "it",
        nous: stem + "îmes",
        vous: stem + "îtes",
        ils: stem + "irent"
      };
    }

    if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir")) {
      return { je: "—", tu: "—", il: forms.il, nous: "—", vous: "—", ils: cleanInf === "pleuvoir" ? forms.ils : "—" };
    }
    return forms;
  }

  // Subjonctif imparfait is 100% regular from Passé simple 'tu' form (minus -s) across ALL French verbs!
  function computeSubjImparfait(verb, ps, cleanInf) {
    if (verb.subjImp) return verb.subjImp;
    if (cleanInf === "rendre compte") {
      return { je: "rendisse compte", tu: "rendisses compte", il: "rendît compte", nous: "rendissions compte", vous: "rendissiez compte", ils: "rendissent compte" };
    }
    if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir")) {
      const ilForm = cleanInf === "falloir" ? "fallût" : "plût";
      return { je: "—", tu: "—", il: ilForm, nous: "—", vous: "—", ils: cleanInf === "pleuvoir" ? "plussent" : "—" };
    }
    const tuPs = ps.tu || "";
    const base = tuPs.endsWith("s") ? tuPs.slice(0, -1) : tuPs;
    // 3rd person singular adds circumflex to final vowel (a->â, i->î, u->û) + t
    let ilBase = base;
    if (base.endsWith("in")) {
      ilBase = base.slice(0, -2) + "în";
    } else {
      const last = base.slice(-1);
      const circ = { a: "â", i: "î", u: "û" }[last];
      if (circ) ilBase = base.slice(0, -1) + circ;
    }
    return {
      je: base + "se",
      tu: base + "ses",
      il: ilBase + "t",
      nous: base + "sions",
      vous: base + "siez",
      ils: base + "sent"
    };
  }

  function computePp(verb, cleanInf, group) {
    if (verb.pp) return verb.pp;
    if (group === 1 && cleanInf.endsWith("er")) return cleanInf.slice(0, -2) + "é";
    if (group === 2 && cleanInf.endsWith("ir")) return cleanInf.slice(0, -1); // finir -> fini
    if (cleanInf.endsWith("re")) return cleanInf.slice(0, -2) + "u";
    return cleanInf.slice(0, -1);
  }

  function formatParticipleAgreement(pp, p, usesEtre, noAgree) {
    if (!usesEtre || noAgree) return pp;
    if (pp.endsWith("s") || pp.endsWith("x")) {
      return p.num === "pl" ? pp + "(es)" : pp + "(e)";
    }
    return p.num === "pl" ? pp + "(e)s" : pp + "(e)";
  }

  function formatPronounLabel(p, firstWord, hAspire) {
    if (p.id === "je" && startsWithVowelSound(firstWord, hAspire)) {
      return "j'";
    }
    return p.label;
  }

  function getReflSegment(p, nextWord, hAspire) {
    if (p.reflElide && startsWithVowelSound(nextWord, hAspire)) {
      return { text: p.reflElide, role: "refl", glue: true };
    }
    return { text: p.refl, role: "refl" };
  }

  function buildSegments(parts) {
    return parts.filter(function (p) { return p && p.text; });
  }

  function joinSegments(parts) {
    const clean = parts.filter(function (p) { return p && p.text; });
    let out = "";
    for (let i = 0; i < clean.length; i++) {
      if (i > 0 && !clean[i - 1].glue) out += " ";
      out += clean[i].text;
    }
    return out;
  }

  function splitSimpleStemEnding(word, stem) {
    if (!word || !stem || word.includes("/")) return [{ text: word, role: "verb" }];
    if (word !== stem && word.startsWith(stem)) {
      return [
        { text: stem, role: "stem", glue: true },
        { text: word.slice(stem.length), role: "ending" }
      ];
    }
    return [{ text: word, role: "verb" }];
  }

  function computeImperative(verb, pres, cleanInf, group, refl) {
    const cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; };
    let tuCore = verb.impTu;
    if (!tuCore) {
      tuCore = pres.tu;
      // Drop final -s for -er verbs (and ouvrir/offrir/souffrir/savoir/aller)
      if ((group === 1 || cleanInf === "aller" || /frir$|vrir$|llir$/.test(cleanInf)) && tuCore.endsWith("s")) {
        tuCore = tuCore.slice(0, -1);
      }
    }
    const nousCore = verb.impNous || pres.nous;
    const vousCore = verb.impVous || pres.vous;

    if (refl) {
      return {
        tu: cap(tuCore) + "-toi !",
        nous: cap(nousCore) + "-nous !",
        vous: cap(vousCore) + "-vous !"
      };
    }
    return {
      tu: cap(tuCore) + " !",
      nous: cap(nousCore) + " !",
      vous: cap(vousCore) + " !"
    };
  }

  function conjugate(verb, options) {
    const opts = options || {};
    const cleanInf = getCleanInfinitive(verb);
    const group = inferGroup(verb, cleanInf);
    const refl = Boolean(verb.refl);
    const hAspire = Boolean(verb.hAspire);

    // Reflexive verbs ALWAYS take être in French
    const defaultAux = refl ? "être" : verb.aux === "être" ? "être" : "avoir";
    const activeAux =
      !refl && verb.aux === "both" && (opts.aux === "être" || opts.aux === "avoir")
        ? opts.aux
        : defaultAux;
    const usesEtre = activeAux === "être";

    const pres = computePresent(verb, cleanInf, group);
    const imp = computeImparfait(verb, pres, cleanInf);
    const ps = computePasseSimple(verb, cleanInf, group);
    const futStem = computeFutureStem(verb, cleanInf, group);
    const subj = computeSubjunctive(verb, pres, cleanInf);
    const subjImp = computeSubjImparfait(verb, ps, cleanInf);
    const pp = computePp(verb, cleanInf, group);

    const partPres =
      verb.partPres ||
      ((pres.nous || "").endsWith("ons") ? pres.nous.slice(0, -3) + "ant" : cleanInf.slice(0, -2) + "ant");

    const imperative = computeImperative(verb, pres, cleanInf, group, refl);
    const auxTable = AUX_TABLES[activeAux];
    const baseStem = cleanInf.slice(0, -2);

    function buildRows(rowBuilder) {
      return PRONOUNS.map(function (p) { return rowBuilder(p); });
    }

    // Helper for compound tenses (auxTenseKey: "pres" | "imp" | "ps" | "fut" | "cond" | "subj" | "subjImp")
    function buildCompoundRows(auxKey, withQue) {
      return buildRows(function (p) {
        if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir") && p.id !== "il") {
          return {
            pronoun: p,
            pronounDisplay: withQue ? (p.id === "ils" ? "qu'ils / elles" : "que " + p.label) : p.label,
            text: "—",
            segments: [{ text: "—", role: "verb" }]
          };
        }
        const auxW = auxTable[auxKey][p.id];
        const ppForm = formatParticipleAgreement(pp, p, usesEtre, verb.noAgree);
        const segs = buildSegments([
          refl ? getReflSegment(p, auxW, false) : null,
          { text: auxW, role: "aux" },
          { text: ppForm, role: "pp" }
        ]);
        const firstWord = segs[0].text;
        const pronDisp = formatPronounLabel(p, firstWord, false);
        const finalPron = withQue ? (p.id === "il" || p.id === "ils" ? "qu'" : "que ") + pronDisp : pronDisp;
        return {
          pronoun: p,
          pronounDisplay: finalPron,
          text: joinSegments(segs),
          segments: segs
        };
      });
    }

    // Past tenses
    const pcRows = buildCompoundRows("pres", false);
    const pqpRows = buildCompoundRows("imp", false);
    const paRows = buildCompoundRows("ps", false);

    const psRows = buildRows(function (p) {
      const form = ps[p.id];
      if (form === "—") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const segs = buildSegments([
        refl ? getReflSegment(p, form, hAspire) : null,
        { text: form, role: "verb" }
      ]);
      const firstWord = segs[0].text;
      return {
        pronoun: p,
        pronounDisplay: formatPronounLabel(p, firstWord, refl ? false : hAspire),
        text: joinSegments(segs),
        segments: segs
      };
    });

    // Imparfait
    const impRows = buildRows(function (p) {
      const form = imp[p.id];
      if (form === "—") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const segs = buildSegments([
        refl ? getReflSegment(p, form, hAspire) : null,
        { text: form, role: "verb" }
      ]);
      const firstWord = segs[0].text;
      return {
        pronoun: p,
        pronounDisplay: formatPronounLabel(p, firstWord, refl ? false : hAspire),
        text: joinSegments(segs),
        segments: segs
      };
    });

    // Présent
    const presRows = buildRows(function (p) {
      const form = pres[p.id];
      if (form === "—") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const verbSegs =
        group === 1 && !verb.pres && !verb.orth
          ? splitSimpleStemEnding(form, baseStem)
          : [{ text: form, role: "verb" }];
      const segs = buildSegments(
        (refl ? [getReflSegment(p, form, hAspire)] : []).concat(verbSegs)
      );
      const firstWord = segs[0].text;
      return {
        pronoun: p,
        pronounDisplay: formatPronounLabel(p, firstWord, refl ? false : hAspire),
        text: joinSegments(segs),
        segments: segs
      };
    });

    // Future tenses
    const futRows = buildRows(function (p) {
      if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir") && p.id !== "il") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const form = futStem + FUT_ENDINGS[p.id];
      const verbSegs = [
        { text: futStem, role: "stem", glue: true },
        { text: FUT_ENDINGS[p.id], role: "ending" }
      ];
      const segs = buildSegments(
        (refl ? [getReflSegment(p, form, hAspire)] : []).concat(verbSegs)
      );
      const firstWord = segs[0].text;
      return {
        pronoun: p,
        pronounDisplay: formatPronounLabel(p, firstWord, refl ? false : hAspire),
        text: joinSegments(segs),
        segments: segs
      };
    });

    const fpRows = buildRows(function (p) {
      if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir") && p.id !== "il") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const allerW = ALLER_PRES[p.id];
      const segs = buildSegments([
        { text: allerW, role: "aux" },
        refl ? getReflSegment(p, cleanInf, hAspire) : null,
        { text: cleanInf, role: "inf" }
      ]);
      return {
        pronoun: p,
        pronounDisplay: p.label,
        text: joinSegments(segs),
        segments: segs
      };
    });

    const faRows = buildCompoundRows("fut", false);

    // Conditionnel présent & passé
    const condRows = buildRows(function (p) {
      if (verb.impersonal && (cleanInf === "falloir" || cleanInf === "pleuvoir") && p.id !== "il") {
        return { pronoun: p, pronounDisplay: p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const form = futStem + IMP_ENDINGS[p.id];
      const verbSegs = [
        { text: futStem, role: "stem", glue: true },
        { text: IMP_ENDINGS[p.id], role: "ending" }
      ];
      const segs = buildSegments(
        (refl ? [getReflSegment(p, form, hAspire)] : []).concat(verbSegs)
      );
      const firstWord = segs[0].text;
      return {
        pronoun: p,
        pronounDisplay: formatPronounLabel(p, firstWord, refl ? false : hAspire),
        text: joinSegments(segs),
        segments: segs
      };
    });

    const condPassRows = buildCompoundRows("cond", false);

    // Subjonctif (all 4 tenses)
    const subjRows = buildRows(function (p) {
      const form = subj[p.id];
      if (form === "—") {
        return { pronoun: p, pronounDisplay: (p.id === "il" || p.id === "ils" ? "qu'" : "que ") + p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const segs = buildSegments([
        refl ? getReflSegment(p, form, hAspire) : null,
        { text: form, role: "verb" }
      ]);
      const firstWord = segs[0].text;
      const pronDisp = formatPronounLabel(p, firstWord, refl ? false : hAspire);
      const quePrefix = p.id === "il" || p.id === "ils" ? "qu'" : "que ";
      return {
        pronoun: p,
        pronounDisplay: quePrefix + pronDisp,
        text: joinSegments(segs),
        segments: segs
      };
    });

    const subjPassRows = buildCompoundRows("subj", true);

    const subjImpRows = buildRows(function (p) {
      const form = subjImp[p.id];
      if (form === "—") {
        return { pronoun: p, pronounDisplay: (p.id === "il" || p.id === "ils" ? "qu'" : "que ") + p.label, text: "—", segments: [{ text: "—", role: "verb" }] };
      }
      const segs = buildSegments([
        refl ? getReflSegment(p, form, hAspire) : null,
        { text: form, role: "verb" }
      ]);
      const firstWord = segs[0].text;
      const pronDisp = formatPronounLabel(p, firstWord, refl ? false : hAspire);
      const quePrefix = p.id === "il" || p.id === "ils" ? "qu'" : "que ";
      return {
        pronoun: p,
        pronounDisplay: quePrefix + pronDisp,
        text: joinSegments(segs),
        segments: segs
      };
    });

    const subjPqpRows = buildCompoundRows("subjImp", true);

    const tenses = [
      {
        id: "pc",
        code: "Passé composé",
        frenchName: "Passé parlé (Spoken Past)",
        englishName: "Present Perfect",
        group: "past",
        groupLabel: "Past",
        formula: activeAux + " (présent) + " + pp + (usesEtre ? " (agrees with subject)" : ""),
        rows: pcRows
      },
      {
        id: "imp",
        code: "Imparfait",
        frenchName: "Passé descriptif & habituel",
        englishName: "Imperfect",
        group: "past",
        groupLabel: "Past",
        formula: "nous-stem + -ais · -ais · -ait · -ions · -iez · -aient",
        rows: impRows
      },
      {
        id: "pqp",
        code: "Plus-que-parfait",
        frenchName: "Passé antérieur au passé",
        englishName: "Past Perfect",
        group: "past",
        groupLabel: "Past",
        formula: (usesEtre ? "étais / était" : "avais / avait") + " + participe passé",
        rows: pqpRows
      },
      {
        id: "ps",
        code: "Passé simple",
        frenchName: "Passé littéraire (Narrative Past)",
        englishName: "Simple Past (Literary)",
        group: "past",
        groupLabel: "Past",
        isLiterary: true,
        literaryLabel: "Literary",
        formula: "used in novels, fairy tales, biographies & journalism",
        rows: psRows
      },
      {
        id: "pa",
        code: "Passé antérieur",
        frenchName: "Passé composé littéraire",
        englishName: "Past Anterior (Literary)",
        group: "past",
        groupLabel: "Past",
        isLiterary: true,
        literaryLabel: "Literary",
        formula: (usesEtre ? "fus / fut" : "eus / eut") + " + participe passé (literary partner of Passé simple)",
        rows: paRows
      },
      {
        id: "pres",
        code: "Présent",
        frenchName: "Indicatif présent",
        englishName: "Simple Present",
        group: "present",
        groupLabel: "Present · Now",
        isNow: true,
        formula:
          group === 1
            ? "1st group (-er): -e · -es · -e · -ons · -ez · -ent"
            : group === 2
            ? "2nd group (-ir): -is · -is · -it · -issons · -issez · -issent"
            : "3rd group / irregular endings",
        rows: presRows
      },
      {
        id: "fp",
        code: "Futur proche",
        frenchName: "Futur parlé (Near Future)",
        englishName: "Going to + Verb",
        group: "future",
        groupLabel: "Future",
        formula: "aller (présent) + infinitif",
        rows: fpRows
      },
      {
        id: "fut",
        code: "Futur simple",
        frenchName: "Futur de l'indicatif",
        englishName: "Simple Future",
        group: "future",
        groupLabel: "Future",
        formula: futStem + "- + -ai · -as · -a · -ons · -ez · -ont",
        rows: futRows
      },
      {
        id: "fa",
        code: "Futur antérieur",
        frenchName: "Futur accompli",
        englishName: "Future Perfect",
        group: "future",
        groupLabel: "Future",
        formula: (usesEtre ? "serai / sera" : "aurai / aura") + " + participe passé (will have + verb)",
        rows: faRows
      },
      {
        id: "cond",
        code: "Conditionnel présent",
        frenchName: "Politesse & hypothèse",
        englishName: "Present Conditional",
        group: "conditional",
        groupLabel: "Conditionnel",
        formula: futStem + "- + imparfait endings (-ais, -ait, -ions...)",
        rows: condRows
      },
      {
        id: "condpass",
        code: "Conditionnel passé",
        frenchName: "Regret & hypothèse passée",
        englishName: "Past Conditional",
        group: "conditional",
        groupLabel: "Conditionnel",
        formula: (usesEtre ? "serais / serait" : "aurais / aurait") + " + participe passé (would have + verb)",
        rows: condPassRows
      },
      {
        id: "subj",
        code: "Subjonctif présent",
        frenchName: "Mode du souhait & doute",
        englishName: "Present Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjonctif",
        formula: "que + subjunctive (after il faut que, vouloir que, bien que...)",
        rows: subjRows
      },
      {
        id: "subjpass",
        code: "Subjonctif passé",
        frenchName: "Antériorité au subjonctif",
        englishName: "Past Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjonctif",
        formula: "que + " + (usesEtre ? "sois / soit" : "aie / ait") + " + participe passé",
        rows: subjPassRows
      },
      {
        id: "subjimp",
        code: "Subjonctif imparfait",
        frenchName: "Subjonctif littéraire",
        englishName: "Imperfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjonctif",
        isLiterary: true,
        literaryLabel: "Literary",
        formula: "Passé simple (tu minus -s) + -se · -ses · -^t · -sions · -siez · -sent",
        rows: subjImpRows
      },
      {
        id: "subjpqp",
        code: "Subjonctif plus-que-parfait",
        frenchName: "Passé littéraire du subjonctif",
        englishName: "Pluperfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjonctif",
        isLiterary: true,
        literaryLabel: "Literary",
        formula: "que + " + (usesEtre ? "fusse / fût" : "eusse / eût") + " + participe passé",
        rows: subjPqpRows
      }
    ];

    const autoNotes = [];
    if (verb.note) autoNotes.push(verb.note);
    if (verb.aux === "both" && verb.auxNote) autoNotes.push(verb.auxNote);
    if (!verb.note) {
      if (group === 1) {
        if (verb.orth === "ger") autoNotes.push("1st group (-ger): keeps a silent 'e' before -ons and -ais so the 'g' stays soft ('nous mangeons', 'je mangeais').");
        else if (verb.orth === "cer") autoNotes.push("1st group (-cer): adds a cedilla 'ç' before 'o' and 'a' so the 'c' stays soft ('nous commençons', 'je commençais').");
        else if (verb.orth === "e-grave" || verb.orth === "eacute-grave") autoNotes.push("1st group stem-changing ('boot' verb): changes accent to 'è' for je/tu/il/ils while nous & vous keep the infinitive stem.");
        else if (verb.orth === "yer") autoNotes.push("1st group (-yer): changes 'y' → 'i' before silent '-e' (je/tu/il/ils & future stem).");
        else autoNotes.push("Regular 1st group (-er) verb — the largest and most predictable French verb family.");
      } else if (group === 2) {
        autoNotes.push("Regular 2nd group (-ir) verb: inserts '-iss-' in plural present, imparfait, and subjunctive.");
      } else {
        autoNotes.push("3rd group verb: memorize its present stem, past participle ('" + pp + "'), and future stem ('" + futStem + "-').");
      }
      if (refl) {
        autoNotes.push("Reflexive verb: ALWAYS takes 'être' in compound tenses (Passé composé & Plus-que-parfait).");
      } else if (usesEtre) {
        autoNotes.push("Takes 'être' in Passé composé & Plus-que-parfait (DR & MRS VANDERTRAMP), so the past participle agrees in gender & number with the subject.");
      }
    }

    const ex = verb.ex || buildGeneratedExamples(verb, { pres, imp, pp, futStem, activeAux, cleanInf, refl, hAspire });

    return {
      verb: verb,
      cleanInf: cleanInf,
      group: group,
      activeAux: activeAux,
      usesEtre: usesEtre,
      principalParts: {
        infinitif: verb.inf,
        presentNous: "nous " + pres.nous,
        participePasse: pp,
        participePresent: partPres,
        futurStem: futStem + "-",
        auxiliaire: !refl && verb.aux === "both" ? "avoir / être" : activeAux
      },
      imperative: imperative,
      tenses: tenses,
      notes: autoNotes,
      examples: ex
    };
  }

  function buildGeneratedExamples(verb, forms) {
    const { pres, imp, pp, futStem, activeAux, cleanInf, refl, hAspire } = forms;
    const jePresPron = refl
      ? startsWithVowelSound(pres.je, hAspire) ? "Je m'" : "Je me "
      : startsWithVowelSound(pres.je, hAspire) ? "J'" : "Je ";
    const jeImpPron = refl
      ? startsWithVowelSound(imp.je, hAspire) ? "Je m'" : "Je me "
      : startsWithVowelSound(imp.je, hAspire) ? "J'" : "Je ";
    const jeFutForm = futStem + "ai";
    const jeFutPron = refl
      ? startsWithVowelSound(jeFutForm, hAspire) ? "Je m'" : "Je me "
      : startsWithVowelSound(jeFutForm, hAspire) ? "J'" : "Je ";
    const pcAux = activeAux === "être" ? (refl ? "Je me suis " : "Je suis ") : "J'ai ";

    if (verb.impersonal) {
      return {
        pres: "Il " + pres.il + " aujourd'hui.",
        imp: "Hier, il " + imp.il + " beaucoup.",
        pc: "Il " + (activeAux === "être" ? "est " : "a ") + pp + " ce matin.",
        fut: "Demain, il " + futStem + "a probablement."
      };
    }

    return {
      pres: jePresPron + pres.je + " aujourd'hui.",
      pc: "Hier, " + pcAux.toLowerCase() + pp + ".",
      imp: "Avant, " + jeImpPron.toLowerCase() + imp.je + " souvent.",
      fut: "Demain, " + jeFutPron.toLowerCase() + jeFutForm + "."
    };
  }

  function createCustomRegularVerb(rawInput) {
    let cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    let refl = false;
    if (cleaned.startsWith("s'")) {
      refl = true;
      cleaned = cleaned.slice(2).trim();
    } else if (cleaned.startsWith("se ")) {
      refl = true;
      cleaned = cleaned.slice(3).trim();
    }
    if (!/^[a-zàâäéèêëîïôöùûüçœ-]{3,}$/.test(cleaned)) return null;
    if (!(cleaned.endsWith("er") || cleaned.endsWith("ir") || cleaned.endsWith("re"))) return null;

    const group = cleaned.endsWith("er") ? 1 : cleaned.endsWith("ir") ? 2 : 3;
    const orth = cleaned.endsWith("ger") ? "ger" : cleaned.endsWith("cer") ? "cer" : cleaned.endsWith("oyer") || cleaned.endsWith("uyer") ? "yer" : undefined;
    const prefix = refl ? (startsWithVowelSound(cleaned, false) ? "s'" : "se ") : "";
    return {
      inf: prefix + cleaned,
      en: "Custom regular verb (auto-conjugated)",
      level: "Auto",
      type: "regular",
      group: group,
      orth: orth,
      aux: refl ? "être" : "avoir",
      refl: refl,
      isCustom: true,
      note: "Auto-conjugated as a regular French " + (group === 1 ? "1st group (-er)" : group === 2 ? "2nd group (-ir)" : "3rd group (-re)") + " verb. Double-check if this verb is irregular or takes 'être'."
    };
  }

  function buildSearchIndex(verbs) {
    return verbs.map(function (verb) {
      const conj = conjugate(verb);
      const cleanInf = conj.cleanInf.toLowerCase();
      const fullInf = verb.inf.toLowerCase();
      const enLower = verb.en.toLowerCase();

      const formMap = new Map();
      function addForm(str, label) {
        if (!str) return;
        const w = str.trim().toLowerCase();
        if (w && w !== cleanInf && !formMap.has(w)) formMap.set(w, label);
      }

      const presRows = conj.tenses.find((t) => t.id === "pres").rows;
      const futRows = conj.tenses.find((t) => t.id === "fut").rows;
      const subjRows = conj.tenses.find((t) => t.id === "subj").rows;
      addForm(presRows[0].text, "Présent (je)");
      addForm(presRows[2].text, "Présent (il/elle)");
      addForm(presRows[3].text, "Présent (nous)");
      addForm(presRows[5].text, "Présent (ils)");
      addForm(conj.principalParts.participePasse, "Participe passé");
      addForm(futRows[0].text, "Futur simple");
      addForm(subjRows[0].text, "Subjonctif");

      const stripFormMap = new Map();
      formMap.forEach(function (lbl, f) {
        const s = stripFrenchAccents(f);
        if (!stripFormMap.has(s)) stripFormMap.set(s, { form: f, label: lbl });
      });

      return {
        verb: verb,
        conj: conj,
        fullInf: fullInf,
        cleanInf: cleanInf,
        cleanStrip: stripFrenchAccents(cleanInf),
        fullStrip: stripFrenchAccents(fullInf),
        enLower: enLower,
        formMap: formMap,
        stripFormMap: stripFormMap
      };
    });
  }

  function searchVerbs(index, rawQuery, limit) {
    const max = limit || 10;
    const q = (rawQuery || "").trim().toLowerCase();
    if (!q) return [];
    const qStrip = stripFrenchAccents(q);
    const enQ = q.startsWith("to ") ? q.slice(3).trim() : q;
    const results = [];

    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;
      let matchType = null;
      let matchHint = null;

      if (item.cleanInf === q || item.fullInf === q || item.cleanStrip === qStrip || item.fullStrip === qStrip) {
        score = 1000;
        matchType = "inf-exact";
      } else if (item.cleanInf.startsWith(q) || item.fullInf.startsWith(q) || item.cleanStrip.startsWith(qStrip) || item.fullStrip.startsWith(qStrip)) {
        score = 850 - Math.min(item.cleanInf.length, 40);
        matchType = "inf-prefix";
      } else if (item.formMap.has(q)) {
        score = 760;
        matchType = "form-exact";
        matchHint = item.formMap.get(q) + ' "' + q + '"';
      } else if (item.stripFormMap.has(qStrip)) {
        const hit = item.stripFormMap.get(qStrip);
        score = 750;
        matchType = "form-exact";
        matchHint = hit.label + ' "' + hit.form + '"';
      } else if (item.cleanInf.includes(q) || item.cleanStrip.includes(qStrip)) {
        score = 620 - item.cleanStrip.indexOf(qStrip) * 5;
        matchType = "inf-sub";
      } else {
        let matchedForm = null;
        if (q.length >= 2) {
          for (const [f, lbl] of item.formMap.entries()) {
            if (f.startsWith(q) || stripFrenchAccents(f).startsWith(qStrip)) {
              matchedForm = { form: f, label: lbl };
              break;
            }
          }
        }
        const enMatchIdx = enQ.length >= 2 ? item.enLower.indexOf(enQ) : -1;
        const enWordStart = enMatchIdx === 0 || (enMatchIdx > 0 && /[\s(/,-]/.test(item.enLower[enMatchIdx - 1]));

        if (enWordStart) {
          score = 560 - enMatchIdx;
          matchType = "en";
        } else if (matchedForm) {
          score = 520;
          matchType = "form-prefix";
          matchHint = matchedForm.label + ' "' + matchedForm.form + '"';
        } else if (enMatchIdx >= 0) {
          score = 420 - enMatchIdx;
          matchType = "en";
        }
      }

      if (score > 0) {
        const levelBoost = item.verb.level === "A1" ? 18 : item.verb.level === "A2" ? 10 : item.verb.level === "B1" ? 4 : 0;
        const baseBoost = !item.verb.refl ? 5 : 0;
        results.push({
          verb: item.verb,
          conj: item.conj,
          score: score + levelBoost + baseBoost,
          matchType: matchType,
          matchHint: matchHint
        });
      }
    }

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.verb.inf.localeCompare(b.verb.inf, "fr");
    });

    return results.slice(0, max);
  }

  global.FrenchConjugator = {
    PRONOUNS: PRONOUNS,
    conjugate: conjugate,
    createCustomRegularVerb: createCustomRegularVerb,
    buildSearchIndex: buildSearchIndex,
    searchVerbs: searchVerbs,
    stripFrenchAccents: stripFrenchAccents,
    startsWithVowelSound: startsWithVowelSound
  };
})(typeof window !== "undefined" ? window : globalThis);
