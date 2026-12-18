import { useLayoutEffect, useRef, useState } from "react";
import { noteNamePt, type Position, type TablatureOpenStrings } from "@/lib/music";

const strings = ["E", "A", "D", "G"] as const;
const stringNames = ["Mi", "Lá", "Ré", "Sol"] as const;
const stringY = (string: number) => 24 + (3 - string) * 20;
const notesPerMeasure = 8;
const measureStart = 35;
const noteSpacing = 18;
const endMargin = 16;
const openStringOptions = [
  { value: "default", label: "Digitação padrão" },
  { value: "ascending", label: "Na ida" },
  { value: "descending", label: "Na volta" },
] as const;

interface TablatureProps {
  positions: readonly Position[];
  extendedPositions?: readonly Position[];
  shiftOnReturn: boolean;
  hasSixth: boolean;
  onReturnFingeringChange?: (shift: boolean) => void;
  openStrings: TablatureOpenStrings;
  onOpenStringsChange?: (mode: TablatureOpenStrings) => void;
}

export function Tablature({ positions, extendedPositions, shiftOnReturn, hasSixth, onReturnFingeringChange, openStrings, onOpenStringsChange }: TablatureProps) {
  const scoreRef = useRef<HTMLDivElement>(null);
  const [repetitions, setRepetitions] = useState(1);
  const [maxRepetitions, setMaxRepetitions] = useState(1);
  const [scoreWidth, setScoreWidth] = useState(0);
  const [extendFirstPass, setExtendFirstPass] = useState(false);
  const [extendSecondPass, setExtendSecondPass] = useState(false);
  const measuresPerDirection = Math.max(1, Math.ceil(positions.length / (2 * notesPerMeasure)));
  const measuresPerPass = 2 * measuresPerDirection;
  const passWidth = measuresPerPass * notesPerMeasure * noteSpacing;
  const extensionWidth = extendedPositions
    ? (Number(extendFirstPass) + Number(extendSecondPass)) *
      (Math.max(notesPerMeasure, Math.ceil(extendedPositions.length / 2)) - notesPerMeasure) * 2 * noteSpacing
    : 0;

  useLayoutEffect(() => {
    const score = scoreRef.current;
    if (!score) return;

    const fitRepetitions = () => {
      const available = score.clientWidth - measureStart - endMargin;
      const limit = Math.max(1, Math.floor((available - extensionWidth) / passWidth));
      setScoreWidth(score.clientWidth);
      setMaxRepetitions(limit);
      setRepetitions((count) => Math.min(count, limit));
    };

    fitRepetitions();
    const observer = new ResizeObserver(fitRepetitions);
    observer.observe(score);
    return () => observer.disconnect();
  }, [extensionWidth, passWidth]);

  const measures = Array.from({ length: repetitions }, (_, index) => {
    const extended = (index === 0 && extendFirstPass) || (index === 1 && extendSecondPass);
    const pass = extended && extendedPositions ? extendedPositions : positions;
    const apex = Math.ceil(pass.length / 2);
    const slots = measuresPerDirection === 1 ? Math.max(apex, notesPerMeasure) : notesPerMeasure;
    return [pass.slice(0, apex), pass.slice(apex)].flatMap((direction) =>
      Array.from({ length: measuresPerDirection }, (_, measure) => ({
        notes: direction.slice(measure * slots, (measure + 1) * slots),
        slots,
      })),
    );
  }).flat();
  const rows = measuresPerDirection > 1 && scoreWidth < passWidth + measureStart + endMargin
    ? [measures.slice(0, measuresPerDirection), measures.slice(measuresPerDirection)]
    : [measures];
  const systems = rows.map((row) => {
    let end = measureStart;
    const items = row.map((measure) => {
      const start = end;
      end += measure.slots * noteSpacing;
      return { ...measure, start };
    });
    return { items, end };
  });
  const width = Math.max(...systems.map(({ end }) => end)) + endMargin;
  const height = 84 * systems.length;
  return (
    <section className="tablature" aria-labelledby="tablature-title">
      <h2 id="tablature-title">Tablatura</h2>
      <div className="tablature-controls">
        {onReturnFingeringChange && <fieldset className="tablature-fingering">
          <legend>{hasSixth ? "Posição da terça e da sexta na volta" : "Posição da terça na volta"}</legend>
          <div className="segmented">
            <button type="button" className={shiftOnReturn ? "" : "active"} aria-pressed={!shiftOnReturn} onClick={() => onReturnFingeringChange(false)}>
              Mesma corda
            </button>
            <button type="button" className={shiftOnReturn ? "active" : ""} aria-pressed={shiftOnReturn} onClick={() => onReturnFingeringChange(true)}>
              Corda seguinte
            </button>
          </div>
        </fieldset>}
        {onOpenStringsChange && <fieldset className="tablature-fingering">
          <legend>Priorizar cordas soltas</legend>
          <div className="segmented">
            {openStringOptions.map(({ value, label }) => (
              <button key={value} type="button" className={openStrings === value ? "active" : ""}
                aria-pressed={openStrings === value} onClick={() => onOpenStringsChange(value)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>}
        <div className="tablature-measures" role="group" aria-label="Quantidade de compassos">
          <button type="button" aria-label={`Remover ${measuresPerPass} compassos`} disabled={repetitions === 1} onClick={() => setRepetitions((count) => Math.max(1, count - 1))}>−</button>
          <output aria-live="polite">{measures.length} compassos</output>
          <button type="button" aria-label={`Adicionar ${measuresPerPass} compassos`} disabled={repetitions >= maxRepetitions} onClick={() => setRepetitions((count) => Math.min(maxRepetitions, count + 1))}>+</button>
        </div>
        {extendedPositions && <fieldset className="tablature-fingering">
          <legend>Estender compassos</legend>
          <div className="tablature-extensions">
            <label>
              <input type="checkbox" checked={extendFirstPass} onChange={(event) => setExtendFirstPass(event.target.checked)} />
              1º e 2º
            </label>
            <label>
              <input type="checkbox" checked={extendSecondPass} onChange={(event) => setExtendSecondPass(event.target.checked)} />
              3º e 4º
            </label>
          </div>
        </fieldset>}
      </div>
      <div className="tablature-score" ref={scoreRef}>
        <svg width={width} height={height} viewBox={`0 12 ${width} ${height}`} role="img" aria-labelledby="tablature-title tablature-description">
          <desc id="tablature-description">
            {`${repetitions} ${repetitions === 1 ? "passagem" : "passagens"} de ida e volta. `}
            {measures.map(({ notes }, index) => {
              const descriptions = notes.map(({ string, fret, note }) =>
                `${noteNamePt(note)}, corda ${stringNames[string]}, casa ${fret}`
              );
              return `Compasso ${index + 1}. ${descriptions.join(". ")}.`;
            }).join(" ")}
          </desc>
          {systems.map(({ items, end }, row) => (
            <g key={row} transform={`translate(0 ${row * 84})`}>
              {strings.map((label, string) => (
                <g key={label}>
                  <text x="18" y={stringY(string)}>{label}</text>
                  <path d={`M ${measureStart} ${stringY(string)} H ${end}`} />
                </g>
              ))}
              <path d={`M ${end} 24 V 84`} />
              {row === systems.length - 1 && <path d={`M ${end - 4} 24 V 84`} />}
              {items.map(({ notes, start }, measureIndex) => (
                <g key={measureIndex}>
                  <path d={`M ${start} 24 V 84`} />
                  {notes.map(({ string, fret }, noteIndex) => (
                    <text className="tablature-fret" key={noteIndex}
                      x={start + (noteIndex + 0.5) * noteSpacing}
                      y={stringY(string)}>{fret}</text>
                  ))}
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
