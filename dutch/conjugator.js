/**
 * Dutch Verb Conjugation Engine
 * Computes all 8 canonical Dutch tenses (Past → Present → Future → Conditional),
 * Imperative (Gebiedende wijs), Participles (Deelwoorden), te + infinitief,
 * jij-inversion forms, separable/reflexive word order, and live regular auto-conjugation
 * for arbitrary Dutch verbs not present in the curated dictionary.
 */
(function (global) {
  "use strict";

  const PRONOUNS = [
    { id: "ik", label: "ik", en: "I", refl: "me", num: "sg" },
    { id: "jij", label: "jij / je", en: "you (informal)", refl: "je", num: "sg" },
    { id: "u", label: "u", en: "you (formal)", refl: "zich", num: "sg" },
    { id: "hij", label: "hij / zij / het", en: "he / she / it", refl: "zich", num: "sg" },
    { id: "wij", label: "wij / we", en: "we", refl: "ons", num: "pl" },
    { id: "jullie", label: "jullie", en: "you (plural)", refl: "je", num: "pl" },
    { id: "zij", label: "zij / ze", en: "they", refl: "zich", num: "pl" }
  ];

  // Auxiliary tables
  const AUX_TABLES = {
    hebben: {
      ott: { ik: "heb", jij: "hebt", jijInv: "heb", u: "hebt / heeft", hij: "heeft", wij: "hebben", jullie: "hebben", zij: "hebben" },
      ovt: { ik: "had", jij: "had", u: "had", hij: "had", wij: "hadden", jullie: "hadden", zij: "hadden" },
      inf: "hebben"
    },
    zijn: {
      ott: { ik: "ben", jij: "bent", jijInv: "ben", u: "bent", hij: "is", wij: "zijn", jullie: "zijn", zij: "zijn" },
      ovt: { ik: "was", jij: "was", u: "was", hij: "was", wij: "waren", jullie: "waren", zij: "waren" },
      inf: "zijn"
    }
  };

  const ZULLEN = {
    ott: { ik: "zal", jij: "zult / zal", jijInv: "zul / zal", u: "zult", hij: "zal", wij: "zullen", jullie: "zullen", zij: "zullen" },
    ovt: { ik: "zou", jij: "zou", u: "zou", hij: "zou", wij: "zouden", jullie: "zouden", zij: "zouden" }
  };

  const INSEPARABLE_PREFIXES = ["be", "er", "ge", "her", "ont", "ver"];

  // Clean display infinitive (strip parenthetical disambiguator like "(prevent)" and leading "zich ")
  function getCleanInfinitive(verb) {
    let raw = verb.inf.replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (raw.startsWith("zich ")) {
      raw = raw.slice(5).trim();
    }
    return raw;
  }

  // Base infinitive WITHOUT separable prefix (e.g. "opbellen" -> "bellen", "boodschappen doen" -> "doen")
  function getBaseInfinitive(verb) {
    const clean = getCleanInfinitive(verb);
    if (verb.sep && clean.startsWith(verb.sep)) {
      return clean.slice(verb.sep.length).trim();
    }
    return clean;
  }

  // Raw infinitive stem (infinitive minus -en) — used for 't ex-fokschaap test!
  function getRawStem(baseInf) {
    if (baseInf.endsWith("iën")) return baseInf.slice(0, -2); // skiën -> ski
    if (baseInf.endsWith("eën")) return baseInf.slice(0, -2); // barbecueën -> barbecue
    if (baseInf.endsWith("ën")) return baseInf.slice(0, -2);
    if (baseInf.endsWith("en")) return baseInf.slice(0, -2);
    if (baseInf.endsWith("n")) return baseInf.slice(0, -1);
    return baseInf;
  }

  // 't ex-fokschaap rule: tests the RAW infinitive stem (before v->f / z->s devoicing!)
  function isKofschip(baseInf) {
    const raw = getRawStem(baseInf).toLowerCase();
    if (raw.endsWith("ch")) return true;
    const last = raw.slice(-1);
    // t, k, f, s, p, x, c, q (c in Dutch loanwords like racen/faceren is voiceless /s/ or /k/)
    return "tkfspxcq".includes(last);
  }

  // Automatic Dutch orthographic stem derivation for arbitrary weak verbs
  function deriveStemFromInfinitive(baseInf) {
    let s = getRawStem(baseInf);
    // Final consonant devoicing
    if (s.endsWith("v")) s = s.slice(0, -1) + "f";
    else if (s.endsWith("z")) s = s.slice(0, -1) + "s";

    // Simplify double final consonant (e.g. pakk -> pak, bell -> bel, zett -> zet)
    if (s.length >= 2 && s[s.length - 1] === s[s.length - 2] && /[bcdfghjklmnpqrstvwxz]/i.test(s[s.length - 1])) {
      s = s.slice(0, -1);
      return s;
    }

    // Do NOT double schwa in unstressed -el / -er / -en / -em / -ig endings (e.g. wandel, luister, reken, open, eindig)
    // Exception: monosyllabic stems like spel->speel, ler->leer, hor->hoor, won->woon, mak->maak
    const isUnstressedSuffix =
      s.length > 4 &&
      /(el|er|en|em|ig|lijk)$/.test(s) &&
      !/(eer|oor|aar|uur)$/.test(s);

    if (!isUnstressedSuffix) {
      // Open-syllable long vowel doubling: single (a/e/o/u) followed by single consonant (not j/w/h)
      // Must NOT already be preceded by another vowel (digraph like oe, ie, ei, ij, ui, eu, au, ou, aa, ee, oo, uu)
      const m = s.match(/^(.*?)([^aeiouy]|^)([aeou])([bcdfgklmnprstvxzc])$/i);
      if (m) {
        const prefix = m[1] + m[2];
        const vowel = m[3];
        const cons = m[4];
        // Avoid doubling if preceded by a vowel (check last char of prefix)
        if (!prefix || !/[aeiouy]/i.test(prefix.slice(-1))) {
          s = prefix + vowel + vowel + cons;
        }
      }
    }
    return s;
  }

  // Add -t for O.T.T. 2nd/3rd singular (no double -t if stem already ends in -t)
  function addPresentT(stem) {
    if (stem.endsWith("t")) return stem;
    return stem + "t";
  }

  // Build weak O.V.T. singular & plural
  function computeWeakOvt(baseInf, stem) {
    const kof = isKofschip(baseInf);
    const suffix = kof ? "te" : "de";
    return {
      ovtSg: stem + suffix,
      ovtPl: stem + suffix + "n",
      kofschip: kof
    };
  }

  function hasAutoInseparablePrefix(baseInf) {
    return INSEPARABLE_PREFIXES.some(function (p) {
      if (!baseInf.startsWith(p)) return false;
      const remainder = getRawStem(baseInf.slice(p.length));
      // A true prefix leaves a real verbal stem containing at least one vowel (excludes bellen -> ll, verven -> v, etc.)
      return remainder.length >= 3 && /[aeiouyäëïöü]/i.test(remainder);
    });
  }

  // Build weak Voltooid Deelwoord
  function computeWeakPp(verb, baseInf, stem) {
    const kof = isKofschip(baseInf);
    const ending = kof ? "t" : "d";
    const baseTail = stem.endsWith(ending) ? stem : stem + ending;
    const hasInsepPrefix = verb.isCustom ? hasAutoInseparablePrefix(baseInf) : Boolean(verb.insep);

    if (verb.sep) {
      return hasInsepPrefix ? verb.sep + baseTail : verb.sep + "ge" + baseTail;
    }
    if (hasInsepPrefix) {
      return baseTail;
    }
    // Diaeresis rule: ge + e -> geë, ge + i (not ij) -> geï, ge + u (not ui) -> geü
    if (/^e/i.test(baseTail)) {
      return "geë" + baseTail.slice(1);
    }
    if (/^i(?!j)/i.test(baseTail)) {
      return "geï" + baseTail.slice(1);
    }
    if (/^u(?!i)/i.test(baseTail)) {
      return "geü" + baseTail.slice(1);
    }
    return "ge" + baseTail;
  }

  // Format a verb phrase with optional reflexive pronoun and separable prefix
  // Returns structured parts so the UI can highlight stem/ending/aux/prefix!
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

  // Highlight stem vs inflectional ending for regular/predictable present & past forms
  function splitFiniteStemEnding(word, stem, isPlural) {
    if (!word || !stem || word.includes("/")) {
      return [{ text: word, role: "verb" }];
    }
    if (!isPlural && word !== stem && word.startsWith(stem)) {
      return [
        { text: stem, role: "stem", glue: true },
        { text: word.slice(stem.length), role: "ending" }
      ];
    }
    return [{ text: word, role: "verb" }];
  }

  function conjugate(verb, options) {
    const opts = options || {};
    const cleanInf = getCleanInfinitive(verb);
    const baseInf = getBaseInfinitive(verb);
    const stem = verb.stem || deriveStemFromInfinitive(baseInf);
    const sep = verb.sep || null;
    const refl = Boolean(verb.refl);

    // Resolve auxiliary ('hebben' or 'zijn')
    const defaultAux = verb.aux === "zijn" ? "zijn" : "hebben";
    const activeAux =
      verb.aux === "both" && (opts.aux === "zijn" || opts.aux === "hebben")
        ? opts.aux
        : defaultAux;

    // Resolve O.T.T. forms (without separable prefix)
    let ott;
    if (verb.ott) {
      ott = {
        ik: verb.ott.ik,
        jij: verb.ott.jij,
        jijInv: verb.ott.jijInv || verb.ott.ik,
        u: verb.ott.u || verb.ott.hij,
        hij: verb.ott.hij,
        wij: verb.ott.pl,
        jullie: verb.ott.pl,
        zij: verb.ott.pl
      };
    } else {
      const tForm = addPresentT(stem);
      ott = {
        ik: stem,
        jij: tForm,
        jijInv: stem,
        u: tForm,
        hij: tForm,
        wij: baseInf,
        jullie: baseInf,
        zij: baseInf
      };
    }

    // Resolve O.V.T. forms (without separable prefix)
    const weakOvt = computeWeakOvt(baseInf, stem);
    const ovtSg = verb.ovtSg || weakOvt.ovtSg;
    const ovtPl = verb.ovtPl || weakOvt.ovtPl;

    // Resolve Voltooid Deelwoord (full word)
    const pp = verb.noCompound ? null : verb.pp || computeWeakPp(verb, baseInf, stem);

    // Present participle (Onvoltooid deelwoord)
    const presentParticiple = (refl ? "zich " : "") + cleanInf + "d";

    // te + infinitief (separable verbs split: "op te bellen", multi-word: "boodschappen te doen", reflexive: "zich aan te kleden")
    let teInfinitief;
    if (sep) {
      teInfinitief = (refl ? "zich " : "") + sep + " te " + baseInf;
    } else {
      teInfinitief = (refl ? "zich " : "") + "te " + cleanInf;
    }

    // Imperative (Gebiedende wijs)
    const impSg =
      verb.impSg ||
      [stem, refl ? "je" : null, sep].filter(Boolean).join(" ");
    const impPolBase = verb.ott ? (verb.ott.u || verb.ott.hij) : addPresentT(stem);
    const impPol =
      verb.impPol ||
      [impPolBase.split(" / ")[0], "u", refl ? "zich" : null, sep].filter(Boolean).join(" ");

    const auxTable = AUX_TABLES[activeAux];

    // Helper to build all 7 pronoun rows for a tense
    function buildRows(rowBuilder) {
      return PRONOUNS.map(function (p) {
        return rowBuilder(p);
      });
    }

    // 1. V.V.T. — Voltooid Verleden Tijd (Past Perfect)
    const vvtRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const auxWord = auxTable.ovt[p.id];
          const segs = buildSegments([
            { text: auxWord, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: pp, role: "pp" }
          ]);
          return {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
        });

    // 2. O.V.T. — Onvoltooid Verleden Tijd (Simple Past)
    const ovtRows = buildRows(function (p) {
      const form = p.num === "sg" ? ovtSg : ovtPl;
      const verbSegs =
        verb.type === "weak" ? splitFiniteStemEnding(form, stem, false) : [{ text: form, role: "verb" }];
      const segs = buildSegments(
        verbSegs.concat([
          refl ? { text: p.refl, role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ])
      );
      return {
        pronoun: p,
        text: joinSegments(segs),
        segments: segs
      };
    });

    // 3. V.T.T. — Voltooid Tegenwoordige Tijd (Present Perfect)
    const vttRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const auxWord = auxTable.ott[p.id];
          const segs = buildSegments([
            { text: auxWord, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: pp, role: "pp" }
          ]);
          const row = {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
          if (p.id === "jij") {
            const invAux = auxTable.ott.jijInv;
            row.inversion = [invAux, "jij", refl ? "je" : null, pp].filter(Boolean).join(" ") + "?";
          }
          return row;
        });

    // 4. O.T.T. — Onvoltooid Tegenwoordige Tijd (Simple Present)
    const ottRows = buildRows(function (p) {
      const form = ott[p.id];
      const verbSegs =
        p.num === "sg" && !verb.ott
          ? splitFiniteStemEnding(form, stem, false)
          : [{ text: form, role: "verb" }];
      const segs = buildSegments(
        verbSegs.concat([
          refl ? { text: p.refl, role: "refl" } : null,
          sep ? { text: sep, role: "sep" } : null
        ])
      );
      const row = {
        pronoun: p,
        text: joinSegments(segs),
        segments: segs
      };
      if (p.id === "jij") {
        row.inversion = [ott.jijInv, "jij", refl ? "je" : null, sep].filter(Boolean).join(" ") + "?";
      }
      return row;
    });

    // 5. O.T.T.T. — Onvoltooid Tegenwoordige Toekomende Tijd (Simple Future)
    const otttRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const z = ZULLEN.ott[p.id];
          const segs = buildSegments([
            { text: z, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: cleanInf, role: "inf" }
          ]);
          const row = {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
          if (p.id === "jij") {
            row.inversion = [ZULLEN.ott.jijInv, "jij", refl ? "je" : null, cleanInf].filter(Boolean).join(" ") + "?";
          }
          return row;
        });

    // 6. V.T.T.T. — Voltooid Tegenwoordige Toekomende Tijd (Future Perfect)
    const vtttRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const z = ZULLEN.ott[p.id];
          const segs = buildSegments([
            { text: z, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: auxTable.inf, role: "aux" },
            { text: pp, role: "pp" }
          ]);
          const row = {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
          if (p.id === "jij") {
            row.inversion =
              [ZULLEN.ott.jijInv, "jij", refl ? "je" : null, auxTable.inf, pp].filter(Boolean).join(" ") + "?";
          }
          return row;
        });

    // 7. O.V.T.T. — Onvoltooid Verleden Toekomende Tijd (Conditional / Future in the Past)
    const ovttRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const z = ZULLEN.ovt[p.id];
          const segs = buildSegments([
            { text: z, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: cleanInf, role: "inf" }
          ]);
          return {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
        });

    // 8. V.V.T.T. — Voltooid Verleden Toekomende Tijd (Conditional Perfect)
    const vvttRows = verb.noCompound
      ? []
      : buildRows(function (p) {
          const z = ZULLEN.ovt[p.id];
          const segs = buildSegments([
            { text: z, role: "aux" },
            refl ? { text: p.refl, role: "refl" } : null,
            { text: auxTable.inf, role: "aux" },
            { text: pp, role: "pp" }
          ]);
          return {
            pronoun: p,
            text: joinSegments(segs),
            segments: segs
          };
        });

    // Chronological order: Past -> Present -> Future -> Conditional
    const tenses = [
      {
        id: "vvt",
        code: "V.V.T.",
        dutchName: "Voltooid Verleden Tijd",
        englishName: "Past Perfect",
        group: "past",
        groupLabel: "Past",
        formula: (activeAux === "zijn" ? "was / waren" : "had / hadden") + " + voltooid deelwoord",
        enHint: "had + past participle",
        disabled: Boolean(verb.noCompound),
        rows: vvtRows
      },
      {
        id: "ovt",
        code: "O.V.T.",
        dutchName: "Onvoltooid Verleden Tijd",
        englishName: "Simple Past",
        group: "past",
        groupLabel: "Past",
        formula: verb.type === "weak" ? "stam + " + (weakOvt.kofschip ? "-te / -ten" : "-de / -den") : "strong / irregular past stem",
        enHint: "simple past / narrative past",
        disabled: false,
        rows: ovtRows
      },
      {
        id: "vtt",
        code: "V.T.T.",
        dutchName: "Voltooid Tegenwoordige Tijd",
        englishName: "Present Perfect",
        group: "present",
        groupLabel: "Present",
        formula: activeAux + " (present) + voltooid deelwoord",
        enHint: "have / has + past participle (most common spoken past)",
        disabled: Boolean(verb.noCompound),
        rows: vttRows
      },
      {
        id: "ott",
        code: "O.T.T.",
        dutchName: "Onvoltooid Tegenwoordige Tijd",
        englishName: "Simple Present",
        group: "present",
        groupLabel: "Present · Now",
        isNow: true,
        formula: "ik: stam · jij/u/hij: stam+t · plural: infinitief",
        enHint: "present simple & continuous",
        disabled: false,
        rows: ottRows
      },
      {
        id: "ottt",
        code: "O.T.T.T.",
        dutchName: "Onvoltooid Tegenwoordige Toekomende Tijd",
        englishName: "Simple Future",
        group: "future",
        groupLabel: "Future",
        formula: "zullen (present) + infinitief",
        enHint: "will + verb",
        disabled: Boolean(verb.noCompound),
        rows: otttRows
      },
      {
        id: "vttt",
        code: "V.T.T.T.",
        dutchName: "Voltooid Tegenwoordige Toekomende Tijd",
        englishName: "Future Perfect",
        group: "future",
        groupLabel: "Future",
        formula: "zullen + " + activeAux + " + voltooid deelwoord",
        enHint: "will have + past participle (word order also: zal " + (pp || "...") + " " + activeAux + ")",
        disabled: Boolean(verb.noCompound),
        rows: vtttRows
      },
      {
        id: "ovtt",
        code: "O.V.T.T.",
        dutchName: "Onvoltooid Verleden Toekomende Tijd",
        englishName: "Conditional / Future in the Past",
        group: "conditional",
        groupLabel: "Conditional",
        formula: "zou / zouden + infinitief",
        enHint: "would + verb",
        disabled: Boolean(verb.noCompound),
        rows: ovttRows
      },
      {
        id: "vvtt",
        code: "V.V.T.T.",
        dutchName: "Voltooid Verleden Toekomende Tijd",
        englishName: "Conditional Perfect",
        group: "conditional",
        groupLabel: "Conditional",
        formula: "zou / zouden + " + activeAux + " + voltooid deelwoord",
        enHint: "would have + past participle",
        disabled: Boolean(verb.noCompound),
        rows: vvttRows
      }
    ];

    // Auto-generate grammar explanation if no bespoke note exists
    const autoNotes = [];
    if (verb.note) autoNotes.push(verb.note);
    if (verb.aux === "both" && verb.auxNote) autoNotes.push(verb.auxNote);
    if (!verb.note) {
      if (verb.type === "weak") {
        const raw = getRawStem(baseInf);
        const endChar = raw.endsWith("ch") ? "ch" : raw.slice(-1);
        autoNotes.push(
          "Regular (weak) verb: infinitive stem '" +
            raw +
            "-' ends in '" +
            endChar +
            "' (" +
            (weakOvt.kofschip ? "in 't ex-fokschaap → -te / -ten / -t" : "not in 't ex-fokschaap → -de / -den / -d") +
            ")."
        );
      } else if (verb.type === "strong") {
        autoNotes.push(
          "Strong verb (vowel change): " +
            cleanInf +
            " → " +
            (sep ? ovtSg + " " + sep : ovtSg) +
            " / " +
            (sep ? ovtPl + " " + sep : ovtPl) +
            " → " +
            pp +
            "."
        );
      }
      if (sep) {
        autoNotes.push(
          "Separable prefix '" +
            sep +
            "-': splits off in O.T.T. & O.V.T., stays joined in future/conditional, and inserts 'ge-' (or 'te') between prefix and verb."
        );
      } else if (verb.insep) {
        autoNotes.push("Inseparable prefix: never splits off and takes no 'ge-' in the past participle.");
      }
    }

    // Build fallback example sentences if none curated
    const ex = verb.ex || buildGeneratedExamples(verb, { ott, ovtSg, pp, activeAux, cleanInf, sep, refl });

    return {
      verb: verb,
      cleanInf: cleanInf,
      baseInf: baseInf,
      displaySplit: sep ? (refl ? "zich " : "") + sep + (cleanInf.includes(" ") ? " · " : "·") + baseInf : verb.inf,
      stem: stem,
      activeAux: activeAux,
      kofschip: weakOvt.kofschip,
      principalParts: {
        infinitief: (refl ? "zich " : "") + cleanInf,
        stam: [stem, refl ? "me" : null, sep].filter(Boolean).join(" "),
        ovtSg: [ovtSg, refl ? "me" : null, sep].filter(Boolean).join(" "),
        ovtPl: [ovtPl, refl ? "ons" : null, sep].filter(Boolean).join(" "),
        voltooidDeelwoord: pp || "—",
        onvoltooidDeelwoord: presentParticiple,
        teInfinitief: teInfinitief,
        hulpwerkwoord: verb.noCompound ? "—" : verb.aux === "both" ? "hebben / zijn" : activeAux
      },
      imperative: {
        singular: verb.noCompound ? "—" : impSg + "!",
        polite: verb.noCompound ? "—" : impPol + "!"
      },
      tenses: tenses,
      notes: autoNotes,
      examples: ex
    };
  }

  function buildGeneratedExamples(verb, forms) {
    if (verb.noCompound) {
      return {
        ott: "Ik zal je morgen helpen.",
        ovt: "Ik zou graag even rusten.",
        vtt: "",
        fut: ""
      };
    }
    const { ott, ovtSg, pp, activeAux, cleanInf, sep, refl } = forms;
    if (verb.impersonal) {
      const auxHij = activeAux === "zijn" ? "is" : "heeft";
      return {
        ott: "Het " + [ott.hij, sep].filter(Boolean).join(" ") + " vandaag.",
        ovt: "Gisteren " + [ovtSg, sep].filter(Boolean).join(" ") + " het.",
        vtt: "Het " + auxHij + " vandaag " + pp + ".",
        fut: "Morgen zal het waarschijnlijk " + cleanInf + "."
      };
    }
    const auxIk = activeAux === "zijn" ? "ben" : "heb";
    return {
      ott: "Ik " + [ott.ik, refl ? "me" : null, sep].filter(Boolean).join(" ") + " vandaag.",
      ovt: "Gisteren " + [ovtSg, "ik", refl ? "me" : null, sep].filter(Boolean).join(" ") + ".",
      vtt: "Ik " + [auxIk, refl ? "me" : null, pp].filter(Boolean).join(" ") + ".",
      fut: "Morgen zal ik " + [refl ? "me" : null, cleanInf].filter(Boolean).join(" ") + "."
    };
  }

  // Create a synthetic regular verb entry for any user-typed Dutch verb not in dictionary
  function createCustomRegularVerb(rawInput) {
    let cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    let refl = false;
    if (cleaned.startsWith("zich ")) {
      refl = true;
      cleaned = cleaned.slice(5).trim();
    }
    if (!/^[a-zäëïöüéèáóú-]{3,}$/.test(cleaned) || !cleaned.endsWith("en")) {
      return null;
    }
    const isInsep = hasAutoInseparablePrefix(cleaned);
    return {
      inf: (refl ? "zich " : "") + cleaned,
      en: "Custom regular verb (auto-conjugated)",
      level: "Auto",
      type: "weak",
      aux: "hebben",
      insep: isInsep,
      refl: refl,
      isCustom: true,
      note: "Auto-conjugated using standard Dutch weak-verb rules ('t ex-fokschaap & spelling rules). If this verb is strong, irregular, separable, or takes 'zijn', double-check with a dictionary."
    };
  }

  // Build search index across infinitives, English translations, AND conjugated forms (O.T.T., O.V.T., PP)
  function buildSearchIndex(verbs) {
    return verbs.map(function (verb) {
      const conj = conjugate(verb);
      const cleanInf = conj.cleanInf.toLowerCase();
      const fullInf = verb.inf.toLowerCase();
      const baseInf = conj.baseInf.toLowerCase();
      const enLower = verb.en.toLowerCase();

      // Collect reverse-lookup forms (e.g., "ging", "kwam", "gekocht", "opgebeld", "belt", "dacht")
      const formMap = new Map(); // form -> label
      function addForm(str, label) {
        if (!str) return;
        str.split(" / ").forEach(function (part) {
          const w = part.trim().toLowerCase();
          if (w && w !== cleanInf && !formMap.has(w)) {
            formMap.set(w, label);
          }
        });
      }

      const ottRowHij = conj.tenses.find(function (t) { return t.id === "ott"; }).rows[3];
      const ottRowIk = conj.tenses.find(function (t) { return t.id === "ott"; }).rows[0];
      const ovtRowIk = conj.tenses.find(function (t) { return t.id === "ovt"; }).rows[0];
      const ovtRowWij = conj.tenses.find(function (t) { return t.id === "ovt"; }).rows[4];
      addForm(ottRowIk.text, "O.T.T.");
      addForm(ottRowHij.text, "O.T.T.");
      if (!verb.sep) {
        addForm(conj.stem, "ik-vorm");
        if (verb.ovtSg) addForm(verb.ovtSg, "O.V.T.");
        if (verb.ovtPl) addForm(verb.ovtPl, "O.V.T.");
      }
      addForm(ovtRowIk.text, "O.V.T.");
      addForm(ovtRowWij.text, "O.V.T.");
      if (conj.principalParts.voltooidDeelwoord !== "—") {
        addForm(conj.principalParts.voltooidDeelwoord, "voltooid deelwoord");
      }

      return {
        verb: verb,
        conj: conj,
        fullInf: fullInf,
        cleanInf: cleanInf,
        baseInf: baseInf,
        enLower: enLower,
        formMap: formMap
      };
    });
  }

  // Ranked autocomplete search returning top matches + match reason for the top-down suggestion menu
  function searchVerbs(index, rawQuery, limit) {
    const max = limit || 10;
    const q = (rawQuery || "").trim().toLowerCase();
    if (!q) return [];

    // Strip leading "to " for English queries like "to speak"
    const enQ = q.startsWith("to ") ? q.slice(3).trim() : q;
    const results = [];

    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;
      let matchType = null;
      let matchHint = null;

      if (item.cleanInf === q || item.fullInf === q) {
        score = 1000;
        matchType = "inf-exact";
      } else if (item.cleanInf.startsWith(q) || item.fullInf.startsWith(q)) {
        score = 850 - Math.min(item.cleanInf.length, 40);
        matchType = "inf-prefix";
      } else if (item.baseInf.startsWith(q) && item.baseInf !== item.cleanInf) {
        score = 720 - Math.min(item.cleanInf.length, 40);
        matchType = "base-prefix";
      } else if (item.cleanInf.includes(q)) {
        score = 620 - item.cleanInf.indexOf(q) * 5;
        matchType = "inf-sub";
      } else if (item.formMap.has(q)) {
        score = 760;
        matchType = "form-exact";
        matchHint = item.formMap.get(q) + ' "' + q + '"';
      } else {
        // Check English meaning words or conjugated form prefixes
        let matchedForm = null;
        if (q.length >= 2) {
          for (const [f, lbl] of item.formMap.entries()) {
            if (f.startsWith(q)) {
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
        // Gentle boost for higher-frequency A1/A2 and simpler base verbs on ties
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
      return a.verb.inf.localeCompare(b.verb.inf, "nl");
    });

    return results.slice(0, max);
  }

  global.DutchConjugator = {
    PRONOUNS: PRONOUNS,
    conjugate: conjugate,
    createCustomRegularVerb: createCustomRegularVerb,
    buildSearchIndex: buildSearchIndex,
    searchVerbs: searchVerbs,
    isKofschip: isKofschip,
    deriveStemFromInfinitive: deriveStemFromInfinitive
  };
})(typeof window !== "undefined" ? window : globalThis);
