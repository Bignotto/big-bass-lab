# Plano de implementação — metrônomo

**Revisão aprovada — sincronização:** o metrônomo substitui o player antigo dos exercícios, na moldura abaixo do braço. Cada evento de batida avança uma posição destacada, na ordem do desenho, repetindo desde a primeira até parar. Contagem de tempos define acentos; não reinicia a sequência de notas. Trocar tônica, digitação ou formato para e limpa o destaque. Os controles e o braço compartilham uma única instância local de `useMetronome`; não há timer musical independente. O transporte compacto participa da medição de altura da prática. Esta revisão substitui as referências à sequência fixa de um segundo e ao metrônomo independente no histórico abaixo.

**Revisão final aprovada:** após testar a barra, o usuário solicitou remover o gráfico. O componente visual, a opção “Animar barra” e o código específico de movimento foram retirados. Permanecem os indicadores numerados das batidas, áudio, BPM e demais controles. Esta decisão substitui todas as referências ao pêndulo/barra no histórico do plano abaixo.

Status: plano aprovado pelo usuário e implementado. Verificações técnicas concluídas; validação visual e auditiva no navegador pendente por indisponibilidade da ferramenta nesta sessão. Consulte `validacao-metronomo.md`.

## Objetivo e escopo

Disponibilizar um metrônomo em todos os cinco exercícios e na página dedicada `/metronomo`, com prioridade para uso no celular. Esta proposta amplia explicitamente o PRD v1.0, que exclui áudio e metrônomo do MVP. Na implementação, registrar a revisão de escopo nas instruções do projeto.

Interpretação proposta de “notas por compasso”: quantidade de batidas/tempos por compasso, com uma batida por tempo. Subdivisões, como duas colcheias por tempo, podem ser definidas numa evolução; não são equivalentes à quantidade de tempos.

## Experiência no celular

- Página dedicada: BPM em destaque, pêndulo grande, marcadores numerados dos tempos, botão principal iniciar/parar e ajustes abaixo. Acesso pelo catálogo e pelo painel dos exercícios.
- Exercícios: painel compacto recolhível entre a moldura de prática e a tablatura. O cabeçalho mantém BPM, iniciar/parar e tempo atual acessíveis; expandir revela pêndulo e configurações. Recolher mantém a reprodução.
- A altura desse painel fica fora do cálculo do braço. No celular deitado, preservar braço e transporte existentes e disponibilizar os ajustes por rolagem.
- Manter fundo creme, cartões brancos, fontes e tokens atuais. Ações em teal profundo, seleção em ink e batida ativa com o token de destaque existente; ouro continua reservado às funções já aprovadas.
- Controles compatíveis com toque, teclado e foco visível; reutilizar Stepper, Segmented e Switch quando adequados. Evitar rolagem horizontal a 375 px.

## Controles e comportamento propostos

| Controle | Proposta inicial |
| --- | --- |
| Andamento | 30–240 BPM; padrão 80; botões −/+ e entrada numérica com teclado numérico no celular |
| Tempos por compasso | 1–12; padrão 4; marcadores quebram em linhas nos compassos longos |
| Som | Quatro timbres selecionáveis: clique seco, bloco de madeira, bip eletrônico e sino |
| Acento | Primeiro tempo acentuado, ativado por padrão; chave para desligar |
| Volume | Ajuste próprio e opção de silenciar mantendo a indicação visual |
| Reprodução | Iniciar sempre no tempo 1; parar cancela os sons pendentes e retorna ao início |

Os quatro sons são propostas de timbres sintetizados, sujeitos à avaliação auditiva na implementação. O acento varia intensidade/altura dentro do timbre escolhido.

O BPM aparece numericamente e também pela velocidade do movimento. Conforme revisão solicitada após o primeiro teste, o indicador é uma barra horizontal com um marcador interno que alterna os extremos a cada batida: esquerda no tempo 1, direita no 2 e assim por diante. Cada travessia dura um intervalo entre batidas, com desaceleração nas extremidades. O marcador numerado identifica a batida atual; o primeiro tempo tem uma distinção de forma/rótulo além da cor. Compassos ímpares não reiniciam artificialmente a direção do movimento.

Os quatro timbres foram revisados após avaliação do usuário: clique com impacto curto, madeira com ressonâncias fixas amortecidas e sem queda de afinação, bip com ataque e término suaves e sino com parciais e decaimentos independentes. O PCM é gerado localmente e reutilizado em memória; não há download de amostras. Acentos têm variação moderada de altura e intensidade.

Alterações de BPM entram na próxima batida ainda não agendada; quantidade de tempos muda no próximo compasso. Som e volume passam a valer nas próximas batidas possíveis. Evitar cliques extras ou reprodução duplicada durante ajustes.

Respeitar preferência por movimento reduzido na primeira abertura: substituir o balanço por marcadores discretos. A opção “Animar barra” permite ativar ou desativar explicitamente o movimento e salva essa escolha. A animação acompanha o relógio do áudio a cada frame; ao parar, o marcador volta ao centro. Leitores de tela recebem estado e valores dos controles, sem anunciar cada batida continuamente.

## Relação com o exercício e persistência

O metrônomo acompanha a prática livre. A sequência guiada permanece com seu contrato atual de uma nota por segundo; sincronizá-la ao BPM exige uma decisão adicional sobre duração das notas e fica fora desta proposta inicial. A interface deve distinguir claramente os dois transportes.

Salvar BPM, tempos, timbre, acento e volume localmente para reutilização entre páginas, com valores padrão caso o armazenamento esteja indisponível. Não salvar estado “tocando”. Manter intactos os parâmetros de URL dos exercícios.

Ao trocar de página, parar o áudio; a nova página recupera apenas as preferências. Ao ocultar a página ou bloquear a tela, pausar e exigir novo toque para retomar. Esta primeira versão é voltada à prática com a página visível, sem promessa de execução em segundo plano.

## Arquitetura prevista

- `lib/metronome.ts`: tipos, limites, validação e cálculo puro de duração e avanço dos tempos.
- `lib/metronome-audio.ts`: criação dos quatro timbres, volume e agendamento pelo relógio de áudio, com antecipação curta. Timers apenas alimentam a agenda; não determinam diretamente cada batida.
- `hooks/useMetronome.ts`: ciclo de vida local, preferências, reprodução e limpeza. Criar/retomar áudio somente após interação explícita.
- `components/Metronome.tsx`: painel compartilhado nos modos compacto e completo.
- `components/MetronomePendulum.tsx`: SVG apresentacional; animação acompanha a mesma referência temporal do áudio, considerando a latência de saída quando disponível.
- `app/metronomo/page.tsx`: rota estática que incorpora o componente cliente.
- `components/ExerciseView.tsx`, `app/page.tsx` e `app/globals.css`: integração, acesso e estilos responsivos.

Usar Web Audio API e SVG, sem backend, microfone ou dependência adicional prevista. Encerrar agenda, animações e recursos de áudio ao desmontar. Tratar falhas de áudio com mensagem e possibilidade de continuar no modo visual.

## Etapas de implementação

1. Registrar a ampliação aprovada e construir o motor temporal e os timbres.
2. Construir e validar a página dedicada no celular, incluindo movimento reduzido.
3. Integrar o painel nos cinco exercícios e a navegação no catálogo.
4. Validar áudio, sincronismo, navegação, acessibilidade e regressões de layout.

## Critérios de aceite

- Os quatro timbres são audivelmente distintos; o primeiro tempo e o volume respondem aos controles.
- Validar 30, 80 e 240 BPM e compassos de 1, 3, 4 e 12 tempos; conferir intervalos agendados, transições de compasso e alterações durante reprodução.
- Verificar sincronismo audível/visual em execução prolongada, sem deriva cumulativa; avaliar também a latência de saída em dispositivos reais quando disponíveis.
- Iniciar/parar repetidamente, navegar, recolher o painel e ocultar a aba não deixam sons órfãos ou reprodução duplicada.
- Conferir 375 px, desktop amplo e celular deitado; preservar teclado de tônica, braço, sequência e tablatura.
- Validar teclado, rótulos acessíveis, foco, movimento reduzido e ausência de erros de console/hidratação.
- Conferir Safari/iOS e Chrome/Android quando houver acesso; registrar limitações de validação por emulação.
- Executar `npx tsc --noEmit` e `npm run build` sem servidor disputando `.next`. Acrescentar verificações automatizadas relevantes do cálculo temporal e cancelamento, sem afirmar que já existe suíte de testes.

## Fontes consultadas

- `.vscode/PRD_BassLab_v1.0.docx` e instruções AGENTS.md fornecidas na conversa.
- Estrutura de `components/ExerciseView.tsx`, `components/controls.tsx`, rotas, `app/globals.css` e `package.json`.
- Rótulos da base context-mode: `PRD aprovado`, `Estrutura e integração prática`, `Tokens mobile e dependências`.
