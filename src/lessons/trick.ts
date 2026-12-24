import type { ArithmeticOperator, QuestionPrompt } from '../types';

export interface TrickStep {
  operator: ArithmeticOperator;
  left: number;
  right: number;
  result: number;
}

export type ExplainTrick = (prompt: QuestionPrompt) => TrickStep[];

export const nearRoundAdditionSteps = (left: number, right: number): [TrickStep, TrickStep] => {
  const round = right + 1;
  const afterRound = left + round;
  return [
    { operator: 'add', left, right: round, result: afterRound },
    { operator: 'subtract', left: afterRound, right: 1, result: left + right },
  ];
};

export const explainAdditionNearRound: ExplainTrick = (prompt) =>
  prompt.type === 'operation' && prompt.operator === 'add'
    ? nearRoundAdditionSteps(prompt.left, prompt.right)
    : [];
