import type { CSSProperties } from "react";
import { LabelMode, Position, noteColors, noteDisplay, noteNamePt } from "@/lib/music";

interface Props {
  positions: Position[];
  contextPositions?: Position[];
  minFret?: number;
  maxFret: number;
  wideOverview?: boolean;
  labelMode: LabelMode;
  activeIndex: number | null;
  exerciseTitle: string;
}

const STRING_NAMES = ["E", "A", "D", "G"];
const STRING_Y = [230, 170, 110, 50];

export function Fretboard({ positions, contextPositions = [], minFret = 0, maxFret, wideOverview = false, labelMode, activeIndex, exerciseTitle }: Props) {
  const columnWidth = 72;
  const firstColumn = Math.max(1, minFret);
  const stringStart = 36;
  const boardStart = minFret === 0 ? 84 : stringStart;
  const fretX = (fret: number) => boardStart + (fret - firstColumn) * columnWidth;
  const boardEnd = fretX(maxFret + 1);
  const width = boardEnd + 12;
  const boardTop = STRING_Y[3];
  const boardBottom = STRING_Y[0];
  const boardHeight = boardBottom - boardTop;

  return (
    <div className="fretboard-scroll" tabIndex={wideOverview ? 0 : undefined} aria-label={`Braço do contrabaixo, trastes ${minFret} a ${maxFret}`}>
      <svg className={wideOverview ? "fretboard fretboard-overview" : "fretboard"} style={wideOverview ? { "--fretboard-aspect": width / 300 } as CSSProperties : undefined} viewBox={`0 0 ${width} 300`} role="img" aria-labelledby="fretboard-title">
        <title id="fretboard-title">{`Notas de ${exerciseTitle} no braço do contrabaixo`}</title>
        <rect x={stringStart} y={boardTop} width={boardEnd - stringStart} height={boardHeight} fill="var(--fb-board)" />
        {minFret === 0 && <text x="60" y="285" textAnchor="middle" className="fret-number">0</text>}
        {Array.from({ length: maxFret - firstColumn + 1 }, (_, i) => firstColumn + i).map((fret) => (
          <g key={`fret-${fret}`}>
            {fret % 2 === 0 && <rect x={fretX(fret)} y={boardTop} width={columnWidth} height={boardHeight} fill="var(--fb-board-band)" />}
            {fret < maxFret && <line x1={fretX(fret + 1)} x2={fretX(fret + 1)} y1={boardTop} y2={boardBottom} stroke="var(--fb-grid)" strokeWidth="2" />}
            <text x={fretX(fret) + columnWidth / 2} y="285" textAnchor="middle" className="fret-number">{fret}</text>
          </g>
        ))}
        {[3, 5, 7, 9, 12, 15, 17, 19].filter((fret) => fret >= firstColumn && fret <= maxFret).map((fret) => (
          <circle key={`inlay-${fret}`} cx={fretX(fret) + columnWidth / 2} cy="140" r="4" fill="var(--fb-ghost)" />
        ))}
        {[...STRING_Y].reverse().map((y, visualIndex) => {
          const stringIndex = 3 - visualIndex;
          return <g key={`string-${stringIndex}`}><line x1={stringStart} x2={boardEnd} y1={y} y2={y} stroke="var(--fb-string)" strokeWidth={1.5 + (3 - stringIndex) * .55} /><text x={stringStart - 10} y={y + 4} textAnchor="end" className="string-name">{STRING_NAMES[stringIndex]}</text></g>;
        })}
        {firstColumn === 1 && <line x1={boardStart} x2={boardStart} y1={boardTop} y2={boardBottom} stroke="var(--fb-nut)" strokeWidth="6" />}
        {[...positions, ...contextPositions].map((position, index) => {
          const x = position.fret === 0 ? 60 : fretX(position.fret) + columnWidth / 2;
          const y = STRING_Y[position.string];
          const colors = noteColors(position.role, position.finger);
          const isContext = index >= positions.length;
          const isActive = !isContext && position.order === activeIndex;
          const fullName = noteNamePt(position.note);
          const shortLabel = noteDisplay(position.note);
          const [sharpLabel, flatLabel] = shortLabel.split("/");
          const stackedLabel = labelMode === "note" && flatLabel;
          const labelLineOffset = isContext ? 6 : 7;
          const degreeLabel = position.degree.replace(/^b/, "");
          return (
            <g key={`${position.string}-${position.fret}`} className={isContext ? "context-note" : undefined} role="button" tabIndex={0} aria-label={`${fullName}, ${position.finger ? `dedo ${position.finger}` : `grau ${position.degree}`}, corda ${STRING_NAMES[position.string]}, traste ${position.fret}`}>
              <title>{`${fullName} · ${position.finger ? `dedo ${position.finger}` : `grau ${position.degree}`} · corda ${STRING_NAMES[position.string]} · traste ${position.fret}`}</title>
              {isActive && <circle cx={x} cy={y} r="28" fill="none" stroke="var(--fb-active)" strokeWidth="3" className="active-halo" />}
              {position.isRoot && <circle cx={x} cy={y} r={isContext ? 21 : 24} fill="none" stroke={isContext ? "var(--fb-ghost)" : "var(--note-root-ring)"} strokeWidth="2" />}
              <circle cx={x} cy={y} r={isContext ? 17 : position.isRoot ? 21 : 19} fill={isContext ? "var(--fb-context-fill)" : colors.fill} stroke={isContext ? "var(--fb-ghost)" : colors.ring} strokeWidth={isContext ? 1.5 : position.role === "third" ? 2 : 0} />
              <text x={x} y={y} fill={isContext ? "var(--fb-label)" : colors.on} className={`note-label${isContext ? "" : " note-label-primary"}${stackedLabel ? " note-label-accidental" : ""}`}>
                {stackedLabel ? (
                  <>
                    <tspan x={x} y={y - labelLineOffset}>{sharpLabel}</tspan>
                    <tspan x={x} y={y + labelLineOffset}>{flatLabel}</tspan>
                  </>
                ) : labelMode === "note" ? shortLabel : degreeLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
