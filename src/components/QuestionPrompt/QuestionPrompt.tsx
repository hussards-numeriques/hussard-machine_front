import React from 'react';
import type { QuestionPrompt as Prompt } from '../../types';
import type { Notion } from '../../lib/notions';
import { cn } from '../../lib/utils';
import {
  DoublePromptView,
  EuclideanDivisionPromptView,
  ExpressionPromptView,
  FractionOfQuantityPromptView,
  FunctionAntecedentPromptView,
  FunctionImagePromptView,
  GcdPromptView,
  HalfPromptView,
  LinearEquationPromptView,
  MissingOperandPromptView,
  OperationPromptView,
  PercentageOfQuantityPromptView,
  PowerPromptView,
  SquareRootPromptView,
  type OperandSide,
} from './prompts';

const HIGHLIGHTED_OPERANDS: Partial<Record<Notion, OperandSide>> = {
  multiplication_tables: 'left',
  division_tables: 'right',
  multiplication_by_power_of_10: 'right',
};

const highlightedOperand = (notion: string): OperandSide | undefined =>
  (HIGHLIGHTED_OPERANDS as Partial<Record<string, OperandSide>>)[notion];

interface QuestionPromptProps {
  notion: string;
  prompt: Prompt;
  className?: string;
}

const PromptBody: React.FC<{ notion: string; prompt: Prompt }> = ({ notion, prompt }) => {
  switch (prompt.type) {
    case 'operation':
      return <OperationPromptView prompt={prompt} highlighted={highlightedOperand(notion)} />;
    case 'expression':
      return <ExpressionPromptView prompt={prompt} />;
    case 'missing_operand':
      return <MissingOperandPromptView prompt={prompt} />;
    case 'double':
      return <DoublePromptView prompt={prompt} />;
    case 'half':
      return <HalfPromptView prompt={prompt} />;
    case 'fraction_of_quantity':
      return <FractionOfQuantityPromptView prompt={prompt} />;
    case 'percentage_of_quantity':
      return <PercentageOfQuantityPromptView prompt={prompt} />;
    case 'power':
      return <PowerPromptView prompt={prompt} />;
    case 'square_root':
      return <SquareRootPromptView prompt={prompt} />;
    case 'euclidean_division':
      return <EuclideanDivisionPromptView prompt={prompt} />;
    case 'gcd':
      return <GcdPromptView prompt={prompt} />;
    case 'linear_equation':
      return <LinearEquationPromptView prompt={prompt} />;
    case 'function_image':
      return <FunctionImagePromptView prompt={prompt} />;
    case 'function_antecedent':
      return <FunctionAntecedentPromptView prompt={prompt} />;
  }
};

export const QuestionPrompt: React.FC<QuestionPromptProps> = ({ notion, prompt, className }) => (
  <div
    data-testid="question-prompt"
    className={cn('font-black text-slate-800 leading-tight tabular-nums', className)}
  >
    <PromptBody notion={notion} prompt={prompt} />
  </div>
);
