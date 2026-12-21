/**
 * Learner-Friendly Dutch Extras:
 *  1. Real-life Word Order Sentence Patterns (Statement V2, Question V1, Casual Future, omdat-clause)
 *  2. Fixed Verb + Preposition Collocations
 *  3. "Often Confused With" Verb Pairs
 *  4. Live 't Ex-Fokschaap Step-by-Step Rule Analyzer
 */
(function (global) {
  "use strict";

  // =========================================================================
  // 1. COMMON VERB + PREPOSITION COMBOS (VASTE VOORZETSELS)
  // =========================================================================
  const PREPOSITIONS = {
    houden: [
      { prep: "van", en: "to love / be fond of", ex: "Ik houd van Nederlandse kaas." },
      { prep: "rekening met", en: "to take into account", ex: "We houden rekening met het weer." }
    ],
    wachten: [
      { prep: "op", en: "to wait for", ex: "Ik wacht op de trein naar Utrecht." }
    ],
    denken: [
      { prep: "aan", en: "to think of / have in mind", ex: "Ik denk vaak aan die mooie reis." },
      { prep: "over", en: "to think about (opinion)", ex: "Wat denk je over dit idee?" }
    ],
    luisteren: [
      { prep: "naar", en: "to listen to", ex: "Zij luistert graag naar Nederlandse podcasts." }
    ],
    kijken: [
      { prep: "naar", en: "to look at / watch", ex: "We kijken vanavond naar een film." }
    ],
    praten: [
      { prep: "met", en: "to chat / talk with", ex: "Ik praat graag met mijn buren." },
      { prep: "over", en: "to talk about", ex: "Ze praten over hun vakantie." }
    ],
    spreken: [
      { prep: "met", en: "to speak with", ex: "Ik spreek morgen met mijn collega." },
      { prep: "over", en: "to speak about", ex: "Hij sprak over zijn nieuwe boek." }
    ],
    zorgen: [
      { prep: "voor", en: "to take care of / make sure", ex: "Zij zorgt goed voor haar planten." }
    ],
    beginnen: [
      { prep: "met", en: "to start / begin with", ex: "We beginnen vandaag met hoofdstuk twee." }
    ],
    stoppen: [
      { prep: "met", en: "to stop / quit doing", ex: "Hij is vorig jaar gestopt met roken." }
    ],
    vragen: [
      { prep: "aan", en: "to ask (someone)", ex: "Ik vraag het even aan de docent." },
      { prep: "om", en: "to ask for (something)", ex: "Ze vroeg om een beetje extra tijd." }
    ],
    antwoorden: [
      { prep: "op", en: "to reply / answer to", ex: "Hij antwoordde snel op mijn bericht." }
    ],
    zoeken: [
      { prep: "naar", en: "to search / look for", ex: "Ik zoek naar mijn huissleutels." }
    ],
    geloven: [
      { prep: "in", en: "to believe in", ex: "Ik geloof in een goede afloop." }
    ],
    twijfelen: [
      { prep: "aan", en: "to doubt", ex: "Ik twijfel aan zijn uitleg." },
      { prep: "over", en: "to hesitate about", ex: "Ze twijfelt nog over de kleur." }
    ],
    genieten: [
      { prep: "van", en: "to enjoy", ex: "We genieten van het zonnetje op het terras." }
    ],
    dromen: [
      { prep: "van", en: "to dream of (a wish)", ex: "Ze droomt van een eigen bakkerij." },
      { prep: "over", en: "to dream about (while sleeping)", ex: "Ik droomde vannacht over vliegen." }
    ],
    lachen: [
      { prep: "om", en: "to laugh at / about", ex: "We hebben hard gelachen om die grap." }
    ],
    klagen: [
      { prep: "over", en: "to complain about", ex: "In Nederland klagen we vaak over de regen." }
    ],
    schrikken: [
      { prep: "van", en: "to be startled by", ex: "Ik schrok van de harde donder." }
    ],
    slagen: [
      { prep: "voor", en: "to pass (an exam)", ex: "Ze is geslaagd voor haar inburgeringsexamen!" }
    ],
    zakken: [
      { prep: "voor", en: "to fail (an exam)", ex: "Hij is helaas gezakt voor de theorietoets." }
    ],
    trouwen: [
      { prep: "met", en: "to marry (someone)", ex: "Zij is in juni met haar partner getrouwd." }
    ],
    scheiden: [
      { prep: "van", en: "to divorce (someone)", ex: "Ze zijn vorig jaar van elkaar gescheiden." }
    ],
    kiezen: [
      { prep: "voor", en: "to choose / opt for", ex: "Ik kies vandaag voor de fiets." }
    ],
    rekenen: [
      { prep: "op", en: "to count / rely on", ex: "Je kunt altijd op mij rekenen." }
    ],
    vertrouwen: [
      { prep: "op", en: "to trust in / rely on", ex: "We vertrouwen op jouw advies." }
    ],
    helpen: [
      { prep: "met / bij", en: "to help with", ex: "Kun je mij helpen met mijn Nederlands?" }
    ],
    werken: [
      { prep: "aan", en: "to work on", ex: "Ik werk aan een persoonlijk project." },
      { prep: "bij", en: "to work at (a company)", ex: "Hij werkt bij een ontwerpbureau." }
    ],
    leren: [
      { prep: "van", en: "to learn from", ex: "Je leert het meest van fouten maken." }
    ],
    betalen: [
      { prep: "voor", en: "to pay for", ex: "Ik betaal vandaag voor de koffie." }
    ],
    sparen: [
      { prep: "voor", en: "to save up for", ex: "We sparen voor een mooie vakantie." }
    ],
    geven: [
      { prep: "om", en: "to care about", ex: "Ik geef veel om mijn familie." },
      { prep: "aan", en: "to give to", ex: "Ik gaf de sleutel aan de buurvrouw." }
    ],
    lenen: [
      { prep: "van", en: "to borrow from", ex: "Mag ik een pen van jou lenen?" },
      { prep: "aan", en: "to lend to", ex: "Ik leen mijn boek graag aan je uit." }
    ],
    hopen: [
      { prep: "op", en: "to hope for", ex: "We hopen op droog weer dit weekend." }
    ],
    passen: [
      { prep: "bij", en: "to match / go well with", ex: "Die kleur past goed bij jou." },
      { prep: "op", en: "to babysit / look after", ex: "Opa past woensdag op de kinderen." }
    ],
    lijken: [
      { prep: "op", en: "to look like / resemble", ex: "Zij lijkt sprekend op haar moeder." }
    ],
    ruiken: [
      { prep: "naar", en: "to smell like", ex: "Het ruikt hier heerlijk naar verse appeltaart." }
    ],
    smaken: [
      { prep: "naar", en: "to taste like", ex: "Deze soep smaakt naar tomaat en basilicum." }
    ],
    vertellen: [
      { prep: "over", en: "to tell about", ex: "Vertel eens over je nieuwe baan!" }
    ],
    waarschuwen: [
      { prep: "voor", en: "to warn about / against", ex: "Het weerbericht waarschuwt voor harde wind." }
    ],
    bedanken: [
      { prep: "voor", en: "to thank for", ex: "Ik bedank je hartelijk voor je hulp." }
    ],
    feliciteren: [
      { prep: "met", en: "to congratulate on", ex: "Gefeliciteerd! Ik feliciteer je met je nieuwe woning." }
    ],
    besluiten: [
      { prep: "tot", en: "to decide on", ex: "Het team besloot tot een nieuwe aanpak." }
    ],
    behoren: [
      { prep: "tot", en: "to belong to (a category)", ex: "Dit behoort tot mijn favoriete boeken." }
    ],
    verschillen: [
      { prep: "van", en: "to differ from", ex: "Nederlands verschilt op veel punten van Duits." }
    ],
    vergelijken: [
      { prep: "met", en: "to compare with", ex: "Vergelijk de prijzen eens met elkaar." }
    ],
    veranderen: [
      { prep: "in", en: "to change / turn into", ex: "De oude fabriek veranderde in een museum." }
    ],
    verhuizen: [
      { prep: "naar", en: "to move to (a place)", ex: "We zijn vorig jaar naar Haarlem verhuisd." }
    ],
    reizen: [
      { prep: "met / naar", en: "to travel by / to", ex: "Ik reis het liefst met de trein naar België." }
    ],
    vertrekken: [
      { prep: "uit / naar", en: "to depart from / for", ex: "De intercity vertrekt over vijf minuten naar Zwolle." }
    ],
    aankomen: [
      { prep: "in / op", en: "to arrive in / at", ex: "We komen om half acht op Schiphol aan." }
    ],
    afspreken: [
      { prep: "met", en: "to meet up with / arrange with", ex: "Ik spreek zaterdag met vrienden af." }
    ],
    meedoen: [
      { prep: "aan / met", en: "to participate in / join", ex: "Doe je volgende week mee aan de quiz?" }
    ],
    uitkijken: [
      { prep: "naar", en: "to look forward to", ex: "Ik kijk enorm uit naar de zomer!" },
      { prep: "voor", en: "to watch out for", ex: "Kijk goed uit voor de fietsers!" }
    ],
    nadenken: [
      { prep: "over", en: "to think over / reflect on", ex: "Ik denk er rustig over na." }
    ],
    bijdragen: [
      { prep: "aan", en: "to contribute to", ex: "Elke kleine stap draagt bij aan het resultaat." }
    ],
    samenwerken: [
      { prep: "met", en: "to collaborate with", ex: "We werken prettig samen met de ontwerpers." }
    ],
    doorgaan: [
      { prep: "met", en: "to continue with", ex: "Ga gerust door met oefenen." }
    ],
    voorbereiden: [
      { prep: "op", en: "to prepare (someone) for", ex: "Deze cursus bereidt je voor op het examen." }
    ],
    "zich voorbereiden": [
      { prep: "op", en: "to prepare oneself for", ex: "Ik bereid me goed voor op het gesprek." }
    ],
    "zich concentreren": [
      { prep: "op", en: "to concentrate / focus on", ex: "Ik concentreer me helemaal op deze oefening." }
    ],
    "zich schamen": [
      { prep: "voor", en: "to be ashamed of", ex: "Schaam je nooit voor kleine taalfouten!" }
    ],
    "zich vergissen": [
      { prep: "in", en: "to be mistaken about", ex: "Sorry, ik heb me in het tijdstip vergist." }
    ],
    "zich inschrijven": [
      { prep: "voor / bij", en: "to register for / at", ex: "Ik schrijf me in voor de Nederlandse cursus." }
    ],
    "zich aanmelden": [
      { prep: "voor / bij", en: "to sign up for / at", ex: "Meld je op tijd aan voor de workshop." }
    ],
    "zich aanpassen": [
      { prep: "aan", en: "to adapt to", ex: "Hij paste zich snel aan het Nederlandse ritme aan." }
    ],
    "zich bemoeien": [
      { prep: "met", en: "to meddle / interfere in", ex: "Bemoei je er liever niet mee." }
    ],
    "zich bezighouden": [
      { prep: "met", en: "to occupy oneself with / work on", ex: "Zij houdt zich bezig met duurzame energie." }
    ],
    "zich voorstellen": [
      { prep: "aan", en: "to introduce oneself to", ex: "Mag ik me even aan u voorstellen?" }
    ],
    "zich herinneren": [
      { prep: "(no preposition)", en: "takes a direct object in Dutch", ex: "Ik herinner me die zomerdag nog goed." }
    ],
    overtuigen: [
      { prep: "van", en: "to convince of", ex: "Zij overtuigde iedereen van haar plan." }
    ],
    vechten: [
      { prep: "tegen / voor", en: "to fight against / for", ex: "Ze vechten voor gelijke kansen." }
    ],
    stemmen: [
      { prep: "op", en: "to vote for", ex: "Op welke partij stem jij?" }
    ],
    boeken: [
      { prep: "naar", en: "to book (a trip) to", ex: "We hebben kaartjes naar Maastricht geboekt." }
    ]
  };

  // =========================================================================
  // 2. "OFTEN CONFUSED WITH" VERB PAIRS / GROUPS (BIDIRECTIONAL)
  // =========================================================================
  const CONFUSABLE_GROUPS = [
    {
      verbs: ["weten", "kennen"],
      tip: "'weten' = know a fact or information ('ik weet het antwoord'); 'kennen' = know a person, place, or be familiar with something ('ik ken Amsterdam')."
    },
    {
      verbs: ["liggen", "leggen"],
      tip: "'liggen' (strong: lag/gelegen) = to be lying flat (position); 'leggen' (weak: legde/gelegd) = to place something down flat (action)."
    },
    {
      verbs: ["staan", "zetten"],
      tip: "'staan' (stond/gestaan) = to be standing upright (position); 'zetten' (zette/gezet) = to place something upright (action)."
    },
    {
      verbs: ["verstaan", "begrijpen"],
      tip: "'verstaan' = to hear/make out spoken words clearly; 'begrijpen' = to understand the meaning or concept."
    },
    {
      verbs: ["lijden", "leiden"],
      tip: "Sound identical! 'lijden' (ij, strong: leed/geleden) = to suffer; 'leiden' (ei, weak: leidde/geleid) = to lead or guide."
    },
    {
      verbs: ["leren", "studeren"],
      tip: "'leren' = learn a skill/language (and also 'to teach'!); 'studeren' = study a subject/degree at university or college."
    },
    {
      verbs: ["lenen", "huren"],
      tip: "'lenen' = borrow OR lend for free (direction shown by 'van' vs 'aan'); 'huren' = rent for money."
    },
    {
      verbs: ["kijken", "zien"],
      tip: "'kijken (naar)' = actively look at or watch; 'zien' = passively see."
    },
    {
      verbs: ["luisteren", "horen"],
      tip: "'luisteren (naar)' = actively listen to; 'horen' = passively hear."
    },
    {
      verbs: ["praten", "spreken", "zeggen", "vertellen"],
      tip: "'spreken' = speak a language or formally; 'praten' = chat/talk casually; 'zeggen' = say specific words; 'vertellen' = tell a story or details."
    },
    {
      verbs: ["wonen", "leven"],
      tip: "'wonen' = reside at an address/city ('ik woon in Delft'); 'leven' = be alive or live life ('hij leefde lang')."
    },
    {
      verbs: ["hoeven", "moeten"],
      tip: "'moeten' = must / have to; 'niet hoeven (te)' = don't have to! Careful: 'niet moeten' means 'must NOT'."
    },
    {
      verbs: ["mogen", "kunnen"],
      tip: "'mogen' = be allowed to (permission: 'mag ik?'); 'kunnen' = be able to (ability: 'kan ik?')."
    },
    {
      verbs: ["voorkomen (prevent)", "voorkomen (occur)"],
      tip: "Same spelling, different stress! Inseparable voor-KÓ-men = to prevent ('heeft voorkomen'); separable VÓÓR-ko-men = to occur ('is voorgekomen')."
    },
    {
      verbs: ["onthouden", "zich herinneren"],
      tip: "'onthouden' = retain/keep in memory ('onthoud dit!'); 'zich herinneren' = recall something from the past."
    },
    {
      verbs: ["verlaten", "vertrekken"],
      tip: "'verlaten' (hebben + object) = leave a place/person ('hij verliet het huis'); 'vertrekken' (zijn, no object) = depart ('de trein is vertrokken')."
    },
    {
      verbs: ["lijken", "blijken"],
      tip: "'lijken' = to seem or look like; 'blijken' (zijn) = to turn out to be a proven fact."
    },
    {
      verbs: ["betekenen", "bedoelen"],
      tip: "'betekenen' = what a word or sign means; 'bedoelen' = what a speaker intends to say."
    },
    {
      verbs: ["herkennen", "erkennen"],
      tip: "'herkennen' = recognize someone/something; 'erkennen' = acknowledge or admit."
    },
    {
      verbs: ["proeven", "smaken"],
      tip: "'proeven' = actively taste/sample food; 'smaken' = how food tastes ('het smaakt heerlijk')."
    },
    {
      verbs: ["vinden", "denken"],
      tip: "'vinden' = give an opinion ('ik vind het mooi'); 'denken' = think/believe a fact ('ik denk dat het regent')."
    },
    {
      verbs: ["brengen", "halen", "meenemen"],
      tip: "'brengen' = take/deliver somewhere; 'halen' = go fetch/pick up; 'meenemen' = bring/take along with you."
    },
    {
      verbs: ["wachten", "verwachten"],
      tip: "'wachten (op)' = wait for someone/something; 'verwachten' = expect an outcome."
    },
    {
      verbs: ["aantrekken", "aandoen", "dragen"],
      tip: "'aantrekken' & 'aandoen' = put clothes on; 'dragen' = already be wearing clothes."
    },
    {
      verbs: ["wassen", "afwassen", "poetsen"],
      tip: "'wassen' = wash clothes/body; 'afwassen' = wash the dishes; 'poetsen' = brush teeth or polish."
    },
    {
      verbs: ["glimlachen", "lachen"],
      tip: "'lachen' is mixed (lachte / gelachen), whereas 'glimlachen' (to smile) is fully weak (glimlachte / geglimlacht)."
    },
    {
      verbs: ["opstaan", "staan"],
      tip: "'staan' (position) takes 'hebben' ('ik heb gestaan'), while 'opstaan' (getting up — change of state) takes 'zijn' ('ik ben opgestaan')."
    },
    {
      verbs: ["gaan", "komen"],
      tip: "'gaan' = move away from here; 'komen' = move toward here. Both take 'zijn' in perfect tenses."
    },
    {
      verbs: ["bellen", "opbellen", "roepen"],
      tip: "'bellen' / 'opbellen' = call by phone (or ring a doorbell); 'roepen' = shout / call out with your voice."
    },
    {
      verbs: ["vergeten", "zich herinneren"],
      tip: "'vergeten' = to forget (takes 'zijn' for facts/names, 'hebben' for objects left behind); 'zich herinneren' = to remember."
    }
  ];

  // Build quick lookup map: verbInf -> [{ others: [...], tip }]
  const CONFUSABLE_MAP = new Map();
  CONFUSABLE_GROUPS.forEach(function (group) {
    group.verbs.forEach(function (inf) {
      const key = inf.toLowerCase();
      if (!CONFUSABLE_MAP.has(key)) CONFUSABLE_MAP.set(key, []);
      CONFUSABLE_MAP.get(key).push({
        others: group.verbs.filter(function (v) { return v !== inf; }),
        tip: group.tip
      });
    });
  });

  function getPrepositions(verb) {
    if (!verb) return [];
    const key = verb.inf.toLowerCase();
    return PREPOSITIONS[key] || [];
  }

  function getConfusables(verb) {
    if (!verb) return [];
    const key = verb.inf.toLowerCase();
    return CONFUSABLE_MAP.get(key) || [];
  }

  // =========================================================================
  // 3. REAL-LIFE SENTENCE PATTERNS (WORD ORDER HELPER)
  // =========================================================================
  // Verbs where Dutch does NOT normally say "ik ga + infinitief" for casual future
  const NO_GAAN_FUTURE = new Set([
    "gaan", "zijn", "hebben", "kunnen", "moeten", "mogen", "willen", "zullen",
    "hoeven", "blijven", "bestaan", "behoren", "blijken", "lijken", "spijten",
    "heten", "verschillen", "gelden", "schelen", "weten", "kennen", "begrijpen",
    "verstaan", "bevatten", "duren", "kosten"
  ]);

  // Curated ultra-natural 4-sentence word-order sets for high-frequency verbs
  const CURATED_PATTERNS = {
    zijn: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "ben", r: "verb" }, { t: "morgen thuis." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Ben", r: "verb" }, { t: "jij", r: "subj" }, { t: "morgen thuis?" }] },
      { kind: "Casual Future", rule: "With 'zijn', Dutch uses Present + time word (not *ga zijn)", parts: [{ t: "Morgen" }, { t: "ben", r: "verb" }, { t: "ik op tijd op kantoor." }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik morgen thuis" }, { t: "ben", r: "verb" }, { t: ".", glue: true }] }
    ],
    hebben: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "heb", r: "verb" }, { t: "vandaag genoeg tijd." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Heb", r: "verb" }, { t: "jij", r: "subj" }, { t: "vandaag tijd?" }] },
      { kind: "Casual Future", rule: "With 'hebben', use Present + time word or 'zullen'", parts: [{ t: "Volgende week" }, { t: "heb", r: "verb" }, { t: "ik meer tijd." }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik vandaag tijd" }, { t: "heb", r: "verb" }, { t: ".", glue: true }] }
    ],
    gaan: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "ga", r: "verb" }, { t: "vandaag naar de stad." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Ga", r: "verb" }, { t: "jij", r: "subj" }, { t: "vandaag mee?" }] },
      { kind: "Near Future Tip", rule: "Never say *ik ga gaan — just use Present + time word!", parts: [{ t: "Morgen" }, { t: "ga", r: "verb" }, { t: "ik naar Amsterdam." }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik vandaag naar de stad" }, { t: "ga", r: "verb" }, { t: ".", glue: true }] }
    ],
    spreken: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "spreek", r: "verb" }, { t: "elke dag Nederlands." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Spreek", r: "verb" }, { t: "jij", r: "subj" }, { t: "ook Nederlands?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive at end", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "morgen met hem" }, { t: "spreken", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik graag Nederlands" }, { t: "spreek", r: "verb" }, { t: ".", glue: true }] }
    ],
    werken: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "werk", r: "verb" }, { t: "vandaag vanuit huis." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Werk", r: "verb" }, { t: "jij", r: "subj" }, { t: "vandaag ook thuis?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive at end", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "morgen op kantoor" }, { t: "werken", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik vandaag thuis" }, { t: "werk", r: "verb" }, { t: ".", glue: true }] }
    ],
    opbellen: [
      { kind: "Statement (V2)", rule: "Finite verb at pos 2 · prefix 'op' splits to end", parts: [{ t: "Ik" }, { t: "bel", r: "verb" }, { t: "je vanavond" }, { t: "op", r: "sep" }, { t: ".", glue: true }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t · prefix stays at end", parts: [{ t: "Bel", r: "verb" }, { t: "jij", r: "subj" }, { t: "mij vanavond" }, { t: "op", r: "sep" }, { t: "?", glue: true }] },
      { kind: "Casual Future (gaan)", rule: "After 'gaan', separable verb rejoins at the end!", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "je vanavond" }, { t: "opbellen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to end AND prefix glues back on!", parts: [{ t: "… omdat ik je vanavond" }, { t: "opbel", r: "verb" }, { t: ".", glue: true }] }
    ],
    "zich aankleden": [
      { kind: "Statement (V2)", rule: "Verb pos 2 · 'me' right after · 'aan' at very end", parts: [{ t: "Ik" }, { t: "kleed", r: "verb" }, { t: "me", r: "refl" }, { t: "snel" }, { t: "aan", r: "sep" }, { t: ".", glue: true }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t · reflexive 'je' follows", parts: [{ t: "Kleed", r: "verb" }, { t: "jij", r: "subj" }, { t: "je", r: "refl" }, { t: "nu" }, { t: "aan", r: "sep" }, { t: "?", glue: true }] },
      { kind: "Casual Future (gaan)", rule: "Reflexive after 'ga' · rejoined infinitive at end", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "me", r: "refl" }, { t: "eerst even" }, { t: "aankleden", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to end AND 'aan' glues back on!", parts: [{ t: "… omdat ik" }, { t: "me", r: "refl" }, { t: "nu" }, { t: "aankleed", r: "verb" }, { t: ".", glue: true }] }
    ],
    zullen: [
      { kind: "Promise / Offer (V2)", rule: "'zullen' at pos 2 · main infinitive at end", parts: [{ t: "Ik" }, { t: "zal", r: "verb" }, { t: "je morgen" }, { t: "helpen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Suggestion Question", rule: "'Zullen we...' = 'Shall we...?'", parts: [{ t: "Zullen", r: "verb" }, { t: "we", r: "subj" }, { t: "samen koffie" }, { t: "drinken", r: "inf" }, { t: "?", glue: true }] },
      { kind: "Polite Request (zou)", rule: "'zou graag' = 'would like to'", parts: [{ t: "Ik" }, { t: "zou", r: "verb" }, { t: "graag een kopje thee" }, { t: "willen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Modal + infinitive move to the end", parts: [{ t: "… omdat ik je morgen" }, { t: "zal helpen", r: "verb" }, { t: ".", glue: true }] }
    ],
    "boodschappen doen": [
      { kind: "Statement (V2)", rule: "Verb at pos 2 · 'boodschappen' at end", parts: [{ t: "Ik" }, { t: "doe", r: "verb" }, { t: "vandaag" }, { t: "boodschappen", r: "sep" }, { t: ".", glue: true }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t", parts: [{ t: "Doe", r: "verb" }, { t: "jij", r: "subj" }, { t: "vandaag" }, { t: "boodschappen", r: "sep" }, { t: "?", glue: true }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "straks" }, { t: "boodschappen doen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik vandaag" }, { t: "boodschappen doe", r: "verb" }, { t: ".", glue: true }] }
    ],
    weten: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "weet", r: "verb" }, { t: "het antwoord al." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first before 'jij'", parts: [{ t: "Weet", r: "verb" }, { t: "jij", r: "subj" }, { t: "hoe laat het is?" }] },
      { kind: "Future (zullen)", rule: "With stative 'weten', use 'zullen' (not *ga weten)", parts: [{ t: "Morgen" }, { t: "zal", r: "aux" }, { t: "ik het zeker" }, { t: "weten", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik het antwoord" }, { t: "weet", r: "verb" }, { t: ".", glue: true }] }
    ],
    kennen: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "ken", r: "verb" }, { t: "deze stad goed." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Ken", r: "verb" }, { t: "jij", r: "subj" }, { t: "dat restaurant?" }] },
      { kind: "Future (zullen)", rule: "With stative 'kennen', use 'zullen'", parts: [{ t: "Binnenkort" }, { t: "zul", r: "aux" }, { t: "je iedereen hier" }, { t: "kennen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik deze stad goed" }, { t: "ken", r: "verb" }, { t: ".", glue: true }] }
    ],
    komen: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "kom", r: "verb" }, { t: "morgen op bezoek." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Kom", r: "verb" }, { t: "jij", r: "subj" }, { t: "vanavond ook?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Hij" }, { t: "gaat", r: "aux" }, { t: "volgende week" }, { t: "komen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik morgen op bezoek" }, { t: "kom", r: "verb" }, { t: ".", glue: true }] }
    ],
    worden: [
      { kind: "Statement (V2)", rule: "Verb pos 2 · stem ends in -d ('ik word')", parts: [{ t: "Ik" }, { t: "word", r: "verb" }, { t: "elke dag beter." }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t ('word jij?', NOT *wordt jij?)", parts: [{ t: "Word", r: "verb" }, { t: "jij", r: "subj" }, { t: "ook lid?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Het" }, { t: "gaat", r: "aux" }, { t: "morgen warmer" }, { t: "worden", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat het buiten donker" }, { t: "wordt", r: "verb" }, { t: ".", glue: true }] }
    ],
    lopen: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "loop", r: "verb" }, { t: "elke ochtend naar het station." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Loop", r: "verb" }, { t: "jij", r: "subj" }, { t: "mee naar het park?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "straks een rondje" }, { t: "lopen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik graag door de stad" }, { t: "loop", r: "verb" }, { t: ".", glue: true }] }
    ],
    eten: [
      { kind: "Statement (V2)", rule: "Verb sits in position 2", parts: [{ t: "Ik" }, { t: "eet", r: "verb" }, { t: "vanavond stamppot." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first before 'jij'", parts: [{ t: "Eet", r: "verb" }, { t: "jij", r: "subj" }, { t: "vanavond mee?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "We" }, { t: "gaan", r: "aux" }, { t: "om zeven uur" }, { t: "eten", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik nu even iets" }, { t: "eet", r: "verb" }, { t: ".", glue: true }] }
    ],
    vinden: [
      { kind: "Statement (V2)", rule: "Verb pos 2 · 'vinden' expresses opinion", parts: [{ t: "Ik" }, { t: "vind", r: "verb" }, { t: "Nederlands een leuke taal." }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t ('vind jij?', NOT *vindt jij?)", parts: [{ t: "Vind", r: "verb" }, { t: "jij", r: "subj" }, { t: "deze app handig?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Je" }, { t: "gaat", r: "aux" }, { t: "die film geweldig" }, { t: "vinden", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik dit erg handig" }, { t: "vind", r: "verb" }, { t: ".", glue: true }] }
    ],
    houden: [
      { kind: "Statement (V2)", rule: "'houden van' = to love / like", parts: [{ t: "Ik" }, { t: "houd", r: "verb" }, { t: "van verse stroopwafels." }] },
      { kind: "Question (Inversion)", rule: "Verb 1st · jij drops -t ('houd jij?' / 'hou jij?')", parts: [{ t: "Houd", r: "verb" }, { t: "jij", r: "subj" }, { t: "van koffie?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "er rekening mee" }, { t: "houden", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik van muziek" }, { t: "houd", r: "verb" }, { t: ".", glue: true }] }
    ],
    wachten: [
      { kind: "Statement (V2)", rule: "'wachten op' = to wait for", parts: [{ t: "Ik" }, { t: "wacht", r: "verb" }, { t: "op de bus." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first before 'jij'", parts: [{ t: "Wacht", r: "verb" }, { t: "jij", r: "subj" }, { t: "al lang op mij?" }] },
      { kind: "Casual Future (gaan)", rule: "Everyday spoken future: gaan + infinitive", parts: [{ t: "Ik" }, { t: "ga", r: "aux" }, { t: "buiten even" }, { t: "wachten", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik op de trein" }, { t: "wacht", r: "verb" }, { t: ".", glue: true }] }
    ],
    begrijpen: [
      { kind: "Statement (V2)", rule: "Inseparable 'be-' stays attached", parts: [{ t: "Ik" }, { t: "begrijp", r: "verb" }, { t: "deze regel nu goed." }] },
      { kind: "Question (Inversion)", rule: "Verb moves first · jij drops -t", parts: [{ t: "Begrijp", r: "verb" }, { t: "jij", r: "subj" }, { t: "wat hij bedoelt?" }] },
      { kind: "Future (zullen)", rule: "With stative 'begrijpen', use 'zullen'", parts: [{ t: "Je" }, { t: "zult", r: "aux" }, { t: "het snel" }, { t: "begrijpen", r: "inf" }, { t: ".", glue: true }] },
      { kind: "Subordinate (omdat)", rule: "Verb kicks to the very end", parts: [{ t: "… omdat ik je heel goed" }, { t: "begrijp", r: "verb" }, { t: ".", glue: true }] }
    ]
  };

  function joinPatternParts(parts) {
    let out = "";
    for (let i = 0; i < parts.length; i++) {
      if (i > 0 && !parts[i].glue) out += " ";
      out += parts[i].t;
    }
    return out;
  }

  function buildWordOrderPatterns(verb, conj) {
    const key = verb.inf.toLowerCase();
    if (CURATED_PATTERNS[key]) {
      return CURATED_PATTERNS[key].map(function (p) {
        return {
          kind: p.kind,
          rule: p.rule,
          parts: p.parts,
          text: joinPatternParts(p.parts)
        };
      });
    }

    const ott = conj.tenses.find(function (t) { return t.id === "ott"; });
    const ikRow = ott.rows[0];
    const jijRow = ott.rows[1];
    const hijRow = ott.rows[3];
    const sep = verb.sep || null;
    const refl = Boolean(verb.refl);
    const cleanInf = conj.cleanInf;

    // Extract finite verb string (without refl or sep)
    function extractFinite(row) {
      return row.segments
        .filter(function (s) { return s.role === "stem" || s.role === "ending" || s.role === "verb"; })
        .map(function (s) { return s.text; })
        .join("")
        .split(" / ")[0];
    }

    const ikFinite = extractFinite(ikRow);
    const jijInvFinite = (jijRow.inversion || "").split(" jij")[0].split(" / ")[0] || ikFinite;
    const hijFinite = extractFinite(hijRow);
    const cap = function (s) { return s ? s[0].toUpperCase() + s.slice(1) : s; };

    // Impersonal weather/event verbs (regenen, sneeuwen, gebeuren, vriezen, spijten)
    if (verb.impersonal) {
      const obj = key === "spijten" ? " me" : "";
      const joinedSub = sep ? (cleanInf.includes(" ") ? sep + " " + hijFinite : sep + hijFinite) : hijFinite;
      const patterns = [
        {
          kind: "Statement (V2)",
          rule: "Impersonal subject 'het' + verb at position 2",
          parts: [
            { t: "Het" },
            { t: hijFinite, r: "verb" },
            obj ? { t: "me" } : { t: "vandaag" },
            sep ? { t: sep, r: "sep" } : null,
            { t: ".", glue: true }
          ].filter(Boolean)
        },
        {
          kind: "Question (Inversion)",
          rule: "Verb moves to position 1 before 'het'",
          parts: [
            { t: cap(hijFinite), r: "verb" },
            { t: "het", r: "subj" },
            obj ? { t: "je" } : { t: "vandaag" },
            sep ? { t: sep, r: "sep" } : null,
            { t: "?", glue: true }
          ].filter(Boolean)
        },
        {
          kind: "Casual Future (gaan)",
          rule: "Everyday spoken future: het gaat + infinitive",
          parts: NO_GAAN_FUTURE.has(cleanInf)
            ? [
                { t: "Het" },
                { t: "zal", r: "aux" },
                obj ? { t: "me" } : { t: "morgen" },
                { t: cleanInf, r: "inf" },
                { t: ".", glue: true }
              ]
            : [
                { t: "Het" },
                { t: "gaat", r: "aux" },
                { t: "straks" },
                { t: cleanInf, r: "inf" },
                { t: ".", glue: true }
              ]
        },
        {
          kind: "Subordinate (omdat)",
          rule: "Verb kicks to the very end after 'omdat'",
          parts: [
            { t: "… omdat het" },
            obj ? { t: "me" } : { t: "vandaag" },
            { t: joinedSub, r: "verb" },
            { t: ".", glue: true }
          ]
        }
      ];
      return patterns.map(function (p) {
        return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
      });
    }

    // Modal verbs (kunnen, moeten, mogen, willen, hoeven)
    if (verb.type === "modal" || cleanInf === "hoeven") {
      const isHoeven = cleanInf === "hoeven";
      const patterns = [
        {
          kind: "Statement (V2)",
          rule: "Modal at pos 2 · second verb (infinitive) goes to end",
          parts: isHoeven
            ? [{ t: "Ik" }, { t: ikFinite, r: "verb" }, { t: "morgen niet te" }, { t: "werken", r: "inf" }, { t: ".", glue: true }]
            : [{ t: "Ik" }, { t: ikFinite, r: "verb" }, { t: "morgen vroeg" }, { t: "komen", r: "inf" }, { t: ".", glue: true }]
        },
        {
          kind: "Question (Inversion)",
          rule: "Modal moves to pos 1 · jij drops -t",
          parts: isHoeven
            ? [{ t: cap(jijInvFinite), r: "verb" }, { t: "jij", r: "subj" }, { t: "morgen niet te" }, { t: "werken", r: "inf" }, { t: "?", glue: true }]
            : [{ t: cap(jijInvFinite), r: "verb" }, { t: "jij", r: "subj" }, { t: "morgen ook" }, { t: "komen", r: "inf" }, { t: "?", glue: true }]
        },
        {
          kind: "Past + Infinitive (IPP)",
          rule: "With another verb in V.T.T., Dutch uses double infinitive!",
          parts: isHoeven
            ? [{ t: "Ik" }, { t: "heb", r: "aux" }, { t: "niet" }, { t: "hoeven werken", r: "inf" }, { t: ".", glue: true }]
            : [{ t: "Ik" }, { t: "heb", r: "aux" }, { t: "gisteren" }, { t: cleanInf + " komen", r: "inf" }, { t: ".", glue: true }]
        },
        {
          kind: "Subordinate (omdat)",
          rule: "Both verbs cluster at the end after 'omdat'",
          parts: isHoeven
            ? [{ t: "… omdat ik niet" }, { t: ikFinite + " te werken", r: "verb" }, { t: ".", glue: true }]
            : [{ t: "… omdat ik morgen" }, { t: ikFinite + " komen", r: "verb" }, { t: ".", glue: true }]
        }
      ];
      return patterns.map(function (p) {
        return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
      });
    }

    // Standard, Separable, Inseparable, and Reflexive verbs
    const subVerb = sep
      ? cleanInf.includes(" ")
        ? sep + " " + ikFinite
        : sep + ikFinite
      : ikFinite;

    const stmtParts = [
      { t: "Ik" },
      { t: ikFinite, r: "verb" },
      refl ? { t: "me", r: "refl" } : null,
      { t: "vandaag" },
      sep ? { t: sep, r: "sep" } : null,
      { t: ".", glue: true }
    ].filter(Boolean);

    const quesParts = [
      { t: cap(jijInvFinite), r: "verb" },
      { t: "jij", r: "subj" },
      refl ? { t: "je", r: "refl" } : null,
      { t: "vandaag" },
      sep ? { t: sep, r: "sep" } : null,
      { t: "?", glue: true }
    ].filter(Boolean);

    const useZullenForFuture = NO_GAAN_FUTURE.has(cleanInf);
    const futureParts = [
      { t: "Ik" },
      { t: useZullenForFuture ? "zal" : "ga", r: "aux" },
      refl ? { t: "me", r: "refl" } : null,
      { t: "morgen" },
      { t: cleanInf, r: "inf" },
      { t: ".", glue: true }
    ].filter(Boolean);

    const subParts = [
      { t: "… omdat ik" },
      refl ? { t: "me", r: "refl" } : null,
      { t: "vandaag" },
      { t: subVerb, r: "verb" },
      { t: ".", glue: true }
    ].filter(Boolean);

    const patterns = [
      {
        kind: "Statement (V2)",
        rule: sep
          ? "Finite verb at pos 2 · prefix '" + sep + "' splits to the end"
          : "Conjugated verb always stays in position 2",
        parts: stmtParts
      },
      {
        kind: "Question (Inversion)",
        rule: "Verb moves to pos 1 · 'jij' after verb drops -t",
        parts: quesParts
      },
      {
        kind: useZullenForFuture ? "Future (zullen)" : "Casual Future (gaan)",
        rule: useZullenForFuture
          ? "With stative verbs, use 'zullen' + infinitive at the end"
          : sep
          ? "Everyday spoken future · separable verb rejoins at end!"
          : "Everyday spoken future: 'gaan' + infinitive at end",
        parts: futureParts
      },
      {
        kind: "Subordinate (omdat)",
        rule: sep
          ? "Verb kicks to the end AND prefix '" + sep + "' glues back on!"
          : "After 'omdat', 'dat', 'als', verb kicks to the very end",
        parts: subParts
      }
    ];

    return patterns.map(function (p) {
      return { kind: p.kind, rule: p.rule, parts: p.parts, text: joinPatternParts(p.parts) };
    });
  }

  // =========================================================================
  // 4. LIVE 't EX-FOKSCHAAP ANALYZER (FOR GRAMMAR GUIDE)
  // =========================================================================
  function analyzeKofschip(rawInput, verbLookup) {
    const C = global.DutchConjugator;
    const cleaned = (rawInput || "").trim().toLowerCase();
    if (!cleaned) return null;

    const known = verbLookup ? verbLookup.get(cleaned) : null;
    const verb = known || C.createCustomRegularVerb(cleaned);
    if (!verb) {
      return { error: 'Enter a Dutch infinitive ending in "-en" (e.g. werken, leven, reizen, praten).' };
    }

    const conj = C.conjugate(verb);
    const baseInf = conj.baseInf;
    const rawStem = baseInf.endsWith("en")
      ? baseInf.slice(0, -2)
      : baseInf.endsWith("n")
      ? baseInf.slice(0, -1)
      : baseInf;

    const isCh = rawStem.endsWith("ch");
    const lastSound = isCh ? "ch" : rawStem.slice(-1);
    const inKofschip = C.isKofschip(baseInf);

    // Check if devoicing happened (v -> f or z -> s)
    const devoiced =
      (lastSound === "v" && conj.stem.endsWith("f")) ||
      (lastSound === "z" && conj.stem.endsWith("s"));

    const ovtRowIk = conj.tenses.find(function (t) { return t.id === "ovt"; }).rows[0];
    const ovtRowWij = conj.tenses.find(function (t) { return t.id === "ovt"; }).rows[4];

    return {
      verb: verb,
      conj: conj,
      baseInf: baseInf,
      rawStem: rawStem,
      lastSound: lastSound,
      inKofschip: inKofschip,
      devoiced: devoiced,
      isWeak: verb.type === "weak",
      isMixed: verb.type === "mixed",
      ovtSg: ovtRowIk.text,
      ovtPl: ovtRowWij.text,
      pp: conj.principalParts.voltooidDeelwoord
    };
  }

  global.DutchLearnerExtras = {
    getPrepositions: getPrepositions,
    getConfusables: getConfusables,
    buildWordOrderPatterns: buildWordOrderPatterns,
    analyzeKofschip: analyzeKofschip
  };
})(typeof window !== "undefined" ? window : globalThis);
