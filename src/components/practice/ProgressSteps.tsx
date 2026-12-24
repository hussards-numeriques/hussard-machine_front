import React from 'react';
import { cn } from '../../lib/utils';

export const ProgressSteps: React.FC<{ label: string; current: number; total: number }> = ({
  label,
  current,
  total,
}) => {
  return (
    <div className="space-y-2">
      <p className="text-center text-sm font-black text-slate-500">{label}</p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        className="flex gap-1"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-2.5 flex-1 rounded-full transition-colors duration-500',
              index < current && 'bg-gradient-to-r from-primary to-violet-500',
              index === current && 'bg-primary-light motion-safe:animate-pulse',
              index > current && 'bg-slate-200'
            )}
          />
        ))}
      </div>
    </div>
  );
};
