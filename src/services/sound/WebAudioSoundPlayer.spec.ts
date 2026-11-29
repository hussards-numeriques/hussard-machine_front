import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SOUND_NOTES } from '../../lib/sounds';
import { WebAudioSoundPlayer } from './WebAudioSoundPlayer';

const createdOscillators: { start: ReturnType<typeof vi.fn> }[] = [];
const createdContexts: FakeAudioContext[] = [];
const silentStarts: ReturnType<typeof vi.fn>[] = [];

const param = () => ({
  value: 0,
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

class FakeAudioContext {
  state: AudioContextState = 'running';
  constructor() {
    createdContexts.push(this);
  }
  currentTime = 1;
  sampleRate = 44100;
  destination = {};
  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });
  suspend = vi.fn(() => {
    this.state = 'suspended';
    return Promise.resolve();
  });
  close = vi.fn(() => {
    this.state = 'closed';
    return Promise.resolve();
  });
  createBuffer = () => ({});
  createBufferSource = () => {
    const source = { buffer: null, connect: vi.fn(), start: vi.fn() };
    silentStarts.push(source.start);
    return source;
  };
  createGain = () => ({ gain: param(), connect: vi.fn(), disconnect: vi.fn() });
  createDynamicsCompressor = () => ({ connect: vi.fn() });
  createOscillator = () => {
    const oscillator = {
      type: 'sine',
      frequency: param(),
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null,
    };
    createdOscillators.push(oscillator);
    return oscillator;
  };
}

const suspendAll = () => createdContexts.forEach((c) => (c.state = 'suspended'));

describe('WebAudioSoundPlayer', () => {
  beforeEach(() => {
    createdOscillators.length = 0;
    createdContexts.length = 0;
    silentStarts.length = 0;
    vi.stubGlobal('AudioContext', FakeAudioContext);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'audioSession');
  });

  it('schedules one oscillator per note of the sound', () => {
    const player = new WebAudioSoundPlayer();
    void player.unlock();
    player.play('correct');
    expect(createdOscillators).toHaveLength(SOUND_NOTES.correct.length);
    createdOscillators.forEach((o) => expect(o.start).toHaveBeenCalled());
  });

  it('plays a sound requested while suspended once the context resumes', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    suspendAll();
    player.play('correct');
    await flush();
    expect(createdOscillators).toHaveLength(SOUND_NOTES.correct.length);
  });

  it('drops a sound whose resume came too late to still make sense', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    suspendAll();
    let finishResume: () => void = () => undefined;
    createdContexts[0].resume = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishResume = () => {
            createdContexts[0].state = 'running';
            resolve();
          };
        })
    );
    const now = Date.now();
    vi.spyOn(Date, 'now')
      .mockReturnValueOnce(now)
      .mockReturnValue(now + 1000);
    player.play('correct');
    finishResume();
    await flush();
    expect(createdOscillators).toHaveLength(0);
  });

  it('plays nothing when the context refuses to resume', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    createdContexts.forEach((c) => {
      c.state = 'suspended';
      c.resume = vi.fn(() => Promise.reject(new Error('blocked')));
    });
    player.play('correct');
    await flush();
    expect(createdOscillators).toHaveLength(0);
  });

  it('starts a silent buffer inside the unlocking gesture', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    suspendAll();
    void player.unlock();
    expect(silentStarts).toHaveLength(1);
  });

  it('replaces a context that can no longer be resumed', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    const stuck = createdContexts[0];
    stuck.state = 'suspended';
    stuck.resume = vi.fn(() => Promise.reject(new Error('interrupted')));
    expect(await player.unlock()).toBe(false);
    expect(stuck.close).toHaveBeenCalled();
    expect(await player.unlock()).toBe(true);
    expect(createdContexts).toHaveLength(2);
  });

  it('suspends a running context', async () => {
    const player = new WebAudioSoundPlayer();
    await player.unlock();
    player.suspend();
    expect(createdContexts[0].suspend).toHaveBeenCalled();
  });

  it('asks iOS to play through the silent switch when the Audio Session API exists', () => {
    const audioSession = { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', { value: audioSession, configurable: true });
    void new WebAudioSoundPlayer().unlock();
    expect(audioSession.type).toBe('playback');
  });

  it('is a silent no-op when Web Audio is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    const player = new WebAudioSoundPlayer();
    expect(() => {
      void player.unlock();
      player.play('correct');
      player.suspend();
    }).not.toThrow();
    expect(createdOscillators).toHaveLength(0);
  });
});
