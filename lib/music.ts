export const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export type NoteName = (typeof NOTES)[number];
export type FretRange = 5 | 12;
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
const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const DEGREES = ["1", "2", "3", "4", "5", "6", "7"];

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

export function buildFormulaPositions(root: NoteName, maxFret: FretRange, intervals: number[], degrees: string[]): Position[] {
  const rootIndex = NOTES.indexOf(root);
  const positions: Omit<Position, "order">[] = [];

  for (let string = 0; string < TUNING.length; string += 1) {
    for (let fret = 0; fret <= maxFret; fret += 1) {
      const note = noteAt(string, fret);
      const interval = (NOTES.indexOf(note) - rootIndex + 12) % 12;
      const degreeIndex = intervals.indexOf(interval);
      if (degreeIndex === -1) continue;
      positions.push({
        string: string as Position["string"], fret, note,
        degree: degrees[degreeIndex],
        role: interval === 0 ? "root" : (interval === 3 || interval === 4) ? "third" : interval === 7 ? "fifth" : "other",
        isRoot: interval === 0,
        pitch: NOTES.indexOf(TUNING[string]) + 12 * string + fret,
      });
    }
  }

  return positions
    .sort((a, b) => a.pitch - b.pitch || a.string - b.string || a.fret - b.fret)
    .map((position, order) => ({ ...position, order }));
}

export function buildPatternPositions(maxFret: FretRange): Position[] {
  const positions: Position[] = [];
  let order = 0;
  for (let string = 0; string < TUNING.length; string += 1) {
    for (let fret = 1; fret <= Math.min(4, maxFret); fret += 1) {
      positions.push({ string: string as Position["string"], fret, note: noteAt(string, fret), degree: String(fret), role: "other", isRoot: false, order, pitch: string * 12 + fret, finger: fret as 1 | 2 | 3 | 4 });
      order += 1;
    }
  }
  return positions;
}

export function buildMajorScalePositions(root: NoteName, maxFret: FretRange): Position[] {
  return buildFormulaPositions(root, maxFret, MAJOR_INTERVALS, DEGREES);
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
