/**
 * Learner-Friendly German Extras (Konjugier):
 *  1. Verben mit Präpositionen (+ Akk / + Dat) with natural German examples
 *  2. "Don't Mix Up With" Confusable German Verb Pairs
 *  3. Real-Life German Word Order Patterns (Satzbau: V2, V1 Question, Perfekt, weil-Nebensatz)
 *  4. Live Partizip II (ge- / -t / -en / -ieren) Step-by-Step Analyzer
 */
(function (global) {
  "use strict";

  // =========================================================================
  // 1. VERBEN MIT PRÄPOSITIONEN (Fixed Verb + Preposition + Case)
  // =========================================================================
  const PREPOSITIONS = {
    warten: [
      { prep: "auf", kase: "Akk", en: "to wait for", ex: "Ich warte auf den Zug nach Hamburg." }
    ],
    denken: [
      { prep: "an", kase: "Akk", en: "to think of / remember", ex: "Ich denke oft an unseren Urlaub." },
      { prep: "über", kase: "Akk", en: "to think about (opinion)", ex: "Was denkst du über diese Idee?" }
    ],
    nachdenken: [
      { prep: "über", kase: "Akk", en: "to reflect / think deeply about", ex: "Ich muss noch über das Angebot nachdenken." }
    ],
    sprechen: [
      { prep: "mit", kase: "Dat", en: "to speak with", ex: "Ich spreche morgen mit meinem Chef." },
      { prep: "über", kase: "Akk", en: "to speak about", ex: "Wir sprechen über das neue Projekt." }
    ],
    reden: [
      { prep: "mit", kase: "Dat", en: "to talk with", ex: "Sie redet gern mit ihren Nachbarn." },
      { prep: "über", kase: "Akk", en: "to talk about", ex: "Sie reden über den Film." }
    ],
    "sich freuen": [
      { prep: "auf", kase: "Akk", en: "to look forward to (future)", ex: "Ich freue mich sehr auf das Wochenende!" },
      { prep: "über", kase: "Akk", en: "to be happy about (present/past)", ex: "Ich freue mich über dein schönes Geschenk." }
    ],
    "sich ärgern": [
      { prep: "über", kase: "Akk", en: "to be annoyed about", ex: "Er ärgert sich über die Verspätung." }
    ],
    "sich interessieren": [
      { prep: "für", kase: "Akk", en: "to be interested in", ex: "Ich interessiere mich für Architektur." }
    ],
    "sich erinnern": [
      { prep: "an", kase: "Akk", en: "to remember", ex: "Erinnerst du dich an unseren ersten Tag?" }
    ],
    "sich kümmern": [
      { prep: "um", kase: "Akk", en: "to take care of", ex: "Sie kümmert sich liebevoll um ihre Pflanzen." }
    ],
    "sich konzentrieren": [
      { prep: "auf", kase: "Akk", en: "to concentrate on", ex: "Bitte konzentrier dich auf die Aufgabe." }
    ],
    "sich bedanken": [
      { prep: "bei", kase: "Dat", en: "to thank (someone)", ex: "Ich bedanke mich herzlich bei Ihnen." },
      { prep: "für", kase: "Akk", en: "to thank for (something)", ex: "Wir bedanken uns für die Einladung." }
    ],
    "sich beschweren": [
      { prep: "über", kase: "Akk", en: "to complain about", ex: "Der Gast beschwerte sich über den Lärm." },
      { prep: "bei", kase: "Dat", en: "to complain to (someone)", ex: "Sie beschwert sich beim Vermieter." }
    ],
    "sich bewerben": [
      { prep: "um", kase: "Akk", en: "to apply for (a job/spot)", ex: "Er bewirbt sich um eine Stelle in Köln." },
      { prep: "bei", kase: "Dat", en: "to apply at (a company)", ex: "Sie bewirbt sich bei einer großen Firma." }
    ],
    "sich gewöhnen": [
      { prep: "an", kase: "Akk", en: "to get used to", ex: "Ich habe mich schnell an das Wetter gewöhnt." }
    ],
    "sich verlieben": [
      { prep: "in", kase: "Akk", en: "to fall in love with", ex: "Er hat sich in eine Kollegin verliebt." }
    ],
    "sich unterhalten": [
      { prep: "mit", kase: "Dat", en: "to chat with", ex: "Ich unterhalte mich gern mit meiner Oma." },
      { prep: "über", kase: "Akk", en: "to chat about", ex: "Wir haben uns über Bücher unterhalten." }
    ],
    "sich wundern": [
      { prep: "über", kase: "Akk", en: "to be amazed / surprised at", ex: "Ich wundere mich über seine ruhige Reaktion." }
    ],
    "sich verabschieden": [
      { prep: "von", kase: "Dat", en: "to say goodbye to", ex: "Wir verabschieden uns von unseren Freunden." }
    ],
    anfangen: [
      { prep: "mit", kase: "Dat", en: "to start with", ex: "Wir fangen heute mit Kapitel drei an." }
    ],
    beginnen: [
      { prep: "mit", kase: "Dat", en: "to begin with", ex: "Der Kurs beginnt mit einer Vorstellungsrunde." }
    ],
    aufhören: [
      { prep: "mit", kase: "Dat", en: "to stop / quit doing", ex: "Er hat letztes Jahr mit dem Rauchen aufgehört." }
    ],
    fragen: [
      { prep: "nach", kase: "Dat", en: "to ask about / for directions", ex: "Die Touristin fragt nach dem Weg zum Bahnhof." }
    ],
    bitten: [
      { prep: "um", kase: "Akk", en: "to ask for (help/patience)", ex: "Darf ich dich um einen Gefallen bitten?" }
    ],
    antworten: [
      { prep: "auf", kase: "Akk", en: "to reply to (a message/question)", ex: "Sie antwortet sofort auf meine E-Mail." }
    ],
    danken: [
      { prep: "für", kase: "Akk", en: "to thank for", ex: "Ich danke dir für deine schnelle Hilfe." }
    ],
    gratulieren: [
      { prep: "zu", kase: "Dat", en: "to congratulate on", ex: "Wir gratulieren dir herzlich zum Geburtstag!" }
    ],
    helfen: [
      { prep: "bei", kase: "Dat", en: "to help with", ex: "Kannst du mir beim Umzug helfen?" }
    ],
    teilnehmen: [
      { prep: "an", kase: "Dat", en: "to take part in", ex: "Alle Studierenden nehmen an dem Seminar teil." }
    ],
    träumen: [
      { prep: "von", kase: "Dat", en: "to dream of", ex: "Sie träumt von einer eigenen Buchhandlung." }
    ],
    hoffen: [
      { prep: "auf", kase: "Akk", en: "to hope for", ex: "Wir hoffen auf sonniges Wetter am Sonntag." }
    ],
    glauben: [
      { prep: "an", kase: "Akk", en: "to believe in", ex: "Ich glaube fest an dich!" }
    ],
    zweifeln: [
      { prep: "an", kase: "Dat", en: "to doubt", ex: "Niemand zweifelt an seiner Ehrlichkeit." }
    ],
    lachen: [
      { prep: "über", kase: "Akk", en: "to laugh at / about", ex: "Wir haben viel über diesen Witz gelacht." }
    ],
    weinen: [
      { prep: "über", kase: "Akk", en: "to cry over", ex: "Sie weinte über das traurige Ende." }
    ],
    abhängen: [
      { prep: "von", kase: "Dat", en: "to depend on", ex: "Das hängt ganz vom Wetter ab." }
    ],
    bestehen: [
      { prep: "aus", kase: "Dat", en: "to consist of", ex: "Der Kuchen besteht aus Äpfeln, Mehl und Zimt." },
      { prep: "auf", kase: "Dat", en: "to insist on", ex: "Er besteht auf einer schriftlichen Bestätigung." }
    ],
    arbeiten: [
      { prep: "an", kase: "Dat", en: "to work on (a project)", ex: "Ich arbeite gerade an meiner Masterarbeit." },
      { prep: "bei", kase: "Dat", en: "to work at (a company)", ex: "Sie arbeitet bei einem Designstudio." }
    ],
    suchen: [
      { prep: "nach", kase: "Dat", en: "to search for", ex: "Ich suche nach meinen Wohnungsschlüsseln." }
    ],
    erzählen: [
      { prep: "von", kase: "Dat", en: "to tell about (briefly)", ex: "Erzähl mir von deiner Reise nach Wien!" },
      { prep: "über", kase: "Akk", en: "to tell about (in detail)", ex: "Opa erzählt gern über seine Kindheit." }
    ],
    diskutieren: [
      { prep: "über", kase: "Akk", en: "to discuss / debate about", ex: "Wir diskutieren über erneuerbare Energien." }
    ],
    reagieren: [
      { prep: "auf", kase: "Akk", en: "to react to", ex: "Wie hat sie auf die Nachricht reagiert?" }
    ],
    aufpassen: [
      { prep: "auf", kase: "Akk", en: "to watch over / look after", ex: "Oma passt heute auf die Kinder auf." }
    ],
    einladen: [
      { prep: "zu", kase: "Dat", en: "to invite to", ex: "Ich lade dich herzlich zu meiner Party ein!" }
    ],
    passen: [
      { prep: "zu", kase: "Dat", en: "to match / go well with", ex: "Diese Farbe passt wunderbar zu dir." }
    ],
    leiden: [
      { prep: "unter", kase: "Dat", en: "to suffer from (conditions/stress)", ex: "Viele Menschen leiden unter Schlafmangel." },
      { prep: "an", kase: "Dat", en: "to suffer from (an illness)", ex: "Er leidet an einer starken Allergie." }
    ],
    streiten: [
      { prep: "über", kase: "Akk", en: "to argue about", ex: "Die Geschwister streiten über das Spielzeug." },
      { prep: "mit", kase: "Dat", en: "to argue with", ex: "Ich möchte nicht mit dir streiten." }
    ],
    riechen: [
      { prep: "nach", kase: "Dat", en: "to smell like", ex: "Es riecht hier herrlich nach frischem Brot." }
    ],
    schmecken: [
      { prep: "nach", kase: "Dat", en: "to taste like", ex: "Der Tee schmeckt nach Ingwer und Zitrone." }
    ],
    warnen: [
      { prep: "vor", kase: "Dat", en: "to warn against", ex: "Der Wetterbericht warnt vor starkem Wind." }
    ],
    schützen: [
      { prep: "vor", kase: "Dat", en: "to protect from", ex: "Sonnencreme schützt die Haut vor UV-Strahlen." }
    ],
    handeln: [
      { prep: "von", kase: "Dat", en: "to be about (a book/film)", ex: "Der Roman handelt von einer langen Freundschaft." }
    ],
    gehören: [
      { prep: "zu", kase: "Dat", en: "to belong to (a group/category)", ex: "Diese Stadt gehört zu meinen Lieblingsorten." }
    ],
    entscheiden: [
      { prep: "über", kase: "Akk", en: "to decide on", ex: "Die Jury entscheidet morgen über den Preis." }
    ],
    rechnen: [
      { prep: "mit", kase: "Dat", en: "to expect / count on", ex: "Wir rechnen morgen mit leichtem Regen." }
    ],
    sparen: [
      { prep: "für", kase: "Akk", en: "to save up for", ex: "Wir sparen für eine Reise nach Japan." }
    ],
    investieren: [
      { prep: "in", kase: "Akk", en: "to invest in", ex: "Die Stadt investiert in neue Fahrradwege." }
    ]
  };

  // =========================================================================
  // 2. "DON'T MIX UP WITH" CONFUSABLE GERMAN VERB PAIRS
  // =========================================================================
  const CONFUSABLE_GROUPS = [
    {
      verbs: ["wissen", "kennen", "können"],
      tip: "'wissen' = know a fact or clause ('Ich weiß, wo er wohnt'). 'kennen' = be familiar with a person, place, or thing ('Ich kenne Berlin'). 'können' = know how to do a skill ('Ich kann schwimmen')."
    },
    {
      verbs: ["bekommen", "werden"],
      tip: "Classic false friend! 'bekommen' means 'to get / receive' ('Ich bekomme ein Paket'), NEVER 'to become' — 'to become' is always 'werden' ('Ich werde Arzt')."
    },
    {
      verbs: ["liegen", "legen"],
      tip: "'liegen' (strong: lag / gelegen) = to be lying somewhere (static, wo? Dativ: 'Das Buch liegt auf dem Tisch'). 'legen' (weak: legte / gelegt) = to lay something down (movement, wohin? Akkusativ: 'Ich lege das Buch auf den Tisch')."
    },
    {
      verbs: ["stehen", "stellen"],
      tip: "'stehen' (strong: stand / gestanden) = to be standing upright (wo? Dativ). 'stellen' (weak: stellte / gestellt) = to put something upright (wohin? Akkusativ: 'Ich stelle die Tasse auf den Tisch')."
    },
    {
      verbs: ["sitzen", "setzen", "sich setzen"],
      tip: "'sitzen' (strong: saß / gesessen) = to be sitting (state, wo? Dativ). 'sich setzen' (weak: setzte / gesetzt) = to sit down (action, wohin? Akkusativ: 'Ich setze mich auf den Stuhl')."
    },
    {
      verbs: ["lernen", "studieren"],
      tip: "'lernen' = to learn a skill, language, or study for a test ('Ich lerne Deutsch'). 'studieren' = to be enrolled at university studying a major ('Sie studiert Medizin')."
    },
    {
      verbs: ["sprechen", "reden", "sagen", "erzählen"],
      tip: "'sprechen' = speak a language or formally with someone. 'reden' = chat / talk casually. 'sagen' = say specific words/facts. 'erzählen' = tell a story or recount events."
    },
    {
      verbs: ["hören", "zuhören", "gehören"],
      tip: "'hören' (+ Akk) = hear / listen to music. 'zuhören' (+ Dat, separable) = listen attentively to someone ('Hör mir zu!'). 'gehören' (+ Dat, inseparable) = belong to ('Das gehört mir')."
    },
    {
      verbs: ["fahren", "gehen", "laufen"],
      tip: "'gehen' = go on foot (or go to a place generally). 'fahren' = go by any vehicle (car, train, bike, bus). 'laufen' = run, or in everyday German, walk."
    },
    {
      verbs: ["essen", "fressen"],
      tip: "Use 'essen' for people ('Ich esse einen Apfel') and 'fressen' for animals ('Der Hund frisst'). Using 'fressen' for a human sounds very rude/slangy!"
    },
    {
      verbs: ["bitten", "bieten"],
      tip: "'bitten' (bat / gebeten) = to ask politely / request ('um Hilfe bitten'). 'bieten' (bot / geboten) = to offer ('eine Chance bieten')."
    },
    {
      verbs: ["aufmachen", "anmachen", "zumachen", "ausmachen"],
      tip: "'aufmachen / zumachen' = open / close physical things (door, window, bottle). 'anmachen / ausmachen' = turn on / turn off lights, TV, or devices!"
    },
    {
      verbs: ["fragen", "bitten"],
      tip: "'fragen' = ask a question for information ('Ich frage ihn nach der Uhrzeit'). 'bitten' = ask for a favor or thing ('Ich bitte dich um Hilfe')."
    },
    {
      verbs: ["ändern", "wechseln", "tauschen"],
      tip: "'ändern' = modify/alter something ('seine Meinung ändern'). 'wechseln' = replace one item with another of the same type ('Geld / Reifen / Job wechseln'). 'tauschen' = swap two things between people."
    },
    {
      verbs: ["sich erinnern", "sich merken", "merken"],
      tip: "'merken' = to notice something. 'sich merken' (+ Dat) = to memorize/keep in mind ('Ich merke mir das'). 'sich erinnern an' = to recall something from the past."
    },
    {
      verbs: ["mieten", "vermieten"],
      tip: "'mieten' = to rent as a tenant ('Wir mieten eine Wohnung'). 'vermieten' = to rent out as a landlord ('Er vermietet sein Zimmer')."
    },
    {
      verbs: ["vermissen", "verpassen", "fehlen"],
      tip: "'vermissen' (+ Akk) = miss a person/place emotionally ('Ich vermisse dich'). 'fehlen' (+ Dat) = same feeling flipped ('Du fehlst mir'). 'verpassen' (+ Akk) = miss a bus, train, or deadline!"
    },
    {
      verbs: ["sehen", "schauen", "gucken", "fernsehen"],
      tip: "'sehen' = see (passive or movies). 'schauen' = look at (standard/Southern). 'gucken' = look/peek (colloquial Northern). 'fernsehen' = watch television."
    }
  ];

  function getPrepositions(verb) {
    if (!verb) return [];
    const key = verb.inf.toLowerCase();
    return PREPOSITIONS[key] || [];
  }

  function getConfusables(verb) {
    if (!verb) return [];
    const key = verb.inf.toLowerCase();
    const matches = [];
    for (let i = 0; i < CONFUSABLE_GROUPS.length; i++) {
      const g = CONFUSABLE_GROUPS[i];
      if (g.verbs.includes(key)) {
        matches.push({
          others: g.verbs.filter(function (v) { return v !== key; }),
          tip: g.tip
        });
      }
    }
    return matches;
  }

  // =========================================================================
  // 3. REAL-LIFE GERMAN WORD ORDER PATTERNS (SATZBAU)
  // =========================================================================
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
    const cleanInf = conjData.cleanInf;
    const sep = verb.sep || null;
    const refl = Boolean(verb.refl);
    const reflCase = verb.reflCase || "acc";
    const ichRefl = refl ? (reflCase === "dat" ? "mir" : "mich") : null;
    const duRefl = refl ? (reflCase === "dat" ? "dir" : "dich") : null;

    const praesRows = conjData.tenses.find(function (t) { return t.id === "praes"; }).rows;
    const praetRows = conjData.tenses.find(function (t) { return t.id === "praet"; }).rows;

    const firstToken = function (row) {
      return row.segments[0].role === "stem" && row.segments[1] && row.segments[1].role === "ending"
        ? row.segments[0].text + row.segments[1].text
        : row.segments[0].text;
    };

    const ichFinite = firstToken(praesRows[0]);
    const duFinite = firstToken(praesRows[1]);
    const erFinite = firstToken(praesRows[2]);
    const ichPraet = firstToken(praetRows[0]);
    const pp = conjData.principalParts.partizip2;
    const auxIch = conjData.activeAux === "sein" ? "bin" : "habe";
    const auxEr = conjData.activeAux === "sein" ? "ist" : "hat";

    // Impersonal verbs (regnen, schneien, passieren, geschehen, sich lohnen)
    if (verb.impersonal) {
      const joinedSub = sep ? sep + erFinite : erFinite;
      const patterns = [
        {
          kind: "Hauptsatz (V2)",
          rule: "Impersonal 'es' + conjugated verb at position 2",
          parts: [
            { t: "Es" },
            { t: erFinite, r: "verb" },
            refl ? { t: "sich", r: "refl" } : null,
            { t: "heute" },
            sep ? { t: sep, r: "sep" } : null,
            { t: ".", glue: true }
          ].filter(Boolean)
        },
        {
          kind: "Ja/Nein-Frage (V1)",
          rule: "Verb moves to position 1 before 'es'",
          parts: [
            { t: cap(erFinite), r: "verb" },
            { t: "es", r: "subj" },
            refl ? { t: "sich", r: "refl" } : null,
            { t: "heute" },
            sep ? { t: sep, r: "sep" } : null,
            { t: "?", glue: true }
          ].filter(Boolean)
        },
        {
          kind: "Perfekt (Spoken Past)",
          rule: "Auxiliary at pos 2 · Partizip II closes the sentence bracket",
          parts: [
            { t: "Es" },
            { t: auxEr, r: "aux" },
            refl ? { t: "sich", r: "refl" } : null,
            { t: "gestern" },
            { t: pp, r: "inf" },
            { t: ".", glue: true }
          ].filter(Boolean)
        },
        {
          kind: "Nebensatz (weil)",
          rule: "After 'weil', 'dass', 'wenn', the conjugated verb kicks to the very end",
          parts: [
            { t: "… weil es" },
            refl ? { t: "sich", r: "refl" } : null,
            { t: "heute" },
            { t: joinedSub, r: "verb" },
            { t: ".", glue: true }
          ].filter(Boolean)
        }
      ];
      return patterns.map(function (p) {
        return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
      });
    }

    // Modal verbs (können, müssen, dürfen, sollen, wollen, mögen)
    if (verb.type === "modal") {
      const isMoegen = cleanInf === "mögen";
      const patterns = [
        {
          kind: "Hauptsatz (Satzklammer)",
          rule: isMoegen
            ? "Modal at pos 2 (usually takes a direct noun object)"
            : "Modal at pos 2 · second verb (infinitive) goes to the very end",
          parts: isMoegen
            ? [{ t: "Ich" }, { t: ichFinite, r: "verb" }, { t: "dieses Lied" }, { t: ".", glue: true }]
            : [{ t: "Ich" }, { t: ichFinite, r: "verb" }, { t: "morgen früh" }, { t: "kommen", r: "inf" }, { t: ".", glue: true }]
        },
        {
          kind: "Ja/Nein-Frage (V1)",
          rule: "Modal moves to pos 1 · infinitive stays at the end",
          parts: isMoegen
            ? [{ t: cap(duFinite), r: "verb" }, { t: "du", r: "subj" }, { t: "Kaffee" }, { t: "?", glue: true }]
            : [{ t: cap(duFinite), r: "verb" }, { t: "du", r: "subj" }, { t: "morgen auch" }, { t: "kommen", r: "inf" }, { t: "?", glue: true }]
        },
        {
          kind: "Spoken Past (Präteritum)",
          rule: "Modals strongly prefer simple Präteritum in everyday speech!",
          parts: isMoegen
            ? [{ t: "Ich" }, { t: ichPraet, r: "verb" }, { t: "den Film sehr" }, { t: ".", glue: true }]
            : [{ t: "Ich" }, { t: ichPraet, r: "verb" }, { t: "gestern leider nicht" }, { t: "kommen", r: "inf" }, { t: ".", glue: true }]
        },
        {
          kind: "Nebensatz (weil)",
          rule: isMoegen
            ? "After 'weil', the conjugated verb kicks to the very end"
            : "After 'weil', infinitive comes first and conjugated modal goes LAST",
          parts: isMoegen
            ? [{ t: "… weil ich Musik" }, { t: ichFinite, r: "verb" }, { t: ".", glue: true }]
            : [{ t: "… weil ich morgen" }, { t: "kommen", r: "inf" }, { t: ichFinite, r: "verb" }, { t: ".", glue: true }]
        }
      ];
      return patterns.map(function (p) {
        return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
      });
    }

    // Standard, Separable, Inseparable, and Reflexive verbs
    const subVerb = sep ? sep + ichFinite : ichFinite;
    const preferPraetSpoken = cleanInf === "sein" || cleanInf === "haben";

    const stmtParts = [
      { t: "Ich" },
      { t: ichFinite, r: "verb" },
      ichRefl ? { t: ichRefl, r: "refl" } : null,
      { t: "heute" },
      sep ? { t: sep, r: "sep" } : null,
      { t: ".", glue: true }
    ].filter(Boolean);

    const quesParts = [
      { t: cap(duFinite), r: "verb" },
      { t: "du", r: "subj" },
      duRefl ? { t: duRefl, r: "refl" } : null,
      { t: "heute" },
      sep ? { t: sep, r: "sep" } : null,
      { t: "?", glue: true }
    ].filter(Boolean);

    const pastParts = preferPraetSpoken
      ? [
          { t: "Gestern" },
          { t: ichPraet, r: "verb" },
          { t: "ich", r: "subj" },
          { t: cleanInf === "sein" ? "in Berlin" : "viel Zeit" },
          { t: ".", glue: true }
        ]
      : [
          { t: "Ich" },
          { t: auxIch, r: "aux" },
          ichRefl ? { t: ichRefl, r: "refl" } : null,
          { t: "gestern" },
          { t: pp, r: "inf" },
          { t: ".", glue: true }
        ].filter(Boolean);

    const subParts = [
      { t: "… weil ich" },
      ichRefl ? { t: ichRefl, r: "refl" } : null,
      { t: "heute" },
      { t: subVerb, r: "verb" },
      { t: ".", glue: true }
    ].filter(Boolean);

    const patterns = [
      {
        kind: "Hauptsatz (V2)",
        rule: sep
          ? "Finite verb at pos 2 · separable prefix '" + sep + "' splits to the very end"
          : "Conjugated verb always stands in position 2 (even after time words!)",
        parts: stmtParts
      },
      {
        kind: "Ja/Nein-Frage (V1)",
        rule: sep
          ? "Verb moves to pos 1 · prefix '" + sep + "' stays at the end"
          : "Yes/No question puts the conjugated verb in position 1",
        parts: quesParts
      },
      {
        kind: preferPraetSpoken ? "Spoken Past (Präteritum)" : "Perfekt (Spoken Past)",
        rule: preferPraetSpoken
          ? "Everyday German uses Präteritum for sein/haben · time word first triggers inversion"
          : "Sentence bracket (Satzklammer): '" + auxIch + "' at pos 2, Partizip II at the end",
        parts: pastParts
      },
      {
        kind: "Nebensatz (weil)",
        rule: sep
          ? "After 'weil', verb kicks to the end AND prefix '" + sep + "' glues back on!"
          : "After 'weil', 'dass', 'ob', 'wenn', the conjugated verb kicks to the very end",
        parts: subParts
      }
    ];

    return patterns.map(function (p) {
      return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
    });
  }

  // =========================================================================
  // 4. LIVE PARTIZIP II (ge- / -t / -en / -ieren) ANALYZER
  // =========================================================================
  function analyzePartizip(rawInput, verbLookup) {
    const C = global.GermanConjugator;
    const cleaned = (rawInput || "").trim().toLowerCase();
    if (!cleaned) return null;

    const known = verbLookup ? verbLookup.get(cleaned) : null;
    const verb = known || C.createCustomRegularVerb(cleaned);
    if (!verb) {
      return { error: 'Enter a German infinitive ending in "-en", "-eln", or "-ern" (e.g. machen, arbeiten, studieren, aufmachen, sprechen).' };
    }

    const conj = C.conjugate(verb);
    const baseInf = conj.baseInf;
    const sep = verb.sep || null;
    const isIeren = C.isIerenVerb(baseInf);
    const isInsepBase = Boolean(verb.insep) || C.hasAutoInseparablePrefix(baseInf);

    let prefixRule;
    let prefixTag;
    if (sep && (isIeren || isInsepBase)) {
      prefixTag = "no-ge";
      prefixRule = "Separable '" + sep + "-' + " + (isIeren ? "'-ieren'" : "inseparable base") + " → NO 'ge-'!";
    } else if (sep) {
      prefixTag = "insert-ge";
      prefixRule = "Separable '" + sep + "-' → insert '-ge-' between prefix & stem";
    } else if (isIeren) {
      prefixTag = "no-ge";
      prefixRule = "Ends in '-ieren' → NEVER takes 'ge-'!";
    } else if (isInsepBase) {
      prefixTag = "no-ge";
      prefixRule = "Inseparable prefix (be-/emp-/ent-/er-/ge-/miss-/ver-/zer-) → NO 'ge-'!";
    } else {
      prefixTag = "front-ge";
      prefixRule = "No special prefix → add 'ge-' at the front";
    }

    let endingRule;
    if (verb.type === "strong") {
      endingRule = "Strong verb → ends in '-en' (often with vowel change)";
    } else if (verb.type === "mixed") {
      endingRule = "Mixed verb → vowel change + weak '-t' ending";
    } else if (verb.type === "irregular" || verb.type === "modal") {
      endingRule = "Irregular / Modal verb → memorize form";
    } else {
      endingRule = conj.needsE
        ? "Weak verb (stem ends in -t/-d/-n/-m) → add '-et'"
        : "Weak (regular) verb → add '-t'";
    }

    const perfRowIch = conj.tenses.find(function (t) { return t.id === "perf"; }).rows[0];

    return {
      verb: verb,
      conj: conj,
      cleanInf: conj.cleanInf,
      baseInf: baseInf,
      stem: conj.stem,
      sep: sep,
      isIeren: isIeren,
      isInsepBase: isInsepBase,
      prefixTag: prefixTag,
      prefixRule: prefixRule,
      endingRule: endingRule,
      pp: conj.principalParts.partizip2,
      activeAux: conj.activeAux,
      perfIch: "ich " + perfRowIch.text
    };
  }

  global.GermanLearnerExtras = {
    getPrepositions: getPrepositions,
    getConfusables: getConfusables,
    buildWordOrderPatterns: buildWordOrderPatterns,
    analyzePartizip: analyzePartizip
  };
})(typeof window !== "undefined" ? window : globalThis);
