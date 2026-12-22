import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_METRONOME, MetronomeTimeline, normalizeMetronome, exerciseIndexForBeat } from "../lib/metronome.ts";
import { buildScaleOctaveDiagram, buildPentatonicDiagram, buildPatternDiagram, buildOctaveTablature } from "../lib/music.ts";
import { MetronomeAudio, synthesizeMetronomeSound } from "../lib/metronome-audio.ts";

test("stored preferences are bounded and malformed values recover safely", () => {
  assert.deepEqual(normalizeMetronome(null), DEFAULT_METRONOME);
  assert.deepEqual(normalizeMetronome({ bpm: Infinity, beats: "4", sound: "unknown", volume: null }), DEFAULT_METRONOME);
  assert.equal(normalizeMetronome({ bpm: 999, beats: -2, volume: 140 }).bpm, 240);
  assert.equal(normalizeMetronome({ bpm: 1, beats: 99 }).bpm, 30);
  assert.equal(normalizeMetronome({ beats: 99 }).beats, 12);
  assert.equal(normalizeMetronome({ beats: -2 }).beats, 1);
});

for (const bpm of [30, 80, 240]) for (const beats of [1, 3, 4, 12]) {
  test(`${bpm} BPM / ${beats} beats: five minutes without accumulated drift`, () => {
    const timeline = new MetronomeTimeline(0.06);
    const events = [];
    for (let tick = 0; tick < 12000; tick++) events.push(...timeline.schedule(tick * 0.025, { ...DEFAULT_METRONOME, bpm, beats }));
    events.forEach((event, index) => {
      assert.ok(Math.abs(event.time - (0.06 + index * 60 / bpm)) < 1e-8);
      assert.equal(event.beat, index % beats);
      assert.equal(event.sequence, index);
    });
  });
}

test("meter change waits for the next bar; BPM applies to the next scheduled beat", () => {
  const timeline = new MetronomeTimeline(0.06);
  const settings = { ...DEFAULT_METRONOME, bpm: 60, beats: 3 };
  assert.equal(timeline.schedule(0, settings)[0].beats, 3);
  const changed = { ...settings, bpm: 120, beats: 4 };
  const second = timeline.schedule(1, changed)[0];
  assert.equal(second.beat, 1);
  assert.equal(second.beats, 3);
  assert.equal(second.duration, 0.5);
  assert.equal(timeline.schedule(1.5, changed)[0].beat, 2);
  const nextBar = timeline.schedule(2, changed)[0];
  assert.equal(nextBar.beat, 0);
  assert.equal(nextBar.beats, 4);
});

test("exercise highlight clears on stop and restarts at the first note", () => {
  assert.equal(exerciseIndexForBeat(null, 8), null);
  const first = new MetronomeTimeline(0.06).schedule(0, DEFAULT_METRONOME)[0];
  assert.equal(exerciseIndexForBeat(first, 8), 0);
  assert.equal(exerciseIndexForBeat(first, 0), null);
});

for (const [root, intervals, degrees] of [
  ["C", [0, 2, 4, 5, 7, 9, 11], ["1", "2", "3", "4", "5", "6", "7"]],
  ["G", [0, 2, 4, 5, 7, 9, 11], ["1", "2", "3", "4", "5", "6", "7"]],
  ["A", [0, 2, 3, 5, 7, 8, 10], ["1", "2", "b3", "4", "5", "b6", "b7"]],
  ["D", [0, 2, 3, 5, 7, 8, 10], ["1", "2", "b3", "4", "5", "b6", "b7"]],
]) {
  test(`${root} scale tablature prefers only exact-pitch open strings in requested direction`, () => {
    const { positions } = buildScaleOctaveDiagram(root, intervals, degrees);
    const defaults = buildOctaveTablature(positions, false, "default");
    const ascending = buildOctaveTablature(positions, false, "ascending");
    const descending = buildOctaveTablature(positions, false, "descending");
    const split = Math.ceil(defaults.length / 2);
    for (let index = 0; index < defaults.length; index++) {
      const original = defaults[index];
      const candidate = index < split ? ascending[index] : descending[index];
      assert.equal(candidate.pitch, original.pitch);
      if (candidate.fret === 0) assert.equal(candidate.pitch, 4 + [0, 5, 10, 15][candidate.string]);
      if (index < split && candidate.fret === 0) assert.notEqual(candidate.fret, original.fret);
    }
    assert.ok(ascending.some(({ fret }, index) => index < split && fret === 0));
    assert.ok(descending.some(({ fret }, index) => index >= split && fret === 0));
  });
}

for (const root of ["C", "G"]) {
  test(`one audible beat per highlighted position in ${root}, including repeat and tempo changes`, () => {
    const diagrams = [
      buildScaleOctaveDiagram(root, [0, 2, 4, 5, 7, 9, 11], ["1", "2", "3", "4", "5", "6", "7"]),
      buildScaleOctaveDiagram(root, [0, 2, 3, 5, 7, 8, 10], ["1", "2", "b3", "4", "5", "b6", "b7"], true),
      buildScaleOctaveDiagram(root, [0, 4, 7], ["1", "3", "5"]),
      buildPatternDiagram([0, 1, 2, 3]),
      ...[1, 2, 3, 4, 5].flatMap((shape) => [
        buildPentatonicDiagram(root, [0, 3, 5, 7, 10], ["1", "b3", "4", "5", "b7"], shape),
        buildPentatonicDiagram(root, [0, 2, 4, 7, 9], ["1", "2", "3", "5", "6"], shape),
      ]),
    ];
    for (const { positions } of diagrams) {
      const timeline = new MetronomeTimeline(0.06);
      const events = [];
      for (let tick = 0; tick < 2400; tick++) {
        events.push(...timeline.schedule(tick * 0.025, { ...DEFAULT_METRONOME, bpm: tick < 800 ? 80 : 120, beats: tick < 400 ? 3 : 4 }));
      }
      const highlighted = events.map((event) => positions.find((position) => position.order === exerciseIndexForBeat(event, positions.length)));
      assert.ok(highlighted.every(Boolean));
      assert.deepEqual(highlighted.slice(0, positions.length), positions);
      assert.deepEqual(highlighted.slice(positions.length, positions.length * 2), positions);
      events.slice(1).forEach((event, index) => {
        assert.ok(Math.abs(event.time - events[index].time - events[index].duration) < 1e-8);
        assert.equal(highlighted[index + 1].order, (highlighted[index].order + 1) % positions.length);
      });
    }
  });
}

test("late timers do not burst missed beats and stop prevents further scheduling", () => {
  const timeline = new MetronomeTimeline(0.06);
  timeline.schedule(0, DEFAULT_METRONOME);
  const late = timeline.schedule(100, DEFAULT_METRONOME);
  assert.equal(late.length, 1);
  assert.equal(late[0].beat, 0);
  assert.ok(late[0].time > 100);
  timeline.stop();
  assert.deepEqual(timeline.schedule(101, DEFAULT_METRONOME), []);
});

for (const sampleRate of [44100, 48000]) {
  test(`four PCM timbres have headroom and smooth boundaries at ${sampleRate} Hz`, () => {
    const sounds = ["click", "wood", "beep", "bell"].map((sound) => synthesizeMetronomeSound(sound, sampleRate));
    for (const samples of sounds) {
      assert.equal(Math.abs(samples[0]), 0);
      assert.ok(Math.abs(samples.at(-1)) < 1e-7);
      assert.ok(samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 0.721));
      const energy = samples.reduce((sum, value) => sum + value * value / sampleRate, 0);
      assert.ok(energy > 0.0001 && energy < 0.00181);
      const dc = samples.reduce((sum, value) => sum + value, 0) / samples.length;
      assert.ok(Math.abs(dc) < 0.001);
    }
    assert.equal(new Set(sounds.map((samples) => samples.length)).size, 4);
    assert.deepEqual(synthesizeMetronomeSound("wood", sampleRate), sounds[1]);
  });
}

test("wood is a short impact with a decaying tail, rather than a sustained tone", () => {
  const samples = synthesizeMetronomeSound("wood", 48000);
  const energy = (start, end) => samples.slice(start * 48000, end * 48000).reduce((sum, value) => sum + value * value, 0);
  assert.ok(energy(0.01, 0.03) > energy(0.08, 0.1) * 20);
});

test("audio reuses timbre buffers, accents gently, mutes and cancels scheduled voices", async () => {
  const previous = globalThis.AudioContext;
  const sources = [];
  const gains = [];
  const buffers = [];
  let closed = 0;
  const param = () => ({ value: 0, setValueAtTime(value) { this.value = value; } });
  globalThis.AudioContext = class {
    state = "running";
    currentTime = 1;
    sampleRate = 48000;
    destination = {};
    async resume() {}
    async close() { closed++; }
    createBuffer(channels, length, rate) {
      const buffer = { length, sampleRate: rate, copyToChannel(samples) { this.samples = samples; } };
      buffers.push(buffer);
      return buffer;
    }
    createGain() {
      const gain = { gain: param(), connect() {}, disconnect() { this.disconnected = true; } };
      gains.push(gain);
      return gain;
    }
    createBufferSource() {
      const source = { playbackRate: param(), stops: [], connect() {}, disconnect() { this.disconnected = true; }, start(time) { this.startTime = time; }, stop(time) { this.stops.push(time); } };
      sources.push(source);
      return source;
    }
  };
  try {
    const audio = new MetronomeAudio();
    await audio.resume();
    const event = { time: 1.06, duration: 0.75, beat: 0, beats: 4, sequence: 0 };
    for (const sound of ["click", "wood", "beep", "bell"]) {
      audio.schedule(event, { ...DEFAULT_METRONOME, sound });
      assert.equal(sources.at(-1).startTime, event.time);
    }
    assert.equal(new Set(sources.map((source) => source.buffer)).size, 4);
    audio.schedule({ ...event, beat: 1 }, DEFAULT_METRONOME);
    assert.equal(sources.at(-1).buffer, sources[0].buffer);
    assert.equal(sources.at(-1).playbackRate.value, 1);
    assert.equal(sources[0].playbackRate.value, 1.08);
    assert.ok(gains[0].gain.value > gains.at(-1).gain.value);
    assert.equal(buffers.length, 4);
    const before = sources.length;
    audio.schedule(event, { ...DEFAULT_METRONOME, muted: true });
    audio.schedule(event, { ...DEFAULT_METRONOME, volume: 0 });
    assert.equal(sources.length, before);
    audio.close();
    audio.close();
    assert.equal(closed, 1);
    assert.ok(sources.every((voice) => voice.stops.length === 1 && voice.stops[0] === undefined && voice.disconnected));
    assert.ok(gains.every((gain) => gain.disconnected));
    audio.schedule(event, DEFAULT_METRONOME);
    assert.equal(sources.length, before);
  } finally { globalThis.AudioContext = previous; }
});
