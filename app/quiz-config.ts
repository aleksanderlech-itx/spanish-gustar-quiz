import { ALL_QUESTIONS, VERB_FORMS } from "./quiz-data.ts";
import { PRETERITE_IMPERFECT_FORMS, PRETERITE_IMPERFECT_QUESTIONS } from "./preterite-imperfect-data.ts";
import { SER_ESTAR_FORMS, SER_ESTAR_QUESTIONS } from "./ser-estar-data.ts";
import { POR_PARA_FORMS, POR_PARA_QUESTIONS } from "./por-para-data.ts";
import { OBJECT_PRONOUN_FORMS, OBJECT_PRONOUN_QUESTIONS } from "./object-pronouns-data.ts";
import { SABER_CONOCER_FORMS, SABER_CONOCER_QUESTIONS } from "./saber-conocer-data.ts";
import { REFLEXIVE_FORMS, REFLEXIVE_VERB_QUESTIONS } from "./reflexive-verbs-data.ts";
import { PRESENT_PERFECT_FORMS, PRESENT_PERFECT_QUESTIONS } from "./present-perfect-data.ts";
import { PRESENT_CONTINUOUS_FORMS, PRESENT_CONTINUOUS_QUESTIONS } from "./present-continuous-data.ts";
import { CONDITIONALS_FORMS, CONDITIONALS_QUESTIONS } from "./conditionals-data.ts";
import { MISSING_LETTERS_FORMS, MISSING_LETTERS_QUESTIONS } from "./missing-letters-data.ts";
import { ruleForTense } from "./quiz-logic.ts";
import { CHART_BLOCKS, type ChartBlocks } from "./chart-blocks.ts";
import { PRETERITE_IMPERFECT_REGULARITY } from "./preterite-imperfect-data.ts";
import type { Question } from "./quiz-data";

export type QuizId = "gustar" | "ser-estar" | "preterite-imperfect" | "por-para" | "object-pronouns" | "saber-conocer" | "reflexive-verbs" | "present-perfect" | "present-continuous" | "conditionals" | "missing-letters";

/** Each quiz's own crawlable URL, so every topic canonicalizes to itself instead of
 * every `?quiz=` variant resolving to the same root page. */
export const QUIZ_SLUGS: Record<QuizId, string> = {
  gustar: "gustar",
  "ser-estar": "ser-vs-estar",
  "preterite-imperfect": "preterite-vs-imperfect",
  "por-para": "por-vs-para",
  "object-pronouns": "object-pronouns",
  "saber-conocer": "saber-vs-conocer",
  "reflexive-verbs": "reflexive-verbs",
  "present-perfect": "present-perfect",
  "present-continuous": "present-continuous",
  conditionals: "conditionals",
  "missing-letters": "missing-letters",
};

export const quizPath = (quizId: QuizId): string => `/${QUIZ_SLUGS[quizId]}`;

/**
 * A quiz's reference chart (issue #151). `sections`: "shared" is one section for the whole topic; "group" is
 * the asked group's section, or one per group; "group-or-shared" is the asked group's section, or one shared
 * section. `link`: where the topic page's chart link goes, the chart page or the topic's own explainer.
 */
export type ChartSpec = {
  blocks: ChartBlocks;
  sections: "shared" | "group" | "group-or-shared";
  link: "chart" | "explainer";
  /** Verified regular/irregular labels, shown as a badge on a single verb's chart. */
  regularity?: Record<string, string>;
};

type QuizConfigEntry = {
  title: string;
  eyebrow: string;
  heading: string;
  copy: string;
  description: string;
  levelBand: string;
  questions: Question[];
  forms: Record<string, [string, string]>;
  storageKey: string;
  filterKey: string;
  backupName: string;
  sources: Array<{ label: string; href: string }>;
  rule: ReturnType<typeof ruleForTense>;
  /** Whether the blank shows the question's group (its infinitive, for most quizzes) before it's answered.
   * Defaults to true: set false only when the answer isn't a form of that
   * single infinitive (e.g. gustar's answer is a pronoun + conjugated verb). */
  showInfinitiveBlank?: boolean;
  /** Label for the second filter, which matches each question's `group`.
   * Defaults to "Verb" / "All verbs"; set when that field holds something else. */
  filterLabel?: { label: string; all: string };
  /** Name of the reference chart linked from the topic page and the round's
   * "Stuck?" button. Defaults to "Verb conjugation chart". */
  chartLabel?: string;
  /** What a learner sees for each group key, where it differs from the key (decision 0017). Keys are stored in
   * learners' browsers and never change; a label can change freely. */
  groupLabels?: Record<string, string>;
  /** The mistake notebook's key for the grammar point a missed question exercises: stored in learners'
   * browsers, so a key never changes (decision 0017). Usually the question's group. */
  ruleKey: (question: Question) => string;
  /** The text shown for a rule key: the notebook chip and the mistakes activity's title. */
  ruleLabel: (ruleKey: string) => string;
  chart: ChartSpec;
  /** Whether each explanation must quote its sentence's cue (docs/explanation-quality.md). Defaults to true;
   * por vs para keeps its per-sentence explanations from #109. */
  explanationNeedsCue?: boolean;
  /** SVG path data for the board tile's icon (24x24, stroked). */
  iconPath: string;
  /** Local day key (YYYY-MM-DD) the activity went live in production. The daily streak
   * only requires it from this day on, so adding an activity never breaks past days. */
  introducedOn?: string;
};

/** A notebook label of the form "Prefix: group label". */
const prefixed = (prefix: string, labels: Record<string, string> = {}) => (key: string) => `${prefix}: ${labels[key] ?? key}`;

const OBJECT_PRONOUN_LABELS = { "direct-object": "direct object", "indirect-object": "indirect object", "double-pronouns": "double pronouns" };
const CONDITIONALS_LABELS = { "real-condition": "real condition", "imperfect-subjunctive": "imperfect subjunctive", "regular-conditional": "regular conditional", "irregular-conditional": "irregular conditional", "past-unreal": "past unreal", "polite-conditional": "polite conditional" };
const MISSING_LETTERS_LABELS = { accents: "written accents", "b-v": "b or v", "g-j": "g or j", "silent-h": "silent h", "ll-y": "ll or y", "c-z-qu-x": "c, z, qu and x", "rr-and-ntilde": "rr and ñ" };
const SABER_CONOCER_LABELS = { "past-meaning": "past meaning" };
const REFLEXIVE_LABELS = { "daily-routine": "daily routine", "meaning-change": "meaning change" };
const PRESENT_PERFECT_LABELS = {
  "regular-ado": "regular -ado", "regular-ido": "regular -ido", "irregular-participle": "irregular participle",
  "haber-not-tener": "haber not tener", "negatives-and-questions": "negatives and questions",
};
const PRESENT_CONTINUOUS_LABELS = {
  "regular-ando": "regular -ando", "regular-iendo": "regular -iendo", "irregular-gerund": "irregular gerund",
  "pronoun-placement": "pronoun placement", "gerund-or-infinitive": "gerund or infinitive",
};

export const DEFAULT_FILTER_LABEL = { label: "Verb", all: "All verbs" };
export const DEFAULT_CHART_LABEL = "Verb conjugation chart";

export const QUIZ_CONFIG: Record<QuizId, QuizConfigEntry> = {
  gustar: {
    title: "Gustar Patterns Quiz",
    eyebrow: "Gustar patterns",
    heading: "Build the sentence, prove the rule.",
    copy: "Practise Spanish verbs that work like gustar with short, original sentences.",
    description: "Practise gustar and gustar-pattern verbs (encantar, interesar, molestar, doler and more) with original Spanish sentences, instant explanations and audio.",
    levelBand: "A1-B1",
    questions: ALL_QUESTIONS,
    forms: VERB_FORMS,
    storageKey: "gustar-quiz-progress-v1",
    filterKey: "gustar-quiz-filters-v1",
    backupName: "spanish-gustar-quiz-progress.json",
    sources: [],
    rule: ruleForTense(),
    // The answer is a pronoun + conjugated verb (e.g. "me gusta"), not a form of the
    // bare infinitive shown here (e.g. "gustar"), so showing it in the blank would mislead.
    showInfinitiveBlank: false,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Gustar pattern"),
    chart: { blocks: CHART_BLOCKS.gustar, sections: "group", link: "chart" },
    iconPath: "M20.8 8.6c0 4.1-5.1 8.4-8.8 11.2C8.3 17 3.2 12.7 3.2 8.6a5 5 0 0 1 8.8-3.2 5 5 0 0 1 8.8 3.2Z",
  },
  "ser-estar": {
    title: "Ser vs Estar Quiz",
    eyebrow: "Ser vs estar",
    heading: "Name the state. Notice the frame.",
    copy: "Choose ser or estar through descriptions, locations, events and changing states.",
    description: "Choose ser or estar through about 150 sentences covering identity, description, location, events and changing states, with instant explanations for every answer.",
    levelBand: "A1-B1",
    questions: SER_ESTAR_QUESTIONS,
    forms: SER_ESTAR_FORMS,
    storageKey: "ser-estar-quiz-progress-v1",
    filterKey: "ser-estar-quiz-filters-v1",
    backupName: "spanish-ser-estar-quiz-progress.json",
    sources: [{ label: "Instituto Cervantes: ser y estar", href: "https://cvc.cervantes.es/ensenanza/ese/programa_17/aprendiz_17.htm" }, { label: "Instituto Cervantes: actividad B1", href: "https://cvc.cervantes.es/ensenanza/actividades_ave/nivelii/ficha_20.htm" }],
    rule: { title: "Ser frames what something is. Estar frames how or where it is now.", body: "Use ser for identity, origin, material, time and defining qualities. Use estar for location, condition and a state linked to a situation.", singular: "La camisa es azul.", plural: "La camisa está mojada." },
    groupLabels: { "ser-estar": "ser / estar" },
    ruleKey: () => "ser-estar",
    ruleLabel: () => "Ser vs estar",
    chart: { blocks: CHART_BLOCKS.serEstar, sections: "group", link: "chart" },
    iconPath: "m3 10 9-7 9 7M4 10h16M5 10v9m5-9v9m4-9v9m5-9v9M3 21h18",
  },
  "preterite-imperfect": {
    title: "Preterite vs Imperfect Quiz",
    eyebrow: "Preterite vs imperfect",
    heading: "Choose the past-tense frame.",
    copy: "Practise completed actions, repeated habits, background scenes and interruptions.",
    description: "Practise preterite vs imperfect with about 150 sentences covering completed actions, past habits, background scenes and interruptions, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: PRETERITE_IMPERFECT_QUESTIONS,
    forms: PRETERITE_IMPERFECT_FORMS,
    storageKey: "preterite-imperfect-quiz-progress-v1",
    filterKey: "preterite-imperfect-quiz-filters-v1",
    backupName: "spanish-preterite-imperfect-quiz-progress.json",
    sources: [],
    rule: { title: "Preterite completes the event. Imperfect describes the frame.", body: "Use preterite for completed actions, sequences, starts and changes. Use imperfect for habits, ongoing actions, background details and repeated past situations.", singular: "Ayer fui al mercado.", plural: "De niño iba al parque." },
    ruleKey: (question) => (question.tense === "preterite" ? "preterite" : "imperfect"),
    ruleLabel: (key) => (key === "preterite" ? "Preterite" : "Imperfect"),
    chart: { blocks: CHART_BLOCKS.preteriteImperfect, sections: "group", link: "chart", regularity: PRETERITE_IMPERFECT_REGULARITY },
    iconPath: "M12 6c-3.2-2-6.3-2.3-10-1v14c3.7-1.3 6.8-1 10 1 3.2-2 6.3-2.3 10-1V5c-3.7-1.3-6.8-1-10 1Zm0 0v14",
  },
  "por-para": {
    title: "Por vs Para Quiz",
    eyebrow: "Por vs para",
    heading: "Name the reason. Name the goal.",
    copy: "Choose por or para through cause, duration, exchange, purpose, recipients and deadlines.",
    description: "Choose por or para with about 150 sentences covering cause, duration, exchange, means, purpose, recipients, deadlines and destinations, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: POR_PARA_QUESTIONS,
    forms: POR_PARA_FORMS,
    storageKey: "por-para-quiz-progress-v1",
    filterKey: "por-para-quiz-filters-v1",
    backupName: "spanish-por-para-quiz-progress.json",
    sources: [],
    chartLabel: "Usage examples",
    rule: { title: "Por looks back to the cause. Para looks ahead to the goal.", body: "Use por for cause, duration, exchange, means and movement through a place. Use para for purpose, recipients, deadlines and destinations.", singular: "Lo hice por ti.", plural: "Lo hice para ti." },
    groupLabels: { "por-para": "por / para" },
    ruleKey: () => "por-para",
    ruleLabel: () => "Por vs para",
    chart: { blocks: CHART_BLOCKS.porPara, sections: "shared", link: "explainer" },
    explanationNeedsCue: false,
    iconPath: "M12 3v18M4 7h14l3 3-3 3H4l-3-3 3-3Zm16 9H6l-3 3 3 3h14l3-3-3-3Z",
  },
  "object-pronouns": {
    title: "Object Pronouns Quiz",
    eyebrow: "Object pronouns",
    heading: "Replace the object. Keep the meaning.",
    copy: "Swap nouns for me, te, lo, la, le, nos, los, las, les and double pronouns like se lo.",
    description: "Practise Spanish direct, indirect and double object pronouns with about 150 sentences covering placement, attachment to gerunds and infinitives, and le turning into se, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: OBJECT_PRONOUN_QUESTIONS,
    forms: OBJECT_PRONOUN_FORMS,
    storageKey: "object-pronouns-quiz-progress-v1",
    filterKey: "object-pronouns-quiz-filters-v1",
    backupName: "spanish-object-pronouns-quiz-progress.json",
    sources: [],
    rule: { title: "Indirect before direct. Le and les become se.", body: "Put object pronouns before a conjugated verb, or attach them to a gerund or infinitive. With two pronouns, the indirect one goes first, and le or les turns into se before lo, la, los or las.", singular: "Le doy el libro → Se lo doy.", plural: "Les doy las llaves → Se las doy." },
    // The blank holds pronouns, not a form of anything shown in `group` (the pronoun type).
    showInfinitiveBlank: false,
    filterLabel: { label: "Pronoun type", all: "All pronoun types" },
    chartLabel: "Pronoun chart",
    introducedOn: "2026-09-23",
    groupLabels: OBJECT_PRONOUN_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Object pronouns", OBJECT_PRONOUN_LABELS),
    chart: { blocks: CHART_BLOCKS.objectPronouns, sections: "group", link: "chart" },
    iconPath: "M4 12.5l5 5L20 7",
  },
  "saber-conocer": {
    title: "Saber vs Conocer Quiz",
    eyebrow: "Saber vs conocer",
    heading: "Know the fact. Know the face.",
    copy: "Choose saber or conocer for facts, skills, people, places and the past-tense shift to found out and met.",
    description: "Choose saber or conocer with about 150 sentences covering facts, skills, people, places, familiarity and the past-tense meanings supe (found out) and conocí (met), with an explanation for every answer.",
    levelBand: "A1-B1",
    questions: SABER_CONOCER_QUESTIONS,
    forms: SABER_CONOCER_FORMS,
    storageKey: "saber-conocer-quiz-progress-v1",
    filterKey: "saber-conocer-quiz-filters-v1",
    backupName: "spanish-saber-conocer-quiz-progress.json",
    sources: [],
    rule: { title: "Saber knows facts and skills. Conocer knows people, places and things.", body: "Use saber for information, before que, si or a question word, and with an infinitive for skills. Use conocer for people (with the personal a), places and familiarity with a work or field. In the preterite, supe means found out and conocí means met.", singular: "Sé dónde vive Ana.", plural: "Conozco a Ana." },
    filterLabel: { label: "Usage", all: "All usages" },
    introducedOn: "2026-10-02",
    groupLabels: SABER_CONOCER_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Saber vs conocer", SABER_CONOCER_LABELS),
    // Its groups are usages, not verbs: the topic-level chart is one section with both full paradigms.
    chart: { blocks: CHART_BLOCKS.saberConocer, sections: "group-or-shared", link: "chart" },
    iconPath: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z",
  },
  "reflexive-verbs": {
    title: "Reflexive Verbs Quiz",
    eyebrow: "Reflexive verbs",
    heading: "Find the subject. Mirror it back.",
    copy: "Practise me, te, se, nos and os with everyday routines, feelings, movement and verbs whose meaning changes with se.",
    description: "Practise Spanish reflexive verbs with about 150 sentences covering daily routines, movement, emotions, verbs like irse and acordarse whose meaning changes, pronoun placement with infinitives and gerunds, and idioms, with an explanation for every answer.",
    levelBand: "A1-B1",
    questions: REFLEXIVE_VERB_QUESTIONS,
    forms: REFLEXIVE_FORMS,
    storageKey: "reflexive-verbs-quiz-progress-v1",
    filterKey: "reflexive-verbs-quiz-filters-v1",
    backupName: "spanish-reflexive-verbs-quiz-progress.json",
    sources: [],
    rule: { title: "The pronoun mirrors the subject.", body: "When the subject does the action to itself, add me, te, se, nos or os to match it. Put the pronoun before a conjugated verb, or attach it to an infinitive or gerund. Some verbs change meaning with se: ir means go, irse means leave.", singular: "Yo me levanto a las siete.", plural: "Vamos a levantarnos temprano." },
    filterLabel: { label: "Usage", all: "All usages" },
    chartLabel: "Reflexive chart",
    // Set to the production go-live day so the streak never requires this activity on earlier days.
    introducedOn: "2026-10-16",
    groupLabels: REFLEXIVE_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Reflexive verbs", REFLEXIVE_LABELS),
    chart: { blocks: CHART_BLOCKS.reflexive, sections: "shared", link: "chart" },
    // A circular arrow: the action turns back on the subject.
    iconPath: "M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4",
  },
  "present-perfect": {
    title: "Present Perfect Quiz",
    eyebrow: "Present perfect",
    heading: "Haber first. Then the participle.",
    copy: "Practise he, has, ha, hemos, habéis and han with regular and irregular participles in recent-past and life-experience sentences.",
    description: "Practise the Spanish present perfect with about 150 sentences covering haber in every person, regular -ado and -ido participles, common irregular participles like hecho, dicho and visto, why tener never forms the perfect, and word order with pronouns and negatives, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: PRESENT_PERFECT_QUESTIONS,
    forms: PRESENT_PERFECT_FORMS,
    storageKey: "present-perfect-quiz-progress-v1",
    filterKey: "present-perfect-quiz-filters-v1",
    backupName: "spanish-present-perfect-quiz-progress.json",
    sources: [],
    rule: { title: "Haber plus the participle, never split.", body: "Conjugate haber in the present (he, has, ha, hemos, habéis, han) and add the participle: -ado for -ar verbs, -ido for -er and -ir verbs, or an irregular form like hecho, dicho or visto. The participle never changes, tener never replaces haber, and pronouns and no go before haber.", singular: "Hoy he comido paella.", plural: "¿Habéis visto la película?" },
    filterLabel: { label: "Usage", all: "All usages" },
    chartLabel: "Perfect chart",
    // Set to the production go-live day so the streak never requires this activity on earlier days.
    introducedOn: "2026-11-01",
    groupLabels: PRESENT_PERFECT_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Present perfect", PRESENT_PERFECT_LABELS),
    chart: { blocks: CHART_BLOCKS.presentPerfect, sections: "shared", link: "chart" },
    // A clock hand landing on now: past actions that reach the present.
    iconPath: "M12 3a9 9 0 1 0 9 9M12 7v5h5",
  },
  "present-continuous": {
    title: "Present Continuous Quiz",
    eyebrow: "Present continuous",
    heading: "Estar now. Then the gerund.",
    copy: "Practise estoy, estás, está, estamos, estáis and están with -ando and -iendo gerunds, irregular gerunds and pronoun placement.",
    description: "Practise the Spanish present continuous with about 150 sentences covering estar in every person, regular -ando and -iendo gerunds, irregular gerunds like pidiendo, durmiendo and leyendo, where pronouns go, and when Spanish needs the infinitive instead of -ing, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: PRESENT_CONTINUOUS_QUESTIONS,
    forms: PRESENT_CONTINUOUS_FORMS,
    storageKey: "present-continuous-quiz-progress-v1",
    filterKey: "present-continuous-quiz-filters-v1",
    backupName: "spanish-present-continuous-quiz-progress.json",
    sources: [],
    rule: { title: "Estar plus the gerund, for what is happening now.", body: "Conjugate estar in the present (estoy, estás, está, estamos, estáis, están) and add the gerund: -ando for -ar verbs, -iendo for -er and -ir verbs, with changes like pidiendo, durmiendo and leyendo. Pronouns go before estar or attach to the gerund with an accent. After a preposition or as a noun, Spanish uses the infinitive, not the gerund.", singular: "Ahora estoy leyendo.", plural: "¿Estáis viendo la tele?" },
    filterLabel: { label: "Usage", all: "All usages" },
    chartLabel: "Continuous chart",
    // Set to the production go-live day so the streak never requires this activity on earlier days.
    introducedOn: "2026-11-07",
    groupLabels: PRESENT_CONTINUOUS_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Present continuous", PRESENT_CONTINUOUS_LABELS),
    chart: { blocks: CHART_BLOCKS.presentContinuous, sections: "shared", link: "chart" },
    // A play arrow inside a circle: an action in progress right now.
    iconPath: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M10 8.5v7l5.5-3.5z",
  },
  conditionals: {
    title: "Conditionals Quiz",
    eyebrow: "Conditionals",
    heading: "Real, imagined or too late.",
    copy: "Practise si clauses with the present, the imperfect subjunctive and hubiera, the conditional and its irregular stems, and polite requests.",
    description: "Practise Spanish conditional sentences with about 150 sentences covering real conditions, imagined conditions with the imperfect subjunctive, the conditional and its irregular stems, past conditions with hubiera and habría, and polite requests, with an explanation for every answer.",
    levelBand: "B1-B2",
    questions: CONDITIONALS_QUESTIONS,
    forms: CONDITIONALS_FORMS,
    storageKey: "conditionals-quiz-progress-v1",
    filterKey: "conditionals-quiz-filters-v1",
    backupName: "spanish-conditionals-quiz-progress.json",
    sources: [],
    rule: { title: "After si, never the conditional or the future.", body: "A real condition takes si plus the present, then the future, the present or an order. An imagined one takes si plus the imperfect subjunctive, then the conditional. A past that did not happen takes si plus hubiera and the participle, then habría and the participle. The conditional on its own makes a request polite.", singular: "Si tengo tiempo, iré.", plural: "Si tuviera tiempo, iría." },
    filterLabel: { label: "Usage", all: "All usages" },
    chartLabel: "Conditionals chart",
    // Set to the production go-live day so the streak never requires this activity on earlier days.
    introducedOn: "2026-11-28",
    groupLabels: CONDITIONALS_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Conditionals", CONDITIONALS_LABELS),
    chart: { blocks: CHART_BLOCKS.conditionals, sections: "shared", link: "chart" },
    // A path that forks in two: if one thing happens, then another.
    iconPath: "M6 21V12a6 6 0 0 1 6-6h6M6 12a6 6 0 0 0 6 6h6M15 3l3 3-3 3M15 15l3 3-3 3",
  },
  "missing-letters": {
    title: "Missing Letters Quiz",
    eyebrow: "Missing letters",
    heading: "One or two letters, spelled right.",
    copy: "Practise Spanish spelling: fill the missing letters in a word, such as written accents, b or v, g or j, silent h, ll or y, c, z, qu and x, rr and ñ.",
    description: "Practise Spanish spelling with about 150 words, each missing one or two letters: written accents, b or v, g or j, silent h, ll or y, c, z, qu and x, and rr or ñ, with an explanation for every answer.",
    levelBand: "A2-B1",
    questions: MISSING_LETTERS_QUESTIONS,
    forms: MISSING_LETTERS_FORMS,
    storageKey: "missing-letters-quiz-progress-v1",
    filterKey: "missing-letters-quiz-filters-v1",
    backupName: "spanish-missing-letters-quiz-progress.json",
    sources: [],
    // The answer is the missing letters, not a verb form, so the blank is a plain question mark.
    showInfinitiveBlank: false,
    // The word the blank sits in is the cue, and the sentence only shows part of it.
    explanationNeedsCue: false,
    rule: { title: "The sound often does not tell you the letter.", body: "Several Spanish letters sound the same: b and v, g and j before e and i, ll and y, c and z, and the silent h. Learn the word with its letters, and use the few rules that do help: a written accent follows where the stress falls, mb and nv fix b and v, and rr is the strong r between vowels.", singular: "Voy a la estación en avión.", plural: "El viaje es en verano." },
    filterLabel: { label: "Spelling", all: "All spelling" },
    chartLabel: "Spelling chart",
    // Set to the production go-live day so the streak never requires this activity on earlier days.
    introducedOn: "2026-12-28",
    groupLabels: MISSING_LETTERS_LABELS,
    ruleKey: (question) => question.group,
    ruleLabel: prefixed("Missing letters", MISSING_LETTERS_LABELS),
    chart: { blocks: CHART_BLOCKS.missingLetters, sections: "shared", link: "chart" },
    // A word with a gap in it: letters, a dashed blank, a letter.
    iconPath: "M3 17V8l3.5 6L10 8v9M13 17h3M19 14v3",
  },
};

/** Every registered quiz id, in registry order. The single source other modules should
 * iterate from instead of each re-deriving `Object.keys(QUIZ_CONFIG)` for themselves. */
export const QUIZ_IDS = Object.keys(QUIZ_CONFIG) as QuizId[];

/** Type guard for a value read from a URL param or storage. Adding a quiz to
 * QUIZ_CONFIG is enough to make this (and anything built on it) recognise it. */
export const isQuizId = (value: string | null | undefined): value is QuizId =>
  !!value && Object.prototype.hasOwnProperty.call(QUIZ_CONFIG, value);

/** Resolves a `?quiz=` param to a known quiz id, falling back when it's missing or unknown. */
export const resolveQuizId = (value: string | null | undefined, fallback: QuizId = "gustar"): QuizId =>
  isQuizId(value) ? value : fallback;

/** What a learner sees for a quiz's group key: its label, or the key itself where they are the same. */
export const groupLabel = (quizId: QuizId, key: string): string => QUIZ_CONFIG[quizId].groupLabels?.[key] ?? key;

/** The quiz's group keys, in the order its filter and chart list them. */
export const groupKeys = (quizId: QuizId): string[] => Object.keys(QUIZ_CONFIG[quizId].forms);
