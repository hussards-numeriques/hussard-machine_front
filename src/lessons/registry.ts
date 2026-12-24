import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { Level } from '../lib/grades';
import type { Notion } from '../lib/notions';

export interface LessonContentProps {
  notion: Notion;
  levels: Level[];
  level: Level;
  onLevelChange: (level: Level) => void;
}

export type Lesson =
  | { kind: 'recall' }
  | { kind: 'available'; Content: LazyExoticComponent<ComponentType<LessonContentProps>> };

const RECALL_NOTIONS = [
  'addition_within_10',
  'subtraction_within_10',
  'multiplication_tables',
  'division_tables',
  'complement_to_10',
  'doubles',
  'halves',
  'squares',
  'square_roots',
] as const satisfies readonly Notion[];

type RecallNotion = (typeof RECALL_NOTIONS)[number];
export type MethodNotion = Exclude<Notion, RecallNotion | 'addition_near_round'>;

const recall: Lesson = { kind: 'recall' };
const additionNearRound: Lesson = {
  kind: 'available',
  Content: lazy(() =>
    import('./AdditionNearRoundLesson').then((m) => ({ default: m.AdditionNearRoundLesson }))
  ),
};
const written: Lesson = {
  kind: 'available',
  Content: lazy(() => import('./WrittenLesson').then((m) => ({ default: m.WrittenLesson }))),
};

const isRecallNotion = (notion: Notion): notion is RecallNotion =>
  (RECALL_NOTIONS as readonly Notion[]).includes(notion);

export const isMethodNotion = (notion: Notion): notion is MethodNotion =>
  !isRecallNotion(notion) && notion !== 'addition_near_round';

export const lessonOf = (notion: Notion): Lesson => {
  if (isRecallNotion(notion)) return recall;
  return isMethodNotion(notion) ? written : additionNearRound;
};
