import { useCallback } from 'react';
import { soundPlayer } from '../services/sound';
import { useSoundEnabled } from './useSoundEnabled';

export const useSoundToggle = (): readonly [boolean, (enabled: boolean) => void] => {
  const [enabled, setEnabled] = useSoundEnabled();
  const change = useCallback(
    (next: boolean) => {
      setEnabled(next);
      if (!next) {
        soundPlayer.suspend();
        return;
      }
      void soundPlayer.unlock();
      soundPlayer.play('correct');
    },
    [setEnabled]
  );
  return [enabled, change] as const;
};
