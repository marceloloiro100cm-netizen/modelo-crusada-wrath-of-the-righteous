# Especificação técnica: Guerras Cormyrianas

Base de design: `docs/analise-modo-cruzada.md`, parte B. Em conflito, este arquivo prevalece.

## Restrições
- HTML/CSS/JS puro, sem build, sem dependências, sem minificar. Scripts clássicos (não módulos): abre com duplo clique em `index.html` (file://) e também hospedado numa página com CSP estrita e iframe em sandbox.
- Portanto: nenhum `fetch` obrigatório, nada de hosts externos, nada de alert/confirm/prompt/window.open/download. Dados de `units.json` e `fx.json` viram JS (`js/assets-data.js`, gerado por script em `tools/`). Ícones: sprite SVG embutido no DOM a partir de JS, só com os ícones usados. Fontes por @font-face relativo.
- localStorage sempre em try/catch; o jogo funciona sem ele. Áudio só depois de um clique, falha silenciosa.
- Áudio, imagens e fontes por caminho relativo em `assets/`.

## Campo de batalha
- Grade 9x7 quadrada com diagonais, como no original, a pedido do autor. Distância é o maior dos dois lados; oito vizinhos; a diagonal custa 1.
- Quem anda no chão não passa na diagonal entre duas casas ocupadas. Quem voa passa, e golpe pela quina vale.
- Áreas: poder numa casa, 3 por 3; cauda e garras, os oito vizinhos do alvo; fogo dos magos, os quatro lados do alvo; fossos, três casas em fila.
- Desenho em perspectiva leve: a fila de trás tem 88% da largura da fila da frente. Tudo passa por `px()` em `js/ui-batalha.js`, que devolve posição, escala e tamanho da casa. Em tela em pé o tabuleiro gira um quarto de volta: os nossos ficam embaixo, e a casa passa de 42 para mais de 50 pixels num telefone de 390.
- Alcance: mancha clara com contorno dourado só por fora. Inimigo ao alcance: cantoneiras vermelhas. Casa de onde sai o golpe: moldura dupla e uma seta para o alvo.

## Arquivos
```
index.html               esqueleto e ordem dos scripts do núcleo; nenhuma campanha fixa
css/                     kit, estilo, livro, batalha, fontes
js/registro.js           CAMPANHAS: manifestos, camadas e junção dos dados
js/comum.js              tropas de Cormyr, bestiário, poderes, obras, dificuldades, regras (números e arte)
js/comum-textos.js       frases comuns
js/mundo.js              contorno das regiões do reino, gerado por tools/gerar-mapa.js
js/mecanicas.js          mecânicas opcionais e traços por código
js/batalha.js            motorDeBatalha(D): motor PURO de batalha e IA, sem DOM, com semente
js/campanha.js           motorDeCampanha(D, B): motor PURO da campanha, estado em JSON
js/jogo.js               JOGOS.abrir(id) devolve { D, B, C }; no Node, traz tudo sozinho
js/carregador.js         traz os manifestos e, na escolha, os arquivos de uma campanha
js/assets-data.js        catálogo da arte comum, gerado por tools/gerar-assets.js
js/audio.js, ui-*.js     som e telas
js/principal.js          começo, navegação, salvar e carregar, avisos para a conta (JOGO.ouvir)
campanhas/indice.js      as campanhas instaladas
campanhas/<id>/          manifesto.js, mapa.js, textos.js, dados.js, arte.js
tools/                   geradores e validar-campanha.js
testes/                  `node testes/*.js`, sem dependências
```
No navegador, `DADOS`, `BATALHA` e `CAMPANHA` são sempre os mesmos objetos: o conteúdo troca com a campanha (`JOGOS.usar`), e quem guarda uma parte numa variável refaz a conta em `JOGOS.aoTrocar`. Como criar uma campanha: `docs/COMO-CRIAR-CAMPANHA.md`.

- Um único motor: batalha manual, automática e previsão usam as mesmas funções. A previsão usa a mesma fórmula do dano real.
- Toda aleatoriedade passa pelo RNG com semente guardada no estado.
- O motor devolve uma lista de eventos (mover, atacar, dano, retaliar, morrer, moral, poder...) e a UI só anima esses eventos.
- `window.JOGO` expõe estado e ações para testes automatizados (`JOGO.estado`, `JOGO.batalha`, `JOGO.acoes`).
- `window.claude?.hot`: snapshot do estado e retomada, se existir.

## Definição de pronto
Os critérios B16 da análise, mais: zero erros de console; textos 100% pt-BR acentuado; funciona a 1280×720, 1440×900, 720 de largura e celular (paisagem e retrato, com rolagem/zoom do mapa se preciso); alvos de toque ≥ 40 px; `prefers-reduced-motion`; atalhos de teclado principais.
