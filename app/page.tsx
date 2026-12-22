import Link from "next/link";
import { BrandLink } from "@/components/Brand";
import { ArrowIcon, ExerciseCatalog } from "@/components/ExerciseCatalog";
import { EXERCISES } from "@/lib/exercises";

const steps = [
  { title: "Escolha um exercício", text: "Escalas, pentatônica, arpejo ou digitação. Cada um cabe em poucos minutos." },
  { title: "Troque a tônica", text: "O desenho se move pelo braço. O link guarda sua escolha para você voltar ou compartilhar." },
  { title: "Siga a sequência", text: "Uma nota acende a cada batida do metrônomo. Escolha o BPM, toque junto e depois leia a tablatura." },
];

export default function Home() {
  const first = EXERCISES[0];

  return (
    <main className="home">
      <header className="site-header">
        <BrandLink />
        <nav className="site-nav" aria-label="Principal">
          <a href="#catalogo">Exercícios</a>
          <Link href="/metronomo">Metrônomo</Link>
          <a href="#como-funciona">Como funciona</a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-text">
          <p className="eyebrow">Baixo de 4 cordas · sem cadastro</p>
          <h1 id="page-title">Aprenda o braço do baixo, <em>uma nota</em> de cada vez.</h1>
          <p className="hero-copy">
            Escolha um exercício, troque a tônica e siga a sequência colorida. Tudo no navegador: abra o link e comece a tocar.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href={`/exercicios/${first.slug}`}>
              Começar pela {first.shortTitle.toLowerCase()} <ArrowIcon />
            </Link>
            <a className="button button-secondary" href="#catalogo">Ver os {EXERCISES.length} exercícios</a>
          </div>
        </div>

        <div className="hero-art">
          <figure className="hero-board">
            <figcaption><strong>Arpejo maior · C</strong><span>C – E – G – C</span></figcaption>
            <svg viewBox="0 0 460 200" role="img" aria-label="Arpejo de Dó maior: Dó na corda Lá casa 3, Mi na corda Ré casa 2, Sol na corda Ré casa 5 e Dó na corda Sol casa 5">
              <rect x="40" y="10" width="420" height="180" rx="10" fill="var(--fb-board-band)" />
              <rect x="40" y="10" width="6" height="180" fill="var(--fb-nut)" />
              <g stroke="var(--fb-grid)" strokeWidth="2">
                {[124, 208, 292, 376].map((x) => <line key={x} x1={x} y1="10" x2={x} y2="190" />)}
              </g>
              <g stroke="var(--fb-string)" strokeWidth="3">
                {[34, 78, 122, 166].map((y) => <line key={y} x1="40" y1={y} x2="460" y2={y} />)}
              </g>
              <g className="hero-string-names">
                {["G", "D", "A", "E"].map((name, index) => <text key={name} x="18" y={39 + index * 44}>{name}</text>)}
              </g>
              <g className="hero-notes">
                <circle cx="250" cy="122" r="20" fill="var(--note-root-fill)" stroke="var(--note-root-ring)" strokeWidth="4" />
                <text x="250" y="128" fill="var(--note-root-on)">C</text>
                <circle cx="166" cy="78" r="18" fill="var(--note-third-fill)" stroke="var(--note-third-ring)" strokeWidth="3" />
                <text x="166" y="84" fill="var(--note-third-on)">E</text>
                <circle cx="418" cy="78" r="18" fill="var(--note-fifth-fill)" />
                <text x="418" y="84" fill="var(--note-fifth-on)">G</text>
                <circle cx="418" cy="34" r="20" fill="var(--note-root-fill)" stroke="var(--note-root-ring)" strokeWidth="4" />
                <text x="418" y="40" fill="var(--note-root-on)">C</text>
              </g>
            </svg>
            <div className="hero-progress" aria-hidden="true">
              <span className="hero-play"><svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1l12 7-12 7z" fill="currentColor" /></svg></span>
              <span className="hero-track"><span /></span>
              <span>2 / 4</span>
            </div>
          </figure>
          <span className="sticker sticker-mint">Sem cadastro</span>
          <span className="sticker sticker-sand">100% visual</span>
        </div>
      </section>

      <section id="como-funciona" className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="section-label">Como funciona</h2>
        <ol>
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="step-number" aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="catalogo" className="catalog" aria-labelledby="catalog-title">
        <div className="section-heading">
          <h2 id="catalog-title">Exercícios</h2>
          <p>Cinco desenhos para começar. Siga a ordem ou vá direto ao que quiser.</p>
        </div>
        <ExerciseCatalog exercises={EXERCISES} />
      </section>

      <footer className="site-footer">
        <strong>BigBassLab</strong>
        <span>Afinação E · A · D · G</span>
        <Link href="/metronomo">Pratique com o metrônomo</Link>
      </footer>
    </main>
  );
}
