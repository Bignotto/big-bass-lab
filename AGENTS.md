# BigBassLab — Guia para agentes

## Visão do produto

BigBassLab é uma aplicação web estática para estudo visual do contrabaixo elétrico de quatro cordas. O MVP permite escolher um exercício, visualizar as posições no braço, transpor a tônica, alternar região e rótulos e acompanhar uma sequência guiada sem áudio.

O documento de produto canônico é `.vscode/PRD_BassLab_v1.0.docx`. Consulte-o antes de alterar escopo, comportamento musical, conteúdo seed ou decisões visuais. Se código e PRD divergirem, preserve o comportamento aprovado no PRD ou registre explicitamente a divergência.

## Stack e comandos

- Next.js 15 com App Router
- React 19
- TypeScript em modo `strict`
- Tailwind CSS v4, complementado por CSS em `app/globals.css`
- Sem backend, autenticação, banco de dados, áudio ou estado global

Comandos principais:

```sh
npm install
npm run dev
npx tsc --noEmit
npm run build
```

O script `lint` presente no `package.json` usa o comando legado `next lint`; não o trate como validação confiável no Next.js 15 sem antes atualizar sua configuração. Não afirme que existem testes automatizados enquanto uma suíte não for adicionada.

## Estrutura atual

- `app/page.tsx`: catálogo de exercícios.
- `app/exercicios/[slug]/page.tsx`: rota dinâmica dos exercícios.
- `components/ExerciseView.tsx`: controles, player e composição da tela de prática.
- `components/Fretboard.tsx`: SVG apresentacional do braço.
- `lib/exercises.ts`: fonte de verdade do conteúdo seed.
- `lib/music.ts`: tipos e funções musicais puras.
- `app/globals.css`: tokens e estilos globais.

Use o alias `@/*` para imports internos.

## Regras de arquitetura

1. Mantenha toda lógica musical fora dos componentes React. Cálculo de notas, fórmulas, posições, graus, digitação e transposição pertence a `lib/`.
2. `Fretboard` deve continuar apresentacional: recebe posições prontas e apenas renderiza o SVG.
3. A URL é a fonte da verdade para estado compartilhável, especialmente `root` e `range`. Recarregar uma URL deve restaurar o desenho.
4. Use apenas estado local (`useState`, `useMemo`, `useEffect`) quando ele não precisar ser compartilhado, como modo Nota/Grau e andamento do player.
5. Dados de exercícios ficam em `lib/exercises.ts`; não crie exceções manuais dentro da interface.
6. Prefira funções puras, tipos explícitos e componentes pequenos. Não adicione dependências sem necessidade clara.
7. Preserve renderização estática e evite qualquer `fetch` em runtime para os exercícios do MVP.

## Convenções musicais

- Afinação, do grave ao agudo: E, A, D, G.
- Ordem visual: G, D, A, E, de cima para baixo.
- Pestana à esquerda; cordas horizontais; trastes em colunas verticais.
- O traste zero fica no gutter à esquerda da pestana.
- Use sustenidos internamente como representação cromática canônica.
- No modo Nota, mostre enarmonia nos acidentes, por exemplo `C#/Db`.
- Tooltips devem usar nomes em português, por exemplo “Dó sustenido / Ré bemol”.
- No modo Graus, os círculos exibem apenas números. Alterações como `b3`, `b6` e `b7` podem permanecer no modelo, mas o prefixo `b` não aparece no círculo.
- Escalas e arpejos usam cor por função; exercícios de digitação usam cor por dedo.
- A sequência guiada avança uma posição por segundo e não produz áudio.

## Design e acessibilidade

- Use exclusivamente os tokens definidos em `:root` em `app/globals.css`.
- Ouro (`#EE9B00`) é reservado à tônica e à barra de progresso. Não use ouro em botões, links ou badges.
- Teal é a cor de ação da interface e representa a quinta quando usado nas notas.
- Cor nunca pode ser o único sinal: toda nota precisa de rótulo; a tônica também possui anel.
- Preserve as fontes Inter para interface e Space Grotesk para títulos e números.
- Preserve foco visível, rótulos ARIA e navegação por teclado.
- Toda nota no SVG deve expor nome, grau ou dedo, corda e traste em sua descrição acessível.
- O layout é mobile-first. Em desktop, braço e controles formam uma grade 2:1 e os controles ficam sticky.
- A região 0–12 deve continuar utilizável por rolagem horizontal em telas estreitas.

## Conteúdo seed aprovado

1. Escala maior — `[0, 2, 4, 5, 7, 9, 11]`, tônica C.
2. Escala menor natural — `[0, 2, 3, 5, 7, 8, 10]`, tônica A.
3. Pentatônica menor — `[0, 3, 5, 7, 10]`, tônica A.
4. Digitação 1–2–3–4 cromática — um dedo por traste, todas as cordas.
5. Arpejo maior — `[0, 4, 7]`, tônica C.

Não substitua ou acrescente exercícios ao seed sem solicitação explícita ou revisão do PRD.

## Fluxo de implementação

Antes de editar:

1. Leia o PRD e os arquivos diretamente envolvidos.
2. Confirme se a mudança pertence à lógica musical, dados, apresentação ou estilo.
3. Preserve as decisões aprovadas e evite refatorações não relacionadas.

Depois de editar:

1. Execute `npx tsc --noEmit`.
2. Execute `npm run build` para mudanças estruturais, de rota ou renderização, quando o servidor de desenvolvimento não estiver usando `.next`.
3. Valide no navegador o fluxo afetado, inclusive URL, controles, tooltips e console.
4. Para mudanças musicais, confira ao menos uma tônica padrão e uma transposição.
5. Para mudanças visuais, confira 375 px e desktop amplo quando possível.

Não edite arquivos gerados em `.next/`, `node_modules/` ou `tsconfig.tsbuildinfo`. Se tipos antigos em `.next/types` referenciarem uma rota removida, trate-os como cache gerado e regenere-os com o build.

## Critérios de conclusão

Uma mudança está pronta quando:

- preserva o contrato do PRD;
- passa no TypeScript sem erros;
- não introduz erros de hidratação ou console;
- funciona com teclado e rótulos acessíveis;
- mantém a URL compartilhável quando aplicável;
- foi validada no navegador no fluxo realmente alterado.

