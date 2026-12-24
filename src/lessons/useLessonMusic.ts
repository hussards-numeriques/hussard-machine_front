import { useEffect, useRef } from 'react';
import { useSoundEnabled } from '../hooks/useSoundEnabled';
import lofiUrl from './lofi.mp3';

export const useLessonMusic = (isPlaying: boolean): void => {
  const [isSoundEnabled] = useSoundEnabled();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isPlaying || !isSoundEnabled) return;
    const audio = (audioRef.current ??= new Audio(lofiUrl));
    audio.loop = true;
    audio.play().catch(() => {});
    return () => audio.pause();
  }, [isPlaying, isSoundEnabled]);
};
