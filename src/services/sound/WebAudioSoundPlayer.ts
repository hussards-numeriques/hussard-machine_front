import { SOUND_NOTES, midiToFrequency, type Sound, type SoundNote } from '../../lib/sounds';
import type { SoundPlayer } from './port';

const MASTER_VOLUME = 0.6;
const ATTACK_SECONDS = 0.005;
const SILENCE = 0.0001;
const STOP_MARGIN_SECONDS = 0.05;
const RESUME_TIMEOUT_MS = 400;
const STALE_REQUEST_MS = 250;

interface AudioGraph {
  context: AudioContext;
  output: AudioNode;
}

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

const isRunning = (context: AudioContext): boolean => context.state === 'running';

const isAudioSupported = (): boolean => typeof AudioContext !== 'undefined';

const playThroughSilentSwitch = (): void => {
  const nav: AudioSessionNavigator = navigator;
  if (nav.audioSession) nav.audioSession.type = 'playback';
};

const settleWithin = (promise: Promise<void>, ms: number): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    promise.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    );
  });

const startSilentBuffer = (context: AudioContext): void => {
  const source = context.createBufferSource();
  source.buffer = context.createBuffer(1, 1, context.sampleRate);
  source.connect(context.destination);
  source.start(0);
};

const buildGraph = (): AudioGraph => {
  playThroughSilentSwitch();
  const context = new AudioContext();
  const compressor = context.createDynamicsCompressor();
  const master = context.createGain();
  master.gain.value = MASTER_VOLUME;
  compressor.connect(master);
  master.connect(context.destination);
  return { context, output: compressor };
};

export class WebAudioSoundPlayer implements SoundPlayer {
  private graph: AudioGraph | null = null;

  play(sound: Sound): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    if (isRunning(graph.context)) {
      this.schedule(graph, sound);
      return;
    }
    const requestedAt = Date.now();
    void this.resume(graph.context).then((running) => {
      if (running && Date.now() - requestedAt < STALE_REQUEST_MS) this.schedule(graph, sound);
    });
  }

  unlock(): Promise<boolean> {
    const graph = this.ensureGraph();
    if (!graph) return Promise.resolve(false);
    if (isRunning(graph.context)) return Promise.resolve(true);
    startSilentBuffer(graph.context);
    return this.resume(graph.context).then((running) => {
      if (!running) this.discard(graph);
      return running;
    });
  }

  suspend(): void {
    if (this.graph && isRunning(this.graph.context)) {
      void this.graph.context.suspend().catch(() => undefined);
    }
  }

  private async resume(context: AudioContext): Promise<boolean> {
    if (isRunning(context)) return true;
    try {
      await settleWithin(context.resume(), RESUME_TIMEOUT_MS);
    } catch {
      return false;
    }
    return isRunning(context);
  }

  private discard(graph: AudioGraph): void {
    if (this.graph !== graph || isRunning(graph.context)) return;
    this.graph = null;
    void graph.context.close().catch(() => undefined);
  }

  private ensureGraph(): AudioGraph | null {
    if (this.graph) return this.graph;
    if (!isAudioSupported()) return null;
    this.graph = buildGraph();
    return this.graph;
  }

  private schedule(graph: AudioGraph, sound: Sound): void {
    const notes = typeof sound === 'string' ? SOUND_NOTES[sound] : sound;
    const baseTime = graph.context.currentTime;
    notes.forEach((n) => this.scheduleNote(graph, n, baseTime));
  }

  private scheduleNote({ context, output }: AudioGraph, sound: SoundNote, baseTime: number): void {
    const start = baseTime + sound.startSeconds;
    const end = start + sound.durationSeconds;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = sound.wave;
    oscillator.frequency.value = midiToFrequency(sound.midi);
    envelope.gain.setValueAtTime(SILENCE, start);
    envelope.gain.exponentialRampToValueAtTime(sound.volume, start + ATTACK_SECONDS);
    envelope.gain.exponentialRampToValueAtTime(SILENCE, end);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(end + STOP_MARGIN_SECONDS);
  }
}
