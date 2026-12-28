/**
 * What the Tense Ladder banner shows. A visitor sees the full card first. Closing it hides it for the rest of
 * that visit. On the next visit a small strip shows instead. Closing the strip hides the banner for good.
 * "Visit" is a browser session; the number of closes lives in local storage. Like the tutorial flags, this is a
 * one-off screen flag, so it stays out of backup and reset (decision 0010, item 6).
 */
export const TENSE_LADDER_URL = "https://verbs.spanish-quizz.es";
export const TENSE_LADDER_CLOSES_KEY = "spanish-tense-ladder-banner-closes";
/** Set in session storage when the banner is closed, so the same visit does not swap in the strip. */
export const TENSE_LADDER_CLOSED_THIS_VISIT_KEY = "spanish-tense-ladder-banner-closed-this-visit";

export type TenseLadderBannerMode = "full" | "small" | "hidden";

/** Reads a stored close count; anything that is not a whole number of 0 or more counts as 0. */
export const parseCloses = (raw: string | null): number => {
  const value = raw === null ? 0 : Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : 0;
};

export const bannerMode = (closes: number, closedThisVisit: boolean): TenseLadderBannerMode => {
  if (closedThisVisit || closes >= 2) return "hidden";
  return closes === 1 ? "small" : "full";
};
