import type { MetronomeBeat, MetronomeSettings } from "@/lib/metronome";

type Mode = readonly [frequency: number, amplitude: number, decay: number];
const TIMBRES: Record<MetronomeSettings["sound"], { duration: number; modes: readonly Mode[]; impact: number }> = {
  click: { duration: 0.045, modes: [[1850, 0.55, 0.0035], [3100, 0.2, 0.002]], impact: 0.65 },
  // Fixed, independently damped resonances: a struck block, without a falling pitch.
  wood: { duration: 0.18, modes: [[820, 1, 0.025], [1845, 0.48, 0.016], [3220, 0.18, 0.008]], impact: 0.28 },
  beep: { duration: 0.085, modes: [[740, 1, 1], [1480, 0.025, 1]], impact: 0 },
  bell: { duration: 0.36, modes: [[1046.5, 1, 0.075], [2093, 0.35, 0.055], [2890, 0.24, 0.038], [4360, 0.1, 0.022]], impact: 0.025 },
};

/** Generate reusable PCM locally: no asset download, pitch sweep or hard waveform edges. */
export function synthesizeMetronomeSound(sound: MetronomeSettings["sound"], sampleRate: number): Float32Array<ArrayBuffer> {
  const timbre = TIMBRES[sound];
  const samples = new Float32Array(Math.ceil(sampleRate * timbre.duration));
  let noiseState = 17;
  let previousNoise = 0;
  let previousInput = 0;
  let previousOutput = 0;
  const dcPole = Math.exp(-2 * Math.PI * 45 / sampleRate);
  let peak = 0;
  let energy = 0;
  for (let index = 0; index < samples.length; index++) {
    const time = index / sampleRate;
    // Deterministic noise gives every beat the same short, softened impact.
    noiseState = (Math.imul(noiseState, 1664525) + 1013904223) >>> 0;
    const noise = noiseState / 2147483648 - 1;
    let value = timbre.impact * (noise + previousNoise) * 0.5 * Math.exp(-time / 0.0015);
    previousNoise = noise;
    for (const [frequency, amplitude, decay] of timbre.modes) {
      if (frequency < sampleRate * 0.45) value += amplitude * Math.sin(2 * Math.PI * frequency * time) * Math.exp(-time / decay);
    }
    const attack = sound === "beep" ? 0.004 : 0.0005;
    const fadeIn = Math.sin(Math.min(1, time / attack) * Math.PI / 2) ** 2;
    const remaining = (samples.length - 1 - index) / sampleRate;
    const fadeOut = Math.sin(Math.min(1, remaining / (sound === "beep" ? 0.035 : 0.01)) * Math.PI / 2) ** 2;
    value *= fadeIn;
    const filtered = value - previousInput + dcPole * previousOutput;
    previousInput = value;
    previousOutput = filtered;
    value = filtered * fadeOut;
    samples[index] = value;
    peak = Math.max(peak, Math.abs(value));
    energy += value * value / sampleRate;
  }
  // Match overall energy while leaving headroom for accents and overlapping tails.
  const gain = Math.min(0.72 / Math.max(peak, 0.001), Math.sqrt(0.0018 / Math.max(energy, 0.000001)));
  for (let index = 0; index < samples.length; index++) samples[index] *= gain;
  return samples;
}

/** One context per mounted session; every voice is owned and cancelled on stop. */
export class MetronomeAudio {
  readonly context: AudioContext;
  private voices = new Map<AudioBufferSourceNode, GainNode>();
  private buffers = new Map<MetronomeSettings["sound"], AudioBuffer>();
  private closed = false;

  constructor() {
    this.context = new AudioContext({ latencyHint: "interactive" });
    for (const sound of Object.keys(TIMBRES) as MetronomeSettings["sound"][]) {
      const samples = synthesizeMetronomeSound(sound, this.context.sampleRate);
      const buffer = this.context.createBuffer(1, samples.length, this.context.sampleRate);
      buffer.copyToChannel(samples, 0);
      this.buffers.set(sound, buffer);
    }
  }

  async resume() {
    await this.context.resume();
    if (this.context.state !== "running") throw new Error("Audio unavailable");
  }

  get time() { return this.context.currentTime; }

  get audibleTime() {
    const stamp = this.context.getOutputTimestamp?.();
    const contextTime = stamp?.contextTime;
    const performanceTime = stamp?.performanceTime;
    if (typeof contextTime === "number" && typeof performanceTime === "number" && contextTime > 0 && performanceTime > 0) {
      return contextTime + (performance.now() - performanceTime) / 1000;
    }
    return Math.max(0, this.time - (this.context.outputLatency || this.context.baseLatency || 0));
  }

  schedule(event: MetronomeBeat, settings: MetronomeSettings) {
    if (this.closed || settings.muted || settings.volume === 0) return;
    const accented = settings.accent && event.beat === 0;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = this.buffers.get(settings.sound)!;
    source.playbackRate.setValueAtTime(accented ? settings.sound === "beep" ? 1.25 : 1.08 : 1, event.time);
    gain.gain.setValueAtTime((settings.volume / 100) ** 2 * (accented ? 0.9 : 0.68), event.time);
    source.connect(gain);
    gain.connect(this.context.destination);
    this.voices.set(source, gain);
    source.onended = () => {
      this.voices.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(event.time);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.context.onstatechange = null;
    for (const [voice, gain] of this.voices) {
      voice.stop();
      voice.disconnect();
      gain.disconnect();
    }
    this.voices.clear();
    this.buffers.clear();
    void this.context.close().catch(() => {});
  }
}
