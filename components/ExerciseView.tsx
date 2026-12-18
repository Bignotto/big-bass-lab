"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fretboard } from "@/components/Fretboard";
import { FretRange, LabelMode, NOTES, NoteName, buildFormulaPositions, buildPatternPositions, normalizeRoot } from "@/lib/music";
import { ExerciseDefinition } from "@/lib/exercises";

const typeLabels = { escala: "Escala", digitacao: "Digitação", arpejo: "Arpejo" };

export function ExerciseView({ exercise }: { exercise: ExerciseDefinition }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const root = normalizeRoot(searchParams.get("root") ?? undefined, exercise.defaultRoot);
  const range: FretRange = searchParams.get("range") === "0-12" ? 12 : searchParams.get("range") === "0-5" ? 5 : exercise.defaultRange;
  const [labelMode, setLabelMode] = useState<LabelMode>("note");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const positions = useMemo(() => exercise.type === "digitacao" ? buildPatternPositions(range) : buildFormulaPositions(root, range, exercise.intervals, exercise.degrees), [exercise, root, range]);

  function updateUrl(nextRoot: NoteName = root, nextRange: FretRange = range) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("root", nextRoot);
    params.set("range", `0-${nextRange}`);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setPlaying(false);
    setActiveIndex(null);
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

  return (
    <main className="exercise-page">
      <header className="site-header exercise-site-header">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">B</span><span>BigBassLab</span></Link>
        <span className="version">MVP 0.1</span>
      </header>
      <div className="exercise-shell">
        <Link className="breadcrumb" href="/">← Voltar ao catálogo</Link>
        <section className="exercise-intro" aria-labelledby="exercise-title">
          <div className="exercise-badges"><span className="type-badge">{typeLabels[exercise.type]}</span><span className="level-badge">{exercise.level === "iniciante" ? "Iniciante" : "Intermediário"}</span></div>
          <h1 id="exercise-title">{exercise.title}</h1>
          <p>{exercise.description}</p>
          <div className="goal"><span>Objetivo</span><strong>{exercise.goal}</strong></div>
        </section>

        <div className="practice-layout">
          <section className="board-panel" aria-label="Área de prática">
            <div className="board-heading"><div><p className="eyebrow">Desenho no braço</p><h2>{exercise.type === "digitacao" ? "Padrão cromático" : `${root} · ${exercise.shortTitle}`}</h2></div><span>{positions.length} posições</span></div>
            <Fretboard positions={positions} maxFret={range} labelMode={labelMode} activeIndex={activeIndex} exerciseTitle={exercise.title} />
            <div className="sequence-panel" aria-live="polite">
              <div className="sequence-actions">
                <button className="play-button" type="button" onClick={() => setPlaying((value) => !value)}>{playing ? "Pausar" : "Reproduzir"}</button>
                <button className="secondary-button" type="button" onClick={reset}>Reiniciar</button>
              </div>
              <div className="sequence-status"><strong>{activeIndex === null ? "Pronto para começar" : `Nota ${activeIndex + 1} de ${positions.length}`}</strong><span>1 nota por segundo · sem áudio</span></div>
              <div className="progress-track" aria-hidden="true"><span style={{ width: activeIndex === null ? "0%" : `${((activeIndex + 1) / positions.length) * 100}%` }} /></div>
            </div>
          </section>

          <aside className="controls-panel" aria-label="Controles do exercício">
            {exercise.type !== "digitacao" && <fieldset><legend>Tônica</legend><div className="root-grid">{NOTES.map((note) => <button key={note} type="button" className={root === note ? "control-option active" : "control-option"} aria-pressed={root === note} onClick={() => updateUrl(note)}>{note}</button>)}</div></fieldset>}
            <fieldset><legend>Região do braço</legend><div className="segmented"><button type="button" className={range === 5 ? "active" : ""} aria-pressed={range === 5} onClick={() => updateUrl(root, 5)}>0–5</button><button type="button" className={range === 12 ? "active" : ""} aria-pressed={range === 12} onClick={() => updateUrl(root, 12)}>0–12</button></div></fieldset>
            <fieldset><legend>Dentro dos círculos</legend><div className="segmented"><button type="button" className={labelMode === "note" ? "active" : ""} aria-pressed={labelMode === "note"} onClick={() => setLabelMode("note")}>Notas</button><button type="button" className={labelMode === "degree" ? "active" : ""} aria-pressed={labelMode === "degree"} onClick={() => setLabelMode("degree")}>Graus</button></div><p className="control-hint">Passe o cursor ou use Tab sobre uma nota para ver o nome completo.</p></fieldset>
            {exercise.colorMode === "dedo" ? (
              <section className="legend" aria-labelledby="legend-title"><p className="eyebrow">Cor = dedo</p><h2 id="legend-title">Legenda</h2><ul><li><i className="legend-finger-1" />Indicador <span>1</span></li><li><i className="legend-finger-2" />Médio <span>2</span></li><li><i className="legend-finger-3" />Anelar <span>3</span></li><li><i className="legend-finger-4" />Mínimo <span>4</span></li></ul></section>
            ) : (
              <section className="legend" aria-labelledby="legend-title"><p className="eyebrow">Cor = função</p><h2 id="legend-title">Legenda</h2><ul><li><i className="legend-root" />Tônica <span>1</span></li><li><i className="legend-third" />Terça <span>3</span></li><li><i className="legend-fifth" />Quinta <span>5</span></li><li><i className="legend-other" />Outras notas</li></ul></section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
