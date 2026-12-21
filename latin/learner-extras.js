/**
 * Learner-Friendly Classical Latin Extras (Coniugā):
 *  1. Common Case & Preposition Idioms
 *  2. "Don't Mix Up With" Confusable Latin Verb Pairs
 *  3. Classical Latin Sentence Structures (SOV, -ne Question, ut Subjunctive, Passive / Agent)
 *  4. Live Conjugation & Principal Parts Analyzer
 */
(function (global) {
  "use strict";

  const IDIOMS = {
    sum: [
      { combo: "+ Datīvus (Possession)", en: "to have ('mihi est')", ex: "Mihi nomen est Mārcus." }
    ],
    dō: [
      { combo: "poenās dare", en: "to pay the penalty / be punished", ex: "Hostēs poenās dedērunt." },
      { combo: "operam dare (+ Dat)", en: "to pay attention / devote effort to", ex: "Philosophiae operam damus." }
    ],
    agō: [
      { combo: "grātiās agere (+ Dat)", en: "to thank (someone)", ex: "Tibi maximās grātiās agō." },
      { combo: "vītam agere", en: "to live / spend one's life", ex: "Vītam beātam agimus." }
    ],
    gerō: [
      { combo: "bellum gerere (cum + Abl)", en: "to wage war (with)", ex: "Rōmānī bellum cum Gallīs gessērunt." },
      { combo: "rēs gestae", en: "deeds / historical achievements", ex: "Rēs gestae Caesaris clārae sunt." }
    ],
    capiō: [
      { combo: "cōnsilium capere", en: "to form a plan / make a decision", ex: "Senātus novum cōnsilium cēpit." }
    ],
    faciō: [
      { combo: "iter facere", en: "to march / make a journey", ex: "Mīlitēs per montēs iter fēcērunt." },
      { combo: "certiōrem facere", en: "to inform (lit. make more certain)", ex: "Nūntius cōnsulem certiōrem fēcit." }
    ],
    habeō: [
      { combo: "ōrātiōnem habēre", en: "to deliver a speech", ex: "Cicerō in forō ōrātiōnem habuit." },
      { combo: "in animō habēre", en: "to intend / have in mind", ex: "In animō habēmus Rōmam vidēre." }
    ],
    pōnō: [
      { combo: "castra pōnere", en: "to pitch camp", ex: "Legiō prope flūmen castra posuit." }
    ],
    crēdō: [
      { combo: "+ Datīvus", en: "to trust / believe someone", ex: "Amīcō meō semper crēdō." }
    ],
    imperō: [
      { combo: "+ Datīvus + ut + Subj.", en: "to command someone to...", ex: "Dux mīlitibus imperāvit ut pugnārent." }
    ],
    persuādeō: [
      { combo: "+ Datīvus + ut + Subj.", en: "to persuade someone to...", ex: "Cīvibus persuāsit ut pācem servārent." }
    ],
    ūtor: [
      { combo: "+ Ablātīvus", en: "to use / make use of", ex: "Sapientēs ratiōne ūtuntur." }
    ],
    oblīvīscor: [
      { combo: "+ Genitīvus", en: "to forget (someone/something)", ex: "Numquam amīcōrum nostrōrum oblīvīscimur." }
    ],
    careō: [
      { combo: "+ Ablātīvus", en: "to lack / be free from", ex: "Nēmō culpā omnīnō caret." }
    ],
    placeō: [
      { combo: "+ Datīvus", en: "to please / be liked by", ex: "Hic liber mihi valdē placet." }
    ],
    pāreō: [
      { combo: "+ Datīvus", en: "to obey", ex: "Bonī cīvēs lēgibus pārent." }
    ],
    noceō: [
      { combo: "+ Datīvus", en: "to harm / injure", ex: "Īra saepe hominibus nocet." }
    ],
    parcō: [
      { combo: "+ Datīvus", en: "to spare", ex: "Victor victīs pepercit." }
    ],
    petō: [
      { combo: "ab / ex + Ablātīvus", en: "to ask (something) from someone", ex: "Pācem ā Rōmānīs petīvērunt." }
    ],
    quaerō: [
      { combo: "ē / ex / ab + Ablātīvus", en: "to ask / inquire of someone", ex: "Vēritātem ex sapientibus quaerimus." }
    ]
  };

  const CONFUSABLE_GROUPS = [
    {
      verbs: ["cadō", "caedō", "cēdō"],
      tip: "Watch the vowel! 'cadō, cecidī' = to fall. 'caedō, cecīdī' = to cut down / slay. 'cēdō, cessī' = to go / yield / withdraw."
    },
    {
      verbs: ["fugiō", "fugō"],
      tip: "'fugiō, fugere' (3rd -iō) = to flee / run away yourself. 'fugō, fugāre' (1st) = to put someone else to flight (rout)."
    },
    {
      verbs: ["iaciō", "iaceō"],
      tip: "'iaciō, iacere' (3rd -iō) = to throw / hurl. 'iaceō, iacēre' (2nd) = to lie flat / be lying down."
    },
    {
      verbs: ["audiō", "audeō"],
      tip: "'audiō, audīre' (4th) = to hear / listen. 'audeō, audēre, ausus sum' (2nd semi-deponent) = to dare!"
    },
    {
      verbs: ["vincō", "vīvō", "vinciō"],
      tip: "'vincō, vīcī' = to conquer. 'vīvō, vīxī' = to live. 'vinciō, vīnxī' (4th) = to bind / tie up!"
    },
    {
      verbs: ["dīcō", "dūcō", "doceō"],
      tip: "'dīcō, dīcere' = to say. 'dūcō, dūcere' = to lead. 'doceō, docēre' = to teach."
    },
    {
      verbs: ["volō", "nōlō", "mālō"],
      tip: "The irregular wishing trio: 'volō' = want, 'nōlō' (nōn + volō) = refuse / don't want, 'mālō' (magis + volō) = prefer."
    },
    {
      verbs: ["sciō", "nōscō", "cognōscō"],
      tip: "'sciō' = know a fact or skill. 'nōscō / cognōscō' = get to know / learn (their Perfect 'nōvī / cognōvī' translates as present 'I know'!)."
    },
    {
      verbs: ["quaerō", "queror"],
      tip: "'quaerō, quaerere' = to seek / ask. 'queror, querī, questus sum' (deponent) = to complain / lament!"
    },
    {
      verbs: ["faciō", "fīō"],
      tip: "'faciō' = to make / do. 'fīō, fierī' serves as the irregular Present-system Passive of 'faciō' ('to be made / to become / to happen')!"
    },
    {
      verbs: ["timeō", "vereor", "metuō"],
      tip: "All mean 'to fear': 'timeō' is everyday fear; 'vereor' (deponent) carries respect/reverence; 'metuō' is anxiety/dread."
    },
    {
      verbs: ["servō", "serviō"],
      tip: "'servō, servāre' (1st + Acc) = to save / guard. 'serviō, servīre' (4th + Dat) = to serve / be a slave to!"
    }
  ];

  function getIdioms(verb) {
    if (!verb) return [];
    const C = global.LatinConjugator;
    const key = C.stripMacrons(verb.p1).toLowerCase();
    for (const k of Object.keys(IDIOMS)) {
      if (C.stripMacrons(k).toLowerCase() === key) return IDIOMS[k];
    }
    return [];
  }

  function getConfusables(verb) {
    if (!verb) return [];
    const C = global.LatinConjugator;
    const key = C.stripMacrons(verb.p1).toLowerCase();
    const out = [];
    for (let i = 0; i < CONFUSABLE_GROUPS.length; i++) {
      const g = CONFUSABLE_GROUPS[i];
      const match = g.verbs.some((v) => C.stripMacrons(v).toLowerCase() === key);
      if (match) {
        out.push({
          others: g.verbs.filter((v) => C.stripMacrons(v).toLowerCase() !== key),
          tip: g.tip
        });
      }
    }
    return out;
  }

  function joinPatternParts(parts) {
    let out = "";
    for (let i = 0; i < parts.length; i++) {
      if (i > 0 && !parts[i].glue && !parts[i - 1].glue) out += " ";
      out += parts[i].t;
    }
    return out;
  }

  function buildWordOrderPatterns(verb, conjData, showMacrons) {
    const C = global.LatinConjugator;
    const mac = (s) => C.applyMacronMode(s, showMacrons);
    const pres = conjData.tenses.find((t) => t.id === "pres").rows;
    const subjPres = conjData.tenses.find((t) => t.id === "subjPres").rows;
    const perf = conjData.tenses.find((t) => t.id === "perf").rows;

    const s1Pres = pres[0].text;
    const s2Pres = pres[1].text;
    const s3Pres = pres[2].text;
    const s3Subj = subjPres[2].text;
    const s1Perf = perf[0].text.replace(/\s*\(-a,\s*-um\)/, "");

    const patterns = [
      {
        kind: "Classical Word Order (SOV)",
        rule: "Latin verbs normally sit at the VERY END of the sentence; personal endings show the subject",
        parts: [
          { t: mac("Hodiē") },
          { t: mac("in forō") },
          { t: s1Pres, r: "verb" },
          { t: ".", glue: true }
        ]
      },
      {
        kind: "Yes / No Question (-ne)",
        rule: "Attach enclitic '-ne' to the first word (often the verb!) to turn a statement into a question",
        parts: [
          { t: s2Pres.charAt(0).toUpperCase() + s2Pres.slice(1), r: "verb", glue: true },
          { t: "ne", r: "aux" },
          { t: mac("hodiē?") }
        ]
      },
      {
        kind: "Purpose Clause (ut + Subj.)",
        rule: "'ut' ('so that / in order to') triggers the Subjunctive (Coniūnctīvus)!",
        parts: [
          { t: mac("Venit") },
          { t: "ut", r: "aux" },
          { t: s3Subj, r: "verb" },
          { t: ".", glue: true }
        ]
      },
      {
        kind: "Completed Past (Perfectum)",
        rule: "Latin Perfectum covers both English 'did' and 'have done'",
        parts: [
          { t: mac("Herī") },
          { t: s1Perf, r: "inf" },
          { t: ".", glue: true }
        ]
      }
    ];

    return patterns.map((p) => ({ kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) }));
  }

  function analyzeLatinVerb(rawInput, verbLookup, showMacrons) {
    const C = global.LatinConjugator;
    const cleaned = (rawInput || "").trim().toLowerCase();
    if (!cleaned) return null;

    const plain = C.stripMacrons(cleaned);
    const known = verbLookup ? verbLookup.get(plain) : null;
    const verb = known || C.createCustomRegularVerb(cleaned);
    if (!verb) {
      return { error: 'Enter a Latin 1st-person form or infinitive (e.g. amō, amāre, moneō, dūcō, capiō, audiō, loquor, sum).' };
    }

    const conj = C.conjugate(verb, { showMacrons: showMacrons });
    const c = verb.conj;
    let futTip = "1st/2nd conj.: '-bō, -bis, -bit' (bo-bi-bu)";
    if (c === "3" || c === "3io" || c === "4") futTip = "3rd/4th conj.: '-am, -ēs, -et' (a-e)";
    else if (c === "irreg") futTip = "Irregular future: " + conj.tenses.find((t) => t.id === "fut1").rows[0].text;

    let subjTip = "1st: -ē- (amem) · 2nd: -eā- · 3rd: -ā- · 3io/4th: -iā-";
    if (c === "1") subjTip = "Present Subjunctive shifts ā → ē (" + conj.tenses.find((t) => t.id === "subjPres").rows[0].text + ")";
    else if (c === "2") subjTip = "Present Subjunctive adds -ā- (" + conj.tenses.find((t) => t.id === "subjPres").rows[0].text + ")";
    else if (c === "3") subjTip = "Present Subjunctive shifts to -ā- (" + conj.tenses.find((t) => t.id === "subjPres").rows[0].text + ")";
    else if (c === "3io" || c === "4") subjTip = "Present Subjunctive uses -iā- (" + conj.tenses.find((t) => t.id === "subjPres").rows[0].text + ")";
    else subjTip = "Present Subjunctive: " + conj.tenses.find((t) => t.id === "subjPres").rows[0].text;

    return {
      verb: verb,
      conj: conj,
      conjLabel: conj.conjLabel,
      partsLine: [conj.principalParts.p1, conj.principalParts.p2, conj.principalParts.p3, verb.deponent ? null : conj.principalParts.p4].filter(Boolean).join(", "),
      futTip: futTip,
      subjTip: subjTip,
      impSubj1: conj.tenses.find((t) => t.id === "subjImp").rows[0].text
    };
  }

  global.LatinLearnerExtras = {
    getIdioms: getIdioms,
    getConfusables: getConfusables,
    buildWordOrderPatterns: buildWordOrderPatterns,
    analyzeLatinVerb: analyzeLatinVerb
  };
})(typeof window !== "undefined" ? window : globalThis);
