/**
 * German Verb Conjugation Engine (Konjugier)
 * Computes all 8 core German tenses & moods (Past → Present → Future → Konjunktiv II):
 *  - Plusquamperfekt (Past Perfect)
 *  - Präteritum (Simple Past)
 *  - Perfekt (Present Perfect)
 *  - Präsens (Simple Present)
 *  - Futur I (Simple Future)
 *  - Futur II (Future Perfect)
 *  - Konjunktiv II (Conditional / Wishes / Politeness)
 *  - Konjunktiv II Perfekt (Past Conditional)
 * Plus Imperativ (du / ihr / Sie), Partizip I & II, zu + Infinitiv,
 * separable/inseparable/-ieren rules, accusative & dative reflexives,
 * umlaut-tolerant search indexing, and live auto-conjugation for unlisted regular verbs.
 */
(function (global) {
  "use strict";

  const PRONOUNS = [
    { id: "ich", label: "ich", en: "I", reflAcc: "mich", reflDat: "mir", num: "sg" },
    { id: "du", label: "du", en: "you (informal)", reflAcc: "dich", reflDat: "dir", num: "sg" },
    { id: "er", label: "er / sie / es", en: "he / she / it", reflAcc: "sich", reflDat: "sich", num: "sg" },
    { id: "wir", label: "wir", en: "we", reflAcc: "uns", reflDat: "uns", num: "pl" },
    { id: "ihr", label: "ihr", en: "you (plural)", reflAcc: "euch", reflDat: "euch", num: "pl" },
    { id: "sie", label: "sie / Sie", en: "they / you (formal)", reflAcc: "sich", reflDat: "sich", num: "pl" }
  ];

  const AUX_TABLES = {
    haben: {
      praes: { ich: "habe", du: "hast", er: "hat", wir: "haben", ihr: "habt", sie: "haben" },
      praet: { ich: "hatte", du: "hattest", er: "hatte", wir: "hatten", ihr: "hattet", sie: "hatten" },
      konj1: { ich: "habe", du: "habest", er: "habe", wir: "haben", ihr: "habet", sie: "haben" },
      konj2: { ich: "hätte", du: "hättest", er: "hätte", wir: "hätten", ihr: "hättet", sie: "hätten" },
      inf: "haben"
    },
    sein: {
      praes: { ich: "bin", du: "bist", er: "ist", wir: "sind", ihr: "seid", sie: "sind" },
      praet: { ich: "war", du: "warst", er: "war", wir: "waren", ihr: "wart", sie: "waren" },
      konj1: { ich: "sei", du: "seist", er: "sei", wir: "seien", ihr: "seiet", sie: "seien" },
      konj2: { ich: "wäre", du: "wärst", er: "wäre", wir: "wären", ihr: "wärt", sie: "wären" },
      inf: "sein"
    }
  };

  const WERDEN = {
    praes: { ich: "werde", du: "wirst", er: "wird", wir: "werden", ihr: "werdet", sie: "werden" },
    konj1: { ich: "werde", du: "werdest", er: "werde", wir: "werden", ihr: "werdet", sie: "werden" },
    konj2: { ich: "würde", du: "würdest", er: "würde", wir: "würden", ihr: "würdet", sie: "würden" }
  };

  // Canonical inseparable German verb prefixes (never split, never take ge-)
  const INSEPARABLE_PREFIXES = ["miss", "emp", "ent", "ver", "zer", "be", "er", "ge"];

  function normalizeGerman(str) {
    return (str || "")
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss");
  }

  function stripGermanDiacritics(str) {
    return (str || "")
      .toLowerCase()
      .replace(/ä/g, "a")
      .replace(/ö/g, "o")
      .replace(/ü/g, "u")
      .replace(/ß/g, "s");
  }

  function getReflPronoun(p, reflCase) {
    return reflCase === "dat" ? p.reflDat : p.reflAcc;
  }

  // Strip parenthetical disambiguator & leading "sich "
  function getCleanInfinitive(verb) {
    let raw = verb.inf.replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (raw.startsWith("sich ")) {
      raw = raw.slice(5).trim();
    }
    return raw;
  }

  // Base verb without separable prefix (e.g. "anrufen" -> "rufen", "fernsehen" -> "sehen")
  function getBaseInfinitive(verb) {
    const clean = getCleanInfinitive(verb);
    if (verb.sep && clean.startsWith(verb.sep)) {
      return clean.slice(verb.sep.length).trim();
    }
    return clean;
  }

  // Extract verb stem from base infinitive (handles -en, -eln, -ern, -n)
  function deriveStem(baseInf) {
    if (/(el|er)n$/i.test(baseInf)) {
      return baseInf.slice(0, -1); // sammeln -> sammel, wandern -> wander
    }
    if (baseInf.endsWith("en")) {
      return baseInf.slice(0, -2); // machen -> mach, arbeiten -> arbeit
    }
    if (baseInf.endsWith("n")) {
      return baseInf.slice(0, -1); // tun -> tu, sein -> sei
    }
    return baseInf;
  }

  // Phonological -e- insertion rule: stems ending in -d, -t, or non-(l/r/h/m/n) consonant + m/n (and ch + m/n)
  function needsEInsertion(stem) {
    const s = (stem || "").toLowerCase();
    if (/[dt]$/.test(s)) return true;
    if (/ch[mn]$/.test(s)) return true;
    if (/[bcdfgkpqstvwxzß][mn]$/.test(s)) return true;
    return false;
  }

  // Sibilant rule for du: stems ending in s, ß, z, x take -t instead of -st
  function isSibilantStem(stem) {
    return /[sßzx]$/i.test(stem || "");
  }

  function isIerenVerb(baseInf) {
    return /ieren$/i.test(baseInf || "");
  }

  function hasAutoInseparablePrefix(baseInf) {
    const lower = (baseInf || "").toLowerCase();
    return INSEPARABLE_PREFIXES.some(function (p) {
      if (!lower.startsWith(p)) return false;
      const rest = lower.slice(p.length);
      const restStem = deriveStem(rest);
      // Exclude false positives like geben, gehen, gelten, beten, bellen, erben, essen
      if (lower === "beten" || lower === "bellen" || lower === "erben" || lower === "beugen" || lower === "bersten") {
        return false;
      }
      return restStem.length >= 3 && /[aeiouyäöü]/i.test(restStem);
    });
  }

  function buildSegments(parts) {
    return parts.filter(function (p) {
      return p && p.text;
    });
  }

  function joinSegments(parts) {
    const clean = parts.filter(function (p) {
      return p && p.text;
    });
    let out = "";
    for (let i = 0; i < clean.length; i++) {
      if (i > 0 && !clean[i - 1].glue) out += " ";
      out += clean[i].text;
    }
    return out;
  }

  function splitFiniteStemEnding(word, stem) {
    if (!word || !stem || word.includes("/")) {
      return [{ text: word, role: "verb" }];
    }
    if (word !== stem && word.startsWith(stem)) {
      return [
        { text: stem, role: "stem", glue: true },
        { text: word.slice(stem.length), role: "ending" }
      ];
    }
    return [{ text: word, role: "verb" }];
  }

  // Compute Präsens forms (without separable prefix)
  function computePraesens(verb, baseInf, stem) {
    if (verb.praes) {
      return {
        ich: verb.praes.ich,
        du: verb.praes.du,
        er: verb.praes.er,
        wir: verb.praes.wir || baseInf,
        ihr: verb.praes.ihr,
        sie: verb.praes.sie || verb.praes.wir || baseInf
      };
    }

    const eIns = needsEInsertion(stem);
    const sib = isSibilantStem(stem);
    const isEln = /eln$/i.test(baseInf);

    const ichForm = isEln ? stem.slice(0, -2) + "le" : stem + "e";
    const duDefault = eIns ? stem + "est" : sib ? stem + "t" : stem + "st";
    const erDefault = eIns ? stem + "et" : stem + "t";
    const ihrDefault = eIns ? stem + "et" : stem + "t";

    return {
      ich: verb.ich || ichForm,
      du: verb.du || duDefault,
      er: verb.er || erDefault,
      wir: baseInf,
      ihr: verb.ihr || ihrDefault,
      sie: baseInf
    };
  }

  // Compute Präteritum forms (without separable prefix)
  function computePraeteritum(verb, stem) {
    if (verb.praetForms) {
      return verb.praetForms;
    }

    if (verb.praet) {
      const p = verb.praet;
      // Weak / mixed / modal past stems ending in -te (e.g. brachte, dachte, kannte, konnte, wusste, hatte)
      const isWeakLike =
        verb.type === "weak" ||
        verb.type === "mixed" ||
        verb.type === "modal" ||
        (verb.type === "irregular" && p.endsWith("te"));

      if (isWeakLike && p.endsWith("te")) {
        return {
          ich: p,
          du: p + "st",
          er: p,
          wir: p + "n",
          ihr: p + "t",
          sie: p + "n"
        };
      }

      // Strong Präteritum stem (e.g. sprach, ging, kam, fand, las, saß, bat, hielt, war, schrie)
      if (p.endsWith("e")) {
        return {
          ich: p,
          du: p + "st",
          er: p,
          wir: p + "n",
          ihr: p + "t",
          sie: p + "n"
        };
      }
      const needsDuE = /[dtsßzx]$/i.test(p);
      const needsIhrE = /[dt]$/i.test(p);
      return {
        ich: p,
        du: needsDuE ? p + "est" : p + "st",
        er: p,
        wir: p + "en",
        ihr: needsIhrE ? p + "et" : p + "t",
        sie: p + "en"
      };
    }

    // Standard regular weak Präteritum
    const pBase = stem + (needsEInsertion(stem) ? "ete" : "te");
    return {
      ich: pBase,
      du: pBase + "st",
      er: pBase,
      wir: pBase + "n",
      ihr: pBase + "t",
      sie: pBase + "n"
    };
  }

  // Compute Konjunktiv I Präsens (Indirect Speech — always infinitive stem, only "sein" is irregular)
  function computeKonj1Praesens(baseInf, stem) {
    if (baseInf === "sein") {
      return { ich: "sei", du: "seist", er: "sei", wir: "seien", ihr: "seiet", sie: "seien" };
    }
    if (baseInf === "tun") {
      return { ich: "tue", du: "tuest", er: "tue", wir: "tuen", ihr: "tuet", sie: "tuen" };
    }
    if (/eln$/i.test(baseInf)) {
      const s = stem.slice(0, -2) + "l";
      return { ich: s + "e", du: s + "est", er: s + "e", wir: baseInf, ihr: s + "et", sie: baseInf };
    }
    if (/ern$/i.test(baseInf)) {
      return { ich: stem + "e", du: stem + "est", er: stem + "e", wir: baseInf, ihr: stem + "et", sie: baseInf };
    }
    return {
      ich: stem + "e",
      du: stem + "est",
      er: stem + "e",
      wir: baseInf,
      ihr: stem + "et",
      sie: baseInf
    };
  }

  // Compute synthetic Konjunktiv II table from a 1sg stem (e.g. "wäre", "hätte", "könnte", "käme", "ginge")
  function expandKonj2From1sg(k1) {
    if (!k1) return null;
    if (k1 === "wäre") {
      return { ich: "wäre", du: "wärst", er: "wäre", wir: "wären", ihr: "wärt", sie: "wären" };
    }
    return {
      ich: k1,
      du: k1 + "st",
      er: k1,
      wir: k1 + "n",
      ihr: k1 + "t",
      sie: k1 + "n"
    };
  }

  // Compute weak Partizip II automatically
  function computeWeakPp(verb, baseInf, stem) {
    const ending = needsEInsertion(stem) ? "et" : "t";
    const basePart = stem + ending;
    const noGeBase =
      isIerenVerb(baseInf) ||
      Boolean(verb.insep) ||
      hasAutoInseparablePrefix(baseInf);

    if (verb.sep) {
      return noGeBase ? verb.sep + basePart : verb.sep + "ge" + basePart;
    }
    if (noGeBase) {
      return basePart;
    }
    return "ge" + basePart;
  }

  // Compute Imperativ (du / ihr / Sie)
  function computeImperative(verb, baseInf, stem, praes, sep, refl, reflCase) {
    const duRefl = refl ? (reflCase === "dat" ? "dir" : "dich") : null;
    const ihrRefl = refl ? "euch" : null;
    const sieRefl = refl ? "sich" : null;

    let duImpCore = verb.impDu;
    if (!duImpCore) {
      if (verb.du) {
        // Check e -> i / ie stem vowel change in du (e.g. sprichst -> sprich, isst -> iss, liest -> lies, nimmst -> nimm)
        const duStem = /[sßzx]t$/i.test(verb.du) ? verb.du.slice(0, -1) : verb.du.replace(/st$/, "");
        const hasEtoIChange =
          /[e]/i.test(stem) &&
          /[i]/i.test(duStem) &&
          !/[äö]/i.test(duStem) &&
          duStem !== stem;
        if (hasEtoIChange) {
          duImpCore = duStem;
        }
      }
      if (!duImpCore) {
        if (/eln$/i.test(baseInf)) {
          duImpCore = stem.slice(0, -2) + "le";
        } else if (/ern$/i.test(baseInf)) {
          duImpCore = stem + "e";
        } else if (needsEInsertion(stem)) {
          duImpCore = stem + "e";
        } else {
          duImpCore = stem;
        }
      }
    }

    const cap = function (s) {
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
    };

    const duFull = cap([duImpCore, duRefl, sep].filter(Boolean).join(" ")) + "!";
    const ihrCore = verb.impIhr || praes.ihr;
    const ihrFull = cap([ihrCore, ihrRefl, sep].filter(Boolean).join(" ")) + "!";
    const sieCore = verb.impSie || baseInf;
    const sieFull = cap([sieCore, "Sie", sieRefl, sep].filter(Boolean).join(" ")) + "!";

    return {
      du: duFull,
      ihr: ihrFull,
      sie: sieFull
    };
  }

  function conjugate(verb, options) {
    const opts = options || {};
    const cleanInf = getCleanInfinitive(verb);
    const baseInf = getBaseInfinitive(verb);
    const stem = verb.stem || deriveStem(baseInf);
    const sep = verb.sep || null;
    const refl = Boolean(verb.refl);
    const reflCase = verb.reflCase || "acc";

    const defaultAux = verb.aux === "sein" ? "sein" : "haben";
    const activeAux =
      verb.aux === "both" && (opts.aux === "sein" || opts.aux === "haben")
        ? opts.aux
        : defaultAux;

    const praes = computePraesens(verb, baseInf, stem);
    const praet = computePraeteritum(verb, stem);
    const pp = verb.pp || computeWeakPp(verb, baseInf, stem);
    const konj1 = computeKonj1Praesens(baseInf, stem);
    const konj2Table = verb.konj2Forms || expandKonj2From1sg(verb.konj2);

    // Partizip I
    const partizip1 = (refl ? "sich " : "") + cleanInf + "d";

    // zu + Infinitiv (separable verbs insert "zu": anzurufen, aufzumachen)
    const zuInfinitiv = sep
      ? (refl ? "sich " : "") + sep + "zu" + baseInf
      : (refl ? "sich " : "") + "zu " + cleanInf;

    const imperative = computeImperative(verb, baseInf, stem, praes, sep, refl, reflCase);
    const auxTable = AUX_TABLES[activeAux];

    function buildRows(rowBuilder) {
      return PRONOUNS.map(function (p) {
        return rowBuilder(p);
      });
    }

    // 1. Plusquamperfekt (Past Perfect)
    const plusqRows = buildRows(function (p) {
      const segs = buildSegments([
        { text: auxTable.praet[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 2. Präteritum (Simple Past)
    const praetRows = buildRows(function (p) {
      const form = praet[p.id];
      const verbSegs =
        verb.type === "weak" ? splitFiniteStemEnding(form, stem) : [{ text: form, role: "verb" }];
      const segs = buildSegments(
        verbSegs.concat([
          refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ])
      );
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 3. Perfekt (Present Perfect — main spoken past)
    const perfRows = buildRows(function (p) {
      const segs = buildSegments([
        { text: auxTable.praes[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 4. Präsens (Simple Present)
    const praesRows = buildRows(function (p) {
      const form = praes[p.id];
      const isVowelChanged = (p.id === "du" || p.id === "er") && Boolean(verb.du || verb.er || verb.praes);
      const verbSegs =
        !verb.praes && !isVowelChanged
          ? splitFiniteStemEnding(form, stem)
          : [{ text: form, role: "verb" }];
      const segs = buildSegments(
        verbSegs.concat([
          refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ])
      );
      const row = { pronoun: p, text: joinSegments(segs), segments: segs };
      if (isVowelChanged && verb.vowelChange) {
        row.note = verb.vowelChange;
      }
      return row;
    });

    // 5. Futur I (Simple Future)
    const fut1Rows = buildRows(function (p) {
      const segs = buildSegments([
        { text: WERDEN.praes[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: cleanInf, role: "inf" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 6. Futur II (Future Perfect)
    const fut2Rows = buildRows(function (p) {
      const segs = buildSegments([
        { text: WERDEN.praes[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" },
        { text: auxTable.inf, role: "aux" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 7. Konjunktiv I Präsens (Reported Present)
    const konj1PraesRows = buildRows(function (p) {
      const form = konj1[p.id];
      const verbSegs = baseInf === "sein" ? [{ text: form, role: "verb" }] : splitFiniteStemEnding(form, stem);
      const segs = buildSegments(
        verbSegs.concat([
          refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ])
      );
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 8. Konjunktiv I Perfekt (Reported Past)
    const konj1PerfRows = buildRows(function (p) {
      const segs = buildSegments([
        { text: auxTable.konj1[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 9. Konjunktiv I Futur I (Reported Future)
    const konj1Fut1Rows = buildRows(function (p) {
      const segs = buildSegments([
        { text: WERDEN.konj1[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: cleanInf, role: "inf" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 10. Konjunktiv I Futur II (Reported Future Perfect)
    const konj1Fut2Rows = buildRows(function (p) {
      const segs = buildSegments([
        { text: WERDEN.konj1[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" },
        { text: auxTable.inf, role: "aux" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // 11. Konjunktiv II (Conditional / Polite / Wishes)
    const useSyntheticKonj2 = Boolean(verb.preferSyntheticKonj2 && konj2Table);
    const konj2Rows = buildRows(function (p) {
      if (useSyntheticKonj2) {
        const segs = buildSegments([
          { text: konj2Table[p.id], role: "verb" },
          refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ]);
        return { pronoun: p, text: joinSegments(segs), segments: segs };
      }

      const segs = buildSegments([
        { text: WERDEN.konj2[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: cleanInf, role: "inf" }
      ]);
      const row = { pronoun: p, text: joinSegments(segs), segments: segs };
      if (konj2Table) {
        row.altKonj2 = [konj2Table[p.id], refl ? getReflPronoun(p, reflCase) : null, sep]
          .filter(Boolean)
          .join(" ");
      }
      return row;
    });

    // 8. Konjunktiv II Perfekt (Past Conditional: hätte / wäre + Partizip II)
    const konj2PerfRows = buildRows(function (p) {
      const segs = buildSegments([
        { text: auxTable.konj2[p.id], role: "aux" },
        refl ? { text: getReflPronoun(p, reflCase), role: "refl" } : null,
        { text: pp, role: "pp" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const tenses = [
      {
        id: "plusq",
        code: "Plusquamperfekt",
        germanName: "Vorvergangenheit",
        englishName: "Past Perfect",
        group: "past",
        groupLabel: "Past",
        formula: (activeAux === "sein" ? "war / waren" : "hatte / hatten") + " + Partizip II",
        rows: plusqRows
      },
      {
        id: "praet",
        code: "Präteritum",
        germanName: "1. Vergangenheit",
        englishName: "Simple Past",
        group: "past",
        groupLabel: "Past",
        formula:
          verb.type === "weak"
            ? "Stamm + " + (needsEInsertion(stem) ? "-ete / -etest / -eten" : "-te / -test / -ten")
            : "strong / irregular past stem (" + praet.ich + ")",
        rows: praetRows
      },
      {
        id: "perf",
        code: "Perfekt",
        germanName: "2. Vergangenheit (Spoken Past)",
        englishName: "Present Perfect",
        group: "present",
        groupLabel: "Present",
        formula: activeAux + " (Präsens) + Partizip II",
        rows: perfRows
      },
      {
        id: "praes",
        code: "Präsens",
        germanName: "Gegenwart",
        englishName: "Simple Present",
        group: "present",
        groupLabel: "Present · Now",
        isNow: true,
        formula: verb.vowelChange
          ? "Vokalwechsel (" + verb.vowelChange + ") in du & er/sie/es"
          : "-e · -st · -t · -en · -t · -en",
        rows: praesRows
      },
      {
        id: "fut1",
        code: "Futur I",
        germanName: "Zukunft",
        englishName: "Simple Future",
        group: "future",
        groupLabel: "Future",
        formula: "werden (Präsens) + Infinitiv",
        rows: fut1Rows
      },
      {
        id: "fut2",
        code: "Futur II",
        germanName: "Vollendete Zukunft",
        englishName: "Future Perfect",
        group: "future",
        groupLabel: "Future",
        formula: "werden + Partizip II + " + activeAux,
        rows: fut2Rows
      },
      {
        id: "konj1praes",
        code: "Konjunktiv I Präsens",
        germanName: "Indirekte Rede · Gegenwart",
        englishName: "Reported Present",
        group: "subjunctive",
        groupLabel: "Konjunktiv I",
        isLiterary: true,
        literaryLabel: "News / Reported",
        formula: baseInf === "sein" ? "irregular: sei · seist · sei · seien · seiet · seien" : "infinitive stem + -e · -est · -e · -en · -et · -en",
        rows: konj1PraesRows
      },
      {
        id: "konj1perf",
        code: "Konjunktiv I Perfekt",
        germanName: "Indirekte Rede · Vergangenheit",
        englishName: "Reported Past",
        group: "subjunctive",
        groupLabel: "Konjunktiv I",
        isLiterary: true,
        literaryLabel: "News / Reported",
        formula: (activeAux === "sein" ? "sei / seien" : "habe / haben") + " + Partizip II",
        rows: konj1PerfRows
      },
      {
        id: "konj1fut1",
        code: "Konjunktiv I Futur I",
        germanName: "Indirekte Rede · Zukunft",
        englishName: "Reported Future",
        group: "subjunctive",
        groupLabel: "Konjunktiv I",
        isLiterary: true,
        literaryLabel: "News / Reported",
        formula: "werde / werdest / werde + Infinitiv",
        rows: konj1Fut1Rows
      },
      {
        id: "konj1fut2",
        code: "Konjunktiv I Futur II",
        germanName: "Indirekte Rede · Vollendete Zukunft",
        englishName: "Reported Future Perfect",
        group: "subjunctive",
        groupLabel: "Konjunktiv I",
        isLiterary: true,
        literaryLabel: "Formal / Rare",
        formula: "werde + Partizip II + " + activeAux,
        rows: konj1Fut2Rows
      },
      {
        id: "konj2",
        code: "Konjunktiv II",
        germanName: useSyntheticKonj2 ? "Direkte Form (Möglichkeitsform)" : "würde-Form (Möglichkeitsform)",
        englishName: "Conditional / Polite",
        group: "conditional",
        groupLabel: "Konjunktiv II",
        formula: useSyntheticKonj2
          ? "synthetic Konjunktiv II (" + konj2Table.ich + ")"
          : "würde + Infinitiv" + (konj2Table ? " (also: " + konj2Table.ich + ")" : ""),
        rows: konj2Rows
      },
      {
        id: "konj2perf",
        code: "Konjunktiv II Perfekt",
        germanName: "Vergangenheit der Möglichkeit",
        englishName: "Conditional Perfect",
        group: "conditional",
        groupLabel: "Konjunktiv II",
        formula: (activeAux === "sein" ? "wäre / wären" : "hätte / hätten") + " + Partizip II",
        rows: konj2PerfRows
      }
    ];

    // Auto-notes
    const autoNotes = [];
    if (verb.note) autoNotes.push(verb.note);
    if (verb.aux === "both" && verb.auxNote) autoNotes.push(verb.auxNote);
    if (!verb.note) {
      if (verb.type === "weak") {
        if (isIerenVerb(baseInf)) {
          autoNotes.push("Regular verb ending in '-ieren': never takes 'ge-' in Partizip II (" + pp + ").");
        } else if (needsEInsertion(stem)) {
          autoNotes.push("Regular (weak) verb with stem ending in -t/-d/-n/-m: inserts an extra '-e-' before -st, -t, and -te for smooth pronunciation.");
        } else if (isSibilantStem(stem)) {
          autoNotes.push("Regular (weak) verb with sibilant stem (-s/-ß/-z/-x): 'du' takes just '-t' instead of '-st' (" + praes.du + ").");
        } else {
          autoNotes.push("Regular (weak) verb: follows standard endings (-e, -st, -t, -en, -t, -en) and Präteritum '-te'.");
        }
      } else if (verb.type === "strong") {
        autoNotes.push(
          "Strong verb (Ablaut vowel change): " +
            cleanInf +
            " → " +
            (sep ? praet.er + " " + sep : praet.er) +
            " → " +
            pp +
            (verb.vowelChange ? " (present stem change: " + verb.vowelChange + ")." : ".")
        );
      } else if (verb.type === "mixed") {
        autoNotes.push("Mixed verb: changes its stem vowel like a strong verb, but takes weak endings (-te / -t).");
      }
      if (sep) {
        autoNotes.push(
          "Separable prefix '" +
            sep +
            "-': kicks to the end in Präsens & Präteritum, inserts '-ge-' in Partizip II (" +
            pp +
            "), and inserts '-zu-' (" +
            zuInfinitiv +
            ")."
        );
      } else if (verb.insep) {
        autoNotes.push("Inseparable prefix: never splits off and takes no 'ge-' in Partizip II (" + pp + ").");
      }
    }

    const ex = verb.ex || buildGeneratedExamples(verb, { praes, praet, pp, activeAux, cleanInf, sep, refl, reflCase });

    return {
      verb: verb,
      cleanInf: cleanInf,
      baseInf: baseInf,
      displaySplit: sep ? (refl ? "sich " : "") + sep + "·" + baseInf : verb.inf,
      stem: stem,
      activeAux: activeAux,
      needsE: needsEInsertion(stem),
      isSibilant: isSibilantStem(stem),
      isIeren: isIerenVerb(baseInf),
      principalParts: {
        infinitiv: (refl ? "sich " : "") + cleanInf,
        praesEr: [praes.er, refl ? "sich" : null, sep].filter(Boolean).join(" "),
        praetEr: [praet.er, refl ? "sich" : null, sep].filter(Boolean).join(" "),
        partizip2: pp,
        partizip1: partizip1,
        zuInfinitiv: zuInfinitiv,
        hilfsverb: verb.aux === "both" ? "haben / sein" : activeAux
      },
      imperative: imperative,
      tenses: tenses,
      notes: autoNotes,
      examples: ex
    };
  }

  function buildGeneratedExamples(verb, forms) {
    const { praes, praet, pp, activeAux, cleanInf, sep, refl, reflCase } = forms;
    const ichRefl = refl ? (reflCase === "dat" ? "mir" : "mich") : null;
    if (verb.impersonal) {
      const auxEr = activeAux === "sein" ? "ist" : "hat";
      return {
        praes: "Es " + [praes.er, sep].filter(Boolean).join(" ") + " heute.",
        praet: "Gestern " + [praet.er, "es", sep].filter(Boolean).join(" ") + ".",
        perf: "Es " + auxEr + " heute " + pp + ".",
        fut: "Morgen wird es wahrscheinlich " + cleanInf + "."
      };
    }
    const auxIch = activeAux === "sein" ? "bin" : "habe";
    return {
      praes: "Ich " + [praes.ich, ichRefl, "heute", sep].filter(Boolean).join(" ") + ".",
      praet: "Gestern " + [praet.ich, "ich", ichRefl, sep].filter(Boolean).join(" ") + ".",
      perf: "Ich " + [auxIch, ichRefl, "heute", pp].filter(Boolean).join(" ") + ".",
      fut: "Morgen werde ich " + [ichRefl, cleanInf].filter(Boolean).join(" ") + "."
    };
  }

  // Auto-conjugate any unlisted regular German verb ending in -en / -eln / -ern / -ieren
  function createCustomRegularVerb(rawInput) {
    let cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    let refl = false;
    if (cleaned.startsWith("sich ")) {
      refl = true;
      cleaned = cleaned.slice(5).trim();
    }
    if (!/^[a-zäöüß-]{3,}$/.test(cleaned) || !(cleaned.endsWith("en") || cleaned.endsWith("eln") || cleaned.endsWith("ern"))) {
      return null;
    }
    const isInsep = hasAutoInseparablePrefix(cleaned);
    return {
      inf: (refl ? "sich " : "") + cleaned,
      en: "Custom regular verb (auto-conjugated)",
      level: "Auto",
      type: "weak",
      aux: "haben",
      insep: isInsep,
      refl: refl,
      isCustom: true,
      note: "Auto-conjugated using standard German weak-verb rules (-e- insertion, sibilant -s/-ß/-z, -ieren, and inseparable prefixes). If this verb is strong, separable, or takes 'sein', double-check with a dictionary."
    };
  }

  // Search index with reverse-lookup across conjugated forms + umlaut-tolerant matching
  function buildSearchIndex(verbs) {
    return verbs.map(function (verb) {
      const conj = conjugate(verb);
      const cleanInf = conj.cleanInf.toLowerCase();
      const fullInf = verb.inf.toLowerCase();
      const baseInf = conj.baseInf.toLowerCase();
      const enLower = verb.en.toLowerCase();

      const formMap = new Map();
      function addForm(str, label) {
        if (!str) return;
        str.split(" / ").forEach(function (part) {
          const w = part.trim().toLowerCase();
          if (w && w !== cleanInf && !formMap.has(w)) {
            formMap.set(w, label);
          }
        });
      }

      const praesRows = conj.tenses.find(function (t) { return t.id === "praes"; }).rows;
      const praetRows = conj.tenses.find(function (t) { return t.id === "praet"; }).rows;
      const konj2Rows = conj.tenses.find(function (t) { return t.id === "konj2"; }).rows;

      addForm(praesRows[0].text, "Präsens");
      addForm(praesRows[1].text, "Präsens (du)");
      addForm(praesRows[2].text, "Präsens (er/sie/es)");
      addForm(praetRows[0].text, "Präteritum");
      addForm(praetRows[3].text, "Präteritum");
      addForm(conj.principalParts.partizip2, "Partizip II");
      if (verb.konj2) addForm(verb.konj2, "Konjunktiv II");
      if (verb.preferSyntheticKonj2) addForm(konj2Rows[0].text, "Konjunktiv II");

      // Also build normalized form map (ae/oe/ue/ss & a/o/u/s)
      const normFormMap = new Map();
      formMap.forEach(function (lbl, f) {
        const n1 = normalizeGerman(f);
        const n2 = stripGermanDiacritics(f);
        if (!normFormMap.has(n1)) normFormMap.set(n1, { form: f, label: lbl });
        if (!normFormMap.has(n2)) normFormMap.set(n2, { form: f, label: lbl });
      });

      return {
        verb: verb,
        conj: conj,
        fullInf: fullInf,
        cleanInf: cleanInf,
        cleanNorm: normalizeGerman(cleanInf),
        cleanStrip: stripGermanDiacritics(cleanInf),
        baseInf: baseInf,
        baseNorm: normalizeGerman(baseInf),
        enLower: enLower,
        formMap: formMap,
        normFormMap: normFormMap
      };
    });
  }

  function searchVerbs(index, rawQuery, limit) {
    const max = limit || 10;
    const q = (rawQuery || "").trim().toLowerCase();
    if (!q) return [];

    const qNorm = normalizeGerman(q);
    const qStrip = stripGermanDiacritics(q);
    const enQ = q.startsWith("to ") ? q.slice(3).trim() : q;
    const results = [];

    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;
      let matchType = null;
      let matchHint = null;

      if (item.cleanInf === q || item.fullInf === q || item.cleanNorm === qNorm || item.cleanStrip === qStrip) {
        score = 1000;
        matchType = "inf-exact";
      } else if (
        item.cleanInf.startsWith(q) ||
        item.fullInf.startsWith(q) ||
        item.cleanNorm.startsWith(qNorm) ||
        item.cleanStrip.startsWith(qStrip)
      ) {
        score = 850 - Math.min(item.cleanInf.length, 40);
        matchType = "inf-prefix";
      } else if (
        (item.baseInf.startsWith(q) || item.baseNorm.startsWith(qNorm)) &&
        item.baseInf !== item.cleanInf
      ) {
        score = 720 - Math.min(item.cleanInf.length, 40);
        matchType = "base-prefix";
      } else if (item.formMap.has(q)) {
        score = 760;
        matchType = "form-exact";
        matchHint = item.formMap.get(q) + ' "' + q + '"';
      } else if (item.normFormMap.has(qNorm) || item.normFormMap.has(qStrip)) {
        const hit = item.normFormMap.get(qNorm) || item.normFormMap.get(qStrip);
        score = 750;
        matchType = "form-exact";
        matchHint = hit.label + ' "' + hit.form + '"';
      } else if (item.cleanInf.includes(q) || item.cleanNorm.includes(qNorm)) {
        score = 620 - item.cleanNorm.indexOf(qNorm) * 5;
        matchType = "inf-sub";
      } else {
        let matchedForm = null;
        if (q.length >= 2) {
          for (const [f, lbl] of item.formMap.entries()) {
            if (f.startsWith(q) || normalizeGerman(f).startsWith(qNorm)) {
              matchedForm = { form: f, label: lbl };
              break;
            }
          }
        }
        const enMatchIdx = enQ.length >= 2 ? item.enLower.indexOf(enQ) : -1;
        const enWordStart =
          enMatchIdx === 0 ||
          (enMatchIdx > 0 && /[\s(/,-]/.test(item.enLower[enMatchIdx - 1]));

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
        const baseBoost = !item.verb.sep && !item.verb.refl ? 6 : 0;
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
      return a.verb.inf.localeCompare(b.verb.inf, "de");
    });

    return results.slice(0, max);
  }

  global.GermanConjugator = {
    PRONOUNS: PRONOUNS,
    conjugate: conjugate,
    createCustomRegularVerb: createCustomRegularVerb,
    buildSearchIndex: buildSearchIndex,
    searchVerbs: searchVerbs,
    deriveStem: deriveStem,
    needsEInsertion: needsEInsertion,
    isSibilantStem: isSibilantStem,
    isIerenVerb: isIerenVerb,
    hasAutoInseparablePrefix: hasAutoInseparablePrefix,
    normalizeGerman: normalizeGerman
  };
})(typeof window !== "undefined" ? window : globalThis);
