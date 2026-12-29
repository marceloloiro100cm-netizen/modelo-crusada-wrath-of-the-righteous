# Guerras Cormyrianas

Primeira campanha: **Stonelands, A Segunda Marcha**.

Jogo de estratégia para navegador, em português. Comande um exército nas Stonelands de Cormyr, em 1522 DR: marche pelo mapa, erga obras em Tilverton, recrute toda semana, assine decretos e vença batalhas por turnos em hexágonos.

Inspirado no modo Cruzada de *Pathfinder: Wrath of the Righteous*. Regras, textos e código são próprios; nada foi copiado daquele jogo.

**Primeira versão completa.** O andamento está em `docs/progresso-programador.md`.

## Jogar
Abra `index.html` no navegador. Não precisa instalar nada.

## Pastas
- `js/`: dados, motor de batalha, motor da campanha e telas
- `css/`: `kit.css` (visual) e `estilo.css` (arrumação)
- `assets/`: arte, mapas, sons, fontes e ícones, com créditos em `assets/CREDITS.md`
- `docs/`: análise do modo original, design, ambientação e continuidade
- `testes/` e `tools/`: robôs de teste e geradores de dados

## Testes
Com Node.js, sem instalar nada: `node testes/tudo.js rapido` (regras, batalhas, salvamento e campanhas inteiras jogadas por robôs). Sem `rapido`, também joga pela interface, e para isso precisa do pacote `playwright`.
`node testes/campanha.js 16 medio` mede o equilíbrio; os perfis são `descuidado`, `medio` e `bom`.

## Licenças
- **Código** e **arte e sons do Battle for Wesnoth:** GPL-3.0 ou posterior (veja `LICENSE`, `assets/CREDITS.md` e `assets/licenses/`).
- **Ícones:** game-icons.net, CC BY 3.0. **Fontes:** OFL.
- **Arte de Cormyr** (`assets/casas/`, `assets/ui/`, `assets/map/stonelands*` e `assets/map/cormyr*`): da campanha do dono do repositório. Não está sob a GPL; direitos reservados.
- Forgotten Realms e Cormyr pertencem à Wizards of the Coast. Projeto de fã, sem fins comerciais e sem vínculo oficial.
