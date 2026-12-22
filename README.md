# BigBassLab

Aplicação web para estudar escalas, arpejos e exercícios de digitação no contrabaixo elétrico de quatro cordas.

O MVP oferece um braço interativo em SVG, transposição para 12 tons nos exercícios tonais, rótulos em português e sequência guiada sincronizada ao metrônomo.

## Exercícios

- Escala maior
- Escala menor natural
- Pentatônica menor
- Digitação cromática 1–2–3–4
- Arpejo maior

## Tela de prática

- Na escala maior, na menor natural e no arpejo, o braço mostra uma oitava em destaque. Na pentatônica menor, o braço vai da casa 0 à 15 e o seletor destaca um dos cinco formatos. Quando o formato ultrapassa a casa 15, ele aparece uma oitava mais perto da pestana. As demais posições da tonalidade aparecem em círculos menores e escuros. Na digitação cromática, as casas 1 a 4 são destacadas por dedo.
- Nos exercícios com recorte automático, aparecem até duas casas antes e duas depois do padrão. O desenho usa a altura disponível mantendo as proporções, com a legenda na mesma moldura e os controles abaixo.
- Nos exercícios tonais, os botões têm a mesma largura e ficam em uma única linha. Nos exercícios de oitava, a opção **Corda seguinte** muda a posição da terça e, quando presente, da sexta. A tonalidade e a escolha de digitação ou formato ficam na URL.
- Os círculos podem mostrar notas, graus ou dedos conforme o exercício. Notas enarmônicas aparecem em duas linhas nos círculos. O player percorre apenas as posições destacadas.

## Tablatura

Os cinco exercícios mostram a tablatura abaixo da área de prática. As linhas vão da corda Sol à Mi, de cima para baixo. Os números indicam as casas e a casa 0 indica uma corda solta.

| Exercícios | Ida e volta |
| --- | --- |
| Escalas maior e menor natural | Uma oitava em dois compassos. A digitação da terça e da sexta pode ser escolhida separadamente na volta. |
| Arpejo maior | Uma oitava em dois compassos. A digitação da terça pode ser escolhida separadamente na volta. |
| Pentatônica menor | Dois compassos com as notas destacadas do formato selecionado no braço. |
| Digitação cromática | Quatro compassos com as casas 1 a 4 nas quatro cordas. A volta percorre a sequência em ordem inversa. |

- A nota mais aguda é tocada uma vez por passagem. **+** e **−** acrescentam ou removem passagens completas. A largura disponível limita a quantidade.
- Nos exercícios tonais, é possível priorizar cordas soltas na ida ou na volta quando a corda produz a mesma nota na mesma oitava.
- Nas escalas de uma oitava e no arpejo, os controles **1º e 2º** e **3º e 4º** estendem cada par selecionado até a próxima nota na corda Sol, seguindo a escala ou o arpejo.
- A tônica, o formato da pentatônica, a digitação da ida e as opções compartilháveis da tablatura são lidos da URL. Use `returnFingering=same-string` ou `next-string` para a volta e `openStrings=ascending` ou `descending` para priorizar cordas soltas. A quantidade de compassos e a extensão são locais.

## Metrônomo

Abra `/metronomo` pelo catálogo ou use o painel recolhível em qualquer exercício. Ajuste de 30 a 240 BPM, de 1 a 12 tempos por compasso e escolha entre clique, madeira, bip e sino. O primeiro tempo pode ser acentuado; os indicadores numerados acompanham as batidas mesmo com o som silenciado.

As preferências ficam salvas neste navegador. Nos exercícios, o metrônomo substitui o player antigo e fica abaixo do braço: cada batida destaca a próxima posição, repetindo o desenho até parar. O destaque usa o mesmo relógio do som e acompanha mudanças de BPM; tempos por compasso alteram os acentos sem reiniciar a ordem das notas. Parar, trocar tônica/digitação/formato, sair da página ou ocultá-la encerra a reprodução. Iniciar novamente começa na primeira nota. A página dedicada continua disponível para prática livre. O gráfico foi removido a pedido do usuário, mantendo os tempos numerados como indicação visual.

## Tecnologias

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS 4

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Validação

```bash
npx tsc --noEmit
npm run build
npm run test:metronome
```

Os testes do metrônomo usam o runner nativo do Node.js com suporte a TypeScript (validados com Node.js 24). Cobrem cálculo temporal, mudança de compasso, preferências inválidas, silêncio e cancelamento de vozes. A audição dos timbres e o sincronismo em dispositivos reais exigem validação no navegador.

## Produto

O PRD consolidado do MVP está em [`.vscode/PRD_BassLab_v1.0.docx`](.vscode/PRD_BassLab_v1.0.docx). As revisões aprovadas para a tela de prática estão em [AGENTS.md](AGENTS.md).

## Licença

Distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
