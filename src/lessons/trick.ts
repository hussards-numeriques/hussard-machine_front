import type { ArithmeticOperator, QuestionPrompt } from '../types';

export interface TrickStep {
  operator: ArithmeticOperator;
  left: number;
  right: number;
  result: number;
}

export type ExplainTrick = (prompt: QuestionPrompt) => TrickStep[];

export const nearRoundAdditionSteps = (left: number, right: number): [TrickStep, TrickStep] => {
  const round = Math.round(right / 10) * 10;
  const fix = right - round;
  const afterRound = left + round;
  return [
    { operator: 'add', left, right: round, result: afterRound },
    {
      operator: fix < 0 ? 'subtract' : 'add',
      left: afterRound,
      right: Math.abs(fix),
      result: left + right,
    },
  ];
};

export const explainAdditionNearRound: ExplainTrick = (prompt) =>
  prompt.type === 'operation' && prompt.operator === 'add'
    ? nearRoundAdditionSteps(prompt.left, prompt.right)
    : [];
