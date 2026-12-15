# 0016. Flashcards: chosen number of words sets the round and the daily goal

- Status: Accepted
- Date: 2026-12-05
- Source: [PR #181](https://github.com/aleksanderlech-itx/spanish-gustar-quiz/pull/181), owner approval of the design and the daily goal, 2026-12-05

## Context

Flashcard rounds were fixed at 20 cards, and the board's daily flashcard goal
was the same fixed 20. The owner asked for a way to pick a shorter round, and
for the difficulty buttons and the new setting to sit together on the
flashcards screen.

## Decision

- **Controls.** The flashcards screen has two dropdowns above the card,
  side by side: Difficulty (All, Easy, Medium, Hard) and Number of words
  (5, 10, 20). They replace the difficulty buttons. Changing either restarts
  the round.
- **Default.** 20 words, the round size before this change.
- **Storage.** Number of words is stored on the device in
  `spanish-flashcards-round-size-v1` as the text "5", "10" or "20", through
  `appStorage`. Any other value reads as 20. Backup, restore and reset carry
  it with the other flashcard settings.
- **Daily goal.** The board's daily flashcard goal equals the chosen number
  of words. Cards reviewed today count toward it as before, capped at 100%.
  The streak is unchanged: any card reviewed counts the day.

## Consequences

- One short round can fill the flashcard goal, so a user on 5 words reaches
  the daily goal with less work than before. This is intended.
- Changing the number of words mid day moves the goal at once: someone who
  reviewed 5 cards on 5 words and then picks 10 sees 5 of 10 again.
- A new round size means a new option in `ROUND_SIZE_OPTIONS` and in the
  backup guard in `app/stored-data.ts`; both must change together.
