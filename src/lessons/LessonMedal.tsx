import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/utils';

export const LessonMedal: React.FC<{ className?: string }> = ({ className }) => {
  const { t } = useTranslation();
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={t('lessons.medal')}
      data-icon="lesson-medal"
      className={cn('inline-block h-[1em] w-[1em] shrink-0', className)}
    >
      <path d="M7 14.5 5 23l4-1.6L12 23v-7z" fill="#4f46e5" />
      <path d="M17 14.5 19 23l-4-1.6L12 23v-7z" fill="#6366f1" />
      <circle cx="12" cy="9.5" r="8" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5" />
      <path
        d="M12 4.5a4 4 0 0 0-2.4 7.2c.4.3.7.8.7 1.3h3.4c0-.5.3-1 .7-1.3A4 4 0 0 0 12 4.5Z"
        fill="#fff"
      />
      <rect x="10.4" y="13.6" width="3.2" height="1.6" rx=".8" fill="#312e81" />
    </svg>
  );
};
