import type { PracticeTopic } from '../services/practice';
import { parseIsoAsUtc } from './date';

export const MASTERY_GRADES = ['bronze', 'silver', 'gold'] as const;
export type MasteryGrade = (typeof MASTERY_GRADES)[number];

export interface Mastery {
  grade: MasteryGrade;
  nextGradeAt: string | null;
}

export const lessonIdOf = (topic: PracticeTopic): string | undefined => {
  if (topic.kind === 'notion') return `${topic.level}/${topic.notion}`;
  if (topic.kind === 'timesTables' && topic.tables.length === 1) {
    return `times-tables/${topic.tables[0]}`;
  }
  return undefined;
};

export const isDue = (mastery: Mastery | undefined, now: Date = new Date()): boolean =>
  mastery?.nextGradeAt != null && parseIsoAsUtc(mastery.nextGradeAt) <= now;

export const lowestGrade = (masteries: (Mastery | undefined)[]): MasteryGrade | undefined =>
  masteries.includes(undefined)
    ? undefined
    : MASTERY_GRADES.find((grade) => masteries.some((mastery) => mastery?.grade === grade));
