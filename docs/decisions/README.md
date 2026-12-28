# Decision log

One file per decision that shapes how the project is built or how work is
done. Each record says what was decided, why, and what it costs, so a later
change can tell whether the reasoning still holds.

## Adding a record

1. Copy the format below into `NNNN-short-title.md`, using the next free number.
2. Fill in every section. Link the PR or issue the decision came from.
3. Add a line to the index.
4. If the decision adds a rule that every session must follow, add it to
   "Project rules" below, linking the record. Do not copy it into `CLAUDE.md`:
   that file only points here.

A decision that is replaced is not deleted: set its status to
`Superseded by NNNN` and add the new record.

```markdown
# NNNN. Title

- Status: Accepted | Superseded by NNNN
- Date: YYYY-MM-DD
- Source: PR or issue link

## Context

What problem or situation called for a decision.

## Decision

What was decided, stated as rules where possible.

## Consequences

What this makes easier, what it costs, and what every later change must do.
```

## Project rules

Standing rules that apply to every change. Workflow rules (commit often, PR
with preview link, no production deploy without an explicit greenlight, delete
obsolete branches) live in `CLAUDE.md`. The rules below cover writing and
content. Each links to the record that explains it.

1. Ask when scope is ambiguous. Do not assume. Get explicit confirmation
   before scope expands.
2. No em dashes or en dashes anywhere: copy, code comments, data, docs, UI
   text.
3. Professional tone. No emoticons.
4. UI border radius is reduced by 50% relative to the current design. Do not
   apply full radius universally.
5. Explanations are in English only. Use neutral standard Spanish; regional
   forms only when they are the point of the item, flagged in the PR.
6. Do not hard-code the number of topics or a hand-written topic list in copy
   or docs. Say "about 150" for sentences per topic, never an exact figure.
   See [0003](0003-content-counts-and-notes-for-every-activity.md).
7. Every activity has its own entry in Notes, and ships with it. See
   [0003](0003-content-counts-and-notes-for-every-activity.md).
8. Docs ship with the feature: update How to use, About, meta descriptions,
   Notes and `docs/` in the same PR. See
   [0003](0003-content-counts-and-notes-for-every-activity.md).
9. Ko-fi is for tips only. No membership tiers or member-only content may be
   described anywhere. See [0004](0004-kofi-tips-only.md).
10. Every activity supports test mode. See
    [0001](0001-test-mode-for-every-activity.md).
11. Record every new decision here, in the PR that implements it.
12. The manual test plan is `docs/manual-test-plan.md`. A PR that changes
    anything a tester can see or do updates it in the same PR. See
    [0005](0005-manual-test-plan-location.md).
13. A wrong answer option must be wrong in every region and every reading of
    the sentence. See [0006](0006-wrong-options-wrong-in-every-region.md).
14. A question id is written in its seed row and belongs to one sentence for
    good: never renumber or reuse one. A content change updates
    `tests/question-id-snapshot.json` with its script in the same PR. See
    [0007](0007-question-ids-are-explicit-and-permanent.md).
15. The user chooses the Board. A new activity appears on the Selection screen,
    starts on the Shelf for users who already have a Board, and is offered once
    as a New Suggestion; never add it to their Board by default. See [0008](0008-user-chosen-board.md).
16. An activity id never changes and is never reused. Stored data keeps ids the
    build does not know; filter them only when evaluating, never when writing.
    See [0009](0009-activity-ids-are-permanent.md).
17. A change to a stored shape raises the schema version and adds an upgrade
    step and shape check in `app/stored-data.ts`. Every stored key is in its
    `BACKUP_KEYS`. See [0010](0010-stored-data-schema-and-migrations.md).
18. No analytics, tracker or non-essential cookie loads before the visitor
    chooses "Accept"; each one is listed on `/privacy`. See
    [0012](0012-analytics-only-with-consent.md).
19. Every page has the same footer, rendered only by the layout. Activities in
    it come from the registry; never add a page's own footer or a hand-written
    activity list. See [0014](0014-one-shared-footer.md).
20. Conditionals owns every si clause with the imperfect or pluperfect
    subjunctive. Other subjunctive activities do not use si clauses or como si,
    and never share its chip prefix. See [0015](0015-conditionals-own-si-clauses.md).
21. Store a group, or any value a learner's browser keeps, by a fixed key,
    never by the text shown; the label lives in config. See
    [0017](0017-group-keys-not-labels.md).
22. Style each component once, in the stylesheet named for its area. Buttons
    use `.primary` or `.secondary`; a screen may only size or place them. Every
    padding uses a `--space-*` token. See
    [0018](0018-one-stylesheet-per-thing-styled.md).
23. The streak skips a Saturday or Sunday not done; a missed weekday ends it.
    A streak rule change never recalculates the stored count. See
    [0019](0019-missed-weekend-keeps-streak.md).
24. Tutorial video captions come only from `app/tutorials.ts`; a step change
    re-renders and commits `public/tutorials/` in the same PR. See
    [0022](0022-tutorial-and-launch-videos.md).
25. Every new activity gets a 35-second launch lesson as a Reel and a feed
    post. Its PR adds the lesson slides and its entries in
    `tutorial-videos/SOCIAL-POSTS.md`. See
    [0022](0022-tutorial-and-launch-videos.md).
26. A launch post goes out only once its activity is live in production. A
    late release moves its posts by the same days; an early release keeps
    the planned dates. See [0022](0022-tutorial-and-launch-videos.md).

## Index

| # | Decision | Status | Date |
| --- | --- | --- | --- |
| [0001](0001-test-mode-for-every-activity.md) | Test mode support for every activity | Accepted | 2026-10-16 |
| [0002](0002-quiz-engine-ui-direction.md) | Quiz engine UI direction | Accepted | 2026-08-11 |
| [0003](0003-content-counts-and-notes-for-every-activity.md) | Content counts and a Notes entry for every activity | Accepted | 2026-10-18 |
| [0004](0004-kofi-tips-only.md) | Ko-fi is for tips only | Accepted | 2026-10-18 |
| [0005](0005-manual-test-plan-location.md) | One manual test plan, kept in docs and updated with each feature | Accepted | 2026-10-18 |
| [0006](0006-wrong-options-wrong-in-every-region.md) | Wrong options must be wrong in every region | Accepted | 2026-11-01 |
| [0007](0007-question-ids-are-explicit-and-permanent.md) | Question ids are explicit and permanent | Accepted | 2026-11-11 |
| [0008](0008-user-chosen-board.md) | The Board is chosen by the user | Accepted, amended by 0011 | 2026-11-21 |
| [0009](0009-activity-ids-are-permanent.md) | Activity ids are permanent | Accepted | 2026-11-21 |
| [0010](0010-stored-data-schema-and-migrations.md) | One schema version for stored data, upgraded in one place | Accepted | 2026-11-21 |
| [0011](0011-starter-board-and-shelf-in-drawer.md) | New users start with a starter Board; the Shelf lives in the drawer | Accepted | 2026-11-21 |
| [0012](0012-analytics-only-with-consent.md) | Analytics load only with opt-in consent | Accepted | 2026-11-22 |
| [0013](0013-sentence-builder.md) | Sentence Builder: one Activity, every Token in the answer, right or wrong as a whole | Accepted | 2026-11-23 |
| [0014](0014-one-shared-footer.md) | One footer, shared by every page | Accepted | 2026-11-23 |
| [0015](0015-conditionals-own-si-clauses.md) | Conditionals: one activity owns every si clause | Accepted | 2026-11-28 |
| [0016](0016-flashcards-number-of-words.md) | Flashcards: chosen number of words sets the round and the daily goal | Accepted | 2026-12-05 |
| [0017](0017-group-keys-not-labels.md) | Groups are stored by key, never by the text on screen | Accepted | 2026-11-24 |
| [0018](0018-one-stylesheet-per-thing-styled.md) | One stylesheet per thing styled, spacing on a 4px scale, two button variants | Accepted | 2026-12-09 |
| [0019](0019-missed-weekend-keeps-streak.md) | A missed weekend does not break the streak | Accepted | 2026-12-09 |
| [0020](0020-finished-means-the-sentences-it-had.md) | Finished means every sentence the quiz had when it was finished | Accepted | 2026-12-14 |
| [0021](0021-retry-works-like-a-regular-round.md) | A mistakes retry settles like a regular round: right or corrected leaves the notebook | Accepted | 2026-12-28 |
| [0022](0022-tutorial-and-launch-videos.md) | Tutorial videos and activity launch posts | Accepted | 2026-11-23 |
