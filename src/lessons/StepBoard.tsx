import React from 'react';
import { QuestionPrompt } from '../components/QuestionPrompt/QuestionPrompt';
import type { Notion } from '../lib/notions';
import { cn } from '../lib/utils';
import type { QuestionPrompt as Prompt } from '../types';
import { LessonPicture } from './LessonPicture';
import type { TrickStep } from './trick';

export const StepBoard: React.FC<{ notion: Notion; prompt: Prompt; steps: TrickStep[] }> = ({
  notion,
  prompt,
  steps,
}) => {
  const current = steps[steps.length - 1];
  if (current.picture) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-between gap-2">
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <LessonPicture picture={current.picture} />
        </div>
        <p className="text-2xl font-black text-slate-800">{current.math}</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <QuestionPrompt notion={notion} prompt={prompt} className="text-2xl" />
      <ul
        className={cn(
          'space-y-1 font-black tabular-nums',
          steps.length > 3 ? 'text-base' : 'text-xl'
        )}
      >
        {steps.map(({ math }, index) => (
          <li
            key={index}
            className={
              index === steps.length - 1 ? 'text-primary animate-pop-in' : 'text-slate-400'
            }
          >
            {math}
          </li>
        ))}
      </ul>
    </div>
  );
};
