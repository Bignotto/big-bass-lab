export const METRONOME_SOUNDS = [
  { value: "click", label: "Clique", description: "Clique seco" },
  { value: "wood", label: "Madeira", description: "Bloco de madeira" },
  { value: "beep", label: "Bip", description: "Bip eletrônico" },
  { value: "bell", label: "Sino", description: "Sino suave" },
] as const;

export type MetronomeSound = (typeof METRONOME_SOUNDS)[number]["value"];
export interface MetronomeSettings {
  bpm: number;
  beats: number;
  sound: MetronomeSound;
  accent: boolean;
  volume: number;
  muted: boolean;
}

export const DEFAULT_METRONOME: MetronomeSettings = {
  bpm: 80, beats: 4, sound: "click", accent: true, volume: 65, muted: false,
};
export const METRONOME_STORAGE_KEY = "bigbasslab.metronome.v1";

function bounded(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
}

export function normalizeMetronome(value: unknown): MetronomeSettings {
  const input = value && typeof value === "object" ? value as Partial<MetronomeSettings> : {};
  return {
    bpm: bounded(input.bpm, DEFAULT_METRONOME.bpm, 30, 240),
    beats: bounded(input.beats, DEFAULT_METRONOME.beats, 1, 12),
    sound: METRONOME_SOUNDS.some((sound) => sound.value === input.sound) ? input.sound! : DEFAULT_METRONOME.sound,
    accent: typeof input.accent === "boolean" ? input.accent : DEFAULT_METRONOME.accent,
    volume: bounded(input.volume, DEFAULT_METRONOME.volume, 0, 100),
    muted: typeof input.muted === "boolean" ? input.muted : DEFAULT_METRONOME.muted,
  };
}

export interface MetronomeBeat {
  time: number;
  duration: number;
  beat: number;
  beats: number;
  sequence: number;
}

/** One highlighted position per audible beat; meter accents do not reset the exercise. */
export function exerciseIndexForBeat(beat: MetronomeBeat | null, positionCount: number): number | null {
  if (!beat || !Number.isInteger(positionCount) || positionCount <= 0) return null;
  return beat.sequence % positionCount;
}

/** A short lookahead feeds the audio clock; delayed timers never emit a burst of missed beats. */
export class MetronomeTimeline {
  private nextTime: number;
  private beat = 0;
  private beats = 4;
  private sequence = 0;
  private stopped = false;

  constructor(startTime: number) { this.nextTime = startTime; }

  schedule(now: number, settings: MetronomeSettings): MetronomeBeat[] {
    if (this.stopped) return [];
    if (this.nextTime < now - 0.1) {
      this.nextTime = now + 0.03;
      this.beat = 0;
    }
    const events: MetronomeBeat[] = [];
    while (this.nextTime < now + 0.1) {
      if (this.beat === 0) this.beats = settings.beats;
      const duration = 60 / settings.bpm;
      events.push({ time: this.nextTime, duration, beat: this.beat, beats: this.beats, sequence: this.sequence++ });
      this.nextTime += duration;
      this.beat = (this.beat + 1) % this.beats;
    }
    return events;
  }

  stop() { this.stopped = true; }
}

