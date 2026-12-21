/**
 * Learner-Friendly Spanish Extras (Conjuga):
 *  1. Fixed Verb + Preposition Collocations (a / de / en / con / por)
 *  2. "Don't Mix Up With" Confusable Spanish Verb Pairs
 *  3. Real-Life Spanish Sentence Patterns (Statement, Question ¿…?, Futuro próximo, Subjuntivo)
 *  4. Live Spanish Verb Class, Boot & Spelling-Change Analyzer
 */
(function (global) {
  "use strict";

  const PREPOSITIONS = {
    pensar: [
      { prep: "en", en: "to think about / of", ex: "Pienso mucho en nuestro viaje a Sevilla." },
      { prep: "de", en: "to have an opinion about", ex: "¿Qué piensas de esta idea?" }
    ],
    soñar: [
      { prep: "con", en: "to dream about / of", ex: "Sueño con vivir cerca del mar." }
    ],
    depender: [
      { prep: "de", en: "to depend on", ex: "Todo depende del tiempo mañana." }
    ],
    empezar: [
      { prep: "a", en: "to start doing", ex: "Empiezo a entender mucho mejor el español." }
    ],
    comenzar: [
      { prep: "a", en: "to begin doing", ex: "Comenzó a llover por la tarde." }
    ],
    aprender: [
      { prep: "a", en: "to learn to do", ex: "Estoy aprendiendo a tocar la guitarra." }
    ],
    ayudar: [
      { prep: "a", en: "to help to do", ex: "¿Me ayudas a preparar la cena?" }
    ],
    enseñar: [
      { prep: "a", en: "to teach to do", ex: "Mi abuela me enseñó a cocinar." }
    ],
    volver: [
      { prep: "a", en: "to do something again!", ex: "Mañana vuelvo a leer este capítulo." }
    ],
    acabar: [
      { prep: "de", en: "to have just done!", ex: "Acabo de llegar a la estación." }
    ],
    dejar: [
      { prep: "de", en: "to stop / quit doing", ex: "Por fin ha dejado de llover." }
    ],
    tratar: [
      { prep: "de", en: "to try to do / to be about", ex: "Trato de practicar diez minutos al día." }
    ],
    terminar: [
      { prep: "de", en: "to finish doing", ex: "Ya terminé de estudiar para el examen." }
    ],
    acordarse: [
      { prep: "de", en: "to remember", ex: "¿Te acuerdas de aquel restaurante en Madrid?" }
    ],
    olvidarse: [
      { prep: "de", en: "to forget", ex: "Nunca me olvido de mis llaves." }
    ],
    enamorarse: [
      { prep: "de", en: "to fall in love with", ex: "Se enamoró de la ciudad al instante." }
    ],
    quejarse: [
      { prep: "de", en: "to complain about", ex: "Nunca se queja del calor." }
    ],
    casarse: [
      { prep: "con", en: "to marry (someone)", ex: "Se casó con su mejor amiga en junio." }
    ],
    contar: [
      { prep: "con", en: "to count / rely on", ex: "Siempre puedes contar conmigo." }
    ],
    preocuparse: [
      { prep: "por", en: "to worry about", ex: "No te preocupes por los detalles." }
    ],
    interesarse: [
      { prep: "por / en", en: "to be interested in", ex: "Se interesa mucho por la historia." }
    ],
    insistir: [
      { prep: "en", en: "to insist on", ex: "Insiste en pagar la cuenta." }
    ],
    asistir: [
      { prep: "a", en: "to attend (a class/event)", ex: "Asisto a clases de español los martes." }
    ],
    acostumbrarse: [
      { prep: "a", en: "to get used to", ex: "Me he acostumbrado al horario español." }
    ],
    quedar: [
      { prep: "con", en: "to meet up with (Spain)", ex: "He quedado con unos amigos a las ocho." }
    ],
    hablar: [
      { prep: "con", en: "to speak with", ex: "Hablo con mi familia todos los domingos." },
      { prep: "de / sobre", en: "to talk about", ex: "Hablamos sobre el libro nuevo." }
    ],
    jugar: [
      { prep: "a", en: "to play (a sport / game)", ex: "Jugamos al fútbol en el parque." }
    ],
    tener: [
      { prep: "que", en: "to have to (obligation)", ex: "Tengo que levantarme temprano mañana." }
    ]
  };

  const CONFUSABLE_GROUPS = [
    {
      verbs: ["ser", "estar"],
      tip: "'ser' = permanent identity, traits, profession, time, origin (DOCTOR). 'estar' = location, emotions, temporary conditions, and -ando/-iendo actions (PLACE). Compare: 'Es listo' (He's smart) vs 'Está listo' (He's ready)!"
    },
    {
      verbs: ["saber", "conocer"],
      tip: "'saber' = know a fact, info, or how to do a skill ('Sé nadar'). 'conocer' = be familiar with a person, place, or work ('Conozco Barcelona')."
    },
    {
      verbs: ["pedir", "preguntar"],
      tip: "'pedir' = ask FOR something / order food ('Pido un café'). 'preguntar' = ask a QUESTION ('Pregunto la hora')."
    },
    {
      verbs: ["llevar", "traer"],
      tip: "'llevar' = take something THERE (away from speaker). 'traer' = bring something HERE (toward speaker)."
    },
    {
      verbs: ["ir", "irse"],
      tip: "'ir' = go to a destination ('Voy al cine'). 'irse' = leave / head off from where you are ('¡Me voy ya!')."
    },
    {
      verbs: ["volver", "devolver"],
      tip: "'volver' = come/go back yourself ('Vuelvo mañana'). 'devolver' = give back an object ('Devuelvo el libro')."
    },
    {
      verbs: ["recordar", "acordarse"],
      tip: "Same meaning ('to remember'), different grammar! 'recordar' takes NO 'de' ('Recuerdo tu nombre'), while 'acordarse' is reflexive + 'de' ('Me acuerdo de tu nombre')."
    },
    {
      verbs: ["oír", "escuchar"],
      tip: "'oír' = hear (passive sound). 'escuchar' = listen actively ('Escucho música española')."
    },
    {
      verbs: ["ver", "mirar"],
      tip: "'ver' = see / watch movies & TV ('Veo una película'). 'mirar' = look at closely ('Mira esta foto')."
    },
    {
      verbs: ["tocar", "jugar"],
      tip: "'jugar' = play a sport or game ('Juego al tenis'). 'tocar' = play a musical instrument ('Toco el piano') or touch."
    },
    {
      verbs: ["quedar", "quedarse"],
      tip: "'quedar' = be left over, fit, or meet up ('Quedamos a las siete'). 'quedarse' = stay in a place ('Me quedo en casa')."
    },
    {
      verbs: ["asistir", "ayudar"],
      tip: "Classic false friend! 'asistir a' means 'to attend' ('Asisto al concierto'), while 'to help / assist' is 'ayudar'."
    },
    {
      verbs: ["probar", "intentar"],
      tip: "'probar' = taste food, test out, or try on clothes ('Prueba esta tortilla'). 'intentar' = attempt to do an action ('Intento hablar español')."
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
        out.push({ others: g.verbs.filter((v) => v !== key), tip: g.tip });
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

  function buildWordOrderPatterns(verb, conjData) {
    const presRows = conjData.tenses.find((t) => t.id === "pres").rows;
    const fpRows = conjData.tenses.find((t) => t.id === "fp").rows;
    const subjRows = conjData.tenses.find((t) => t.id === "subj").rows;

    if (verb.impersonal) {
      const elPres = presRows[2].text;
      const elFp = fpRows[2].text;
      const elSubj = subjRows[2].text;
      const patterns = [
        {
          kind: "Statement (No 'it'!)",
          rule: "Spanish drops dummy 'it' — just conjugate for 3rd person singular",
          parts: [{ t: "Hoy" }, { t: elPres, r: "verb" }, { t: "mucho" }, { t: ".", glue: true }]
        },
        {
          kind: "Question (¿…?)",
          rule: "Inverted '¿' opens questions — voice intonation rises at the end",
          parts: [{ t: "¿", glue: true }, { t: elPres, r: "verb" }, { t: "ahora mismo?" }]
        },
        {
          kind: "Futuro próximo",
          rule: "Everyday spoken future: va a + infinitivo",
          parts: [{ t: "Mañana" }, { t: elFp, r: "inf" }, { t: ".", glue: true }]
        },
        {
          kind: "Subjuntivo (Ojalá)",
          rule: "'Ojalá' ('Hopefully') ALWAYS triggers the Subjuntivo!",
          parts: [{ t: "Ojalá no", r: "aux" }, { t: elSubj, r: "verb" }, { t: "mañana" }, { t: ".", glue: true }]
        }
      ];
      return patterns.map((p) => ({ kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) }));
    }

    const yoPres = presRows[0].text;
    const tuPres = presRows[1].text;
    const yoFp = fpRows[0].text;
    const tuSubj = subjRows[1].text;

    const patterns = [
      {
        kind: "Statement (Drop 'yo'!)",
        rule: "Endings show the subject, so Spanish usually drops 'yo / tú'",
        parts: [{ t: "Hoy" }, { t: yoPres, r: "verb" }, { t: "un rato" }, { t: ".", glue: true }]
      },
      {
        kind: "Negation (no + verb)",
        rule: "Put 'no' directly before the verb (and before any reflexive pronoun!)",
        parts: [{ t: "Hoy" }, { t: "no", r: "aux" }, { t: yoPres, r: "verb" }, { t: ".", glue: true }]
      },
      {
        kind: "Question (¿…?)",
        rule: "Same words as a statement — just wrap in ¿ … ? and raise your tone",
        parts: [{ t: "¿", glue: true }, { t: tuPres, r: "verb" }, { t: "hoy?" }]
      },
      {
        kind: "Subjuntivo (Quiero que…)",
        rule: "Wishes with a subject change ('I want YOU to…') trigger Subjuntivo!",
        parts: [{ t: "Quiero que", r: "aux" }, { t: tuSubj, r: "verb" }, { t: "mañana" }, { t: ".", glue: true }]
      }
    ];
    return patterns.map((p) => ({ kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) }));
  }

  function analyzeSpanishVerb(rawInput, verbLookup) {
    const C = global.SpanishConjugator;
    const cleaned = (rawInput || "").trim().toLowerCase();
    if (!cleaned) return null;

    const known = verbLookup ? verbLookup.get(cleaned) : null;
    const verb = known || C.createCustomRegularVerb(cleaned);
    if (!verb) {
      return { error: 'Enter a Spanish infinitive ending in "-ar", "-er", or "-ir" (e.g. hablar, comer, buscar, pensar, tener).' };
    }

    const conj = C.conjugate(verb);
    const base = conj.baseInf;
    const notes = [];
    if (verb.stemChange) notes.push("Boot stem change (" + verb.stemChange + ")");
    if (base.endsWith("car")) notes.push("-car rule: c → qu before 'e'");
    if (base.endsWith("gar")) notes.push("-gar rule: g → gu before 'e'");
    if (base.endsWith("zar")) notes.push("-zar rule: z → c before 'e'");
    if (verb.yo) notes.push("Special yo: " + verb.yo);
    if (verb.pretStem) notes.push("Strong preterite stem: " + verb.pretStem + "-");
    if (verb.refl) notes.push("Reflexive (me / te / se / nos / os / se)");
    if (!notes.length) notes.push("Standard regular -" + conj.ending + " endings");

    const presYo = conj.tenses.find((t) => t.id === "pres").rows[0].text;
    const pretYo = conj.tenses.find((t) => t.id === "pret").rows[0].text;
    const subjYo = conj.tenses.find((t) => t.id === "subj").rows[0].text;

    return {
      verb: verb,
      conj: conj,
      ending: "-" + conj.ending,
      ruleSummary: notes.join(" · "),
      presYo: presYo,
      pretYo: pretYo,
      subjYo: "que " + subjYo,
      pp: conj.principalParts.participio
    };
  }

  global.SpanishLearnerExtras = {
    getPrepositions: getPrepositions,
    getConfusables: getConfusables,
    buildWordOrderPatterns: buildWordOrderPatterns,
    analyzeSpanishVerb: analyzeSpanishVerb
  };
})(typeof window !== "undefined" ? window : globalThis);
