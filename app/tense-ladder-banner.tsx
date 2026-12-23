"use client";

import { useEffect, useState } from "react";
import { appSessionStorage } from "./storage";

export const TENSE_LADDER_URL = "https://verbs.spanish-quizz.es";
export const TENSE_LADDER_BANNER_DISMISSED_KEY = "spanish-tense-ladder-banner-dismissed";

/** The four rungs of the example verb, in ladder order. Colors match the Tense Ladder app. */
const RUNGS = [
  { tense: "Presente", form: "voy", color: "#F2A81D" },
  { tense: "Pretérito", form: "fui", color: "#C4553F" },
  { tense: "Perfecto", form: "he ido", color: "#9CC3E6" },
  { tense: "Futuro", form: "iré", color: "#B9A3D6" },
];

/** Promotes the separate Tense Ladder app on the Board. Closing it hides it for the rest of the browser session. */
export default function TenseLadderBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(appSessionStorage.getItem(TENSE_LADDER_BANNER_DISMISSED_KEY) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const close = () => {
    try {
      appSessionStorage.setItem(TENSE_LADDER_BANNER_DISMISSED_KEY, "1");
    } catch {
      // Blocked storage: the banner simply returns on the next load.
    }
    setVisible(false);
  };

  return (
    <aside className="tl-banner" aria-label="Tense Ladder">
      <div className="tl-banner-text">
        <p className="eyebrow">New activity</p>
        <h2>Climb the Tense Ladder</h2>
        <p className="tl-banner-sub">Pick one verb and practice it in four tenses, rung by rung.</p>
        <a className="primary tl-banner-cta" href={TENSE_LADDER_URL} target="_blank" rel="noreferrer">Start with ir</a>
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
