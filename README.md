# Guerras Cormyrianas

Primeira campanha: **Stonelands, A Marcha de Ferro** (1455 a 1460 CV).

Jogo de estratégia para navegador, em português. A Rainha Olivier Phelles entrega sessenta e três soldados e um mapa: comande a coluna que transformou as Stonelands em Cormyr. Cada turno é um mês. Marche pelo mapa, erga obras em Hawkhar, recrute na leva da primavera e na do outono, assine decretos, responda às cartas que chegam e vença batalhas por turnos numa grade de quadrados, como no jogo que inspirou este. Cada lugar tomado vira a página de "sessenta anos depois" e ganha no mapa a cor que tem em 1522.

As escolhas ficam na memória do livro: 24 cartas principais, 34 encontros, 36 marcas da trama principal, três generais e um final em doze paradas que muda com elas.

Inspirado no modo Cruzada de *Pathfinder: Wrath of the Righteous*. Regras, textos e código são próprios; nada foi copiado daquele jogo.

O andamento está em `docs/progresso-programador.md`. A campanha anterior, de 1522, está guardada na tag `modelo-1522`.

## Jogar
Abra `index.html` no navegador. Não precisa instalar nada.

## Pastas
- `js/`: o que é comum a todas as campanhas: tropas, regras, motores e telas
- `campanhas/`: uma pasta por campanha, só com dados. Para criar outra: `docs/COMO-CRIAR-CAMPANHA.md`
- `css/`: `kit.css` (visual), `estilo.css` (arrumação) e `livro.css` (cenas, cartas e a carta de 1455)
- `assets/`: arte, mapas, sons, fontes e ícones, com créditos em `assets/CREDITS.md`
- `docs/PADRAO-VISUAL.md`: a cara do jogo, igual em todas as aventuras. Leia antes de mexer em tela ou criar aventura
- `docs/`: análise do modo original, ambientação, continuidade e, em `docs/roteiro/`, o roteiro da campanha e os seus textos
- `testes/` e `tools/`: robôs de teste, geradores de dados e o validador de campanhas

## Mudar um texto da história
Os textos moram em `docs/roteiro/textos.js`. Depois de mudar, rode `node tools/gerar-marcha.js`, que confere tudo e refaz `campanhas/marcha-de-ferro/textos.js`. As regras exatas estão na parte 11 de `docs/roteiro/roteiro.md`.

## Testes
Com Node.js, sem instalar nada: `node testes/tudo.js rapido` (regras, batalhas, salvamento, a história inteira com todas as variantes, e campanhas jogadas por robôs). Sem `rapido`, também joga pela interface, e para isso precisa do pacote `playwright`.
`node testes/campanha.js 16 medio` mede o equilíbrio; os perfis são `descuidado`, `medio` e `bom`.

## Licenças
- **Código** e **arte e sons do Battle for Wesnoth:** GPL-3.0 ou posterior (veja `LICENSE`, `assets/CREDITS.md` e `assets/licenses/`).
- **Ícones:** game-icons.net, CC BY 3.0. **Fontes:** OFL.
- **Arte de Cormyr** (`assets/olivier/`, `assets/casas/`, `assets/ui/`, `assets/map/stonelands*`, `assets/map/cormyr*`, `assets/map/covil-vidro` e os estandartes): da campanha do dono do repositório. Não está sob a GPL; direitos reservados.
- Forgotten Realms e Cormyr pertencem à Wizards of the Coast. Projeto de fã, sem fins comerciais e sem vínculo oficial.
