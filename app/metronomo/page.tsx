import type { Metadata } from "next";
import Link from "next/link";
import { BrandLink } from "@/components/Brand";
import { Metronome } from "@/components/Metronome";

export const metadata: Metadata = {
  title: "Metrônomo | BigBassLab",
  description: "Pratique no seu tempo com metrônomo visual, quatro sons e compassos ajustáveis. Feito para estudar contrabaixo no celular.",
};

export default function MetronomePage() {
  return (
    <main className="metronome-page">
      <header className="site-header exercise-site-header"><BrandLink /><Link className="breadcrumb" href="/">Exercícios</Link></header>
      <div className="metronome-page-content">
        <div className="metronome-page-intro"><p className="eyebrow">Seu parceiro de prática</p><h1>Metrônomo</h1><p>Um pulso constante para estudar com calma.</p></div>
        <Metronome />
        <p className="metronome-page-note">Seus ajustes ficam salvos neste navegador, também nos exercícios.</p>
      </div>
    </main>
  );
}
