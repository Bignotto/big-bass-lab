# Instruções para Claude

Leia e siga integralmente `AGENTS.md` antes de modificar este projeto. Ele é o guia canônico de produto, arquitetura, música, design, acessibilidade e validação.

Regras críticas:

- Consulte `.vscode/PRD_BassLab_v1.0.docx` antes de alterar escopo ou decisões aprovadas.
- Mantenha lógica musical em `lib/` e o SVG de `Fretboard` estritamente apresentacional.
- Preserve a URL como fonte da verdade para tônica e região.
- Não adicione backend, autenticação, banco de dados, áudio ou estado global ao MVP.
- Use somente os tokens visuais de `app/globals.css`; ouro é exclusivo da tônica e do progresso.
- Cor nunca é o único sinal. Preserve rótulos, tooltips em português, ARIA e foco visível.
- No modo Graus, exiba apenas o número dentro dos círculos, sem prefixo `b`.
- Antes de concluir, execute `npx tsc --noEmit` e valide o fluxo alterado no navegador.

Se este arquivo e `AGENTS.md` divergirem, `AGENTS.md` prevalece.
