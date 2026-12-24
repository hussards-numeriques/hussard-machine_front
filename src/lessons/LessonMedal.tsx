import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MasteryGrade } from '../lib/mastery';
import { cn } from '../lib/utils';

const COLORS: Record<MasteryGrade | 'none', { fill: string; stroke: string }> = {
  none: { fill: '#e2e8f0', stroke: '#cbd5e1' },
  bronze: { fill: '#d08a4e', stroke: '#a8622a' },
  silver: { fill: '#b8c4d3', stroke: '#8393a8' },
  gold: { fill: '#fbbf24', stroke: '#f59e0b' },
};

interface LessonMedalProps {
  grade?: MasteryGrade;
  due?: boolean;
  className?: string;
}

export const LessonMedal: React.FC<LessonMedalProps> = ({ grade, due, className }) => {
  const { t } = useTranslation();
  const { fill, stroke } = COLORS[grade ?? 'none'];
  const label = grade && t(`lessons.medals.${grade}`);
  return (
    <svg
      viewBox="0 0 24 24"
      role={label ? 'img' : undefined}
      aria-label={due ? `${label}, ${t('lessons.dueBadge')}` : label}
      aria-hidden={label ? undefined : true}
      data-icon="lesson-medal"
      className={cn('inline-block h-[1em] w-[1em] shrink-0', className)}
    >
      <path d="M7 14.5 5 23l4-1.6L12 23v-7z" fill={grade ? '#4f46e5' : '#cbd5e1'} />
      <path d="M17 14.5 19 23l-4-1.6L12 23v-7z" fill={grade ? '#6366f1' : '#e2e8f0'} />
      <circle cx="12" cy="9.5" r="8" fill={fill} stroke={stroke} strokeWidth="1.5" />
      <path
        d="M12 4.5a4 4 0 0 0-2.4 7.2c.4.3.7.8.7 1.3h3.4c0-.5.3-1 .7-1.3A4 4 0 0 0 12 4.5Z"
        fill="#fff"
      />
      <rect x="10.4" y="13.6" width="3.2" height="1.6" rx=".8" fill={grade ? '#312e81' : stroke} />
      {due && <circle cx="20" cy="4" r="3.5" fill="#f97316" stroke="#fff" strokeWidth="1" />}
    </svg>
  );
};
