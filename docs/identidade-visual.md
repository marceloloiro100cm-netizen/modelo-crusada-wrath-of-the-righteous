# Guerras Cormyrianas

## 1. Identidade do jogo

O [manual](https://docs.google.com/document/d/1iayFqj5sz9nYvcDEMBEe6T6Mo1pb7q4E4IcvBw5JSao/edit) e os [originais](https://drive.google.com/drive/folders/1jZABactkhj2yH7Ejbue589KU5z_SBXse) definem o lírio dourado, as folhas de ginkgo e as filigranas simétricas. Preserve as proporções, o fundo e a área livre. Mantenha a pintura de Olivier na abertura.

Use Cinzel nos títulos, Inter na interface e JetBrains Mono nos números. Fundos #1E0F29 e #2A1638, luz #3F2154, ouro #D4AF5A e #F2D583, bronze #9E782B, marfim #F5F1E8, texto #221C16 e ação #4B1D7A.

## 2. Mestres em `assets/marca/`

| SVG | Uso |
|---|---|
| 01 | Símbolo transparente |
| 02 | Menu do Atlas, 18 a 20 px |
| 03 | Favicon e ícones de aplicativo |
| 04 e 05 | Cabeçalho escuro e sobreposição transparente |
| 06 | Menu inicial |
| 07 e 08 | Medalhão e estandarte |
| 09 | Documentos claros |
| 10 | Compartilhamento social |

Execute `node tools/arte/logo-exporta.js` para obter os derivados e `node tools/gerar-assets.js` para indexar os arquivos. Os SVG numerados são somente leitura. As versões antigas com dragão ficam fora das telas da marca.

## 3. Patentes e medalhas (`assets/insignias/`)
O escudo identifica apenas a patente militar. O metal do aro conta a subida (ferro, bronze, prata, ouro) e o desenho ganha peso: uma lâmina, as luas da ronda, estrelas, espadas cruzadas, lanças, asas e louro, dragão, coroa. Os arquivos seguem os ids das patentes: `patente-1-lamina.svg` até `patente-8-alto-marechal.svg`.

`medalha-trancada.svg`, `medalha-ganha.svg` e `medalha-rara.svg` são molduras vazias. O ícone do jogo vai no centro, com 40% da largura (34% na rara), em `#4A1C92` nas ganhas e `#8D8A9C` na trancada.

## 4. Pinturas novas e onde focar
Foco em porcentagem (horizontal, vertical), para `object-position`.

| Imagem | Evento | Foco |
|---|---|---|
| `art/fragmento` | O Fragmento | 55 42 |
| `art/fragmento-ceu` | A Pedra Quer Subir | 52 35 |
| `art/cena-pedra-netherese` | versão da pedra sobre a mesa, em linho | 60 42 |
| `art/cena-golem` | Sete Letras (a testa está em branco de propósito) | 62 35 |
| `art/cena-condessa` | Quem Dá Mais | 62 40 |
| `art/cena-armaduras` | Jantar às Seis (o relógio marca seis) | 32 38 |
| `art/cena-opiniao` | Martelos e Pregos | 68 48 |
| `art/cena-colher` | Quem Fez a Sopa | 55 55 |
| `art/cena-carvalho` | Uma Árvore na Estrada | 55 55 |
| `art/cena-oleg` | O Tio de Yurislav | 48 42 |
| `art/decreto-<id>` | um por decreto: celeiros, turno, pedagio, cisternas, ronda, mensageiros | 50 50 |

**A letra de Netheril** é um alfabeto inventado de arcos, pontos e losangos (`tools/arte/cenas3d/letras.py`). Cada sinal vale uma letra nossa. Na pedra está escrito PEDRA QUER SUBIR. Quem quiser decifrar, consegue.

## 5. Unidades únicas

| Id | Folha em `assets/units` | Retrato em `assets/portraits` |
|---|---|---|
| colher, condessa, bilhete, tum, cachorro, penn, opiniao, ninguem, lampiao, lavadeiras | mesmo nome | `u-` + nome |
| credores | `credores` | `u-orc-veterano` (já existe) |
| golem | `golem-ferro` | `u-golem-ferro` (DEFENDE na testa) |
| armaduras | `armadura-animada` | `u-armaduras` |
| carvalho | `ente` | `u-carvalho` |
| oleg | `urso` | `u-oleg` |

Folhas de reserva para outras campanhas: `genio`, `elemental-fogo`, `roca`, `alquimista`, `granadeiro-anao`, `cavaleiro-dourado`. Os 17 estandartes de `assets/tipos/` são os símbolos oficiais do Atlas e servem para marcar o tipo de cada tropa.

## 6. Como refazer
`node tools/arte/logo-exporta.js`, `python3 tools/arte/insignias.py`. Cada pintura: `node tools/arte/cena3d.js <nome> 1200 900` (vinhetas: `600 640`) e depois `python3 tools/arte/oficio.py <nome>`. Unidades: `python3 tools/arte/unidades.py` e `python3 tools/arte/retratos.py`. Arte nova só aparece no jogo depois de `node tools/gerar-assets.js`.

## 7. O que ganharia com um gerador de imagens
Nossas cenas resolvem bem objeto, bicho e lugar. Faltam pessoas. Base de todo pedido: *"ilustração de fantasia medieval, contorno escuro fino, aço e púrpura, detalhes em ouro velho, luz quente de vela de um lado e sombra fria do outro, textura de pintura à mão, sem nenhum texto na imagem"*.
1. **Rainha Olivier e o general à mesa do mapa**, de costas para a janela com neve, usando as três pinturas dela como referência.
2. **Edvin Sallow**, alquimista de meia-idade, avental queimado, buril na mão, em cima da escada diante do golem.
3. **As Lavadeiras do Cais**, doze mulheres de mangas arregaçadas, pás no ombro, estandarte púrpura, margem de rio ao amanhecer.
4. **Capitã Drusk**, hobgoblin de colete de contas, livro de dívidas debaixo do braço, tropa em formação atrás.
5. **Ottilie Marsh**, maga idosa sentada à cabeceira, seis armaduras vazias de pé, vela, relógio marcando seis.
6. **Tum diante do banco do juiz**, troll de cabeça baixa segurando um saco de insígnias, Rainha ao fundo.
7. **O padeiro de Halfhap e o hipogrifo**, testa encostada na testa, porta de forno acesa.
8. **Wilda Tackspring**, gnoma de óculos e chapéu vermelho, pedindo desculpas ao lado da catapulta.

## Gravura (aprovada)
As ilustrações de evento e decreto feitas por código passam por `tools/arte/gravura.py`, para não brigarem com as pinturas do autor: `cor` nas cenas de evento, `tinta` nos decretos, `viva` na pedra netherese. São as gravuras do livro da Marcha. A versão sem tratamento sai de `tools/arte/cena3d.js`.
