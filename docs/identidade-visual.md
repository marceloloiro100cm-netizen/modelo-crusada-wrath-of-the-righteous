# Identidade visual de Guerras Cormyrianas

Tirada das pinturas da Rainha Olivier, das folhas das casas nobres e dos símbolos oficiais do Atlas de Cormyr. Vale para o app inteiro e para toda campanha nova.

## 1. Regras de estilo
- **Traço:** contorno a tinta fino e escuro, castanho quase preto (nunca preto puro), mais grosso na silhueta e mais leve por dentro. Tudo na mesma cena leva o mesmo traço.
- **Luz:** uma luz quente de um lado (vela, fogueira, sol baixo) e uma sombra fria do outro. A sombra é azul ou roxa, nunca cinza. Vinheta leve nos cantos.
- **Textura:** pincelada curta e papel de leve grão por cima do quadro inteiro. Pedra cinza fria, madeira, couro, aço batido com ferrugem, pano grosso com dobra pesada.
- **Ornamento:** ouro velho em pouco lugar e bem posto: filete, louro, losango, coroa. O emblema da casa Phelles é a espada coroada sobre o pergaminho aberto.
- **Pano:** estandarte pendurado em vara de bronze, ponta em V, borda dourada, tecido gasto.
- **Gente:** rosto sério, postura firme, armadura usada, nada de brilho de boneco.

| Cor | Hex | Uso |
|---|---|---|
| Púrpura da Coroa | `#4A1C92` | dragão, panos, destaque |
| Púrpura noite | `#241335` | fundos, barra lateral do site |
| Tinta | `#1D0B3C` e `#1A0E14` | contorno do logo e das pinturas |
| Ouro velho | `#DFAE45`, luz `#FFF0BA`, sombra `#94601A` | aro, letra, louro |
| Pergaminho | `#FBF1D3`, `#F3DCA0` | folha, campo do escudo |
| Aço | `#C3C9DA`, sombra `#5D6478` | lâmina, armadura |
| Vela | `#FF9A3C` | luz quente |
| Netheril | `#5A78FF` | só magia antiga |

**Três proibições:** (1) texto sem sentido dentro de imagem: ou é português correto, ou não há letra; (2) recorte colado sobre pintura: luz, grão e traço têm de ser um só; (3) arte do dono e arte GPL na mesma imagem.

## 2. A marca (`assets/marca/`)
Escudo de ouro com a cabeça do Dragão Púrpura, duas espadas cruzadas e o nome, com uma espada no lugar do I. Fica sozinha como **Guerras Cormyrianas**: nome de campanha nunca entra no logo.

| Situação | Arquivo |
|---|---|
| Fundo escuro / claro, deitado | `logo-horizontal-escuro.svg` / `logo-horizontal-claro.svg` |
| Capa do jogo | `logo-empilhado-ouro.svg` (em fundo claro, `logo-empilhado-claro.svg`) |
| Só o nome | `nome-ouro.svg`, `nome-escuro.svg`, `nome-claro.svg` |
| Só o emblema, de 64 px para cima | `emblema.svg` |
| 24 a 63 px | `emblema-simples.svg` |
| 16 a 23 px | `emblema-mini.svg` |
| Uma cor (usa `currentColor`) | `emblema-uma-cor.svg`, `logo-horizontal-uma-cor.svg` |
| Navegador | `favicon.ico`, `favicon-16/32/48.png`, `icone-180/192/512.png`, `icone-512-mascara.png` |
| Link compartilhado | `social-1200x630.jpg` |

Margem livre em volta: a altura da letra G. Não girar, não trocar cor, não pôr sombra colorida.

## 3. Patentes e medalhas (`assets/insignias/`)
Mesmo escudo do logo. O metal do aro conta a subida (ferro, bronze, prata, ouro) e o desenho ganha peso: uma lâmina, as luas da ronda, estrelas, espadas cruzadas, lanças, asas e louro, dragão, coroa. Os arquivos seguem os ids das patentes: `patente-1-lamina.svg` até `patente-8-alto-marechal.svg`.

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
`python3 tools/arte/logo.py`, `node tools/arte/logo-exporta.js`, `python3 tools/arte/insignias.py`. Cada pintura: `node tools/arte/cena3d.js <nome> 1200 900` (vinhetas: `600 640`) e depois `python3 tools/arte/oficio.py <nome>`. Unidades: `python3 tools/arte/unidades.py` e `python3 tools/arte/retratos.py`. Arte nova só aparece no jogo depois de `node tools/gerar-assets.js`.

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
