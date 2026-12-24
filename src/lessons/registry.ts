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
  | { kind: 'comingSoon' }
  | { kind: 'available'; Content: LazyExoticComponent<ComponentType<LessonContentProps>> };

const recall: Lesson = { kind: 'recall' };
const comingSoon: Lesson = { kind: 'comingSoon' };

export const LESSONS: Record<Notion, Lesson> = {
  addition_within_10: recall,
  addition_within_20: comingSoon,
  addition_round_tens: comingSoon,
  addition_bridging_ten: comingSoon,
  addition_near_round: {
    kind: 'available',
    Content: lazy(() =>
      import('./AdditionNearRoundLesson').then((m) => ({ default: m.AdditionNearRoundLesson }))
    ),
  },
  addition_above_round: comingSoon,
  addition_two_digits: comingSoon,
  addition_place_value: comingSoon,
  subtraction_within_10: recall,
  subtraction_within_20: comingSoon,
  subtraction_round_tens: comingSoon,
  subtraction_bridging_ten: comingSoon,
  subtraction_near_round: comingSoon,
  subtraction_above_round: comingSoon,
  subtraction_place_value: comingSoon,
  multiplication_tables: recall,
  multiplication_decomposition: comingSoon,
  multiplication_by_4_or_8: comingSoon,
  multiplication_by_round_tens: comingSoon,
  multiplication_by_5: comingSoon,
  multiplication_by_15: comingSoon,
  multiplication_by_25: comingSoon,
  multiplication_by_50: comingSoon,
  multiplication_near_round: comingSoon,
  multiplication_above_round: comingSoon,
  difference_of_squares: comingSoon,
  division_tables: recall,
  division_decomposition: comingSoon,
  division_by_4_or_8: comingSoon,
  division_by_5: comingSoon,
  division_by_25_or_50: comingSoon,
  complement_to_10: recall,
  complement_to_20: comingSoon,
  complement_to_next_ten: comingSoon,
  complement_round_tens: comingSoon,
  complement_to_next_hundred: comingSoon,
  complement_to_next_thousand: comingSoon,
  doubles: recall,
  halves: recall,
  halves_by_splitting: comingSoon,
  multiplication_by_power_of_10: comingSoon,
  operation_priority: comingSoon,
  relative_addition: comingSoon,
  relative_subtraction: comingSoon,
  relative_operation_priority: comingSoon,
  relative_multiplication: comingSoon,
  relative_division: comingSoon,
  missing_factor: comingSoon,
  equation_one_step: comingSoon,
  equation_two_steps: comingSoon,
  equation_both_sides: comingSoon,
  quarter_of_quantity: comingSoon,
  fraction_of_quantity: comingSoon,
  percentage_of_quantity: comingSoon,
  squares: recall,
  powers: comingSoon,
  square_roots: recall,
  euclidean_remainder: comingSoon,
  gcd: comingSoon,
  function_image: comingSoon,
  function_antecedent: comingSoon,
};
