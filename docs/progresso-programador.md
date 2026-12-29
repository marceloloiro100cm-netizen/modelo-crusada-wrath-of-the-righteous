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

- Arte nova ligada: `pinturaSe` nas cenas e na montagem, rosto da cabo Holt no resultado (some depois da captura), rostos sem uso retirados.
- Chegada do dragão pode ser cortada por "Começar", Enter, Auto ou toque; clique em comando desligado mostra o motivo.
- Pedidos à Rainha com a pintura do conselho e a resposta dela.
- Equilíbrio na grade de quadrados, robô médio, 72 campanhas por dificuldade: Recruta 100% (0 derrota, 27 meses); Veterano 94% (2,3 derrotas, 56 meses); Implacável 74% (4,1 derrotas, 84 meses). Com sementes novas: Veterano 98%, Implacável 75%. Tabela dos três robôs em 11.10 do roteiro. A incursão é medida pelo maior exército, encolhe para quem vem apanhando (`folgaPasso`, `folgaMin`), e a primeira é menor no Recruta e no Implacável (`incursaoRampa`).
- Telefone: seta avisa quando o painel continua, escolha do general, resultado, cerco e tela final cabem em pé e deitado.

- Campanhas inteiras por clique na versão final, as três vencidas e sem erro de console: Amaury no Veterano, 1280×720, 98 meses; Rashid no Veterano, 390×844, 61 meses; Marco no Recruta, 844×390, 39 meses.
- `node testes/tudo.js`: 7 de 7.

## Falta
- Retrato próprio da gárgula (o jogo usa o sprite).
- Os arquivos `assets/terrain/hex-*.webp` não são mais usados; podem sair junto com as linhas deles em `assets/CREDITS.md`.

## Como rodar os testes
- `node testes/tudo.js` (ou `rapido`, sem a interface).
