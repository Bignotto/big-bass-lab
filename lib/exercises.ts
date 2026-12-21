import { NoteName } from "@/lib/music";

export type ExerciseType = "escala" | "digitacao" | "arpejo";
export type ColorMode = "funcao" | "dedo";

export interface ExerciseDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  type: ExerciseType;
  level: "iniciante" | "intermediario";
  defaultRoot: NoteName;
  pentatonicFormats?: true;
  colorMode: ColorMode;
  intervals: number[];
  degrees: string[];
  summary: string;
  description: string;
  goal: string;
}

export const EXERCISES: ExerciseDefinition[] = [
  { slug: "escala-maior", title: "Escala maior — 1 oitava", shortTitle: "Escala maior", type: "escala", level: "iniciante", defaultRoot: "C", colorMode: "funcao", intervals: [0,2,4,5,7,9,11], degrees: ["1","2","3","4","5","6","7"], summary: "Entenda o desenho da escala maior pelo braço.", description: "Pratique uma oitava completa da escala maior, da tônica grave à tônica aguda.", goal: "Reconhecer o padrão e localizar a tônica." },
  { slug: "escala-menor-natural", title: "Escala menor natural — 1 oitava", shortTitle: "Escala menor natural", type: "escala", level: "iniciante", defaultRoot: "A", colorMode: "funcao", intervals: [0,2,3,5,7,8,10], degrees: ["1","2","b3","4","5","b6","b7"], summary: "Pratique o padrão da escala menor natural.", description: "Compare a sonoridade menor com a escala maior e reconheça seus graus característicos.", goal: "Contrastar a escala menor natural com a maior." },
  { slug: "pentatonica-menor", title: "Pentatônica menor", shortTitle: "Pentatônica menor", type: "escala", level: "iniciante", defaultRoot: "A", pentatonicFormats: true, colorMode: "funcao", intervals: [0,3,5,7,10], degrees: ["1","b3","4","5","b7"], summary: "Domine a forma mais usada no contrabaixo.", description: "Explore as cinco posições da pentatônica menor no braço e pratique o formato selecionado.", goal: "Memorizar a forma mais usada no contrabaixo." },
  {
    slug: "pentatonica-maior",
    title: "Pentatônica maior",
    shortTitle: "Pentatônica maior",
    type: "escala",
    level: "iniciante",
    defaultRoot: "C",
    pentatonicFormats: true,
    colorMode: "funcao",
    intervals: [0, 2, 4, 7, 9],
    degrees: ["1", "2", "3", "5", "6"],
    summary: "Pratique os cinco formatos da pentatônica maior.",
    description: "Explore a tônica, a segunda, a terça maior, a quinta e a sexta no braço do contrabaixo.",
    goal: "Localizar a tônica em cada formato e praticar o desenho em ida e volta.",
  },
  { slug: "digitacao-1-2-3-4", title: "Digitação 1–2–3–4 cromática", shortTitle: "Digitação 1–2–3–4", type: "digitacao", level: "iniciante", defaultRoot: "C", colorMode: "dedo", intervals: [0,1,2,3], degrees: ["1","2","3","4"], summary: "Desenvolva coordenação e independência dos dedos.", description: "Use um dedo por traste em todas as cordas para desenvolver precisão e independência da mão esquerda.", goal: "Tocar todas as cordas com um dedo por traste, ida e volta." },
  { slug: "arpejo-maior", title: "Arpejo maior (1–3–5–8)", shortTitle: "Arpejo maior", type: "arpejo", level: "iniciante", defaultRoot: "C", colorMode: "funcao", intervals: [0,4,7], degrees: ["1","3","5"], summary: "Visualize tônica, terça maior e quinta justa.", description: "Isole as notas da tríade maior e reconheça sua estrutura em todas as cordas.", goal: "Ter o primeiro contato visual com a tríade maior." },
];

export function getExercise(slug: string) {
  return EXERCISES.find((exercise) => exercise.slug === slug);
}
