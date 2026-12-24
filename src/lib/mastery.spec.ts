import { describe, expect, it } from 'vitest';
import { isDue, lessonIdOf, lowestGrade, type Mastery } from './mastery';

const bronze: Mastery = { grade: 'bronze', nextGradeAt: '2026-01-07T00:00:00' };
const gold: Mastery = { grade: 'gold', nextGradeAt: null };

describe('lessonIdOf', () => {
  it('names a notion at a level, or a single times table', () => {
    expect(lessonIdOf({ kind: 'notion', level: 'CM1', notion: 'doubles' })).toBe('CM1/doubles');
    expect(lessonIdOf({ kind: 'timesTables', tables: [7] })).toBe('times-tables/7');
    expect(lessonIdOf({ kind: 'timesTables', tables: [6, 7] })).toBeUndefined();
  });
});

describe('isDue', () => {
  it('opens the next grade at its UTC date, and never after gold', () => {
    expect(isDue(bronze, new Date('2026-01-06T23:59:00Z'))).toBe(false);
    expect(isDue(bronze, new Date('2026-01-07T00:00:00Z'))).toBe(true);
    expect(isDue(gold)).toBe(false);
    expect(isDue(undefined)).toBe(false);
  });
});

describe('lowestGrade', () => {
  it('needs a medal everywhere, and keeps the lowest', () => {
    expect(lowestGrade([gold, bronze])).toBe('bronze');
    expect(lowestGrade([gold, gold])).toBe('gold');
    expect(lowestGrade([gold, undefined])).toBeUndefined();
    expect(lowestGrade([])).toBeUndefined();
  });
});
