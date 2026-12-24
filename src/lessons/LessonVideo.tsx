import React, { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { cn } from '../lib/utils';
import { useLessonMusic } from './useLessonMusic';

export interface VideoScene {
  caption: string;
  seconds: number;
  picture: ReactNode;
}

const TICK_MS = 100;

const sceneIndexAt = (scenes: VideoScene[], elapsedMs: number): number => {
  let endMs = 0;
  const index = scenes.findIndex(({ seconds }) => {
    endMs += seconds * 1000;
    return elapsedMs < endMs;
  });
  return index === -1 ? scenes.length - 1 : index;
};

export const LessonVideo: React.FC<{ scenes: VideoScene[] }> = ({ scenes }) => {
  const { t } = useTranslation();
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const totalMs = scenes.reduce((sum, { seconds }) => sum + seconds * 1000, 0);
  const hasEnded = elapsedMs >= totalMs;
  const isPlaying = isRunning && !hasEnded;
  const sceneIndex = sceneIndexAt(scenes, elapsedMs);
  const { caption, picture } = scenes[sceneIndex];
  const progress = (elapsedMs / totalMs) * 100;
  useLessonMusic(isPlaying);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(
      () => setElapsedMs((current) => Math.min(totalMs, current + TICK_MS)),
      TICK_MS
    );
    const pauseWhenHidden = () => {
      if (document.hidden) setIsRunning(false);
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', pauseWhenHidden);
    };
  }, [isPlaying, totalMs]);

  const replay = () => {
    setElapsedMs(0);
    setIsRunning(true);
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border-2 border-slate-100 bg-canvas">
        <div
          key={sceneIndex}
          className={cn(
            'flex h-56 items-center justify-center p-4 text-center tabular-nums',
            !isPlaying && elapsedMs > 0 && '[&_*]:[animation-play-state:paused]'
          )}
        >
          {picture}
        </div>
        <p
          aria-live="polite"
          className="flex min-h-[4.5rem] items-center justify-center bg-primary-dark px-4 py-2 text-center font-bold text-white"
        >
          {caption}
        </p>
        <div
          role="progressbar"
          aria-label={t('lessons.videoProgress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="h-2 bg-slate-200"
        >
          <div className="h-full bg-secondary" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button
          className="px-3"
          disabled={hasEnded}
          onClick={() => setIsRunning((current) => !current)}
        >
          {isPlaying ? t('lessons.pause') : t('lessons.play')}
        </Button>
        <Button variant="secondary" className="px-3" disabled={elapsedMs === 0} onClick={replay}>
          {t('lessons.replay')}
        </Button>
      </div>
    </div>
  );
};
