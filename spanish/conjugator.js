/**
 * Spanish Verb Conjugation Engine (Conjuga)
 * Computes 8 core Spanish tenses & moods (Past → Present → Future → Conditional & Subjunctive):
 *  - Pretérito indefinido (Preterite / Simple Past)
 *  - Pretérito imperfecto (Imperfect)
 *  - Pretérito perfecto (Present Perfect: haber + participio)
 *  - Presente (Simple Present)
 *  - Futuro simple (Simple Future)
 *  - Futuro próximo (Near Future: ir a + infinitivo)
 *  - Condicional simple (Conditional)
 *  - Presente de subjuntivo (Present Subjunctive)
 * Plus Imperativo (tú / usted / nosotros / vosotros / ustedes), Gerundio, Participio,
 * boot stem-changes (e→ie, o→ue, e→i, u→ue), -car/-gar/-zar spelling changes,
 * -go/-zco yo-stems, strong preterites, reflexives, optional vosotros toggle,
 * accent-tolerant search, and live regular auto-conjugation.
 */
(function (global) {
  "use strict";

  const PRONOUNS = [
    { id: "yo", label: "yo", en: "I", refl: "me", num: "sg" },
    { id: "tu", label: "tú", en: "you (informal)", refl: "te", num: "sg" },
    { id: "el", label: "él / ella / usted", en: "he / she / you (formal)", refl: "se", num: "sg" },
    { id: "nos", label: "nosotros / -as", en: "we", refl: "nos", num: "pl" },
    { id: "vos", label: "vosotros / -as", en: "you (pl, Spain)", refl: "os", num: "pl", isVos: true },
    { id: "ellos", label: "ellos / ellas / ustedes", en: "they / you (pl)", refl: "se", num: "pl" }
  ];

  const HABER = {
    pres: { yo: "he", tu: "has", el: "ha", nos: "hemos", vos: "habéis", ellos: "han" },
    imp: { yo: "había", tu: "habías", el: "había", nos: "habíamos", vos: "habíais", ellos: "habían" },
    pret: { yo: "hube", tu: "hubiste", el: "hubo", nos: "hubimos", vos: "hubisteis", ellos: "hubieron" },
    fut: { yo: "habré", tu: "habrás", el: "habrá", nos: "habremos", vos: "habréis", ellos: "habrán" },
    cond: { yo: "habría", tu: "habrías", el: "habría", nos: "habríamos", vos: "habríais", ellos: "habrían" },
    subjPres: { yo: "haya", tu: "hayas", el: "haya", nos: "hayamos", vos: "hayáis", ellos: "hayan" },
    subjImp: { yo: "hubiera / hubiese", tu: "hubieras / hubieses", el: "hubiera / hubiese", nos: "hubiéramos / hubiésemos", vos: "hubierais / hubieseis", ellos: "hubieran / hubiesen" },
    subjFut: { yo: "hubiere", tu: "hubieres", el: "hubiere", nos: "hubiéremos", vos: "hubiereis", ellos: "hubieren" }
  };
  const IR_PRES = { yo: "voy", tu: "vas", el: "va", nos: "vamos", vos: "vais", ellos: "van" };
  const FUT_ENDINGS = { yo: "é", tu: "ás", el: "á", nos: "emos", vos: "éis", ellos: "án" };
  const COND_ENDINGS = { yo: "ía", tu: "ías", el: "ía", nos: "íamos", vos: "íais", ellos: "ían" };

  function stripSpanishAccents(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function getBaseInfinitive(verb) {
    let raw = verb.inf.replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (verb.refl && raw.endsWith("se")) {
      return raw.slice(0, -2);
    }
    return raw;
  }

  function getEndingType(baseInf) {
    if (baseInf.endsWith("ar")) return "ar";
    if (baseInf.endsWith("er")) return "er";
    if (baseInf.endsWith("ir") || baseInf.endsWith("ír")) return "ir";
    return "ar";
  }

  function applyStemChange(stem, change) {
    if (!change) return stem;
    if (change === "e→ie") {
      const i = stem.lastIndexOf("e");
      return i >= 0 ? stem.slice(0, i) + "ie" + stem.slice(i + 1) : stem;
    }
    if (change === "o→ue") {
      const i = stem.lastIndexOf("o");
      return i >= 0 ? stem.slice(0, i) + "ue" + stem.slice(i + 1) : stem;
    }
    if (change === "e→i") {
      const i = stem.lastIndexOf("e");
      return i >= 0 ? stem.slice(0, i) + "i" + stem.slice(i + 1) : stem;
    }
    if (change === "u→ue") {
      const i = stem.lastIndexOf("u");
      return i >= 0 ? stem.slice(0, i) + "ue" + stem.slice(i + 1) : stem;
    }
    if (change === "i→ie") {
      const i = stem.lastIndexOf("i");
      return i >= 0 ? stem.slice(0, i) + "ie" + stem.slice(i + 1) : stem;
    }
    return stem;
  }

  // -ir slipper stem change (used in preterite 3rd person, gerundio, subjunctive nos/vos)
  function applyIrSlipper(stem, change) {
    if (change === "e→ie" || change === "e→i") {
      const i = stem.lastIndexOf("e");
      return i >= 0 ? stem.slice(0, i) + "i" + stem.slice(i + 1) : stem;
    }
    if (change === "o→ue") {
      const i = stem.lastIndexOf("o");
      return i >= 0 ? stem.slice(0, i) + "u" + stem.slice(i + 1) : stem;
    }
    return stem;
  }

  function applyCarGarZarBeforeE(stem, baseInf) {
    if (baseInf.endsWith("car") && stem.endsWith("c")) return stem.slice(0, -1) + "qu";
    if (baseInf.endsWith("gar") && stem.endsWith("g")) return stem.slice(0, -1) + "gu";
    if (baseInf.endsWith("zar") && stem.endsWith("z")) return stem.slice(0, -1) + "c";
    return stem;
  }

  function computePresent(verb, baseInf, ending, stem) {
    if (verb.pres) return verb.pres;
    const boot = applyStemChange(stem, verb.stemChange);

    if (ending === "ar") {
      return {
        yo: verb.yo || boot + "o",
        tu: boot + "as",
        el: boot + "a",
        nos: stem + "amos",
        vos: stem + "áis",
        ellos: boot + "an"
      };
    }
    if (ending === "er") {
      return {
        yo: verb.yo || boot + "o",
        tu: boot + "es",
        el: boot + "e",
        nos: stem + "emos",
        vos: stem + "éis",
        ellos: boot + "en"
      };
    }
    // -ir
    return {
      yo: verb.yo || boot + "o",
      tu: boot + "es",
      el: boot + "e",
      nos: stem + "imos",
      vos: stem + "ís",
      ellos: boot + "en"
    };
  }

  function computePreterite(verb, baseInf, ending, stem) {
    if (verb.pret) return verb.pret;

    // Strong preterite stem (e.g. tuv-, estuv-, pus-, pud-, sup-, vin-, quis-, dij-, traj-, conduj-)
    if (verb.pretStem) {
      const ps = verb.pretStem;
      const elForm = verb.pretEl || (ps.endsWith("c") ? ps.slice(0, -1) + "z" : ps) + "o";
      const ellosEnd = ps.endsWith("j") ? "eron" : "ieron";
      return {
        yo: ps + "e",
        tu: ps + "iste",
        el: elForm,
        nos: ps + "imos",
        vos: ps + "isteis",
        ellos: ps + ellosEnd
      };
    }

    if (ending === "ar") {
      const yoStem = applyCarGarZarBeforeE(stem, baseInf);
      return {
        yo: yoStem + "é",
        tu: stem + "aste",
        el: stem + "ó",
        nos: stem + "amos",
        vos: stem + "asteis",
        ellos: stem + "aron"
      };
    }

    // -er / -ir regular or slipper
    const isVowelStem = /[aeiou]$/.test(stem); // leer, creer, oír, caer, construir
    if (isVowelStem && verb.yPreterite) {
      return {
        yo: stem + "í",
        tu: stem + "íste",
        el: stem + "yó",
        nos: stem + "ímos",
        vos: stem + "ísteis",
        ellos: stem + "yeron"
      };
    }

    const s3 = ending === "ir" && verb.stemChange ? applyIrSlipper(stem, verb.stemChange) : stem;
    return {
      yo: stem + "í",
      tu: stem + "iste",
      el: s3 + "ió",
      nos: stem + "imos",
      vos: stem + "isteis",
      ellos: s3 + "ieron"
    };
  }

  function computeImperfect(verb, ending, stem) {
    if (verb.imp) return verb.imp;
    if (ending === "ar") {
      return {
        yo: stem + "aba",
        tu: stem + "abas",
        el: stem + "aba",
        nos: stem + "ábamos",
        vos: stem + "abais",
        ellos: stem + "aban"
      };
    }
    return {
      yo: stem + "ía",
      tu: stem + "ías",
      el: stem + "ía",
      nos: stem + "íamos",
      vos: stem + "íais",
      ellos: stem + "ían"
    };
  }

  function computeSubjunctive(verb, baseInf, ending, stem, pres) {
    if (verb.subj) return verb.subj;

    // Derive from yo-present minus -o (handles -go, -zco, boot verbs!)
    let yoBase = pres.yo && pres.yo.endsWith("o") ? pres.yo.slice(0, -1) : stem;
    if (ending === "ar") {
      yoBase = applyCarGarZarBeforeE(yoBase, baseInf);
      const nosStem = applyCarGarZarBeforeE(stem, baseInf);
      return {
        yo: yoBase + "e",
        tu: yoBase + "es",
        el: yoBase + "e",
        nos: nosStem + "emos",
        vos: nosStem + "éis",
        ellos: yoBase + "en"
      };
    }

    // -er / -ir take -a endings
    // If verb has irregular yo (tengo->teng-, conozco->conozc-, hago->hag-), keep yoBase for ALL persons;
    // otherwise for boot -er verbs keep infinitive stem for nos/vos, and for boot -ir verbs use slipper stem!
    const hasIrregYo = Boolean(verb.yo);
    const nosStem = hasIrregYo
      ? yoBase
      : ending === "ir" && verb.stemChange
      ? applyIrSlipper(stem, verb.stemChange)
      : stem;

    return {
      yo: yoBase + "a",
      tu: yoBase + "as",
      el: yoBase + "a",
      nos: nosStem + "amos",
      vos: nosStem + "áis",
      ellos: yoBase + "an"
    };
  }

  function accentLastVowel(stem) {
    const map = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
    for (let i = stem.length - 1; i >= 0; i--) {
      const ch = stem[i];
      if (map[ch]) return stem.slice(0, i) + map[ch] + stem.slice(i + 1);
      if ("áéíóú".includes(ch)) return stem;
    }
    return stem;
  }

  // 100% regular across ALL Spanish verbs: derived from Pretérito indefinido 'ellos' minus -ron
  function computeSubjImperfect(pret) {
    const ellos = pret.ellos || "";
    const base = ellos.endsWith("ron") ? ellos.slice(0, -3) : ellos;
    const nosBase = accentLastVowel(base);
    return {
      yo: base + "ra / " + base + "se",
      tu: base + "ras / " + base + "ses",
      el: base + "ra / " + base + "se",
      nos: nosBase + "ramos / " + nosBase + "semos",
      vos: base + "rais / " + base + "seis",
      ellos: base + "ran / " + base + "sen"
    };
  }

  function computeSubjFuture(pret) {
    const ellos = pret.ellos || "";
    const base = ellos.endsWith("ron") ? ellos.slice(0, -3) : ellos;
    const nosBase = accentLastVowel(base);
    return {
      yo: base + "re",
      tu: base + "res",
      el: base + "re",
      nos: nosBase + "remos",
      vos: base + "reis",
      ellos: base + "ren"
    };
  }

  function computeParticipio(verb, ending, stem) {
    if (verb.pp) return verb.pp;
    if (ending === "ar") return stem + "ado";
    if (/[aeo]$/.test(stem)) return stem + "ído"; // leído, creído, oído, traído, caído
    return stem + "ido";
  }

  function computeGerundio(verb, ending, stem) {
    if (verb.ger) return verb.ger;
    if (ending === "ar") return stem + "ando";
    if (/[aeiou]$/.test(stem)) return stem + "yendo"; // leyendo, oyendo, construyendo
    const gStem = ending === "ir" && verb.stemChange ? applyIrSlipper(stem, verb.stemChange) : stem;
    return gStem + "iendo";
  }

  function computeImperative(verb, baseInf, ending, pres, subj, refl) {
    const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
    const tuAf = verb.impTu || pres.el;
    const udAf = subj.el;
    const vosAf = refl ? baseInf.slice(0, -1) + "os" : baseInf.slice(0, -1) + "d";
    const tuNeg = "No " + (refl ? "te " : "") + subj.tu;

    if (refl) {
      return {
        tuAf: "¡" + cap(tuAf) + "te!",
        tuNeg: "¡" + tuNeg + "!",
        udAf: "¡" + cap(udAf) + "se!",
        vosAf: "¡" + cap(vosAf) + "!"
      };
    }
    return {
      tuAf: "¡" + cap(tuAf) + "!",
      tuNeg: "¡" + tuNeg + "!",
      udAf: "¡" + cap(udAf) + "!",
      vosAf: "¡" + cap(vosAf) + "!"
    };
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

  function conjugate(verb) {
    const baseInf = getBaseInfinitive(verb);
    const ending = getEndingType(baseInf);
    const stem = baseInf.slice(0, -2);
    const refl = Boolean(verb.refl);
    const futStem = verb.futStem || baseInf.replace(/ír$/, "ir");

    const pres = computePresent(verb, baseInf, ending, stem);
    const pret = computePreterite(verb, baseInf, ending, stem);
    const imp = computeImperfect(verb, ending, stem);
    const subj = computeSubjunctive(verb, baseInf, ending, stem, pres);
    const subjImp = computeSubjImperfect(pret);
    const subjFut = computeSubjFuture(pret);
    const pp = computeParticipio(verb, ending, stem);
    const ger = computeGerundio(verb, ending, stem);
    const imperative = computeImperative(verb, baseInf, ending, pres, subj, refl);

    function buildRows(rowBuilder) {
      return PRONOUNS.map(function (p) { return rowBuilder(p); });
    }

    function buildCompoundRows(haberKey) {
      return buildRows(function (p) {
        const segs = buildSegments([
          refl ? { text: p.refl, role: "refl" } : null,
          { text: HABER[haberKey][p.id], role: "aux" },
          { text: pp, role: "pp" }
        ]);
        return { pronoun: p, text: joinSegments(segs), segments: segs };
      });
    }

    // Past tenses (5)
    const pretRows = buildRows(function (p) {
      const form = pret[p.id];
      const verbSegs = !verb.pret && !verb.pretStem ? splitSimpleStemEnding(form, stem) : [{ text: form, role: "verb" }];
      const segs = buildSegments((refl ? [{ text: p.refl, role: "refl" }] : []).concat(verbSegs));
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const impRows = buildRows(function (p) {
      const form = imp[p.id];
      const verbSegs = !verb.imp ? splitSimpleStemEnding(form, stem) : [{ text: form, role: "verb" }];
      const segs = buildSegments((refl ? [{ text: p.refl, role: "refl" }] : []).concat(verbSegs));
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const perfRows = buildCompoundRows("pres");
    const pluscRows = buildCompoundRows("imp");
    const pretAntRows = buildCompoundRows("pret");

    // Present (1)
    const presRows = buildRows(function (p) {
      const form = pres[p.id];
      const verbSegs = !verb.pres && !verb.stemChange && !verb.yo ? splitSimpleStemEnding(form, stem) : [{ text: form, role: "verb" }];
      const segs = buildSegments((refl ? [{ text: p.refl, role: "refl" }] : []).concat(verbSegs));
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    // Future (3)
    const futRows = buildRows(function (p) {
      const verbSegs = [
        { text: futStem, role: "stem", glue: true },
        { text: FUT_ENDINGS[p.id], role: "ending" }
      ];
      const segs = buildSegments((refl ? [{ text: p.refl, role: "refl" }] : []).concat(verbSegs));
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const fpRows = buildRows(function (p) {
      const segs = buildSegments([
        refl ? { text: p.refl, role: "refl" } : null,
        { text: IR_PRES[p.id] + " a", role: "aux" },
        { text: baseInf, role: "inf" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const futPerfRows = buildCompoundRows("fut");

    // Conditional (2)
    const condRows = buildRows(function (p) {
      const verbSegs = [
        { text: futStem, role: "stem", glue: true },
        { text: COND_ENDINGS[p.id], role: "ending" }
      ];
      const segs = buildSegments((refl ? [{ text: p.refl, role: "refl" }] : []).concat(verbSegs));
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const condCompRows = buildCompoundRows("cond");

    // Subjunctive (all 6 RAE tenses)
    const subjRows = buildRows(function (p) {
      const segs = buildSegments([
        refl ? { text: p.refl, role: "refl" } : null,
        { text: subj[p.id], role: "verb" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const subjImpRows = buildRows(function (p) {
      const segs = buildSegments([
        refl ? { text: p.refl, role: "refl" } : null,
        { text: subjImp[p.id], role: "verb" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const subjPerfRows = buildCompoundRows("subjPres");
    const subjPluscRows = buildCompoundRows("subjImp");

    const subjFutRows = buildRows(function (p) {
      const segs = buildSegments([
        refl ? { text: p.refl, role: "refl" } : null,
        { text: subjFut[p.id], role: "verb" }
      ]);
      return { pronoun: p, text: joinSegments(segs), segments: segs };
    });

    const subjFutPerfRows = buildCompoundRows("subjFut");

    const tenses = [
      {
        id: "pret",
        code: "Pretérito indefinido",
        spanishName: "Pasado simple (Completed)",
        englishName: "Preterite",
        group: "past",
        groupLabel: "Past",
        formula: verb.pretStem
          ? "irregular stem '" + verb.pretStem + "-' + -e, -iste, -o, -imos, -isteis, -" + (verb.pretStem.endsWith("j") ? "eron" : "ieron")
          : ending === "ar" ? "-é · -aste · -ó · -amos · -asteis · -aron" : "-í · -iste · -ió · -imos · -isteis · -ieron",
        rows: pretRows
      },
      {
        id: "imp",
        code: "Imperfecto",
        spanishName: "Pretérito imperfecto (Ongoing / Habit)",
        englishName: "Imperfect",
        group: "past",
        groupLabel: "Past",
        formula: verb.imp ? "one of only 3 irregular imperfect verbs in Spanish!" : ending === "ar" ? "-aba · -abas · -aba · -ábamos · -abais · -aban" : "-ía · -ías · -ía · -íamos · -íais · -ían",
        rows: impRows
      },
      {
        id: "perf",
        code: "Pretérito perfecto",
        spanishName: "Pasado reciente (haber + participio)",
        englishName: "Present Perfect",
        group: "past",
        groupLabel: "Past",
        formula: "he / has / ha / hemos / habéis / han + " + pp,
        rows: perfRows
      },
      {
        id: "plusc",
        code: "Pluscuamperfecto",
        spanishName: "Pretérito pluscuamperfecto",
        englishName: "Past Perfect",
        group: "past",
        groupLabel: "Past",
        formula: "había / habías / había / habíamos / habíais / habían + " + pp,
        rows: pluscRows
      },
      {
        id: "pretant",
        code: "Pretérito anterior",
        spanishName: "Pasado literario inmediato",
        englishName: "Preterite Perfect",
        group: "past",
        groupLabel: "Past",
        isLiterary: true,
        literaryLabel: "Literary",
        formula: "hube / hubiste / hubo + " + pp + " (used in literature after 'apenas', 'en cuanto')",
        rows: pretAntRows
      },
      {
        id: "pres",
        code: "Presente",
        spanishName: "Presente de indicativo",
        englishName: "Simple Present",
        group: "present",
        groupLabel: "Present · Now",
        isNow: true,
        formula: verb.stemChange
          ? "boot stem change (" + verb.stemChange + ") in yo, tú, él, ellos"
          : ending === "ar" ? "-o · -as · -a · -amos · -áis · -an" : ending === "er" ? "-o · -es · -e · -emos · -éis · -en" : "-o · -es · -e · -imos · -ís · -en",
        rows: presRows
      },
      {
        id: "fp",
        code: "Futuro próximo",
        spanishName: "ir a + infinitivo (Spoken Future)",
        englishName: "Going to + Verb",
        group: "future",
        groupLabel: "Future",
        formula: "voy / vas / va / vamos / vais / van + a + " + baseInf,
        rows: fpRows
      },
      {
        id: "fut",
        code: "Futuro simple",
        spanishName: "Futuro de indicativo",
        englishName: "Simple Future",
        group: "future",
        groupLabel: "Future",
        formula: futStem + "- + -é · -ás · -á · -emos · -éis · -án",
        rows: futRows
      },
      {
        id: "futperf",
        code: "Futuro perfecto",
        spanishName: "Futuro compuesto",
        englishName: "Future Perfect",
        group: "future",
        groupLabel: "Future",
        formula: "habré / habrás / habrá + " + pp + " (will have + verb)",
        rows: futPerfRows
      },
      {
        id: "cond",
        code: "Condicional simple",
        spanishName: "Condicional de cortesía e hipótesis",
        englishName: "Conditional",
        group: "conditional",
        groupLabel: "Condicional",
        formula: futStem + "- + -ía · -ías · -ía · -íamos · -íais · -ían",
        rows: condRows
      },
      {
        id: "condcomp",
        code: "Condicional compuesto",
        spanishName: "Condicional perfecto",
        englishName: "Conditional Perfect",
        group: "conditional",
        groupLabel: "Condicional",
        formula: "habría / habrías / habría + " + pp + " (would have + verb)",
        rows: condCompRows
      },
      {
        id: "subj",
        code: "Presente de subjuntivo",
        spanishName: "Subjuntivo presente (que…)",
        englishName: "Present Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        formula: ending === "ar" ? "yo-stem + opposite -e endings (-e, -es, -e, -emos...)" : "yo-stem + opposite -a endings (-a, -as, -a, -amos...)",
        rows: subjRows
      },
      {
        id: "subjimp",
        code: "Imperfecto de subjuntivo",
        spanishName: "Subjuntivo imperfecto (-ra / -se)",
        englishName: "Imperfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        formula: "ellos preterite minus -ron + -ra/-se (used in 'si' clauses: Si tuviera...)",
        rows: subjImpRows
      },
      {
        id: "subjperf",
        code: "Perfecto de subjuntivo",
        spanishName: "Pretérito perfecto de subjuntivo",
        englishName: "Present Perfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        formula: "que + haya / hayas / haya / hayamos + " + pp,
        rows: subjPerfRows
      },
      {
        id: "subjplusc",
        code: "Pluscuamperfecto de subj.",
        spanishName: "Subjuntivo pluscuamperfecto",
        englishName: "Pluperfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        formula: "que + hubiera / hubiese + " + pp + " (Si hubiera sabido...)",
        rows: subjPluscRows
      },
      {
        id: "subjfut",
        code: "Futuro de subjuntivo",
        spanishName: "Subjuntivo futuro (Legal / Proverbs)",
        englishName: "Future Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        isLiterary: true,
        literaryLabel: "Legal / Literary",
        formula: "ellos preterite minus -ron + -re, -res, -re, -remos, -reis, -ren",
        rows: subjFutRows
      },
      {
        id: "subjfutperf",
        code: "Futuro perf. de subjuntivo",
        spanishName: "Subjuntivo futuro compuesto",
        englishName: "Future Perfect Subjunctive",
        group: "subjunctive",
        groupLabel: "Subjuntivo",
        isSubj: true,
        isLiterary: true,
        literaryLabel: "Legal / Literary",
        formula: "que + hubiere / hubieres / hubiere + " + pp,
        rows: subjFutPerfRows
      }
    ];

    const autoNotes = [];
    if (verb.note) autoNotes.push(verb.note);
    if (!verb.note) {
      if (verb.stemChange) {
        autoNotes.push("Boot stem-changing verb (" + verb.stemChange + "): changes vowel in yo, tú, él/ella, and ellos/ellas (nosotros & vosotros keep the original vowel).");
      }
      if (baseInf.endsWith("car") || baseInf.endsWith("gar") || baseInf.endsWith("zar")) {
        autoNotes.push("Orthographic -" + baseInf.slice(-3) + " verb: changes spelling before 'e' in Preterite yo ('" + pret.yo + "') and all of Present Subjunctive ('" + subj.yo + "').");
      }
      if (verb.yo) {
        autoNotes.push("Special yo-form ('" + pres.yo + "'), which also drives the entire Present Subjunctive ('" + subj.yo + "').");
      }
      if (autoNotes.length === 0) {
        autoNotes.push("Regular -" + ending + " verb following standard Spanish endings across all 8 tenses.");
      }
    }

    const ex = verb.ex || buildGeneratedExamples(verb, { pres, pret, pp, baseInf, refl });

    return {
      verb: verb,
      baseInf: baseInf,
      ending: ending,
      principalParts: {
        infinitivo: verb.inf,
        presenteYo: (refl ? "me " : "") + pres.yo,
        preteritoEl: (refl ? "se " : "") + pret.el,
        gerundio: ger + (refl ? "se" : ""),
        participio: pp,
        futuroStem: futStem + "-"
      },
      imperative: imperative,
      tenses: tenses,
      notes: autoNotes,
      examples: ex
    };
  }

  function buildGeneratedExamples(verb, forms) {
    const { pres, pret, pp, baseInf, refl } = forms;
    if (verb.impersonal) {
      return {
        pres: "Hoy " + pres.el + " mucho.",
        pret: "Ayer " + pret.el + " toda la tarde.",
        perf: "Esta semana ha " + pp + " bastante.",
        fut: "Mañana va a " + baseInf + "."
      };
    }
    const r = refl ? "me " : "";
    return {
      pres: "Hoy " + r + pres.yo + " temprano.",
      pret: "Ayer " + r + pret.yo + " en casa.",
      perf: "Esta semana " + r + "he " + pp + " mucho.",
      fut: "Mañana " + r + "voy a " + baseInf + "."
    };
  }

  function createCustomRegularVerb(rawInput) {
    let cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    let refl = false;
    if (cleaned.endsWith("se") && cleaned.length >= 5) {
      const candidate = cleaned.slice(0, -2);
      if (candidate.endsWith("ar") || candidate.endsWith("er") || candidate.endsWith("ir")) {
        refl = true;
        cleaned = candidate;
      }
    }
    if (!/^[a-záéíóúüñ]{3,}$/.test(cleaned)) return null;
    if (!(cleaned.endsWith("ar") || cleaned.endsWith("er") || cleaned.endsWith("ir"))) return null;
    return {
      inf: refl ? cleaned + "se" : cleaned,
      en: "Custom regular verb (auto-conjugated)",
      level: "Auto",
      type: "regular",
      refl: refl,
      isCustom: true,
      note: "Auto-conjugated as a regular Spanish -" + cleaned.slice(-2) + " verb (including -car/-gar/-zar spelling rules). Double-check if this verb is stem-changing or irregular."
    };
  }

  function buildSearchIndex(verbs) {
    return verbs.map(function (verb) {
      const conj = conjugate(verb);
      const fullInf = verb.inf.toLowerCase();
      const baseInf = conj.baseInf.toLowerCase();
      const enLower = verb.en.toLowerCase();

      const formMap = new Map();
      function addForm(str, label) {
        if (!str) return;
        const w = str.trim().toLowerCase();
        if (w && w !== fullInf && !formMap.has(w)) formMap.set(w, label);
      }

      const presRows = conj.tenses.find((t) => t.id === "pres").rows;
      const pretRows = conj.tenses.find((t) => t.id === "pret").rows;
      const subjRows = conj.tenses.find((t) => t.id === "subj").rows;
      addForm(presRows[0].text, "Presente (yo)");
      addForm(presRows[2].text, "Presente (él/ella)");
      addForm(pretRows[0].text, "Pretérito (yo)");
      addForm(pretRows[2].text, "Pretérito (él/ella)");
      addForm(conj.principalParts.participio, "Participio");
      addForm(subjRows[0].text, "Subjuntivo");

      const stripFormMap = new Map();
      formMap.forEach(function (lbl, f) {
        const s = stripSpanishAccents(f);
        if (!stripFormMap.has(s)) stripFormMap.set(s, { form: f, label: lbl });
      });

      return {
        verb: verb,
        conj: conj,
        fullInf: fullInf,
        baseInf: baseInf,
        fullStrip: stripSpanishAccents(fullInf),
        baseStrip: stripSpanishAccents(baseInf),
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
    const qStrip = stripSpanishAccents(q);
    const enQ = q.startsWith("to ") ? q.slice(3).trim() : q;
    const results = [];

    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;
      let matchType = null;
      let matchHint = null;

      if (item.fullInf === q || item.baseInf === q || item.fullStrip === qStrip || item.baseStrip === qStrip) {
        score = 1000;
        matchType = "inf-exact";
      } else if (item.fullInf.startsWith(q) || item.baseInf.startsWith(q) || item.fullStrip.startsWith(qStrip)) {
        score = 850 - Math.min(item.fullInf.length, 40);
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
      } else if (item.fullInf.includes(q) || item.fullStrip.includes(qStrip)) {
        score = 620 - item.fullStrip.indexOf(qStrip) * 5;
        matchType = "inf-sub";
      } else {
        let matchedForm = null;
        if (q.length >= 2) {
          for (const [f, lbl] of item.formMap.entries()) {
            if (f.startsWith(q) || stripSpanishAccents(f).startsWith(qStrip)) {
              matchedForm = { form: f, label: lbl };
              break;
            }
          }
        }
        const enMatchIdx = enQ.length >= 2 ? item.enLower.indexOf(enQ) : -1;
        const enWordStart = enMatchIdx === 0 || (enMatchIdx > 0 && /[\s(/,-]/.test(item.enLower[enMatchIdx - 1]));
        if (enWordStart) { score = 560 - enMatchIdx; matchType = "en"; }
        else if (matchedForm) { score = 520; matchType = "form-prefix"; matchHint = matchedForm.label + ' "' + matchedForm.form + '"'; }
        else if (enMatchIdx >= 0) { score = 420 - enMatchIdx; matchType = "en"; }
      }

      if (score > 0) {
        const levelBoost = item.verb.level === "A1" ? 18 : item.verb.level === "A2" ? 10 : item.verb.level === "B1" ? 4 : 0;
        const baseBoost = !item.verb.refl ? 5 : 0;
        results.push({ verb: item.verb, conj: item.conj, score: score + levelBoost + baseBoost, matchType, matchHint });
      }
    }

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.verb.inf.localeCompare(b.verb.inf, "es");
    });

    return results.slice(0, max);
  }

  global.SpanishConjugator = {
    PRONOUNS: PRONOUNS,
    conjugate: conjugate,
    createCustomRegularVerb: createCustomRegularVerb,
    buildSearchIndex: buildSearchIndex,
    searchVerbs: searchVerbs,
    stripSpanishAccents: stripSpanishAccents
  };
})(typeof window !== "undefined" ? window : globalThis);
