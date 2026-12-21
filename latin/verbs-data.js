/**
 * Curated Classical Latin Verb Dictionary (160+ essential DCC Core Latin verbs)
 * Covers: all core irregulars (sum, possum, volō, nōlō, mālō, eō, ferō, fīō, dō),
 * 1st (-āre), 2nd (-ēre), 3rd (-ere), 3rd -iō (-ere), 4th (-īre), and deponent verbs,
 * with full 4 principal parts, Classical macrons, case governance (+ Dat / + Abl / + Gen),
 * and difficulty tiers (Intro, Core, Intermediate, Advanced).
 */
(function (global) {
  "use strict";

  const VERBS = [
    // =========================================================================
    // 1. CORE IRREGULAR VERBS
    // =========================================================================
    {
      p1: "sum", p2: "esse", p3: "fuī", p4: "futūrus",
      en: "to be, to exist",
      level: "Intro", conj: "irreg", noPassive: true, gov: "Nom",
      actOv: {
        pres: { s1: "sum", s2: "es", s3: "est", p1: "sumus", p2: "estis", p3: "sunt" },
        imp: { s1: "eram", s2: "erās", s3: "erat", p1: "erāmus", p2: "erātis", p3: "erant" },
        fut: { s1: "erō", s2: "eris", s3: "erit", p1: "erimus", p2: "eritis", p3: "erunt" },
        subjPres: { s1: "sim", s2: "sīs", s3: "sit", p1: "sīmus", p2: "sītis", p3: "sint" },
        subjImp: { s1: "essem", s2: "essēs", s3: "esset", p1: "essēmus", p2: "essētis", p3: "essent" }
      },
      impSg: "es", impPl: "este",
      partPres: "—", partPerf: "—", partFut: "futūrus, -a, -um",
      note: "The most important Latin verb — also serves as the auxiliary for all Perfect Passive tenses (amātus sum, eram, erō, sim, essem). Takes Nominative on both sides (predicate nominative).",
      ex: {
        pres: "Cōgitō, ergō sum.",
        imp: "Rōma magna urbs erat.",
        perf: "Tū semper amīcus fidēlis fuistī.",
        fut: "Crās in forō erimus."
      }
    },
    {
      p1: "possum", p2: "posse", p3: "potuī", p4: "—",
      en: "to be able, can",
      level: "Intro", conj: "irreg", noPassive: true,
      actOv: {
        pres: { s1: "possum", s2: "potes", s3: "potest", p1: "possumus", p2: "potestis", p3: "possunt" },
        imp: { s1: "poteram", s2: "poterās", s3: "poterat", p1: "poterāmus", p2: "poterātis", p3: "poterant" },
        fut: { s1: "poterō", s2: "poteris", s3: "poterit", p1: "poterimus", p2: "poteritis", p3: "poterunt" },
        subjPres: { s1: "possim", s2: "possīs", s3: "possit", p1: "possīmus", p2: "possītis", p3: "possint" },
        subjImp: { s1: "possem", s2: "possēs", s3: "posset", p1: "possēmus", p2: "possētis", p3: "possent" }
      },
      impSg: "—", impPl: "—",
      partPres: "potēns, -entis (adj.)", partPerf: "—", partFut: "—",
      note: "Compound of pot- + sum (t → s before s: pot-sum → possum). Followed by a complementary infinitive: 'Verba legere possum.'",
      ex: {
        pres: "Possunt quia posse videntur.",
        imp: "Nihil vidēre poterāmus.",
        perf: "Tandem urbem vidēre potuī.",
        fut: "Mox Latīnē legere poteris."
      }
    },
    {
      p1: "volō", p2: "velle", p3: "voluī", p4: "—",
      en: "to want, to wish, to be willing",
      level: "Intro", conj: "irreg", noPassive: true,
      actOv: {
        pres: { s1: "volō", s2: "vīs", s3: "vult", p1: "volumus", p2: "vultis", p3: "volunt" },
        imp: { s1: "volēbam", s2: "volēbās", s3: "volēbat", p1: "volēbāmus", p2: "volēbātis", p3: "volēbant" },
        fut: { s1: "volam", s2: "volēs", s3: "volet", p1: "volēmus", p2: "volētis", p3: "volent" },
        subjPres: { s1: "velim", s2: "velīs", s3: "velit", p1: "velīmus", p2: "velītis", p3: "velint" },
        subjImp: { s1: "vellem", s2: "vellēs", s3: "vellet", p1: "vellēmus", p2: "vellētis", p3: "vellent" }
      },
      impSg: "—", impPl: "—", partPres: "volēns, -entis", partPerf: "—", partFut: "—",
      note: "Watch irregular present (vīs, vult, vultis) and -im present subjunctive (velim, velīs...). No imperative!"
    },
    {
      p1: "nōlō", p2: "nōlle", p3: "nōluī", p4: "—",
      en: "not to want, to be unwilling, to refuse",
      level: "Intro", conj: "irreg", noPassive: true,
      actOv: {
        pres: { s1: "nōlō", s2: "nōn vīs", s3: "nōn vult", p1: "nōlumus", p2: "nōn vultis", p3: "nōlunt" },
        imp: { s1: "nōlēbam", s2: "nōlēbās", s3: "nōlēbat", p1: "nōlēbāmus", p2: "nōlēbātis", p3: "nōlēbant" },
        fut: { s1: "nōlam", s2: "nōlēs", s3: "nōlet", p1: "nōlēmus", p2: "nōlētis", p3: "nōlent" },
        subjPres: { s1: "nōlim", s2: "nōlīs", s3: "nōlit", p1: "nōlīmus", p2: "nōlītis", p3: "nōlint" },
        subjImp: { s1: "nōllem", s2: "nōllēs", s3: "nōllet", p1: "nōllēmus", p2: "nōllētis", p3: "nōllent" }
      },
      impSg: "nōlī", impPl: "nōlīte", partPres: "nōlēns, -entis", partPerf: "—", partFut: "—",
      note: "From nōn + volō. Its imperative ('Nōlī!' / 'Nōlīte!' + infinitive) is the standard way to form negative commands in Classical Latin: 'Nōlī timēre!' (Do not fear!)."
    },
    {
      p1: "mālō", p2: "mālle", p3: "māluī", p4: "—",
      en: "to prefer (magis + volō)",
      level: "Core", conj: "irreg", noPassive: true,
      actOv: {
        pres: { s1: "mālō", s2: "māvīs", s3: "māvult", p1: "mālumus", p2: "māvultis", p3: "mālunt" },
        imp: { s1: "mālēbam", s2: "mālēbās", s3: "mālēbat", p1: "mālēbāmus", p2: "mālēbātis", p3: "mālēbant" },
        fut: { s1: "mālam", s2: "mālēs", s3: "mālet", p1: "mālēmus", p2: "mālētis", p3: "mālent" },
        subjPres: { s1: "mālim", s2: "mālīs", s3: "mālit", p1: "mālīmus", p2: "mālītis", p3: "mālint" },
        subjImp: { s1: "māllem", s2: "māllēs", s3: "māllet", p1: "māllēmus", p2: "māllētis", p3: "māllent" }
      },
      impSg: "—", impPl: "—", partPres: "—", partPerf: "—", partFut: "—"
    },
    {
      p1: "eō", p2: "īre", p3: "iī", p4: "itum",
      en: "to go",
      level: "Intro", conj: "irreg", noPassive: true,
      actOv: {
        pres: { s1: "eō", s2: "īs", s3: "it", p1: "īmus", p2: "ītis", p3: "eunt" },
        imp: { s1: "ībam", s2: "ībās", s3: "ībat", p1: "ībāmus", p2: "ībātis", p3: "ībant" },
        fut: { s1: "ībō", s2: "ībis", s3: "ībit", p1: "ībimus", p2: "ībitis", p3: "ībunt" },
        subjPres: { s1: "eam", s2: "eās", s3: "eat", p1: "eāmus", p2: "eātis", p3: "eant" },
        subjImp: { s1: "īrem", s2: "īrēs", s3: "īret", p1: "īrēmus", p2: "īrētis", p3: "īrent" }
      },
      impSg: "ī", impPl: "īte", partPres: "iēns, euntis", partPerf: "itum (impers.)", partFut: "itūrus, -a, -um",
      note: "Uses 1st/2nd-style -bam and -bō in Imperfect & Future ('ībam', 'ībō')! Also model for redeō (return), exeō (go out), adeō (approach), pereō (perish)."
    },
    {
      p1: "ferō", p2: "ferre", p3: "tulī", p4: "lātum",
      en: "to bring, to carry, to bear, to report",
      level: "Intro", conj: "irreg",
      actOv: {
        pres: { s1: "ferō", s2: "fers", s3: "fert", p1: "ferimus", p2: "fertis", p3: "ferunt" },
        imp: { s1: "ferēbam", s2: "ferēbās", s3: "ferēbat", p1: "ferēbāmus", p2: "ferēbātis", p3: "ferēbant" },
        fut: { s1: "feram", s2: "ferēs", s3: "feret", p1: "ferēmus", p2: "ferētis", p3: "ferent" },
        subjPres: { s1: "feram", s2: "ferās", s3: "ferat", p1: "ferāmus", p2: "ferātis", p3: "ferant" },
        subjImp: { s1: "ferrem", s2: "ferrēs", s3: "ferret", p1: "ferrēmus", p2: "ferrētis", p3: "ferrent" }
      },
      passOv: {
        pres: { s1: "feror", s2: "ferris", s3: "fertur", p1: "ferimur", p2: "feriminī", p3: "feruntur" },
        imp: { s1: "ferēbar", s2: "ferēbāris", s3: "ferēbātur", p1: "ferēbāmur", p2: "ferēbāminī", p3: "ferēbantur" },
        fut: { s1: "ferar", s2: "ferēris", s3: "ferētur", p1: "ferēmur", p2: "ferēminī", p3: "ferentur" },
        subjPres: { s1: "ferar", s2: "ferāris", s3: "ferātur", p1: "ferāmur", p2: "ferāminī", p3: "ferantur" },
        subjImp: { s1: "ferrer", s2: "ferrēris", s3: "ferrētur", p1: "ferrēmur", p2: "ferrēminī", p3: "ferrentur" }
      },
      impSg: "fer", impPl: "ferte", infPresPass: "ferrī", partPres: "ferēns, -entis", gerundive: "ferendus, -a, -um",
      note: "Three completely different roots (fer-, tul-, lāt-)! Drops the linking vowel in fers, fert, fertis, ferris, fertur, ferre, ferrī, and imperative Fer! Ferte!."
    },
    {
      p1: "fīō", p2: "fierī", p3: "factus sum", p4: "—",
      en: "to become, to happen, to be made (passive of faciō)",
      level: "Core", conj: "irreg", noPassive: true, semiDeponent: true, gov: "Nom",
      pppBase: "fact",
      actOv: {
        pres: { s1: "fīō", s2: "fīs", s3: "fit", p1: "fīmus", p2: "fītis", p3: "fīunt" },
        imp: { s1: "fīēbam", s2: "fīēbās", s3: "fīēbat", p1: "fīēbāmus", p2: "fīēbātis", p3: "fīēbant" },
        fut: { s1: "fīam", s2: "fīēs", s3: "fīet", p1: "fīēmus", p2: "fīētis", p3: "fīent" },
        subjPres: { s1: "fīam", s2: "fīās", s3: "fīat", p1: "fīāmus", p2: "fīātis", p3: "fīant" },
        subjImp: { s1: "fierem", s2: "fierēs", s3: "fieret", p1: "fierēmus", p2: "fierētis", p3: "fierent" }
      },
      impSg: "fī", impPl: "fīte", partPres: "—", partPerf: "factus, -a, -um", partFut: "—",
      note: "Serves as the Present-system Passive of 'faciō' ('to be made / to become'). Famous from 'Fīat lūx!' (Let there be light!)."
    },
    {
      p1: "dō", p2: "dare", p3: "dedī", p4: "datum",
      en: "to give",
      level: "Intro", conj: "1", presStem: "d",
      actOv: {
        pres: { s1: "dō", s2: "dās", s3: "dat", p1: "damus", p2: "datis", p3: "dant" },
        imp: { s1: "dabam", s2: "dabās", s3: "dabat", p1: "dabāmus", p2: "dabātis", p3: "dabant" },
        fut: { s1: "dabō", s2: "dabis", s3: "dabit", p1: "dabimus", p2: "dabitis", p3: "dabunt" },
        subjImp: { s1: "darem", s2: "darēs", s3: "daret", p1: "darēmus", p2: "darētis", p3: "darent" }
      },
      passOv: {
        pres: { s1: "dor", s2: "daris", s3: "datur", p1: "damur", p2: "daminī", p3: "dantur" },
        imp: { s1: "dabar", s2: "dabāris", s3: "dabātur", p1: "dabāmur", p2: "dabāminī", p3: "dabantur" },
        fut: { s1: "dabor", s2: "daberis", s3: "dabitur", p1: "dabimur", p2: "dabiminī", p3: "dabuntur" },
        subjImp: { s1: "darer", s2: "darēris", s3: "darētur", p1: "darēmur", p2: "darēminī", p3: "darentur" }
      },
      impSg: "dā", impPl: "date", infPresPass: "darī",
      note: "Unique 1st-conjugation verb with SHORT -a- throughout (dare, damus, dabam, dabō — only 'dās' and 'dā!' have long ā) plus reduplicated perfect 'dedī'."
    },

    // =========================================================================
    // 2. 1ST CONJUGATION (-āre)
    // =========================================================================
    {
      p1: "amō", p2: "amāre", p3: "amāvī", p4: "amātum",
      en: "to love, to like",
      level: "Intro", conj: "1",
      note: "The textbook paradigm verb for the 1st Conjugation (-āre): completely regular across all 10 tenses in both Active and Passive!",
      ex: {
        pres: "Omnia vincit amor; nōs patriam amāmus.",
        imp: "Poēta puellam vehementer amābat.",
        perf: "Semper lībertātem amāvimus.",
        fut: "Tē semper amābō."
      }
    },
    { p1: "laudō", p2: "laudāre", p3: "laudāvī", p4: "laudātum", en: "to praise", level: "Intro", conj: "1" },
    { p1: "portō", p2: "portāre", p3: "portāvī", p4: "portātum", en: "to carry, to bring", level: "Intro", conj: "1" },
    { p1: "vocō", p2: "vocāre", p3: "vocāvī", p4: "vocātum", en: "to call, to summon", level: "Intro", conj: "1" },
    { p1: "parō", p2: "parāre", p3: "parāvī", p4: "parātum", en: "to prepare, to get ready", level: "Intro", conj: "1" },
    { p1: "labōrō", p2: "labōrāre", p3: "labōrāvī", p4: "labōrātum", en: "to work, to strive, to suffer", level: "Intro", conj: "1" },
    { p1: "cōgitō", p2: "cōgitāre", p3: "cōgitāvī", p4: "cōgitātum", en: "to think, to ponder", level: "Intro", conj: "1" },
    { p1: "spectō", p2: "spectāre", p3: "spectāvī", p4: "spectātum", en: "to watch, to look at", level: "Intro", conj: "1" },
    { p1: "pugnō", p2: "pugnāre", p3: "pugnāvī", p4: "pugnātum", en: "to fight", level: "Intro", conj: "1" },
    { p1: "servō", p2: "servāre", p3: "servāvī", p4: "servātum", en: "to save, to preserve, to guard", level: "Intro", conj: "1" },
    { p1: "superō", p2: "superāre", p3: "superāvī", p4: "superātum", en: "to overcome, to surpass, to defeat", level: "Intro", conj: "1" },
    { p1: "narrō", p2: "narrāre", p3: "narrāvī", p4: "narrātum", en: "to tell, to narrate", level: "Intro", conj: "1" },
    { p1: "rogō", p2: "rogāre", p3: "rogāvī", p4: "rogātum", en: "to ask, to request", level: "Intro", conj: "1" },
    { p1: "clāmō", p2: "clāmāre", p3: "clāmāvī", p4: "clāmātum", en: "to shout, to cry out", level: "Intro", conj: "1" },
    { p1: "errō", p2: "errāre", p3: "errāvī", p4: "errātum", en: "to wander, to make a mistake", level: "Intro", conj: "1", noPassive: true },
    { p1: "habitō", p2: "habitāre", p3: "habitāvī", p4: "habitātum", en: "to live, to dwell, to inhabit", level: "Intro", conj: "1" },
    { p1: "ambulō", p2: "ambulāre", p3: "ambulāvī", p4: "ambulātum", en: "to walk", level: "Intro", conj: "1", noPassive: true },
    { p1: "nāvigō", p2: "nāvigāre", p3: "nāvigāvī", p4: "nāvigātum", en: "to sail", level: "Intro", conj: "1" },
    { p1: "putō", p2: "putāre", p3: "putāvī", p4: "putātum", en: "to think, to suppose, to reckon", level: "Core", conj: "1" },
    { p1: "spērō", p2: "spērāre", p3: "spērāvī", p4: "spērātum", en: "to hope (for)", level: "Core", conj: "1" },
    { p1: "exspectō", p2: "exspectāre", p3: "exspectāvī", p4: "exspectātum", en: "to wait for, to expect", level: "Core", conj: "1" },
    { p1: "imperō", p2: "imperāre", p3: "imperāvī", p4: "imperātum", en: "to command, to order", level: "Core", conj: "1", gov: "Dat" },
    { p1: "mūtō", p2: "mūtāre", p3: "mūtāvī", p4: "mūtātum", en: "to change, to exchange", level: "Core", conj: "1" },
    { p1: "līberō", p2: "līberāre", p3: "līberāvī", p4: "līberātum", en: "to free, to liberate", level: "Core", conj: "1" },
    { p1: "occupō", p2: "occupāre", p3: "occupāvī", p4: "occupātum", en: "to seize, to occupy", level: "Core", conj: "1" },
    { p1: "nūntiō", p2: "nūntiāre", p3: "nūntiāvī", p4: "nūntiātum", en: "to announce, to report", level: "Core", conj: "1" },
    { p1: "dēmōnstrō", p2: "dēmōnstrāre", p3: "dēmōnstrāvī", p4: "dēmōnstrātum", en: "to point out, to show", level: "Core", conj: "1" },
    { p1: "appellō", p2: "appellāre", p3: "appellāvī", p4: "appellātum", en: "to call, to name, to address", level: "Core", conj: "1" },
    { p1: "cūrō", p2: "cūrāre", p3: "cūrāvī", p4: "cūrātum", en: "to care for, to attend to, to cure", level: "Core", conj: "1" },
    { p1: "dēsīderō", p2: "dēsīderāre", p3: "dēsīderāvī", p4: "dēsīderātum", en: "to long for, to miss, to desire", level: "Core", conj: "1" },
    { p1: "negō", p2: "negāre", p3: "negāvī", p4: "negātum", en: "to deny, to say that ... not", level: "Core", conj: "1" },
    { p1: "ōrō", p2: "ōrāre", p3: "ōrāvī", p4: "ōrātum", en: "to beg, to pray, to plead", level: "Core", conj: "1" },
    { p1: "fugō", p2: "fugāre", p3: "fugāvī", p4: "fugātum", en: "to put to flight, to rout", level: "Intermediate", conj: "1" },
    { p1: "stō", p2: "stāre", p3: "stetī", p4: "statum", en: "to stand", level: "Intro", conj: "1", noPassive: true },
    { p1: "iuvō", p2: "iuvāre", p3: "iūvī", p4: "iūtum", en: "to help, to aid, to please", level: "Core", conj: "1" },
    { p1: "vetō", p2: "vetāre", p3: "vetuī", p4: "vetitum", en: "to forbid, to veto", level: "Intermediate", conj: "1" },
    { p1: "existimō", p2: "existimāre", p3: "existimāvī", p4: "existimātum", en: "to judge, to consider, to think", level: "Intermediate", conj: "1" },
    { p1: "praestō", p2: "praestāre", p3: "praestitī", p4: "praestitum", en: "to excel, to provide, to show", level: "Advanced", conj: "1", gov: "Dat" },

    // =========================================================================
    // 3. 2ND CONJUGATION (-ēre)
    // =========================================================================
    {
      p1: "moneō", p2: "monēre", p3: "monuī", p4: "monitum",
      en: "to warn, to advise, to remind",
      level: "Intro", conj: "2",
      note: "The textbook paradigm verb for the 2nd Conjugation (-ēre): always keep the stem -e- before endings (moneō, monēbam, monēbō, moneam)."
    },
    { p1: "habeō", p2: "habēre", p3: "habuī", p4: "habitum", en: "to have, to hold, to consider", level: "Intro", conj: "2" },
    { p1: "videō", p2: "vidēre", p3: "vīdī", p4: "vīsum", en: "to see (passive: to seem!)", level: "Intro", conj: "2", note: "In the Passive ('videor, vidēris, vidētur...'), 'videō' almost always means 'to seem / appear'!" },
    { p1: "dēbeō", p2: "dēbēre", p3: "dēbuī", p4: "dēbitum", en: "to owe, ought, must", level: "Intro", conj: "2" },
    { p1: "teneō", p2: "tenēre", p3: "tenuī", p4: "tentum", en: "to hold, to keep, to restrain", level: "Intro", conj: "2" },
    { p1: "timeō", p2: "timēre", p3: "timuī", p4: "—", en: "to fear, to be afraid of", level: "Intro", conj: "2" },
    { p1: "doceō", p2: "docēre", p3: "docuī", p4: "doctum", en: "to teach", level: "Intro", conj: "2" },
    { p1: "moveō", p2: "movēre", p3: "mōvī", p4: "mōtum", en: "to move, to stir", level: "Intro", conj: "2" },
    { p1: "maneō", p2: "manēre", p3: "mānsī", p4: "mānsum", en: "to stay, to remain", level: "Intro", conj: "2", noPassive: true },
    { p1: "iubeō", p2: "iubēre", p3: "iussī", p4: "iussum", en: "to order, to command (+ Acc + Inf)", level: "Intro", conj: "2" },
    { p1: "respondeō", p2: "respondēre", p3: "respondī", p4: "respōnsum", en: "to answer, to reply", level: "Intro", conj: "2", gov: "Dat" },
    { p1: "sedeō", p2: "sedēre", p3: "sēdī", p4: "sessum", en: "to sit", level: "Intro", conj: "2", noPassive: true },
    { p1: "valeō", p2: "valēre", p3: "valuī", p4: "valitum", en: "to be strong / healthy ('Valē!' = Farewell!)", level: "Intro", conj: "2", noPassive: true },
    { p1: "terreō", p2: "terrēre", p3: "terruī", p4: "territum", en: "to frighten, to terrify", level: "Core", conj: "2" },
    { p1: "rīdeō", p2: "rīdēre", p3: "rīsī", p4: "rīsum", en: "to laugh, to smile", level: "Core", conj: "2" },
    { p1: "taceō", p2: "tacēre", p3: "tacuī", p4: "tacitum", en: "to be silent", level: "Core", conj: "2", noPassive: true },
    { p1: "iaceō", p2: "iacēre", p3: "iacuī", p4: "—", en: "to lie (flat / down)", level: "Core", conj: "2", noPassive: true },
    { p1: "placeō", p2: "placēre", p3: "placuī", p4: "placitum", en: "to please", level: "Core", conj: "2", noPassive: true, gov: "Dat" },
    { p1: "noceō", p2: "nocēre", p3: "nocuī", p4: "nocitum", en: "to harm, to injure", level: "Core", conj: "2", noPassive: true, gov: "Dat" },
    { p1: "pāreō", p2: "pārēre", p3: "pāruī", p4: "—", en: "to obey", level: "Core", conj: "2", noPassive: true, gov: "Dat" },
    { p1: "studeō", p2: "studēre", p3: "studuī", p4: "—", en: "to be eager for, to study", level: "Core", conj: "2", noPassive: true, gov: "Dat" },
    { p1: "persuādeō", p2: "persuādēre", p3: "persuāsī", p4: "persuāsum", en: "to persuade, to convince", level: "Core", conj: "2", gov: "Dat" },
    { p1: "augeō", p2: "augēre", p3: "auxī", p4: "auctum", en: "to increase, to enlarge", level: "Intermediate", conj: "2" },
    { p1: "dēleō", p2: "dēlēre", p3: "dēlēvī", p4: "dēlētum", en: "to destroy, to wipe out", level: "Core", conj: "2" },
    { p1: "fleō", p2: "flēre", p3: "flēvī", p4: "flētum", en: "to weep, to cry", level: "Core", conj: "2" },
    { p1: "prōhibeō", p2: "prōhibēre", p3: "prōhibuī", p4: "prōhibitum", en: "to prevent, to keep from", level: "Intermediate", conj: "2" },
    { p1: "sustineō", p2: "sustinēre", p3: "sustinuī", p4: "sustentum", en: "to hold up, to endure, to sustain", level: "Intermediate", conj: "2" },
    { p1: "careō", p2: "carēre", p3: "caruī", p4: "caritum", en: "to lack, to be without", level: "Intermediate", conj: "2", noPassive: true, gov: "Abl" },
    { p1: "gaudeō", p2: "gaudēre", p3: "gāvīsus sum", p4: "—", en: "to rejoice, to be glad (semi-deponent)", level: "Intermediate", conj: "2", noPassive: true, semiDeponent: true, pppBase: "gāvīs", note: "Semi-deponent verb: Active in the Present system ('gaudeō, gaudēbam'), Deponent/Passive form in the Perfect system ('gāvīsus sum')." },
    { p1: "audeō", p2: "audēre", p3: "ausus sum", p4: "—", en: "to dare (semi-deponent)", level: "Core", conj: "2", noPassive: true, semiDeponent: true, pppBase: "aus", note: "Semi-deponent verb: Active in Present system ('audeō'), Passive-form in Perfect system ('ausus sum'). Don't confuse with 'audiō' (to hear)!" },

    // =========================================================================
    // 4. 3RD CONJUGATION (-ere)
    // =========================================================================
    {
      p1: "dūcō", p2: "dūcere", p3: "dūxī", p4: "ductum",
      en: "to lead, to guide, to consider",
      level: "Intro", conj: "3", impSg: "dūc",
      note: "Classic 3rd-conjugation paradigm! Notice its irregular short singular imperative 'Dūc!' (one of the famous 4: Dīc, Dūc, Fac, Fer) and Future in -am, -ēs, -et."
    },
    { p1: "dīcō", p2: "dīcere", p3: "dīxī", p4: "dictum", en: "to say, to tell, to speak", level: "Intro", conj: "3", impSg: "dīc", note: "One of the 4 famous irregular imperatives: Dīc! Dūc! Fac! Fer!." },
    { p1: "agō", p2: "agere", p3: "ēgī", p4: "āctum", en: "to drive, to do, to act, to lead (life)", level: "Intro", conj: "3" },
    { p1: "mittō", p2: "mittere", p3: "mīsī", p4: "missum", en: "to send, to let go", level: "Intro", conj: "3" },
    { p1: "scrībō", p2: "scrībere", p3: "scrīpsī", p4: "scrīptum", en: "to write", level: "Intro", conj: "3" },
    { p1: "legō", p2: "legere", p3: "lēgī", p4: "lēctum", en: "to read, to choose, to gather", level: "Intro", conj: "3" },
    { p1: "pōnō", p2: "pōnere", p3: "posuī", p4: "positum", en: "to put, to place, to set", level: "Intro", conj: "3" },
    { p1: "vincō", p2: "vincere", p3: "vīcī", p4: "victum", en: "to conquer, to defeat, to win", level: "Intro", conj: "3", ex: { pres: "Omnia vincit amor.", imp: "Rōmānī hostēs vincēbant.", perf: "Vēnī, vīdī, vīcī.", fut: "Tandem vēritās vincet." } },
    { p1: "vīvō", p2: "vīvere", p3: "vīxī", p4: "vīctum", en: "to live, to be alive", level: "Intro", conj: "3", noPassive: true },
    { p1: "petō", p2: "petere", p3: "petīvī", p4: "petītum", en: "to seek, to aim at, to ask for, to attack", level: "Intro", conj: "3" },
    { p1: "currō", p2: "currere", p3: "cucurrī", p4: "cursum", en: "to run", level: "Intro", conj: "3", noPassive: true },
    { p1: "gerō", p2: "gerere", p3: "gessī", p4: "gestum", en: "to carry, to wear, to wage (war)", level: "Intro", conj: "3" },
    { p1: "discō", p2: "discere", p3: "didicī", p4: "—", en: "to learn", level: "Intro", conj: "3" },
    { p1: "relinquō", p2: "relinquere", p3: "relīquī", p4: "relictum", en: "to leave behind, to abandon", level: "Intro", conj: "3" },
    { p1: "trahō", p2: "trahere", p3: "trāxī", p4: "tractum", en: "to drag, to draw, to pull", level: "Core", conj: "3" },
    { p1: "quaerō", p2: "quaerere", p3: "quaesīvī", p4: "quaesītum", en: "to search for, to ask, to inquire", level: "Core", conj: "3" },
    { p1: "crēdō", p2: "crēdere", p3: "crēdidī", p4: "crēditum", en: "to believe, to trust", level: "Core", conj: "3", gov: "Dat" },
    { p1: "cadō", p2: "cadere", p3: "cecidī", p4: "cāsum", en: "to fall", level: "Core", conj: "3", noPassive: true },
    { p1: "caedō", p2: "caedere", p3: "cecīdī", p4: "caesum", en: "to cut down, to strike, to kill", level: "Intermediate", conj: "3" },
    { p1: "occīdō", p2: "occīdere", p3: "occīdī", p4: "occīsum", en: "to kill, to cut down", level: "Core", conj: "3" },
    { p1: "regō", p2: "regere", p3: "rēxī", p4: "rēctum", en: "to rule, to guide, to direct", level: "Core", conj: "3" },
    { p1: "intellegō", p2: "intellegere", p3: "intellēxī", p4: "intellēctum", en: "to understand, to realize", level: "Core", conj: "3" },
    { p1: "nōscō", p2: "nōscere", p3: "nōvī", p4: "nōtum", en: "to get to know (Perfect 'nōvī' = I know!)", level: "Core", conj: "3" },
    { p1: "cognōscō", p2: "cognōscere", p3: "cognōvī", p4: "cognitum", en: "to learn, to recognize (Perfect = know)", level: "Core", conj: "3" },
    { p1: "ostendō", p2: "ostendere", p3: "ostendī", p4: "ostentum", en: "to show, to display, to reveal", level: "Core", conj: "3" },
    { p1: "dēfendō", p2: "dēfendere", p3: "dēfendī", p4: "dēfēnsum", en: "to defend, to ward off", level: "Core", conj: "3" },
    { p1: "cēdō", p2: "cēdere", p3: "cessī", p4: "cessum", en: "to go, to yield, to withdraw", level: "Core", conj: "3", noPassive: true },
    { p1: "discēdō", p2: "discēdere", p3: "discessī", p4: "discessum", en: "to depart, to go away", level: "Core", conj: "3", noPassive: true },
    { p1: "trādō", p2: "trādere", p3: "trādidī", p4: "trāditum", en: "to hand over, to surrender, to hand down", level: "Core", conj: "3" },
    { p1: "reddō", p2: "reddere", p3: "reddidī", p4: "redditum", en: "to give back, to return, to render", level: "Core", conj: "3" },
    { p1: "perdō", p2: "perdere", p3: "perdidī", p4: "perditum", en: "to lose, to destroy, to ruin", level: "Core", conj: "3" },
    { p1: "cōnstituō", p2: "cōnstituere", p3: "cōnstituī", p4: "cōnstitūtum", en: "to decide, to establish, to set up", level: "Core", conj: "3" },
    { p1: "metuō", p2: "metuere", p3: "metuī", p4: "—", en: "to fear, to dread", level: "Intermediate", conj: "3" },
    { p1: "colō", p2: "colere", p3: "coluī", p4: "cultum", en: "to cultivate, to inhabit, to worship", level: "Intermediate", conj: "3" },
    { p1: "crēscō", p2: "crēscere", p3: "crēvī", p4: "crētum", en: "to grow, to increase", level: "Intermediate", conj: "3", noPassive: true },
    { p1: "emō", p2: "emere", p3: "ēmī", p4: "ēmptum", en: "to buy, to purchase", level: "Core", conj: "3" },
    { p1: "sūmō", p2: "sūmere", p3: "sūmpsī", p4: "sūmptum", en: "to take up, to assume", level: "Intermediate", conj: "3" },
    { p1: "frangō", p2: "frangere", p3: "frēgī", p4: "frāctum", en: "to break, to shatter", level: "Intermediate", conj: "3" },
    { p1: "tangō", p2: "tangere", p3: "tetigī", p4: "tāctum", en: "to touch", level: "Intermediate", conj: "3" },
    { p1: "solvō", p2: "solvere", p3: "solvī", p4: "solūtum", en: "to loosen, to untie, to pay", level: "Intermediate", conj: "3" },
    { p1: "parcō", p2: "parcere", p3: "pepercī", p4: "parsum", en: "to spare, to refrain from", level: "Intermediate", conj: "3", gov: "Dat" },
    { p1: "cōgō", p2: "cōgere", p3: "coēgī", p4: "coāctum", en: "to compel, to force, to gather", level: "Intermediate", conj: "3" },
    { p1: "canō", p2: "canere", p3: "cecinī", p4: "cantum", en: "to sing, to chant ('Arma virumque canō!')", level: "Core", conj: "3" },
    { p1: "bibō", p2: "bibere", p3: "bibī", p4: "—", en: "to drink", level: "Intro", conj: "3" },
    { p1: "tollō", p2: "tollere", p3: "sustulī", p4: "sublātum", en: "to lift up, to raise, to remove", level: "Advanced", conj: "3" },
    { p1: "vertō", p2: "vertere", p3: "vertī", p4: "versum", en: "to turn", level: "Intermediate", conj: "3" },
    { p1: "claudō", p2: "claudere", p3: "clausī", p4: "clausum", en: "to close, to shut, to enclose", level: "Core", conj: "3" },
    { p1: "dīvidō", p2: "dīvidere", p3: "dīvīsī", p4: "dīvīsum", en: "to divide, to separate", level: "Core", conj: "3" },
    { p1: "premō", p2: "premere", p3: "pressī", p4: "pressum", en: "to press, to overwhelm, to pursue", level: "Advanced", conj: "3" },
    { p1: "statuō", p2: "statuere", p3: "statuī", p4: "statūtum", en: "to set up, to decide, to determine", level: "Advanced", conj: "3" },

    // =========================================================================
    // 5. 3RD -IŌ CONJUGATION (-iō, -ere)
    // =========================================================================
    {
      p1: "capiō", p2: "capere", p3: "cēpī", p4: "captum",
      en: "to take, to capture, to seize",
      level: "Intro", conj: "3io",
      note: "Textbook 3rd -iō verb: behaves like 4th conjugation in Imperfect, Future, and Subjunctive (-iēbam, -iam, -iam), but keeps short -e- in Infinitive (capere) and Imperative (Cape!)."
    },
    { p1: "faciō", p2: "facere", p3: "fēcī", p4: "factum", en: "to make, to do", level: "Intro", conj: "3io", impSg: "fac", note: "Irregular singular imperative 'Fac!' (Dīc, Dūc, Fac, Fer). For the Present-system Passive of 'faciō', Latin uses 'fīō, fierī' instead!" },
    { p1: "fugiō", p2: "fugere", p3: "fūgī", p4: "fugitum", en: "to flee, to run away from", level: "Intro", conj: "3io", noPassive: true },
    { p1: "iaciō", p2: "iacere", p3: "iēcī", p4: "iactum", en: "to throw, to hurl, to cast", level: "Core", conj: "3io" },
    { p1: "accipiō", p2: "accipere", p3: "accēpī", p4: "acceptum", en: "to receive, to accept, to welcome", level: "Core", conj: "3io" },
    { p1: "incipiō", p2: "incipere", p3: "incēpī", p4: "inceptum", en: "to begin, to undertake", level: "Core", conj: "3io" },
    { p1: "interficiō", p2: "interficere", p3: "interfēcī", p4: "interfectum", en: "to kill, to slay", level: "Core", conj: "3io" },
    { p1: "cōnficiō", p2: "cōnficere", p3: "cōnfēcī", p4: "cōnfectum", en: "to finish, to accomplish, to exhaust", level: "Intermediate", conj: "3io" },
    { p1: "cōnspiciō", p2: "cōnspicere", p3: "cōnspexī", p4: "cōnspectum", en: "to catch sight of, to observe", level: "Intermediate", conj: "3io" },
    { p1: "cupiō", p2: "cupere", p3: "cupīvī", p4: "cupītum", en: "to desire, to wish for", level: "Core", conj: "3io" },
    { p1: "rapiō", p2: "rapere", p3: "rapuī", p4: "raptum", en: "to seize, to snatch, to carry off", level: "Intermediate", conj: "3io" },
    { p1: "aspiciō", p2: "aspicere", p3: "aspexī", p4: "aspectum", en: "to look at, to behold", level: "Intermediate", conj: "3io" },

    // =========================================================================
    // 6. 4TH CONJUGATION (-īre)
    // =========================================================================
    {
      p1: "audiō", p2: "audīre", p3: "audīvī", p4: "audītum",
      en: "to hear, to listen to",
      level: "Intro", conj: "4",
      note: "The textbook paradigm verb for the 4th Conjugation (-īre): retains long -ī- in audīs, audīmus, audītis, audīre, and imperative Audī! Audīte!."
    },
    { p1: "veniō", p2: "venīre", p3: "vēnī", p4: "ventum", en: "to come", level: "Intro", conj: "4", noPassive: true },
    { p1: "inveniō", p2: "invenīre", p3: "invēnī", p4: "inventum", en: "to find, to discover, to invent", level: "Intro", conj: "4" },
    { p1: "sciō", p2: "scīre", p3: "scīvī", p4: "scītum", en: "to know (a fact / how to)", level: "Intro", conj: "4" },
    { p1: "nesciō", p2: "nescīre", p3: "nescīvī", p4: "nescītum", en: "not to know, to be ignorant of", level: "Core", conj: "4" },
    { p1: "sentiō", p2: "sentīre", p3: "sēnsī", p4: "sēnsum", en: "to feel, to perceive, to think", level: "Intro", conj: "4" },
    { p1: "dormiō", p2: "dormīre", p3: "dormīvī", p4: "dormītum", en: "to sleep", level: "Intro", conj: "4", noPassive: true },
    { p1: "aperiō", p2: "aperīre", p3: "aperuī", p4: "apertum", en: "to open, to uncover, to reveal", level: "Core", conj: "4" },
    { p1: "reperiō", p2: "reperīre", p3: "repperī", p4: "repertum", en: "to find, to discover", level: "Intermediate", conj: "4" },
    { p1: "mūniō", p2: "mūnīre", p3: "mūnīvī", p4: "mūnītum", en: "to fortify, to build (a road)", level: "Core", conj: "4" },
    { p1: "pūniō", p2: "pūnīre", p3: "pūnīvī", p4: "pūnītum", en: "to punish", level: "Core", conj: "4" },
    { p1: "impediō", p2: "impedīre", p3: "impedīvī", p4: "impedītum", en: "to hinder, to obstruct", level: "Intermediate", conj: "4" },
    { p1: "fīniō", p2: "fīnīre", p3: "fīnīvī", p4: "fīnītum", en: "to finish, to limit, to bound", level: "Core", conj: "4" },
    { p1: "custōdiō", p2: "custōdīre", p3: "custōdīvī", p4: "custōdītum", en: "to guard, to watch over", level: "Core", conj: "4" },
    { p1: "vinciō", p2: "vincīre", p3: "vīnxī", p4: "vīnctum", en: "to bind, to tie up", level: "Advanced", conj: "4" },
    { p1: "serviō", p2: "servīre", p3: "servīvī", p4: "servītum", en: "to serve, to be a slave to", level: "Core", conj: "4", noPassive: true, gov: "Dat" },

    // =========================================================================
    // 7. DEPONENT VERBS (Passive forms, Active meaning!)
    // =========================================================================
    { p1: "loquor", p2: "loquī", p3: "locūtus sum", en: "to speak, to talk", level: "Intro", conj: "3", deponent: true },
    { p1: "sequor", p2: "sequī", p3: "secūtus sum", en: "to follow", level: "Intro", conj: "3", deponent: true },
    { p1: "cōnor", p2: "cōnārī", p3: "cōnātus sum", en: "to try, to attempt", level: "Intro", conj: "1", deponent: true },
    { p1: "hortor", p2: "hortārī", p3: "hortātus sum", en: "to urge, to encourage", level: "Core", conj: "1", deponent: true },
    { p1: "mīror", p2: "mīrārī", p3: "mīrātus sum", en: "to wonder at, to admire", level: "Core", conj: "1", deponent: true },
    { p1: "arbitror", p2: "arbitrārī", p3: "arbitrātus sum", en: "to think, to judge, to consider", level: "Intermediate", conj: "1", deponent: true },
    { p1: "vereor", p2: "verērī", p3: "veritus sum", en: "to fear, to respect, to revere", level: "Core", conj: "2", deponent: true },
    { p1: "polliceor", p2: "pollicērī", p3: "pollicitus sum", en: "to promise", level: "Core", conj: "2", deponent: true },
    { p1: "fateor", p2: "fatērī", p3: "fassus sum", en: "to confess, to admit", level: "Intermediate", conj: "2", deponent: true },
    { p1: "patior", p2: "patī", p3: "passus sum", en: "to suffer, to endure, to allow", level: "Core", conj: "3io", deponent: true },
    { p1: "morior", p2: "morī", p3: "mortuus sum", en: "to die", level: "Core", conj: "3io", deponent: true, partFut: "moritūrus, -a, -um" },
    { p1: "prōgredior", p2: "prōgredī", p3: "prōgressus sum", en: "to advance, to march forward", level: "Core", conj: "3io", deponent: true },
    { p1: "ūtor", p2: "ūtī", p3: "ūsus sum", en: "to use, to enjoy, to experience", level: "Core", conj: "3", deponent: true, gov: "Abl", note: "One of the famous PUFF-V deponents taking the ABLATIVE for its direct object (potior, ūtor, fruor, fungor, vēscor): 'Gladiō ūtor' (I use a sword)." },
    { p1: "fruor", p2: "fruī", p3: "frūctus sum", en: "to enjoy (+ Ablative)", level: "Intermediate", conj: "3", deponent: true, gov: "Abl" },
    { p1: "proficīscor", p2: "proficīscī", p3: "profectus sum", en: "to set out, to depart", level: "Core", conj: "3", deponent: true },
    { p1: "nāscor", p2: "nāscī", p3: "nātus sum", en: "to be born, to arise", level: "Core", conj: "3", deponent: true },
    { p1: "oblīvīscor", p2: "oblīvīscī", p3: "oblītus sum", en: "to forget (+ Genitive)", level: "Intermediate", conj: "3", deponent: true, gov: "Gen" },
    { p1: "queror", p2: "querī", p3: "questus sum", en: "to complain, to lament", level: "Intermediate", conj: "3", deponent: true },
    { p1: "orior", p2: "orīrī", p3: "ortus sum", en: "to rise, to arise, to begin", level: "Intermediate", conj: "4", deponent: true, partFut: "oritūrus, -a, -um", passOv: { pres: { s1: "orior", s2: "oreris", s3: "oritur", p1: "orimur", p2: "oriminī", p3: "oriuntur" } } },
    { p1: "experior", p2: "experīrī", p3: "expertus sum", en: "to test, to try, to experience", level: "Advanced", conj: "4", deponent: true }
  ];

  global.LATIN_VERBS = VERBS;
})(typeof window !== "undefined" ? window : globalThis);
