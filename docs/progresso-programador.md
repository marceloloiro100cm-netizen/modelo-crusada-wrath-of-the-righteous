# Progresso do programador: V1, "A Marcha de Ferro"

A campanha de 1522 está guardada na tag `modelo-1522`. Roteiro e regras: `docs/roteiro/roteiro.md` (parte 11) e `docs/roteiro/textos.js`.

## Feito
- `tools/gerar-marcha.js` converte `docs/roteiro/textos.js` em `js/dados-marcha.js`. Mudou um texto? É só rodar de novo.
- `js/dados.js` só tem números, ícones e arte; os textos entram por mesclagem.
- Motor completo em `js/campanha.js` (calendário, seis portas, cartas, ponte, comboios, cerco, captura, contagem, falas, montagem, livro) e três traços em `js/batalha.js`.
- Telas: `js/ui-livro.js` (cenas, páginas de 1522, cerco, montagem, livro inteiro, balões), cartas com eco, resultado com a contagem, título com a Rainha, mapa de 1455 que ganha a cor de 1522 a cada lugar livre.
- Arte derivada: `tools/arte/mapa-1455.py` e `tools/arte/rostos.py` (depois, `node tools/gerar-assets.js`).
- Testes: `motor`, `regras`, `salvar`, `historia` (todo texto, marca, variante e porta), `campanha`, `navegador`.

- **Campo de batalha em quadrados** (pedido do autor): 9 por 7 com oito vizinhos, sem passar pela quina entre duas casas ocupadas, áreas novas, perspectiva leve em `js/ui-batalha.js` e tabuleiro que gira em tela em pé. Regras em `docs/especificacao-tecnica.md`.
- As três regras aprovadas depois do roteiro (mês comum entre a festa e a captura; nada entre Neidlig e a montagem; a água de Mahin abre a véspera) estão no motor, nos testes e na parte 11.
- Créditos da arte derivada em `assets/CREDITS.md`; README da campanha nova.

## Em andamento
- Equilíbrio com os robôs na grade nova; revisão da cópia congelada (rótulos de efeito, prólogo, objetivo, mapa).

## Falta
- Campanhas inteiras por clique, uma por general, no computador e no telefone, e conferência das telas.

## Como rodar os testes
- `node testes/tudo.js` (ou `rapido`, sem a interface).
