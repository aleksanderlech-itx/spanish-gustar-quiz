# 0021. A mistakes retry settles like a regular round

- Status: Accepted
- Date: 2026-12-28
- Source: owner request in the project thread

## Context

The mistake notebook retry kept an entry after a correct answer, so it left only with Dismiss, and every retry used
the topic's round length. In a regular round a missed sentence is cleared once it is answered correctly.

## Decision

1. Before a retry starts, the learner picks how many sentences to retry: 5, 10 or 20, offering only sizes that do
   not exceed the number of listed entries, plus a button for all N when N is below 20 and is not one of them (labelled "All N sentences", or "1 sentence" for one). `sizeLabel` in `app/notebook-retry.ts` builds the labels for both screens.
2. A correct retry answer removes its entry from the notebook.
3. A wrong retry answer keeps the entry, counts the attempt and shows the explanation, then offers a correction:
   the right answer typed or chosen, matching the topic's answer mode. A correct correction removes the entry.
   Moving on without correcting keeps it.
4. Dismiss still removes an entry at any time.
5. Retries stay practice only and write only to the notebook. This replaces the earlier rule that a correct retry
   never removes an entry.
6. Sentence Builder retries follow the same rules. The size picker comes first, a correct sentence removes its entry,
   and a wrong one offers a correction: the learner rebuilds the right sentence from the words, which removes the entry.
   A wrong rebuild clears the line and the entry stays.

## Consequences

- `settleRetry` in `app/notebook.ts` is the one write a retry makes for an answer; `dismissEntry` serves the correction.
- A rule-only entry is removed by the first correct sentence from its subtopic.
