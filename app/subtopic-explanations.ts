import { isGustarQuestion } from "./question-kinds.ts";
import type { Question } from "./quiz-data.ts";
import type { QuizId } from "./quiz-meta";
import { IRREGULAR_CONDITIONAL_STEMS } from "./conditionals-stems.ts";

// Fallback explanations, one rule per subtopic, that name the item's cue when it
// has one. Every quiz item has its own explanation (app/explanations-<topic>.ts);
// these cover an item without one, for example in a future retry mode.

const SER_FORMS = new Set(["soy", "eres", "es", "somos", "sois", "son"]);

const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase("es") + value.slice(1);

export function subtopicExplanation(quizId: QuizId, question: Question): string {
  const cue = capitalize(question.cue?.trim() || "The context");
  switch (quizId) {
    case "gustar":
      if (!isGustarQuestion(question)) return `${cue} decides the pronoun and the verb form.`;
      return question.isActivity
        ? `${cue} is the subject, and an infinitive subject always takes singular ${question.verbAnswer}.`
        : `${cue} is the subject and is ${question.subjectNumber}, so ${question.verbAnswer}.`;
    case "ser-estar":
      return SER_FORMS.has(question.answer)
        ? `${cue} decides it: ser is for what something is, such as identity, origin, material, time or events.`
        : `${cue} decides it: estar is for where something is and how it is right now.`;
    case "preterite-imperfect":
      return question.tense === "preterite"
        ? `${cue} marks a completed event, so preterite ${question.answer}.`
        : `${cue} sets background, a habit or an action in progress, so imperfect ${question.answer}.`;
    case "por-para":
      return question.answer === "por"
        ? "Por looks back: cause, exchange, duration, means or movement through a place."
        : "Para looks ahead: purpose, recipient, deadline or destination.";
    case "object-pronouns":
      if (question.group === "direct-object") {
        return `${cue} is what the verb acts on, the direct object, so ${question.answer} copies its gender and number.`;
      }
      if (question.group === "indirect-object") {
        return `${cue} is who receives or is affected, the indirect object, so ${question.answer}.`;
      }
      return `${cue} sets the pair: indirect before direct, and le or les becomes se before lo, la, los or las.`;
    case "saber-conocer": {
      const rule: Record<string, string> = {
        facts: "is information, and knowing information uses saber.",
        skills: "is an infinitive, and saber + infinitive means knowing how to do something.",
        people: "is a person, and knowing a person uses conocer with the personal a.",
        places: "is a place, and being familiar with a place uses conocer.",
        familiarity: "is a work, field or thing you are familiar with, so conocer.",
        "past-meaning": "sets the past meaning: preterite saber means found out, preterite conocer means met.",
      };
      return `${cue} ${rule[question.group] ?? "decides between saber and conocer."}`;
    }
    case "reflexive-verbs": {
      const rule: Record<string, string> = {
        "meaning-change": "decides whether the plain verb or the reflexive one fits, since se changes the meaning.",
        placement: "decides where the pronoun goes: before a conjugated verb, or on the end of an infinitive or gerund.",
      };
      return `${cue} ${rule[question.group] ?? "shows who does the action to themselves, so the reflexive pronoun matches that subject."}`;
    }
    case "present-perfect": {
      const rule: Record<string, string> = {
        "irregular-participle": "sets the perfect, and this verb has an irregular participle that does not end in -ado or -ido.",
        "haber-not-tener": "sets the perfect, which is always haber plus the participle. Tener never forms it.",
        "negatives-and-questions": "sets the perfect. Pronouns, no and adverbs go before haber, never between haber and the participle.",
      };
      return `${cue} ${rule[question.group] ?? "sets the perfect: the present of haber that matches the subject, then the participle."}`;
    }
    case "present-continuous": {
      const rule: Record<string, string> = {
        "irregular-gerund": "sets an action in progress, and this verb has an irregular gerund: e to i, o to u, or y.",
        "pronoun-placement": "decides where the pronoun goes: before estar, or attached to the gerund with an accent, never both.",
        "gerund-or-infinitive": "decides the form: estar plus the gerund for an action in progress, the infinitive after a preposition or as a noun.",
      };
      return `${cue} ${rule[question.group] ?? "sets an action in progress: the present of estar that matches the subject, then the gerund."}`;
    }
    case "missing-letters": {
      const rule: Record<string, string> = {
        accents: "is stressed on the syllable that decides it: the accent follows the stress rules for words ending in a vowel, n or s, or in another consonant.",
        "b-v": "is spelled with the b or the v that belongs to the word. The two sound the same, so learn it with the word.",
        "g-j": "is spelled with the g or the j that belongs to the word. Before e and i the two sound alike, so learn it with the word.",
        "silent-h": "keeps a silent h, which is never pronounced, so the spelling is learned with the word.",
        "ll-y": "is spelled with the ll or the y that belongs to the word. The two can sound alike, so learn it with the word.",
        "c-z-qu-x": "is spelled with c, z, qu or x by sound and position: ce and ci, za, zo and zu, and qu for k before e and i.",
        "rr-and-ntilde": "needs rr for the strong rolled r between vowels, or ñ for the ny sound.",
      };
      return `${cue} ${rule[question.group] ?? "is spelled with the letters that belong to the word."}`;
    }
    case "conditionals": {
      const stem = IRREGULAR_CONDITIONAL_STEMS[question.blankHint ?? ""];
      const stemNote = stem ? ` ${capitalize(question.blankHint ?? "")} becomes ${stem}-.` : "";
      const rule: Record<string, string> = {
        "real-condition": "shows a real, likely condition: si plus the present, then the future, the present or an order. After si, never the future or the conditional.",
        "imperfect-subjunctive": "shows the condition is imagined: si plus the imperfect subjunctive, then the conditional. After si, never the conditional.",
        "regular-conditional": "sets an imagined condition, so the result is the conditional: the whole infinitive plus -ía.",
        "irregular-conditional": `sets an imagined condition, so the result is the conditional.${stemNote}`,
        "past-unreal": "points to a past that did not happen: si plus hubiera and the participle, then habría and the participle. After si, never the conditional.",
        "polite-conditional": `makes this a request or a wish, and the conditional makes it polite.${stemNote}`,
      };
      return `${cue} ${rule[question.group] ?? "decides the form: after si, never the conditional or the future."}`;
    }
  }
}

/** The explanation to show for an item: its own first, the subtopic rule otherwise. */
export function explanationFor(quizId: QuizId, question: Question): string {
  return question.explanation.trim() || subtopicExplanation(quizId, question);
}
