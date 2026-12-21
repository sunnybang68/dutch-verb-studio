/**
 * Classical Latin Verb Conjugation Engine (Coniugā)
 * Computes all 10 canonical finite Latin tenses & moods across BOTH Active & Passive voices
 * (= 20 complete paradigms), plus Imperatives, all 4 Participles, Infinitives, and Supine:
 *
 * Indicative (6):
 *  - Praesens (Present)
 *  - Imperfectum (Imperfect)
 *  - Futūrum I (Simple Future)
 *  - Perfectum (Perfect)
 *  - Plūsquamperfectum (Pluperfect)
 *  - Futūrum II / Exāctum (Future Perfect)
 *
 * Subjunctive / Coniūnctīvus (4 — Latin has no Future or Future Perfect Subjunctive):
 *  - Praesens Coniūnctīvī (Present Subjunctive)
 *  - Imperfectum Coniūnctīvī (Imperfect Subjunctive)
 *  - Perfectum Coniūnctīvī (Perfect Subjunctive)
 *  - Plūsquamperfectum Coniūnctīvī (Pluperfect Subjunctive)
 */
(function (global) {
  "use strict";

  const PRONOUNS = [
    { id: "s1", label: "ego (1st sg)", short: "ego", num: "sg" },
    { id: "s2", label: "tū (2nd sg)", short: "tū", num: "sg" },
    { id: "s3", label: "is / ea / id (3rd sg)", short: "is / ea / id", num: "sg" },
    { id: "p1", label: "nōs (1st pl)", short: "nōs", num: "pl" },
    { id: "p2", label: "vōs (2nd pl)", short: "vōs", num: "pl" },
    { id: "p3", label: "eī / eae / ea (3rd pl)", short: "eī / eae / ea", num: "pl" }
  ];

  const SUM_AUX = {
    pres: { s1: "sum", s2: "es", s3: "est", p1: "sumus", p2: "estis", p3: "sunt" },
    imp: { s1: "eram", s2: "erās", s3: "erat", p1: "erāmus", p2: "erātis", p3: "erant" },
    fut: { s1: "erō", s2: "eris", s3: "erit", p1: "erimus", p2: "eritis", p3: "erunt" },
    subjPres: { s1: "sim", s2: "sīs", s3: "sit", p1: "sīmus", p2: "sītis", p3: "sint" },
    subjImp: { s1: "essem", s2: "essēs", s3: "esset", p1: "essēmus", p2: "essētis", p3: "essent" }
  };

  function stripMacrons(str) {
    return (str || "")
      .replace(/ā/g, "a").replace(/Ā/g, "A")
      .replace(/ē/g, "e").replace(/Ē/g, "E")
      .replace(/ī/g, "i").replace(/Ī/g, "I")
      .replace(/ō/g, "o").replace(/Ō/g, "O")
      .replace(/ū/g, "u").replace(/Ū/g, "U")
      .replace(/ȳ/g, "y").replace(/Ȳ/g, "Y");
  }

  function applyMacronMode(str, showMacrons) {
    return showMacrons === false ? stripMacrons(str) : str;
  }

  // Derive present stem from 2nd principal part (e.g. amāre -> am, monēre -> mon, dūcere -> dūc, audīre -> aud, cōnārī -> cōn, loquī -> loqu)
  function getPresentStem(verb) {
    if (verb.presStem) return verb.presStem;
    const p2 = verb.p2 || "";
    if (verb.deponent) {
      if (p2.endsWith("ārī")) return p2.slice(0, -3);
      if (p2.endsWith("ērī")) return p2.slice(0, -3);
      if (p2.endsWith("īrī")) return p2.slice(0, -3);
      if (p2.endsWith("ī")) return p2.slice(0, -1);
    }
    if (p2.endsWith("āre") || p2.endsWith("ēre") || p2.endsWith("ere") || p2.endsWith("īre")) {
      return p2.slice(0, -3);
    }
    return p2.slice(0, -2);
  }

  // Infinitive stem for Imperfect Subjunctive (always active-shaped infinitive minus -e + endings!)
  function getImpSubjBase(verb, s) {
    if (verb.impSubjBase) return verb.impSubjBase;
    const p2 = verb.p2 || "";
    if (verb.deponent) {
      if (verb.conj === "1") return s + "ār";
      if (verb.conj === "2") return s + "ēr";
      if (verb.conj === "4") return s + "īr";
      return s + "er"; // 3 & 3io (loquer-, pater-)
    }
    if (p2.endsWith("e")) return p2.slice(0, -1);
    return p2;
  }

  function getPerfStem(verb) {
    if (verb.perfStem) return verb.perfStem;
    if (!verb.p3 || verb.p3 === "—" || verb.deponent || verb.semiDeponent) return null;
    const clean = verb.p3.split(" / ")[0].trim();
    return clean.endsWith("ī") ? clean.slice(0, -1) : clean;
  }

  function getPppBase(verb) {
    if (verb.pppBase) return verb.pppBase;
    if ((verb.deponent || verb.semiDeponent) && verb.p3 && verb.p3.includes("sum")) {
      const part = verb.p3.replace(/\s+sum$/, "").trim();
      return part.endsWith("us") ? part.slice(0, -2) : part;
    }
    if (!verb.p4 || verb.p4 === "—") return null;
    const clean = verb.p4.split(" / ")[0].trim();
    if (clean.endsWith("um") || clean.endsWith("us")) return clean.slice(0, -2);
    return clean;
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

  function splitStemEnd(word, stem) {
    if (!word || !stem || word === "—" || word.includes("/")) return [{ text: word, role: "verb" }];
    if (word !== stem && word.startsWith(stem)) {
      return [
        { text: stem, role: "stem", glue: true },
        { text: word.slice(stem.length), role: "ending" }
      ];
    }
    return [{ text: word, role: "verb" }];
  }

  // Compute Present System (Present, Imperfect, Future, Present Subjunctive, Imperfect Subjunctive)
  function computePresentSystem(verb, s, voice) {
    const c = verb.conj;
    const isPass = voice === "passive";
    const ov = isPass ? verb.passOv || {} : verb.actOv || {};

    // 1. Present Indicative
    let pres;
    if (ov.pres) {
      pres = ov.pres;
    } else if (!isPass) {
      if (c === "1") pres = { s1: s + "ō", s2: s + "ās", s3: s + "at", p1: s + "āmus", p2: s + "ātis", p3: s + "ant" };
      else if (c === "2") pres = { s1: s + "eō", s2: s + "ēs", s3: s + "et", p1: s + "ēmus", p2: s + "ētis", p3: s + "ent" };
      else if (c === "3") pres = { s1: s + "ō", s2: s + "is", s3: s + "it", p1: s + "imus", p2: s + "itis", p3: s + "unt" };
      else if (c === "3io") pres = { s1: s + "iō", s2: s + "is", s3: s + "it", p1: s + "imus", p2: s + "itis", p3: s + "iunt" };
      else pres = { s1: s + "iō", s2: s + "īs", s3: s + "it", p1: s + "īmus", p2: s + "ītis", p3: s + "iunt" };
    } else {
      if (c === "1") pres = { s1: s + "or", s2: s + "āris", s3: s + "ātur", p1: s + "āmur", p2: s + "āminī", p3: s + "antur" };
      else if (c === "2") pres = { s1: s + "eor", s2: s + "ēris", s3: s + "ētur", p1: s + "ēmur", p2: s + "ēminī", p3: s + "entur" };
      else if (c === "3") pres = { s1: s + "or", s2: s + "eris", s3: s + "itur", p1: s + "imur", p2: s + "iminī", p3: s + "untur" };
      else if (c === "3io") pres = { s1: s + "ior", s2: s + "eris", s3: s + "itur", p1: s + "imur", p2: s + "iminī", p3: s + "iuntur" };
      else pres = { s1: s + "ior", s2: s + "īris", s3: s + "ītur", p1: s + "īmur", p2: s + "īminī", p3: s + "iuntur" };
    }

    // 2. Imperfect Indicative
    let imp;
    if (ov.imp) {
      imp = ov.imp;
    } else {
      const b = c === "1" ? s + "āb" : c === "2" || c === "3" ? s + "ēb" : s + "iēb";
      imp = !isPass
        ? { s1: b + "am", s2: b + "ās", s3: b + "at", p1: b + "āmus", p2: b + "ātis", p3: b + "ant" }
        : { s1: b + "ar", s2: b + "āris", s3: b + "ātur", p1: b + "āmur", p2: b + "āminī", p3: b + "antur" };
    }

    // 3. Future Indicative
    let fut;
    if (ov.fut) {
      fut = ov.fut;
    } else if (!isPass) {
      if (c === "1") fut = { s1: s + "ābō", s2: s + "ābis", s3: s + "ābit", p1: s + "ābimus", p2: s + "ābitis", p3: s + "ābunt" };
      else if (c === "2") fut = { s1: s + "ēbō", s2: s + "ēbis", s3: s + "ēbit", p1: s + "ēbimus", p2: s + "ēbitis", p3: s + "ēbunt" };
      else if (c === "3") fut = { s1: s + "am", s2: s + "ēs", s3: s + "et", p1: s + "ēmus", p2: s + "ētis", p3: s + "ent" };
      else fut = { s1: s + "iam", s2: s + "iēs", s3: s + "iet", p1: s + "iēmus", p2: s + "iētis", p3: s + "ient" };
    } else {
      if (c === "1") fut = { s1: s + "ābor", s2: s + "āberis", s3: s + "ābitur", p1: s + "ābimur", p2: s + "ābiminī", p3: s + "ābuntur" };
      else if (c === "2") fut = { s1: s + "ēbor", s2: s + "ēberis", s3: s + "ēbitur", p1: s + "ēbimur", p2: s + "ēbiminī", p3: s + "ēbuntur" };
      else if (c === "3") fut = { s1: s + "ar", s2: s + "ēris", s3: s + "ētur", p1: s + "ēmur", p2: s + "ēminī", p3: s + "entur" };
      else fut = { s1: s + "iar", s2: s + "iēris", s3: s + "iētur", p1: s + "iēmur", p2: s + "iēminī", p3: s + "ientur" };
    }

    // 4. Present Subjunctive ("We Fear A Liar": 1→e, 2→ea, 3→a, 3io/4→ia)
    let subjPres;
    if (ov.subjPres) {
      subjPres = ov.subjPres;
    } else {
      const m = c === "1" ? { sh: s + "e", lg: s + "ē" }
        : c === "2" ? { sh: s + "ea", lg: s + "eā" }
        : c === "3" ? { sh: s + "a", lg: s + "ā" }
        : { sh: s + "ia", lg: s + "iā" };
      subjPres = !isPass
        ? { s1: m.sh + "m", s2: m.lg + "s", s3: m.sh + "t", p1: m.lg + "mus", p2: m.lg + "tis", p3: m.sh + "nt" }
        : { s1: m.sh + "r", s2: m.lg + "ris", s3: m.lg + "tur", p1: m.lg + "mur", p2: m.lg + "minī", p3: m.sh + "ntur" };
    }

    // 5. Imperfect Subjunctive (Infinitive minus -e + personal endings)
    let subjImp;
    if (ov.subjImp) {
      subjImp = ov.subjImp;
    } else {
      const ib = getImpSubjBase(verb, s);
      subjImp = !isPass
        ? { s1: ib + "em", s2: ib + "ēs", s3: ib + "et", p1: ib + "ēmus", p2: ib + "ētis", p3: ib + "ent" }
        : { s1: ib + "er", s2: ib + "ēris", s3: ib + "ētur", p1: ib + "ēmur", p2: ib + "ēminī", p3: ib + "entur" };
    }

    return { pres, imp, fut, subjPres, subjImp };
  }

  function computeNonFinite(verb, s, pStem, pppBase) {
    const c = verb.conj;
    const cap = (w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : "—");

    // Imperative
    let impSg = verb.impSg;
    let impPl = verb.impPl;
    if (!impSg) {
      if (verb.deponent) {
        impSg = c === "1" ? s + "āre" : c === "2" ? s + "ēre" : c === "4" ? s + "īre" : s + "ere";
      } else {
        impSg = c === "1" ? s + "ā" : c === "2" ? s + "ē" : c === "4" ? s + "ī" : s + "e";
      }
    }
    if (!impPl) {
      if (verb.deponent) {
        impPl = c === "1" ? s + "āminī" : c === "2" ? s + "ēminī" : c === "4" ? s + "īminī" : s + "iminī";
      } else {
        impPl = c === "1" ? s + "āte" : c === "2" ? s + "ēte" : c === "4" ? s + "īte" : s + "ite";
      }
    }

    // Present Active Participle
    const partPres = verb.partPres || (
      c === "1" ? s + "āns, -antis"
      : c === "2" ? s + "ēns, -entis"
      : c === "3" ? s + "ēns, -entis"
      : s + "iēns, -ientis"
    );

    // Perfect Passive (or Deponent Active) Participle
    const partPerf = verb.partPerf || (pppBase ? pppBase + "us, -a, -um" : "—");

    // Future Active Participle
    const partFut = verb.partFut || (pppBase ? pppBase + "ūrus, -a, -um" : "—");

    // Gerundive (Future Passive Participle)
    const gerundive = verb.gerundive || (
      verb.noPassive && !verb.deponent ? "—"
      : c === "1" ? s + "andus, -a, -um"
      : c === "2" || c === "3" ? s + "endus, -a, -um"
      : s + "iendus, -a, -um"
    );

    // Infinitives
    const infPresAct = verb.p2;
    const infPresPass = verb.infPresPass || (
      verb.deponent ? verb.p2
      : verb.noPassive ? "—"
      : c === "1" ? s + "ārī"
      : c === "2" ? s + "ērī"
      : c === "4" ? s + "īrī"
      : s + "ī"
    );
    const infPerfAct = verb.infPerfAct || (
      (verb.deponent || verb.semiDeponent) && pppBase ? pppBase + "us, -a, -um esse"
      : pStem ? pStem + "isse" : "—"
    );

    return {
      impSg: impSg === "—" ? "—" : cap(impSg) + "!",
      impPl: impPl === "—" ? "—" : cap(impPl) + "!",
      partPres,
      partPerf,
      partFut,
      gerundive,
      infPresAct,
      infPresPass,
      infPerfAct
    };
  }

  function conjugate(verb, options) {
    const opts = options || {};
    const showMacrons = opts.showMacrons !== false;
    const mac = (str) => applyMacronMode(str, showMacrons);

    const canPassive = !verb.noPassive && (Boolean(verb.deponent) || Boolean(getPppBase(verb)) || Boolean(verb.passOv));
    const voice = verb.deponent
      ? "passive"
      : opts.voice === "passive" && canPassive
      ? "passive"
      : "active";

    const s = getPresentStem(verb);
    const pStem = getPerfStem(verb);
    const pppBase = getPppBase(verb);
    const presSys = computePresentSystem(verb, s, voice);
    const nonFinite = computeNonFinite(verb, s, pStem, pppBase);

    function buildSimpleRows(table, stemForSplit) {
      return PRONOUNS.map(function (p) {
        const raw = table[p.id] || "—";
        const disp = mac(raw);
        const segs = stemForSplit ? splitStemEnd(disp, mac(stemForSplit)) : [{ text: disp, role: "verb" }];
        return {
          pronoun: { id: p.id, label: mac(p.label), short: mac(p.short), num: p.num },
          text: disp,
          segments: segs
        };
      });
    }

    function buildPerfectActiveRows(endingsMap) {
      if (!pStem) {
        return PRONOUNS.map((p) => ({
          pronoun: { id: p.id, label: mac(p.label), short: mac(p.short), num: p.num },
          text: "—",
          segments: [{ text: "—", role: "verb" }]
        }));
      }
      return PRONOUNS.map(function (p) {
        const stemDisp = mac(pStem);
        const endDisp = mac(endingsMap[p.id]);
        const segs = [
          { text: stemDisp, role: "stem", glue: true },
          { text: endDisp, role: "ending" }
        ];
        return {
          pronoun: { id: p.id, label: mac(p.label), short: mac(p.short), num: p.num },
          text: stemDisp + endDisp,
          segments: segs
        };
      });
    }

    function buildPerfectPassiveRows(sumKey) {
      if (!pppBase) {
        return PRONOUNS.map((p) => ({
          pronoun: { id: p.id, label: mac(p.label), short: mac(p.short), num: p.num },
          text: "—",
          segments: [{ text: "—", role: "verb" }]
        }));
      }
      return PRONOUNS.map(function (p) {
        const partText = mac(p.num === "sg" ? pppBase + "us (-a, -um)" : pppBase + "ī (-ae, -a)");
        const auxText = mac(SUM_AUX[sumKey][p.id]);
        const segs = [
          { text: partText, role: "pp" },
          { text: auxText, role: "aux" }
        ];
        return {
          pronoun: { id: p.id, label: mac(p.label), short: mac(p.short), num: p.num },
          text: joinSegments(segs),
          segments: segs
        };
      });
    }

    const isPass = voice === "passive";
    const useCompoundPerf = isPass || Boolean(verb.semiDeponent);
    const splitPresStem = verb.conj === "irreg" ? null : s;

    const perfRows = useCompoundPerf
      ? buildPerfectPassiveRows("pres")
      : buildPerfectActiveRows({ s1: "ī", s2: "istī", s3: "it", p1: "imus", p2: "istis", p3: "ērunt" });

    const plupRows = useCompoundPerf
      ? buildPerfectPassiveRows("imp")
      : buildPerfectActiveRows({ s1: "eram", s2: "erās", s3: "erat", p1: "erāmus", p2: "erātis", p3: "erant" });

    const fut2Rows = useCompoundPerf
      ? buildPerfectPassiveRows("fut")
      : buildPerfectActiveRows({ s1: "erō", s2: "eris", s3: "erit", p1: "erimus", p2: "eritis", p3: "erint" });

    const subjPerfRows = useCompoundPerf
      ? buildPerfectPassiveRows("subjPres")
      : buildPerfectActiveRows({ s1: "erim", s2: "erīs", s3: "erit", p1: "erīmus", p2: "erītis", p3: "erint" });

    const subjPlupRows = useCompoundPerf
      ? buildPerfectPassiveRows("subjImp")
      : buildPerfectActiveRows({ s1: "issem", s2: "issēs", s3: "isset", p1: "issēmus", p2: "issētis", p3: "issent" });

    const voiceLabel = verb.deponent
      ? "Deponent (Passive form, Active meaning)"
      : isPass
      ? "Passīvum (Passive)"
      : "Actīvum (Active)";
    const perfVoiceLabel = verb.semiDeponent ? "Semi-Deponent (Passive form, Active meaning)" : voiceLabel;

    const tenses = [
      // Past Indicative (3)
      {
        id: "imp",
        code: "Imperfectum",
        latinName: "Indicātīvus · " + voiceLabel,
        englishName: "Imperfect (was / used to)",
        group: "past",
        formula: mac(isPass ? "present stem + -ba- + -r, -ris, -tur, -mur, -minī, -ntur" : "present stem + -ba- + -m, -s, -t, -mus, -tis, -nt"),
        rows: buildSimpleRows(presSys.imp, splitPresStem)
      },
      {
        id: "perf",
        code: "Perfectum",
        latinName: "Indicātīvus · " + perfVoiceLabel,
        englishName: "Perfect (did / have done)",
        group: "past",
        formula: mac(useCompoundPerf ? "PPP (-us/-ī) + sum, es, est, sumus, estis, sunt" : "perfect stem + -ī, -istī, -it, -imus, -istis, -ērunt"),
        rows: perfRows
      },
      {
        id: "plup",
        code: "Plūsquamperfectum",
        latinName: "Indicātīvus · " + perfVoiceLabel,
        englishName: "Pluperfect (had done)",
        group: "past",
        formula: mac(useCompoundPerf ? "PPP (-us/-ī) + eram, erās, erat, erāmus, erātis, erant" : "perfect stem + -eram, -erās, -erat, -erāmus, -erātis, -erant"),
        rows: plupRows
      },
      // Present Indicative (1)
      {
        id: "pres",
        code: "Praesens",
        latinName: "Indicātīvus · " + voiceLabel,
        englishName: "Present",
        group: "present",
        isNow: true,
        formula: mac(isPass ? "passive endings: -r, -ris, -tur, -mur, -minī, -ntur" : "active endings: -ō, -s, -t, -mus, -tis, -nt"),
        rows: buildSimpleRows(presSys.pres, splitPresStem)
      },
      // Future Indicative (2)
      {
        id: "fut1",
        code: "Futūrum I",
        latinName: "Indicātīvus · " + voiceLabel,
        englishName: "Simple Future (will)",
        group: "future",
        formula: mac(verb.conj === "1" || verb.conj === "2" ? "1st/2nd conj.: -bō / -bi- / -bu- (passive: -bor, -beris...)" : "3rd/4th conj.: -am, -ēs, -et, -ēmus, -ētis, -ent"),
        rows: buildSimpleRows(presSys.fut, splitPresStem)
      },
      {
        id: "fut2",
        code: "Futūrum II",
        latinName: "Futūrum Exāctum · " + perfVoiceLabel,
        englishName: "Future Perfect (will have)",
        group: "future",
        formula: mac(useCompoundPerf ? "PPP (-us/-ī) + erō, eris, erit, erimus, eritis, erunt" : "perfect stem + -erō, -eris, -erit, -erimus, -eritis, -erint"),
        rows: fut2Rows
      },
      // Subjunctive / Coniūnctīvus (all 4!)
      {
        id: "subjPres",
        code: "Praesens Coniūnctīvī",
        latinName: "Coniūnctīvus · " + voiceLabel,
        englishName: "Present Subjunctive",
        group: "subjunctive",
        formula: mac("vowel shift ('We Fear A Liar'): 1→ē, 2→eā, 3→ā, 3io/4→iā"),
        rows: buildSimpleRows(presSys.subjPres, splitPresStem)
      },
      {
        id: "subjImp",
        code: "Imperfectum Coniūnctīvī",
        latinName: "Coniūnctīvus · " + voiceLabel,
        englishName: "Imperfect Subjunctive",
        group: "subjunctive",
        formula: mac(isPass ? "present infinitive stem + -r, -ris, -tur, -mur, -minī, -ntur" : "present infinitive + -m, -s, -t, -mus, -tis, -nt"),
        rows: buildSimpleRows(presSys.subjImp, null)
      },
      {
        id: "subjPerf",
        code: "Perfectum Coniūnctīvī",
        latinName: "Coniūnctīvus · " + perfVoiceLabel,
        englishName: "Perfect Subjunctive",
        group: "subjunctive",
        formula: mac(useCompoundPerf ? "PPP (-us/-ī) + sim, sīs, sit, sīmus, sītis, sint" : "perfect stem + -erim, -erīs, -erit, -erīmus, -erītis, -erint"),
        rows: subjPerfRows
      },
      {
        id: "subjPlup",
        code: "Plūsquamperfectum Coni.",
        latinName: "Coniūnctīvus · " + perfVoiceLabel,
        englishName: "Pluperfect Subjunctive",
        group: "subjunctive",
        formula: mac(useCompoundPerf ? "PPP (-us/-ī) + essem, essēs, esset, essēmus, essētis, essent" : "perfect stem + -issem, -issēs, -isset, -issēmus, -issētis, -issent"),
        rows: subjPlupRows
      }
    ];

    const conjLabels = {
      "1": "1st Conjugation (-āre)",
      "2": "2nd Conjugation (-ēre)",
      "3": "3rd Conjugation (-ere)",
      "3io": "3rd -iō Conjugation (-ere)",
      "4": "4th Conjugation (-īre)",
      irreg: "Irregular Verb"
    };

    const autoNotes = [];
    if (verb.note) autoNotes.push(mac(verb.note));
    if (!verb.note) {
      if (verb.deponent) {
        autoNotes.push(mac("Deponent verb (" + conjLabels[verb.conj] + "): looks passive in every tense, but translates with an ACTIVE meaning! Has no separate passive voice."));
      } else {
        autoNotes.push(mac(conjLabels[verb.conj] + " — Present stem '" + s + "-'" + (pStem ? ", Perfect stem '" + pStem + "-'" : "") + (pppBase ? ", Supine/PPP stem '" + pppBase + "-'" : "") + "."));
      }
      if (verb.gov) {
        autoNotes.push("Case governance: takes the " + verb.gov + " case for its object.");
      }
    }

    const ex = verb.ex
      ? {
          pres: mac(verb.ex.pres || ""),
          imp: mac(verb.ex.imp || ""),
          perf: mac(verb.ex.perf || ""),
          fut: mac(verb.ex.fut || "")
        }
      : buildGeneratedExamples(verb, { pres: presSys.pres, perfRows, fut1: presSys.fut, mac });

    return {
      verb: verb,
      voice: voice,
      canPassive: canPassive && !verb.deponent,
      conjLabel: mac(conjLabels[verb.conj] || "Latin Verb"),
      principalParts: {
        p1: mac(verb.p1),
        p2: mac(verb.p2),
        p3: mac(verb.p3 || "—"),
        p4: mac(verb.p4 || (verb.deponent ? "(deponent)" : "—")),
        conj: mac(conjLabels[verb.conj] || verb.conj)
      },
      nonFinite: {
        impSg: mac(nonFinite.impSg),
        impPl: mac(nonFinite.impPl),
        partPres: mac(nonFinite.partPres),
        partPerf: mac(nonFinite.partPerf),
        partFut: mac(nonFinite.partFut),
        gerundive: mac(nonFinite.gerundive),
        infPresAct: mac(nonFinite.infPresAct),
        infPresPass: mac(nonFinite.infPresPass),
        infPerfAct: mac(nonFinite.infPerfAct)
      },
      tenses: tenses,
      notes: autoNotes,
      examples: ex
    };
  }

  function buildGeneratedExamples(verb, forms) {
    const { pres, perfRows, fut1, mac } = forms;
    const perf1 = perfRows[0].text;
    return {
      pres: mac("Hodiē " + pres.s1 + "."),
      imp: mac("Herī " + perf1.replace(/\s*\(-a,\s*-um\)/, "") + "."),
      perf: mac("Rōmānī saepe " + pres.p3 + "."),
      fut: mac("Crās " + fut1.s1 + ".")
    };
  }

  // Auto-conjugate any unlisted regular 1st (-āre/-are) or 4th (-īre/-ire) verb
  function createCustomRegularVerb(rawInput) {
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    const plain = stripMacrons(cleaned);
    if (!/^[a-z]{3,}$/.test(plain)) return null;
    if (plain.endsWith("are")) {
      const s = cleaned.slice(0, -3);
      return {
        p1: s + "ō",
        p2: s + "āre",
        p3: s + "āvī",
        p4: s + "ātum",
        en: "Custom 1st conjugation verb (auto-conjugated)",
        level: "Auto",
        conj: "1",
        isCustom: true,
        note: "Auto-conjugated as a regular 1st-conjugation (-āre) verb. Double-check its 3rd & 4th principal parts in a Latin dictionary."
      };
    }
    if (plain.endsWith("ire")) {
      const s = cleaned.slice(0, -3);
      return {
        p1: s + "iō",
        p2: s + "īre",
        p3: s + "īvī",
        p4: s + "ītum",
        en: "Custom 4th conjugation verb (auto-conjugated)",
        level: "Auto",
        conj: "4",
        isCustom: true,
        note: "Auto-conjugated as a regular 4th-conjugation (-īre) verb. Double-check its 3rd & 4th principal parts in a Latin dictionary."
      };
    }
    return null;
  }

  function buildSearchIndex(verbs) {
    return verbs.map(function (verb) {
      const conj = conjugate(verb, { showMacrons: true });
      const p1Plain = stripMacrons(verb.p1).toLowerCase();
      const p2Plain = stripMacrons(verb.p2).toLowerCase();
      const enLower = verb.en.toLowerCase();

      const formMap = new Map();
      function addForm(str, label) {
        if (!str || str === "—") return;
        const plain = stripMacrons(str).trim().toLowerCase();
        if (plain && plain !== p1Plain && plain !== p2Plain && !formMap.has(plain)) {
          formMap.set(plain, { form: str, label: label });
        }
      }

      if (verb.p3 && verb.p3 !== "—") addForm(verb.p3.split(" / ")[0], "Perfect");
      if (verb.p4 && verb.p4 !== "—") addForm(verb.p4.split(" / ")[0], "Supine / PPP");
      const pres = conj.tenses.find((t) => t.id === "pres").rows;
      const imp = conj.tenses.find((t) => t.id === "imp").rows;
      const perf = conj.tenses.find((t) => t.id === "perf").rows;
      const fut = conj.tenses.find((t) => t.id === "fut1").rows;
      addForm(pres[2].text, "Praesens (3sg)");
      addForm(pres[5].text, "Praesens (3pl)");
      addForm(imp[0].text, "Imperfectum");
      addForm(imp[2].text, "Imperfectum (3sg)");
      addForm(perf[0].text.replace(/\s*\(-a,\s*-um\)/, ""), "Perfectum");
      addForm(perf[2].text.replace(/\s*\(-a,\s*-um\)/, ""), "Perfectum (3sg)");
      addForm(fut[0].text, "Futūrum I");

      return {
        verb: verb,
        conj: conj,
        p1Plain: p1Plain,
        p2Plain: p2Plain,
        enLower: enLower,
        formMap: formMap
      };
    });
  }

  function searchVerbs(index, rawQuery, limit) {
    const max = limit || 10;
    const q = stripMacrons((rawQuery || "").trim()).toLowerCase();
    if (!q) return [];
    const enQ = q.startsWith("to ") ? q.slice(3).trim() : q;
    const results = [];

    for (let i = 0; i < index.length; i++) {
      const item = index[i];
      let score = 0;
      let matchType = null;
      let matchHint = null;

      if (item.p1Plain === q || item.p2Plain === q) {
        score = 1000;
        matchType = "inf-exact";
      } else if (item.p1Plain.startsWith(q) || item.p2Plain.startsWith(q)) {
        score = 850 - Math.min(item.p2Plain.length, 40);
        matchType = "inf-prefix";
      } else if (item.formMap.has(q)) {
        const hit = item.formMap.get(q);
        score = 760;
        matchType = "form-exact";
        matchHint = hit.label + ' "' + hit.form + '"';
      } else if (item.p1Plain.includes(q) || item.p2Plain.includes(q)) {
        score = 620;
        matchType = "inf-sub";
      } else {
        let matchedForm = null;
        if (q.length >= 2) {
          for (const [plainF, meta] of item.formMap.entries()) {
            if (plainF.startsWith(q)) {
              matchedForm = meta;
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
        const tierBoost = item.verb.level === "Intro" ? 18 : item.verb.level === "Core" ? 10 : item.verb.level === "Intermediate" ? 4 : 0;
        results.push({ verb: item.verb, conj: item.conj, score: score + tierBoost, matchType, matchHint });
      }
    }

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return stripMacrons(a.verb.p1).localeCompare(stripMacrons(b.verb.p1), "en");
    });

    return results.slice(0, max);
  }

  global.LatinConjugator = {
    PRONOUNS: PRONOUNS,
    conjugate: conjugate,
    createCustomRegularVerb: createCustomRegularVerb,
    buildSearchIndex: buildSearchIndex,
    searchVerbs: searchVerbs,
    stripMacrons: stripMacrons,
    applyMacronMode: applyMacronMode
  };
})(typeof window !== "undefined" ? window : globalThis);
