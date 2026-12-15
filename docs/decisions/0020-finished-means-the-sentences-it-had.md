# 0020. Finished means every sentence the quiz had when it was finished

- Status: Accepted
- Date: 2026-12-14
- Source: issue #156

## Context

On every Board open, `isCompletionUnearned` cleared a completion when the regular rounds before it did not cover
the whole bank. It was written to undo completions that an older version saved when only the filtered sentences
ran out. It also fired when a sentence was added to a finished topic: the topic left the Shelf, came back to
today's streak requirement and lost its completion date. Decision 0003 says the number of sentences per topic
may change ("about 150"), so this would repeat at every content correction.

## Decision

1. A quiz is finished when every sentence it has had at that moment was answered in regular rounds.
2. When a quiz is marked finished, the ids of its sentences are stored in `spanish-quiz-completion-banks-v1`
   (a map of activity id to a list of ids). The key is part of backup, restore and reset.
3. `isCompletionUnearned` counts only those recorded ids. A sentence added later never clears a completion. A
   removed sentence is ignored. The new sentence is simply available in the next round.
4. A completion with no recorded ids (saved before this decision) keeps the old check. If it passes, the ids are
   recorded from the current bank, so the next content change cannot clear it. If it fails, it is cleared as
   before.
5. Clearing or redoing a completion clears its recorded ids.
6. Tests do not assert an exact bank size. They set a floor (100) and derive id ranges from the bank length.

## Consequences

- Adding or removing a sentence no longer resets anyone's Shelf, streak requirement or completion date.
- A learner who finished a topic before a sentence was added is not asked to answer it. It shows up if they redo
  the set or practise the topic again.
- A device that loaded no Board between its completion and a content change loses nothing only if the ids were
  recorded; a completion saved before this change and never opened since can still be cleared once by a change.
- Every new stored key is in `BACKUP_KEYS`, so no schema step was needed: a backup without the key restores with
  no recorded ids, which is the legacy case in rule 4.
