/**
 * Learner-Friendly French Extras (Conjugue):
 *  1. Fixed Verb + Preposition Collocations (à / de / sur / avec)
 *  2. "Don't Mix Up With" Confusable French Verb Pairs
 *  3. Real-Life French Sentence Patterns (Statement, ne…pas, Est-ce que, Passé composé / Futur proche)
 *  4. Live Verb Group & avoir/être Analyzer
 */
(function (global) {
  "use strict";

  const PREPOSITIONS = {
    penser: [
      { prep: "à", en: "to think of / have in mind", ex: "Je pense souvent à notre voyage à Lyon." },
      { prep: "de", en: "to have an opinion about", ex: "Qu'est-ce que tu penses de ce film ?" }
    ],
    parler: [
      { prep: "à / avec", en: "to speak to / with", ex: "Je parle avec mon collègue." },
      { prep: "de", en: "to talk about", ex: "Nous parlons de nos vacances d'été." }
    ],
    jouer: [
      { prep: "à", en: "to play (a sport or game)", ex: "Il joue au tennis et aux échecs." },
      { prep: "de", en: "to play (a musical instrument)", ex: "Elle joue du piano et de la guitare." }
    ],
    "s'intéresser": [
      { prep: "à", en: "to be interested in", ex: "Je m'intéresse beaucoup à la photographie." }
    ],
    "se souvenir": [
      { prep: "de", en: "to remember", ex: "Tu te souviens de ce petit café à Paris ?" }
    ],
    "s'occuper": [
      { prep: "de", en: "to take care of / handle", ex: "Elle s'occupe de ses plantes tous les matins." }
    ],
    réussir: [
      { prep: "à", en: "to manage / succeed in doing", ex: "J'ai enfin réussi à réparer mon vélo !" }
    ],
    commencer: [
      { prep: "à", en: "to start doing", ex: "Il commence à pleuvoir doucement." }
    ],
    essayer: [
      { prep: "de", en: "to try to do", ex: "J'essaie de lire un chapitre par soir." }
    ],
    décider: [
      { prep: "de", en: "to decide to do", ex: "Nous avons décidé de partir plus tôt." }
    ],
    arrêter: [
      { prep: "de", en: "to stop doing", ex: "Il a arrêté de fumer l'année dernière." }
    ],
    continuer: [
      { prep: "à / de", en: "to keep doing", ex: "Continue à pratiquer un peu chaque jour !" }
    ],
    rêver: [
      { prep: "de", en: "to dream of", ex: "Elle rêve d'ouvrir sa propre librairie." }
    ],
    dépendre: [
      { prep: "de", en: "to depend on", ex: "Cela dépend de la météo demain." }
    ],
    profiter: [
      { prep: "de", en: "to enjoy / make the most of", ex: "Nous profitons du soleil en terrasse." }
    ],
    participer: [
      { prep: "à", en: "to take part in", ex: "Tous les étudiants participent au projet." }
    ],
    répondre: [
      { prep: "à", en: "to reply to", ex: "Je réponds tout de suite à ton message." }
    ],
    obéir: [
      { prep: "à", en: "to obey", ex: "Le chien obéit toujours à son maître." }
    ],
    changer: [
      { prep: "de", en: "to switch / change (train, clothes, mind)", ex: "Il faut changer de ligne à Châtelet." }
    ],
    demander: [
      { prep: "à", en: "to ask (someone to do)", ex: "Je demande à mon ami de m'aider." }
    ],
    apprendre: [
      { prep: "à", en: "to learn to do", ex: "J'apprends à cuisiner des plats français." }
    ],
    aider: [
      { prep: "à", en: "to help to do", ex: "Tu peux m'aider à porter ces sacs ?" }
    ],
    oublier: [
      { prep: "de", en: "to forget to do", ex: "N'oublie pas de fermer la fenêtre !" }
    ],
    "s'attendre": [
      { prep: "à", en: "to expect", ex: "Je ne m'attendais pas à cette surprise !" }
    ],
    "se plaindre": [
      { prep: "de", en: "to complain about", ex: "Il ne se plaint jamais du froid." }
    ],
    "se marier": [
      { prep: "avec", en: "to marry (someone)", ex: "Elle s'est mariée avec son meilleur ami." }
    ],
    "se rendre compte": [
      { prep: "de", en: "to realize", ex: "Je me suis rendu compte de l'heure !" }
    ],
    plaire: [
      { prep: "à", en: "to please / appeal to", ex: "Cette chanson plaît beaucoup à mes amis." }
    ],
    remercier: [
      { prep: "de / pour", en: "to thank for", ex: "Je te remercie chaleureusement de ton aide." }
    ],
    "s'inquiéter": [
      { prep: "de / pour", en: "to worry about", ex: "Ne t'inquiète pas pour demain." }
    ]
  };

  const CONFUSABLE_GROUPS = [
    {
      verbs: ["savoir", "connaître"],
      tip: "'savoir' = know a fact, clause, or how to do a skill ('Je sais nager', 'Je sais où il habite'). 'connaître' = be familiar with a person, place, or book ('Je connais Paris')."
    },
    {
      verbs: ["entendre", "écouter"],
      tip: "'entendre' = hear (passive sound hitting your ears). 'écouter' = listen actively ('J'écoute un podcast') — note: NO 'à' after écouter!"
    },
    {
      verbs: ["voir", "regarder"],
      tip: "'voir' = see (passive or movies/people). 'regarder' = look at / watch actively ('Je regarde un film')."
    },
    {
      verbs: ["amener", "apporter", "emmener", "porter"],
      tip: "'amener / emmener' are for PEOPLE/animals (who walk). 'apporter / porter' are for OBJECTS (you carry). 'a-' = bring here; 'em-' = take away."
    },
    {
      verbs: ["partir", "quitter", "laisser", "sortir"],
      tip: "'partir' = leave (no direct object: 'Je pars demain'). 'quitter' = MUST have a direct object ('Je quitte Paris'). 'laisser' = leave something behind. 'sortir' = go out of a room/socially."
    },
    {
      verbs: ["revenir", "retourner", "rentrer"],
      tip: "'revenir' = come back here (toward speaker). 'retourner' = go back there (away from speaker). 'rentrer' = go/come back HOME."
    },
    {
      verbs: ["manquer", "rater"],
      tip: "'manquer' = miss someone emotionally ('Tu me manques' — flipped!) or lack. 'rater' = miss a bus, train, or fail a test ('J'ai raté le train')."
    },
    {
      verbs: ["attendre", "s'attendre"],
      tip: "'attendre' (+ direct object, NO 'pour'!) = wait for ('J'attends le bus'). 's'attendre à' = expect ('Je m'attends à une bonne nouvelle')."
    },
    {
      verbs: ["passer", "se passer"],
      tip: "'passer' = pass by (être) or spend time / take an exam (avoir). 'se passer' = happen / take place ('Qu'est-ce qui se passe ?')."
    },
    {
      verbs: ["habiter", "vivre"],
      tip: "'habiter' = reside at an address/city ('J'habite à Bordeaux'). 'vivre' = be alive, experience life, or live in a country/era ('Il vit en France')."
    },
    {
      verbs: ["être", "suivre"],
      tip: "Watch 'je suis': it means BOTH 'I am' (from être) AND 'I follow / I'm taking a class' (from suivre: 'Je suis un cours de français')!"
    }
  ];

  function getPrepositions(verb) {
    if (!verb) return [];
    return PREPOSITIONS[verb.inf.toLowerCase()] || [];
  }

  function getConfusables(verb) {
    if (!verb) return [];
    const key = verb.inf.toLowerCase();
    const out = [];
    for (let i = 0; i < CONFUSABLE_GROUPS.length; i++) {
      const g = CONFUSABLE_GROUPS[i];
      if (g.verbs.includes(key)) {
        out.push({
          others: g.verbs.filter(function (v) { return v !== key; }),
          tip: g.tip
        });
      }
    }
    return out;
  }

  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function joinPatternParts(parts) {
    let out = "";
    for (let i = 0; i < parts.length; i++) {
      if (i > 0 && !parts[i].glue) out += " ";
      out += parts[i].t;
    }
    return out;
  }

  function buildWordOrderPatterns(verb, conjData) {
    const C = global.FrenchConjugator;
    const presRows = conjData.tenses.find((t) => t.id === "pres").rows;
    const pcRows = conjData.tenses.find((t) => t.id === "pc").rows;
    const fpRows = conjData.tenses.find((t) => t.id === "fp").rows;
    const subjRows = conjData.tenses.find((t) => t.id === "subj").rows;

    if (verb.impersonal) {
      const ilPres = presRows[2].text;
      const ilPc = pcRows[2].text;
      const ilFp = fpRows[2].text;
      const ilSubj = subjRows[2].text;
      const negNe = C.startsWithVowelSound(ilPres, verb.hAspire) ? "n'" : "ne";
      const patterns = [
        {
          kind: "Statement (Présent)",
          rule: "Impersonal 'il' + conjugated verb",
          parts: [{ t: "Il" }, { t: ilPres, r: "verb" }, { t: "souvent ici" }, { t: ".", glue: true }]
        },
        {
          kind: "Negation (ne … pas)",
          rule: "'ne / n'' + verb + 'pas' wraps around the conjugated verb",
          parts: [
            { t: "Il" },
            { t: negNe, r: "aux", glue: negNe === "n'" },
            { t: ilPres, r: "verb" },
            { t: "pas", r: "aux" },
            { t: "aujourd'hui" },
            { t: ".", glue: true }
          ]
        },
        {
          kind: "Passé composé",
          rule: "Spoken past with auxiliary + participe passé",
          parts: [{ t: "Il" }, { t: ilPc, r: "verb" }, { t: "hier" }, { t: ".", glue: true }]
        },
        {
          kind: "Futur proche",
          rule: "Everyday spoken future: il va + infinitif",
          parts: [{ t: "Il" }, { t: ilFp, r: "inf" }, { t: "bientôt" }, { t: ".", glue: true }]
        }
      ];
      return patterns.map((p) => ({ kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) }));
    }

    const jePres = presRows[0];
    const tuPres = presRows[1];
    const jePc = pcRows[0];
    const jeFp = fpRows[0];
    const jeSubj = subjRows[0];
    const negNe = C.startsWithVowelSound(jePres.text, verb.refl ? false : verb.hAspire) ? "n'" : "ne";
    const tuText = tuPres.text;

    const patterns = [
      {
        kind: "Negation (ne … pas)",
        rule: "'ne' and 'pas' hug the conjugated verb (and any reflexive pronoun)",
        parts: [
          { t: "Je" },
          { t: negNe, r: "aux", glue: negNe === "n'" },
          { t: jePres.text, r: "verb" },
          { t: "pas", r: "aux" },
          { t: "aujourd'hui" },
          { t: ".", glue: true }
        ]
      },
      {
        kind: "Question (Est-ce que)",
        rule: "Put 'Est-ce que' at the front — keep normal statement word order!",
        parts: [
          { t: "Est-ce que", r: "aux" },
          { t: "tu", r: "subj" },
          { t: tuText, r: "verb" },
          { t: "maintenant ?" }
        ]
      },
      {
        kind: "Futur proche (Spoken)",
        rule: "Everyday French future: aller + infinitif",
        parts: [
          { t: "Je" },
          { t: jeFp.text, r: "inf" },
          { t: "demain" },
          { t: ".", glue: true }
        ]
      },
      {
        kind: "Subjonctif (Il faut que)",
        rule: "'Il faut que' triggers the Subjonctif mood!",
        parts: [
          { t: "Il faut", r: "aux" },
          { t: jeSubj.pronounDisplay, r: "subj", glue: jeSubj.pronounDisplay.endsWith("'") },
          { t: jeSubj.text, r: "verb" },
          { t: ".", glue: true }
        ]
      }
    ];

    return patterns.map((p) => ({ kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) }));
  }

  function analyzeFrenchVerb(rawInput, verbLookup) {
    const C = global.FrenchConjugator;
    const cleaned = (rawInput || "").trim().toLowerCase();
    if (!cleaned) return null;

    const known = verbLookup ? verbLookup.get(cleaned) : null;
    const verb = known || C.createCustomRegularVerb(cleaned);
    if (!verb) {
      return { error: 'Enter a French infinitive ending in "-er", "-ir", or "-re" (e.g. parler, manger, finir, aller, se lever).' };
    }

    const conj = C.conjugate(verb);
    const groupNames = { 1: "1st group (-er)", 2: "2nd group (-ir / -iss-)", 3: "3rd group (irregular / -re / -oir)" };
    let orthDesc = "Standard endings";
    if (verb.orth === "ger") orthDesc = "-ger rule: insert 'e' before a/o (mangeons, mangeais)";
    else if (verb.orth === "cer") orthDesc = "-cer rule: c → ç before a/o (commençons, commençais)";
    else if (verb.orth === "e-grave" || verb.orth === "eacute-grave") orthDesc = "Boot accent change: e/é → è in je/tu/il/ils";
    else if (verb.orth === "double-l" || verb.orth === "double-t") orthDesc = "Boot double consonant (appelle / jette)";
    else if (verb.orth === "yer") orthDesc = "-yer rule: y → i before silent -e";
    else if (verb.type === "irregular") orthDesc = "Irregular stems — check Présent, Futur & Subjonctif";

    const pcRow = conj.tenses.find((t) => t.id === "pc").rows[0];
    const pcJe = (pcRow.pronounDisplay.endsWith("'") ? pcRow.pronounDisplay : pcRow.pronounDisplay + " ") + pcRow.text;

    return {
      verb: verb,
      conj: conj,
      groupLabel: groupNames[conj.group] || "3rd group",
      orthDesc: orthDesc,
      aux: conj.activeAux,
      usesEtre: conj.usesEtre,
      pp: conj.principalParts.participePasse,
      pcJe: pcJe,
      futStem: conj.principalParts.futurStem
    };
  }

  global.FrenchLearnerExtras = {
    getPrepositions: getPrepositions,
    getConfusables: getConfusables,
    buildWordOrderPatterns: buildWordOrderPatterns,
    analyzeFrenchVerb: analyzeFrenchVerb
  };
})(typeof window !== "undefined" ? window : globalThis);
