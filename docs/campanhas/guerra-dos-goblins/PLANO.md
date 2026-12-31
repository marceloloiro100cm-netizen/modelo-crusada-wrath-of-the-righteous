# A Guerra dos Goblins: plano

Segunda campanha. Helmlands, 1370 a 1371 CV, Casa Obarskyr. É longa, aberta e feita para ser jogada mais de uma vez.
Leia nesta ordem: este arquivo, `GEOGRAFIA.md`, `CONTINUIDADE.md` (o que está pronto e o próximo passo), `ROTEIRO-BASE.md`.

## O que o autor pediu (não negociável)
1. **Mapa novo, maior e mais denso** que o das Stonelands, com muitos lugares.
2. **Mundo aberto.** O jogador começa com um exército em Arabel e tem seis ou sete caminhos já no primeiro dia. Cada caminho tem os seus acontecimentos.
3. **Exércitos em vários pontos ao mesmo tempo**, até seis, com um general cada. Um exército parado barra o avanço inimigo pela estrada onde está.
4. **Muitos finais.** Além das rotas grandes, coisas pequenas mudam o fim. Exemplo do autor: mandar levantar uma taverna tem consequência no epílogo.
5. **Progressão e coesão.** Os atos avançam a guerra e há um fio só. Deve lembrar uma aventura de RPG de que o jogador participa.
6. **O tutorial (A Marcha de Ferro) está fechado.** Só se mexe numa regra comum se for inevitável, e `testes/igual.js` tem de continuar idêntico.
7. **Trabalho em blocos.** Cada bloco termina testado e na `main`, com `CONTINUIDADE.md` em dia, para outra pessoa ou IA poder seguir.
8. Requisitos do roteiro: no máximo seis generais; fortes 2x2, cidades 3x3, torres 1x1; a Coroa é Obarskyr; Azoun IV não morre aqui.

## Como a história fica coesa num mundo aberto
- **A pergunta de cada ato** é a mesma para todos; o caminho para respondê-la, não.
  - I. A última carroça: *quem está fazendo isto?*
  - II. As estradas em chamas: *o que dá para salvar?*
  - III. A cidade dos portões fechados: *o que você aceita fazer para resistir?*
  - IV. A Milícia do Norte: *quem ainda atende ao chamado?*
  - V. O último estandarte: *como isto termina, e a que preço?*
- **Verdades, não fases.** Cada ato tem uma verdade central (I: os goblins têm oficiais e um plano; II: algo come a magia; III: há uma dragoa por trás; IV: Grodd está dividida). Cada verdade tem pelo menos **três pistas em caminhos diferentes**. O ato vira quando a verdade é descoberta ou quando a guerra a impõe. Nenhum caminho é obrigatório.
- **Fios de personagem.** Seis pessoas voltam ao longo dos atos, onde quer que o jogador esteja: a menina da carroça, Myrmeen Lhal, o general escolhido, Octus (artista), um oficial de Grodd e o intendente das contas. As cenas deles procuram o jogador, em vez de esperar num lugar.
- **O mundo lembra.** Toda cena consulta o que já aconteceu: lugar salvo, caído, abandonado ou nunca visitado têm textos diferentes.

## Sementes: o que faz rejogar
Uma **semente** é uma escolha pequena que não avisa o próprio peso. Tem três tempos: **plantar** (obra, carta, promessa ou descuido), **brotar** (um acontecimento no meio da guerra) e **colher** (uma linha, uma cena ou um título no fim). Meta: 24 ou mais. Regras:
- toda semente muda pelo menos uma linha do epílogo; metade muda também um número ou abre uma opção;
- não há semente só boa ou só ruim;
- uma partida não alcança mais que uns 60% delas.

Primeiras sementes:

| Planta | Brota | Colhe |
|---|---|---|
| Taverna em Arabel | vira ponto de recrutas e de boatos; durante o cerco, de motim ou de coragem | "Tábua de Carvalho", a taverna que guarda os nomes; ou o balcão onde se combinou a rendição |
| Ficar com a menina no acampamento, no templo ou com uma família | ela reconhece o selo de um oficial de Grodd | quem ela se torna |
| Enterrar os goblins mortos ou queimá-los | Grodd sabe; muda a primeira conversa | abre ou fecha a Paz dos Inimigos |
| Sino de Border Outpost | toca a tempo, uma vez | o sino é pedido por outra cidade |
| Lista dos homens de Crag | um nome da lista está vivo | lida ou não diante do rei |
| Mula da carroça | carrega os livros-caixa na evacuação | estátua, ou ensopado |

## Caminhos do primeiro dia, a partir de Arabel
Sete estradas: Cidade das Flores e o oeste; Redspring e as Sequoias; Slingdyke e Castelo Crag; Wingaxe e as colinas; Border Outpost e Wyvernwatch; Bospir e Yeoman Bridge; Blisterfoot, Aunkspear e o sul. O jogador nunca vê tudo numa partida: no Ato I dá tempo de responder a duas ou três delas.

## Exército parado
Quem está parado num lugar **guarda** o lugar: coluna inimiga que chegar luta com ele. Guardar também avisa um dia antes o que vem pelas estradas vizinhas. Dois exércitos no mesmo lugar lutam juntos. Sem guarda, vale a guarnição local, mais fraca.

## Arquitetura
O tutorial roda por mês, com um caminho e uma base. Esta campanha roda por dia, em rede. Então ela tem **motor próprio**, ao lado do antigo:

| Peça | Arquivo | Papel |
|---|---|---|
| Motor de frente | `js/frente.js` | puro, sem tela: dias, rotas, exércitos, inimigos, obras, cerco, leis, missões, sementes, finais |
| Telas | `js/ui-frente.js`, `css/frente.css` | mapa que rola e aproxima, retratos, painel do lugar, cartas, leis |
| Dados | `campanhas/guerra-dos-goblins/` | lugares, estradas, generais, obras, leis, missões, finais, textos |
| Batalha, sons, molduras, cartas | `js/batalha.js` e o kit de telas | os mesmos do jogo, sem mudança |

O manifesto escolhe o motor (`motor: 'frente'`). Campanha sem esse campo usa o antigo.

## Blocos
| # | Bloco | Pronto quando |
|---|---|---|
| 1 | Plano, geografia e roteiro no repositório | está na `main` |
| 2 | Mapa de 1370: rede de lugares e pintura | rede validada; pintura em alta; nada de 1522 à mostra |
| 3 | Motor de frente: dias, marcha, seis exércitos, guarda, inimigos, batalha | testes de regra e robô |
| 4 | Obras em grade, recrutas, estoques, comboios, cerco e leis | testes de regra |
| 5 | Telas | joga-se do começo ao fim com textos curtos, em computador e telefone |
| 6 | Atos I e II | GW-01 a GW-14, com sementes |
| 7 | Atos III a V e finais | GW-15 a GW-32, cinco rotas, dez finais |
| 8 | Equilíbrio, revisão, conquistas e site | mil partidas de robô, todos os finais alcançáveis |

Enquanto não estiver completa, a campanha fica `situacao: 'em-breve'` no jogo publicado.
