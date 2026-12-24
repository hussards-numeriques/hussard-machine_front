# Lessons (`/lessons`)

For **Calc Rush+** subscribers. A lesson is attached to a **notion**: what a question teaches
(`addition_near_round`), not how it is drawn (`operation`). The back sends the notion with every
question and lists, per level, the notions it teaches (`GET /practice/catalog`).

## Notions

`src/lib/notions.ts` lists the 53 notions shared with the back. Labels are `notions.*` in the six
locales (`resolveNotionLabel`). A notion the front does not know is dropped from the catalog.

## Registry (`src/lessons/registry.ts`)

`LESSONS: Record<Notion, Lesson>`, so `tsc` flags a notion without an entry. Three kinds:

| Kind         | For                                      | Page                                                        |
| ------------ | ---------------------------------------- | ----------------------------------------------------------- |
| `recall`     | Facts learnt by heart (tables, doubles…) | Short text, then the drill, 12 s per question by default    |
| `available`  | A calculation trick                      | Explanation, video, exercise (below)                        |
| `comingSoon` | Lesson not written yet                   | Placeholder with Rushy, then the drill, no clock by default |

## Pages

Both are lazy and sit behind `PracticeCatalogGate` (subscription check, then catalog).

- `LessonsPage`: level select (profile level first), notions grouped by category with their
  status, medals, and the count of medals earned out of the `available` lessons of the level.
- `LessonPage`: level from the navigation state, else from the profile, else the closest level
  that teaches the notion. An unknown or untaught notion goes back to `/lessons`.

## Method lesson (`MethodLesson`)

1. **Explanation**: written content, always visible.
2. **Video** (`LessonVideo`): scenes played one after the other with captions, a progress bar,
   play / pause and replay. It is drawn by the app, not a video file, so it is translated and
   light. It starts when the child presses play and pauses when the page is hidden. The music
   follows it (see [sound.md](sound.md)). With reduced motion, the pictures are still but the
   scenes keep advancing.
3. **Exercise** (`LessonTraining`): 10 correct answers, each within the `time_limit_seconds` sent
   by the back, the same as in the real game. No extra typing time here. Misses and timeouts are
   unlimited, not counted and never lower the progress: the correction details the trick with the
   numbers of the question (`TrickSteps`) and waits for the child.

The difficulty is the school level. The choice only shows when several levels teach the notion.

## Drill (`NotionDrill`)

Shown on `recall` and `comingSoon` pages: level (if several teach the notion) or times tables, time per
question (none, or 2 to 99 s), length, then a `PracticeSession` ([practice.md](practice.md)). Once the
child begins to answer, 5 more seconds are granted, once per question. Practice itself only
simulates ranked games: revising one notion or the tables happens here.

## Medals

« Astuce maîtrisée » (`LessonMedal`) is earned per notion **and** level when the exercise reaches 10.

- `PUT /me/lessons/{level}/{notion}`: sent once at 10. If it fails, the success screen stays, with
  a message and a retry button. Redoing the exercise sends it again; the back keeps the first date.
- `GET /me/lessons`: `{ completed: [{ level, notion, completed_at }] }`. If it fails, the lessons
  work without medals.

Code: `src/services/lessons.ts`, `src/hooks/useLessons.ts`.

## Adding a lesson

1. Write the texts in the six locales, under `lessons.<myLesson>`.
2. Add the pure function that turns a question into trick steps in `src/lessons/trick.ts`, with
   its tests. Check the numbers the back can draw (`back/src/adapters/driven/questions/`).
3. Create `src/lessons/<MyLesson>.tsx`: render `MethodLesson` with `explanation`, `scenes` and
   `explainTrick`. `AdditionNearRoundLesson.tsx` is the model.
4. In the registry, replace `comingSoon` with `{ kind: 'available', Content: lazy(…) }`.

The page, the video player, the exercise and the medal need no change.

## Limits

The check is on the page and on the API routes. The lesson texts are in the public JavaScript, so
a determined visitor could read them without subscribing.
