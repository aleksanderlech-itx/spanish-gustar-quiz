/** Every post listed on /notes, newest first. Shared by the notes index and
 * /llms.txt so a new post only has to be added here. */
export type NotesPost = { href: string; title: string; excerpt: string };

export const NOTES_POSTS: NotesPost[] = [
  {
    href: "/notes/missing-letters-mistakes",
    title: "Spanish spelling: accents, b or v, g or j and 4 common mistakes",
    excerpt: "Avión, not avion. The written accent rule in one table, the letters that sound alike, the silent h and the four slips that keep coming back.",
  },
  {
    href: "/notes/conditionals-mistakes",
    title: "Spanish conditionals: si clauses and 4 common mistakes",
    excerpt: "Si tuviera, not si tendría. The three kinds of si clause in one table, the polite conditional, the twelve irregular stems and the slips that keep coming back.",
  },
  {
    href: "/notes/spanish-word-order",
    title: "Spanish word order: questions, negatives and pronouns",
    excerpt: "Where no, object pronouns, question words and haber go, and where Spanish lets the order move.",
  },
  {
    href: "/notes/present-continuous-mistakes",
    title: "4 mistakes learners make with the present continuous",
    excerpt: "Estoy leyendo, not soy leyendo. The four slips that keep showing up with estar and the gerund.",
  },
  {
    href: "/notes/present-perfect-mistakes",
    title: "4 mistakes learners make with the present perfect",
    excerpt: "He comido, not tengo comido. The four slips that keep showing up with haber and the past participle.",
  },
  {
    href: "/notes/reflexive-verbs-mistakes",
    title: "3 mistakes learners make with reflexive verbs",
    excerpt: "Me levanto, nos vamos, se durmió. The three slips that keep showing up once you know the reflexive pattern.",
  },
  {
    href: "/notes/object-pronouns-mistakes",
    title: "4 mistakes learners make with object pronouns",
    excerpt: "Lo, la, le, se lo. These are the four slips that trip learners up once they start replacing nouns with pronouns.",
  },
  {
    href: "/notes/saber-vs-conocer-mistakes",
    title: "4 mistakes learners make with saber vs conocer",
    excerpt: "Both translate as to know. These are the four places where learners pick the wrong one, from facts and skills to met and found out.",
  },
  {
    href: "/notes/preterite-vs-imperfect-signal-words",
    title: "Preterite vs imperfect: the words that give it away",
    excerpt: "Ayer, cada, mientras, de repente. The small time words that tell you which past tense to use, and when not to trust them.",
  },
  {
    href: "/notes/por-vs-para-mistakes",
    title: "4 mistakes learners make with por vs para",
    excerpt: "Both usually translate as for. These are the four uses of for where learners pick the wrong one most often.",
  },
  {
    href: "/notes/gustar-mistakes",
    title: "3 mistakes learners make with gustar",
    excerpt: "Gustar works backwards compared to English. These are the three slips the gustar quiz is built around.",
  },
  {
    href: "/notes/ser-vs-estar-mistakes",
    title: "3 mistakes learners make with ser vs estar",
    excerpt: "The rule sounds easy until you write your own sentences. Here are the three slips that keep coming back.",
  },
  {
    href: "/notes/encantar-vs-gustar",
    title: "Encantar vs gustar: what is the difference",
    excerpt: "Same grammar, different strength. Once you have gustar down, encantar is mostly a vocabulary question.",
  },
];
