import { describe, expect, it } from 'vitest';
import { explainAdditionNearRound } from './trick';

describe('explainAdditionNearRound', () => {
  it.each([
    [47, 9, 10, 57, 'subtract', 56],
    [36, 19, 20, 56, 'subtract', 55],
    [254, 99, 100, 354, 'subtract', 353],
    [47, 11, 10, 57, 'add', 58],
  ] as const)('explains %i + %i', (left, right, round, afterRound, operator, result) => {
    expect(explainAdditionNearRound({ type: 'operation', operator: 'add', left, right })).toEqual([
      { operator: 'add', left, right: round, result: afterRound },
      { operator, left: afterRound, right: 1, result },
    ]);
  });

  it('has nothing to say about another kind of question', () => {
    expect(explainAdditionNearRound({ type: 'double', value: 4 })).toEqual([]);
  });
});
