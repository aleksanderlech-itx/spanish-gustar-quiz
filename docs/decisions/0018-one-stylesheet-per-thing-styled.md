# 0018. One stylesheet per thing styled, spacing on a 4px scale, two button variants

- Status: Accepted
- Date: 2026-12-09
- Source: issue #178

## Context

The app loaded `globals.css`, then `issue-5-design.css`, `quiz-layout-fix.css` and
`editorial-polish.css`: layers of overrides on top of each other, about 6,900 lines
in all. `.primary` and `.secondary` were styled in three files, bare `button` rules
in eight, and padding used about 100 different literal pixel values. A component's
look depended on load order and on its container, so a fix in one place broke
another. The clearest symptom: the "Add to your board" button had no horizontal
padding, because `.secondary` relied on its container for it.

About 40% of the CSS styled classes no component rendered any more (the old quiz
screen, library, conjugation modal and flashcard home), and many declarations were
always overridden by a later rule for the same selector.

The owner chose a 4px spacing scale over role-named tokens, and one look for every
filled and outlined button while each screen keeps its own button sizes.

## Decision

1. Stylesheets are named by what they style, one per area: `base`, `tokens`,
   `buttons`, `board`, `topic`, `round`, `results`, `flashcards`, `verb-chart`,
   `drawer`, `dialogs`, and the existing `activity-chrome`, `test-mode`, `mistakes`,
   `activity-selection`, `consent`, `site-footer`, `sentence-builder`. No stylesheet
   exists only to override another. `app/layout.tsx` imports them all.
2. A component is defined once, in its area's stylesheet. A rule shared by several
   components (for example a card radius) is written once with a selector list, not
   repeated per file.
3. Buttons have two variants, both in `buttons.css`: `.primary` (filled) and
   `.secondary` (outlined). Every filled or outlined button carries one of them. A
   screen's own class may set height, width, padding, margin, font size and layout;
   never border, radius, background, colour, font weight or shadow.
4. Every padding uses a spacing token: `--space-1` to `--space-16` in `tokens.css`,
   4px steps (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). No literal pixel padding.
   `tests/spacing-tokens.test.mjs` enforces this.
5. Delete CSS when the class it styles is no longer rendered.

## Consequences

- A button or card looks the same on every screen, and changing a variant changes
  it everywhere.
- Padding values moved by up to 4px when they snapped to the scale (values between
  two steps rounded up). Screens look slightly roomier.
- Margins and gaps still use literal values. Moving them to the scale is a later
  change.
- A new screen picks a variant and a token instead of writing its own values. A
  value the scale lacks needs a new token, added here first.
