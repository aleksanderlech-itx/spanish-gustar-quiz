# Activity launch posts

One grammar mini-lesson per new activity from the roadmap (issue #65), one activity
every 2 weeks. Each lesson has two clips, rendered by `npm run render:lessons` from
`src/lessons/`:

| Clip | Size | Where |
|---|---|---|
| `<id>-reel.mp4` | 1080×1920 (9:16) | Instagram and Facebook Reel |
| `<id>-feed.mp4` | 1080×1350 (4:5) | Instagram and Facebook feed post |

## Publishing plan

The Reel goes out on release day (Monday) for reach. The feed post follows on the
Thursday as a reminder that carries the quiz question. Both are published at
**12:00 Europe/Madrid** on Instagram and Facebook.

| Date | Time (Madrid) | Cycle | Activity | Issue | Format | Clip | Published |
|---|---|---|---|---|---|---|---|
| Mon 19 Oct 2026 | 12:00 CEST | 2 | Reflexive verbs | #68 | Reel | `reflexive-verbs-reel.mp4` | As planned |
| Thu 22 Oct 2026 | 12:00 CEST | 2 | Reflexive verbs | #68 | Feed post | `reflexive-verbs-feed.mp4` | As planned |
| Mon 2 Nov 2026 | 12:00 CET | 3 | Present perfect | #69 | Reel | `present-perfect-reel.mp4` | As planned |
| Thu 5 Nov 2026 | 12:00 CET | 3 | Present perfect | #69 | Feed post | `present-perfect-feed.mp4` | As planned |
| Mon 16 Nov 2026 | 12:00 CET | 4 | Present continuous | #70 | Reel | `present-continuous-reel.mp4` | As planned |
| Thu 19 Nov 2026 | 12:00 CET | 4 | Present continuous | #70 | Feed post | `present-continuous-feed.mp4` | As planned |

Present continuous went live in production on 7 Nov 2026, nine days before its
Reel. Every Cycle 2 to 4 Reel and post went out on its planned date.

Madrid moves from CEST to CET on Sun 25 Oct, so 12:00 Madrid is 10:00 UTC in October
and 11:00 UTC in November.

Rules:

- Publish only once the activity is live on spanish-quizz.es, meaning its issue is
  closed and the production deploy has run. If a release slips, its Reel and post slip
  by the same number of days, and the later cycles keep their own dates unless they slip
  too.
- Pin the comment answering the quiz question on the feed post a day after posting.
- The clips are in `exports/activity-launch-videos.zip`.
- `launch-posts.ics` holds the six posting slots, each with its caption and a reminder an hour before. Import it into Google Calendar. After changing a date or caption here, rebuild it with `node scripts/build-calendar.mjs`.

---

## Cycle 2 · Reflexive verbs · release Mon 19 Oct 2026

### Reel, Mon 19 Oct, 12:00, `reflexive-verbs-reel.mp4`

**Title:** Me, te, se in 35 seconds

**Content:**

```
Me, te, se in 35 seconds. Can you fill the gap before the answer appears?

New activity: 150 reflexive-verb sentences, free at spanish-quizz.es

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #ReflexiveVerbs #SpanishTips #SpanishReels #AprenderEspañol #LanguageLearning #StudySpanish
```

### Feed post, Thu 22 Oct, 12:00, `reflexive-verbs-feed.mp4`

**Title:** New activity: Reflexive verbs

**Content:**

```
New on Spanish Quizzes: reflexive verbs.

Me levanto, te duchas, se acuerda. The pronoun always matches the subject. It goes before a conjugated verb, or attaches to an infinitive or a gerund: voy a ducharme, estoy duchándome.

Some verbs change meaning with se:
llamar (to call) → llamarse (to be called)
ir (to go) → irse (to leave)
dormir (to sleep) → dormirse (to fall asleep)

150 practice sentences in Choose or Type mode, each with an English translation and an explanation. Free, no sign-up.

Practise now at spanish-quizz.es

Quick check: Nosotros ___ acostamos tarde. Answer in the comments.

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #ReflexiveVerbs #VerbosReflexivos #SpanishLessons #SpanishPractice #AprenderEspañol #SpanishQuiz #LanguageLearning #StudySpanish
```

---

## Cycle 3 · Present perfect · release Mon 2 Nov 2026

### Reel, Mon 2 Nov, 12:00, `present-perfect-reel.mp4`

**Title:** Have you ever…? The present perfect in 35 seconds

**Content:**

```
He, has, ha + participle, and the six irregulars to learn by heart. Can you fill the gap before the answer appears?

New activity: 150 present-perfect sentences, free at spanish-quizz.es

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #PresentPerfect #SpanishTips #SpanishReels #AprenderEspañol #LanguageLearning #StudySpanish
```

### Feed post, Thu 5 Nov, 12:00, `present-perfect-feed.mp4`

**Title:** New activity: Present perfect

**Content:**

```
New on Spanish Quizzes: the present perfect.

He hablado, has comido, ha vivido. Use haber + the past participle for what you have done.

-ar verbs → -ado (hablado)
-er and -ir verbs → -ido (comido, vivido)

The irregular ones to learn: hecho, dicho, visto, escrito, vuelto, abierto.

Two traps: the helper verb is always haber, never tener, and the participle never changes (ella ha comido).

150 practice sentences in Choose or Type mode, each with an English translation and an explanation. Free, no sign-up.

Practise now at spanish-quizz.es

Quick check: ¿Alguna vez ___ estado en México? Answer in the comments.

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #PresentPerfect #PretéritoPerfecto #SpanishLessons #SpanishPractice #AprenderEspañol #SpanishQuiz #LanguageLearning #StudySpanish
```

---

## Cycle 4 · Present continuous · release Mon 16 Nov 2026

### Reel, Mon 16 Nov, 12:00, `present-continuous-reel.mp4`

**Title:** What are you doing right now? Estar + gerund

**Content:**

```
Estoy, estás, está + -ando / -iendo, and where the pronoun goes. Can you fill the gap before the answer appears?

New activity: 150 present-continuous sentences, free at spanish-quizz.es

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #PresentContinuous #SpanishTips #SpanishReels #AprenderEspañol #LanguageLearning #StudySpanish
```

### Feed post, Thu 19 Nov, 12:00, `present-continuous-feed.mp4`

**Title:** New activity: Present continuous

**Content:**

```
New on Spanish Quizzes: the present continuous.

Estoy hablando, estás comiendo, está viviendo. Use estar + the gerund for what is happening right now.

-ar verbs → -ando (hablando)
-er and -ir verbs → -iendo (comiendo, viviendo)

The irregular ones to learn: leyendo, durmiendo, pidiendo, diciendo, yendo, oyendo.

Pronouns go before estar or attach to the gerund, with an accent: lo estoy leyendo = estoy leyéndolo.

150 practice sentences in Choose or Type mode, each with an English translation and an explanation. Free, no sign-up.

Practise now at spanish-quizz.es

Quick check: Los niños ___ durmiendo. Answer in the comments.

🎵 Music: "Old School Salsa 03" by vjgalaxy from Pixabay
pixabay.com/music/salsa-old-school-salsa-03-499570/

#LearnSpanish #SpanishGrammar #PresentContinuous #PresenteProgresivo #SpanishLessons #SpanishPractice #AprenderEspañol #SpanishQuiz #LanguageLearning #StudySpanish
```
