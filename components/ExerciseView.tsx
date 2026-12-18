"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fretboard } from "@/components/Fretboard";
import { Tablature } from "@/components/Tablature";
import type { TablatureOpenStrings } from "@/lib/music";
import { LabelMode, NOTES, NoteName, PENTATONIC_FORMATS, PentatonicFormat, buildOctaveTablature, buildPatternDiagram, buildPatternTablature, buildPentatonicDiagram, buildScaleOctaveDiagram, normalizeRoot, noteDisplay } from "@/lib/music";
import { ExerciseDefinition } from "@/lib/exercises";

const typeLabels = { escala: "Escala", digitacao: "Digitação", arpejo: "Arpejo" };

export function ExerciseView({ exercise }: { exercise: ExerciseDefinition }) {
  const practiceRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const root = normalizeRoot(searchParams.get("root") ?? undefined, exercise.defaultRoot);
  const isChromatic = exercise.type === "digitacao";
  const isPentatonic = exercise.pentatonicFormats === true;
  const isOctaveExercise = !isChromatic && !isPentatonic;
  const selectedFormat = PENTATONIC_FORMATS.find((format) => String(format) === searchParams.get("shape")) ?? 1;
  const hasSixth = exercise.degrees.some((degree) => degree === "6" || degree === "b6");
  const shiftThirdAndSixth = searchParams.get("fingering") === "next-string";
  const returnFingering = searchParams.get("returnFingering");
  const shiftOnReturn = returnFingering === null ? shiftThirdAndSixth : returnFingering === "next-string";
  const openStringsParam = searchParams.get("openStrings");
  const openStrings = openStringsParam === "ascending" || openStringsParam === "descending" ? openStringsParam : "default";
  const [labelMode, setLabelMode] = useState<LabelMode>("note");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const { positions, contextPositions, minFret, maxFret } = useMemo(() => {
    if (isChromatic) {
      return { ...buildPatternDiagram(exercise.intervals), contextPositions: [] };
    }
    if (isPentatonic) {
      return buildPentatonicDiagram(root, exercise.intervals, exercise.degrees, selectedFormat);
    }
    return buildScaleOctaveDiagram(root, exercise.intervals, exercise.degrees, shiftThirdAndSixth);
  }, [exercise, isChromatic, isPentatonic, root, selectedFormat, shiftThirdAndSixth]);

  useLayoutEffect(() => {
    const practice = practiceRef.current;
    const visual = visualRef.current;
    const fretboard = visual?.querySelector(".fretboard");
    const viewport = fretboard?.parentElement;
    if (!practice || !visual || !fretboard || !viewport) return;

    const fitFretboard = () => {
      const practiceBottom = practice.getBoundingClientRect().bottom + window.scrollY;
      const visualHeight = visual.getBoundingClientRect().height;
      const viewportHeight = viewport.getBoundingClientRect().height;
      const svgHeight = fretboard.getBoundingClientRect().height;
      const stacked = getComputedStyle(visual).gridTemplateColumns.split(" ").length === 1;
      const drawingAreaHeight = stacked ? visualHeight : viewportHeight + visual.offsetHeight - visual.clientHeight;
      const remaining = Math.floor(window.innerHeight - practiceBottom + visualHeight - drawingAreaHeight + svgHeight);
      visual.style.setProperty("--fretboard-max-height", `${Math.max(90, remaining)}px`);
    };

    fitFretboard();
    const observer = new ResizeObserver(fitFretboard);
    observer.observe(practice);
    observer.observe(visual);
    observer.observe(viewport);
    window.addEventListener("resize", fitFretboard);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fitFretboard);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isPentatonic) return;
    const viewport = visualRef.current?.querySelector(".fretboard-scroll");
    if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
    const labels = viewport.querySelectorAll(".note-label-primary");
    const coordinates = Array.from(labels, (label) => label.getBoundingClientRect());
    const left = Math.min(...coordinates.map((rect) => rect.left));
    const right = Math.max(...coordinates.map((rect) => rect.right));
    const viewportLeft = viewport.getBoundingClientRect().left;
    viewport.scrollLeft += (left + right - viewport.clientWidth) / 2 - viewportLeft;
  }, [isPentatonic, positions]);

  function updateUrl(nextRoot: NoteName = root, nextShift = shiftThirdAndSixth, nextFormat: PentatonicFormat = selectedFormat) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("root", nextRoot);
    params.delete("range");
    if (nextShift && !isPentatonic) params.set("fingering", "next-string");
    else params.delete("fingering");
    if (isPentatonic) params.set("shape", String(nextFormat));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setPlaying(false);
    setActiveIndex(null);
  }

  function updateReturnFingering(shift: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("returnFingering", shift ? "next-string" : "same-string");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function updateOpenStrings(mode: TablatureOpenStrings) {
    const params = new URLSearchParams(searchParams.toString());
    if (mode === "default") params.delete("openStrings");
    else params.set("openStrings", mode);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        if (current === null) return 0;
        if (current >= positions.length - 1) {
          window.clearInterval(timer);
          setPlaying(false);
          return null;
        }
        return current + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, positions.length]);

  function reset() { setPlaying(false); setActiveIndex(null); }

  const rootButtons = NOTES.map((note) => (
    <button key={note} type="button" className={root === note ? "control-option active" : "control-option"} aria-pressed={root === note} onClick={() => updateUrl(note)}>
      {noteDisplay(note)}
    </button>
  ));

  return (
    <main className="exercise-page">
      <header className="site-header exercise-site-header">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">B</span><span>BigBassLab</span></Link>
        <Link className="breadcrumb" href="/">← Voltar ao catálogo</Link>
      </header>
      <div className="exercise-shell">
        <section className="exercise-intro" aria-labelledby="exercise-title">
          <h1 id="exercise-title">{exercise.title}</h1>
          <details className="exercise-details">
            <summary>Sobre o exercício</summary>
            <div className="exercise-badges"><span className="type-badge">{typeLabels[exercise.type]}</span><span className="level-badge">{exercise.level === "iniciante" ? "Iniciante" : "Intermediário"}</span></div>
            <p>{exercise.description}</p>
            <div className="goal"><span>Objetivo</span><strong>{exercise.goal}</strong></div>
          </details>
        </section>

        <div className="practice-layout" ref={practiceRef}>
          <section className="board-panel" aria-label="Área de prática">
            <div className="board-heading"><h2>{isChromatic ? "Padrão cromático" : `${root} · ${exercise.shortTitle}`}</h2><span>{positions.length} posições</span></div>
            {!isChromatic && <div className="root-row" role="group" aria-label="Tônica">{rootButtons}</div>}
            <div className="board-visual" ref={visualRef}>
              <Fretboard positions={positions} contextPositions={contextPositions} minFret={minFret} maxFret={maxFret} wideOverview={isPentatonic} labelMode={labelMode} activeIndex={activeIndex} exerciseTitle={exercise.title} />
              <section className="legend" aria-labelledby="legend-title">
                <h2 id="legend-title">Legenda</h2>
                {exercise.colorMode === "dedo" ? (
                  <ul><li><i className="legend-finger-1" />Indicador <span>1</span></li><li><i className="legend-finger-2" />Médio <span>2</span></li><li><i className="legend-finger-3" />Anelar <span>3</span></li><li><i className="legend-finger-4" />Mínimo <span>4</span></li></ul>
                ) : (
                  <ul><li><i className="legend-root" />Tônica <span>1</span></li><li><i className="legend-third" />Terça <span>3</span></li><li><i className="legend-fifth" />Quinta <span>5</span></li><li><i className="legend-other" />Outras notas</li></ul>
                )}
              </section>
            </div>
            <div className="sequence-panel" aria-live="polite">
              <div className="sequence-actions">
                <button className="play-button" type="button" onClick={() => setPlaying((value) => !value)}>{playing ? "Pausar" : "Reproduzir"}</button>
                <button className="secondary-button" type="button" onClick={reset}>Reiniciar</button>
              </div>
              <div className="sequence-status"><strong>{activeIndex === null ? "Pronto" : `Nota ${activeIndex + 1} de ${positions.length}`}</strong><span>1 nota/s · sem áudio</span></div>
              <div className="progress-track" aria-hidden="true"><span style={{ width: activeIndex === null ? "0%" : `${((activeIndex + 1) / positions.length) * 100}%` }} /></div>
            </div>
          </section>

          <aside className="controls-panel" aria-label="Controles do exercício">
            {isPentatonic && (
              <fieldset>
                <legend>Formato da pentatônica</legend>
                <div className="segmented pentatonic-formats">
                  {PENTATONIC_FORMATS.map((format) => (
                    <button key={format} type="button" className={selectedFormat === format ? "active" : ""} aria-label={`Formato ${format}`} aria-pressed={selectedFormat === format} onClick={() => updateUrl(root, false, format)}>{format}</button>
                  ))}
                </div>
              </fieldset>
            )}
            {!isChromatic && !isPentatonic && (
              <fieldset>
                <legend>{hasSixth ? "Posição da terça e da sexta" : "Posição da terça"}</legend>
                <div className="segmented">
                  <button type="button" className={shiftThirdAndSixth ? "" : "active"} aria-pressed={!shiftThirdAndSixth} onClick={() => updateUrl(root, false)}>Mesma corda</button>
                  <button type="button" className={shiftThirdAndSixth ? "active" : ""} aria-pressed={shiftThirdAndSixth} onClick={() => updateUrl(root, true)}>Corda seguinte</button>
                </div>
              </fieldset>
            )}
            <fieldset><legend>Dentro dos círculos</legend><div className="segmented"><button type="button" className={labelMode === "note" ? "active" : ""} aria-pressed={labelMode === "note"} onClick={() => setLabelMode("note")}>Notas</button><button type="button" className={labelMode === "degree" ? "active" : ""} aria-pressed={labelMode === "degree"} onClick={() => setLabelMode("degree")}>{isChromatic ? "Dedos" : "Graus"}</button></div></fieldset>
          </aside>
        </div>
        <Tablature
          positions={isOctaveExercise
            ? buildOctaveTablature(positions, shiftOnReturn, openStrings)
            : buildPatternTablature(positions, isChromatic ? "default" : openStrings)}
          extendedPositions={isOctaveExercise ? buildOctaveTablature(positions, shiftOnReturn, openStrings, true) : undefined}
          shiftOnReturn={shiftOnReturn}
          hasSixth={hasSixth}
          onReturnFingeringChange={isOctaveExercise ? updateReturnFingering : undefined}
          openStrings={openStrings}
          onOpenStringsChange={isChromatic ? undefined : updateOpenStrings}
        />
      </div>
    </main>
  );
}
