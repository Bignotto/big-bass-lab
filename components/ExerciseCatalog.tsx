"use client";

import Link from "next/link";
import { useState } from "react";
import type { ExerciseDefinition, ExerciseType } from "@/lib/exercises";
import { noteColors, noteDisplay, noteNamePt, notePreview } from "@/lib/music";

const typeLabels: Record<ExerciseType, string> = { escala: "Escala", digitacao: "Digitação", arpejo: "Arpejo" };
const filters: { value: ExerciseType | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "escala", label: "Escalas" },
  { value: "arpejo", label: "Arpejos" },
  { value: "digitacao", label: "Digitação" },
];

export function ExerciseCatalog({ exercises }: { exercises: ExerciseDefinition[] }) {
  const [filter, setFilter] = useState<ExerciseType | "todos">("todos");
  const visible = exercises
    .map((exercise, index) => ({ exercise, number: String(index + 1).padStart(2, "0") }))
    .filter(({ exercise }) => filter === "todos" || exercise.type === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filtrar exercícios por tipo">
        {filters.map(({ value, label }) => (
          <button key={value} type="button" className={filter === value ? "chip active" : "chip"} aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">{`${visible.length} ${visible.length === 1 ? "exercício" : "exercícios"}`}</p>

      <div className="exercise-grid">
        {visible.map(({ exercise, number }) => {
          const byFinger = exercise.colorMode === "dedo";
          const dots = notePreview(exercise.defaultRoot, exercise.intervals, byFinger);
          return (
            <article className="exercise-card" key={exercise.slug}>
              <div className="card-cover">
                <div className="card-topline">
                  <span className="card-number">{number}</span>
                  <span className="card-root">{byFinger ? "Casas 1 a 4" : `Tônica ${exercise.defaultRoot}`}</span>
                </div>
                <ol className="card-dots" aria-label={byFinger ? "Notas da corda Mi, casas 1 a 4" : `Notas da oitava a partir de ${noteNamePt(exercise.defaultRoot)}`}>
                  {dots.map((dot, index) => {
                    const colors = noteColors(dot.role, dot.finger);
                    const [sharp, flat] = noteDisplay(dot.note).split("/");
                    const className = ["card-dot", dot.role === "root" && !byFinger ? "card-dot-root" : "", flat ? "card-dot-stacked" : ""].filter(Boolean).join(" ");
                    return (
                      <li key={index} className={className} style={{ background: colors.fill, color: colors.on, borderColor: colors.ring }} title={noteNamePt(dot.note)}>
                        {flat ? <><span aria-hidden="true">{sharp}</span><span aria-hidden="true">{flat}</span><span className="sr-only">{noteNamePt(dot.note)}</span></> : sharp}
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="card-body">
                <div className="card-badges">
                  <span className="type-badge">{typeLabels[exercise.type]}</span>
                  <span className="level-badge">{exercise.level === "iniciante" ? "Iniciante" : "Intermediário"}</span>
                </div>
                <h3>{exercise.shortTitle}</h3>
                <p>{exercise.summary}</p>
                <Link className="card-link" href={`/exercicios/${exercise.slug}`} aria-label={`Praticar ${exercise.shortTitle}`}>
                  Praticar <ArrowIcon />
                </Link>
              </div>
            </article>
          );
        })}
        {filter === "todos" && (
          <aside className="legend-card" aria-labelledby="color-legend-title">
            <h3 id="color-legend-title">Legenda das cores</h3>
            <ul>
              <li><i className="legend-root" />Tônica (com anel)</li>
              <li><i className="legend-third" />Terça</li>
              <li><i className="legend-fifth" />Quinta</li>
              <li><i className="legend-other" />Outros graus</li>
            </ul>
            <p>Toda nota também mostra seu nome, grau ou dedo.</p>
          </aside>
        )}
      </div>
    </>
  );
}

export function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 9h12M10 4l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
