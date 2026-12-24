import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SOUND_ENABLED_STORAGE_KEY } from '../hooks/useSoundEnabled';
import { LessonVideo } from './LessonVideo';

const scenes = [
  { caption: 'Cherche', seconds: 2, picture: <p>47 + 9</p> },
  { caption: 'Réponse', seconds: 2, picture: <p>56</p> },
];

const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const progress = () => screen.getByRole('progressbar').getAttribute('aria-valuenow');

describe('LessonVideo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    play.mockReset().mockResolvedValue();
    pause.mockReset().mockReturnValue();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits for the child, then runs to the end by itself with the music', () => {
    render(<LessonVideo scenes={scenes} />);
    advance(5000);
    expect(progress()).toBe('0');
    expect(play).not.toHaveBeenCalled();

    click('Lire');
    expect(play).toHaveBeenCalledTimes(1);
    advance(1900);
    expect(screen.getByText('Cherche')).toBeInTheDocument();
    advance(100);
    expect(screen.getByText('Réponse')).toBeInTheDocument();
    expect(pause).not.toHaveBeenCalled();
    advance(2000);
    expect(progress()).toBe('100');
    expect(pause).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Réponse')).toBeInTheDocument();
  });

  it('pauses the picture and the music, then resumes where it stopped', () => {
    render(<LessonVideo scenes={scenes} />);
    click('Lire');
    advance(1000);
    click('Pause');
    expect(pause).toHaveBeenCalledTimes(1);
    advance(5000);
    expect(progress()).toBe('25');

    click('Lire');
    expect(play).toHaveBeenCalledTimes(2);
    advance(1000);
    expect(progress()).toBe('50');
  });

  it('replays from the start', () => {
    render(<LessonVideo scenes={scenes} />);
    click('Lire');
    advance(4000);
    click('Revoir');
    expect(progress()).toBe('0');
    advance(1000);
    expect(progress()).toBe('25');
  });

  it('stays silent when sounds are off, and stops the music when closed', () => {
    const { unmount } = render(<LessonVideo scenes={scenes} />);
    click('Lire');
    unmount();
    expect(pause).toHaveBeenCalledTimes(1);

    localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, 'false');
    play.mockClear();
    render(<LessonVideo scenes={scenes} />);
    click('Lire');
    advance(1000);
    expect(progress()).toBe('25');
    expect(play).not.toHaveBeenCalled();
  });
});
