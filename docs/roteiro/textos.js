/* A MARCHA DE FERRO (Stonelands, 1455 a 1460 DR). Todos os textos da campanha, com as mesmas chaves de js/dados.js.
   Só dados, sem lógica. O que não aparece aqui (números das tropas, melhorias, ícones) continua como em dados.js.
   Como usar: mesclagem profunda sobre DADOS (listas: item a item, na mesma ordem). CARTAS, NOS, ESTRADAS, CASAS, DECRETOS,
   COMANDANTES e CONSELHOS substituem os antigos por inteiro.
   Efeitos de carta: "ef" só usa chaves que campanha.js já entende. Tudo que é novo mora em NOVA_MECANICA, na opção ou no fim do arquivo.
   "eco" é a frase do diário depois da escolha. "ecoSe" troca o eco se a marca existir. "quando" diz quando a carta pode sair.
   Convenções: pt-BR, casas e cidades em inglês, sem travessão longo. Aspas curvas para fala dentro de texto. */
'use strict';

/* ---------- Ambientação ---------- */
const AMBIENTE = {
  chave: 'marcha-de-ferro', titulo: 'Guerras Cormyrianas', linhas: ['Guerras', 'Cormyrianas'], sobre: 'A Marcha de Ferro',
  faccao: 'Cormyr', inimigo: 'Inimigo', logo: 'Guerras Cormyrianas',
  pinturas: ['olivier/mapa', 'olivier/neve', 'olivier/trono'], pinturaVitoria: 'olivier/trono', pinturaDerrota: 'olivier/neve',
  cidadela: 'casas/indesm-castelo', abertura: 'indesm'
};

/* Telas da abertura, em ordem. 1522 é a moldura; 1455 é o jogo. */
const ABERTURA = [
  { ano: 1522, pintura: 'casas/sorndrake-castelo', quem: 'Korlys Sorndrake, 82 anos', texto: 'Mandaram um mapa novo para eu conferir. Está bonito e está errado. Mostra castelos onde havia buracos e pinta de vermelho um dragão que era azul. Eu avisei o pintor. Ele tinha tinta vermelha sobrando.' },
  { ano: 1522, pintura: 'casas/sorndrake-castelo', quem: 'Korlys Sorndrake, 82 anos', texto: 'Junto veio o livro da Marcha de Ferro. Na página 212 há uma linha em branco, e querem saber se é erro. Não é. Mas para explicar uma linha em branco eu preciso contar cinco anos.' },
  { ano: 1455, pintura: 'olivier/mapa', quem: 'Hawkhar, mês de Ches', texto: 'Um hipogrifo pousou no pátio sem cavaleiro. Na sela, um bilhete do forte de Halfhap: cercados, água até Mirtul. A ponte do Immerflow estava no fundo do rio. A Rainha leu duas vezes e pediu o mapa.' },
  { ano: 1455, pintura: 'olivier/mapa', quem: 'Rainha Olivier Phelles', fala: 'Se estão mortos, vamos enterrá-los. Se não estão, temos pressa.', texto: 'Cem mil soldados vão marchar. Os primeiros sessenta e três são seus. O resto está na fila do pão, em Arabel.' }
];

/* ---------- Tropas ----------
   "nota": frase do bestiário, para a ficha da unidade. "arte" só aparece quando muda. */
const UNIDADES = {
  mil: { nome: 'Milicianos', um: 'Miliciano', papel: 'Linha barata', nota: 'Vêm de Arabel com a lança do pai e a bota do irmão. Metade não sabe para que lado fica o norte. A outra metade aprende andando.' },
  lan: { nome: 'Lanceiros', um: 'Lanceiro', papel: 'Contra investidas', nota: 'O apito manda: a primeira fila ajoelha, a segunda apoia, a terceira reza. Cavalo nenhum gosta do resultado.' },
  arq: { nome: 'Arqueiros', um: 'Arqueiro', papel: 'Tiro', nota: 'Quatro aljavas por homem, oitenta e quatro flechas. A octogésima quinta é sempre emprestada.' },
  gua: { nome: 'Anões de Goldblade', um: 'Anão de Goldblade', papel: 'Muralha', nota: 'Desceram de Volkumburgh com Regard Warblade. Acendem o machado antes da briga e o cachimbo depois, na mesma chama.', arte: { sprite: ['anao', 'infantaria-pesada'], retrato: ['u-anao', 'u-infantaria-pesada'] } },
  cur: { nome: 'Clérigos de Helm', um: 'Clérigo de Helm', papel: 'Apoio', nota: 'Fecham feridas, olhos e, quando podem, discussões.' },
  cav: { nome: 'Purple Dragons', um: 'Purple Dragon', papel: 'Flanco', nota: 'Academia, nota mínima e nenhum parente no comando. Desde o Édito de Ferro, a Rainha confere os três.' },
  pir: { nome: 'Magos de Guerra', um: 'Mago de Guerra', papel: 'Dano em área', nota: 'Pedem silêncio, giz e distância. Recebem a distância.' },
  sen: { nome: 'Ordem de Ferro', um: 'Companheira de Ferro', papel: 'Elite', nota: 'Começou em 1449, com a Rainha e algumas amigas numa caverna. Cresceu. A prova de entrada ainda é a caverna.', arte: { sprite: ['comandante-dama', 'guarda-real'], retrato: ['u-comandante-dama', 'u-guarda-real'] } },
  gri: { nome: 'Cavaleiros de Grifo', um: 'Cavaleiro de Grifo', papel: 'Ataque aéreo', nota: 'O grifo aceita a sela, o arreio e o cavaleiro, nessa ordem e nem sempre no mesmo dia.' },
  ras: { nome: 'Goblins', um: 'Goblin', papel: 'Enxame', nota: 'Pagam tributo ao rei, aluguel aos gigantes e propina à rede negra. Atacam comboios porque é o que sobra.' },
  cus: { nome: 'Arqueiros Orcs', um: 'Arqueiro Orc', papel: 'Tiro farpado', nota: 'Fundem o próprio ferro. As pontas abrem quando a gente puxa. Levamos um mês para aprender a não puxar.' },
  mas: { nome: 'Cavaleiros de Worg', um: 'Cavaleiro de Worg', papel: 'Caçada', nota: 'O worg dorme dentro de casa e come antes das crianças. Goblin que perde o seu anda de luto.' },
  car: { nome: 'Saqueadores Orcs', um: 'Saqueador Orc', papel: 'Choque', nota: 'Têm vila, horta e forja. Saqueiam no ano em que a colheita falha. Nas Stonelands, ela costuma falhar.' },
  asa: { nome: 'Wyverns', um: 'Wyvern', papel: 'Voo', nota: 'Fazem ninho onde dá para ver a estrada inteira. Têm paciência com ovelha e nenhuma com mula.' },
  sus: { nome: 'Magos Zhentarim', um: 'Mago Zhentarim', papel: 'Terror à distância', nota: 'Pagam em moeda e cobram em favores. Ninguém nestas pedras gosta deles. Ninguém terminou de pagar.' },
  col: { nome: 'Gigantes da Colina', um: 'Gigante da Colina', papel: 'Rolo compressor', nota: 'Alugam os braços por comida. Quando a comida acaba, ficam com o patrão.', arte: { sprite: ['ogro-ancestral', 'troll-guerreiro'], retrato: ['u-ogro-ancestral', 'u-troll-guerreiro'] } },
  mid: { nome: 'Hobgoblins', um: 'Hobgoblin', papel: 'Escudo e passo certo', nota: 'A ordem unida deles é mais velha que Cormyr. Eles sabem disso e marcham de queixo erguido.', arte: { sprite: ['orc-veterano', 'zhent-soldado'], retrato: ['u-orc-veterano', 'u-zhent-soldado'] } },
  ara: { nome: 'Ghondalaath', um: 'Ghondalaath', papel: 'O dragão azul', nota: 'Ancião de Anauroch. Não caça por fome. Caça comboios, e sempre pega primeiro o da frente, para os outros verem.', arte: { sprite: ['dragao-azul'], retrato: ['u-dragao-azul'] } },
  sru: { nome: 'Rei Srubaash', um: 'Rei Srubaash', papel: 'Rei goblin de Neidlig', nota: 'Quarenta anos na cidadela. Lê, escreve, cobra pedágio e manda recibo.' }
};

const TRACOS = {
  parede: { nome: 'Parede de Lanças', texto: 'Golpeia antes de quem vem atacar, uma vez por rodada (gasta a retaliação). Causa +50% contra tropas de velocidade 6 ou mais.' },
  tiro: { nome: 'Tiro', texto: 'Ataca de longe sem sofrer retaliação. Metade do dano além de 6 casas ou com um inimigo encostado.' },
  inabalavel: { nome: 'Pés de Pedra', texto: 'Revida todos os ataques, sem limite por rodada.' },
  socorro: { nome: 'Socorro', texto: 'Duas vezes por batalha, cura 12 PV por clérigo e reergue caídos, até o tamanho inicial do esquadrão.' },
  investida: { nome: 'Investida', texto: '+8% de dano por casa percorrida antes do golpe, até +40%.' },
  labareda: { nome: 'Fogo de Guerra', texto: 'O fogo atinge também os inimigos vizinhos ao alvo, com metade do dano.' },
  vontade: { nome: 'Vontade Firme', texto: 'Nunca sofre moral de combate negativa.' },
  enxame: { nome: 'Todos de Uma Vez', texto: '+20% de dano se o alvo já foi atacado nesta rodada.' },
  acido: { nome: 'Pontas Farpadas', texto: 'Cada tiro tira 1 de Defesa do alvo, até 3.' },
  bote: { nome: 'Bote do Worg', texto: 'Ataca sem sofrer retaliação.' },
  frenesi: { nome: 'Nada a Perder', texto: '+25% de dano com metade do efetivo ou menos.' },
  voo: { nome: 'Voo', texto: 'Passa por cima de obstáculos e tropas.' },
  pavor: { nome: 'Medo Negro', texto: 'Cada tiro tira 1 de moral de combate do alvo, até o mínimo de -3.' },
  couraca: { nome: 'Couro Grosso', texto: 'Sofre metade do dano de tiros. Poderes do general causam dano normal.' },
  varredura: { nome: 'Cauda e Garras', texto: 'O golpe atinge também os vizinhos do alvo, com metade do dano.' },
  eclipse: { nome: 'Sopro de Raio', texto: 'Ghondalaath enche o peito e marca um esquadrão. No começo da rodada seguinte, o raio causa {eclipseDano} de dano. Quem estiver em posição de Defesa sofre metade. {eclipseUsos} vezes por batalha.' },
  ossos: { nome: 'Escudos Altos', texto: 'Sofre 25% menos dano de flechas e tiros comuns.' },
  tambores: { nome: 'Tambores de Hlundadim', texto: 'Quem luta ao lado do rei causa +20% de dano. Com metade da vida, ele manda tocar os tambores uma vez: o bônus vale para todos, onde estiverem, até o fim da rodada seguinte.' }
};

/* ---------- Generais e poderes ---------- */
const PODERES = {
  avanco: { nome: 'Ordem de Avanço', texto: 'Um esquadrão age logo depois do atual, com +2 casas de movimento, mesmo que já tenha agido nesta rodada.' },
  muralha: { nome: 'Muro de Escudos', texto: 'Um aliado sofre {muralha}% menos dano por 2 rodadas.' },
  brado: { nome: 'Pelo Trono do Dragão', texto: 'Todos os aliados ganham +1 de moral de combate por 3 rodadas.' },
  reserva: { nome: 'De Pé, os que Podem', texto: 'Reergue {reserva} PV de tropas caídas em um esquadrão. {usosReserva} por batalha.' },
  presa: { nome: 'Presa Marcada', texto: 'O alvo sofre +{presa}% de dano por 2 rodadas.' },
  fosso: { nome: 'Areia Traiçoeira', texto: 'Arma 3 casas com fossos cobertos de areia. O inimigo que pisar sofre {fosso} de dano e para ali.' },
  chuva: { nome: 'Chuva de Flechas', texto: 'Causa {chuva} de dano a até {alvosChuva} inimigos próximos.' },
  emboscada: { nome: 'Véu de Areia', texto: 'Só na 1ª rodada: a tempestade cega o campo e todos os inimigos agem por último.' },
  lanca: { nome: 'Lança Condutora', texto: 'Causa {lanca} de dano a um alvo.' },
  nevoa: { nome: 'Muralha de Poeira', texto: 'O alvo perde 3 casas de movimento e 4 de iniciativa por {rodadasNevoa} rodadas.' },
  veu: { nome: 'Bobina de Cobre', texto: 'Um aliado absorve os próximos {veu} de dano.' },
  estrela: { nome: 'Devolver a Tempestade', texto: 'Causa {estrela} de dano na casa escolhida e nas vizinhas{estrelaAliados}. 1 vez por batalha.' }
};

/* "retrato" é novo: em 1455 os lordes das pinturas de assets/casas ainda não nasceram (menos Korlys). */
const GENERAIS = {
  odila: {
    nome: 'Amaury Downshield', titulo: 'Cavaleiro Real', casa: 'downshield', retrato: 'portraits/general-marechal', lema: 'Nunca quebramos.',
    sobre: 'Trinta e sete anos, cavaleiro real, neto de cavaleiros reais. Guardou portas alheias a vida toda. Defesa e ordem: perdoa erros de posição. Bom para a primeira campanha.',
    passiva: { nome: 'Linha Cerrada', texto: '+2 de Defesa para todo o exército.' },
    falas: { escolha: 'Meu avô guardava a porta dos outros. Meu pai também. Diga qual é a porta.', vitoria: 'Ninguém largou o escudo. Anotem isso antes do resto.', derrota: 'Recuem de frente para eles. De frente.', nivel: 'Aprendi hoje. Preferia ter aprendido ontem.' },
    melhorias: [
      [{ nome: 'Escudos Cerrados', texto: 'Milicianos, Lanceiros e Anões: +2 de Defesa.' }, { nome: 'Marcha Cantada', texto: 'Milicianos, Lanceiros e Anões: +1 de velocidade e +1 de iniciativa.' }],
      [{ nome: 'Provisões de Guerra', texto: '+10 de Vigor máximo.' }, { nome: 'Cirurgiões de Campo', texto: '+8 pontos de baixas recuperadas após vitórias.' }],
      [{ nome: 'Nunca Quebramos', texto: 'Muro de Escudos reduz 55% do dano em vez de 40%.' }, { nome: 'Toque de Carga', texto: 'Quem recebe a Ordem de Avanço causa +25% de dano nessa ação.' }],
      [{ nome: 'Lâminas Temperadas', texto: '+1 de Ataque para todo o exército.' }, { nome: 'Nervos de Aço', texto: 'O exército começa a batalha com +1 de moral de combate.' }],
      [{ nome: 'Ninguém Fica no Chão', texto: 'De Pé, os que Podem vale 2 vezes por batalha.' }, { nome: 'Baluarte', texto: '+2 de Defesa para todo o exército.' }]
    ]
  },
  caio: {
    nome: 'Rashid Braelbane', titulo: 'Guia do Deserto', casa: 'braelbane', retrato: 'portraits/general-espadachim-deserto', lema: 'O deserto não é inimigo. É juiz.',
    sobre: 'Dezoito anos, bedine, filho do Emir Hassan. No salão perguntam se ele trouxe as cabras. No campo perguntam por onde. Mobilidade e armadilhas: recompensa quem planeja a primeira rodada.',
    passiva: { nome: 'Trilhas Ocultas', texto: 'Anda 2 lugares por mês em terra já aberta e enxerga a composição exata das guarnições próximas.' },
    falas: { escolha: 'As cabras ficaram com meu pai. Ele manda dizer que comem menos que os senhores.', vitoria: 'O vento virou a nosso favor. Eu pedi a ele ontem.', derrota: 'Pisem onde eu piso. Agora corram onde eu corro.', nivel: 'Meu pai diria que demorei.' },
    melhorias: [
      [{ nome: 'Olho de Falcão', texto: 'Arqueiros: +2 de Ataque.' }, { nome: 'Pés Ligeiros', texto: 'Todo o exército: +1 de iniciativa. Purple Dragons: +1 de velocidade.' }],
      [{ nome: 'Saque Rápido', texto: '+30% de Ouro nos saques.' }, { nome: 'Provisões de Guerra', texto: '+10 de Vigor máximo.' }],
      [{ nome: 'Sangue Frio', texto: 'Presa Marcada: +40% de dano em vez de +25%.' }, { nome: 'Estacas na Areia', texto: 'Areia Traiçoeira causa 50% mais dano.' }],
      [{ nome: 'Lâminas Temperadas', texto: '+1 de Ataque para todo o exército.' }, { nome: 'Céu Fechado', texto: 'Chuva de Flechas atinge 4 inimigos e causa 15% mais dano.' }],
      [{ nome: 'Lutar de Olhos Fechados', texto: 'Véu de Areia também dá +15% de dano aos aliados na 1ª rodada.' }, { nome: 'Baluarte', texto: '+2 de Defesa para todo o exército.' }]
    ]
  },
  ysolda: {
    nome: 'Marco Sorndrake', titulo: 'Caçador de Dragões', casa: 'sorndrake', retrato: 'portraits/general-arquimago', lema: 'O relâmpago se lembra de tudo.',
    sobre: 'Quarenta e sete anos, lorde sem terra da Shieldmark. Há trinta anota o mesmo dragão no mesmo caderno. Dano direto e controle: acerta o que as tropas não alcançam.',
    passiva: { nome: 'Foco', texto: '+5 de Vigor máximo.' },
    falas: { escolha: 'O rapaz vem comigo. Ele carrega o cobre. Não perguntem a ele como funciona, se tiverem pressa.', vitoria: 'Página nova. Data, vento, erros. Os erros primeiro.', derrota: 'Tragam os feridos e o caderno. Nessa ordem.', nivel: 'Meu filho já tinha me explicado isto. Hoje eu ouvi.' },
    melhorias: [
      [{ nome: 'Voto de Guarda', texto: 'Arqueiros, Clérigos e Magos de Guerra: +2 de Defesa.' }, { nome: 'Reservatório', texto: '+10 de Vigor máximo.' }],
      [{ nome: 'Bobina Dupla', texto: 'Bobina de Cobre absorve 40% mais dano.' }, { nome: 'Cirurgiões de Campo', texto: '+8 pontos de baixas recuperadas após vitórias.' }],
      [{ nome: 'Ponta de Mithral', texto: 'Lança Condutora causa 15% mais dano.' }, { nome: 'Poeira Densa', texto: 'Muralha de Poeira dura 3 rodadas.' }],
      [{ nome: 'Lâminas Temperadas', texto: '+1 de Ataque para todo o exército.' }, { nome: 'Nervos de Aço', texto: 'O exército começa a batalha com +1 de moral de combate.' }],
      [{ nome: 'Tempestade Domada', texto: 'Devolver a Tempestade não atinge aliados.' }, { nome: 'Baluarte', texto: '+2 de Defesa para todo o exército.' }]
    ]
  }
};

/* ---------- Edifícios de Hawkhar ---------- */
const EDIFICIOS = {
  quartel: { nome: 'Pátio dos Purple Dragons', texto: 'Treina Milicianos e Lanceiros a cada leva.' },
  campo: { nome: 'Campo de Tiro', texto: 'Treina Arqueiros a cada leva. Os alvos têm cara de lorde. Ninguém sabe quem pintou.' },
  forja: { nome: 'Forja de Goldblade', exigeNo: 1, texto: 'Fogo de Volkumburgh. Libera os Anões de Goldblade. Exige os Picos de Urlspur.', adj: { com: 'quartel', texto: 'Ao lado do Pátio: +1 de Ataque a Milicianos, Lanceiros e Anões.' } },
  ermida: { nome: 'Capela de Helm', texto: 'Uma tenda, um altar e um clérigo que não dorme. Libera os Clérigos de Helm. +1 Favor a cada 3 meses.', adj: { com: 'enfermaria', texto: 'Ao lado dos Banhos: +5 pontos de baixas recuperadas.' } },
  mercado: { nome: 'Mercado do Cais', texto: '+40 de Ouro por mês. Pode haver dois.' },
  estrebaria: { nome: 'Cavalariças do Regimento', texto: 'Libera os Purple Dragons montados. Os cavalos também fizeram a Academia, dizem.' },
  torre: { nome: 'Torre dos Magos', texto: 'Libera os Magos de Guerra. +5 de Vigor máximo aos generais.', adj: { com: 'campo', texto: 'Ao lado do Campo de Tiro: +1 de Ataque a Arqueiros e Magos de Guerra.' } },
  enfermaria: { nome: 'Banhos de Hawkhar', texto: 'Lady Zaynab entregou os banhos quentes aos feridos. +10 pontos de baixas recuperadas após vitórias.', adj: { com: 'ermida', texto: 'Ao lado da Capela: +5 pontos de baixas recuperadas.' } },
  vigia: { nome: 'Torre de Sinais Indesm', texto: 'Nenhum desastre chega sem aviso. Avista incursões 3 meses antes. Defensores de Hawkhar: +2 de Defesa.' },
  salao: { nome: 'Salão da Ordem de Ferro', texto: 'Mesa comprida, bancos iguais. Libera a Ordem de Ferro.' },
  grifos: { nome: 'Poleiro dos Helstallion', exigeNo: 6, texto: 'Libera os Cavaleiros de Grifo. Exige Griffon Hill.' }
};

/* ---------- Lugares ----------
   Ordem nova: Hawkhar é a base (0). "geo" é o id antigo em docs/mapa-stonelands.json, para posição, área e estradas.
   nome: em 1455. texto: antes. depois: ao tomar. nome1522, casa: no epílogo (EPILOGOS.lugares). */
const NOS = [
  { nome: 'Hawkhar', slug: 'hawkhar', geo: 4, tipo: 'capital', regiao: 0, casa: 'indesm',
    texto: 'Forte dos Indesm no Immerflow. Tem cais, vinho bom e banho quente. Nos próximos cinco anos terá também cem mil hóspedes.',
    depois: 'A base da Marcha. O Sheikh Harun serve primeiro o jantar, depois a guerra.' },
  { nome: 'Picos de Urlspur', slug: 'bottomstone', geo: 3, tipo: 'mina', regiao: 1, nome1522: 'Bottomstone', casa1522: 'hammerfalling', fundo: ['batalha-ravinas'],
    guarnicao: [['ras', 20], ['mas', 4]], saque: { ouro: 100, material: 15 }, renda: { material: 2 },
    texto: 'Duas montanhas e uma queda-d\'água. Embaixo, goblins que pagam aluguel. Em cima, os gigantes que cobram.',
    depois: 'Os anões de Regard Warblade subiram para falar com os gigantes. Levaram os machados acesos. A conversa foi curta.' },
  { nome: 'Black Crater', slug: 'black-crater', geo: 1, tipo: 'vila', tipoNome: 'Posto abandonado', regiao: 1, fundo: ['batalha-ravinas'],
    arte: ['marco-black-crater', 'moinho'], artePerdida: ['marco-black-crater-perdido', 'marco-black-crater', 'moinho-abandonado'],
    guarnicao: [['ras', 18], ['cus', 10], ['mas', 4]], saque: { ouro: 200 }, renda: { ouro: 20 },
    texto: 'Posto dos Purple Dragons que ninguém rende desde 1430. Quem mora lá usa o nosso uniforme, mas só a parte de cima.',
    depois: 'Achamos o livro do posto. A última linha pede lenha. A data é de 1430.' },
  { nome: 'Tilverton', slug: 'tilverton', geo: 0, tipo: 'vila', tipoNome: 'Cidade livre', regiao: 1, casa1522: 'rowanmantle', fundo: ['batalha-campo'],
    guarnicao: [['ras', 26], ['cus', 14], ['mid', 6]], saque: { ouro: 250 }, renda: { ouro: 45 }, NOVA_MECANICA: { livre: true },
    texto: 'Cidade livre, sem muralha, com orcs nos currais. Precisa de ajuda. Faz questão de dizer que não pediu.',
    depois: 'Os currais estão salvos. A cidade agradece, abre o mercado e fecha a porta. A bandeira continua sendo a dela.' },
  { nome: 'Halfhap', slug: 'everflow', geo: 2, tipo: 'ninho', tipoNome: 'Forte sitiado', chefe: 1, regiao: 1, nome1522: 'Everflow', casa1522: 'misrim', fundo: ['batalha-fortaleza'],
    obst: [[6, 1], [6, 3], [6, 5], [5, 2], [4, 5]], guarnicao: [['sus', 5], ['mid', 26], ['mas', 6]], saque: { ouro: 500, material: 15 }, renda: {},
    texto: 'O último forte de Cormyr. A água dava até Mirtul. No cerco, ninguém entende por que ainda há gente na muralha.',
    depois: 'Livre. A cisterna está cheia até a borda, e o comandante muda de assunto.' },
  { nome: 'Darkenshield', slug: 'darkenshield', geo: 5, tipo: 'passagem', tipoNome: 'Ruína', regiao: 2, casa1522: 'downshield', fundo: ['batalha-ruinas'],
    obst: [[5, 0], [5, 2], [5, 3], [5, 6]], guarnicao: [['ras', 46], ['mas', 18], ['car', 12]], saque: { ouro: 300 }, renda: { ouro: 25 },
    texto: 'Vila queimada em 1352. Um regimento nosso passou por perto naquele dia e preferiu não parar. Os worgs preferiram ficar.',
    depois: 'Limpamos a torre. Amaury Downshield parou diante do portão vazio e mediu com a mão onde iria a tranca.' },
  { nome: 'Griffon Hill', slug: 'griffon-hill', geo: 6, tipo: 'santuario', tipoNome: 'Vila de pastores', regiao: 2, casa1522: 'helstallion', fundo: ['batalha-ravinas'],
    guarnicao: [['car', 18], ['cus', 30], ['mas', 18]], saque: { ouro: 300 }, renda: { graca: 1 },
    texto: 'Pastores, ovelhas e uma estalagem que já queimou tanto que guardam as tábuas prontas. Os orcs vêm no outono. Os grifos, quando têm fome.',
    depois: 'A vila está salva. Os pastores agradecem, contam as ovelhas e olham feio para o céu.' },
  { nome: 'Gnoll Pass', slug: 'gnoll-pass', geo: 7, tipo: 'passagem', regiao: 2, fundo: ['batalha-ravinas'],
    arte: ['marco-gnoll-pass', 'vila-2'], artePerdida: ['marco-gnoll-pass-perdido', 'marco-gnoll-pass', 'vila-queimada-2'], obst: [[3, 0], [4, 0], [5, 0], [3, 6], [4, 6], [5, 6]],
    guarnicao: [['mas', 26], ['cus', 34], ['car', 15], ['col', 2]], saque: { ouro: 400 }, renda: { ouro: 40 },
    texto: 'A boca norte do passo. Faz trinta anos que não se vê um gnoll aqui. O nome ficou, e os lobos ficaram com o resto.',
    depois: 'Castle Crag abriu o portão norte pela primeira vez em anos. A dobradiça gritou. Alguém bateu palmas para ela.' },
  { nome: 'Teerac-on-Water', slug: 'teerac', geo: 8, tipo: 'forte', tipoNome: 'Vila goblin', regiao: 2, nome1522: 'Teerac Citadel', casa1522: 'sorndrake', recruta: true, fundo: ['batalha-ravinas'],
    guarnicao: [['ras', 84], ['cus', 30], ['mid', 26], ['col', 4]], saque: { ouro: 400, material: 15 }, renda: { ouro: 25 },
    texto: 'Uma vila goblin numa ilha, dentro de uma cratera. Tem cais, horta e ferreiro. Tem também um mercado de escravos.',
    depois: 'As pontes caíram ao meio-dia. Nos túneis debaixo da ilha havia gente acorrentada. Quase todos eram goblins.' },
  { nome: 'Covil de Ghondalaath', slug: 'covil-grinnsira', geo: 13, tipo: 'ninho', tipoNome: 'Covil', chefe: 2, regiao: 2, fundo: ['batalha-deserto'],
    arte: ['marco-covil-grinnsira', 'forte-3'], artePerdida: ['marco-covil-grinnsira-perdido', 'marco-covil-grinnsira', 'fortaleza-demoniaca'],
    guarnicao: [['ara', 1], ['asa', 22], ['car', 14], ['cus', 30], ['mas', 28]], saque: { ouro: 900, material: 20 }, renda: { ouro: 30 },
    texto: 'Vidro no chão, onde devia haver areia. Ossos de mula. Quarenta marcas de raio na mesma pedra, como quem afia a unha.',
    depois: 'O dragão está morto. O covil ficou com cheiro de tempestade, e o cheiro durou anos.' },
  { nome: 'Wyvernwatch', slug: 'wyvernwatch', geo: 12, tipo: 'forte', tipoNome: 'Castelo isolado', regiao: 3, fundo: ['batalha-ravinas'],
    arte: ['marco-wyvernwatch', 'fortim'], artePerdida: ['marco-wyvernwatch-perdido', 'marco-wyvernwatch', 'castelo-ruina'],
    guarnicao: [['asa', 26], ['car', 26], ['cus', 40], ['col', 5]], saque: { ouro: 600 }, renda: {},
    texto: 'O castelo dos Huntingdown, do outro lado de três anos sem estrada. Há luz na torre. Há asas em volta da luz.',
    depois: 'Lady Erina abriu o portão com um cão de cada lado. Perguntou pelo vinho, pelas flechas e pela guerra, nessa ordem.' },
  { nome: 'Arco Netherese', slug: 'portal-netherese', geo: 11, tipo: 'santuario', tipoNome: 'Ruína netherese', regiao: 3, fundo: ['batalha-ruinas'],
    arte: ['marco-portal-netherese', 'igreja-aldeia'], artePerdida: ['marco-portal-netherese-perdido', 'marco-portal-netherese', 'altar-maligno'],
    guarnicao: [['sus', 30], ['mid', 44], ['car', 22], ['col', 7]], saque: { ouro: 600 }, renda: { graca: 1 },
    texto: 'Um arco de pedra negra que ninguém vivo ergueu. À noite ele acende, e saem de dentro carroças da rede negra.',
    depois: 'O arco apagou por enquanto. O livro de contas da rede negra ficou do nosso lado.' },
  { nome: 'Startop Peak', slug: 'startop-peak', geo: 10, tipo: 'passagem', regiao: 3, fundo: ['batalha-ravinas'],
    arte: ['marco-startop-peak', 'monolito'], artePerdida: ['marco-startop-peak-perdido', 'marco-startop-peak', 'covil-de-ossos'],
    guarnicao: [['asa', 20], ['car', 44], ['cus', 60], ['mas', 40], ['mid', 18], ['col', 4]], saque: { ouro: 900 }, renda: {},
    texto: 'A Princesa Alusair caiu numa emboscada aqui em 1369. Os orcs contam a mesma história, com outro final e mais orgulho.',
    depois: 'Os presos seguiam ordens de alguém que nenhum deles jamais viu. Perguntamos quem. Eles olharam para o norte e pediram água.' },
  { nome: 'Cidadela de Neidlig', slug: 'neidling', geo: 9, tipo: 'ninho', tipoNome: 'Fortaleza do rei', chefe: 3, regiao: 3, casa1522: 'braelbane', fundo: ['batalha-fortaleza'],
    guarnicao: [['sru', 1], ['ras', 120], ['mid', 50], ['car', 36], ['col', 8], ['cus', 36]], saque: {}, renda: {}, NOVA_MECANICA: { cerco: true },
    texto: 'Muralha caída, torre inteira, túneis sem mapa. Srubaash mora aqui há quarenta anos e nunca fechou o portão. Nunca precisou.',
    depois: 'O Pátio do Rei está em silêncio. Embaixo dele, nem sempre. Dizem que é o vento nos túneis. Dizem isso bem alto.' }
];

/* Estradas pelos índices novos. "geo" é a chave da estrada já desenhada em js/dados-mapa.js; "abre" é o lugar que precisa estar livre.
   Só 8-9 (Teerac ao covil) precisa ser desenhada. A antiga 8-9 (Teerac a Neidling) deixa de existir. */
const ESTRADAS = [
  { de: 0, para: 1, geo: '3-4' }, { de: 1, para: 2, geo: '1-3' }, { de: 2, para: 3, geo: '0-1' }, { de: 2, para: 4, geo: '1-2' },
  { de: 0, para: 4, geo: '2-4', NOVA_MECANICA: { abre: 4 } }, { de: 0, para: 5, geo: '4-5', NOVA_MECANICA: { abre: 4 } },
  { de: 5, para: 6, geo: '5-6' }, { de: 5, para: 7, geo: '5-7' }, { de: 6, para: 8, geo: '6-8' }, { de: 7, para: 8, geo: '7-8' }, { de: 8, para: 9, geo: null, desenhar: true },
  { de: 9, para: 10, geo: '12-13' }, { de: 10, para: 11, geo: '11-12' }, { de: 10, para: 12, geo: '10-12' }, { de: 11, para: 12, geo: '10-11' }, { de: 12, para: 13, geo: '9-10' }
];

const REGIOES = [
  { nome: 'Hawkhar' },
  { nome: 'Moonsea Ride', sobre: 'Estrada, rio e goblins que pagam aluguel. Aqui a guerra ainda tem dono, contrato e prazo.' },
  { nome: 'Stonebolt Trail', sobre: 'Colinas abertas, vilas queimadas, céu demais. Quem olha só para a frente não chega.' },
  { nome: 'Boca do Deserto', sobre: 'Pedra, vento e o rei. A água fica embaixo, e quem sabe onde não diz.' }
];

const TIPOS_NO = { capital: 'Base da Marcha', vila: 'Povoado', mina: 'Montanha', ninho: 'Fortaleza inimiga', passagem: 'Passagem', santuario: 'Lugar antigo', forte: 'Forte' };

const DIFICULDADES = {
  recruta: { nome: 'Recruta', texto: 'Guarnições menores e mais feridos que voltam. Para aprender ou descansar.' },
  veterano: { nome: 'Veterano', texto: 'O inimigo cresce a cada leva, e nem toda incursão deve ser enfrentada de peito aberto.' },
  implacavel: { nome: 'Implacável', texto: 'O inimigo bate forte e guarda o que toma. Para quem já marchou uma vez.' }
};

/* ---------- Cartas (24) ----------
   quando: { ato, depois (lugar já tomado), antes (lugar ainda por tomar), marca, sem, inverno, baixas, ano (mínimo) }
   fixa: carta de fio, sai com prioridade quando a condição vale. As outras completam os intervalos.
   "geral" troca o texto quando aquele general comanda; "textoSe", quando uma das marcas existe.
   "ecoMarca" acrescenta uma linha ao fim da carta (a primeira marca que existir). No epílogo, "se" com várias marcas segue a mesma regra.
   Atenção: Material e Favor negativos são custo. motivoOpcao precisa conferir os dois, como já faz com Ouro e tropas. */
const CARTAS = {
  /* Ato I */
  celeiros: { titulo: 'O Pão Encolheu', arte: 'casas/indesm-castelo', quando: { ato: [1, 2, 3] },
    texto: 'Cem mil bocas passam por Hawkhar, e o pão perdeu um dedo de cada lado. O Sheikh Harun ainda tem um celeiro cheio. Guarda para o inverno. As vilas do rio dizem o mesmo.', opcoes: [
      { nome: 'Comprar o celeiro de Harun', ef: { ouro: -150, moral: 12 }, eco: 'Harun vendeu pelo preço justo e mandou o sal de presente. Anotou o presente.' },
      { nome: 'Racionar', ef: { moral: -6 }, eco: 'Meia ração. O cozinheiro jura que a outra metade existe em espírito.' },
      { nome: 'Requisitar nas vilas', ef: { ouro: 200, moral: -14 }, eco: 'Pagamos com um papel da Coroa. Uma velha perguntou como se coze papel.' }] },

  desertor: { titulo: 'Tobin Marl', arte: 'art/guerreiro-solitario', fixa: true, quando: { ato: [1] },
    texto: 'Tobin Marl, dezessete anos, largou a lança e foi pego a meio dia de casa. O Édito de Ferro manda punir. Um sargento dos sapadores, um tal Garrick, diz que precisa de braços para a ponte.', opcoes: [
      { nome: 'Cumprir o Édito', ef: { moral: -8, atq: { v: 1, dias: 7 } }, NOVA_MECANICA: { marca: 'tobin-casa' }, eco: 'Tiraram o manto dele diante de todos. Foi para casa. A casa já sabia.' },
      { nome: 'Entregá-lo ao sargento', ef: { material: 10, moral: -2 }, NOVA_MECANICA: { marca: 'tobin-ponte' }, eco: 'Garrick lhe deu uma pá e um apito. O apito é para quando ele cansar.' },
      { nome: 'Perdoar', ef: { moral: 6, tropas: { lan: -4 } }, NOVA_MECANICA: { marca: 'tobin-perdao' }, eco: 'Na mesma noite, outros quatro se lembraram de que também tinham mãe.' }] },

  poco: { titulo: 'O Poço Fora do Mapa', arte: 'art/cavaleiro-moinho', fixa: true, quando: { ato: [1], depois: 1 },
    texto: 'O mapa diz vale seco. O cabo achou um poço, com corda nova e um copo de barro azul na borda. A água é limpa e fria. As pegadas em volta param na pedra.', opcoes: [
      { nome: 'Beber, encher os odres e seguir', ef: { moral: 8 }, NOVA_MECANICA: { marca: 'bebeu' }, eco: 'Na volta, o copo não estava mais lá. O balde estava.' },
      { nome: 'Deixar pão e sal ao lado do copo', ef: { ouro: -60, moral: 4, graca: 1 }, NOVA_MECANICA: { marca: 'oferta' }, eco: 'De manhã, o pão tinha sumido. O sal estava dividido ao meio.' },
      { nome: 'Esconder uma sentinela', ef: { parar: 1, revelar: 1 }, NOVA_MECANICA: { marca: 'espiou' }, eco: 'A sentinela dormiu. Acordou com um cobertor que não era dela.' }] },

  cobrador: { titulo: 'O Cobrador do Rei', arte: 'art/vilao-horda', fixa: true, quando: { ato: [1, 2], depois: 2 },
    texto: 'Um goblin velho chega com bandeira branca, tinteiro e livro-caixa. O Rei Srubaash cobra pedágio: um cobre por bota. Cem mil soldados, duzentas mil botas. Ele trouxe a conta pronta.', opcoes: [
      { nome: 'Pagar só pelas botas desta coluna', ef: { ouro: -80, moral: 5 }, NOVA_MECANICA: { marca: 'recibo' }, eco: 'Ele contou bota por bota, deu recibo e devolveu o troco.' },
      { nome: 'Mandá-lo de volta com uma bota velha', ef: { moral: 8, incursaoMaior: 20 }, NOVA_MECANICA: { marca: 'bota' }, eco: 'O rei agradeceu a bota e mandou cobrar o par.' },
      { nome: 'Ficar com o livro e com o velho', ef: { revelar: 2, moral: -5 }, NOVA_MECANICA: { marca: 'cobrador-preso' }, eco: 'São quarenta anos de estradas. O velho só pediu que não dobrássemos as páginas.' }] },

  vidro: { titulo: 'Vidro na Estrada', arte: 'casas/sorndrake-castelo', fixa: true, quando: { ato: [1, 2], depois: 2, antes: 9 },
    texto: 'Doze carroças de farinha viraram carvão. No chão, a areia derreteu em forma de raiz. O filho de Marco Sorndrake, que ainda não faz barba, embrulha os cacos num pano e pede cobre. Muito cobre.', opcoes: [
      { nome: 'Dar o cobre ao rapaz', ef: { ouro: -200 }, NOVA_MECANICA: { marca: 'cobre' }, eco: 'Ele devolveu o troco e uma lista do que ainda faltava.' },
      { nome: 'Mover os comboios à noite', ef: { parar: 1, graca: 2 }, eco: 'De noite não se vê o dragão. Descobrimos que ele nos vê muito bem.' },
      { nome: 'Dobrar a escolta', ef: { tropas: { lan: -6 }, moral: 4 }, eco: 'Os lanceiros saíram com as carroças. Voltaram as carroças.' }] },

  mesa: { titulo: 'Um Brinde no Salão', arte: 'casas/indesm-lorde', fixa: true, quando: { ato: [1, 2] },
    texto: 'Jantar em Hawkhar. Sor Orlan Vayle, das Crownlands, ergue a taça à nossa rainha de passagem, já que elfa não se cansa do trono e nós, sim. Ele paga metade dos seus cavalos. Todos olham para a sua taça.', opcoes: [
      { nome: 'Pousar a taça', ef: { ouro: -250, moral: 8 }, eco: 'Vayle mandou a conta dos cavalos na manhã seguinte. Com flores.' },
      { nome: 'Beber', ef: { ouro: 250, moral: -8 }, NOVA_MECANICA: { marca: 'bebeu-vayle' }, eco: 'Os criados viram. Os soldados souberam antes da sobremesa.' },
      { nome: 'Brindar aos cavalos', ef: { graca: -1, moral: 3 }, eco: 'Riram todos, menos ele. A Rainha quis saber depois o nome do cavalo mais velho.' }] },

  cisterna: { titulo: 'A Cisterna de Halfhap', arte: 'casas/misrim-castelo', fixa: true, quando: { ato: [1, 2], depois: 4 },
    texto: 'A água dava até Mirtul. Na parede da cisterna, alguém riscou o nível a cada dezena. De Mirtul em diante, os riscos sobem. O comandante diz que choveu. Não choveu.', opcoes: [
      { nome: 'Interrogar a guarnição', ef: { moral: -6, revelar: 2 }, eco: 'Cada um viu uma coisa. Só concordam numa: havia um véu.' },
      { nome: 'Descer e procurar a passagem', ef: { parar: 1, material: 12 }, eco: 'Achamos um cano de pedra lisa, mais velho que o reino, e um copo azul emborcado.' },
      { nome: 'Agradecer pela chuva', ef: { graca: 2, moral: -2 }, eco: 'O comandante chorou. Disse que era a poeira.' }] },

  /* Ato II */
  pastores: { titulo: 'Quem Come as Ovelhas', arte: 'casas/helstallion-castelo', fixa: true, quando: { ato: [2], depois: 6 },
    texto: 'Os pastores querem óleo e tochas para queimar os ninhos. Perderam trinta ovelhas. Olvir Helstallion pede um ano de prazo. Já perdeu dois dedos e está encantado.', opcoes: [
      { nome: 'Pagar as ovelhas', ef: { ouro: -250, graca: 1 }, NOVA_MECANICA: { marca: 'ninhos' }, eco: 'Fechado o acordo, toda ovelha que morre, até de velhice, foi um grifo.' },
      { nome: 'Queimar os ninhos baixos', ef: { moral: 8, graca: -2 }, NOVA_MECANICA: { marca: 'queimou' }, eco: 'Sobraram os do penhasco, onde óleo não chega. Olvir passou um mês sem falar com ninguém.' },
      { nome: 'Dar a colina aos Helstallion', ef: { graca: 3, moral: -8 }, NOVA_MECANICA: { marca: 'ninhos' }, eco: 'Os pastores souberam pelo escudo pregado na estalagem. A estalagem pegou fogo.' }] },

  asas: { titulo: 'O Céu Escolhe', arte: 'casas/helstallion-lorde', fixa: true, quando: { ato: [2, 3], depois: 6, marca: ['ninhos', 'queimou'] },
    texto: 'Unais, o filho de Olvir, quer voar. O grifo está na corrente há dois meses e não come. O pai manda soltar. O capitão lembra que soltar é jogar trezentas moedas para o alto.', opcoes: [
      { nome: 'Soltar', ef: { ouro: -100, parar: 1, tropas: { gri: 3 } }, NOVA_MECANICA: { marca: 'soltou' }, eco: 'Voou até virar um ponto. Unais esperou no penhasco. No terceiro dia, desceram três.' },
      { nome: 'Manter na corrente', ef: { tropas: { gri: 4 }, moral: -8 }, eco: 'Voa quando mandam e morde quando pode. Dois cavaleiros já trocaram de mão.' },
      { nome: 'Voltar aos hipogrifos', ef: { tropas: { cav: 6 }, graca: -2 }, eco: 'Hipogrifo obedece. Olvir assinou a ordem e rasgou a cópia.' }] },

  veu: { titulo: 'A Lanterna', arte: 'art/muralha-inverno', fixa: true, quando: { ato: [2], depois: 5 },
    texto: 'Terceiro dia de tempestade de areia, coluna perdida. Alguém de véu ergue uma lanterna e anda. Para, espera, anda de novo. O cabo quer saber se é socorro ou isca.', opcoes: [
      { nome: 'Seguir a lanterna', ef: { material: -10, moral: 10 }, eco: 'Ao amanhecer havia água e nenhuma lanterna. As carroças ficaram na areia.' },
      { nome: 'Amarrar todos na mesma corda e esperar', ef: { baixas: 5, graca: 2 }, eco: 'A tempestade passou. Contamos os homens pela corda. Sobrou corda.' },
      { nome: 'Agarrar quem segura a lanterna', ef: { moral: -8, revelar: 3 }, NOVA_MECANICA: { marca: 'agarrou' }, eco: 'Ficou na mão do cabo um fio com uma conta azul. A luz se apagou.' }] },

  escravos: { titulo: 'Os que Saíram do Túnel', arte: 'art/retirada', fixa: true, quando: { ato: [2, 3], depois: 8 },
    texto: 'Trezentos goblins de tornozelo ferido piscam para o sol de Teerac. A xamã os vendia para o fundo da terra. Não são do nosso povo. Já não são do dela.', opcoes: [
      { nome: 'Dar pão e abrir o caminho', ef: { ouro: -150, moral: 8, incursaoMaior: 20 }, NOVA_MECANICA: { marca: 'soltos' }, eco: 'Metade foi para as charnecas. A outra metade tinha família em Neidlig.' },
      { nome: 'Contratá-los como sapadores', ef: { material: 20, moral: -8 }, NOVA_MECANICA: { marca: 'sapadores' }, eco: 'Cavam melhor que nós e dormiam longe do fogo. Garrick foi comer com eles.' },
      { nome: 'Selar o túnel e seguir', ef: { graca: 2, moral: -5 }, NOVA_MECANICA: { marca: 'ficaram' }, eco: 'Sentaram na beira do lago para ver a coluna passar. Um deles contava as botas.' }] },

  piada: { titulo: 'Quantos Goblins', arte: 'art/guerreiro-solitario', quando: { ato: [2, 3] },
    texto: 'Quantos goblins são precisos para atravessar uma muralha? Cem: noventa e nove para o óleo fervente e um para cavar por baixo. O acampamento ri. O goblin preso também. Depois pede para contar a dele.', opcoes: [
      { nome: 'Deixar que ele conte', ef: { moral: 8, graca: -1 }, eco: 'Quantos humanos para tapar um buraco de goblin? Cem mil. Ninguém quis rir primeiro.' },
      { nome: 'Confiscar o pergaminho de piadas', ef: { moral: -3, graca: 2 }, eco: 'O sargento confiscou. O sargento tem a melhor coleção do regimento.' }] },

  fortalezas: { titulo: 'Duas Fortalezas', arte: 'art/queda-da-cidade', fixa: true, quando: { ato: [2], ano: 1457, antes: 9 },
    texto: 'Duas fortalezas pela metade viraram cascalho em duas manhãs. Morreram pedreiros, não soldados, e a lista de nomes ganhou uma coluna nova. Do dragão, não caiu uma escama.', opcoes: [
      { nome: 'Erguer mastros de cobre', ef: { ouro: -250, material: -10 }, NOVA_MECANICA: { marca: 'bobinas' }, eco: 'Dezesseis mastros em fila. Parecem varais. O cozinheiro pendurou as meias no terceiro.' },
      { nome: 'Recomeçar os muros', ef: { material: -20, graca: 3 }, eco: 'Pedra sobre pedra, com um olho no céu. Os pedreiros agora cantam baixo.' },
      { nome: 'Abandonar as obras', ef: { material: 15, moral: -10 }, eco: 'Levamos a pedra que prestava. Os pedreiros levaram os deles.' }] },

  isca: { titulo: 'A Posição Mais Fraca', arte: 'olivier/mapa', fixa: true, quando: { ato: [2], depois: 8, antes: 9 },
    texto: 'Um escrivão vende nossas rotas ao dragão. A Rainha sabe quem é e não o prendeu. Vai deixá-lo vender mais uma: no cerco, o ponto fraco é o de Marco Sorndrake. É verdade.', opcoes: [
      { nome: 'Contar à tropa', ef: { moral: -6, def: { v: 1, dias: 8 } }, NOVA_MECANICA: { marca: 'contou' }, eco: 'Dois pediram papel para escrever para casa. Os outros pediram emprestado.' },
      { nome: 'Contar só a Marco', ef: { graca: 3, moral: -3 }, eco: 'Marco ouviu até o fim. Só pediu que não contassem ao filho.' },
      { nome: 'Reforçar a linha às escondidas', ef: { ouro: -200, tropas: { gua: 6 }, moral: -4 }, eco: 'Chegaram de noite e cavaram sem tocha. O dragão esperou mais uma lua. Queimou outra coisa.' }],
    geral: { ysolda: 'Um escrivão vende nossas rotas ao dragão. A Rainha sabe quem é e não o prendeu. Vai deixá-lo vender mais uma: no cerco, o ponto fraco é o seu. É verdade.' },
    ecoGeral: { ysolda: [null, 'Você ouviu até o fim. Só pediu que não contassem ao seu filho.', null] } },

  brinde: { titulo: 'Quarenta Carroças', arte: 'casas/sorndrake-castelo', especial: true,
    texto: 'Um dragão cabe em quarenta carroças. Os homens querem beber. Os magos querem o fígado. O rapaz Sorndrake quer o coração, e pediu por favor.', opcoes: [
      { nome: 'Abrir os barris', ef: { ouro: -300, moral: 20 }, eco: 'Beberam os vivos e, por insistência dos anões, também os mortos.' },
      { nome: 'Estudar a carcaça', ef: { atqPerm: 1 }, eco: 'Nove dias de faca e tinta. Agora sabemos onde dói. Ele também não sabia.' },
      { nome: 'Vender as escamas', ef: { ouro: 400 }, eco: 'Tilverton comprou tudo. Um ano depois, vendia mais escamas do que um dragão tem.' }] },

  ovos: { titulo: 'Três Ovos', arte: 'casas/braelbane-castelo', fixa: true, quando: { ato: [3], depois: 9 },
    texto: 'No fundo do covil havia três ovos azuis, ainda mornos. Os caçadores querem quebrá-los. Os magos querem estudá-los. O cozinheiro fez uma pergunta e foi retirado da tenda.', opcoes: [
      { nome: 'Quebrar', ef: { moral: 6, graca: -2 }, eco: 'Regard Warblade fez isso sozinho e não quis beber depois.' },
      { nome: 'Entregar aos Magos de Guerra', ef: { graca: 4, moral: -6 }, eco: 'Saíram de noite, numa caixa de chumbo. O recibo diz louça.' },
      { nome: 'Mandar para o fundo do deserto', ef: { ouro: -150, revelar: 2 }, eco: 'Os Braelbane os deixaram na areia negra. Hassan disse que o deserto decide.' }] },

  /* Ato III */
  rashemen: { titulo: 'Os Homens de Rashemen', arte: 'art/cavaleiro-moinho', quando: { ato: [3], ano: 1458 },
    texto: 'Tratado é tratado: mandamos um contingente e recebemos um pelotão. Vieram de longe, com arcos curtos, um urso manso e a opinião de que o nosso inverno é outono.', opcoes: [
      { nome: 'Misturá-los às companhias', ef: { ouro: -120, tropas: { arq: 14 } }, eco: 'Yurislav ensina a soltar a flecha junto com o ar. Os nossos já reclamam em duas línguas.' },
      { nome: 'Mantê-los juntos, na frente', ef: { atq: { v: 1, dias: 8 }, moral: -4 }, eco: 'Lutam como um homem só. Conversam com os nossos como se fossem dois.' },
      { nome: 'Pedir que ensinem o que sabem de magia', ef: { vigorMax: 5, parar: 1 }, eco: 'Trinta anos contra Thay. Ensinaram a reconhecer um mago pelo sapato.' }] },

  carta: { titulo: 'A Carta sem Assinatura', arte: 'olivier/trono', fixa: true, quando: { ato: [3], sem: ['socorreu', 'cavalaria', 'confiou'] },
    texto: 'Sete lordes pedem um regente de guerra, humano e com pressa. Falta um nome na carta: o seu. A letra é de Vayle. O argumento é bom: ela tem setenta anos, parece trinta e pode esperar. Nós, não.', opcoes: [
      { nome: 'Queimar a carta', ef: { moral: 4, ouro: -150 }, eco: 'A Rainha entrou logo depois e perguntou quem cozinhava papel.' },
      { nome: 'Levá-la à Rainha', ef: { graca: 4, moral: -6 }, NOVA_MECANICA: { marca: 'entregou' }, eco: 'Ela leu, dobrou e guardou. “O verso serve para listas.”' },
      { nome: 'Guardar e não responder', ef: { tropas: { cav: 5 }, graca: -3 }, eco: 'Quem cala recebe cavalos. Chegaram cinco, com laço.' }],
    ecoMarca: { 'bebeu-vayle': 'Na margem, a mesma letra: conto com quem já ergueu a taça.' } },

  barra: { titulo: 'A Barra', arte: 'olivier/neve', fixa: true, quando: { ato: [3], ano: 1458, inverno: true },
    texto: 'Gigantes e mercenários pagos por Sembia caíram sobre o forte dos depósitos, a leste. O aríete partiu a tranca do portão. Sor Orlan Vayle mandou recuar. O sargento Garrick mandou Sor Orlan dormir.', opcoes: [
      { nome: 'Marchar em socorro', ef: { parar: 2, moral: 12, tropas: { lan: 6 } }, NOVA_MECANICA: { marca: 'socorreu' }, eco: 'Seis horas com a viga nos ombros. Eram cinco homens, e nenhum conseguia sentar.', ecoSe: { 'tobin-ponte': 'Seis horas com a viga nos ombros. Eram cinco. Um tinha um apito: Tobin Marl.' } },
      { nome: 'Mandar só a cavalaria', ef: { tropas: { cav: -4 }, moral: 6 }, NOVA_MECANICA: { marca: 'cavalaria' }, eco: 'Chegaram a tempo de abrir o portão pelo lado de fora. Quatro selas voltaram vazias.' },
      { nome: 'Confiar no sargento e seguir', ef: { material: -15, moral: -6, atq: { v: 1, dias: 6 } }, NOVA_MECANICA: { marca: 'confiou' }, eco: 'Aguentaram. Perguntaram por nós. Garrick disse que tínhamos pressa.' }] },

  nomes: { titulo: 'Os Nomes na Neve', arte: 'olivier/neve', fixa: true, quando: { ato: [2, 3], inverno: true, baixas: true },
    texto: 'A Rainha lê os nomes dos mortos no pátio, de pé, na neve. A lista passou de uma página. Vayle comenta que um rei mandaria um arauto. Ela não levanta os olhos.',
    textoSe: { marca: ['socorreu', 'cavalaria', 'confiou'], texto: 'A Rainha lê os nomes dos mortos no pátio, de pé, na neve. A lista passou de uma página. Um oficial novo comenta que um rei mandaria um arauto. Ela não levanta os olhos.' }, opcoes: [
      { nome: 'Ficar até o último nome', ef: { parar: 1, moral: 15 }, NOVA_MECANICA: { marca: 'ficou' }, eco: '“Vou viver mais do que todos vocês”, ela disse no fim. “Alguém tem de lembrar.”' },
      { nome: 'Mandar os homens dormir', ef: { moral: 5, vigor: 10 }, eco: 'Ficaram ela, o escrivão e um cão. Ela leu até o fim.' },
      { nome: 'Pedir que leia só os de hoje', ef: { moral: -5, atq: { v: 1, dias: 6 } }, eco: 'Ela leu só os de hoje. No dia seguinte, recomeçou do primeiro.' }] },

  portal: { titulo: 'A Luz Debaixo da Pedra', arte: 'casas/rowanmantle-castelo', quando: { ato: [3], depois: 11 },
    texto: 'O arco responde quando alguém canta perto. Os magos querem um mês com ele. Lady Margareth escreve de Tilverton: a família dela fecha essas coisas há gerações e nunca se arrependeu.', opcoes: [
      { nome: 'Dar um mês aos magos', ef: { vigorMax: 10, incursaoMaior: 20 }, tardio: true, eco: 'Aprenderam muito. Um deles ainda responde em outra língua quando dorme.' },
      { nome: 'Lacrar hoje', ef: { graca: 3 }, eco: 'Chumbo, sal e uma oração de Helm. A luz continuou por baixo, como a de quem lê escondido.' },
      { nome: 'Pôr o arco abaixo', ef: { material: 18, moral: -6 }, eco: 'Levamos as pedras da escada. O arco nos custou onze marretas e ganhou um risco.' }] },

  linha: { titulo: 'Um Nome Escrito', arte: 'casas/misrim-castelo', fixa: true, quando: { ato: [3], depois: 10 },
    texto: 'Debor Misrim, a do véu, levou uma flecha guiando nossa coluna. O povo dela veio buscá-la e pede uma coisa só: não entrar no livro. A Rainha quer saber a quem agradecer.', opcoes: [
      { nome: 'Escrever o nome', ef: { graca: 5, moral: 4 }, NOVA_MECANICA: { marca: 'escrito', cerco: 'sem-agua' }, eco: 'A Rainha leu e raspou a linha com a faca. Tarde demais: os poços já não estavam lá.' },
      { nome: 'Deixar a linha em branco', ef: { graca: -2, moral: 5 }, NOVA_MECANICA: { cerco: 'agua' }, eco: 'Ficou só a data. A velha tocou o papel com o dedo molhado e foi embora.' },
      { nome: 'Escrever que choveu', ef: { graca: 1, moral: -3 }, NOVA_MECANICA: { marca: 'choveu', cerco: 'agua' }, eco: 'Nome: em branco. Motivo: chuva. Em três vales onde não chove. Os eruditos ainda discutem.' }],
    ecoMarca: { agarrou: 'Antes de ir, Debor estendeu a mão ao cabo. Ele devolveu a conta azul.', espiou: 'Antes de ir, Debor perguntou à sentinela pelo cobertor.', oferta: 'Antes de ir, a velha devolveu o nosso saco de sal. Estava cheio.', bebeu: 'Antes de ir, a velha deu ao cabo um copo azul. Disse que era para devolver.' } },

  proposta: { titulo: 'Os Termos do Rei', arte: 'art/vilao-horda', fixa: true, quando: { ato: [3], depois: 12, antes: 13 },
    texto: 'Srubaash escreve em cormyriano correto. Fica com Neidlig e as charnecas, abre a estrada e devolve os prisioneiros. Os escravos ficam. Assina rei. A Rainha pergunta o que você faria.', opcoes: [
      { nome: 'Aceitar, com uma emenda: os escravos também', ef: { tropas: { lan: 12 }, moral: -4 }, NOVA_MECANICA: { marca: 'emenda' }, eco: 'Ele devolveu doze lanceiros e a emenda, riscada. A caligrafia era melhor que a nossa.' },
      { nome: 'Recusar', ef: { moral: 5, incursaoMaior: 20 }, eco: 'Ele mandou a conta do inverno, com juros.' },
      { nome: 'Negociar para ganhar tempo', ef: { emboscada: 1, moral: -6 }, NOVA_MECANICA: { marca: 'enganou' }, eco: 'Enquanto os escribas discutiam vírgulas, abrimos a terceira vala. Não contamos isso aos recrutas.' }],
    ecoMarca: { recibo: 'No fim da carta, ele agradece o pedágio pago em dia. É o único de nós que ele chama de senhor.', 'cobrador-preso': 'No fim da carta, ele pergunta pelo velho do livro-caixa. Quer saber se está comendo.' } },

  chama: { titulo: 'Última Fogueira', arte: 'art/muralha-inverno', especial: true,
    texto: 'Ninguém acendeu o fogo esta noite. A Rainha senta num barril de pregos, pega a pederneira e erra três vezes. Um lanceiro ri. É a primeira risada em um mês.', opcoes: [
      { nome: 'Abrir o que sobrou do vinho', ef: { ouroPct: -50, moralFixa: 25 }, eco: 'Pegou na quarta. Ela não disse nada, e ninguém esqueceu.' },
      { nome: 'Deixar apagar', ef: {}, eco: 'O barril ficou lá, com a marca de quem sentou.' }] }
};

/* ---------- Casas: a página de 1522 ----------
   Usa as pinturas, retratos e bandeiras de assets/casas. Aparece ao tomar o lugar ("sessenta anos depois") e de novo na montagem final.
   misrim fica guardada: só aparece depois da carta "linha". seGeneral: quando o avô ou o pai desse lorde comanda. */
const CASAS = {
  indesm: { nome: 'Indesm', lorde: 'Sereth Indesm', sede: 'Castelo Hawkhar', lema: 'We Watch Through Storms', fala: 'Esta casa deu de comer a um exército. Ainda chegam cartas de agradecimento. E algumas dívidas.' },
  hammerfalling: { nome: 'Hammerfalling', lorde: 'Dain Hammerfalling', sede: 'Bottomstone Keep', lema: 'Crafting Our Destiny', fala: 'Cavamos onde os outros só viam pedra. Achamos pedra. Boa pedra.' },
  rowanmantle: { nome: 'Rowanmantle', lorde: 'Eleno Rowanmantle', sede: 'Castelo Whitepetal', lema: 'True to the End', fala: 'Minha avó diz que cidade se ganha com jantares. Ela jantou muito.' },
  misrim: { nome: 'Misrim', lorde: 'Zahira Misrim', sede: 'Halfhap', lema: 'We Endure the Time', fala: 'Os seus avós chegaram com sede. Os meus acharam melhor não fazer perguntas.', NOVA_MECANICA: { aguarda: 'linha' } },
  downshield: { nome: 'Downshield', lorde: 'Farid Downshield', sede: 'Castelo de Darkenshield', lema: 'We Never Break', fala: 'A tranca do portão ainda é a do meu avô. Nunca precisou ser trocada.', seGeneral: 'Meu avô tomou esta torre e não soube mais ir embora. Eu também não.' },
  helstallion: { nome: 'Helstallion', lorde: 'Aric Helstallion', sede: 'Griffon Roost', lema: 'Born to the Heights', fala: 'Meu pai chamava o grifo dele de senhor. O grifo achava justo.' },
  sorndrake: { nome: 'Sorndrake', lorde: 'Korlys Sorndrake', sede: 'Stormwatch Keep', lema: 'Lightning Remembers All', fala: 'Derrubei a vila e fiquei com um barco. A xamã sabia o que fazia. Não encostem no cobre.', seGeneral: 'Meu pai ganhou esta ilha. Passou a vida dizendo que era úmida.' },
  braelbane: { nome: 'Braelbane', lorde: 'Saahir al-Ghani Braelbane', sede: 'Sandwatch', lema: 'Steel and Blood, Sand and Wind', fala: 'Meu pai entrou aqui com vinte e três anos. Dizia que o deserto julgou. Nunca disse a favor de quem.', seGeneral: 'Meu pai comandou neste pátio. Em casa, ele só falava dos poços.' }
};

/* ---------- Comandantes inimigos ---------- */
const COMANDANTES = {
  4: { tipo: 'sus', nome: 'Idrel Kront, intendente', passiva: 'Contrato Assinado', texto: 'Magos Zhentarim e Hobgoblins têm +1 de Ataque.', mods: { atqTipo: { sus: 1, mid: 1 } },
    falas: { entrada: 'A estrada está fechada por contrato. Aqui, cada um honra a sua assinatura.', meio: 'Isto não estava no orçamento.', derrota: 'Anotem: perda total. O cavalo branco também era meu.' } },
  9: { tipo: 'ara', nome: 'Ghondalaath', passiva: 'Dono do Céu', texto: 'O seu exército luta com 1 a menos de moral.', mods: { moralInimiga: -1 },
    falas: { entrada: 'Cheiro de mula, de medo e de cobre. Duas dessas coisas eu conheço.', meio: 'Onde está o meu trovão?', derrota: '', derrotaNarrador: 'Ele não disse nada. Os poetas corrigiram isso depois.' } },
  11: { tipo: 'sus', nome: 'Idrel Kront, em atraso', passiva: 'Prazo Vencido', texto: 'Magos Zhentarim e Hobgoblins têm +1 de Defesa.', mods: { defTipo: { sus: 1, mid: 1 } },
    falas: { entrada: 'De novo a sua coluna. Eu cobro por reincidência.', meio: 'Fechem o arco! Não, comigo deste lado não!', derrota: 'O livro fica. É a única coisa aqui que vale o que custou.' } },
  13: { tipo: 'sru', nome: 'Rei Srubaash', passiva: 'Guarda do Pátio', texto: 'Goblins, orcs e hobgoblins têm +1 de Defesa enquanto o rei comanda.', mods: { defTipo: { ras: 1, cus: 1, car: 1, mid: 1 } },
    falas: { entrada: 'Quarenta anos neste pátio, general. Quem está batendo na porta de quem?', entradaSe: { enganou: 'Gostei das suas vírgulas, general. Vi a vala crescer entre uma e outra.', emenda: 'Li a sua emenda, general. Era justa. Por isso eu não podia assinar.' }, meio: 'Toquem! Que Hlundadim ouça quem ainda cobra a estrada!', derrota: 'Contem direito os mortos. Vai faltar um.' } }
};

/* ---------- Conselhos, decretos, pedidos ---------- */
const CONSELHOS = {
  1: { titulo: 'A Ponte Está de Pé', arte: 'casas/misrim-castelo', opcoes: [
    { id: 'guerra', nome: 'Quem atravessa primeiro: as levas', icone: 'recrutas', texto: '+15% de recrutas a cada leva, em todos os edifícios.' },
    { id: 'logistica', nome: 'Quem atravessa primeiro: as carroças', icone: 'logistica', texto: 'Obras custam 20% menos.' }] },
  2: { titulo: 'O Couro do Dragão', arte: 'casas/sorndrake-castelo', opcoes: [
    { id: 'aco', nome: 'Escamas nos escudos', icone: 'armadura', texto: '+1 de Defesa para todos os exércitos.' },
    { id: 'luz', nome: 'Couro nas tendas dos feridos', icone: 'hospital', texto: '+10 pontos de baixas recuperadas após vitórias.' }] }
};

const RECURSOS = {
  ouro: { nome: 'Ouro' }, material: { nome: 'Material' }, moral: { nome: 'moral' },
  graca: { nome: 'Favor', dica: 'Favor da Coroa. A Rainha está no acampamento e atende a quem segura a fronteira.' }
};

const BENCAOS = {
  vigor: { nome: 'Uma Noite de Sono', icone: 'energia', graca: 2, texto: '+10 de Vigor ao general selecionado.', fala: 'Durma. Eu fico com a guarda.' },
  moral: { nome: 'Lugar na Fogueira', icone: 'moral', graca: 3, texto: '+10 de moral.', fala: 'Tem lugar?' },
  obra: { nome: 'Sapadores da Coroa', icone: 'oficina', graca: 4, texto: 'Conclui a obra atual.', fala: 'São emprestados. Quero todos de volta.' },
  sentinelas: { nome: 'A Ordem de Ferro', icone: 'luz-sagrada', graca: 6, texto: '3 Companheiras de Ferro se apresentam ao exército selecionado.', fala: 'São minhas amigas. Lembre disso ao dar a ordem.' }
};

const DECRETOS = {
  celeiros: { nome: 'Mesa Posta', icone: 'moral', no: 0, dias: 7, custo: { ouro: 150 }, texto: '+2 de moral por mês. Harun abre a cozinha para a tropa.', mods: { moral: 2 } },
  turno: { nome: 'Turno dos Anões', icone: 'oficina', no: 1, dias: 7, custo: { ouro: 100 }, texto: 'Obras custam 25% menos. O barulho é de graça.', mods: { obra: 0.75 } },
  pedagio: { nome: 'Feira dos Currais', icone: 'ouro', no: 3, dias: 10, custo: { moral: 8 }, texto: '+25% de renda de Ouro. Tilverton vende para nós, ao preço de quem não nos deve nada.', mods: { ouro: 25 } },
  cisternas: { nome: 'Água de Halfhap', icone: 'hospital', no: 4, dias: 7, custo: { graca: 2 }, texto: 'Mais 10% das baixas voltam depois de cada vitória. Ninguém pergunta quem enche a cisterna.', mods: { enfermaria: 10 } },
  ronda: { nome: 'Vigília da Torre Negra', icone: 'escudo-magico', no: 5, dias: 7, custo: { ouro: 250 }, texto: '+1 de Defesa em todas as batalhas. Desta vez, quem passar por perto vai parar.', mods: { def: 1 } },
  mensageiros: { nome: 'Correio de Hipogrifos', icone: 'recrutas', no: 6, dias: 10, custo: { graca: 3 }, texto: '+20% de recrutas na próxima leva.', mods: { recrutas: 20 } }
};

/* ---------- Atos ----------
   minimo: data mais cedo em que o ato começa. Quem chega antes passa o tempo nos quartéis, e o calendário salta (ver CALENDARIO).
   virada: aparece uma vez, ao tomar o lugar "no". saida: depois de vencer o chefe. voz: narrador (Korlys, 82), salvo indicação. */
const ATOS = {
  1: { nome: 'A Sede', titulo: 'Ato I: A Sede', regiao: 1, chefe: 4, minimo: { mes: 3, ano: 1455 }, pintura: 'olivier/mapa',
    entrada: [
      { texto: 'Com ponte, são quatro dias até Halfhap. Sem ponte, é quase um ano: pelos Picos, pela cratera, chegando por trás. A Rainha fez a conta da água e a conta da estrada. Não fechavam. Mandou marchar.' },
      { quem: 'Rainha Olivier Phelles', fala: 'Não me tragam quantos matamos. Tragam quantos voltaram.' }],
    virada: { no: 2, texto: 'Da borda da cratera se vê Halfhap. Há fumaça de cozinha. Fumaça de cozinha quer dizer gente, e Mirtul já passou faz tempo.' },
    saida: [
      { texto: 'Rompemos o cerco de madrugada e contamos os vivos na muralha. Eram mais do que a água permitia. A cisterna estava cheia, e ninguém ali queria falar de água.' },
      { quem: 'Rainha Olivier Phelles', fala: 'Então não perguntem. Bebam. E anotem que eu quero saber a quem devo.' },
      { texto: 'Um sargento chamado Garrick refez a ponte de Hawkhar em vinte dias. Pediram que falasse na inauguração. Ele olhou para a fila de carroças e disse: “Podem passar.”' }] },
  2: { nome: 'O Céu', titulo: 'Ato II: O Céu', regiao: 2, chefe: 9, minimo: { mes: 3, ano: 1456 }, minimoChefe: { mes: 9, ano: 1457 }, pintura: 'casas/sorndrake-castelo',
    entrada: [
      { texto: 'Com a ponte de pé, os comboios voltaram a andar. Vista de cima, uma fila de carroças parece um colar. Ghondalaath gostava de colares.' },
      { texto: 'Meu pai caçava aquele dragão num caderno, havia trinta anos. Eu ia fazer dezesseis e achava que caderno resolvia.' }],
    virada: { no: 8, texto: 'A Rainha espalhou os caçadores da Shieldmark num círculo em volta do covil: Ambrival, Blackwyrm, Wintercoat, Muscalian, Orthwood. E nós, no pedaço que sobrou.' },
    saida: [
      { texto: 'Ele veio pelo nosso pedaço. Soltou a tempestade, e a tempestade foi para o cobre. Nunca mais ouvi um silêncio como aquele: um dragão sem entender. Aí todo mundo correu para a frente. Eu também, sem querer.', seSem: 'bobinas', textoSem: 'Ele veio pelo nosso pedaço. Eu tinha três bobinas em vez de dezesseis. Seguraram o primeiro raio, e meu pai segurou o resto. Durou a tarde inteira. Quando ele caiu, ninguém gritou. Ninguém tinha fôlego.' },
      { texto: 'Nos livros, o comandante daquele dia sou eu. Eu tinha dezessete anos. Eu carregava cobre. O comandante era o meu pai.' },
      { quem: 'Rainha Olivier Phelles', fala: 'Duas fortalezas, noventa carroças, um dragão. Tragam a lista. Quero ler antes da festa.' }] },
  3: { nome: 'A Conta', titulo: 'Ato III: A Conta', regiao: 3, chefe: 13, minimo: { mes: 3, ano: 1458 }, minimoFim: { mes: 9, ano: 1460 }, pintura: 'casas/braelbane-castelo',
    entrada: [
      { texto: 'Faltava o rei. Srubaash cobrava pedágio naquela estrada desde antes de eu nascer, e mandava recibo.' },
      { texto: 'Na nossa língua, conta é a dívida, é a soma e é a pedra azul no fio. Naqueles três anos foi as três coisas.' }],
    virada: { no: 12, texto: 'Hassan Braelbane abriu a primeira vala a quinhentos passos da muralha. Os goblins vieram assistir. Um deles trouxe cadeira.' },
    saida: [
      { texto: 'Lutamos quarto por quarto, dentro de uma casa só. Quando os tambores pararam, contamos os mortos do Pátio do Rei. Contamos de novo. Faltava um.' },
      { quem: 'Emir Hassan Braelbane', fala: 'Procurem até anoitecer. Depois, fechem os poços fundos e não digam que procuraram.' }] }
};

/* Falas curtas de Olivier, fora das cartas. Uma por vez, com intervalo de pelo menos 6 meses. */
const FALAS = {
  olivier: {
    primeiraVitoria: ['Bom. Quantos voltaram?'],
    derrota: ['Quem mandou avançar? Eu. Então a carta às famílias é minha.', 'Descansem dois dias. No terceiro, me digam o que faltou.'],
    muitasBaixas: ['Você tomou a colina. Agora me diga o nome de quem ficou nela.', 'Vencemos. Não usem essa palavra perto da enfermaria.'],
    semBaixas: ['Lista vazia. Vou emoldurar.'],
    incursaoVencida: ['Voltaram pela mesma estrada? Então a estrada já é nossa.'],
    lugarPerdido: ['Terra não se toma. Se guarda. Voltem lá.'],
    inverno: ['Contem os cobertores antes das espadas.'],
    marchaParada: ['Exército parado come o dobro e pensa o triplo.'],
    vespera: ['Amanhã muita gente vai morrer, e uma parte vai ser decisão minha. Durmam o que puderem.']
  },
  garrick: { ponte: ['Podem passar.'], recruta: ['Joelho mole, escudo firme, boca fechada. O resto é conversa de lorde.'], barra: ['Ninguém larga. Quando bater, dobra o joelho. O chão aguenta mais que nós.'] },
  margareth: { cidadeLivre: ['Tilverton aceita a sua ajuda, o seu ouro e o seu vinho. A sua bandeira, eu guardo aqui na gaveta.'], cartas: ['Ganhei a rua do mercado. Perdi a do templo. Mandem mais queijo.'] },
  harun: { jantar: ['Um general com fome escuta mal. Sente-se.'], base: ['Nenhum desastre chega sem aviso. Este, por exemplo, mandou a conta antes.'] },
  hassan: { poco: ['Vocês chamam de deserto o que não sabem ler.'], cerco: ['Cerco é paciência com pá.'] },
  erina: { portao: ['Três anos sem estrada. Os cães já estavam me contando histórias.'], tunel: ['Um cão não erra o inimigo. Erra a hora de voltar.'] },
  tobin: { fuga: ['Eu só queria ver se o telhado tinha sido consertado.'], barra: ['O apito é para quando eu cansar. Ainda não apitei.'] },
  vayle: { brinde: ['À nossa rainha de passagem. Ela não se cansa do trono. Nós é que nos cansamos.'], carta: ['Ela pode esperar. É esse o problema, general. Nós, não.'] },
  olvir: { dedos: ['Perdi dois dedos. Ele me olhou nos olhos antes. Hipogrifo nenhum faz isso.'] },
  unais: { corrente: ['Ele não come porque está preso. Eu também não comeria.'] },
  yurislav: { inverno: ['Isto é inverno? Ninguém morreu dele ainda.'], arco: ['Solte o ar. A flecha vai junto.'] },
  regard: { chegada: ['Quatro mil machados, Majestade. A lenha é por sua conta.'], gigantes: ['Eles eram grandes. Agora são compridos.'] },
  debor: { nome: ['A água não tem dono. Tem quem saiba o caminho.'], despedida: ['Não me procure. Quando tiver sede, pare e fique quieto.'] },
  mahin: { pedido: ['Um nome escrito é um poço marcado.'], cerco: ['Água, a gente dá. Tirar, não. Nem deles.'] }
};

/* ---------- Calendário de Harptos: 1 turno = 1 mês ---------- */
const CALENDARIO = {
  inicio: { mes: 3, ano: 1455 },
  meses: [
    { nome: 'Hammer', estacao: 'inverno', texto: 'A água congela no balde. Fica mais fácil de carregar.' },
    { nome: 'Alturiak', estacao: 'inverno', texto: 'Neve nos Storm Horns. O vento traz para cá só a parte ruim.' },
    { nome: 'Ches', estacao: 'primavera', texto: 'Chega a leva de Arabel. Metade nunca viu uma pedra deste tamanho.', leva: true },
    { nome: 'Tarsakh', estacao: 'primavera', texto: 'Uma chuva, uma só. Por três dias, as pedras têm flor.' },
    { nome: 'Mirtul', estacao: 'primavera', texto: 'A poeira volta. O pão, dizem, vem vindo.' },
    { nome: 'Kythorn', estacao: 'verao', texto: 'Dias compridos. O inimigo também aproveita.' },
    { nome: 'Flamerule', estacao: 'verao', texto: 'O elmo queima a mão. A mão queima tudo.' },
    { nome: 'Eleasis', estacao: 'verao', texto: 'Céu cor de cobre a dezena inteira. Os magos dizem que é normal. Não olham para cima.' },
    { nome: 'Eleint', estacao: 'outono', texto: 'Leva de outono. Vieram os que colheram e os que não tiveram o que colher.', leva: true },
    { nome: 'Marpenoth', estacao: 'outono', texto: 'Os orcs descem para as vilas. A colheita deles falhou de novo.' },
    { nome: 'Uktar', estacao: 'outono', texto: 'Remendar botas, afiar pás, escrever para casa.' },
    { nome: 'Nightal', estacao: 'inverno', texto: 'O ano acaba. O livro dos nomes, não.' }],
  anos: {
    1455: 'O ano em que Cem Mil Soldados descobriram que havia uma só ponte.', 1456: 'O ano do comboio.', 1457: 'O ano do cobre.',
    1458: 'O ano da barra.', 1459: 'O ano da vala.', 1460: 'O ano da conta.' },
  salto: { titulo: 'Quartéis de Inverno', texto: 'A coluna foi mais rápida que o calendário. {meses} de quartel: remendo, latrina, carta para casa. A guerra continua em {mes} de {ano}.' },
  atraso: 'Nos livros está {ano}. Os livros são pontuais. Nós, nem sempre.'
};

/* ---------- Cerco de Neidlig (mecânica nova 5): textos ---------- */
const CERCO = {
  botao: 'Cavar mais um mês', dica: 'Cada mês de cerco enfraquece a guarnição e cansa a tropa. O assalto pode ser dado a qualquer momento.',
  comandante: 'O cerco é dos Braelbane: Hassan manda nas valas, e a sua coluna entra pelo portão.',
  meses: [
    'Primeira vala. Srubaash mandou cumprimentar pelo prumo.',
    'Segunda vala. À noite, eles cavam ao encontro da nossa. De manhã, cada lado nega.',
    'Os tambores tocam do pôr do sol à madrugada. Já sabemos a letra.',
    'Os cães de Lady Erina acharam uma boca de túnel. Um cão não voltou. Ela perguntou o nome do soldado que ia com ele. Sabia o do cão.',
    'Na muralha apareceu uma criança goblin com uma pipa. Ninguém atirou. Ninguém deu a ordem de não atirar.',
    'Sexta vala, a cem passos. Dá para ouvir o cozinheiro deles reclamar do pão.'],
  agua: 'A vala amanheceu molhada. No fim da dezena, corria. Pedimos aos do véu que secassem os poços da cidadela. A velha Mahin disse que água se dá. Tirar, não.',
  semAgua: 'Cada odre vem de Teerac, a nove dias daqui. Bebemos com hora marcada. Os do véu não voltaram, e sabemos por quê.',
  sapadores: 'Os goblins de Teerac cavam a vala mais funda. Conhecem estes túneis: ajudaram a abri-los, de corrente no pé.',
  assalto: 'Hassan apontou o portão, que nunca teve folha. “Quarenta anos aberto”, disse. “Entrem com educação.”'
};

/* ---------- Epílogo: 1522 ---------- */
const EPILOGOS = {
  titulo: 'Sessenta anos depois',
  lugares: {
    0: { nome: 'Hawkhar', casa: 'indesm', texto: 'Cidade de porto e de conversa. Sereth Indesm recebe bem e escuta melhor. Os banhos continuam quentes.' },
    1: { nome: 'Bottomstone', casa: 'hammerfalling', texto: 'Os anões Hammerfalling chegaram em 1490 e cavaram a cidade que o pintor mostra. Em 1455 havia só a água caindo. Ela continua. Eles puseram uma roda embaixo.' },
    2: { nome: 'Black Crater', casa: null, texto: 'Três homens, um sino e a melhor vista da estrada. A lenha chega todo mês. Mandei conferir.' },
    3: { nome: 'Tilverton', casa: 'rowanmantle', texto: 'Cormyr levou quarenta anos para ouvir um sim. Lady Margareth estava na sala das duas vezes: quando disseram não e quando disseram sim.' },
    4: { nome: 'Everflow', casa: 'misrim', texto: 'Em volta do velho forte cresceu uma cidade de fontes e pátios verdes. Os Misrim governam aqui. Em 1455 eles já estavam por perto. Quem bebeu sabe.', NOVA_MECANICA: { aguarda: 'linha' } },
    5: { nome: 'Darkenshield', casa: 'downshield', texto: 'Reerguida pedra por pedra. Todo senhor novo passa uma noite sozinho na torre velha. Se dormir, serve.' },
    6: { nome: 'Griffon Hill', casa: 'helstallion', texto: 'O maior criadouro de grifos do reino. Ainda há pastores. Ainda há a estalagem. Ainda guardam as tábuas prontas.' },
    7: { nome: 'Gnoll Pass', casa: null, texto: 'Castle Crag ficou pronto em 1461 e guarda o passo até hoje. O portão norte abre toda manhã. A dobradiça continua gritando. Ninguém tem coragem de pôr óleo.' },
    8: { nome: 'Teerac Citadel', casa: 'sorndrake', texto: 'Minha casa. Muralha cinza, ponte de pedra, lago em volta. Alguns túneis foram lacrados. Os outros têm guarda.' },
    9: { nome: 'O Covil', casa: null, texto: 'Nada cresce ali. Ao meio-dia, o vidro brilha. Em Tilverton vendem os cacos como lágrima de dragão. Ele não chorou. Eu estava lá.' },
    10: { nome: 'Wyvernwatch', casa: null, texto: 'Os Huntingdown continuam na torre, com os cães. Lorde Roffelos não desce para festas. Manda dizer que está olhando para o norte.' },
    11: { nome: 'O Arco', casa: null, texto: 'Os Rowanmantle renovam o lacre: um sacerdote de Helm e um mago da casa, juntos. A luz diminuiu um dedo em sessenta anos. Eu medi.' },
    12: { nome: 'Startop Peak', casa: null, texto: 'Quem passa deixa uma pedra no alto. O monte já é mais alto que o pico. Um cartógrafo reclamou por escrito.' },
    13: { nome: 'Cidadela de Neidlig', casa: 'braelbane', texto: 'Dos Braelbane, com poços, tendas e portão aberto para as caravanas. Nas noites sem lua, os guardas conversam mais alto.' }
  },
  /* se: marca exigida; sem "se", vale sempre. A primeira que servir, em cada grupo. */
  pessoas: {
    garrick: [{ texto: 'Sor Garrick Battlebar, primeiro senhor de Ironhammer Keep. Os ombros nunca voltaram para o lugar. Ele dizia que o lugar é que tinha saído.' }],
    tobin: [
      { se: 'tobin-ponte', texto: 'Tobin Marl segurou a viga com Garrick e abriu uma hospedaria em Arabel. Fechava a porta ele mesmo, toda noite. Não deixava ninguém ajudar.' },
      { se: 'tobin-perdao', texto: 'Tobin Marl serviu até o fim e voltou inteiro. É mais raro do que parece.' },
      { se: 'tobin-casa', texto: 'Tobin Marl foi para casa em 1455. Não está no livro. Ponho o nome dele aqui, já que ninguém mais vai pôr.' }],
    vayle: [{ texto: 'Sor Orlan Vayle voltou para as Crownlands com o queixo torto e escreveu memórias. Nelas, quem segura a viga é ele.' }],
    regard: [{ texto: 'Regard Warblade ainda está vivo. Perguntei o que ele lembra da Marcha. Disse que a comida era ruim e a companhia, boa. Depois disse os nomes.' }],
    rashemen: [{ texto: 'Alguns homens de Rashemen ficaram. Os netos atiram do mesmo jeito e também acham graça do nosso inverno.' }],
    unais: [
      { se: 'soltou', texto: 'Unais Helstallion voou quarenta anos com o mesmo grifo. Nunca lhe deu nome. Dizia que não tinha sido apresentado.' },
      { texto: 'Unais Helstallion foi o primeiro senhor de Griffon Hill. Aprendeu tarde a soltar a corrente. Depois ensinou os filhos a começar por aí.' }],
    kront: [{ texto: 'O livro de contas de Idrel Kront fechou certo até o último cobre. Estava tudo lá: as armas de Srubaash, as rotas do dragão, a nossa ponte. Última linha: despesas de viagem.' }],
    srubaash: [
      { se: 'recibo', texto: 'Nunca achamos Srubaash. Achamos um cobre no trono, em cima do nosso recibo. O troco do pedágio até Neidlig.' },
      { se: 'bota', texto: 'Nunca achamos Srubaash. No trono havia uma bota velha, engraxada. Era a nossa. Continuava sem o par.' },
      { texto: 'Nunca achamos Srubaash. Em 1515, um orc preso jurou que ele volta. Mandei perguntar se vem com recibo.' }],
    goblins: [
      { se: 'sapadores', texto: 'Os sapadores de Teerac receberam soldo igual e baixa com carta. Quarenta e um cavaram comigo os alicerces. Uma neta deles ainda conserta as minhas comportas.' },
      { se: 'soltos', texto: 'Dos goblins que soltamos em Teerac, uma parte lutou contra nós em Neidlig. Uma parte atravessou a charneca e plantou nabo. Os nabos são bons.' },
      { se: 'ficaram', texto: 'Os goblins que deixamos na beira do lago ainda estavam lá quando minha família chegou. Tinham plantado. Pedi licença para construir. Riram de mim em goblin, e disseram que sim.' }],
    voz: [{ texto: 'As tribos do pico obedeciam a uma voz de fogo que nenhum preso tinha visto. Anotei em 1459. A nota continua aqui, se alguém quiser ler.' }],
    debor: [
      { se: 'escrito', texto: 'Debor Misrim voltou a Halfhap trinta anos depois. Perguntou se a linha tinha sido apagada. Mostraram a página. Só então aceitou água.' },
      { texto: 'Debor Misrim envelheceu perto de Halfhap e teve uma filha chamada Zahira. O ombro doía quando ia chover. Quase nunca doía.' }],
    olivier: [{ texto: 'Olivier Phelles reinou cinquenta e cinco anos. Em 1505 passou a coroa e foi cuidar do povo da mãe dela. Levou a lista dos nomes.' }]
  },
  /* Montagem da vitória, na ordem. {baixas}: est.baixas. {noites}: uma noite a cada 120 nomes, no mínimo 1, já com a palavra ("3 noites"). "zero": se ninguém morreu. "lugares" e "pessoas" entram onde indicado. */
  montagem: [
    { data: 'Uktar de 1460', pintura: 'olivier/neve', texto: 'A Rainha leu os nomes no pátio de Hawkhar. {baixas} nomes da nossa coluna, em {noites}. No fim, fechou o livro e perguntou se alguém tinha ficado de fora.',
      zero: 'A Rainha leu os nomes no pátio de Hawkhar. A folha da nossa coluna estava vazia. Ela segurou aquela folha mais tempo que as outras.',
      se: { entregou: 'A Rainha leu os nomes no pátio de Hawkhar. {baixas} nomes da nossa coluna, em {noites}. A primeira página estava escrita no verso de uma carta em que faltava uma assinatura.', ficou: 'A Rainha leu os nomes no pátio de Hawkhar. {baixas} nomes da nossa coluna, em {noites}. Você ficou até o último, como da outra vez. Havia uma cadeira a mais.' } },
    { data: 'Nightal de 1460', pintura: 'olivier/trono', texto: 'Repartiu a terra numa tarde. Griffon Hill aos Helstallion, Darkenshield aos Downshield, Teerac a nós, Neidlig aos Braelbane. A um sargento, um portão. Disse a cada um a mesma coisa.', fala: 'Eu tomei. Agora guardem.', quem: 'Rainha Olivier Phelles' },
    { data: '1461', pintura: 'art/titulo-estandartes', texto: 'Seis fortalezas ficaram prontas no ano seguinte: Crag, Aris, Gávea, Findavanço, Westkeep e Helm. Em 1463, as caravanas foram e voltaram. Foi assim que se soube que tinha acabado.' },
    { lugares: true }, { pessoas: ['garrick', 'tobin', 'vayle', 'regard', 'rashemen', 'unais', 'goblins', 'kront', 'srubaash', 'voz', 'debor', 'olivier'] },
    { data: '1522', pintura: 'casas/rowanmantle-castelo', quem: 'Nota à margem, letra de Lady Margareth Rowanmantle, 94 anos', texto: 'O pai de Korlys sabia por onde o dragão viria. Pediu que não contássemos ao rapaz. O rapaz tem oitenta e dois anos. Acho que já pode saber.', se: { contou: 'O general contou à tropa por onde o dragão viria. O rapaz soube junto com todos e ficou no lugar. Isso não está no livro porque ele nunca reclamou. Reclamo eu.' } },
    { data: '1522', pintura: 'casas/sorndrake-castelo', quem: 'Korlys Sorndrake', texto: 'Li a nota de Margareth. Desci para a oficina e passei a tarde consertando uma bobina que não estava quebrada.' },
    { data: '1522', pintura: 'casas/misrim-castelo', quem: 'Korlys Sorndrake', texto: 'O livro voltou ontem de Everflow. Zahira Misrim ficou com ele um mês e não escreveu nada na linha em branco. Ao lado, no papel, há uma marca redonda, de copo.',
      se: { choveu: 'O livro voltou ontem de Everflow. Zahira Misrim ficou com ele um mês. O nome continua em branco. Ao lado da palavra chuva, no papel, há uma marca redonda, de copo.', escrito: 'O livro voltou ontem de Everflow. Zahira Misrim ficou com ele um mês. A linha raspada continua raspada. Ao lado, no papel, há uma marca redonda, de copo.' } },
    { data: '1522', pintura: 'casas/misrim-castelo', quem: 'Korlys Sorndrake', texto: 'Vou devolver assim. Está conferido.' }],
  /* Derrotas: o narrador nega. O botão volta ao começo. */
  derrotas: {
    capital: { quem: 'Korlys Sorndrake', texto: 'Não foi assim. Mas houve uma noite em que faltou pouco, e eu ainda sonho com o cais pegando fogo. No sonho, a ponte está de pé, e eles atravessam por ela.' },
    moral: { quem: 'Korlys Sorndrake', texto: 'Não foi assim. Mas conheci homens que dobraram a tenda de madrugada e foram embora sem barulho. Nunca soube dizer se estavam errados.' }
  }
};

/* ---------- Fios: a ordem em que cada história aparece ---------- */
const FIOS = {
  agua: { nome: 'O povo da água', passos: ['ABERTURA: água até Mirtul', 'carta poco', 'NOS[4]: cisterna cheia', 'carta cisterna', 'carta veu', 'carta linha', 'CERCO.agua ou semAgua', 'EPILOGOS.pessoas.debor', 'CASAS.misrim', 'montagem: a marca de copo'], marcas: ['bebeu', 'oferta', 'espiou', 'agarrou', 'escrito', 'choveu'] },
  dragao: { nome: 'O dono do céu', passos: ['carta vidro', 'CEU: sombra sobre os comboios', 'carta fortalezas', 'carta isca', 'chefe 2', 'carta brinde', 'carta ovos', 'montagem: nota de Margareth'], marcas: ['cobre', 'bobinas', 'contou'] },
  barra: { nome: 'O sargento', passos: ['carta desertor', 'ATOS 1 saída: a ponte', 'carta escravos: Garrick come com os goblins', 'carta barra', 'montagem: um portão', 'EPILOGOS.pessoas.garrick e tobin'], marcas: ['tobin-casa', 'tobin-ponte', 'tobin-perdao', 'socorreu', 'cavalaria', 'confiou'] },
  grifos: { nome: 'Quem come as ovelhas', passos: ['NOS[6]', 'carta pastores', 'carta asas', 'edifício grifos', 'EPILOGOS.pessoas.unais'], marcas: ['ninhos', 'queimou', 'soltou'] },
  rei: { nome: 'A conta do rei', passos: ['carta cobrador', 'carta escravos', 'carta piada', 'carta proposta', 'CERCO', 'chefe 3', 'EPILOGOS.pessoas.srubaash e goblins'], marcas: ['recibo', 'bota', 'cobrador-preso', 'soltos', 'sapadores', 'ficaram', 'emenda', 'enganou'] },
  rainha: { nome: 'A rainha de passagem', passos: ['carta mesa', 'carta nomes', 'carta carta', 'carta barra: Vayle dorme', 'montagem: os nomes', 'EPILOGOS.pessoas.olivier e vayle'], marcas: ['bebeu-vayle', 'ficou', 'entregou'] }
};

/* ---------- Textos de interface ---------- */
const TEXTOS = {
  abertura: 'Halfhap está cercado e tem água até Mirtul. A ponte do Immerflow caiu. A Rainha lhe entrega sessenta e três soldados, um mapa e um rapaz que carrega cobre. O resto do exército vem atrás. Marche.',
  novaTitulo: 'Quem leva a primeira coluna?',
  inicioDiario: 'A primeira coluna deixa {capital} pela estrada dos Picos.',
  renda0: 'Impostos de Arabel',
  renda1: 'Pedreiras do rio',
  renda2: 'Boa vontade da Rainha',
  noMeu: 'Cormyr',
  noInimigo: 'Inimigo',
  deMeu: 'Guardado por Cormyr.',
  deInimigo: 'Em mãos inimigas.',
  tomado: '{no} está em nossas mãos.',
  capitalDica: 'Base da Marcha. Se Hawkhar cair, a campanha termina.',
  capitalResiste: '{capital} resistiu.',
  soNosFortes: 'Só em {capital} ou em {posto}.',
  noForteVigor: 'Em {capital}',
  segundoBloqueado: 'Segundo exército: liberte {ninho1}',
  segundoDica: 'Com {ninho1} livre e a ponte refeita, outro general entra na marcha com tropas próprias.',
  furia: 'Ânimo do inimigo',
  furiaDica: 'Quanto mais longe de Hawkhar e maior a dificuldade, melhor eles lutam. Estão em casa.',
  parada: 'A marcha está parada. Moral −{v} por mês até tomar um lugar.',
  incursao: 'Incursão',
  incursaoDica: 'Chega a {capital} em {dias}. Toma os lugares por onde passa.',
  defenda: 'Defenda {capital}: incursão em {dias}.',
  objetivoFinal: 'Tome a {final}.',
  objetivoNinho: 'Próximo passo da Marcha: {no}.',
  moralFim: 'Moral em 0. A marcha se desfaz em {dias}.',
  semanaDica: 'Em Ches e em Eleint chega a leva de Arabel. No mesmo mês, as guarnições inimigas crescem.',
  cidadela: 'Hawkhar',
  bencaos: 'Um pedido por mês. A Coroa lhe deve {graca}.',
  guiaComeco: 'Comece por aqui. Clique em {no}.',
  nivelTitulo: '{general} chega ao nível {nivel}',
  segundoTitulo: 'Outro estandarte na ponte',
  segundoTexto: 'A Rainha divide a coluna. Outro general atravessa o Immerflow e assume um segundo exército, já com tropas em {capital}.',
  wyrmFoge: 'O dragão caiu',
  wyrmFogeTexto: 'Ghondalaath bateu no chão do lado de fora do próprio covil. A poeira levou uma hora para baixar. Ninguém quis ser o primeiro a chegar perto.',
  chefe1Titulo: 'Halfhap está livre',
  chefe1Texto: 'O intendente Kront fugiu num cavalo emprestado. Deixou as tendas, a dívida e um cerco muito bem organizado.',
  chefe3Titulo: 'Os tambores pararam',
  chefe3Texto: 'O Pátio do Rei está tomado. O trono ainda está morno. O rei, ninguém sabe.',
  vitoria: 'A Marcha de Ferro terminou',
  vitoriaTexto: 'Cinco anos, uma estrada, uma linha em branco. Em {capital}, Harun manda apagar as cozinhas grandes. Ninguém sabe mais dormir no silêncio.',
  derrotaCapital: 'Hawkhar caiu',
  derrotaCapitalTexto: 'Não foi assim. Mas houve uma noite em que faltou pouco, e eu ainda sonho com o cais pegando fogo.',
  derrotaMoral: 'A marcha se desfez',
  derrotaMoralTexto: 'Não foi assim. Mas conheci homens que dobraram a tenda de madrugada, e nunca soube dizer se estavam errados.',
  derrotaBotao: 'Contar de novo',
  ajObjetivo: '<p>Tome os lugares do mapa, um vizinho de cada vez, até a <b>{final}</b>. Você perde se <b>{capital}</b> cair ou se a moral ficar em 0 por 3 meses seguidos.</p><p>Perder uma batalha não encerra nada: o general volta ferido por 3 meses, e a guarnição inimiga guarda as perdas que sofreu.</p><p>O mapa mostra as Stonelands de 1522. Em 1455, onde há um castelo pintado, havia um buraco com dentes.</p>',
  ajDias: '<p>Cada turno é <b>um mês</b>. Exércitos andam <b>1 lugar por mês</b> e seguem a rota sozinhos. <b>Até algo acontecer</b> passa os meses e para quando há uma decisão.</p><p>Em Ches e em Eleint chega a leva de recrutas. As guarnições inimigas crescem no mesmo mês, mais nas dificuldades altas.</p><p>Quem para de avançar perde moral: {parada} meses sem tomar um lugar, e ela cai todo mês até a marcha andar.</p><p>Um <b>decreto</b> por vez, por alguns meses. Certos lugares abrem mais um.</p><p>Se você for mais rápido que a história, a coluna passa o tempo nos quartéis e o calendário salta.</p>',
  ajRecrutas: '<p>Recrute de qualquer lugar. Em {capital} e em {posto} a tropa entra na hora; longe dali, ela viaja por metade da distância em meses.</p><p>Enquanto Ghondalaath viver, <b>comboio na estrada pode não chegar inteiro</b>.</p><p><b>Regimentos juntos:</b> um exército com 5 ou mais tipos de tropa luta com +1 de moral. Com 1 ou 2 tipos, da Stonebolt Trail em diante, luta com −1.</p><p>O nível do general define quantos esquadrões diferentes ele leva. Tropa sem vaga pode ficar na guarnição, que também defende {capital}.</p>',
  ajGeneral: '<p>O general não entra na grade. Uma vez por rodada, na vez de um esquadrão seu, ele usa um poder e gasta <b>Vigor</b>. O Vigor volta 5 por mês, ou inteiro em {capital}.</p><p>Cada nível dá +1 de Ataque e Defesa ao exército e uma escolha entre duas melhorias.</p>',
  ajContra: '<p><b>Lanceiros</b> seguram Worgs e Wyverns.<br><b>Magos de Guerra e Purple Dragons</b> derrubam Gigantes, que ignoram metade dos tiros comuns.<br><b>Purple Dragons e Grifos</b> caçam Arqueiros Orcs e Magos Zhentarim.<br><b>Anões de Goldblade</b> moem Goblins, porque revidam sempre.<br><b>Hobgoblins</b> levantam o escudo contra flecha. Contra fogo, não adianta.</p>',
  ajIncursoes: '<p>A partir do 10º mês, o inimigo manda incursões rumo a {capital}. A rota e os meses restantes aparecem no mapa. Intercepte com um exército no caminho, ou deixe tropas na guarnição. Eles medem o seu maior exército antes de mandar gente: umas incursões são pequenas, outras pedem os dois exércitos juntos. A cada lugar que toma, a incursão perde 15% da tropa. Vencer o chefe da região dá 7 meses de trégua.</p>',
  ajCerco: '<p>Neidlig não se toma num dia. Em Startop Peak, escolha entre <b>cavar mais um mês</b> e <b>assaltar</b>. O cerco enfraquece a cidadela e custa moral. Quem tem água cava por mais tempo.</p>',
  terraFechada: 'Em breve',
  titulos: { quase: 'À Vista de Neidlig', brasa: 'Fogueira Teimosa', nome: 'Nome na Lista', limpa: 'Marechal sem Recuo', rapida: 'Mais Rápido que o Pão', nomes: 'Guardião dos Nomes', media: 'Comando da Marcha de Ferro', longa: 'O Último a Dobrar a Tenda' },
  casaLibertada: '1522, sessenta anos depois: {sede}',
  casaBotao: 'Voltar a 1455',
  casaGuardada: 'Esta página eu guardo por enquanto. K.S.',
  casaRevelada: 'Esta é a página que eu guardei. O forte de Halfhap, sessenta anos depois. O povo do véu mora aqui, de porta aberta. Chamam de Everflow.',
  guiaLote: 'A linha dourada marca um bônus. A Forja ao lado do Pátio dá +1 de Ataque à infantaria. Escolha este terreno.',
  guiaObra: 'Confirme a obra. Leva 3 meses e libera os Anões de Goldblade.',
  bencaosTitulo: 'Pedidos à Rainha',
  bencaosDica: 'Gaste Favor com pedidos à Coroa. Atalho: B',
  aberturaBotao: 'Marchar',
  estradaFechada: 'A ponte de Hawkhar caiu. Só será refeita quando {ninho1} estiver livre.',
  ponteAberta: 'A ponte está de pé. Hawkhar tem estrada direta para Halfhap e Darkenshield.',
  comboioAtacado: 'Ghondalaath pegou o comboio na estrada. Perdemos {n}.',
  comboioSalvo: 'O raio desceu pelos mastros de cobre. O comboio chegou com cheiro de queimado e {n} a menos.',
  livreDica: 'Cidade livre. Aceita a sua ajuda, não a sua bandeira. Rende e dá passagem, mas não vira território.',
  creditosExtra: '<p>Mapa das Stonelands, retratos, castelos, estandartes das casas nobres e pinturas da Rainha Olivier Phelles: arte do autor da campanha. Cormyr e os Forgotten Realms pertencem à Wizards of the Coast; este é um projeto de fã, sem fins comerciais.</p>'
};

/* Frases hoje escritas dentro de js/ui-*.js e js/campanha.js que precisam mudar com o calendário e com 1455. */
const INTERFACE = {
  'Dia N': '{mes} de {ano}', 'dia / dias': 'mês / meses', 'por dia': 'por mês', '/dia': '/mês', 'a cada 3 dias': 'a cada 3 meses', 'por semana, /semana': 'por leva, /leva',
  'Avançar 1 dia': 'Avançar 1 mês', 'Avançar até': 'Até algo acontecer', 'O dia está passando.': 'O mês está passando.', 'Nova semana / Semana N': 'A leva de {estacao}', 'Reserva da semana': 'Reserva da leva',
  'Novos recrutas se apresentam nos pátios:': 'Desceram das carroças, olharam em volta e perguntaram onde se come:', 'Próxima semana em': 'Próxima leva em',
  'A horda também recebe reforços a cada semana.': 'Do outro lado também chega gente.', 'Defesa da capital': 'Defesa de Hawkhar', 'Guarnição da capital': 'Guarnição de Hawkhar', 'Cidadela': 'Hawkhar',
  'A horda age por último': 'O inimigo age por último', 'Sem o chefe, a horda larga as armas e foge.': 'Sem quem mande, eles largam as armas e correm.',
  '{chefe} toca os tambores. A horda fere 20% mais até o fim da próxima rodada.': 'Os tambores de {chefe} começam. Eles ferem 20% mais até o fim da próxima rodada.',
  'Casas Unidas': 'Regimentos juntos', 'Casas divididas': 'Regimentos separados', 'Uma escolha, para sempre.': 'Uma escolha, para sempre. A Rainha espera de pé.', 'Seu nome nos registros:': 'Como o livro chama você:',
  'Perdido para uma incursão.': 'Perdemos para uma incursão.', 'A marcha leva um dia. A batalha começa na chegada.': 'A marcha leva um mês. A batalha começa na chegada.', 'Há recursos para a primeira obra. Abra a cidadela.': 'Há recursos para a primeira obra. Abra Hawkhar.',
  'A reserva da semana espera. Recrute para repor as baixas.': 'A leva espera no pátio. Recrute para repor as baixas.', 'Escolha o próximo lugar no mapa, ou passe os dias por aqui.': 'Escolha o próximo lugar no mapa, ou passe os meses por aqui.',
  'Dias (tela final)': 'Meses de marcha', 'Soldados perdidos (tela final)': 'Nomes na lista'
};

/* ---------- Tela "Escolha a campanha" ---------- */
const MUNDO = {
  titulo: 'Cormyr, 1455 DR', chamada: 'Escolha a campanha', aberta: 'Campanha disponível', fechada: 'Em breve', entrar: 'Abrir Stonelands',
  regioes: {
    stonelands: { nome: 'Stonelands', texto: 'Terra de ninguém, dizem em Suzail. Os ninguéns discordam. 14 lugares, 3 generais, cinco anos.' },
    veilstone: { nome: 'Veilstone', texto: 'Gigantes juramentados vigiam as Goblin Marches.' },
    ferlin: { nome: 'Ferlin', texto: 'O pântano virou floresta. Nem tudo saiu dele.' },
    swordmark: { nome: 'Swordmark', texto: 'Fortalezas no fio dos Storm Horns.' },
    crownlands: { nome: 'Crownlands', texto: 'Suzail, o trono e quem o cobiça.' },
    helmlands: { nome: 'Helmlands', texto: 'Arabel manda pão, recrutas e a conta.' },
    elfhold: { nome: 'Elfhold', texto: 'A Hullack Forest escolhe quem entra.' },
    volkumburgh: { nome: 'Volkumburgh', texto: 'Quatro mil anões desceram a serra. O resto quer saber quando voltam.' },
    shieldmark: { nome: 'Shieldmark', texto: 'Aqui se caçam dragões por ofício.' },
    horselands: { nome: 'Horselands', texto: 'Estepe aberta, onde cavalo vale mais que muralha.' },
    'costa-do-dragao': { nome: 'Costa do Dragão', texto: 'Portos, piratas e um preço para cada coisa.' }
  }
};

/* ---------- Mecânicas novas (cinco) e números sugeridos ----------
   A explicação de cada uma está em roteiro.md, seção 11. */
const NOVA_MECANICA = {
  1: { nome: 'Calendário de Harptos', usa: ['CALENDARIO', 'ATOS.minimo', 'ATOS.minimoChefe', 'ATOS.minimoFim'], numeros: { mesesPorLeva: 6, crescimentoLeva: 6 / 7 } },
  2: { nome: 'Cartas que lembram', usa: ['CARTAS.quando', 'CARTAS.fixa', 'opcao.NOVA_MECANICA.marca', 'eco', 'ecoSe', 'ecoMarca', 'geral', 'ecoGeral', 'EPILOGOS.pessoas'], numeros: { intervaloFixa: 2, intervaloSolta: [4, 5] } },
  3: { nome: 'A ponte e a cidade livre', usa: ['ESTRADAS.abre', 'NOS.livre', 'CASAS.aguarda'], numeros: {} },
  4: { nome: 'O dono do céu', usa: ['TEXTOS.comboioAtacado', 'TEXTOS.comboioSalvo', 'marcas cobre e bobinas'], numeros: { aPartirDoLugar: 2, ateOLugar: 9, chance: 0.33, perda: 0.25, perdaComCobre: 0.15, perdaComBobinas: 0.1, eclipseDano: 220, eclipseUsos: 4, eclipseUsosComBobinas: 2, pvGhondalaath: 800, danoGhondalaath: [45, 60], ouroGhondalaath: 900 } },
  5: { nome: 'O cerco de Neidlig', usa: ['CERCO', 'opcao.NOVA_MECANICA.cerco', 'marca sapadores'], numeros: { deOnde: 12, maximo: 6, perdaGuarnicao: 0.06, perdaComSapadores: 0.08, moral: -4, moralComAgua: -2, pvSrubaash: 1100, ouroSrubaash: 1500 } }
};

module.exports = { AMBIENTE, ABERTURA, TEXTOS, INTERFACE, NOS, ESTRADAS, REGIOES, TIPOS_NO, DIFICULDADES, UNIDADES, TRACOS, GENERAIS, PODERES, EDIFICIOS, CARTAS, CONSELHOS, RECURSOS, BENCAOS, DECRETOS, CASAS, COMANDANTES, MUNDO, ATOS, FALAS, CALENDARIO, CERCO, EPILOGOS, FIOS, NOVA_MECANICA };
