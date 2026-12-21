import Link from "next/link";

export default function NotFound() {
  return (
    <main className="message-page">
      <p className="eyebrow">404</p>
      <h1>Página não encontrada.</h1>
      <p className="hero-copy">O caminho que você procurou ainda não existe no BigBassLab.</p>
      <Link className="button button-primary" href="/">Voltar ao catálogo</Link>
    </main>
  );
}
