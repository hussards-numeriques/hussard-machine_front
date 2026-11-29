import type { SoundPlayer } from './port';

const GESTURE_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;
const LISTENER_OPTIONS: AddEventListenerOptions = { capture: true, passive: true };

export const unlockOnGesture = (player: SoundPlayer, isEnabled: () => boolean): (() => void) => {
  const handleGesture = () => {
    if (isEnabled()) void player.unlock();
  };
  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') player.suspend();
  };
  GESTURE_EVENTS.forEach((e) => window.addEventListener(e, handleGesture, LISTENER_OPTIONS));
  document.addEventListener('visibilitychange', handleVisibility);
  return () => {
    GESTURE_EVENTS.forEach((e) => window.removeEventListener(e, handleGesture, LISTENER_OPTIONS));
    document.removeEventListener('visibilitychange', handleVisibility);
  };
};
