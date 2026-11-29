import { describe, it, expect, vi, afterEach } from 'vitest';
import { unlockOnGesture } from './unlockOnGesture';
import type { SoundPlayer } from './port';

const fakePlayer = (): SoundPlayer => ({
  play: vi.fn(),
  unlock: vi.fn().mockResolvedValue(true),
  suspend: vi.fn(),
});

const setVisibility = (state: DocumentVisibilityState) =>
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });

describe('unlockOnGesture', () => {
  let release: () => void = () => undefined;

  afterEach(() => {
    release();
    setVisibility('visible');
  });

  it('tries to unlock on every gesture, so audio recovers after an interruption', () => {
    const player = fakePlayer();
    release = unlockOnGesture(player, () => true);
    window.dispatchEvent(new Event('touchend'));
    window.dispatchEvent(new Event('click'));
    window.dispatchEvent(new Event('pointerup'));
    expect(player.unlock).toHaveBeenCalledTimes(3);
  });

  it('leaves the audio session alone while sounds are disabled', () => {
    const player = fakePlayer();
    release = unlockOnGesture(player, () => false);
    window.dispatchEvent(new Event('touchend'));
    expect(player.unlock).not.toHaveBeenCalled();
  });

  it('suspends audio when the page is hidden', () => {
    const player = fakePlayer();
    release = unlockOnGesture(player, () => true);
    setVisibility('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(player.suspend).toHaveBeenCalledOnce();
  });

  it('stops listening once released', () => {
    const player = fakePlayer();
    unlockOnGesture(player, () => true)();
    window.dispatchEvent(new Event('click'));
    expect(player.unlock).not.toHaveBeenCalled();
  });
});
