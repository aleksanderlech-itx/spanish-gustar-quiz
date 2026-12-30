import type { Question } from "./quiz-data";
import { PAIRS } from "./sourced-pairs/missing-letters.ts";
import { sourcedPairApplier } from "./sourced-pair.ts";
import { withItemExplanation } from "./item-explanation.ts";
import { MISSING_LETTERS_EXPLANATIONS } from "./explanations-missing-letters.ts";

/**
 * Subtopic groups. They double as the topic's "Spelling" filter values and the Mistake notebook chips
 * ("Missing letters: b or v"). The keys are stored in learners' browsers: never rename one.
 * The text shown for them is `groupLabels` in the quiz config.
 */
export const MISSING_LETTERS_GROUPS = ["accents", "b-v", "g-j", "silent-h", "ll-y", "c-z-qu-x", "rr-and-ntilde"] as const;
export type MissingLettersGroup = (typeof MISSING_LETTERS_GROUPS)[number];

type Seed = readonly [
  /** Permanent question id. Never reuse or renumber: stored progress points at it. */
  id: number,
  group: MissingLettersGroup,
  /** The text right before the blank. It touches the missing letters, so it may end in the start of a word. */
  before: string,
  /** The text right after the blank, starting with the rest of the word. */
  after: string,
  /** The one or two missing letters, always next to each other. */
  answer: string,
  /** One wrong option: letters that make a spelling no Spanish word has in that sentence (project rule 13). */
  distractor: string,
  en: string,
  level: Question["level"],
];

// Scope: 150 words, each with one blank of one or two hard letters inside the word. The answer is exactly
// the letters that go missing, so typed answers are strict: accents count (decision 0024). A wrong option is
// never a real Spanish word in that sentence, and an item avoids pairs like pero and perro, año and ano,
// pollo and poyo, callo and cayo, valla and vaya, so a wrong option can never be right in another reading.
const seed: readonly Seed[] = [
  [12001, "accents", "Mi tío viaja en avi", "n a Madrid.", "ó", "o", "My uncle travels to Madrid by plane.", "basic"],
  [12002, "accents", "Esta canci", "n es mi favorita.", "ó", "o", "This song is my favourite.", "basic"],
  [12003, "accents", "Mi hermana viene y tambi", "n mi primo.", "é", "e", "My sister is coming and my cousin too.", "basic"],
  [12004, "accents", "Quiero un caf", " con leche, por favor.", "é", "e", "I would like a coffee with milk, please.", "basic"],
  [12005, "accents", "Hay un ", "rbol grande delante de la casa.", "á", "a", "There is a big tree in front of the house.", "basic"],
  [12006, "accents", "Mi tel", "fono está sobre la mesa.", "é", "e", "My phone is on the table.", "basic"],
  [12007, "accents", "Me gusta la m", "sica clásica.", "ú", "u", "I like classical music.", "basic"],
  [12008, "accents", "¿Cuál es tu n", "mero de teléfono?", "ú", "u", "What is your phone number?", "basic"],
  [12009, "accents", "Mi hermano es m", "dico en un hospital.", "é", "e", "My brother is a doctor at a hospital.", "intermediate"],
  [12010, "accents", "Chile es un pa", "s muy largo.", "í", "i", "Chile is a very long country.", "intermediate"],
  [12011, "accents", "Este ejercicio es muy f", "cil.", "á", "a", "This exercise is very easy.", "basic"],
  [12012, "accents", "Este libro es muy dif", "cil de leer.", "í", "i", "This book is very hard to read.", "intermediate"],
  [12013, "accents", "Necesito un l", "piz para escribir.", "á", "a", "I need a pencil to write.", "intermediate"],
  [12014, "accents", "No he visitado ese lugar jam", "s.", "á", "a", "I have never visited that place.", "intermediate"],
  [12015, "accents", "Mi profesor habla ingl", "s y español.", "é", "e", "My teacher speaks English and Spanish.", "basic"],
  [12016, "accents", "Marie habla franc", "s en casa.", "é", "e", "Marie speaks French at home.", "intermediate"],
  [12017, "accents", "El tren sale de la estaci", "n a las ocho.", "ó", "o", "The train leaves the station at eight.", "basic"],
  [12018, "accents", "La lecci", "n de hoy es sobre los verbos.", "ó", "o", "Today's lesson is about verbs.", "intermediate"],
  [12019, "accents", "Un cami", "n grande bloquea la calle.", "ó", "o", "A big truck is blocking the street.", "intermediate"],
  [12020, "accents", "El coraz", "n late más rápido cuando corro.", "ó", "o", "My heart beats faster when I run.", "intermediate"],
  [12021, "accents", "No quiero az", "car en el té.", "ú", "u", "I don't want sugar in my tea.", "intermediate"],
  [12022, "accents", "Les digo adi", "s y salgo de casa.", "ó", "o", "I say goodbye to them and leave the house.", "advanced"],
  [12023, "accents", "Nos vemos el s", "bado por la tarde.", "á", "a", "We will see each other on Saturday afternoon.", "basic"],
  [12024, "accents", "La clase es los mi", "rcoles.", "é", "e", "The class is on Wednesdays.", "advanced"],
  [12025, "b-v", "Me gusta ha", "lar con mis vecinos.", "b", "v", "I like talking with my neighbours.", "basic"],
  [12026, "b-v", "Me duele la ca", "eza hoy.", "b", "v", "My head hurts today.", "basic"],
  [12027, "b-v", "Mi a", "uelo cocina muy bien.", "b", "v", "My grandfather cooks very well.", "basic"],
  [12028, "b-v", "¿Quieres una be", "ida fría?", "b", "v", "Would you like a cold drink?", "basic"],
  [12029, "b-v", "Tu hermana es muy ama", "le.", "b", "v", "Your sister is very kind.", "intermediate"],
  [12030, "b-v", "Pon el pan en la ", "olsa.", "b", "v", "Put the bread in the bag.", "basic"],
  [12031, "b-v", "Qué día tan ", "onito.", "b", "v", "What a beautiful day.", "basic"],
  [12032, "b-v", "La am", "ulancia llegó en cinco minutos.", "b", "v", "The ambulance arrived in five minutes.", "intermediate"],
  [12033, "b-v", "Mañana tengo que tra", "ajar.", "b", "v", "Tomorrow I have to work.", "basic"],
  [12034, "b-v", "Me encanta ", "ailar salsa.", "b", "v", "I love dancing salsa.", "basic"],
  [12035, "b-v", "Quiero cam", "iar de trabajo.", "b", "v", "I want to change jobs.", "intermediate"],
  [12036, "b-v", "Quiero vi", "ir en el campo.", "v", "b", "I want to live in the countryside.", "basic"],
  [12037, "b-v", "Vamos a ", "olver pronto.", "v", "b", "We are going to come back soon.", "basic"],
  [12038, "b-v", "Mi coche es muy ", "iejo.", "v", "b", "My car is very old.", "basic"],
  [12039, "b-v", "Mi ", "ecino trabaja en el banco.", "v", "b", "My neighbour works at the bank.", "basic"],
  [12040, "b-v", "Abre la ", "entana, por favor.", "v", "b", "Open the window, please.", "basic"],
  [12041, "b-v", "Son las nue", "e de la noche.", "v", "b", "It is nine o'clock at night.", "basic"],
  [12042, "b-v", "Tengo un teléfono nue", "o.", "v", "b", "I have a new phone.", "basic"],
  [12043, "b-v", "Voy a la", "ar los platos.", "v", "b", "I am going to wash the dishes.", "basic"],
  [12044, "b-v", "En enero cae mucha nie", "e.", "v", "b", "In January a lot of snow falls.", "intermediate"],
  [12045, "b-v", "En ", "erano vamos a la playa.", "v", "b", "In summer we go to the beach.", "basic"],
  [12046, "b-v", "En in", "ierno hace mucho frío.", "v", "b", "In winter it is very cold.", "intermediate"],
  [12047, "g-j", "Hay mucha ", "ente en la plaza.", "g", "j", "There are a lot of people in the square.", "basic"],
  [12048, "g-j", "En ", "eneral, me gusta el invierno.", "g", "j", "In general, I like winter.", "intermediate"],
  [12049, "g-j", "Vimos un barco ", "igante en el puerto.", "g", "j", "We saw a giant ship in the harbour.", "intermediate"],
  [12050, "g-j", "Necesito ener", "ía para correr.", "g", "j", "I need energy to run.", "basic"],
  [12051, "g-j", "Esta ima", "en es muy bonita.", "g", "j", "This picture is very pretty.", "intermediate"],
  [12052, "g-j", "Mi padre es in", "eniero.", "g", "j", "My father is an engineer.", "advanced"],
  [12053, "g-j", "Tienes que ele", "ir un color.", "g", "j", "You have to choose a colour.", "intermediate"],
  [12054, "g-j", "El casco te va a prote", "er la cabeza.", "g", "j", "The helmet is going to protect your head.", "advanced"],
  [12055, "g-j", "Esta re", "ión es famosa por su vino.", "g", "j", "This region is famous for its wine.", "intermediate"],
  [12056, "g-j", "Mi cole", "io está cerca de casa.", "g", "j", "My school is near my house.", "basic"],
  [12057, "g-j", "Mi ", "efe llega a las nueve.", "j", "g", "My boss arrives at nine.", "basic"],
  [12058, "g-j", "A los niños les encanta ", "ugar en el parque.", "j", "g", "Children love to play in the park.", "basic"],
  [12059, "g-j", "El via", "e dura tres horas.", "j", "g", "The trip takes three hours.", "basic"],
  [12060, "g-j", "Te mando un mensa", "e esta noche.", "j", "g", "I will send you a message tonight.", "basic"],
  [12061, "g-j", "Quiero via", "ar por Europa.", "j", "g", "I want to travel around Europe.", "basic"],
  [12062, "g-j", "Mi hermano es muy ", "oven.", "j", "g", "My brother is very young.", "basic"],
  [12063, "g-j", "Mi abuela tiene un ", "ardín grande.", "j", "g", "My grandmother has a big garden.", "basic"],
  [12064, "g-j", "Nos vemos el ", "ueves por la tarde.", "j", "g", "We will see each other on Thursday afternoon.", "basic"],
  [12065, "g-j", "Me gusta el vestido ro", "o.", "j", "g", "I like the red dress.", "basic"],
  [12066, "g-j", "Quiero un zumo de naran", "a.", "j", "g", "I would like an orange juice.", "basic"],
  [12067, "silent-h", "Voy a ", "cer la cena.", "ha", "a", "I am going to make dinner.", "basic"],
  [12068, "silent-h", "Ese ", "mbre es mi profesor.", "ho", "o", "That man is my teacher.", "basic"],
  [12069, "silent-h", "Quiero un ", "evo frito.", "hu", "u", "I would like a fried egg.", "basic"],
  [12070, "silent-h", "El ", "tel está cerca de la playa.", "ho", "o", "The hotel is near the beach.", "basic"],
  [12071, "silent-h", "Mi madre trabaja en un ", "spital.", "ho", "o", "My mother works at a hospital.", "basic"],
  [12072, "silent-h", "Mi ", "rmano vive en Londres.", "he", "e", "My brother lives in London.", "basic"],
  [12073, "silent-h", "Me encanta la ", "storia de España.", "hi", "i", "I love the history of Spain.", "intermediate"],
  [12074, "silent-h", "Mi ", "jo tiene cinco años.", "hi", "i", "My son is five years old.", "basic"],
  [12075, "silent-h", "Todo ser ", "mano necesita agua.", "hu", "u", "Every human being needs water.", "intermediate"],
  [12076, "silent-h", "A", "ra estoy en casa.", "ho", "o", "Right now I am at home.", "basic"],
  [12077, "silent-h", "Tenemos que ", "ir del fuego.", "hu", "u", "We have to flee from the fire.", "advanced"],
  [12078, "silent-h", "No bebo alco", "l.", "ho", "o", "I don't drink alcohol.", "intermediate"],
  [12079, "silent-h", "Aquí está pro", "bido fumar.", "hi", "i", "Smoking is forbidden here.", "advanced"],
  [12080, "silent-h", "El ", "mo sube por la chimenea.", "hu", "u", "The smoke goes up the chimney.", "intermediate"],
  [12081, "silent-h", "Quiero un ", "lado de fresa.", "he", "e", "I would like a strawberry ice cream.", "basic"],
  [12082, "silent-h", "Pon más ", "elo en el vaso.", "hi", "i", "Put more ice in the glass.", "intermediate"],
  [12083, "silent-h", "El perro tiene un ", "eso.", "hu", "u", "The dog has a bone.", "intermediate"],
  [12084, "silent-h", "Tengo mucha ", "mbre.", "ha", "a", "I am very hungry.", "basic"],
  [12085, "silent-h", "Mi ", "bitación es pequeña.", "ha", "a", "My room is small.", "basic"],
  [12086, "silent-h", "La playa es muy ", "rmosa.", "he", "e", "The beach is very beautiful.", "intermediate"],
  [12087, "ll-y", "Vivo en una ca", "e muy tranquila.", "ll", "y", "I live on a very quiet street.", "basic"],
  [12088, "ll-y", "Hoy hay mucha ", "uvia.", "ll", "y", "There is a lot of rain today.", "basic"],
  [12089, "ll-y", "No encuentro la ", "ave.", "ll", "y", "I can't find the key.", "basic"],
  [12090, "ll-y", "Vamos a ", "egar tarde.", "ll", "y", "We are going to arrive late.", "basic"],
  [12091, "ll-y", "Voy a ", "amar a mi madre.", "ll", "y", "I am going to call my mother.", "basic"],
  [12092, "ll-y", "Siéntate en esta si", "a.", "ll", "y", "Sit on this chair.", "basic"],
  [12093, "ll-y", "Mi coche es amari", "o.", "ll", "y", "My car is yellow.", "basic"],
  [12094, "ll-y", "Mi hermana tiene el cabe", "o largo.", "ll", "y", "My sister has long hair.", "intermediate"],
  [12095, "ll-y", "Esta noche se ve una estre", "a.", "ll", "y", "Tonight you can see a star.", "basic"],
  [12096, "ll-y", "Compra una bote", "a de agua.", "ll", "y", "Buy a bottle of water.", "basic"],
  [12097, "ll-y", "Necesito un cuchi", "o afilado.", "ll", "y", "I need a sharp knife.", "intermediate"],
  [12098, "ll-y", "Mi madre está cansada porque e", "a trabaja mucho.", "ll", "y", "My mother is tired because she works a lot.", "basic"],
  [12099, "ll-y", "A", "er estuve en casa todo el día.", "y", "ll", "Yesterday I was at home all day.", "basic"],
  [12100, "ll-y", "La pla", "a está muy cerca.", "y", "ll", "The beach is very close.", "basic"],
  [12101, "ll-y", "Necesito tu a", "uda.", "y", "ll", "I need your help.", "basic"],
  [12102, "ll-y", "Esta le", " es muy importante.", "y", "ll", "This law is very important.", "intermediate"],
  [12103, "ll-y", "Tengo un pro", "ecto nuevo.", "y", "ll", "I have a new project.", "advanced"],
  [12104, "ll-y", "El pa", "aso hace reír a los niños.", "y", "ll", "The clown makes the children laugh.", "intermediate"],
  [12105, "ll-y", "Mañana ", "o voy a casa.", "y", "ll", "Tomorrow I am going home.", "basic"],
  [12106, "ll-y", "Mi hermano ma", "or vive en Madrid.", "y", "ll", "My older brother lives in Madrid.", "basic"],
  [12107, "c-z-qu-x", "Mi ", "apato está roto.", "z", "s", "My shoe is broken.", "basic"],
  [12108, "c-z-qu-x", "El ", "orro corre por el bosque.", "z", "s", "The fox runs through the forest.", "intermediate"],
  [12109, "c-z-qu-x", "Una cerve", "a fría, por favor.", "z", "s", "A cold beer, please.", "basic"],
  [12110, "c-z-qu-x", "Mi camiseta favorita es a", "ul.", "z", "s", "My favourite T-shirt is blue.", "basic"],
  [12111, "c-z-qu-x", "Nos vemos en la pla", "a.", "z", "s", "We will meet in the square.", "basic"],
  [12112, "c-z-qu-x", "Voy a empe", "ar mañana.", "z", "s", "I am going to start tomorrow.", "intermediate"],
  [12113, "c-z-qu-x", "Hay que cru", "ar la calle.", "z", "s", "We have to cross the street.", "intermediate"],
  [12114, "c-z-qu-x", "En mar", "o empieza la primavera.", "z", "s", "Spring begins in March.", "intermediate"],
  [12115, "c-z-qu-x", "Me duele la nari", ".", "z", "s", "My nose hurts.", "intermediate"],
  [12116, "c-z-qu-x", "Hoy estoy muy feli", ".", "z", "s", "Today I am very happy.", "basic"],
  [12117, "c-z-qu-x", "El ", "ielo está despejado.", "c", "s", "The sky is clear.", "basic"],
  [12118, "c-z-qu-x", "Tengo ", "inco hermanos.", "c", "s", "I have five brothers and sisters.", "basic"],
  [12119, "c-z-qu-x", "Vivo en el ", "entro de la ciudad.", "c", "s", "I live in the centre of the city.", "basic"],
  [12120, "c-z-qu-x", "Este pastel es muy dul", "e.", "c", "s", "This cake is very sweet.", "basic"],
  [12121, "c-z-qu-x", "Muchas gra", "ias por todo.", "c", "s", "Thank you very much for everything.", "basic"],
  [12122, "c-z-qu-x", "Madrid es una ", "iudad grande.", "c", "s", "Madrid is a big city.", "basic"],
  [12123, "c-z-qu-x", "Quiero un bocadillo de ", "eso.", "qu", "k", "I would like a cheese sandwich.", "basic"],
  [12124, "c-z-qu-x", "Mi hermana tiene ", "ince años.", "qu", "k", "My sister is fifteen years old.", "basic"],
  [12125, "c-z-qu-x", "Esta má", "ina es muy rápida.", "qu", "k", "This machine is very fast.", "intermediate"],
  [12126, "c-z-qu-x", "Mi e", "ipo ganó el partido.", "qu", "k", "My team won the match.", "intermediate"],
  [12127, "c-z-qu-x", "Mañana tengo un e", "amen.", "x", "s", "Tomorrow I have an exam.", "intermediate"],
  [12128, "c-z-qu-x", "Mi amigo es e", "tranjero.", "x", "s", "My friend is a foreigner.", "advanced"],
  [12129, "rr-and-ntilde", "Toco la guita", "a en mi tiempo libre.", "rr", "r", "I play the guitar in my free time.", "basic"],
  [12130, "rr-and-ntilde", "La tie", "a está muy seca.", "rr", "r", "The soil is very dry.", "basic"],
  [12131, "rr-and-ntilde", "Me gusta co", "er por la mañana.", "rr", "r", "I like running in the morning.", "basic"],
  [12132, "rr-and-ntilde", "A", "oz con pollo, por favor.", "rr", "r", "Rice with chicken, please.", "basic"],
  [12133, "rr-and-ntilde", "La ca", "etera está cerrada.", "rr", "r", "The road is closed.", "basic"],
  [12134, "rr-and-ntilde", "Voy a ce", "ar la puerta.", "rr", "r", "I am going to close the door.", "basic"],
  [12135, "rr-and-ntilde", "Estoy muy abu", "ido hoy.", "rr", "r", "I am very bored today.", "intermediate"],
  [12136, "rr-and-ntilde", "El gato está a", "iba.", "rr", "r", "The cat is upstairs.", "basic"],
  [12137, "rr-and-ntilde", "Vivimos en la sie", "a.", "rr", "r", "We live in the mountains.", "intermediate"],
  [12138, "rr-and-ntilde", "Mi hermana estudia una ca", "era de medicina.", "rr", "r", "My sister is studying a degree in medicine.", "intermediate"],
  [12139, "rr-and-ntilde", "Cometí un e", "or en el examen.", "rr", "r", "I made a mistake in the exam.", "basic"],
  [12140, "rr-and-ntilde", "Vivo en Espa", "a desde hace diez años.", "ñ", "n", "I have lived in Spain for ten years.", "basic"],
  [12141, "rr-and-ntilde", "Te llamo ma", "ana por la noche.", "ñ", "n", "I will call you tomorrow night.", "basic"],
  [12142, "rr-and-ntilde", "El ni", "o juega en el parque.", "ñ", "n", "The boy is playing in the park.", "basic"],
  [12143, "rr-and-ntilde", "El se", "or Pérez es mi vecino.", "ñ", "n", "Mr Pérez is my neighbour.", "basic"],
  [12144, "rr-and-ntilde", "Vivimos cerca de una monta", "a.", "ñ", "n", "We live near a mountain.", "basic"],
  [12145, "rr-and-ntilde", "Mi pueblo es muy peque", "o.", "ñ", "n", "My town is very small.", "basic"],
  [12146, "rr-and-ntilde", "En oto", "o caen las hojas.", "ñ", "n", "In autumn the leaves fall.", "intermediate"],
  [12147, "rr-and-ntilde", "Mi compa", "ero de trabajo es simpático.", "ñ", "n", "My work colleague is friendly.", "intermediate"],
  [12148, "rr-and-ntilde", "Mañana es mi cumplea", "os.", "ñ", "n", "Tomorrow is my birthday.", "intermediate"],
  [12149, "rr-and-ntilde", "Mi madre me quiere ense", "ar a cocinar.", "ñ", "n", "My mother wants to teach me to cook.", "intermediate"],
  [12150, "rr-and-ntilde", "El ba", "o está al fondo.", "ñ", "n", "The bathroom is at the back.", "basic"],

];

export const MISSING_LETTERS_QUESTIONS: Question[] = seed.map(([id, group, before, after, answer, distractor, en, level]) => ({
  id,
  before,
  after,
  group,
  answer,
  distractors: [distractor],
  // Written per item in explanations-missing-letters.ts.
  explanation: "",
  translation: en,
  level,
  inWord: true,
})).map(sourcedPairApplier(PAIRS)).map(withItemExplanation(MISSING_LETTERS_EXPLANATIONS));

/** One entry per group, so the shared "second filter" can list them. */
export const MISSING_LETTERS_FORMS: Record<MissingLettersGroup, [string, string]> = {
  accents: ["avión", "teléfono"],
  "b-v": ["hablar", "vivir"],
  "g-j": ["gente", "viaje"],
  "silent-h": ["hacer", "huevo"],
  "ll-y": ["calle", "playa"],
  "c-z-qu-x": ["zapato", "queso"],
  "rr-and-ntilde": ["guitarra", "mañana"],
};

/** Reference tables for the in-round "Spelling chart": the rules that settle most blanks. */
export const MISSING_LETTERS_CHART: Array<{ title: string; rows: Array<{ label: string; form: string }> }> = [
  {
    title: "Written accents",
    rows: [
      { label: "ends in a vowel, n or s: stress on the last syllable", form: "café, avión, inglés" },
      { label: "ends in another consonant: stress on the next to last", form: "árbol, fácil, lápiz" },
      { label: "stress three syllables from the end: always", form: "teléfono, música, sábado" },
    ],
  },
  {
    title: "b or v",
    rows: [
      { label: "the same sound: learn it with the word", form: "hablar, vivir" },
      { label: "mb is always b, nv is always v", form: "cambiar, invierno" },
      { label: "-able and -ible", form: "amable, posible" },
    ],
  },
  {
    title: "g or j",
    rows: [
      { label: "ge and gi: verbs in -ger and -gir, words in -gía and -gión", form: "elegir, región" },
      { label: "je and ji: words in -aje, verbs in -jar", form: "viaje, viajar" },
      { label: "ja, jo and ju always take j", form: "joven, rojo, jueves" },
    ],
  },
  {
    title: "Silent h",
    rows: [
      { label: "Spanish h is never pronounced", form: "hacer, hombre, ahora" },
      { label: "hue- and hie- keep the h", form: "huevo, hueso, hielo" },
    ],
  },
  {
    title: "ll or y",
    rows: [
      { label: "-illo, -illa, -ella", form: "cuchillo, tortilla, estrella" },
      { label: "the y of a word to learn", form: "ayer, playa, ayuda" },
    ],
  },
  {
    title: "c, z, qu and x",
    rows: [
      { label: "ce and ci", form: "cielo, cinco" },
      { label: "za, zo and zu", form: "zapato, zorro, azul" },
      { label: "qu before e and i for the k sound", form: "queso, quince" },
      { label: "ex- before a consonant", form: "examen, extranjero" },
    ],
  },
  {
    title: "rr and ñ",
    rows: [
      { label: "rr between vowels for the strong rolled r", form: "guitarra, tierra, arroz" },
      { label: "ñ is its own letter, the ny sound", form: "mañana, niño, España" },
    ],
  },
];
