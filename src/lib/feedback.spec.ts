import { describe, it, expect } from 'vitest';
import { computeFeedback } from './feedback';
import type { Game } from '../types';

const baseGame = (): Game => ({
  id: 'G1',
  state: 'IN_PROGRESS',
  players: [],
  questions: [
    {
      id: 'q1',
      prompt: { type: 'operation', operator: 'add', left: 2, right: 2 },
      answer: 4,
      notion: 'addition_within_10',
      category: 'addition',
      time_limit_seconds: 10,
    },
    {
      id: 'q2',
      prompt: { type: 'operation', operator: 'add', left: 3, right: 3 },
      answer: 6,
      notion: 'addition_within_10',
      category: 'addition',
      time_limit_seconds: 10,
    },
    {
      id: 'q3',
      prompt: { type: 'operation', operator: 'multiply', left: 7, right: 8 },
      answer: 56,
      notion: 'multiplication_tables',
      category: 'multiplication',
      time_limit_seconds: 10,
    },
  ],
  current_question_index: 2,
  answers: [],
  start_time_current_question: null,
  host_player_id: null,
  max_players: 6,
  level: 'CP',
});

describe('computeFeedback', () => {
  it('returns correct status with given value and points when the answer is right', () => {
    // Given
    const game = baseGame();
    game.answers = [
      {
        player_id: 'p1',
        question_id: 'q1',
        value: 4,
        timestamp: 0,
        is_correct: true,
        points_earned: 135,
      },
    ];

    // When
    const feedback = computeFeedback(game, 'p1', 0);

    // Then
    expect(feedback).toEqual({ status: 'correct', given: 4, expected: 4, pointsEarned: 135 });
  });

  it('returns incorrect status with the given value and the expected answer', () => {
    // Given
    const game = baseGame();
    game.answers = [
      {
        player_id: 'p1',
        question_id: 'q1',
        value: 5,
        timestamp: 0,
        is_correct: false,
        points_earned: 0,
      },
    ];

    // When
    const feedback = computeFeedback(game, 'p1', 0);

    // Then
    expect(feedback).toEqual({ status: 'incorrect', given: 5, expected: 4, pointsEarned: 0 });
  });

  it('returns timeout status when the player did not answer', () => {
    // Given
    const game = baseGame();

    // When
    const feedback = computeFeedback(game, 'p1', 0);

    // Then
    expect(feedback).toEqual({ status: 'timeout', given: null, expected: 4, pointsEarned: 0 });
  });

  it('returns null for an out-of-range index', () => {
    // Given
    const game = baseGame();

    // When / Then
    expect(computeFeedback(game, 'p1', 9)).toBeNull();
  });
});
