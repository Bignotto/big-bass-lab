import Link from "next/link";
import { EXERCISES } from "@/lib/exercises";

const typeLabels = { escala: "Escala", digitacao: "Digitação", arpejo: "Arpejo" };

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="BigBassLab — início">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BigBassLab</span>
        </a>
        <span className="version">MVP 0.1</span>
      </header>

      <section id="top" className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Prática visual para contrabaixo</p>
        <h1 id="page-title">Enxergue a música no braço.</h1>
        <p className="hero-copy">
          Escolha um exercício, encontre as notas e transforme teoria em memória muscular.
        </p>
      </section>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h2 id="catalog-title">Comece um exercício</h2>
          </div>
          <p>{EXERCISES.length} exercícios</p>
        </div>

        <div className="filters" aria-label="Filtros de exercício">
          <button className="chip active" type="button">Todos</button>
          <button className="chip" type="button">Escalas</button>
          <button className="chip" type="button">Digitação</button>
          <button className="chip" type="button">Arpejos</button>
        </div>

        <div className="exercise-grid">
          {EXERCISES.map((exercise, index) => (
            <article className="exercise-card exercise-card-ready" key={exercise.slug}>
              <div className="card-topline">
                <span className="card-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="type-badge">{typeLabels[exercise.type]}</span>
              </div>
              <h3>{exercise.shortTitle}</h3>
              <p>{exercise.summary}</p>
              <div className="card-footer">
                <span className="level-badge">{exercise.level === "iniciante" ? "Iniciante" : "Intermediário"}</span>
                  <Link className="card-link" href={`/exercicios/${exercise.slug}`} aria-label={`Explorar ${exercise.shortTitle}`}>
                    Explorar <span aria-hidden="true">→</span>
                  </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer>BigBassLab · Feito para quem aprende tocando.</footer>
    </main>
  );
}
