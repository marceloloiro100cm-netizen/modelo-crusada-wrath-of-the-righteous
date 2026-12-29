# Progresso do programador: V1, "A Marcha de Ferro"

A campanha de 1522 está guardada na tag `modelo-1522`. Roteiro e regras: `docs/roteiro/roteiro.md` (parte 11) e `docs/roteiro/textos.js`.

## Feito
- `tools/gerar-marcha.js` converte `docs/roteiro/textos.js` em `js/dados-marcha.js`. Mudou um texto? É só rodar de novo.
- `js/dados.js` só tem números, ícones e arte; os textos entram por mesclagem.
- Motor completo em `js/campanha.js` (calendário, seis portas, cartas, ponte, comboios, cerco, captura, contagem, falas, montagem, livro) e três traços em `js/batalha.js`.
- Telas: `js/ui-livro.js` (cenas, páginas de 1522, cerco, montagem, livro inteiro, balões), cartas com eco, resultado com a contagem, título com a Rainha, mapa de 1455 que ganha a cor de 1522 a cada lugar livre.
- Arte derivada: `tools/arte/mapa-1455.py` e `tools/arte/rostos.py` (depois, `node tools/gerar-assets.js`).
- Testes: `motor`, `regras`, `salvar`, `historia` (todo texto, marca, variante e porta), `campanha`, `navegador`.

## Em andamento
- Equilíbrio com os robôs e campanhas inteiras por clique, no computador e no telefone.

## Falta
- Parte 11 do roteiro com as três regras aprovadas, revisão final das telas.

## Como rodar os testes
- `node testes/tudo.js` (ou `rapido`, sem a interface).
