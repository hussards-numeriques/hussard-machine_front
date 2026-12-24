import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatBinary, formatInteger } from '../lib/mathFormat';
import type { TrickStep } from './trick';

export const TrickSteps: React.FC<{ steps: TrickStep[] }> = ({ steps }) => {
  const { t } = useTranslation();
  if (steps.length === 0) return null;
  return (
    <div className="rounded-2xl bg-indigo-50 p-4 space-y-2">
      <p className="text-sm font-black text-primary-dark">{t('lessons.trick')}</p>
      <ol className="space-y-1 text-xl font-black text-slate-800 tabular-nums">
        {steps.map(({ operator, left, right, result }, index) => (
          <li key={index}>
            {formatBinary(operator, left, right)} = {formatInteger(result)}
          </li>
        ))}
      </ol>
    </div>
  );
};
