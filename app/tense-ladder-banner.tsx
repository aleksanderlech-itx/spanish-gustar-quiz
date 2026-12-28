"use client";

import { useEffect, useState } from "react";
import { appSessionStorage, appStorage } from "./storage";
import {
  bannerMode, parseCloses, TENSE_LADDER_CLOSED_THIS_VISIT_KEY, TENSE_LADDER_CLOSES_KEY, TENSE_LADDER_URL,
  type TenseLadderBannerMode,
} from "./tense-ladder-banner-state";

/** The four rungs of the example verb, in ladder order. Colors match the Tense Ladder app. */
const RUNGS = [
  { tense: "Presente", form: "voy", color: "#F2A81D" },
  { tense: "Pretérito", form: "fui", color: "#C4553F" },
  { tense: "Perfecto", form: "he ido", color: "#9CC3E6" },
  { tense: "Futuro", form: "iré", color: "#B9A3D6" },
];

const ExternalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6" />
    <path d="M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/** Promotes the separate Tense Ladder app on the Board: the full card, then a small strip on the next visit,
 * then nothing. See `tense-ladder-banner-state.ts`. */
export default function TenseLadderBanner() {
  const [mode, setMode] = useState<TenseLadderBannerMode>("hidden");

  useEffect(() => {
    let next: TenseLadderBannerMode;
    try {
      next = bannerMode(
        parseCloses(appStorage.getItem(TENSE_LADDER_CLOSES_KEY)),
        appSessionStorage.getItem(TENSE_LADDER_CLOSED_THIS_VISIT_KEY) === "1",
      );
    } catch {
      next = "full";
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(next);
  }, []);

  if (mode === "hidden") return null;

  const close = () => {
    try {
      const closes = parseCloses(appStorage.getItem(TENSE_LADDER_CLOSES_KEY));
      appStorage.setItem(TENSE_LADDER_CLOSES_KEY, String(closes + 1));
      appSessionStorage.setItem(TENSE_LADDER_CLOSED_THIS_VISIT_KEY, "1");
    } catch {
      // Blocked storage: the banner simply returns on the next load.
    }
    setMode("hidden");
  };

  if (mode === "small") {
    return (
      <aside className="tl-banner-small" aria-label="Tense Ladder">
        <svg className="tl-banner-mark" width="30" height="30" viewBox="0 0 34 34" aria-hidden="true">
          <rect x="2" y="2" width="30" height="7" fill="#00625D" stroke="#2C2B29" strokeWidth="1.5" />
          <rect x="2" y="13.5" width="30" height="7" fill="#C4553F" stroke="#2C2B29" strokeWidth="1.5" />
          <rect x="2" y="25" width="30" height="7" fill="#F2A81D" stroke="#2C2B29" strokeWidth="1.5" />
        </svg>
        <strong>Tense Ladder</strong>
        <span className="tl-banner-small-text">Our other site: one verb, four tenses</span>
        <a className="primary tl-banner-small-cta" href={TENSE_LADDER_URL} target="_blank" rel="noreferrer">
          Open
          <ExternalIcon />
          <span className="sr-only">(opens another site)</span>
        </a>
        <button type="button" className="tl-banner-close" onClick={close} aria-label="Close the Tense Ladder banner for good">
          <span aria-hidden="true">×</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="tl-banner" aria-label="Tense Ladder">
      <div className="tl-banner-text">
        <p className="eyebrow">Our other site</p>
        <h2>Climb the Tense Ladder</h2>
        <p className="tl-banner-sub">Pick one verb and practice it in four tenses, rung by rung.</p>
        <a className="primary tl-banner-cta" href={TENSE_LADDER_URL} target="_blank" rel="noreferrer">Start with ir
          <ExternalIcon />
          <span className="sr-only">(opens another site)</span>
        </a>
      </div>
      <ul className="tl-banner-rungs" lang="es" aria-label="Example: the verb ir in four tenses">
        {RUNGS.map((rung) => (
          <li key={rung.tense} style={{ borderLeftColor: rung.color }}>
            <span>{rung.tense}</span>
            <strong>{rung.form}</strong>
          </li>
        ))}
      </ul>
      <button type="button" className="tl-banner-close" onClick={close} aria-label="Close the Tense Ladder banner">
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  );
}
