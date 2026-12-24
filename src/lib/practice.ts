import { LEVELS, type Level } from './grades';
import type { Notion } from './notions';
import type { PracticeCatalog, PracticeTopic } from '../services/practice';

export const SERIES_LENGTHS = [5, 10, 20] as const;
export type SeriesLength = (typeof SERIES_LENGTHS)[number];
export const DEFAULT_SERIES_LENGTH: SeriesLength = 10;

export const teachingLevels = (catalog: PracticeCatalog, notion: Notion): Level[] =>
  LEVELS.filter((level) =>
    Object.values(catalog[level] ?? {}).some((notions) => notions.includes(notion))
  );

export const closestLevel = (levels: Level[], preferred: Level): Level => {
  const distance = (level: Level) => Math.abs(LEVELS.indexOf(level) - LEVELS.indexOf(preferred));
  return levels.reduce((best, level) => (distance(level) < distance(best) ? level : best));
};

export type PracticeOutcome = 'correct' | 'incorrect' | 'toReview';

export interface TimeLimitSetting {
  enabled: boolean;
  seconds: number;
}

export const HANDWRITING_COMFORTABLE_SECONDS = 5;

export const TIME_LIMIT_MIN_SECONDS = 2;
export const TIME_LIMIT_MAX_SECONDS = 99;
export const DEFAULT_TIME_LIMIT_SECONDS = 12;

export const TYPING_GRACE_SECONDS = 5;

export const clampTimeLimit = (value: number): number =>
  Number.isNaN(value)
    ? DEFAULT_TIME_LIMIT_SECONDS
    : Math.min(TIME_LIMIT_MAX_SECONDS, Math.max(TIME_LIMIT_MIN_SECONDS, Math.round(value)));

export const isWithinTimeLimitRange = (value: number): boolean =>
  value >= TIME_LIMIT_MIN_SECONDS && value <= TIME_LIMIT_MAX_SECONDS;

export const toggleTable = (tables: number[], table: number): number[] =>
  (tables.includes(table) ? tables.filter((t) => t !== table) : [...tables, table]).sort(
    (a, b) => a - b
  );

export type PendingAnswer =
  | { kind: 'answered'; given: number; outcome: Exclude<PracticeOutcome, 'toReview'> }
  | { kind: 'timedOut' };

export interface PracticeSeries {
  topic: PracticeTopic;
  length: SeriesLength;
  runId: number;
  timeLimitSeconds: number | null;
  outcomes: PracticeOutcome[];
  pending: PendingAnswer | null;
}

export const startSeries = (
  topic: PracticeTopic,
  length: SeriesLength,
  runId: number,
  timeLimitSeconds: number | null
): PracticeSeries => ({ topic, length, runId, timeLimitSeconds, outcomes: [], pending: null });

export const currentQuestionIndex = (series: PracticeSeries): number => series.outcomes.length;

export const answerQuestion = (
  series: PracticeSeries,
  given: number,
  expected: number
): PracticeSeries =>
  series.pending !== null
    ? series
    : {
        ...series,
        pending: {
          kind: 'answered',
          given,
          outcome: given === expected ? 'correct' : 'incorrect',
        },
      };

export const timeOutQuestion = (series: PracticeSeries): PracticeSeries =>
  series.pending !== null ? series : { ...series, pending: { kind: 'timedOut' } };

const pendingOutcome = (pending: PendingAnswer): PracticeOutcome =>
  pending.kind === 'answered' ? pending.outcome : 'toReview';

export const nextQuestion = (series: PracticeSeries): PracticeSeries =>
  series.pending === null
    ? series
    : { ...series, outcomes: [...series.outcomes, pendingOutcome(series.pending)], pending: null };

export const isSeriesFinished = (series: PracticeSeries): boolean =>
  series.outcomes.length >= series.length;

export const isLastQuestion = (series: PracticeSeries): boolean =>
  series.outcomes.length + 1 >= series.length;

export const correctCount = (series: PracticeSeries): number =>
  series.outcomes.filter((outcome) => outcome === 'correct').length;

export const toReviewCount = (series: PracticeSeries): number =>
  series.outcomes.filter((outcome) => outcome === 'toReview').length;

export const TRAINING_GOAL: SeriesLength = 10;

export const isTrainingComplete = (series: PracticeSeries): boolean =>
  correctCount(series) >= TRAINING_GOAL;

export type PracticeRating = 'perfect' | 'great' | 'good' | 'keepGoing';

export const ratePractice = (correct: number, total: number): PracticeRating => {
  if (correct === total) return 'perfect';
  const ratio = correct / total;
  if (ratio >= 0.7) return 'great';
  if (ratio >= 0.4) return 'good';
  return 'keepGoing';
};

const CHEERS = ['bravo', 'super', 'awesome', 'perfect', 'strong'] as const;
export type Cheer = (typeof CHEERS)[number];

export const cheerFor = (questionIndex: number): Cheer => CHEERS[questionIndex % CHEERS.length];
