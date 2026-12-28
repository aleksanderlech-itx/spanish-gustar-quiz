import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../site-header";
import { TUTORIALS } from "../tutorials";
import styles from "./how-to-use.module.css";

export const metadata: Metadata = {
  title: "How to Use",
  description: "How to use Spanish Quizzes, grammar rounds, flashcards, progress, backups, and the mistake notebook.",
  alternates: {
    canonical: "/how-to-use",
  },
};

const UiLabel = ({ children }: { children: React.ReactNode }) => <span className={styles.uiLabel}>{children}</span>;

export default function HowToUsePage() {
  return (
    <main className={styles.page}>
      <SiteHeader />

      <section className={styles.intro}>
        <p className={styles.eyebrow}>Guide</p>
        <h1>How to use Spanish Quizzes</h1>
        <p className={styles.lead}>
          Use short grammar rounds and spaced-repetition flashcards to practise what you need today, then use your history and mistakes to decide what to review next.
        </p>
      </section>

      <nav className={styles.contents} aria-label="On this page">
        <a href="#tutorials">Video tutorials</a>
        <a href="#about">What this app is about</a>
        <a href="#quizzes">Grammar quizzes</a>
        <a href="#flashcards">Flashcards</a>
        <a href="#interface">Interface guide</a>
        <a href="#backup">Backup &amp; restore</a>
        <a href="#mistakes">Mistake notebook</a>
        <a href="#tips">Practice tips</a>
      </nav>

      <section className={styles.practiceLoop} aria-labelledby="practice-loop-title">
        <p className={styles.eyebrow}>A useful routine</p>
        <h2 id="practice-loop-title">Choose. Practise. Review.</h2>
        <div className={styles.loopSteps}>
          <div><strong>1</strong><span>Pick what is due or choose a topic</span></div>
          <div><strong>2</strong><span>Complete a short round or card session</span></div>
          <div><strong>3</strong><span>Review mistakes and return when cards are due</span></div>
        </div>
      </section>

      <section className={styles.tutorials} id="tutorials" aria-labelledby="tutorials-title">
        <p className={styles.eyebrow}>Watch</p>
        <h2 id="tutorials-title">Video tutorials</h2>
        <p>Four short clips, each under a minute. The steps under each clip say the same thing in writing.</p>
        <div className={styles.tutorialGrid}>
          {TUTORIALS.map((tutorial) => (
            <article className={styles.tutorialCard} key={tutorial.id} id={`tutorial-${tutorial.id}`} aria-labelledby={`tutorial-${tutorial.id}-title`}>
              {tutorial.videoSrc ? (
                <video className={styles.tutorialMedia} controls playsInline preload="none" poster={tutorial.poster} width={720} height={900}>
                  <source src={tutorial.videoSrc} type="video/mp4" />
                </video>
              ) : (
                <div className={styles.tutorialPlaceholder}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.tutorialMedia} src={tutorial.poster} alt="" width={720} height={900} loading="lazy" />
                  <span className={styles.tutorialSoon}>Video coming soon</span>
                </div>
              )}
              <h3 id={`tutorial-${tutorial.id}-title`}>{tutorial.title}</h3>
              <p>{tutorial.summary}</p>
              <ol>
                {tutorial.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} id="about">
        <p className={styles.sectionNumber}>01</p>
        <div className={styles.sectionBody}>
          <h2>What Spanish Quizzes is about</h2>
          <p>
            Spanish Quizzes is a focused practice app for Spanish grammar and vocabulary. Pick a grammar topic from the home board, put whole sentences in order in Sentence Builder, or practise common verbs with Spanish Verb Flashcards.
          </p>
          <p>
            The home board shows what is due, what you have studied, and your progress. Quiz rounds keep their own history, filters, and scores. Flashcards save each card&apos;s review box and next due date on this device.
          </p>
          <div className={styles.note}>
            <strong>Start or continue?</strong>
            <p>The featured topic shows <UiLabel>Start practice</UiLabel> when it is new and <UiLabel>Continue practice</UiLabel> when you have studied some of it. Select the topic to open its practice screen.</p>
          </div>
        </div>
      </section>

      <section className={styles.section} id="quizzes">
        <p className={styles.sectionNumber}>02</p>
        <div className={styles.sectionBody}>
          <h2>How to use grammar quizzes</h2>
          <p>Open a grammar topic from the home board. Before starting, choose the length and difficulty of the round.</p>
          <h3>Set up the round</h3>
          <ul>
            <li><UiLabel>Round length</UiLabel> lets you choose 5, 10, or 20 questions.</li>
            <li><UiLabel>Choose</UiLabel> gives you answer options. It is useful when you are learning a topic or want a faster round.</li>
            <li><UiLabel>Type</UiLabel> makes you enter the missing form yourself. It is harder and gives you stronger recall practice.</li>
            <li><UiLabel>Filters</UiLabel> narrow the practice set by difficulty and by verb. Topics that group sentences another way filter by that group instead, such as pronoun type or usage.</li>
            <li>The topic reference link opens a conjugation chart where available. Por vs Para opens an explanation of the two words instead.</li>
          </ul>
          <h3>During the round</h3>
          <p>Read the English meaning, then complete the Spanish sentence. In Type mode, use the accented-letter keys when you need á, é, í, ó, ú, or ñ. Extra spaces and a full stop at the end are ignored, but a missing accent counts as wrong.</p>
          <ul>
            <li><UiLabel>Check</UiLabel> checks a typed answer.</li>
            <li><UiLabel>Skip</UiLabel> moves on without scoring the current question. It can return in a later round.</li>
            <li><UiLabel>Next question</UiLabel> continues after an answer has been checked.</li>
            <li><UiLabel>See results</UiLabel> finishes the final question and opens the result summary.</li>
            <li>The <UiLabel>‹</UiLabel> button next to <UiLabel>Skip</UiLabel> shows the questions you have already answered in this round, with your answer and the explanation. You can read them but not change them. Use <UiLabel>‹</UiLabel> and <UiLabel>›</UiLabel>, the left and right arrow keys, or swipe, then <UiLabel>Back to question</UiLabel> returns to where you were.</li>
            <li>The back arrow in the round header returns to the topic setup screen.</li>
          </ul>
          <p>Choose mode grades an option as soon as you select it. In Type mode, select <UiLabel>Check</UiLabel> or press Enter. Read the feedback before continuing. Your score and misses are saved when the round ends. Results offer <UiLabel>Practise the misses</UiLabel> whenever you have saved mistakes, even after a perfect round.</p>
        </div>
      </section>

      <section className={styles.section} id="flashcards">
        <p className={styles.sectionNumber}>03</p>
        <div className={styles.sectionBody}>
          <h2>How to use Spanish Verb Flashcards</h2>
          <p>Flashcards use the Leitner system: cards you remember return less often, while cards you miss come back quickly.</p>
          <p>Choose <UiLabel>All</UiLabel>, <UiLabel>Easy</UiLabel>, <UiLabel>Medium</UiLabel>, or <UiLabel>Hard</UiLabel> under Difficulty to filter the deck, and 5, 10, or 20 under Number of words. A session has up to that many cards (20 unless you change it), with due cards shown before new ones. Your daily flashcard goal on the board is the same number of cards.</p>
          <ol>
            <li>Read the Spanish verb and think of its English meaning.</li>
            <li>Select <UiLabel>Reveal</UiLabel>, or tap the card, to see the answer and example sentence.</li>
            <li>Use the speaker button if you want to hear the Spanish verb.</li>
            <li>Select <UiLabel>Got it</UiLabel> with the checkmark if you remembered the meaning.</li>
            <li>Select <UiLabel>Again</UiLabel> with the cross if you need more practice.</li>
          </ol>
          <div className={styles.boxGrid} aria-label="Leitner review intervals">
            <div><strong>Box 1</strong><span>Every session</span></div>
            <div><strong>Box 2</strong><span>After 1 day</span></div>
            <div><strong>Box 3</strong><span>After 3 days</span></div>
            <div><strong>Box 4</strong><span>After 7 days</span></div>
          </div>
          <p><UiLabel>Got it</UiLabel> moves the card forward by one box, up to Box 4. <UiLabel>Again</UiLabel> sends it back to Box 1. Both choices become available after you reveal the card. A card marked <UiLabel>due now</UiLabel> is ready for review.</p>
        </div>
      </section>

      <section className={styles.section} id="sentence-builder">
        <p className={styles.sectionNumber}>04</p>
        <div className={styles.sectionBody}>
          <h2>How to use Sentence Builder</h2>
          <p>Sentence Builder practises word order: you see an English sentence and put the Spanish words in the right order. Choose a round length and, if you like, a difficulty or a pattern such as questions, negatives or object pronouns.</p>
          <ul>
            <li>Tap a word to add it to the end of your sentence. Tap a word in your sentence to send it back. <UiLabel>Undo</UiLabel> removes the last word and <UiLabel>Reset</UiLabel> clears them all; on a keyboard, Backspace undoes.</li>
            <li>Some pieces are a few words that always go together, such as se lo or por favor. Capital letters and punctuation are added for you.</li>
            <li><UiLabel>Check</UiLabel> is ready once every word is placed. The whole sentence is right or wrong; when Spanish allows more than one order, any of them counts.</li>
            <li>After checking you see your sentence above the correct one, with misplaced words marked, the explanation and a speaker to hear it. Misses go to your mistake notebook, and a round counts toward your daily goal like a quiz round.</li>
            <li>As in a quiz round, <UiLabel>‹</UiLabel>, the arrow keys or a swipe show the sentences you have already answered, read-only. <UiLabel>Back to sentence</UiLabel> returns to the one you were building, with your words still in place.</li>
          </ul>
        </div>
      </section>

      <section className={styles.section} id="interface">
        <p className={styles.sectionNumber}>05</p>
        <div className={styles.sectionBody}>
          <h2>What the interface elements mean</h2>
          <div className={styles.definitionGrid}>
            <div>
              <h3>Home board</h3>
              <dl>
                <dt>Today&apos;s board</dt><dd>The activities on your board, prioritised by what needs attention. Change them any time under <UiLabel>Your activities</UiLabel>.</dd>
                <dt>due</dt><dd>Questions or cards ready to practise now.</dd>
                <dt>done / studied</dt><dd>Material you have already practised.</dd>
                <dt>Percentage</dt><dd>Your progress through that activity.</dd>
                <dt>Streak and week</dt><dd>A view of recent practice consistency, not a grade. A day counts once every activity on your board is done; do it again the next calendar day, at any time, to keep the streak. Saturday and Sunday are optional: a weekend day done adds to the streak, one skipped does not end it.</dd>
              </dl>
            </div>
            <div>
              <h3>Activity screens</h3>
              <dl>
                <dt>Question or card counter</dt><dd>Your current position in the session.</dd>
                <dt>Progress line</dt><dd>How far you are through the current round.</dd>
                <dt>Box 1-4</dt><dd>The flashcard&apos;s current review interval.</dd>
                <dt>Speaker</dt><dd>Plays Spanish audio when available.</dd>
                <dt>Explanation</dt><dd>Why the grammar answer is correct or what needs changing.</dd>
              </dl>
            </div>
          </div>
          <h3>Drawer menu</h3>
          <p>The <span className={styles.menuExample} role="img" aria-label="three-line menu icon"><span className="hamburger-icon" aria-hidden="true"><span /><span /><span /></span></span> button in the top-left corner of each page opens the drawer. Screen readers announce it as “Open menu”.</p>
          <dl className={styles.drawerGuide}>
            <dt>On your shelf</dt><dd>Activities that are not on your board and not part of your daily goal, each with <UiLabel>Add to board</UiLabel>, plus <UiLabel>Edit your activities</UiLabel>.</dd>
            <dt>Progress &amp; history</dt><dd>Rounds played, average accuracy, flashcards studied, weak areas, and recent rounds.</dd>
            <dt>Weekly recap</dt><dd>Your number of rounds and average accuracy for the current week.</dd>
            <dt>Mistake notebook</dt><dd>Rules connected to answers you have missed.</dd>
            <dt>Backup &amp; restore</dt><dd>Download your progress or import a previously saved backup.</dd>
            <dt>Settings</dt><dd>Reset local progress on this device.</dd>
            <dt>Notes</dt><dd>Short grammar articles with links to related quiz topics.</dd>
          </dl>
          <p>At the bottom of every page, <UiLabel>Privacy</UiLabel> explains what the app stores and which outside services it uses. <UiLabel>Cookie settings</UiLabel> lets you accept or reject analytics at any time; nothing is loaded until you accept.</p>
          <p>Use the theme icon at the top-right of a page, or the theme control in the home board&apos;s desktop sidebar, to change appearance without changing your learning data.</p>
        </div>
      </section>

      <section className={styles.section} id="your-board">
        <p className={styles.sectionNumber}>06</p>
        <div className={styles.sectionBody}>
          <h2>Choosing your activities</h2>
          <p>Your daily goal is a round in every activity on your board, so the board holds only what you choose. Everything else waits on your shelf, the first item in the menu.</p>
          <ul>
            <li>Your first board holds Gustar, Por vs Para, Preterite vs Imperfect and Saber vs Conocer, plus any activity you already practised through a link. On that first visit a short welcome message points to the rest of the activities, listed below your board under <UiLabel>On your shelf</UiLabel>.</li>
            <li>Open the menu and select <UiLabel>On your shelf</UiLabel> to see every activity that is not on your board and <UiLabel>Add to board</UiLabel> to bring one in. To change the whole choice, select <UiLabel>Edit your activities</UiLabel> (also <UiLabel>Your activities</UiLabel> in the desktop sidebar). At least one activity stays on your board.</li>
            <li>When you finish every sentence in a topic, it moves to your shelf and the board suggests up to three activities to add. The one you just finished can be among them. Adding a finished topic starts its sentences over; your mistakes stay.</li>
            <li>A month after you finish a topic it is marked <UiLabel>Repeat due</UiLabel> on your shelf and suggested first. It does not come back on its own.</li>
            <li>New activities appear once as a suggestion. Nothing is added to your board unless you choose it.</li>
            <li>You can still open an activity on your shelf through a link. That round is practice only, and its results offer <UiLabel>Add to your board</UiLabel>.</li>
          </ul>
        </div>
      </section>

      <section className={styles.section} id="backup">
        <p className={styles.sectionNumber}>07</p>
        <div className={styles.sectionBody}>
          <h2>Backup and restore</h2>
          <p>Your learning progress is kept in browser storage on the device you are using. If you clear browser data or move to another browser or device, that local progress does not automatically follow you.</p>
          <ul>
            <li>Select <UiLabel>Download backup</UiLabel> to save a JSON backup file containing quiz and flashcard progress, your streak, your mistake notebook and your quiz and flashcard settings.</li>
            <li>Select <UiLabel>Import backup</UiLabel> and choose a previous backup file to restore it. The file is checked first and you confirm before it replaces the progress on this device. A damaged file changes nothing.</li>
            <li>Download a backup before moving devices, clearing browser data, or resetting progress.</li>
            <li><UiLabel>Reset all progress</UiLabel> removes saved progress and settings from the current device. Use it only when you want to start over.</li>
          </ul>
        </div>
      </section>

      <section className={styles.section} id="mistakes">
        <p className={styles.sectionNumber}>08</p>
        <div className={styles.sectionBody}>
          <h2>Mistake notebook</h2>
          <p>The Mistake notebook collects the grammar rules connected to incorrect quiz answers. It is designed for targeted review: instead of reading every rule again, you can see the areas that actually caused problems.</p>
          <p>Every sentence you miss is saved once, grouped by topic. While a topic has saved mistakes, a temporary mistakes activity for it appears under <UiLabel>Mistakes to retry</UiLabel> on the board and in the drawer. Open it to retry those sentences, or pick a subtopic chip to retry only that one. Choose how many sentences to retry: 5, 10 or 20, as far as you have that many. A correct answer removes the sentence from the notebook. A wrong one explains the rule and lets you give the right answer on the spot, which removes it too. If you move on without correcting it, it stays.</p>
          <p>Retries are practice only: they do not count toward today&apos;s goal, your streak, accuracy or due counts. You can also select <UiLabel>Dismiss</UiLabel> to remove an entry at any time. The activity disappears once its topic has none left. If no mistakes have been recorded, the drawer shows <UiLabel>No missed rules yet.</UiLabel></p>
        </div>
      </section>

      <section className={styles.section} id="tips">
        <p className={styles.sectionNumber}>09</p>
        <div className={styles.sectionBody}>
          <h2>Useful practice tips</h2>
          <ul>
            <li>Use a five-question round when you only have a few minutes. Frequent short sessions are more useful than waiting for a long study block.</li>
            <li>Use Choose mode when a topic is new, then switch to Type mode when you want stronger recall.</li>
            <li>Read the explanation after a mistake instead of immediately rushing to the next question.</li>
            <li>Use the topic reference when you are stuck, then return to the question and produce the answer yourself.</li>
            <li>Review flashcards that are due before worrying about adding more cards to the system.</li>
            <li>Use the Mistake notebook to decide which grammar topic deserves your next round.</li>
            <li>Listen to Spanish audio to connect written forms with pronunciation.</li>
            <li>Treat the streak and weekly recap as reminders to practise, not as a score you have to protect.</li>
          </ul>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>Ready to practise?</p>
        <Link href="/">Back to today&apos;s board</Link>
      </footer>
    </main>
  );
}
