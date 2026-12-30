export type SourcedPair = { spanish: string; english: string };
type SourceableQuestion = { id: number; answer: string; before: string; after: string; explanation: string; translation: string; inWord?: boolean };

// An item's seed explanation describes the seed sentence, so it is kept only when
// that sentence is the one shown. Otherwise the item's entry in
// app/explanations-<topic>.ts supplies it (app/item-explanation.ts).
function sentenceKey(sentence: string): string {
  return sentence.normalize("NFC").toLocaleLowerCase("es").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/**
 * Joins each of a quiz's seed questions with its sourced sentence pair. `pairs` is that quiz's own generated
 * table (app/sourced-pairs/<quiz>.ts), so a quiz page loads only its own sentences (issue #145).
 */
export const sourcedPairApplier = (pairs: Record<number, SourcedPair>) => <T extends SourceableQuestion>(question: T): T => {
  const pair = pairs[question.id];
  if (!pair) throw new Error(`Missing sourced sentence pair for question ${question.id}`);
  // A blank inside a word: the sentence is before + answer + after, kept exactly as written.
  if (question.inWord) {
    if (`${question.before}${question.answer}${question.after}`.normalize("NFC") !== pair.spanish.normalize("NFC")) {
      throw new Error(`Sentence pair for question ${question.id} does not match its in-word blank`);
    }
    return { ...question, translation: pair.english };
  }
  // The item's own sentence: keep its blank position and explanation. Searching
  // for the answer would match an earlier, unrelated "La" in "¿La sopa? ... la come".
  if (sentenceKey(`${question.before} ${question.answer} ${question.after}`) === sentenceKey(pair.spanish)) {
    return { ...question, before: question.before.trimEnd(), after: question.after.trimStart(), translation: pair.english };
  }
  const escaped = question.answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, "iu").exec(pair.spanish);
  if (!match) throw new Error(`Sourced sentence for question ${question.id} lacks answer ${question.answer}`);
  return {
    ...question,
    before: pair.spanish.slice(0, match.index).trimEnd(),
    after: pair.spanish.slice(match.index + match[0].length).trimStart(),
    explanation: "",
    translation: pair.english,
  };
};
