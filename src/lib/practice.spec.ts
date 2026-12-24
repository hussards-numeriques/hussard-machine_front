import { describe, expect, it } from 'vitest';
import {
  answerQuestion,
  clampTimeLimit,
  closestLevel,
  correctCount,
  isLastQuestion,
  isSeriesFinished,
  isTrainingComplete,
  nextQuestion,
  ratePractice,
  startSeries,
  teachingLevels,
  timeOutQuestion,
  toggleTable,
  toReviewCount,
} from './practice';
import type { PracticeCatalog, PracticeTopic } from '../services/practice';

const catalog: PracticeCatalog = {
  CP: { addition: ['addition_within_10'], double: ['doubles'] },
  CE2: { addition: ['addition_near_round'] },
  CM1: {
    multiplication: ['multiplication_decomposition', 'multiplication_tables'],
    addition: ['addition_near_round'],
  },
};

const notionTopic: PracticeTopic = {
  kind: 'notion',
  level: 'CM1',
  notion: 'addition_near_round',
};
const timesTablesTopic: PracticeTopic = { kind: 'timesTables', tables: [6] };

describe('teaching levels', () => {
  it('lists the levels that teach a notion', () => {
    expect(teachingLevels(catalog, 'addition_near_round')).toEqual(['CE2', 'CM1']);
    expect(teachingLevels(catalog, 'doubles')).toEqual(['CP']);
    expect(teachingLevels(catalog, 'gcd')).toEqual([]);
  });

  it.each([
    ['CM1', 'CM1'],
    ['CP', 'CE2'],
    ['TROISIEME', 'CM1'],
  ] as const)('picks the level closest to %s', (preferred, expected) => {
    expect(closestLevel(['CE2', 'CM1'], preferred)).toBe(expected);
  });
});

describe('isTrainingComplete', () => {
  it('needs exactly 10 correct answers, whatever the misses and timeouts', () => {
    let series = startSeries(notionTopic, 10, 1, null);
    for (let index = 0; index < 9; index++) {
      series = nextQuestion(answerQuestion(series, 1, 1));
      series = nextQuestion(answerQuestion(series, 0, 1));
      series = nextQuestion(timeOutQuestion(series));
      expect(correctCount(series)).toBe(index + 1);
    }
    expect(isTrainingComplete(series)).toBe(false);
    expect(isTrainingComplete(nextQuestion(answerQuestion(series, 1, 1)))).toBe(true);
  });
});

describe('practice series', () => {
  it('records each answer once, then moves on until the end', () => {
    let series = startSeries(notionTopic, 5, 1, null);
    series = answerQuestion(series, 12, 12);
    expect(series.pending).toEqual({ kind: 'answered', given: 12, outcome: 'correct' });
    expect(answerQuestion(series, 3, 12)).toBe(series);
    series = nextQuestion(series);
    expect(nextQuestion(series)).toBe(series);
    series = nextQuestion(answerQuestion(series, 3, 12));
    expect(series.outcomes).toEqual(['correct', 'incorrect']);
    expect(isSeriesFinished(series)).toBe(false);

    for (let i = 0; i < 3; i++) {
      expect(isLastQuestion(series)).toBe(i === 2);
      series = nextQuestion(answerQuestion(series, 1, 1));
    }
    expect(isSeriesFinished(series)).toBe(true);
    expect(correctCount(series)).toBe(4);
  });

  it('keeps the time limit chosen at start', () => {
    expect(startSeries(timesTablesTopic, 5, 1, null).timeLimitSeconds).toBeNull();
    expect(startSeries(timesTablesTopic, 5, 1, 10).timeLimitSeconds).toBe(10);
  });

  it('sets a timed-out question aside for review and ignores late answers', () => {
    const series = startSeries(timesTablesTopic, 5, 1, 10);
    expect(timeOutQuestion(series).pending).toEqual({ kind: 'timedOut' });
    expect(nextQuestion(timeOutQuestion(series)).outcomes).toEqual(['toReview']);
    expect(toReviewCount(nextQuestion(timeOutQuestion(series)))).toBe(1);
    expect(timeOutQuestion(answerQuestion(series, 6, 6)).pending).toMatchObject({
      kind: 'answered',
    });
    expect(answerQuestion(timeOutQuestion(series), 6, 6).pending).toEqual({ kind: 'timedOut' });
    expect(correctCount(nextQuestion(timeOutQuestion(series)))).toBe(0);
  });
});

describe('clampTimeLimit', () => {
  it.each([
    [1, 2],
    [2, 2],
    [50, 50],
    [99, 99],
    [100, 99],
    [12.6, 13],
    [NaN, 12],
  ])('clamps %s to %s', (value, expected) => expect(clampTimeLimit(value)).toBe(expected));
});

describe('toggleTable', () => {
  it('adds a table in order and removes a selected one', () => {
    expect(toggleTable([7], 6)).toEqual([6, 7]);
    expect(toggleTable([6, 7], 6)).toEqual([7]);
  });
});

describe('ratePractice', () => {
  it.each([
    [10, 10, 'perfect'],
    [7, 10, 'great'],
    [4, 10, 'good'],
    [3, 10, 'keepGoing'],
    [0, 5, 'keepGoing'],
  ] as const)('%i/%i is %s', (correct, total, rating) => {
    expect(ratePractice(correct, total)).toBe(rating);
  });
});
