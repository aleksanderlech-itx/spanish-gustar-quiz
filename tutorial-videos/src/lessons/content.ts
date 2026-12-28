/**
 * Grammar mini-lessons for the social posts that announce each new activity
 * in the roadmap (issue #65). One lesson per activity, rendered as a feed
 * post (4:5) and a reel (9:16).
 *
 * In Spanish text, *asterisks* mark the part to highlight in teal.
 */

export type Line = { es: string; en?: string; note?: string; wrong?: boolean };

export type Slide =
  /** A conjugation table: a verb across the six persons. */
  | { kind: "table"; eyebrow: string; title: string; rows: [string, string][]; note: string }
  /** A short list of forms, two columns. */
  | { kind: "list"; eyebrow: string; title: string; items: [string, string][]; note?: string }
  /** Example sentences with an English gloss and a short reason. */
  | { kind: "examples"; eyebrow: string; title: string; lines: Line[] }
  /** Pairs of sentences side by side: the same verb with two meanings or uses. */
  | { kind: "contrast"; eyebrow: string; title: string; labels: [string, string]; pairs: [Line, Line][] }
  /** A fill-in-the-blank question; the right option lights up after a beat. */
  | { kind: "quiz"; prompt: string; en: string; options: string[]; answer: string; why: string }
  /** A word-order question like Sentence Builder: shuffled words are tapped into place, in `words` order. */
  | { kind: "order"; en: string; words: string[]; pool: string[]; why: string };

export type Lesson = {
  id: string;
  /** The roadmap cycle and the GitHub issue the activity ships under. Off-roadmap activities have no cycle. */
  cycle?: number;
  issue: number;
  title: string;
  hook: string;
  /** The two lines under the title on the end card. Defaults to about 150 sentences in Choose or Type mode. */
  endCard?: [string, string];
  slides: Slide[];
};

export const LESSONS: Lesson[] = [
  {
    id: "reflexive-verbs",
    cycle: 2,
    issue: 68,
    title: "Reflexive verbs",
    hook: "Me, te, se: the small words that turn an action back on the person doing it.",
    slides: [
      {
        kind: "table",
        eyebrow: "The pronouns",
        title: "levantarse · to get up",
        rows: [
          ["yo", "*me* levanto"],
          ["tú", "*te* levantas"],
          ["él · ella · usted", "*se* levanta"],
          ["nosotros", "*nos* levantamos"],
          ["vosotros", "*os* levantáis"],
          ["ellos · ustedes", "*se* levantan"],
        ],
        note: "The pronoun always matches the subject.",
      },
      {
        kind: "examples",
        eyebrow: "Placement",
        title: "Where the pronoun goes",
        lines: [
          { es: "*Me* ducho cada mañana.", en: "I shower every morning.", note: "Before a conjugated verb" },
          { es: "Voy a duchar*me*.", en: "I'm going to shower.", note: "Or attached to an infinitive" },
          { es: "Estoy duchándo*me*.", en: "I'm showering.", note: "Or attached to a gerund" },
        ],
      },
      {
        kind: "contrast",
        eyebrow: "Meaning",
        title: "Same verb, new meaning",
        labels: ["Without se", "With se"],
        pairs: [
          [{ es: "Llamo a Ana.", en: "I call Ana." }, { es: "*Me* llamo Ana.", en: "My name is Ana." }],
          [{ es: "Voy al parque.", en: "I'm going to the park." }, { es: "*Me* voy.", en: "I'm leaving." }],
          [{ es: "Duermo mucho.", en: "I sleep a lot." }, { es: "*Me* duermo.", en: "I'm falling asleep." }],
        ],
      },
      {
        kind: "quiz",
        prompt: "Nosotros ___ acostamos tarde.",
        en: "We go to bed late.",
        options: ["me", "se", "nos"],
        answer: "nos",
        why: "Nosotros takes nos.",
      },
    ],
  },
  {
    id: "present-perfect",
    cycle: 3,
    issue: 69,
    title: "Present perfect",
    hook: "Have you ever…? Talk about what you've done with haber + participle.",
    slides: [
      {
        kind: "table",
        eyebrow: "haber + participle",
        title: "hablar · to speak",
        rows: [
          ["yo", "*he* hablado"],
          ["tú", "*has* hablado"],
          ["él · ella · usted", "*ha* hablado"],
          ["nosotros", "*hemos* hablado"],
          ["vosotros", "*habéis* hablado"],
          ["ellos · ustedes", "*han* hablado"],
        ],
        note: "-ar → -ado · -er and -ir → -ido",
      },
      {
        kind: "list",
        eyebrow: "Irregular participles",
        title: "Learn these by heart",
        items: [
          ["hacer", "*hecho*"],
          ["decir", "*dicho*"],
          ["ver", "*visto*"],
          ["escribir", "*escrito*"],
          ["volver", "*vuelto*"],
          ["abrir", "*abierto*"],
        ],
      },
      {
        kind: "examples",
        eyebrow: "Watch out",
        title: "Haber, never tener",
        lines: [
          { es: "*He* comido.", en: "I have eaten.", note: "Haber is the helper verb" },
          { es: "Tengo comido.", wrong: true, note: "Not tener" },
          { es: "Ella ha comid*o*.", en: "She has eaten.", note: "The participle never changes" },
        ],
      },
      {
        kind: "quiz",
        prompt: "¿Alguna vez ___ estado en México?",
        en: "Have you ever been to Mexico?",
        options: ["ha", "has", "tienes"],
        answer: "has",
        why: "Tú takes has + estado.",
      },
    ],
  },
  {
    id: "present-continuous",
    cycle: 4,
    issue: 70,
    title: "Present continuous",
    hook: "What are you doing right now? Estar + gerund.",
    slides: [
      {
        kind: "table",
        eyebrow: "estar + gerund",
        title: "hablar · to speak",
        rows: [
          ["yo", "*estoy* hablando"],
          ["tú", "*estás* hablando"],
          ["él · ella · usted", "*está* hablando"],
          ["nosotros", "*estamos* hablando"],
          ["vosotros", "*estáis* hablando"],
          ["ellos · ustedes", "*están* hablando"],
        ],
        note: "-ar → -ando · -er and -ir → -iendo",
      },
      {
        kind: "list",
        eyebrow: "Irregular gerunds",
        title: "Learn these by heart",
        items: [
          ["leer", "*leyendo*"],
          ["dormir", "*durmiendo*"],
          ["pedir", "*pidiendo*"],
          ["decir", "*diciendo*"],
          ["ir", "*yendo*"],
          ["oír", "*oyendo*"],
        ],
      },
      {
        kind: "examples",
        eyebrow: "Placement",
        title: "Where the pronoun goes",
        lines: [
          { es: "*Lo* estoy leyendo.", en: "I'm reading it.", note: "Before estar" },
          { es: "Estoy leyéndo*lo*.", en: "I'm reading it.", note: "Or attached, with an accent" },
        ],
      },
      {
        kind: "contrast",
        eyebrow: "Use",
        title: "In general, or right now",
        labels: ["In general", "Right now"],
        pairs: [
          [{ es: "Trabajo en un banco.", en: "I work at a bank." }, { es: "*Estoy trabajando*.", en: "I'm working." }],
          [{ es: "Lee mucho.", en: "She reads a lot." }, { es: "*Está leyendo*.", en: "She's reading." }],
        ],
      },
      {
        kind: "quiz",
        prompt: "Los niños ___ durmiendo.",
        en: "The children are sleeping.",
        options: ["son", "están", "estamos"],
        answer: "están",
        why: "Ellos takes están + durmiendo.",
      },
    ],
  },
  {
    id: "sentence-builder",
    cycle: 5,
    issue: 72,
    title: "Sentence Builder",
    hook: "Spanish word order is freer than English, but it is not free.",
    endCard: ["About 100 sentences to build", "Free, no sign-up"],
    slides: [
      {
        kind: "examples",
        eyebrow: "Questions",
        title: "The question word comes first",
        lines: [
          { es: "*¿Dónde* están los tenedores?", en: "Where are the forks?", note: "Then the verb, then the subject" },
          { es: "*¿Cómo* estuvo tu cumpleaños?", en: "How was your birthday?", note: "The subject goes after the verb" },
        ],
      },
      {
        kind: "examples",
        eyebrow: "Negatives",
        title: "No sits right before the verb",
        lines: [
          { es: "*No* sé nada de música.", en: "I don't know anything about music.", note: "Nada follows the verb" },
          { es: "*No* se lo digas.", en: "Don't tell him.", note: "Before any pronoun too" },
        ],
      },
      {
        kind: "examples",
        eyebrow: "Object pronouns",
        title: "Where the pronoun goes",
        lines: [
          { es: "*Te* diré el resto mañana.", en: "I'll tell you the rest tomorrow.", note: "Before a conjugated verb" },
          { es: "No necesito decir*te* nada.", en: "I don't need to tell you anything.", note: "Or attached to an infinitive" },
        ],
      },
      {
        kind: "contrast",
        eyebrow: "Free, but not too free",
        title: "Both orders are right",
        labels: ["Time first", "Time last"],
        pairs: [
          [{ es: "*Ayer* estuve en Boston.", en: "I was in Boston yesterday." }, { es: "Estuve en Boston *ayer*.", en: "I was in Boston yesterday." }],
        ],
      },
      {
        kind: "order",
        en: "Don't tell him.",
        words: ["No", "se", "lo", "digas."],
        pool: ["lo", "No", "digas.", "se"],
        why: "Le turns into se before lo.",
      },
    ],
  },
  {
    id: "conditionals",
    issue: 180,
    title: "Conditionals",
    hook: "Real, imagined or too late? The tense after si tells you.",
    slides: [
      {
        kind: "examples",
        eyebrow: "Three kinds of si clause",
        title: "Real, imagined, too late",
        lines: [
          { es: "Si *tengo* tiempo, *iré*.", en: "If I have time, I'll go.", note: "Real: present, then future" },
          { es: "Si *tuviera* tiempo, *iría*.", en: "If I had time, I'd go.", note: "Imagined: imperfect subjunctive, then conditional" },
          { es: "Si *hubiera tenido* tiempo, *habría ido*.", en: "If I had had time, I'd have gone.", note: "Too late: hubiera, then habría" },
        ],
      },
      {
        kind: "list",
        eyebrow: "Irregular stems",
        title: "Learn these by heart",
        items: [
          ["tener", "*tendría*"],
          ["hacer", "*haría*"],
          ["decir", "*diría*"],
          ["poder", "*podría*"],
          ["salir", "*saldría*"],
          ["querer", "*querría*"],
        ],
      },
      {
        kind: "examples",
        eyebrow: "Watch out",
        title: "Never the conditional after si",
        lines: [
          { es: "Si tendría tiempo…", wrong: true, note: "Not the conditional" },
          { es: "Si *tuviera* tiempo…", en: "If I had time…", note: "The imperfect subjunctive" },
        ],
      },
      {
        kind: "examples",
        eyebrow: "Polite requests",
        title: "The conditional softens it",
        lines: [
          { es: "*¿Podría* ayudarme?", en: "Could you help me?" },
          { es: "Me *gustaría* un café.", en: "I'd like a coffee." },
        ],
      },
      {
        kind: "quiz",
        prompt: "Si ___ dinero, viajaría más.",
        en: "If I had money, I'd travel more.",
        options: ["tendría", "tuviera", "tendré"],
        answer: "tuviera",
        why: "Viajaría is conditional, so si takes tuviera.",
      },
    ],
  },
  {
    id: "missing-letters",
    cycle: 7,
    issue: 25,
    title: "Missing Letters",
    hook: "Spanish spelling follows the sound, except where two letters share one.",
    endCard: ["About 150 words to spell", "Free, no sign-up"],
    slides: [
      {
        kind: "list",
        eyebrow: "Same sound, two letters",
        title: "Learn them with the word",
        items: [
          ["b · v", "*hablar* · *vivir*"],
          ["g · j", "*gente* · *viaje*"],
          ["ll · y", "*calle* · *playa*"],
          ["z · c", "*zapato* · *cielo*"],
          ["rr", "*guitarra*"],
          ["silent h", "*hacer*"],
        ],
      },
      {
        kind: "examples",
        eyebrow: "Written accents",
        title: "The stress decides",
        lines: [
          { es: "avi*ó*n", en: "plane", note: "Stress on the last syllable, ends in n" },
          { es: "*á*rbol", en: "tree", note: "Stress on the next to last, ends in l" },
          { es: "tel*é*fono", en: "phone", note: "Three from the end: always" },
        ],
      },
      {
        kind: "examples",
        eyebrow: "Two rules that always hold",
        title: "mb and nv",
        lines: [
          { es: "ca*mb*iar", en: "to change", note: "Before b, never n" },
          { es: "i*nv*ierno", en: "winter", note: "After n, always v" },
        ],
      },
      {
        kind: "examples",
        eyebrow: "Watch out",
        title: "No accent, no point",
        lines: [
          { es: "avion", wrong: true, note: "The accent is part of the word" },
          { es: "avi*ó*n", en: "plane", note: "Spelled right" },
        ],
      },
      {
        kind: "quiz",
        prompt: "El coraz___n late más rápido.",
        en: "The heart beats faster.",
        options: ["o", "ó"],
        answer: "ó",
        why: "Corazón ends in n and is stressed on the last syllable.",
      },
    ],
  },
];
