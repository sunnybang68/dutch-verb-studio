/**
 * Curated Dutch Vocabulary Lists by CEFR Level (A1–B2) and Theme
 * Every noun includes:
 *  - art:    "de" | "het"
 *  - word:   singular Dutch noun
 *  - plural: Dutch plural with "de " (or null if uncountable/singular-only)
 *  - pluralNote?: optional short note (e.g. "uncountable", "irregular plural")
 *  - en:     English translation
 *  - level:  "A1" | "A2" | "B1" | "B2"
 *  - theme:  theme ID
 */
(function (global) {
  "use strict";

  const THEMES = [
    { id: "produce", label: "Fruits & Vegetables", nl: "Groente & Fruit" },
    { id: "household", label: "Household & Home", nl: "Huis & Huishouden" },
    { id: "food", label: "Food & Dining", nl: "Eten & Drinken" },
    { id: "office", label: "Office & Work", nl: "Kantoor & Werk" },
    { id: "travel", label: "Travel & Transport", nl: "Reizen & Verkeer" },
    { id: "health", label: "Health & Body", nl: "Gezondheid & Lichaam" },
    { id: "nature", label: "Nature & Weather", nl: "Natuur & Weer" },
    { id: "politics", label: "Society & Politics", nl: "Maatschappij & Politiek" },
    { id: "tech", label: "Media & Tech", nl: "Media & Technologie" },
    { id: "daily", label: "Daily Life & Time", nl: "Dagelijks Leven & Tijd" }
  ];

  const VOCAB = [
    // =========================================================================
    // 1. FRUITS & VEGETABLES (Groente & Fruit)
    // =========================================================================
    { art: "het", word: "fruit", plural: null, pluralNote: "uncountable", en: "fruit (category)", level: "A1", theme: "produce" },
    { art: "de", word: "groente", plural: "de groenten", en: "vegetable", level: "A1", theme: "produce" },
    { art: "de", word: "appel", plural: "de appels", en: "apple", level: "A1", theme: "produce" },
    { art: "de", word: "banaan", plural: "de bananen", en: "banana", level: "A1", theme: "produce" },
    { art: "de", word: "peer", plural: "de peren", en: "pear", level: "A1", theme: "produce" },
    { art: "de", word: "sinaasappel", plural: "de sinaasappels", en: "orange", level: "A1", theme: "produce" },
    { art: "de", word: "citroen", plural: "de citroenen", en: "lemon", level: "A1", theme: "produce" },
    { art: "de", word: "aardbei", plural: "de aardbeien", en: "strawberry", level: "A1", theme: "produce" },
    { art: "de", word: "druif", plural: "de druiven", en: "grape", level: "A1", theme: "produce" },
    { art: "de", word: "kers", plural: "de kersen", en: "cherry", level: "A2", theme: "produce" },
    { art: "de", word: "perzik", plural: "de perziken", en: "peach", level: "A2", theme: "produce" },
    { art: "de", word: "pruim", plural: "de pruimen", en: "plum", level: "A2", theme: "produce" },
    { art: "de", word: "meloen", plural: "de meloenen", en: "melon", level: "A2", theme: "produce" },
    { art: "de", word: "ananas", plural: "de ananassen", en: "pineapple", level: "A2", theme: "produce" },
    { art: "de", word: "mango", plural: "de mango's", en: "mango", level: "A2", theme: "produce" },
    { art: "de", word: "avocado", plural: "de avocado's", en: "avocado", level: "A2", theme: "produce" },
    { art: "de", word: "tomaat", plural: "de tomaten", en: "tomato", level: "A1", theme: "produce" },
    { art: "de", word: "aardappel", plural: "de aardappels / aardappelen", en: "potato", level: "A1", theme: "produce" },
    { art: "de", word: "ui", plural: "de uien", en: "onion", level: "A1", theme: "produce" },
    { art: "de", word: "wortel", plural: "de wortels", en: "carrot", level: "A1", theme: "produce" },
    { art: "de", word: "komkommer", plural: "de komkommers", en: "cucumber", level: "A1", theme: "produce" },
    { art: "de", word: "paprika", plural: "de paprika's", en: "bell pepper", level: "A1", theme: "produce" },
    { art: "de", word: "sla", plural: null, pluralNote: "uncountable", en: "lettuce", level: "A1", theme: "produce" },
    { art: "de", word: "bloemkool", plural: "de bloemkolen", en: "cauliflower", level: "A2", theme: "produce" },
    { art: "de", word: "broccoli", plural: null, pluralNote: "uncountable", en: "broccoli", level: "A2", theme: "produce" },
    { art: "de", word: "spinazie", plural: null, pluralNote: "uncountable", en: "spinach", level: "A2", theme: "produce" },
    { art: "de", word: "champignon", plural: "de champignons", en: "mushroom", level: "A2", theme: "produce" },
    { art: "de", word: "courgette", plural: "de courgettes", en: "zucchini / courgette", level: "A2", theme: "produce" },
    { art: "de", word: "aubergine", plural: "de aubergines", en: "eggplant / aubergine", level: "B1", theme: "produce" },
    { art: "de", word: "prei", plural: "de preien", en: "leek", level: "B1", theme: "produce" },
    { art: "de", word: "boon", plural: "de bonen", en: "bean", level: "A2", theme: "produce" },
    { art: "de", word: "erwt", plural: "de erwten", en: "pea", level: "B1", theme: "produce" },
    { art: "de", word: "knoflook", plural: null, pluralNote: "uncountable", en: "garlic", level: "A2", theme: "produce" },

    // =========================================================================
    // 2. HOUSEHOLD & HOME (Huis & Huishouden)
    // =========================================================================
    { art: "het", word: "huis", plural: "de huizen", en: "house", level: "A1", theme: "household" },
    { art: "de", word: "woning", plural: "de woningen", en: "home / residence", level: "A2", theme: "household" },
    { art: "het", word: "appartement", plural: "de appartementen", en: "apartment", level: "A1", theme: "household" },
    { art: "de", word: "kamer", plural: "de kamers", en: "room", level: "A1", theme: "household" },
    { art: "de", word: "woonkamer", plural: "de woonkamers", en: "living room", level: "A1", theme: "household" },
    { art: "de", word: "slaapkamer", plural: "de slaapkamers", en: "bedroom", level: "A1", theme: "household" },
    { art: "de", word: "keuken", plural: "de keukens", en: "kitchen", level: "A1", theme: "household" },
    { art: "de", word: "badkamer", plural: "de badkamers", en: "bathroom", level: "A1", theme: "household" },
    { art: "de", word: "tuin", plural: "de tuinen", en: "garden / yard", level: "A1", theme: "household" },
    { art: "het", word: "balkon", plural: "de balkons", en: "balcony", level: "A2", theme: "household" },
    { art: "het", word: "dak", plural: "de daken", pluralNote: "short a → long aa", en: "roof", level: "A2", theme: "household" },
    { art: "het", word: "raam", plural: "de ramen", en: "window", level: "A1", theme: "household" },
    { art: "de", word: "deur", plural: "de deuren", en: "door", level: "A1", theme: "household" },
    { art: "de", word: "trap", plural: "de trappen", en: "stairs / staircase", level: "A1", theme: "household" },
    { art: "de", word: "tafel", plural: "de tafels", en: "table", level: "A1", theme: "household" },
    { art: "de", word: "stoel", plural: "de stoelen", en: "chair", level: "A1", theme: "household" },
    { art: "de", word: "bank", plural: "de banken", en: "couch / sofa (also: bank)", level: "A1", theme: "household" },
    { art: "het", word: "bed", plural: "de bedden", en: "bed", level: "A1", theme: "household" },
    { art: "de", word: "kast", plural: "de kasten", en: "cupboard / closet / wardrobe", level: "A1", theme: "household" },
    { art: "de", word: "lamp", plural: "de lampen", en: "lamp / light", level: "A1", theme: "household" },
    { art: "de", word: "spiegel", plural: "de spiegels", en: "mirror", level: "A2", theme: "household" },
    { art: "het", word: "gordijn", plural: "de gordijnen", en: "curtain", level: "A2", theme: "household" },
    { art: "het", word: "tapijt", plural: "de tapijten", en: "carpet / rug", level: "A2", theme: "household" },
    { art: "de", word: "koelkast", plural: "de koelkasten", en: "fridge / refrigerator", level: "A1", theme: "household" },
    { art: "de", word: "wasmachine", plural: "de wasmachines", en: "washing machine", level: "A2", theme: "household" },
    { art: "de", word: "stofzuiger", plural: "de stofzuigers", en: "vacuum cleaner", level: "A2", theme: "household" },
    { art: "de", word: "sleutel", plural: "de sleutels", en: "key", level: "A1", theme: "household" },
    { art: "het", word: "afval", plural: null, pluralNote: "uncountable", en: "trash / waste", level: "A2", theme: "household" },
    { art: "de", word: "huur", plural: null, pluralNote: "usually singular", en: "rent", level: "A2", theme: "household" },
    { art: "de", word: "hypotheek", plural: "de hypotheken", en: "mortgage", level: "B1", theme: "household" },

    // =========================================================================
    // 3. FOOD & DINING (Eten & Drinken)
    // =========================================================================
    { art: "het", word: "brood", plural: "de broden", en: "bread / loaf", level: "A1", theme: "food" },
    { art: "het", word: "broodje", plural: "de broodjes", pluralNote: "diminutive → het", en: "bread roll / sandwich", level: "A1", theme: "food" },
    { art: "de", word: "kaas", plural: "de kazen", en: "cheese", level: "A1", theme: "food" },
    { art: "de", word: "boter", plural: null, pluralNote: "uncountable", en: "butter", level: "A1", theme: "food" },
    { art: "het", word: "ei", plural: "de eieren", pluralNote: "irregular -eren", en: "egg", level: "A1", theme: "food" },
    { art: "de", word: "melk", plural: null, pluralNote: "uncountable", en: "milk", level: "A1", theme: "food" },
    { art: "het", word: "water", plural: null, pluralNote: "uncountable", en: "water", level: "A1", theme: "food" },
    { art: "de", word: "koffie", plural: null, pluralNote: "uncountable", en: "coffee", level: "A1", theme: "food" },
    { art: "de", word: "thee", plural: null, pluralNote: "uncountable", en: "tea", level: "A1", theme: "food" },
    { art: "het", word: "bier", plural: "de bieren", en: "beer", level: "A1", theme: "food" },
    { art: "de", word: "wijn", plural: "de wijnen", en: "wine", level: "A1", theme: "food" },
    { art: "de", word: "soep", plural: "de soepen", en: "soup", level: "A1", theme: "food" },
    { art: "het", word: "vlees", plural: null, pluralNote: "uncountable", en: "meat", level: "A1", theme: "food" },
    { art: "de", word: "vis", plural: "de vissen", en: "fish", level: "A1", theme: "food" },
    { art: "de", word: "kip", plural: "de kippen", en: "chicken", level: "A1", theme: "food" },
    { art: "de", word: "rijst", plural: null, pluralNote: "uncountable", en: "rice", level: "A1", theme: "food" },
    { art: "het", word: "ontbijt", plural: "de ontbijten", en: "breakfast", level: "A1", theme: "food" },
    { art: "de", word: "lunch", plural: "de lunches", en: "lunch", level: "A1", theme: "food" },
    { art: "het", word: "avondeten", plural: null, pluralNote: "uncountable", en: "dinner / evening meal", level: "A1", theme: "food" },
    { art: "het", word: "bord", plural: "de borden", en: "plate", level: "A1", theme: "food" },
    { art: "het", word: "glas", plural: "de glazen", pluralNote: "short a → long aa", en: "glass", level: "A1", theme: "food" },
    { art: "het", word: "kopje", plural: "de kopjes", pluralNote: "diminutive → het", en: "cup (coffee/tea)", level: "A1", theme: "food" },
    { art: "het", word: "mes", plural: "de messen", en: "knife", level: "A1", theme: "food" },
    { art: "de", word: "vork", plural: "de vorken", en: "fork", level: "A1", theme: "food" },
    { art: "de", word: "lepel", plural: "de lepels", en: "spoon", level: "A1", theme: "food" },
    { art: "de", word: "rekening", plural: "de rekeningen", en: "bill / check / account", level: "A1", theme: "food" },

    // =========================================================================
    // 4. OFFICE & WORK (Kantoor & Werk)
    // =========================================================================
    { art: "het", word: "kantoor", plural: "de kantoren", en: "office", level: "A1", theme: "office" },
    { art: "het", word: "werk", plural: null, pluralNote: "uncountable", en: "work", level: "A1", theme: "office" },
    { art: "de", word: "baan", plural: "de banen", en: "job", level: "A1", theme: "office" },
    { art: "het", word: "beroep", plural: "de beroepen", en: "profession / occupation", level: "A2", theme: "office" },
    { art: "de", word: "collega", plural: "de collega's", en: "colleague / coworker", level: "A1", theme: "office" },
    { art: "de", word: "baas", plural: "de bazen", en: "boss", level: "A2", theme: "office" },
    { art: "de", word: "werknemer", plural: "de werknemers", en: "employee", level: "B1", theme: "office" },
    { art: "de", word: "werkgever", plural: "de werkgevers", en: "employer", level: "B1", theme: "office" },
    { art: "het", word: "bedrijf", plural: "de bedrijven", en: "company / business", level: "A2", theme: "office" },
    { art: "het", word: "bureau", plural: "de bureaus", en: "desk / agency", level: "A2", theme: "office" },
    { art: "de", word: "vergadering", plural: "de vergaderingen", en: "meeting", level: "A2", theme: "office" },
    { art: "de", word: "afspraak", plural: "de afspraken", en: "appointment / agreement", level: "A1", theme: "office" },
    { art: "de", word: "agenda", plural: "de agenda's", en: "calendar / schedule", level: "A1", theme: "office" },
    { art: "de", word: "taak", plural: "de taken", en: "task / duty", level: "A2", theme: "office" },
    { art: "het", word: "project", plural: "de projecten", en: "project", level: "A2", theme: "office" },
    { art: "het", word: "verslag", plural: "de verslagen", en: "report / minutes", level: "B1", theme: "office" },
    { art: "het", word: "contract", plural: "de contracten", en: "contract", level: "A2", theme: "office" },
    { art: "het", word: "salaris", plural: "de salarissen", en: "salary", level: "A2", theme: "office" },
    { art: "de", word: "sollicitatie", plural: "de sollicitaties", en: "job application", level: "B1", theme: "office" },
    { art: "het", word: "gesprek", plural: "de gesprekken", en: "conversation / interview", level: "A2", theme: "office" },
    { art: "de", word: "pauze", plural: "de pauzes", en: "break", level: "A1", theme: "office" },
    { art: "de", word: "vakantie", plural: "de vakanties", en: "vacation / holiday", level: "A1", theme: "office" },
    { art: "de", word: "opleiding", plural: "de opleidingen", en: "education / training", level: "A2", theme: "office" },
    { art: "de", word: "ervaring", plural: "de ervaringen", en: "experience", level: "A2", theme: "office" },
    { art: "de", word: "promotie", plural: "de promoties", en: "promotion", level: "B1", theme: "office" },
    { art: "het", word: "ontslag", plural: "de ontslagen", en: "dismissal / resignation", level: "B2", theme: "office" },
    { art: "de", word: "loonsverhoging", plural: "de loonsverhogingen", en: "pay raise", level: "B2", theme: "office" },

    // =========================================================================
    // 5. TRAVEL & TRANSPORT (Reizen & Verkeer)
    // =========================================================================
    { art: "de", word: "fiets", plural: "de fietsen", en: "bicycle", level: "A1", theme: "travel" },
    { art: "het", word: "fietspad", plural: "de fietspaden", pluralNote: "short a → long aa", en: "bike path", level: "A1", theme: "travel" },
    { art: "de", word: "trein", plural: "de treinen", en: "train", level: "A1", theme: "travel" },
    { art: "het", word: "station", plural: "de stations", en: "train station", level: "A1", theme: "travel" },
    { art: "het", word: "perron", plural: "de perrons", en: "platform", level: "A2", theme: "travel" },
    { art: "het", word: "spoor", plural: "de sporen", en: "track / platform track", level: "A2", theme: "travel" },
    { art: "de", word: "bus", plural: "de bussen", en: "bus", level: "A1", theme: "travel" },
    { art: "de", word: "tram", plural: "de trams", en: "tram / streetcar", level: "A1", theme: "travel" },
    { art: "de", word: "auto", plural: "de auto's", en: "car", level: "A1", theme: "travel" },
    { art: "het", word: "vliegtuig", plural: "de vliegtuigen", en: "airplane", level: "A1", theme: "travel" },
    { art: "het", word: "vliegveld", plural: "de vliegvelden", en: "airport", level: "A2", theme: "travel" },
    { art: "het", word: "kaartje", plural: "de kaartjes", pluralNote: "diminutive → het", en: "ticket", level: "A1", theme: "travel" },
    { art: "het", word: "paspoort", plural: "de paspoorten", en: "passport", level: "A1", theme: "travel" },
    { art: "de", word: "koffer", plural: "de koffers", en: "suitcase", level: "A1", theme: "travel" },
    { art: "de", word: "vertraging", plural: "de vertragingen", en: "delay", level: "A2", theme: "travel" },
    { art: "de", word: "file", plural: "de files", en: "traffic jam", level: "A2", theme: "travel" },
    { art: "de", word: "snelweg", plural: "de snelwegen", pluralNote: "short e → long ee", en: "highway / motorway", level: "A2", theme: "travel" },
    { art: "het", word: "kruispunt", plural: "de kruispunten", en: "intersection / crossroads", level: "B1", theme: "travel" },
    { art: "het", word: "stoplicht", plural: "de stoplichten", en: "traffic light", level: "A2", theme: "travel" },
    { art: "de", word: "brug", plural: "de bruggen", en: "bridge", level: "A1", theme: "travel" },
    { art: "de", word: "gracht", plural: "de grachten", en: "canal (city canal)", level: "A2", theme: "travel" },
    { art: "de", word: "bestemming", plural: "de bestemmingen", en: "destination", level: "B1", theme: "travel" },

    // =========================================================================
    // 6. HEALTH & BODY (Gezondheid & Lichaam)
    // =========================================================================
    { art: "het", word: "lichaam", plural: "de lichamen", en: "body", level: "A2", theme: "health" },
    { art: "het", word: "hoofd", plural: "de hoofden", en: "head", level: "A1", theme: "health" },
    { art: "het", word: "oog", plural: "de ogen", en: "eye", level: "A1", theme: "health" },
    { art: "het", word: "oor", plural: "de oren", en: "ear", level: "A1", theme: "health" },
    { art: "de", word: "neus", plural: "de neuzen", en: "nose", level: "A1", theme: "health" },
    { art: "de", word: "mond", plural: "de monden", en: "mouth", level: "A1", theme: "health" },
    { art: "de", word: "tand", plural: "de tanden", en: "tooth", level: "A1", theme: "health" },
    { art: "de", word: "keel", plural: "de kelen", en: "throat", level: "A2", theme: "health" },
    { art: "het", word: "hart", plural: "de harten", en: "heart", level: "A2", theme: "health" },
    { art: "de", word: "rug", plural: "de ruggen", en: "back", level: "A1", theme: "health" },
    { art: "de", word: "arm", plural: "de armen", en: "arm", level: "A1", theme: "health" },
    { art: "de", word: "hand", plural: "de handen", en: "hand", level: "A1", theme: "health" },
    { art: "het", word: "been", plural: "de benen", en: "leg", level: "A1", theme: "health" },
    { art: "de", word: "voet", plural: "de voeten", en: "foot", level: "A1", theme: "health" },
    { art: "de", word: "huisarts", plural: "de huisartsen", en: "GP / family doctor", level: "A1", theme: "health" },
    { art: "het", word: "ziekenhuis", plural: "de ziekenhuizen", en: "hospital", level: "A1", theme: "health" },
    { art: "de", word: "apotheek", plural: "de apotheken", en: "pharmacy", level: "A1", theme: "health" },
    { art: "het", word: "medicijn", plural: "de medicijnen", en: "medicine", level: "A2", theme: "health" },
    { art: "het", word: "recept", plural: "de recepten", en: "prescription (also: recipe)", level: "A2", theme: "health" },
    { art: "de", word: "koorts", plural: null, pluralNote: "usually singular", en: "fever", level: "A2", theme: "health" },
    { art: "de", word: "pijn", plural: "de pijnen", en: "pain / ache", level: "A1", theme: "health" },
    { art: "de", word: "verkoudheid", plural: "de verkoudheden", en: "common cold", level: "A2", theme: "health" },
    { art: "de", word: "verzekering", plural: "de verzekeringen", en: "insurance", level: "B1", theme: "health" },

    // =========================================================================
    // 7. NATURE & WEATHER (Natuur & Weer)
    // =========================================================================
    { art: "het", word: "weer", plural: null, pluralNote: "uncountable", en: "weather", level: "A1", theme: "nature" },
    { art: "de", word: "zon", plural: "de zonnen", en: "sun", level: "A1", theme: "nature" },
    { art: "de", word: "regen", plural: null, pluralNote: "uncountable", en: "rain", level: "A1", theme: "nature" },
    { art: "de", word: "wind", plural: "de winden", en: "wind", level: "A1", theme: "nature" },
    { art: "de", word: "wolk", plural: "de wolken", en: "cloud", level: "A2", theme: "nature" },
    { art: "de", word: "sneeuw", plural: null, pluralNote: "uncountable", en: "snow", level: "A1", theme: "nature" },
    { art: "de", word: "storm", plural: "de stormen", en: "storm", level: "A2", theme: "nature" },
    { art: "de", word: "temperatuur", plural: "de temperaturen", en: "temperature", level: "A2", theme: "nature" },
    { art: "de", word: "boom", plural: "de bomen", en: "tree", level: "A1", theme: "nature" },
    { art: "de", word: "bloem", plural: "de bloemen", en: "flower", level: "A1", theme: "nature" },
    { art: "het", word: "blad", plural: "de bladeren", pluralNote: "irregular -eren (leaves)", en: "leaf", level: "A2", theme: "nature" },
    { art: "het", word: "bos", plural: "de bossen", en: "forest / woods", level: "A2", theme: "nature" },
    { art: "het", word: "park", plural: "de parken", en: "park", level: "A1", theme: "nature" },
    { art: "de", word: "zee", plural: "de zeeën", en: "sea", level: "A1", theme: "nature" },
    { art: "het", word: "strand", plural: "de stranden", en: "beach", level: "A1", theme: "nature" },
    { art: "de", word: "rivier", plural: "de rivieren", en: "river", level: "A2", theme: "nature" },
    { art: "de", word: "berg", plural: "de bergen", en: "mountain", level: "A2", theme: "nature" },
    { art: "het", word: "eiland", plural: "de eilanden", en: "island", level: "A2", theme: "nature" },
    { art: "het", word: "klimaat", plural: "de klimaten", en: "climate", level: "B1", theme: "nature" },
    { art: "het", word: "milieu", plural: "de milieus", en: "environment", level: "B1", theme: "nature" },

    // =========================================================================
    // 8. SOCIETY & POLITICS (Maatschappij & Politiek)
    // =========================================================================
    { art: "de", word: "politiek", plural: null, pluralNote: "uncountable", en: "politics", level: "B1", theme: "politics" },
    { art: "de", word: "overheid", plural: "de overheden", en: "government / state authority", level: "B1", theme: "politics" },
    { art: "de", word: "regering", plural: "de regeringen", en: "government / administration", level: "B1", theme: "politics" },
    { art: "het", word: "parlement", plural: "de parlementen", en: "parliament", level: "B1", theme: "politics" },
    { art: "de", word: "Tweede Kamer", plural: null, pluralNote: "proper noun", en: "House of Representatives (NL)", level: "B1", theme: "politics" },
    { art: "het", word: "kabinet", plural: "de kabinetten", en: "cabinet (ministers)", level: "B1", theme: "politics" },
    { art: "de", word: "minister", plural: "de ministers", en: "minister", level: "B1", theme: "politics" },
    { art: "de", word: "premier", plural: "de premiers", en: "prime minister", level: "B1", theme: "politics" },
    { art: "de", word: "partij", plural: "de partijen", en: "political party", level: "B1", theme: "politics" },
    { art: "de", word: "coalitie", plural: "de coalities", en: "coalition", level: "B2", theme: "politics" },
    { art: "de", word: "oppositie", plural: "de opposities", en: "opposition", level: "B2", theme: "politics" },
    { art: "de", word: "verkiezing", plural: "de verkiezingen", en: "election", level: "B1", theme: "politics" },
    { art: "de", word: "stem", plural: "de stemmen", en: "vote (also: voice)", level: "A2", theme: "politics" },
    { art: "de", word: "kiezer", plural: "de kiezers", en: "voter", level: "B1", theme: "politics" },
    { art: "de", word: "burger", plural: "de burgers", en: "citizen", level: "B1", theme: "politics" },
    { art: "de", word: "wet", plural: "de wetten", en: "law", level: "B1", theme: "politics" },
    { art: "het", word: "wetsvoorstel", plural: "de wetsvoorstellen", en: "bill / legislative proposal", level: "B2", theme: "politics" },
    { art: "het", word: "beleid", plural: null, pluralNote: "uncountable", en: "policy", level: "B2", theme: "politics" },
    { art: "het", word: "debat", plural: "de debatten", en: "debate", level: "B1", theme: "politics" },
    { art: "de", word: "begroting", plural: "de begrotingen", en: "budget (national/municipal)", level: "B2", theme: "politics" },
    { art: "de", word: "belasting", plural: "de belastingen", en: "tax", level: "A2", theme: "politics" },
    { art: "de", word: "gemeente", plural: "de gemeenten / gemeentes", en: "municipality / city council", level: "A2", theme: "politics" },
    { art: "de", word: "burgemeester", plural: "de burgemeesters", en: "mayor", level: "B1", theme: "politics" },
    { art: "de", word: "democratie", plural: "de democratieën", en: "democracy", level: "B1", theme: "politics" },
    { art: "de", word: "grondwet", plural: "de grondwetten", en: "constitution", level: "B2", theme: "politics" },
    { art: "het", word: "recht", plural: "de rechten", en: "right / law", level: "B1", theme: "politics" },
    { art: "de", word: "samenleving", plural: "de samenlevingen", en: "society", level: "B1", theme: "politics" },
    { art: "de", word: "vrijheid", plural: "de vrijheden", en: "freedom / liberty", level: "B1", theme: "politics" },

    // =========================================================================
    // 9. MEDIA & TECH (Media & Technologie)
    // =========================================================================
    { art: "de", word: "telefoon", plural: "de telefoons", en: "phone", level: "A1", theme: "tech" },
    { art: "de", word: "computer", plural: "de computers", en: "computer", level: "A1", theme: "tech" },
    { art: "het", word: "scherm", plural: "de schermen", en: "screen", level: "A2", theme: "tech" },
    { art: "het", word: "toetsenbord", plural: "de toetsenborden", en: "keyboard", level: "A2", theme: "tech" },
    { art: "het", word: "internet", plural: null, pluralNote: "uncountable", en: "internet", level: "A1", theme: "tech" },
    { art: "de", word: "website", plural: "de websites", en: "website", level: "A1", theme: "tech" },
    { art: "het", word: "wachtwoord", plural: "de wachtwoorden", en: "password", level: "A2", theme: "tech" },
    { art: "het", word: "bericht", plural: "de berichten", en: "message", level: "A1", theme: "tech" },
    { art: "het", word: "bestand", plural: "de bestanden", en: "file (digital)", level: "A2", theme: "tech" },
    { art: "de", word: "map", plural: "de mappen", en: "folder", level: "A2", theme: "tech" },
    { art: "de", word: "krant", plural: "de kranten", en: "newspaper", level: "A1", theme: "tech" },
    { art: "het", word: "nieuws", plural: null, pluralNote: "uncountable", en: "news", level: "A1", theme: "tech" },
    { art: "het", word: "artikel", plural: "de artikelen", en: "article", level: "A2", theme: "tech" },
    { art: "de", word: "bron", plural: "de bronnen", en: "source", level: "B1", theme: "tech" },
    { art: "het", word: "gegeven", plural: "de gegevens", pluralNote: "usually plural (data)", en: "datum / data (plural)", level: "B1", theme: "tech" },
    { art: "de", word: "privacy", plural: null, pluralNote: "uncountable", en: "privacy", level: "B1", theme: "tech" },
    { art: "het", word: "algoritme", plural: "de algoritmes / algoritmen", en: "algorithm", level: "B2", theme: "tech" },
    { art: "de", word: "kunstmatige intelligentie", plural: null, pluralNote: "uncountable", en: "artificial intelligence (AI)", level: "B2", theme: "tech" },

    // =========================================================================
    // 10. DAILY LIFE, FAMILY & TIME (Dagelijks Leven & Tijd)
    // =========================================================================
    { art: "de", word: "dag", plural: "de dagen", pluralNote: "short a → long aa", en: "day", level: "A1", theme: "daily" },
    { art: "de", word: "week", plural: "de weken", en: "week", level: "A1", theme: "daily" },
    { art: "de", word: "maand", plural: "de maanden", en: "month", level: "A1", theme: "daily" },
    { art: "het", word: "jaar", plural: "de jaren", en: "year", level: "A1", theme: "daily" },
    { art: "het", word: "uur", plural: "de uren", en: "hour", level: "A1", theme: "daily" },
    { art: "de", word: "minuut", plural: "de minuten", en: "minute", level: "A1", theme: "daily" },
    { art: "het", word: "weekend", plural: "de weekenden / weekends", en: "weekend", level: "A1", theme: "daily" },
    { art: "de", word: "familie", plural: "de families", en: "extended family", level: "A1", theme: "daily" },
    { art: "het", word: "gezin", plural: "de gezinnen", en: "nuclear family (household)", level: "A1", theme: "daily" },
    { art: "de", word: "ouder", plural: "de ouders", en: "parent", level: "A1", theme: "daily" },
    { art: "het", word: "kind", plural: "de kinderen", pluralNote: "irregular -eren", en: "child", level: "A1", theme: "daily" },
    { art: "de", word: "vriend", plural: "de vrienden", en: "friend / boyfriend", level: "A1", theme: "daily" },
    { art: "de", word: "buur", plural: "de buren", en: "neighbor", level: "A2", theme: "daily" },
    { art: "de", word: "stad", plural: "de steden", pluralNote: "irregular vowel change", en: "city", level: "A1", theme: "daily" },
    { art: "het", word: "dorp", plural: "de dorpen", en: "village", level: "A1", theme: "daily" },
    { art: "het", word: "land", plural: "de landen", en: "country", level: "A1", theme: "daily" },
    { art: "de", word: "taal", plural: "de talen", en: "language", level: "A1", theme: "daily" },
    { art: "het", word: "woord", plural: "de woorden", en: "word", level: "A1", theme: "daily" },
    { art: "de", word: "zin", plural: "de zinnen", en: "sentence (also: desire/sense)", level: "A1", theme: "daily" },
    { art: "de", word: "winkel", plural: "de winkels", en: "shop / store", level: "A1", theme: "daily" },
    { art: "de", word: "boodschap", plural: "de boodschappen", en: "grocery / errand / message", level: "A1", theme: "daily" }
  ];

  global.DUTCH_VOCAB_THEMES = THEMES;
  global.DUTCH_VOCAB = VOCAB;
})(typeof window !== "undefined" ? window : globalThis);
