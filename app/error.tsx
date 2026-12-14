"use client";

import Link from "next/link";

/** Shown when a page throws while rendering, in place of a blank screen. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="app-shell">
      <section className="completion-card" aria-live="polite">
        <p className="eyebrow">Something went wrong</p>
        <h2>This page could not be shown.</h2>
        <p>Reload the page to try again. Your progress is stored on this device and has not been changed.</p>
        <div>
          <button type="button" className="primary" onClick={reset}>Reload</button>
          <Link className="secondary" href="/">Back to board</Link>
        </div>
      </section>
    </main>
  );
}
