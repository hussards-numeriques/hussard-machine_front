import { describe, expect, it } from 'vitest';
import { explainAdditionNearRound } from './trick';

describe('explainAdditionNearRound', () => {
  it.each([
    [47, 9, '47 + 10 = 57', '57 − 1 = 56'],
    [36, 28, '36 + 30 = 66', '66 − 2 = 64'],
    [100, 198, '100 + 200 = 300', '300 − 2 = 298'],
  ])('explains %i + %i', (left, right, jump, fix) => {
    const steps = explainAdditionNearRound({ type: 'operation', operator: 'add', left, right });
    expect(steps.map(({ math }) => math.replace(/\s/g, ' '))).toEqual([jump, fix]);
  });

  it('has nothing to say about another kind of question', () => {
    expect(explainAdditionNearRound({ type: 'double', value: 4 })).toEqual([]);
  });
});
