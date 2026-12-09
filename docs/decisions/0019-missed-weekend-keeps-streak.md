# 0019. A missed weekend does not break the streak

- Status: Accepted
- Date: 2026-12-09
- Source: issue #182

## Context

The streak counted consecutive calendar days with the daily goal done. A
learner who practised every weekday but took Saturday or Sunday off lost the
whole streak and started again at 1 on Monday. Many learners practise around a
working week, so the rule punished the most common pattern of steady practice.

The counter is stored on each device (`spanish-quiz-streak-counter-v2`) and is
never recalculated when a rule changes. Some learners lost a streak this way on
5 and 6 Dec, before this change.

## Decision

1. A Saturday or Sunday with the daily goal done adds one to the streak, like
   any other day.
2. A Saturday or Sunday not done is skipped: no penalty. The count carries on
   from the last completed day.
3. A missed weekday (Monday to Friday) ends the streak, as before. A missed
   Friday ends it even though the weekend follows.
4. Days are the learner's local calendar days.
5. The rule applies from the day it ships. Stored counts are not recalculated,
   so streaks lost to a weekend before then stay lost. The owner chose this
   over a one-time recount.
6. The week strip is unchanged: a skipped weekend day looks like any other day
   not done.

## Consequences

- `isAlive` in `app/streak.ts` treats the counter as running while every day
  between the last completed day and today is a Saturday or Sunday.
- Re-seeding from the ledger (a device without the v2 counter) skips weekend
  days not done and stores the real last completed day.
- Streak notifications, streak freezes and streak repair are out of scope and
  would need their own decision.
- The "días seguidos" label stays; with weekends optional it reads as
  practice days in a row, not strictly consecutive calendar days.
