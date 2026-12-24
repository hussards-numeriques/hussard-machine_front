import type { ArithmeticOperator, QuestionPrompt } from '../types';
import { formatBinary, formatInteger } from '../lib/mathFormat';
import type { Say } from './texts/fr';

export interface Jump {
  from: number;
  to: number;
}

export type Picture =
  | { kind: 'line'; jumps: Jump[] }
  | { kind: 'area'; height: number; widths: [number, number]; filled: 1 | 2 }
  | { kind: 'bar'; parts: number; filled: number };

export interface TrickStep {
  say: Say;
  math: string;
  picture?: Picture;
}

export type ExplainTrick = (prompt: QuestionPrompt) => TrickStep[];

export const calculate = (operator: ArithmeticOperator, left: number, right: number): number => {
  switch (operator) {
    case 'add':
      return left + right;
    case 'subtract':
      return left - right;
    case 'multiply':
      return left * right;
    case 'divide':
      return left / right;
  }
};

export const written = (operator: ArithmeticOperator, left: number, right: number): string =>
  `${formatBinary(operator, left, right)} = ${formatInteger(calculate(operator, left, right))}`;

export const step = (
  say: Say,
  operator: ArithmeticOperator,
  left: number,
  right: number,
  picture?: Picture
): TrickStep => ({ say, math: written(operator, left, right), picture });

const jumpOperator = ({ from, to }: Jump): ArithmeticOperator => (to < from ? 'subtract' : 'add');

export const jumpSteps = (from: number, jumps: { say: Say; to: number }[]): TrickStep[] => {
  const path = jumps.map(({ to }, index) => ({ from: index ? jumps[index - 1].to : from, to }));
  return path.map((jump, index) =>
    step(jumps[index].say, jumpOperator(jump), jump.from, Math.abs(jump.to - jump.from), {
      kind: 'line',
      jumps: path.slice(0, index + 1),
    })
  );
};

export const roundAbove = (value: number): number => value + 10 - (value % 10);

export const explainAdditionNearRound: ExplainTrick = (prompt) =>
  prompt.type === 'operation' && prompt.operator === 'add'
    ? jumpSteps(prompt.left, [
        { say: 'addRoundAbove', to: prompt.left + roundAbove(prompt.right) },
        { say: 'takeExtra', to: prompt.left + prompt.right },
      ])
    : [];
