import type { FC } from 'react';
import { useEffect } from 'react';
import { useSound } from '../hooks/useSound';

export const CountdownBadge: FC<{ remainingSeconds: number; ticking: boolean }> = ({
  remainingSeconds,
  ticking,
}) => {
  const play = useSound();
  const isLow = remainingSeconds <= 3;
  const shouldTick = ticking && isLow && remainingSeconds > 0;

  useEffect(() => {
    if (shouldTick) play('tick');
  }, [shouldTick, remainingSeconds, play]);

  return (
    <span
      className={`rounded-full px-3 py-1 text-base font-black tabular-nums ${isLow ? 'bg-red-50 text-red-500 motion-safe:animate-pulse' : 'bg-slate-100 text-slate-600'}`}
    >
      {remainingSeconds}s
    </span>
  );
};
