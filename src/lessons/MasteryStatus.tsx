import React from 'react';
import { useMasteries } from '../hooks/useLessons';
import { isDue } from '../lib/mastery';
import { LessonMedal } from './LessonMedal';
import { useMasteryText } from './useMasteryText';

export const MasteryStatus: React.FC<{ lessonId?: string; hint?: string }> = ({
  lessonId,
  hint,
}) => {
  const masteries = useMasteries();
  const masteryText = useMasteryText();
  const mastery = lessonId ? masteries[lessonId] : undefined;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
      <LessonMedal grade={mastery?.grade} due={isDue(mastery)} className="text-5xl" />
      <p className="text-sm font-bold text-slate-600">{hint ?? masteryText(mastery)}</p>
    </div>
  );
};
