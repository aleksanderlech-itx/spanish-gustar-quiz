import Link from "next/link";

/** The page for any unknown URL. */
export default function NotFound() {
  return (
    <main className="app-shell">
      <section className="completion-card">
        <p className="eyebrow">Page not found</p>
        <h1>That page does not exist.</h1>
        <p>The link may be old or mistyped. Your quizzes are on the board.</p>
        <div>
          <Link className="primary" href="/">Back to board</Link>
        </div>
      </section>
    </main>
  );
}
