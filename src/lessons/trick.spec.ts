import { describe, expect, it } from 'vitest';
import { explainAdditionNearRound } from './trick';

describe('explainAdditionNearRound', () => {
  it.each([
    [47, 9, 10, 57, 56],
    [36, 19, 20, 56, 55],
    [254, 99, 100, 354, 353],
    [36, 28, 30, 66, 64],
    [100, 198, 200, 300, 298],
  ] as const)('explains %i + %i', (left, right, round, afterRound, result) => {
    expect(explainAdditionNearRound({ type: 'operation', operator: 'add', left, right })).toEqual([
      { operator: 'add', left, right: round, result: afterRound },
      { operator: 'subtract', left: afterRound, right: round - right, result },
    ]);
  });

  it('has nothing to say about another kind of question', () => {
    expect(explainAdditionNearRound({ type: 'double', value: 4 })).toEqual([]);
  });
});
