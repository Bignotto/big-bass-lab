import { useLayoutEffect, useRef, useState } from "react";
import { Segmented, Stepper, Switch, ToggleChip } from "@/components/controls";
import { noteNamePt, type buildPentatonicFormsTablature, type Position, type TablatureOpenStrings } from "@/lib/music";

const strings = ["E", "A", "D", "G"] as const;
const stringNames = ["Mi", "Lá", "Ré", "Sol"] as const;
const stringGap = 21;
const rowTop = 16;
const rowBottom = rowTop + 3 * stringGap;
const rowHeight = rowBottom + 14;
const stringY = (string: number) => rowTop + (3 - string) * stringGap;
const notesPerMeasure = 8;
const measureStart = 36;
/** Espaçamento mínimo entre notas (maior quando há casas de dois dígitos); a partitura se estica até `maxStretch` vezes para preencher a largura. */
const singleDigitSpacing = 22;
const doubleDigitSpacing = 24;
const maxStretch = 2.2;
const endMargin = 16;
const openStringOptions = [
  { value: "default", label: "Não", ariaLabel: "Não priorizar (digitação padrão)" },
  { value: "ascending", label: "Ida" },
  { value: "descending", label: "Volta" },
] as const;

interface TablatureProps {
  positions: readonly Position[];
  pentatonicForms?: ReturnType<typeof buildPentatonicFormsTablature>;
  extendedPositions?: readonly Position[];
  shiftOnReturn: boolean;
  hasSixth: boolean;
  onReturnFingeringChange?: (shift: boolean) => void;
  openStrings: TablatureOpenStrings;
  onOpenStringsChange?: (mode: TablatureOpenStrings) => void;
}

export function Tablature({ positions, pentatonicForms, extendedPositions, shiftOnReturn, hasSixth, onReturnFingeringChange, openStrings, onOpenStringsChange }: TablatureProps) {
  const scoreRef = useRef<HTMLDivElement>(null);
  const [repetitions, setRepetitions] = useState(1);
  const [maxRepetitions, setMaxRepetitions] = useState(1);
  /** Enquanto a pessoa não mexe no contador, a tablatura repete as passagens até preencher a largura. */
  const [autoFill, setAutoFill] = useState(true);
  const [scoreWidth, setScoreWidth] = useState(0);
  const [showAllForms, setShowAllForms] = useState(false);
  const forms = showAllForms ? pentatonicForms : undefined;
  const hasDoubleDigits = [...positions, ...(extendedPositions ?? [])].some(({ fret }) => fret >= 10);
  const passageSpacing = hasDoubleDigits ? doubleDigitSpacing : scoreWidth > 0 && scoreWidth < 560 ? 18 : singleDigitSpacing;
  const noteSpacing = forms?.some(({ positions }) => positions.some(({ fret }) => fret >= 10))
    ? doubleDigitSpacing : passageSpacing;
  const [extendFirstPass, setExtendFirstPass] = useState(false);
  const [extendSecondPass, setExtendSecondPass] = useState(false);
  const measuresPerDirection = Math.max(1, Math.ceil(positions.length / (2 * notesPerMeasure)));
  const measuresPerPass = 2 * measuresPerDirection;
  const passWidth = measuresPerPass * notesPerMeasure * passageSpacing;
  const extensionWidth = extendedPositions
    ? (Number(extendFirstPass) + Number(extendSecondPass)) *
      (Math.max(notesPerMeasure, Math.ceil(extendedPositions.length / 2)) - notesPerMeasure) * 2 * passageSpacing
    : 0;

  useLayoutEffect(() => {
    const score = scoreRef.current;
    if (!score) return;

    const fitRepetitions = () => {
      const available = score.clientWidth - measureStart - endMargin;
      const limit = Math.max(1, Math.floor((available - extensionWidth) / passWidth));
      setScoreWidth(score.clientWidth);
      setMaxRepetitions(limit);
      setRepetitions((count) => (autoFill ? limit : Math.min(count, limit)));
    };

    fitRepetitions();
    const observer = new ResizeObserver(fitRepetitions);
    observer.observe(score);
    return () => observer.disconnect();
  }, [autoFill, extensionWidth, passWidth]);

  function changeRepetitions(delta: 1 | -1) {
    setAutoFill(false);
    setRepetitions((count) => Math.min(maxRepetitions, Math.max(1, count + delta)));
  }

  const passageMeasures = Array.from({ length: repetitions }, (_, index) => {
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
  const measures = forms?.map(({ positions }) => ({ notes: positions, slots: notesPerMeasure })) ?? passageMeasures;
  // Em telas estreitas, ida e volta ocupam linhas separadas.
  const rows = !forms && scoreWidth > 0 && scoreWidth < passWidth + measureStart + endMargin
    ? [measures.slice(0, measuresPerDirection), measures.slice(measuresPerDirection)]
    : [measures];
  const widestSlots = Math.max(...rows.map((row) => row.reduce((total, measure) => total + measure.slots, 0)));
  const stretch = scoreWidth > 0
    ? Math.min(maxStretch, Math.max(1, (scoreWidth - measureStart - endMargin) / (widestSlots * noteSpacing)))
    : 1;
  const spacing = noteSpacing * stretch;
  const systems = rows.map((row) => {
    let end = measureStart;
    const items = row.map((measure) => {
      const start = end;
      end += measure.slots * spacing;
      return { ...measure, start };
    });
    return { items, end };
  });
  const width = Math.ceil(Math.max(...systems.map(({ end }) => end)) + endMargin);
  const formLabelHeight = forms ? 18 : 0;
  const systemHeight = rowHeight + formLabelHeight;
  const height = systemHeight * systems.length;
  const passCount = `${repetitions} ${repetitions === 1 ? "passagem" : "passagens"}`;
  const scoreDescription = forms ? "5 formatos, alternando descida e subida" : `${passCount} de ida e volta`;
  const formLabels = forms?.map(({ format, descending }) => `Formato ${format} · ${descending ? "Descida" : "Subida"}`);

  return (
    <section className="tablature" aria-labelledby="tablature-title">
      <div className="tablature-header">
        <div className="tablature-heading">
          <h2 id="tablature-title">Tablatura</h2>
          <span>{`${measures.length} compassos · ${scoreDescription}`}</span>
        </div>
        <div className="tablature-toolbar">
          {onOpenStringsChange && (
            <Segmented label="Cordas soltas" description="Priorizar cordas soltas" value={openStrings} options={openStringOptions} onChange={onOpenStringsChange} />
          )}
          {pentatonicForms && (
            <Switch label="Todos os formatos" description="Alternar a tablatura entre o formato selecionado e os cinco formatos"
              checked={showAllForms} onChange={setShowAllForms} />
          )}
          {!forms && <Stepper label="Passagens" value={repetitions} valueLabel={`${passCount}, ${measures.length} compassos`}
            onChange={changeRepetitions} canDecrement={repetitions > 1} canIncrement={repetitions < maxRepetitions}
            decrementLabel={`Remover ${measuresPerPass} compassos`} incrementLabel={`Adicionar ${measuresPerPass} compassos`} />}
          {onReturnFingeringChange && (
            <Switch label={hasSixth ? "Volta: 3ª e 6ª na corda seguinte" : "Volta: 3ª na corda seguinte"}
              description={hasSixth ? "Posição da terça e da sexta na volta: corda seguinte" : "Posição da terça na volta: corda seguinte"}
              checked={shiftOnReturn} onChange={onReturnFingeringChange} />
          )}
          {extendedPositions && (
            <div className="control" role="group" aria-labelledby="tablature-extend-label" title="Estender os compassos até a próxima nota da fórmula na corda Sol">
              <span className="control-label" id="tablature-extend-label">Estender</span>
              <div className="chip-row">
                <ToggleChip pressed={extendFirstPass} onChange={setExtendFirstPass}>1º e 2º</ToggleChip>
                <ToggleChip pressed={extendSecondPass} onChange={setExtendSecondPass}>3º e 4º</ToggleChip>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className={forms ? "tablature-score tablature-score-scroll" : "tablature-score"} ref={scoreRef}
        tabIndex={forms ? 0 : undefined} role={forms ? "region" : undefined}
        aria-label={forms ? "Tablatura dos cinco formatos" : undefined}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="tablature-title tablature-description">
          <desc id="tablature-description">
            {`${scoreDescription}. `}
            {measures.map(({ notes }, index) => {
              const descriptions = notes.map(({ string, fret, note }) =>
                `${noteNamePt(note)}, corda ${stringNames[string]}, casa ${fret}`
              );
              const formLabel = formLabels ? `${formLabels[index]}. ` : "";
              return `${formLabel}Compasso ${index + 1}. ${descriptions.join(". ")}.`;
            }).join(" ")}
          </desc>
          {systems.map(({ items, end }, row) => (
            <g key={row} transform={`translate(0 ${row * systemHeight + formLabelHeight})`}>
              {strings.map((label, string) => (
                <g key={label}>
                  <text className="tablature-string" x="16" y={stringY(string)}>{label}</text>
                  <path d={`M ${measureStart} ${stringY(string)} H ${end}`} />
                </g>
              ))}
              <path d={`M ${end} ${rowTop} V ${rowBottom}`} />
              {row === systems.length - 1 && <path className="tablature-final" d={`M ${end - 4} ${rowTop} V ${rowBottom}`} />}
              {items.map(({ notes, start }, measureIndex) => (
                <g key={measureIndex}>
                  {formLabels && <text className="tablature-form-label" x={start} y="0">{formLabels[measureIndex]}</text>}
                  <path d={`M ${start} ${rowTop} V ${rowBottom}`} />
                  {notes.map(({ string, fret }, noteIndex) => (
                    <text className="tablature-fret" key={noteIndex}
                      x={start + (noteIndex + 0.5) * spacing}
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
