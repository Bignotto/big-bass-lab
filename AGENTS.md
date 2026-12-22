# BigBassLab — Guia para agentes

## Visão do produto

BigBassLab é uma aplicação web estática para estudo visual do contrabaixo elétrico de quatro cordas. O MVP permite escolher um exercício, visualizar as posições em um recorte automático do braço, transpor a tônica, trocar a digitação ou os rótulos e acompanhar uma sequência guiada pelo metrônomo.

O documento de produto canônico é `.vscode/PRD_BassLab_v1.0.docx`. Consulte-o antes de alterar escopo, comportamento musical, conteúdo seed ou decisões visuais. Se código e PRD divergirem, preserve o comportamento aprovado no PRD ou registre explicitamente a divergência.

## Stack e comandos

- Next.js 15 com App Router
- React 19
- TypeScript em modo `strict`
- Tailwind CSS v4, complementado por CSS em `app/globals.css`
- Sem backend, autenticação, banco de dados ou estado global. Áudio restrito ao metrônomo, conforme revisão aprovada em `docs/plano-metronomo.md`.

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
- `components/Tablature.tsx`: renderização da tablatura e controles de compassos.
- `lib/exercises.ts`: fonte de verdade do conteúdo seed.
- `lib/music.ts`: tipos e funções musicais puras.
- `app/globals.css`: tokens e estilos globais.

Use o alias `@/*` para imports internos.

## Regras de arquitetura

1. Mantenha toda lógica musical fora dos componentes React. Cálculo de notas, fórmulas, posições, graus, digitação e transposição pertence a `lib/`.
2. `Fretboard` deve continuar apresentacional: recebe posições prontas e apenas renderiza o SVG.
3. A URL é a fonte da verdade para a tônica (`root`), a digitação de oitava (`fingering=next-string`) e o formato da pentatônica (`shape=1` a `shape=5`). Recarregar uma URL deve restaurar o desenho. A região é automática nos exercícios de oitava e na digitação cromática, e vai de 0 a 15 na pentatônica. URLs antigas com `range` usam a região atual do exercício.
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
- Mostre os dois nomes enarmônicos no seletor de tônica (`C#` sobre `Db` na tecla preta) e em duas linhas no círculo em modo Nota.
- Tooltips devem usar nomes em português, por exemplo “Dó sustenido / Ré bemol”.
- No modo Graus, os círculos exibem apenas números. Alterações como `b3`, `b6` e `b7` podem permanecer no modelo, mas o prefixo `b` não aparece no círculo.
- Escala maior, escala menor natural e arpejo destacam uma oitava em ordem ascendente e usam cor por função. A oitava acrescenta a repetição da tônica à fórmula do seed.
- Comece na corda Mi. Se o desenho alcançar a casa 10, comece na corda Lá. A opção **Corda seguinte** destaca a terça e, quando a fórmula a inclui, a sexta na corda seguinte. Se isso resultar em um traste negativo, use a outra corda para a tônica.
- A digitação cromática usa cor por dedo e destaca as casas 1 a 4 em todas as cordas. Ofereça rótulos por nota ou dedo.
- A pentatônica menor mostra todas as posições da escala entre as casas 0 e 15. O seletor de formatos (parâmetro `shape`, de 1 a 5) destaca duas notas por corda em um dos desenhos móveis. A posição 1 começa na tônica da corda Mi; as seguintes começam nos graus sucessivos da fórmula nessa corda. Quando o formato ultrapassar a casa 15, desloque todas as posições do destaque uma oitava em direção à pestana. Em telas estreitas, permita rolar o braço na horizontal para chegar às demais casas.
- A sequência guiada percorre apenas as posições destacadas, uma nota por batida do metrônomo, repetindo desde a primeira ao concluir o desenho. O mesmo evento de batida controla som, nota e contador; não use um segundo timer. Parar, mudar tônica/digitação/formato, navegar ou ocultar a página encerra a reprodução. Iniciar novamente começa na primeira nota.
- A tablatura usa as posições em destaque para a ida e volta, com a nota mais aguda uma vez por passagem. A pentatônica segue o formato selecionado. A digitação cromática mantém as casas 1 a 4 e usa quatro compassos por passagem. As escalas de uma oitava e o arpejo permitem digitação independente na volta e extensão dos dois primeiros pares de compassos até a próxima nota da fórmula na corda Sol.
- Quando o usuário prioriza cordas soltas na tablatura tonal, só substitua uma posição se a corda solta tiver a mesma altura. Use `returnFingering` e `openStrings` para as opções compartilháveis da tablatura. Limite o número de repetições à largura disponível.

## Design e acessibilidade

- Use exclusivamente os tokens definidos em `:root` em `app/globals.css`.
- A interface usa fundo claro (`--bg`, creme) com cartões brancos, cantos arredondados e tom lúdico; o braço, as capas dos cartões do catálogo e a legenda do braço permanecem escuros (tokens `--fb-*`).
- Ouro (`#EE9B00`) é reservado à tônica e à barra de progresso. Não use ouro em botões, links, badges ou no destaque da nota em reprodução (use `--fb-active`).
- A cor de ação da interface é o teal profundo (`--accent`, `#005F73`), que garante contraste com texto branco. O teal `#0A9396` representa a quinta nas notas e aparece só como destaque.
- Seleções (tônica escolhida, filtro ativo) usam `--selected` (ink) com texto creme.
- Cor nunca pode ser o único sinal: toda nota precisa de rótulo; a tônica também possui anel.
- Preserve as fontes Inter para interface e Space Grotesk para títulos e números.
- Preserve foco visível, rótulos ARIA e navegação por teclado.
- Toda nota no SVG deve expor nome, grau ou dedo, corda e traste em sua descrição acessível.
- Centre os círculos nas casas e coloque os nomes das cordas à esquerda. Use as cordas Sol e Mi como limites superior e inferior. Mostre a pestana quando a casa 1 estiver visível e deixe a extremidade direita aberta.
- Nos recortes automáticos, mostre até duas casas de contexto em cada extremidade do padrão. Nos exercícios tonais, inclua as outras posições da escala ou do arpejo na região visível. Use círculos menores, preenchimento escuro opaco, contorno discreto e texto claro para essas posições. Nas posições principais, use rótulos maiores em negrito.
- A tônica é escolhida no teclado `RootKeyboard`, logo abaixo do título do desenho: notas naturais nas teclas brancas e alteradas nas pretas, com os dois nomes enarmônicos (`C#` sobre `Db`). Ele cabe sem rolagem em 375 px.
- As opções do desenho ficam à direita do teclado em telas largas e abaixo dele em telas estreitas. Use os controles de `components/controls.tsx`: `Segmented` (pílula ou bolinhas, como o formato da pentatônica), `Switch` para escolhas liga/desliga (terça e sexta na corda seguinte), `ToggleChip` e `Stepper`. Controles medem `--control-h` (32 px, 40 px em telas de toque).
- Exceção para celular deitado (`orientation: landscape` e altura até 500 px): o braço ocupa quase toda a altura da tela, com o transporte visível logo abaixo, e a página rola até ele ao girar. A pentatônica fica maior e com rolagem horizontal, centralizada no formato em destaque. Nesse caso, os controles acima do braço podem ficar fora da vista.
- Mantenha a legenda dentro da moldura do braço e o metrônomo compacto colado embaixo dela, na mesma moldura escura. Ele substitui o player antigo: iniciar/parar e ajustes, nota atual e progresso. O SVG deve aproveitar a maior altura disponível sem distorção, com todos os controles da prática visíveis na abertura da página. Descrição e objetivo ficam no painel **Sobre o exercício**, aberto pelo botão ao lado do título.
- O recorte automático, a sequência em destaque e o layout compacto são revisões aprovadas do PRD v1.0 para os cinco exercícios. Eles substituem o seletor 0–5/0–12, a reprodução de todas as posições da região e a grade com controles laterais fixos.
- A tablatura nos cinco exercícios é uma revisão aprovada do escopo do PRD v1.0. Ela fica abaixo da área de prática, com os controles numa barra acima da partitura. Até a pessoa mudar o contador, as passagens se repetem até preencher a largura; a partitura se estica para ocupar o espaço, e em telas estreitas ida e volta ficam em linhas separadas. A altura da tablatura fica fora do cálculo da altura do braço.

## Revisão aprovada: metrônomo

O metrônomo está disponível em `/metronomo` e em todos os exercícios, com quatro timbres sintetizados, 30–240 BPM, 1–12 tempos por compasso, acento opcional e indicadores numerados das batidas. Nos exercícios, ele é o único transporte e sincroniza uma nota por batida, em repetição. A tela e os controles compartilham uma instância local do hook. Preferências ficam no armazenamento local; reprodução para ao navegar ou ocultar a página. Motor temporal e áudio ficam em `lib/`. O transporte compacto participa do cálculo de altura do braço; a tablatura continua fora dele. Esta revisão amplia o escopo sem áudio do PRD v1.0; consulte `docs/plano-metronomo.md`.

Revisão visual final do metrônomo: o usuário solicitou remover o gráfico e sua opção de animação. Mantenha apenas os indicadores numerados das batidas; não reintroduza pêndulo ou barra animada. Os timbres usam PCM sintetizado localmente e reutilizado em memória; madeira tem ataque curto e ressonâncias fixas, sem varredura de afinação.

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

