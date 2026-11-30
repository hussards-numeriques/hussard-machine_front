import React from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import type { Player } from '../types';
import { Mascot } from './Mascot';
import { PlayerAvatar } from './PlayerAvatar';
import { cn } from '../lib/utils';
import { useSound } from '../hooks/useSound';

interface LaunchCountdownOverlayProps {
  seconds: number | null;
  players: Player[];
}

const countdownLabel = (seconds: number | null, t: TFunction): string => {
  if (seconds === null) return t('launch.getReady');
  if (seconds === 0) return t('launch.go');
  return String(seconds);
};

export const LaunchCountdownOverlay: React.FC<LaunchCountdownOverlayProps> = ({
  seconds,
  players,
}) => {
  const { t } = useTranslation();
  const play = useSound();
  const label = countdownLabel(seconds, t);
  const isNumber = seconds !== null && seconds > 0;

  React.useEffect(() => {
    if (seconds === null) return;
    play(seconds === 0 ? 'go' : 'countdown');
  }, [seconds, play]);

  return (
    <div className="fixed inset-0 z-40 !mt-0 flex flex-col items-center justify-center gap-8 px-4 bg-gradient-to-b from-primary to-indigo-500">
      <Mascot pose={seconds === 0 ? 'champion' : 'determine'} size={128} bare />

      <div className="flex flex-col items-center gap-2">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-200">
          {t('launch.title')}
        </p>
        <span
          key={label}
          role="status"
          aria-live="assertive"
          className={cn(
            'font-black text-white tabular-nums leading-none motion-safe:animate-countdown-pop',
            isNumber ? 'text-9xl' : 'text-6xl'
          )}
        >
          {label}
        </span>
      </div>

      <ul className="flex flex-wrap justify-center gap-4 max-w-md">
        {players.map((player) => (
          <li key={player.id} className="flex flex-col items-center gap-1 w-16">
            <PlayerAvatar
              name={player.name}
              grade={player.grade}
              level={player.level}
              isBot={player.is_bot}
              size="sm"
            />
            <span className="text-xs font-bold text-indigo-100 truncate w-full text-center">
              {player.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
