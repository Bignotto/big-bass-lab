"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BrandLink } from "@/components/Brand";
import { Fretboard } from "@/components/Fretboard";
import { Segmented, Switch } from "@/components/controls";
import { RootKeyboard } from "@/components/RootKeyboard";
import { Tablature } from "@/components/Tablature";
import type { TablatureOpenStrings } from "@/lib/music";
import { LabelMode, NoteName, PENTATONIC_FORMATS, PentatonicFormat, buildOctaveTablature, buildPatternDiagram, buildPatternTablature, buildPentatonicDiagram, buildPentatonicFormsTablature, buildScaleOctaveDiagram, normalizeRoot, noteNamePt } from "@/lib/music";
import { ExerciseDefinition } from "@/lib/exercises";
import { MetronomeControls } from "@/components/Metronome";
import { useMetronome } from "@/hooks/useMetronome";
import { exerciseIndexForBeat } from "@/lib/metronome";

const typeLabels = { escala: "Escala", digitacao: "Digitação", arpejo: "Arpejo" };

export function ExerciseView({ exercise }: { exercise: ExerciseDefinition }) {
  const practiceRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const instrumentRef = useRef<HTMLDivElement>(null);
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
  const { positions, contextPositions, minFret, maxFret } = useMemo(() => {
    if (isChromatic) {
      return { ...buildPatternDiagram(exercise.intervals), contextPositions: [] };
    }
    if (isPentatonic) {
      return buildPentatonicDiagram(root, exercise.intervals, exercise.degrees, selectedFormat);
    }
    return buildScaleOctaveDiagram(root, exercise.intervals, exercise.degrees, shiftThirdAndSixth);
  }, [exercise, isChromatic, isPentatonic, root, selectedFormat, shiftThirdAndSixth]);
  const sequenceKey = `${exercise.slug}:${root}:${selectedFormat}:${shiftThirdAndSixth}`;
  const metronome = useMetronome(sequenceKey);
  const activeIndex = exerciseIndexForBeat(metronome.currentBeat, positions.length);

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

  /** Na visão ampla da pentatônica, rola o braço até o formato em destaque. */
  const centerHighlightedShape = useCallback(() => {
    if (!isPentatonic) return;
    const viewport = visualRef.current?.querySelector(".fretboard-scroll");
    if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
    const labels = viewport.querySelectorAll(".note-label-primary");
    const coordinates = Array.from(labels, (label) => label.getBoundingClientRect());
    const left = Math.min(...coordinates.map((rect) => rect.left));
    const right = Math.max(...coordinates.map((rect) => rect.right));
    const viewportLeft = viewport.getBoundingClientRect().left;
    viewport.scrollLeft += (left + right - viewport.clientWidth) / 2 - viewportLeft;
  }, [isPentatonic]);

  useLayoutEffect(() => {
    centerHighlightedShape();
  }, [centerHighlightedShape, positions]);

  // Celular deitado: o braço ganha quase a tela toda (ver globals.css). Ao girar, leva o braço para a vista.
  useEffect(() => {
    const landscape = window.matchMedia("(orientation: landscape) and (max-height: 500px)");
    const onChange = () => {
      if (!landscape.matches) return;
      requestAnimationFrame(() => {
        instrumentRef.current?.scrollIntoView({ block: "center" });
        centerHighlightedShape();
      });
    };
    landscape.addEventListener("change", onChange);
    return () => landscape.removeEventListener("change", onChange);
  }, [centerHighlightedShape]);

  function updateUrl(nextRoot: NoteName = root, nextShift = shiftThirdAndSixth, nextFormat: PentatonicFormat = selectedFormat) {
    metronome.stop();
    const url = new URL(window.location.href);
    const params = url.searchParams;
    params.set("root", nextRoot);
    params.delete("range");
    if (nextShift && !isPentatonic) params.set("fingering", "next-string");
    else params.delete("fingering");
    if (isPentatonic) params.set("shape", String(nextFormat));
    // O Next sincroniza useSearchParams com o histórico sem navegar de novo.
    window.history.replaceState(null, "", url);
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

  const activePosition = activeIndex === null ? undefined : positions.find((position) => position.order === activeIndex);
  const stringNamesPt = ["Mi", "Lá", "Ré", "Sol"];

  return (
    <main className="exercise-page">
      <header className="site-header exercise-site-header">
        <BrandLink />
        <Link className="breadcrumb" href="/" aria-label="Voltar para todos os exercícios">
          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M15 9H3M8 4L3 9l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Exercícios
        </Link>
      </header>
      <div className="exercise-shell">
        <section className="exercise-intro" aria-labelledby="exercise-title">
          <div className="exercise-title-row">
            <h1 id="exercise-title">{exercise.title}</h1>
            <div className="exercise-badges"><span className="type-badge">{typeLabels[exercise.type]}</span><span className="level-badge">{exercise.level === "iniciante" ? "Iniciante" : "Intermediário"}</span></div>
          </div>
          <details className="exercise-details">
            <summary>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 7v4M8 4.6v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              Sobre o exercício
            </summary>
            <div className="exercise-details-panel">
              <p>{exercise.description}</p>
              <div className="goal"><span>Objetivo</span><strong>{exercise.goal}</strong></div>
            </div>
          </details>
        </section>

        <div className="practice-layout" ref={practiceRef}>
          <section className="board-panel" aria-label="Área de prática">
            <div className="board-head">
              <div className="board-head-main">
                <div className="board-heading"><h2>{isChromatic ? "Padrão cromático" : `${root} · ${exercise.shortTitle}`}</h2><span>{positions.length} posições</span></div>
                {!isChromatic && <RootKeyboard root={root} onSelect={(note) => updateUrl(note)} />}
              </div>
              <div className="board-options">
                {isPentatonic && (
                  <Segmented label="Formato" description="Formato da pentatônica" variant="dots" value={selectedFormat}
                    options={PENTATONIC_FORMATS.map((format) => ({ value: format, label: String(format), ariaLabel: `Formato ${format}` }))}
                    onChange={(format) => updateUrl(root, false, format)} />
                )}
                <Segmented label="Mostrar" description="O que aparece dentro dos círculos" value={labelMode}
                  options={[{ value: "note", label: "Notas" }, { value: "degree", label: isChromatic ? "Dedos" : "Graus" }]}
                  onChange={setLabelMode} />
                {isOctaveExercise && (
                  <Switch label={hasSixth ? "3ª e 6ª na corda seguinte" : "3ª na corda seguinte"} description={hasSixth ? "Posição da terça e da sexta: corda seguinte" : "Posição da terça: corda seguinte"}
                    checked={shiftThirdAndSixth} onChange={(checked) => updateUrl(root, checked)} />
                )}
              </div>
            </div>
            <div className="instrument" ref={instrumentRef}>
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
            <MetronomeControls controller={metronome} compact sequence={{
              index: activeIndex,
              total: positions.length,
              description: activePosition
                ? `${noteNamePt(activePosition.note)} · corda ${stringNamesPt[activePosition.string]}, casa ${activePosition.fret}`
                : "Uma nota por batida · sequência em repetição",
            }} />
            </div>
          </section>
        </div>
        <Tablature
          pentatonicForms={isPentatonic ? buildPentatonicFormsTablature(root, exercise.intervals, exercise.degrees) : undefined}
          positions={isOctaveExercise
            ? buildOctaveTablature(positions, shiftOnReturn, openStrings)
            : buildPatternTablature(positions)}
          extendedPositions={isOctaveExercise ? buildOctaveTablature(positions, shiftOnReturn, openStrings, true) : undefined}
          shiftOnReturn={shiftOnReturn}
          hasSixth={hasSixth}
          onReturnFingeringChange={isOctaveExercise ? updateReturnFingering : undefined}
          openStrings={openStrings}
          onOpenStringsChange={isOctaveExercise ? updateOpenStrings : undefined}
        />
      </div>
    </main>
  );
}
