export const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export type NoteName = (typeof NOTES)[number];
export type LabelMode = "note" | "degree";

const NOTE_DISPLAY: Record<NoteName, string> = {
  C: "C", "C#": "C#/Db", D: "D", "D#": "D#/Eb", E: "E", F: "F",
  "F#": "F#/Gb", G: "G", "G#": "G#/Ab", A: "A", "A#": "A#/Bb", B: "B",
};

const NOTE_NAMES_PT: Record<NoteName, string> = {
  C: "Dó", "C#": "Dó sustenido / Ré bemol", D: "Ré", "D#": "Ré sustenido / Mi bemol",
  E: "Mi", F: "Fá", "F#": "Fá sustenido / Sol bemol", G: "Sol",
  "G#": "Sol sustenido / Lá bemol", A: "Lá", "A#": "Lá sustenido / Si bemol", B: "Si",
};

export interface Position {
  string: 0 | 1 | 2 | 3;
  fret: number;
  note: NoteName;
  degree: string;
  role: "root" | "third" | "fifth" | "other";
  isRoot: boolean;
  order: number;
  pitch: number;
  finger?: 1 | 2 | 3 | 4;
}

const TUNING: NoteName[] = ["E", "A", "D", "G"];
const OPEN_STRING_OFFSETS = [0, 5, 10, 15] as const;
const CONTEXT_FRETS = 2;
export const PENTATONIC_FORMATS = [1, 2, 3, 4, 5] as const;
export type PentatonicFormat = (typeof PENTATONIC_FORMATS)[number];

export function normalizeRoot(value?: string, fallback: NoteName = "C"): NoteName {
  return NOTES.includes(value as NoteName) ? (value as NoteName) : fallback;
}

export function noteDisplay(note: NoteName) {
  return NOTE_DISPLAY[note];
}

export function noteNamePt(note: NoteName) {
  return NOTE_NAMES_PT[note];
}

export function noteAt(string: number, fret: number): NoteName {
  return NOTES[(NOTES.indexOf(TUNING[string]) + fret) % 12];
}

function intervalRole(interval: number): Position["role"] {
  if (interval % 12 === 0) return "root";
  if (interval === 3 || interval === 4) return "third";
  return interval === 7 ? "fifth" : "other";
}

export interface NotePreview {
  note: NoteName;
  role: Position["role"];
  finger?: Position["finger"];
}

/**
 * Sequência resumida de notas usada nas miniaturas do catálogo: a oitava a partir da tônica,
 * ou, na digitação por dedo, as casas 1 a 4 da corda Mi.
 */
export function notePreview(root: NoteName, intervals: number[], byFinger: boolean): NotePreview[] {
  if (byFinger) {
    return intervals.map((_, index) => ({ note: noteAt(0, index + 1), role: "other", finger: (index + 1) as Position["finger"] }));
  }
  return [...intervals, 12].map((interval) => ({
    note: NOTES[(NOTES.indexOf(root) + interval) % 12],
    role: intervalRole(interval),
  }));
}

function octaveString(offsetFromLowE: number, degree: string, shiftThirdAndSixth: boolean): Position["string"] {
  const baseString = OPEN_STRING_OFFSETS.findLastIndex((offset) => offset <= offsetFromLowE);
  const moveUp = shiftThirdAndSixth && ["3", "6"].includes(degree.replace(/^b/, ""));
  return (baseString + Number(moveUp)) as Position["string"];
}

function buildScaleOctave(root: NoteName, intervals: number[], degrees: string[], startString: 0 | 1, shiftThirdAndSixth: boolean) {
  const rootFret = (NOTES.indexOf(root) - NOTES.indexOf(TUNING[startString]) + 12) % 12;
  const rootOffset = OPEN_STRING_OFFSETS[startString];
  const positions = [...intervals, 12].map((interval, order): Position => {
    const offsetFromLowE = rootOffset + interval;
    const degree = interval === 12 ? "8" : degrees[order];
    const string = octaveString(offsetFromLowE, degree, shiftThirdAndSixth);
    const fret = rootFret + offsetFromLowE - OPEN_STRING_OFFSETS[string];
    const role = intervalRole(interval);
    return {
      string,
      fret,
      note: NOTES[(NOTES.indexOf(root) + interval) % 12],
      degree,
      role,
      isRoot: role === "root",
      order,
      pitch: NOTES.indexOf(TUNING[0]) + rootFret + offsetFromLowE,
    };
  });
  const frets = positions.map(({ fret }) => fret);
  return { positions, minFret: Math.min(...frets), maxFret: Math.max(...frets) };
}

function buildFormulaPositions(root: NoteName, minFret: number, maxFret: number, intervals: number[], degrees: string[]): Position[] {
  const rootIndex = NOTES.indexOf(root);
  const positions: Omit<Position, "order">[] = [];

  for (let string = 0; string < TUNING.length; string += 1) {
    for (let fret = minFret; fret <= maxFret; fret += 1) {
      const note = noteAt(string, fret);
      const interval = (NOTES.indexOf(note) - rootIndex + 12) % 12;
      const degreeIndex = intervals.indexOf(interval);
      if (degreeIndex === -1) continue;
      positions.push({
        string: string as Position["string"], fret, note,
        degree: degrees[degreeIndex],
        role: intervalRole(interval),
        isRoot: interval === 0,
        pitch: NOTES.indexOf(TUNING[0]) + OPEN_STRING_OFFSETS[string] + fret,
      });
    }
  }

  return positions
    .sort((a, b) => a.pitch - b.pitch || a.string - b.string || a.fret - b.fret)
    .map((position, order) => ({ ...position, order }));
}

export type TablatureOpenStrings = "ascending" | "descending" | "default";

function extendToGString(positions: readonly Position[]): Position[] {
  const topString = 3;
  const lowOpenPitch = NOTES.indexOf(TUNING[0]);
  const extension: Position[] = [];

  for (const position of positions.slice(1)) {
    const pitch = position.pitch + 12;
    const offsetFromLowE = pitch - lowOpenPitch;
    const string = octaveString(offsetFromLowE, position.degree, false);
    const fret = offsetFromLowE - OPEN_STRING_OFFSETS[string];
    extension.push({ ...position, pitch, string, fret });
    if (string === topString) break;
  }

  return extension;
}

function preferOpenString(position: Position): Position {
  const openString = OPEN_STRING_OFFSETS.findIndex((offset) =>
    NOTES.indexOf(TUNING[0]) + offset === position.pitch
  );
  return openString < 0
    ? position
    : { ...position, string: openString as Position["string"], fret: 0 };
}

function combineTablatureDirections(
  ascending: readonly Position[],
  descending: readonly Position[],
  openStrings: TablatureOpenStrings,
) {
  return [
    ...(openStrings === "ascending" ? ascending.map(preferOpenString) : ascending),
    ...(openStrings === "descending" ? descending.map(preferOpenString) : descending),
  ];
}

export function buildPatternTablature(positions: readonly Position[], openStrings: TablatureOpenStrings = "default") {
  return combineTablatureDirections(positions, positions.slice(0, -1).reverse(), openStrings);
}

export function buildOctaveTablature(
  positions: readonly Position[],
  shiftOnReturn: boolean,
  openStrings: TablatureOpenStrings = "default",
  extend = false,
) {
  const root = positions[0];
  if (!root) return [];

  const extension = extend ? extendToGString(positions) : [];
  const ascending = [...positions, ...extension];
  const descending = positions.slice(0, -1).reverse().map((position) => {
    const offsetFromLowE = OPEN_STRING_OFFSETS[root.string] + position.pitch - root.pitch;
    const string = octaveString(offsetFromLowE, position.degree, shiftOnReturn);
    const fret = root.fret + offsetFromLowE - OPEN_STRING_OFFSETS[string];
    return fret >= 0 ? { ...position, string, fret } : position;
  });
  const returnPositions = [...ascending.slice(positions.length - 1, -1).reverse(), ...descending];

  return combineTablatureDirections(ascending, returnPositions, openStrings);
}

export function buildScaleOctaveDiagram(root: NoteName, intervals: number[], degrees: string[], shiftThirdAndSixth = false) {
  const lowEOctave = buildScaleOctave(root, intervals, degrees, 0, false);
  const startString = lowEOctave.maxFret >= 10 ? 1 : 0;
  let octave = startString === 0 && !shiftThirdAndSixth
    ? lowEOctave
    : buildScaleOctave(root, intervals, degrees, startString, shiftThirdAndSixth);
  if (octave.minFret < 0) {
    octave = buildScaleOctave(root, intervals, degrees, startString === 0 ? 1 : 0, shiftThirdAndSixth);
  }

  const { positions } = octave;
  const minFret = Math.max(0, octave.minFret - CONTEXT_FRETS);
  const maxFret = octave.maxFret + CONTEXT_FRETS;
  const contextPositions = buildFormulaPositions(root, minFret, maxFret, intervals, degrees).filter((candidate) =>
    !positions.some(({ string, fret }) => string === candidate.string && fret === candidate.fret)
  );
  return { positions, contextPositions, minFret, maxFret };
}

export function buildPentatonicDiagram(root: NoteName, intervals: number[], degrees: string[], format: PentatonicFormat) {
  const minFret = 0;
  const maxFret = 15;
  const lowERoot = (NOTES.indexOf(root) - NOTES.indexOf(TUNING[0]) + 12) % 12;
  // Cada formato começa em um grau sucessivo e usa duas notas por corda.
  const pairs = OPEN_STRING_OFFSETS.map((openString, string) => {
    const firstStep = format - 1 + 2 * string;
    return [firstStep, firstStep + 1].map((step) =>
      lowERoot + intervals[step % intervals.length] + 12 * Math.floor(step / intervals.length) - openString
    );
  });
  const frets = pairs.flat();
  // Preserve o formato inteiro quando ele cruzar a pestana ou a casa 15.
  const octaveShift = Math.min(...frets) < minFret ? -12 : Math.max(...frets) > maxFret ? 12 : 0;
  const allPositions = buildFormulaPositions(root, minFret, maxFret, intervals, degrees);
  const isSelected = ({ string, fret }: Position) => pairs[string].includes(fret + octaveShift);
  const positions = allPositions.filter(isSelected).map((position, order) => ({ ...position, order }));
  const contextPositions = allPositions.filter((position) => !isSelected(position));
  return { positions, contextPositions, minFret, maxFret };
}

export function buildPentatonicFormsTablature(
  root: NoteName,
  intervals: number[],
  degrees: string[],
) {
  return PENTATONIC_FORMATS.map((format) => {
    const { positions } = buildPentatonicDiagram(root, intervals, degrees, format);
    const descending = format % 2 === 1;
    return {
      format,
      descending,
      positions: descending ? positions.reverse() : positions,
    };
  });
}

export function buildPatternDiagram(intervals: number[]) {
  const positions: Position[] = [];
  for (let string = 0; string < TUNING.length; string += 1) {
    for (const [index, interval] of intervals.entries()) {
      const fret = 1 + interval;
      const finger = (index + 1) as Position["finger"];
      positions.push({ string: string as Position["string"], fret, note: noteAt(string, fret), degree: String(finger), role: "other", isRoot: false, order: positions.length, pitch: NOTES.indexOf(TUNING[0]) + OPEN_STRING_OFFSETS[string] + fret, finger });
    }
  }
  const frets = positions.map(({ fret }) => fret);
  return {
    positions,
    minFret: Math.max(0, Math.min(...frets) - CONTEXT_FRETS),
    maxFret: Math.max(...frets) + CONTEXT_FRETS,
  };
}

export function noteColors(role: Position["role"], finger?: Position["finger"]) {
  if (finger) {
    const fingerMap = {
      1: { fill: "var(--finger-1)", on: "var(--p-ink)", ring: "transparent" },
      2: { fill: "var(--finger-2)", on: "var(--p-ink)", ring: "transparent" },
      3: { fill: "var(--finger-3)", on: "var(--p-ink)", ring: "transparent" },
      4: { fill: "var(--finger-4)", on: "var(--p-ink)", ring: "transparent" },
    };
    return fingerMap[finger];
  }
  const map = {
    root: { fill: "var(--note-root-fill)", on: "var(--note-root-on)", ring: "var(--note-root-ring)" },
    third: { fill: "var(--note-third-fill)", on: "var(--note-third-on)", ring: "var(--note-third-ring)" },
    fifth: { fill: "var(--note-fifth-fill)", on: "var(--note-fifth-on)", ring: "transparent" },
    other: { fill: "var(--note-other-fill)", on: "var(--note-other-on)", ring: "transparent" },
  };
  return map[role];
}
