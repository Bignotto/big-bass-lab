# BigBassLab

Aplicação web para estudar escalas, arpejos e exercícios de digitação no contrabaixo elétrico de quatro cordas.

O MVP oferece um braço interativo em SVG, transposição para 12 tons nos exercícios tonais, rótulos em português e reprodução guiada sem áudio.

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
```

## Produto

O PRD consolidado do MVP está em [`.vscode/PRD_BassLab_v1.0.docx`](.vscode/PRD_BassLab_v1.0.docx). As revisões aprovadas para a tela de prática estão em [AGENTS.md](AGENTS.md).

## Licença

Distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
