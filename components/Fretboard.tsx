import { LabelMode, Position, noteColors, noteDisplay, noteNamePt } from "@/lib/music";

interface Props {
  positions: Position[];
  maxFret: 5 | 12;
  labelMode: LabelMode;
  activeIndex: number | null;
  exerciseTitle: string;
}

const STRING_NAMES = ["E", "A", "D", "G"];
const STRING_Y = [230, 170, 110, 50];

export function Fretboard({ positions, maxFret, labelMode, activeIndex, exerciseTitle }: Props) {
  const columnWidth = 112;
  const boardEnd = 80 + maxFret * columnWidth;
  const width = boardEnd + 120;

  return (
    <div className="fretboard-scroll" aria-label={`Braço do contrabaixo, trastes 0 a ${maxFret}`}>
      <svg className="fretboard" viewBox={`0 0 ${width} 300`} role="img" aria-labelledby="fretboard-title">
        <title id="fretboard-title">{`Notas de ${exerciseTitle} no braço do contrabaixo`}</title>
        <rect x="16" y="20" width={boardEnd - 16} height="240" rx="8" fill="var(--fb-board)" />
        {Array.from({ length: maxFret }, (_, i) => i + 1).map((fret) => (
          <g key={`fret-${fret}`}>
            {fret % 2 === 0 && <rect x={80 + (fret - 1) * columnWidth} y="20" width={columnWidth} height="240" fill="var(--fb-board-band)" />}
            <line x1={80 + fret * columnWidth} x2={80 + fret * columnWidth} y1="20" y2="260" stroke="var(--fb-grid)" strokeWidth="2" />
            <text x={80 + (fret - .5) * columnWidth} y="285" textAnchor="middle" className="fret-number">{fret}</text>
          </g>
        ))}
        {[3, 5, 7, 9].filter((fret) => fret <= maxFret).map((fret) => (
          <circle key={`inlay-${fret}`} cx={80 + (fret - .5) * columnWidth} cy="140" r="4" fill="var(--fb-ghost)" />
        ))}
        {[...STRING_Y].reverse().map((y, visualIndex) => {
          const stringIndex = 3 - visualIndex;
          return <g key={`string-${stringIndex}`}><line x1="16" x2={boardEnd} y1={y} y2={y} stroke="var(--fb-string)" strokeWidth={1.5 + (3 - stringIndex) * .55} /><text x={boardEnd + 16} y={y + 4} className="string-name">{STRING_NAMES[stringIndex]}</text></g>;
        })}
        <line x1="80" x2="80" y1="20" y2="260" stroke="var(--fb-nut)" strokeWidth="6" />
        {positions.map((position) => {
          const x = position.fret === 0 ? 46 : 80 + (position.fret - .5) * columnWidth;
          const y = STRING_Y[position.string];
          const colors = noteColors(position.role, position.finger);
          const isActive = position.order === activeIndex;
          const fullName = noteNamePt(position.note);
          const shortLabel = noteDisplay(position.note);
          const degreeLabel = position.degree.replace(/^b/, "");
          return (
            <g key={`${position.string}-${position.fret}`} role="button" tabIndex={0} aria-label={`${fullName}, ${position.finger ? `dedo ${position.finger}` : `grau ${position.degree}`}, corda ${STRING_NAMES[position.string]}, traste ${position.fret}`}>
              <title>{`${fullName} · ${position.finger ? `dedo ${position.finger}` : `grau ${position.degree}`} · corda ${STRING_NAMES[position.string]} · traste ${position.fret}`}</title>
              {isActive && <circle cx={x} cy={y} r="28" fill="none" stroke="var(--p-gold)" strokeWidth="3" className="active-halo" />}
              {position.isRoot && <circle cx={x} cy={y} r="24" fill="none" stroke="var(--note-root-ring)" strokeWidth="2" />}
              <circle cx={x} cy={y} r={position.isRoot ? 21 : 19} fill={colors.fill} stroke={colors.ring} strokeWidth={position.role === "third" ? 2 : 0} />
              <text x={x} y={y} fill={colors.on} className={`note-label${shortLabel.length > 2 && labelMode === "note" ? " note-label-accidental" : ""}`}>{labelMode === "note" ? shortLabel : degreeLabel}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
