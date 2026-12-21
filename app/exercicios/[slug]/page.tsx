import Link from "next/link";
import { Suspense } from "react";
import { ExerciseView } from "@/components/ExerciseView";
import { getExercise } from "@/lib/exercises";

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exercise = getExercise(slug);
  if (!exercise) return <main className="message-page"><p className="eyebrow">Exercício não encontrado</p><h1>Esse desenho ainda não existe.</h1><p className="hero-copy">Volte ao catálogo para escolher um dos exercícios disponíveis.</p><Link className="button button-primary" href="/">Voltar ao catálogo</Link></main>;
  return <Suspense fallback={<main className="message-page"><p className="hero-copy">Carregando exercício…</p></main>}><ExerciseView exercise={exercise} /></Suspense>;
}
