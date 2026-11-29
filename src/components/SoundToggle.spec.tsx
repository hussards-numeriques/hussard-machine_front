import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../i18n';
import { SOUND_ENABLED_STORAGE_KEY } from '../hooks/useSoundEnabled';
import { SoundToggle } from './SoundToggle';

const { play, unlock, suspend } = vi.hoisted(() => ({
  play: vi.fn(),
  unlock: vi.fn().mockResolvedValue(true),
  suspend: vi.fn(),
}));
vi.mock('../services/sound', () => ({ soundPlayer: { play, unlock, suspend } }));

describe('SoundToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    play.mockClear();
    unlock.mockClear();
    suspend.mockClear();
  });

  it('mutes the sounds and releases the audio session', () => {
    render(<SoundToggle />);
    fireEvent.click(screen.getByRole('button', { name: 'Couper le son' }));
    expect(localStorage.getItem(SOUND_ENABLED_STORAGE_KEY)).toBe('false');
    expect(screen.getByRole('button', { name: 'Activer le son' })).toBeInTheDocument();
    expect(play).not.toHaveBeenCalled();
    expect(suspend).toHaveBeenCalled();
  });

  it('unlocks audio within the tap and plays a confirmation when turned back on', () => {
    localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, 'false');
    render(<SoundToggle />);
    fireEvent.click(screen.getByRole('button', { name: 'Activer le son' }));
    expect(localStorage.getItem(SOUND_ENABLED_STORAGE_KEY)).toBe('true');
    expect(unlock).toHaveBeenCalled();
    expect(play).toHaveBeenCalledWith('correct');
  });
});
