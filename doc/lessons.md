# Lessons (`/lessons`)

For **Calc Rush+** subscribers. A lesson is attached to a **notion**: what a question teaches
(`addition_near_round`), not how it is drawn (`operation`). The back sends the notion with every
question and lists, per level, the notions it teaches (`GET /practice/catalog`).

## Notions

`src/lib/notions.ts` lists the 61 notions shared with the back. Labels are `notions.*` in the six
locales (`resolveNotionLabel`). A notion the front does not know is dropped from the catalog.

## Registry (`src/lessons/registry.ts`)

`lessonOf(notion)` gives the lesson of any notion. Two kinds:

| Kind        | For                                      | Page                                                     |
| ----------- | ---------------------------------------- | -------------------------------------------------------- |
| `recall`    | Facts learnt by heart (tables, doubles…) | Short text, then the drill, 12 s per question by default |
| `available` | A calculation trick                      | Explanation, video, exercise (below)                     |

`RECALL_NOTIONS` lists the first kind. Every other notion is a `MethodNotion`, except
`addition_near_round`, which has its own page (`AdditionNearRoundLesson`).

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
3. **Exercise** (`LessonTraining`, below): 10 correct answers, each within the `time_limit_seconds`
   sent by the back, the same as in the real game. No extra typing time here. The correction details
   the trick with the numbers of the question (`TrickSteps`): a sentence, then the calculation.

The difficulty is the school level. The choice only shows when several levels teach the notion.

## Exercise (`LessonTraining`)

The only exercise of the lessons, method and drill alike: the child must **succeed** `goal` times in
time. Misses and timeouts are unlimited, never counted and never shown as a score: the correction is
displayed, waits for the child, then another question comes. Only a success moves the progress.

- `chosenTimeLimit`: absent = the back's limit, `null` = no clock, a number = the drill's setting.
- `medal`: absent = nothing to save (drills).

## Drill (`NotionDrill`)

Shown on `recall` pages: level (if several teach the notion) or times tables, time per
question (none, or 2 to 99 s), number of successes to reach (5, 10 or 20), then `LessonTraining`. Once the
child begins to answer, 5 more seconds are granted, once per question. Practice itself only
simulates ranked games: revising one notion or the tables happens here.

## Medals

« Astuce maîtrisée » (`LessonMedal`) is earned per notion **and** level when the exercise reaches 10.

- `PUT /me/lessons/{level}/{notion}`: sent once at 10. If it fails, the success screen stays, with
  a message and a retry button. Redoing the exercise sends it again; the back keeps the first date.
- `GET /me/lessons`: `{ completed: [{ level, notion, completed_at }] }`. If it fails, the lessons
  work without medals.

Code: `src/services/lessons.ts`, `src/hooks/useLessons.ts`.

## Layout

`LESSON_PAGE_CLASS` (`src/lessons/layout.ts`) sets `text-balance`, so a paragraph never ends with a
single word on its last line. `BackControl` is the visible back button (link or button).

## Written lessons (`WrittenLesson`)

One component for all method notions; only data changes.

- `methods.ts`: `METHODS[notion] = { examples, explain }`. `explain(prompt)` is pure and returns the
  `TrickStep`s of a question: `{ say, math, picture? }`. The same steps feed the explanation (one
  worked example per way of doing it), the video (`lessonScenes`: the question, then one 5 s scene
  per step) and the correction in the exercise.
- `texts/<locale>.ts`: `why[notion]` opens the lesson, `say[key]` are the step sentences, shared
  between lessons. They sit outside `src/i18n` so they load with the lesson pages only.
- `picture` (`LessonPicture`): jumps on a number line, a rectangle split in two, a bar split in
  parts. Without a picture, `StepBoard` writes the calculations one below the other.

## Adding a lesson

1. Add the notion to `NOTIONS`. `tsc` then asks for its entry in `METHODS` and its `why` in the six
   locales (or add it to `RECALL_NOTIONS`).
2. Write `explain`, reusing the `say` sentences when they fit. Check the numbers the back can draw
   (`back/src/adapters/driven/questions/`).
3. Add real questions of the back to `methods.samples.json`. `methods.spec.tsx` checks that every
   step is a true equality and that the last one shows the answer.

## Limits

The check is on the page and on the API routes. The lesson texts are in the public JavaScript, so
a determined visitor could read them without subscribing.
