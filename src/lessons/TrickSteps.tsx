import React from 'react';
import type { TrickStep } from './trick';
import { useLessonTexts } from './texts';

export const TrickSteps: React.FC<{ steps: TrickStep[] }> = ({ steps }) => {
  const { say } = useLessonTexts();
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={index}>
          <p className="text-sm font-semibold text-slate-600">{say[step.say]}</p>
          <p className="text-xl font-black text-slate-800 tabular-nums">{step.math}</p>
        </li>
      ))}
    </ol>
  );
};
