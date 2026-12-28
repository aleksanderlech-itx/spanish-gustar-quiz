import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../../site-header";
import { SITE_CONFIG } from "../../site-config";
import styles from "../../prose-page.module.css";

const TITLE = "Spanish Spelling: Accents, B or V, G or J and 4 Common Mistakes";
const DESCRIPTION = "The written accent rules in one table, how to choose between b and v, g and j, ll and y, the silent h, and the four spelling mistakes that keep coming back.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/notes/missing-letters-mistakes",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Spanish spelling: accents, b or v, g or j and 4 common mistakes",
  description: DESCRIPTION,
  url: `${SITE_CONFIG.url}/notes/missing-letters-mistakes`,
  inLanguage: "en",
  isPartOf: { "@type": "WebSite", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
};

const ACCENTS = [
  { stress: "Last syllable", ending: "a vowel, n or s", accent: "Written accent", example: "café, avión, inglés" },
  { stress: "Next to last syllable", ending: "another consonant", accent: "Written accent", example: "árbol, fácil, lápiz" },
  { stress: "Next to last syllable", ending: "a vowel, n or s", accent: "No accent", example: "casa, joven, lunes" },
  { stress: "Three syllables from the end", ending: "anything", accent: "Always an accent", example: "teléfono, música, sábado" },
];

export default function MissingLettersMistakesPost() {
  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <SiteHeader />

      <section className={styles.intro}>
        <p className={styles.eyebrow}>Notes</p>
        <h1>Spanish spelling: accents, b or v, g or j and 4 common mistakes</h1>
        <p className={styles.lead}>
          Spanish spelling is close to the sound, with a handful of exceptions: letters that sound the same, a letter that
          is never pronounced, and accents that follow the stress. Learn the written accent rule below, then the four
          mistakes that trip learners up.
        </p>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>01</p>
        <div className={styles.sectionBody}>
          <h2>When a word takes a written accent</h2>
          <div className={`${styles.tableWrap}`}>
            <table className={`${styles.table} ${styles.stacked}`}>
              <thead>
                <tr><th scope="col">Stress falls on</th><th scope="col">Word ends in</th><th scope="col">Result</th><th scope="col">Example</th></tr>
              </thead>
              <tbody>
                {ACCENTS.map((row) => (
                  <tr key={row.stress + row.ending}>
                    <th scope="row">{row.stress}</th>
                    <td data-label="Word ends in">{row.ending}</td>
                    <td data-label="Result">{row.accent}</td>
                    <td data-label="Example" lang="es">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Count the syllables from the end and find the stressed one. If the stress falls where the word would
            naturally put it, no accent is needed: a word ending in a vowel, n or s is stressed on the next to last
            syllable (casa, joven). Any other stress needs a written accent to show it.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>02</p>
        <div className={styles.sectionBody}>
          <h2>Letters that sound the same</h2>
          <p>
            B and v are the same sound in Spanish, so the spelling comes with the word: hablar, vivir. Two rules help:
            mb is always b (cambiar) and nv is always v (invierno). The same holds for ll and y in most regions
            (calle, playa), and for c before e and i against z before a, o and u (cielo, zapato). Learn each
            word with its letters, and the pairs below are the ones to practise.
          </p>
          <p>
            G and j sound alike before e and i. Verbs ending in -ger and -gir take g (elegir, proteger), words ending in
            -aje take j (viaje, mensaje), and verbs ending in -jar keep it (viajar). Before a, o and u the j sound is
            always written j (joven, rojo, jueves), because ga, go and gu sound different.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>03</p>
        <div className={styles.sectionBody}>
          <h2>The silent h</h2>
          <p>
            The Spanish h is never pronounced: hacer, hombre and ahora are said without it. It is only a letter you
            have to remember, in the middle of a word as much as at the start (ahora, zanahoria, prohibir). Words that
            start with hue- and hie- keep it too: huevo, hueso, hielo.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>04</p>
        <div className={styles.sectionBody}>
          <h2>Mistake 1: leaving out the accent</h2>
          <p>
            Avion, cancion, tambien and ingles are spelled wrong: each is stressed on the last syllable and ends in n or
            s, so it needs the written accent. On a phone or a foreign keyboard, hold the vowel to get the accented
            letter.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>05</p>
        <div className={styles.sectionBody}>
          <h2>Mistake 2: spelling by ear, b for v</h2>
          <p>
            Vamos a bolver and un coche biejo come from writing what you hear. Both letters sound the same, so check the
            word: volver and viejo take v. When a word has mb or nv, you never have to guess: cambiar and invierno.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>06</p>
        <div className={styles.sectionBody}>
          <h2>Mistake 3: g for j, or the other way round</h2>
          <p>
            Viage and gefe are common slips, because g and j sound the same before e. Viaje and jefe take j. Words
            ending in -aje always do, and verbs ending in -ger and -gir, such as elegir, take g.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.sectionNumber}>07</p>
        <div className={styles.sectionBody}>
          <h2>Mistake 4: a single r for rr, and n for ñ</h2>
          <p>
            Between vowels, the strong rolled r needs rr: guitarra, tierra, arroz. A single r there sounds soft and
            is a different word: caro is expensive, carro is a car. The ñ is a letter of its own for the ny sound:
            mañana and niño are not the same as manana and nino, which are not Spanish words.
          </p>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>Ready to practise?</p>
        <Link href="/missing-letters">Try the missing letters quiz</Link>
      </footer>
    </main>
  );
}
