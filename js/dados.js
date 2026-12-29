/* Guerras Cormyrianas, campanha "A Segunda Marcha": dados do jogo (só dados, sem lógica).
   Uma única fonte para ficha, previsão e combate, e o único arquivo com nomes, textos do cenário e mapa. */
(function (raiz) {
  'use strict';
  const GEO = raiz.GEO || require('./dados-mapa.js');

  /* ---------- Unidades ----------
     lado 0 = aliado, 1 = inimigo; ouro = custo (ou valor de ameaça).
     arte.sprite e arte.retrato: candidatos em ordem; vale o primeiro que existir em assets/ (tools/gerar-assets.js resolve). */
  const UNIDADES = {
    mil: { nome: 'Milicianos', um: 'Miliciano', lado: 0, atq: 5, def: 5, min: 2, max: 3, pv: 10, vel: 4, inic: 5, ouro: 12, cresc: 24, edificio: 'quartel', icone: 'infantaria', escala: 1, papel: 'Linha barata', tracos: [], arte: { sprite: ['milicia'], retrato: ['u-milicia'] } },
    lan: { nome: 'Lanceiros', um: 'Lanceiro', lado: 0, atq: 6, def: 6, min: 3, max: 4, pv: 15, vel: 4, inic: 6, ouro: 20, cresc: 10, edificio: 'quartel', icone: 'contra-ataque', escala: 1.05, papel: 'Contra investidas', tracos: ['parede'], arte: { sprite: ['lanceiro'], retrato: ['u-lanceiro'] } },
    arq: { nome: 'Arqueiros', um: 'Arqueiro', lado: 0, atq: 8, def: 4, min: 3, max: 4, pv: 11, vel: 4, inic: 8, ouro: 16, cresc: 12, edificio: 'campo', icone: 'arqueiros', escala: 1, papel: 'Tiro', tiro: true, projetil: 'flecha', tracos: ['tiro'], arte: { sprite: ['arqueiro'], retrato: ['u-arqueiro'] } },
    gua: { nome: 'Escudos Downshield', um: 'Escudo Downshield', lado: 0, atq: 8, def: 11, min: 5, max: 7, pv: 30, vel: 3, inic: 4, ouro: 40, cresc: 9, edificio: 'forja', icone: 'defesa', escala: 1.06, papel: 'Muralha', tracos: ['inabalavel'], arte: { sprite: ['infantaria-pesada'], retrato: ['u-infantaria-pesada'] } },
    cur: { nome: 'Clérigos de Helm', um: 'Clérigo de Helm', lado: 0, atq: 7, def: 8, min: 4, max: 6, pv: 24, vel: 4, inic: 7, ouro: 38, cresc: 8, edificio: 'ermida', icone: 'cura', escala: 1.05, papel: 'Apoio', tiro: true, projetil: 'luz', cura: 12, usosCura: 2, tracos: ['tiro', 'socorro'], arte: { sprite: ['clerigo'], retrato: ['u-clerigo'] } },
    cav: { nome: 'Purple Dragons', um: 'Purple Dragon', lado: 0, atq: 12, def: 9, min: 10, max: 14, pv: 42, vel: 7, inic: 10, ouro: 75, cresc: 7, edificio: 'estrebaria', icone: 'cavalaria', escala: 1.12, papel: 'Flanco', tracos: ['investida'], arte: { sprite: ['cavaleiro'], retrato: ['u-cavaleiro'] } },
    pir: { nome: 'Magos de Guerra', um: 'Mago de Guerra', lado: 0, atq: 12, def: 7, min: 11, max: 14, pv: 30, vel: 4, inic: 9, ouro: 65, cresc: 7, edificio: 'torre', icone: 'magos', escala: 1.05, papel: 'Dano em área', tiro: true, projetil: 'bola-de-fogo', tracos: ['tiro', 'labareda'], arte: { sprite: ['arquimago'], retrato: ['u-arquimago'] } },
    sen: { nome: 'Lâminas Rowanmantle', um: 'Lâmina Rowanmantle', lado: 0, atq: 15, def: 14, min: 22, max: 30, pv: 115, vel: 5, inic: 9, ouro: 220, cresc: 3, edificio: 'salao', icone: 'luz-sagrada', escala: 1.2, brilho: '#ffd97a', papel: 'Elite', tracos: ['vontade'], arte: { sprite: ['guarda-real'], retrato: ['u-guarda-real'] } },
    ras: { nome: 'Goblins', um: 'Goblin', lado: 1, atq: 5, def: 4, min: 2, max: 3, pv: 9, vel: 5, inic: 7, ouro: 11, icone: 'erguer-mortos', escala: 0.86, papel: 'Enxame', tracos: ['enxame'], arte: { sprite: ['goblin'], retrato: ['u-goblin'] } },
    cus: { nome: 'Arqueiros Orcs', um: 'Arqueiro Orc', lado: 1, atq: 8, def: 4, min: 3, max: 4, pv: 12, vel: 3, inic: 6, ouro: 18, icone: 'veneno', escala: 0.98, papel: 'Tiro corrosivo', tiro: true, projetil: 'acido', tracos: ['tiro', 'acido'], arte: { sprite: ['orc-arqueiro'], retrato: ['u-orc-arqueiro'] } },
    mas: { nome: 'Cavaleiros de Worg', um: 'Cavaleiro de Worg', lado: 1, atq: 8, def: 5, min: 4, max: 6, pv: 17, vel: 6, inic: 11, ouro: 28, icone: 'velocidade', escala: 1.15, papel: 'Caçada', tracos: ['bote'], arte: { sprite: ['goblin-worg'], retrato: ['u-goblin-worg'] } },
    car: { nome: 'Saqueadores Orcs', um: 'Saqueador Orc', lado: 1, atq: 11, def: 8, min: 8, max: 11, pv: 42, vel: 4, inic: 6, ouro: 58, icone: 'sangramento', escala: 1.06, papel: 'Choque', tracos: ['frenesi'], arte: { sprite: ['orc-guerreiro'], retrato: ['u-orc-guerreiro'] } },
    asa: { nome: 'Wyverns', um: 'Wyvern', lado: 1, atq: 11, def: 8, min: 9, max: 12, pv: 36, vel: 7, inic: 12, ouro: 65, icone: 'voar', escala: 1.4, papel: 'Voo', voa: true, tracos: ['voo'], arte: { sprite: ['wyvern'], retrato: ['u-wyvern'] } },
    sus: { nome: 'Magos Zhentarim', um: 'Mago Zhentarim', lado: 1, atq: 11, def: 7, min: 9, max: 13, pv: 32, vel: 4, inic: 8, ouro: 64, icone: 'medo', escala: 1.05, papel: 'Terror à distância', tiro: true, projetil: 'missil-sombrio', tracos: ['tiro', 'pavor'], arte: { sprite: ['zhent-mago'], retrato: ['u-zhent-mago'] } },
    col: { nome: 'Trolls das Ravinas', um: 'Troll das Ravinas', lado: 1, atq: 14, def: 14, min: 21, max: 29, pv: 135, vel: 3, inic: 3, ouro: 210, icone: 'muralha', escala: 1.32, papel: 'Rolo compressor', tracos: ['couraca'], arte: { sprite: ['troll-guerreiro'], retrato: ['u-troll-guerreiro'] } },
    ara: { nome: 'Grinnsira', um: 'Grinnsira', lado: 1, atq: 18, def: 16, min: 60, max: 80, pv: 1500, vel: 5, inic: 10, ouro: 1500, icone: 'demonio', escala: 3.4, papel: 'A grande wyrm vermelha', chefe: true, tracos: ['voo', 'varredura', 'eclipse', 'vontade'], voa: true, gigante: true, arte: { sprite: ['dragao-vermelho'], retrato: ['u-dragao-vermelho'] } },
    gri: { nome: 'Cavaleiros de Grifo', um: 'Cavaleiro de Grifo', lado: 0, atq: 13, def: 10, min: 16, max: 21, pv: 62, vel: 8, inic: 12, ouro: 130, cresc: 4, edificio: 'grifos', voa: true, tracos: ['voo'], papel: 'Ataque aéreo', icone: 'voar', escala: 1.35, arte: { sprite: ['grifo'], retrato: ['u-grifo'] } },
    mid: { nome: 'Midnight Men', um: 'Midnight Man', lado: 1, atq: 9, def: 8, min: 5, max: 7, pv: 26, vel: 4, inic: 5, ouro: 36, tracos: ['vontade', 'ossos', 'parede'], papel: 'Mortos em formação', icone: 'erguer-mortos', escala: 1.06, arte: { sprite: ['meia-noite'], retrato: ['u-meia-noite'] } },
    sru: { nome: 'Rei Srubaash', um: 'Rei Srubaash', lado: 1, chefe: true, atq: 14, def: 12, min: 30, max: 40, pv: 380, vel: 4, inic: 8, ouro: 600, tracos: ['tambores'], papel: 'Rei goblin de Neidlig', icone: 'coroa', escala: 2.08, arte: { sprite: ['orc-senhor'], retrato: ['u-orc-senhor'] } }
  };

  const TRACOS = {
    parede: { nome: 'Parede de Lanças', texto: 'Golpeia antes de quem vem atacar, uma vez por rodada (gasta a retaliação). Causa +50% contra tropas de velocidade 6 ou mais.' },
    tiro: { nome: 'Tiro', texto: 'Ataca de longe sem sofrer retaliação. Metade do dano além de 6 casas ou com um inimigo encostado.' },
    inabalavel: { nome: 'Inabaláveis', texto: 'Revida todos os ataques, sem limite por rodada.' },
    socorro: { nome: 'Socorro', texto: 'Duas vezes por batalha, cura 12 PV por clérigo e reergue caídos, até o tamanho inicial do esquadrão.' },
    investida: { nome: 'Investida', texto: '+8% de dano por casa percorrida antes do golpe, até +40%.' },
    labareda: { nome: 'Fogo de Guerra', texto: 'O fogo atinge também os inimigos vizinhos ao alvo, com metade do dano.' },
    vontade: { nome: 'Vontade Firme', texto: 'Nunca sofre moral de combate negativa.' },
    enxame: { nome: 'Enxame', texto: '+20% de dano se o alvo já foi atacado nesta rodada.' },
    acido: { nome: 'Pontas Farpadas', texto: 'Cada tiro tira 1 de Defesa do alvo, até 3.' },
    bote: { nome: 'Bote do Worg', texto: 'Ataca sem sofrer retaliação.' },
    frenesi: { nome: 'Fúria Orc', texto: '+25% de dano com metade do efetivo ou menos.' },
    voo: { nome: 'Voo', texto: 'Passa por cima de obstáculos e tropas.' },
    pavor: { nome: 'Medo Negro', texto: 'Cada tiro tira 1 de moral de combate do alvo, até o mínimo de -3.' },
    couraca: { nome: 'Pele de Pedra', texto: 'Sofre metade do dano de tiros. Poderes do general causam dano normal.' },
    varredura: { nome: 'Cauda e Garras', texto: 'O golpe atinge também os vizinhos do alvo, com metade do dano.' },
    eclipse: { nome: 'Sopro de Fogo', texto: 'Grinnsira enche o peito e marca um esquadrão. No começo da rodada seguinte, o sopro causa 350 de dano. Quem estiver em posição de Defesa sofre metade. Seis vezes por batalha.' },
    ossos: { nome: 'Só Ossos', texto: 'Sofre 25% menos dano de flechas e tiros comuns.' },
    tambores: { nome: 'Tambores de Hlundadim', texto: 'Goblins, orcs e worgs ao lado do rei causam +20% de dano. Com metade da vida, ele toca os tambores uma vez: o bônus vale para todos, onde estiverem, até o fim da rodada seguinte.' }
  };

  /* ---------- Generais e poderes ---------- */
  const PODERES = {
    avanco: { nome: 'Ordem de Avanço', icone: 'avancar', vigor: 7, alvo: 'aliado', texto: 'Um esquadrão age logo depois do atual, com +2 casas de movimento, mesmo que já tenha agido nesta rodada.' },
    muralha: { nome: 'Muro de Escudos', icone: 'defender', vigor: 8, alvo: 'aliado', texto: 'Um aliado sofre {muralha}% menos dano por 2 rodadas.' },
    brado: { nome: 'Pelo Trono do Dragão', icone: 'moral', vigor: 8, alvo: 'nenhum', texto: 'Todos os aliados ganham +1 de moral de combate por 3 rodadas.' },
    reserva: { nome: 'Última Reserva', icone: 'ressurreicao', vigor: 14, alvo: 'aliado', usos: 1, texto: 'Reergue {reserva} PV de tropas caídas em um esquadrão. {usosReserva} por batalha.' },
    presa: { nome: 'Presa Marcada', icone: 'objetivo', vigor: 8, alvo: 'inimigo', texto: 'O alvo sofre +{presa}% de dano por 2 rodadas.' },
    fosso: { nome: 'Areia Traiçoeira', icone: 'flanquear', vigor: 10, alvo: 'casa', texto: 'Arma 3 casas com fossos cobertos de areia. O inimigo que pisar sofre {fosso} de dano e para ali.' },
    chuva: { nome: 'Chuva de Flechas', icone: 'municao', vigor: 12, alvo: 'inimigo', texto: 'Causa {chuva} de dano a até {alvosChuva} inimigos próximos.' },
    emboscada: { nome: 'Véu de Areia', icone: 'espiar', vigor: 14, alvo: 'nenhum', usos: 1, texto: 'Só na 1ª rodada: a tempestade cega a horda e todos os inimigos agem por último.' },
    lanca: { nome: 'Lança de Raio', icone: 'raio', vigor: 10, alvo: 'inimigo', texto: 'Causa {lanca} de dano a um alvo.' },
    nevoa: { nome: 'Muralha de Poeira', icone: 'atordoado', vigor: 8, alvo: 'inimigo', texto: 'O alvo perde 3 casas de movimento e 4 de iniciativa por {rodadasNevoa} rodadas.' },
    veu: { nome: 'Bobina de Cobre', icone: 'escudo-magico', vigor: 10, alvo: 'aliado', texto: 'Um aliado absorve os próximos {veu} de dano.' },
    estrela: { nome: 'Fúria de Ghondalaath', icone: 'tempestade', vigor: 16, alvo: 'casa', usos: 1, texto: 'Causa {estrela} de dano na casa escolhida e nas vizinhas{estrelaAliados}. 1 vez por batalha.' }
  };

  // Melhorias: a cada nível, uma escolha entre duas. "mods" é lido pelos dois motores.
  const GENERAIS = {
    odila: {
      nome: 'Farid Downshield',
      recomendado: 'Recomendado',
      titulo: 'Marechal',
      cor: '#5E7F4E',
      icone: 'defesa',
      lema: 'Nunca quebramos.',
      passiva: { nome: 'Linha Cerrada', texto: '+2 de Defesa para todo o exército.', mods: { def: 2 } },
      poderes: ['avanco', 'muralha', 'brado', 'reserva'],
      sobre: 'Senhor de Darkenshield. Escudo cormyriano, cimitarra do deserto. Defesa e ordem: perdoa erros de posição. Bom para a primeira campanha.',
      casa: 'downshield',
      melhorias: [
        [{ id: 'o1a', nome: 'Escudos Cerrados', icone: 'defesa', texto: 'Milicianos, Lanceiros e Escudos: +2 de Defesa.', mods: { defTipo: { mil: 2, lan: 2, gua: 2 } } },
         { id: 'o1b', nome: 'Marcha Cantada', icone: 'bota', texto: 'Milicianos, Lanceiros e Escudos: +1 de velocidade e +1 de iniciativa.', mods: { velTipo: { mil: 1, lan: 1, gua: 1 }, inicTipo: { mil: 1, lan: 1, gua: 1 } } }],
        [{ id: 'o2a', nome: 'Provisões de Guerra', icone: 'energia', texto: '+10 de Vigor máximo.', mods: { vigorMax: 10 } },
         { id: 'o2b', nome: 'Cirurgiões de Campo', icone: 'hospital', texto: '+8 pontos de baixas recuperadas após vitórias.', mods: { enfermaria: 8 } }],
        [{ id: 'o3a', nome: 'Nunca Quebramos', icone: 'defender', texto: 'Muro de Escudos reduz 55% do dano em vez de 40%.', mods: { muralha: 15 } },
         { id: 'o3b', nome: 'Toque de Carga', icone: 'avancar', texto: 'Quem recebe a Ordem de Avanço causa +25% de dano nessa ação.', mods: { avancoDano: 25 } }],
        [{ id: 'o4a', nome: 'Lâminas Temperadas', icone: 'ataque', texto: '+1 de Ataque para todo o exército.', mods: { atq: 1 } },
         { id: 'o4b', nome: 'Nervos de Aço', icone: 'moral', texto: 'O exército começa a batalha com +1 de moral de combate.', mods: { moral: 1 } }],
        [{ id: 'o5a', nome: 'Reserva Eterna', icone: 'ressurreicao', texto: 'Última Reserva pode ser usada 2 vezes por batalha.', mods: { usosReserva: 1 } },
         { id: 'o5b', nome: 'Baluarte', icone: 'muralha', texto: '+2 de Defesa para todo o exército.', mods: { def: 2 } }]
      ]
    },
    caio: {
      nome: 'Saahir Braelbane',
      titulo: 'Batedor',
      cor: '#B23A35',
      icone: 'arqueiros',
      lema: 'O deserto não é inimigo. É juiz.',
      passiva: { nome: 'Trilhas Ocultas', texto: 'Anda 2 nós por dia em terra já libertada e enxerga a composição exata das guarnições próximas.', mods: { marcha: 1, batedor: 1 } },
      poderes: ['presa', 'fosso', 'chuva', 'emboscada'],
      sobre: 'Lorde bedine de Neidling, sem Neidling. Mobilidade e armadilhas: recompensa quem planeja a primeira rodada.',
      casa: 'braelbane',
      melhorias: [
        [{ id: 'c1a', nome: 'Olho de Falcão', icone: 'arqueiros', texto: 'Arqueiros: +2 de Ataque.', mods: { atqTipo: { arq: 2 } } },
         { id: 'c1b', nome: 'Pés Ligeiros', icone: 'iniciativa', texto: 'Todo o exército: +1 de iniciativa. Purple Dragons: +1 de velocidade.', mods: { inic: 1, velTipo: { cav: 1 } } }],
        [{ id: 'c2a', nome: 'Saque Rápido', icone: 'ouro', texto: '+30% de Ouro nos saques.', mods: { saque: 30 } },
         { id: 'c2b', nome: 'Provisões de Guerra', icone: 'energia', texto: '+10 de Vigor máximo.', mods: { vigorMax: 10 } }],
        [{ id: 'c3a', nome: 'Sangue Frio', icone: 'objetivo', texto: 'Presa Marcada: +40% de dano em vez de +25%.', mods: { presa: 15 } },
         { id: 'c3b', nome: 'Estacas na Areia', icone: 'flanquear', texto: 'Areia Traiçoeira causa 50% mais dano.', mods: { fosso: 50 } }],
        [{ id: 'c4a', nome: 'Lâminas Temperadas', icone: 'ataque', texto: '+1 de Ataque para todo o exército.', mods: { atq: 1 } },
         { id: 'c4b', nome: 'Céu Fechado', icone: 'municao', texto: 'Chuva de Flechas atinge 4 inimigos e causa 15% mais dano.', mods: { alvosChuva: 1, chuva: 15 } }],
        [{ id: 'c5a', nome: 'Olho da Tempestade', icone: 'espiar', texto: 'Véu de Areia também dá +15% de dano aos aliados na 1ª rodada.', mods: { emboscadaDano: 15 } },
         { id: 'c5b', nome: 'Baluarte', icone: 'muralha', texto: '+2 de Defesa para todo o exército.', mods: { def: 2 } }]
      ]
    },
    ysolda: {
      nome: 'Korlys Sorndrake',
      titulo: 'Arcanista',
      cor: '#3F64A8',
      icone: 'magia',
      lema: 'O relâmpago se lembra de tudo.',
      passiva: { nome: 'Foco', texto: '+5 de Vigor máximo.', mods: { vigorMax: 5 } },
      poderes: ['lanca', 'nevoa', 'veu', 'estrela'],
      sobre: 'Oitenta e dois anos, uma vida de bobinas e tempestades, e um dragão azul no currículo. Dano direto e controle: acerta o que as tropas não alcançam.',
      casa: 'sorndrake',
      melhorias: [
        [{ id: 'y1a', nome: 'Voto de Guarda', icone: 'defesa', texto: 'Arqueiros, Clérigos e Magos de Guerra: +2 de Defesa.', mods: { defTipo: { arq: 2, cur: 2, pir: 2 } } },
         { id: 'y1b', nome: 'Reservatório', icone: 'energia', texto: '+10 de Vigor máximo.', mods: { vigorMax: 10 } }],
        [{ id: 'y2a', nome: 'Bobina Dupla', icone: 'escudo-magico', texto: 'Bobina de Cobre absorve 40% mais dano.', mods: { veu: 40 } },
         { id: 'y2b', nome: 'Cirurgiões de Campo', icone: 'hospital', texto: '+8 pontos de baixas recuperadas após vitórias.', mods: { enfermaria: 8 } }],
        [{ id: 'y3a', nome: 'Ponta de Mithral', icone: 'bola-de-fogo', texto: 'Lança de Raio causa 15% mais dano.', mods: { lanca: 15 } },
         { id: 'y3b', nome: 'Poeira Densa', icone: 'gelo', texto: 'Muralha de Poeira dura 3 rodadas.', mods: { rodadasNevoa: 1 } }],
        [{ id: 'y4a', nome: 'Lâminas Temperadas', icone: 'ataque', texto: '+1 de Ataque para todo o exército.', mods: { atq: 1 } },
         { id: 'y4b', nome: 'Nervos de Aço', icone: 'moral', texto: 'O exército começa a batalha com +1 de moral de combate.', mods: { moral: 1 } }],
        [{ id: 'y5a', nome: 'Tempestade Domada', icone: 'meteoro', texto: 'Fúria de Ghondalaath não atinge aliados.', mods: { estrelaDocil: 1 } },
         { id: 'y5b', nome: 'Baluarte', icone: 'muralha', texto: '+2 de Defesa para todo o exército.', mods: { def: 2 } }]
      ]
    }
  };

  const NIVEIS = { xp: [0, 1200, 3500, 8000, 16000, 28000], vagas: [4, 5, 5, 6, 7, 7], max: 6 };

  /* ---------- Edifícios ---------- */
  const EDIFICIOS = {
    quartel: { nome: 'Quartel dos Dragons', arte: 'tenda-de-guerra', icone: 'quartel', inicial: true, tropas: ['mil', 'lan'], texto: 'Treina Milicianos e Lanceiros toda semana.' },
    campo: { nome: 'Campo de Tiro', arte: 'cabana', icone: 'campo-de-tiro', inicial: true, tropas: ['arq'], texto: 'Treina Arqueiros toda semana.' },
    forja: { nome: 'Forja Hammerfalling', arte: 'oficina', icone: 'forja', ouro: 250, material: 15, dias: 3, tropas: ['gua'], texto: 'Aço de Bottomstone. Libera os Escudos Downshield.', adj: { com: 'quartel', texto: 'Ao lado do Quartel: +1 de Ataque a Milicianos, Lanceiros e Escudos.' } },
    ermida: { nome: 'Altar dos Escudos', arte: 'igreja-aldeia', icone: 'igreja', ouro: 300, material: 15, dias: 3, tropas: ['cur'], texto: 'O santuário de Helm. Libera os Clérigos de Helm. +1 Favor a cada 3 dias.', adj: { com: 'enfermaria', texto: 'Ao lado da Casa de Cura: +5 pontos de baixas recuperadas.' } },
    mercado: { nome: 'Mercado das Caravanas', arte: 'tenda-mercado', icone: 'mercado', ouro: 250, material: 12, dias: 2, maximo: 2, tropas: [], texto: '+40 de Ouro por dia. Pode haver dois.' },
    estrebaria: { nome: 'Cavalariças Tanalar', arte: 'vila-2', icone: 'estabulo', ouro: 450, material: 20, dias: 4, tropas: ['cav'], texto: 'Montarias de guerra. Libera os Purple Dragons montados.' },
    torre: { nome: 'Torre dos Magos', arte: 'cidade', icone: 'torre-de-mago', ouro: 400, material: 20, dias: 4, tropas: ['pir'], texto: 'Libera os Magos de Guerra. +5 de Vigor máximo aos generais.', adj: { com: 'campo', texto: 'Ao lado do Campo de Tiro: +1 de Ataque a Arqueiros e Magos de Guerra.' } },
    enfermaria: { nome: 'Casa de Cura', arte: 'cidade-2', icone: 'hospital', ouro: 300, material: 15, dias: 3, tropas: [], texto: '+10 pontos de baixas recuperadas após vitórias.', adj: { com: 'ermida', texto: 'Ao lado do Altar dos Escudos: +5 pontos de baixas recuperadas.' } },
    vigia: { nome: 'Torre de Sinais Indesm', arte: 'farol-torre', icone: 'torre', ouro: 200, material: 12, dias: 2, tropas: [], texto: 'Quem sabe antes, golpeia antes. Avista incursões 3 dias antes. Defensores da capital: +2 de Defesa.' },
    salao: { nome: 'Salão da Rosa Branca', arte: 'templo', icone: 'luz-sagrada', ouro: 700, material: 30, dias: 5, tropas: ['sen'], exige: ['forja', 'ermida'], texto: 'Libera as Lâminas Rowanmantle.' },
    grifos: { nome: 'Poleiro Helstallion', icone: 'voar', ouro: 550, material: 25, dias: 4, tropas: ['gri'], exigeNo: 6, texto: 'Libera os Cavaleiros de Grifo. Exige Griffon Hill livre.', arte: 'torre-redonda' }
  };
  const MELHORIA_EDIFICIO = { ouro: 250, material: 15, dias: 2, bonus: 50 };
  const CIDADELA_INICIAL = [null, null, null, 'quartel', null, 'campo', null, null, null];

  /* ---------- Mapa ----------
     Posição, área clicável e estradas vêm de js/dados-mapa.js (GEO). "casa": sede de casa nobre (ver CASAS).
     obst: pedras fixas do campo de batalha [coluna, linha]; sem isso, são sorteadas.
     arte e artePerdida: ilustração do lugar nos painéis (vale a primeira que existir). */
  const NOS = [
    { nome: 'Tilverton', tipo: 'capital', regiao: 0, texto: 'A porta oriental do reino. Ruínas de uma feiticeira no alto, um quarto de milhão de pessoas embaixo.', slug: 'tilverton', casa: 'rowanmantle' },
    { nome: 'Black Crater', tipo: 'vila', regiao: 1, arte: ['marco-black-crater', 'moinho'], artePerdida: ['marco-black-crater-perdido', 'marco-black-crater', 'moinho-abandonado'], guarnicao: [['ras', 20], ['mas', 4]], saque: { ouro: 200 }, renda: { ouro: 20 }, texto: 'O posto dos Purple Dragons parou de mandar sinais há seis noites.', slug: 'black-crater' },
    { nome: 'Everflow', tipo: 'vila', regiao: 1, obst: [[6, 1], [6, 3], [6, 5], [5, 2], [4, 5]], guarnicao: [['ras', 24], ['cus', 7], ['mas', 4]], saque: { ouro: 200, material: 5 }, renda: { ouro: 25 }, texto: 'Halfhap ainda resiste atrás dos portões. Os Misrim não têm sede. Têm pressa.', slug: 'everflow', casa: 'misrim', fundo: ['batalha-campo'] },
    { nome: 'Bottomstone', tipo: 'mina', regiao: 1, guarnicao: [['ras', 30], ['mas', 8], ['mid', 6]], saque: { ouro: 100, material: 15 }, renda: { material: 2 }, texto: 'Se um Hammerfalling disse que a parede aguenta, ela aguenta. Até alguém cavar por baixo.', slug: 'bottomstone', casa: 'hammerfalling' },
    { nome: 'Hawkhar', tipo: 'ninho', chefe: 1, regiao: 1, guarnicao: [['mid', 26], ['sus', 5], ['mas', 6]], saque: { ouro: 500, material: 15 }, renda: {  }, texto: 'Mortos de uniforme azul-escuro patrulham o cais. A rede negra tem contas antigas com os Indesm.', slug: 'hawkhar', casa: 'indesm', fundo: ['batalha-campo'] },
    { nome: 'Darkenshield', tipo: 'passagem', regiao: 2, obst: [[5, 0], [5, 2], [5, 3], [5, 6]], guarnicao: [['ras', 46], ['mas', 18], ['car', 12]], saque: { ouro: 300 }, renda: { ouro: 25 }, texto: 'Já queimou uma vez, em 1352. Os Downshield juraram que seria a última.', slug: 'darkenshield', casa: 'downshield' },
    { nome: 'Griffon Hill', tipo: 'santuario', regiao: 2, guarnicao: [['ras', 48], ['cus', 22], ['car', 13], ['col', 2]], saque: { ouro: 300 }, renda: { graca: 1 }, texto: 'O céu escolhe o cavaleiro. Desta vez, o céu está cheio de flechas.', slug: 'griffon-hill', casa: 'helstallion' },
    { nome: 'Gnoll Pass', tipo: 'vila', regiao: 2, arte: ['marco-gnoll-pass', 'vila-2'], artePerdida: ['marco-gnoll-pass-perdido', 'marco-gnoll-pass', 'vila-queimada-2'], obst: [[3, 0], [4, 0], [5, 0], [3, 6], [4, 6], [5, 6]], guarnicao: [['mas', 26], ['cus', 34], ['car', 15], ['col', 2]], saque: { ouro: 400 }, renda: { ouro: 40 }, texto: 'Quem segura Castle Crag cobra pedágio até do vento.', slug: 'gnoll-pass' },
    { nome: 'Teerac Citadel', tipo: 'forte', regiao: 2, guarnicao: [['car', 22], ['ras', 56], ['col', 3], ['cus', 22], ['mas', 12]], saque: { ouro: 400, material: 15 }, renda: { ouro: 25 }, recruta: true, texto: 'Uma cidadela no meio de um lago, dentro de uma cratera. Algo bate nos túneis selados.', slug: 'teerac', casa: 'sorndrake' },
    { nome: 'Cidadela de Neidling', tipo: 'ninho', chefe: 2, regiao: 2, guarnicao: [['sru', 1], ['car', 22], ['ras', 60], ['cus', 36], ['mas', 24], ['col', 3]], saque: { ouro: 900, material: 20 }, renda: { ouro: 30 }, texto: 'Diziam que Srubaash morreu no Pátio do Rei. Os tambores discordam.', slug: 'neidling', casa: 'braelbane' },
    { nome: 'Startop Peak', tipo: 'passagem', regiao: 3, arte: ['marco-startop-peak', 'monolito'], artePerdida: ['marco-startop-peak-perdido', 'marco-startop-peak', 'covil-de-ossos'], guarnicao: [['asa', 22], ['car', 28], ['cus', 50], ['sus', 16]], saque: { ouro: 600 }, renda: {  }, texto: 'Alusair caiu numa emboscada aqui. A pedra guarda o lugar para o próximo.', slug: 'startop-peak' },
    { nome: 'Portal Netherese', tipo: 'santuario', regiao: 3, arte: ['marco-portal-netherese', 'igreja-aldeia'], artePerdida: ['marco-portal-netherese-perdido', 'marco-portal-netherese', 'altar-maligno'], guarnicao: [['sus', 26], ['mid', 46], ['car', 24], ['col', 7]], saque: { ouro: 600 }, renda: { graca: 1 }, texto: 'Os Rowanmantle lacraram o arco. O brilho azul não leu o lacre.', slug: 'portal-netherese', fundo: ['batalha-ruinas'] },
    { nome: 'Wyvernwatch', tipo: 'forte', regiao: 3, arte: ['marco-wyvernwatch', 'fortim'], artePerdida: ['marco-wyvernwatch-perdido', 'marco-wyvernwatch', 'castelo-ruina'], guarnicao: [['asa', 34], ['sus', 19], ['car', 38], ['col', 6], ['cus', 36]], saque: { ouro: 900 }, renda: {  }, texto: 'O castelo de um traidor. As wyverns ficaram com o aluguel.', slug: 'wyvernwatch' },
    { nome: 'Covil de Grinnsira', tipo: 'ninho', chefe: 3, regiao: 3, arte: ['marco-covil-grinnsira', 'forte-3'], artePerdida: ['marco-covil-grinnsira-perdido', 'marco-covil-grinnsira', 'fortaleza-demoniaca'], guarnicao: [['ara', 1], ['asa', 28], ['col', 10], ['car', 42], ['cus', 66]], saque: {  }, renda: {  }, texto: 'Metade das tribos obedece a uma voz que nunca viu. Ela mora aqui.', slug: 'covil-grinnsira', fundo: ['batalha-covil'] }
  ];
  const ESTRADAS = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [5, 6], [5, 7], [6, 8], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [11, 12], [12, 13]];
  NOS.forEach((n, i) => Object.assign(n, GEO.nos[i]));
  ESTRADAS.forEach(e => e.push(GEO.estradas[e.join('-')]));
  const REGIOES = [
    { nome: 'Tilverton', fundo: ['batalha-campo'], furia: 0 },
    { nome: 'Moonsea Ride', cor: '#8C6A9E', rotulo: { x: 41, y: 95, tam: 25 }, poligono: null, fundo: ['batalha-ravinas'], furia: 0, nevoa: '214,178,120' },
    { nome: 'Stonebolt Trail', cor: '#B5653A', rotulo: { x: 80, y: 75, tam: 24 }, poligono: null, fundo: ['batalha-ravinas'], furia: 2, nevoa: '168,84,46' },
    { nome: 'Boca do Deserto', cor: '#D9A441', rotulo: { x: 48, y: 11, tam: 22 }, poligono: null, fundo: ['batalha-deserto'], furia: 4, nevoa: '150,38,24' }
  ];
  const MAPA = { imagem: ['map/stonelands'], sombra: ['map/stonelands-sombra'], largura: GEO.largura, altura: GEO.altura, terra: GEO.terra, rotulos: GEO.rotulos, vizinhas: GEO.vizinhas };
  const TIPOS_NO = { capital: 'Capital', vila: 'Povoado', mina: 'Minas', ninho: 'Fortaleza inimiga', passagem: 'Passagem', santuario: 'Lugar sagrado', forte: 'Forte' };

  /* ---------- Dificuldades ----------
     guarnicao: tamanho das guarnições; crescimento: por semana; fortaleza: multiplicador extra das três fortalezas; ataque: bônus de Ataque da horda; ouro: renda diária de Tilverton;
     enfermaria: % de baixas que voltam após vitória; retirada: idem após derrota; incursaoMede: força das incursões, sobre o valor do seu maior exército;
     incursaoIntervalo: dias entre elas; parada: dias sem tomar um lugar até a moral cair, e quanto cai por dia */
  const DIFICULDADES = {
    recruta: { nome: 'Recruta', icone: 'recrutas', guarnicao: 0.85, crescimento: 0.03, fortaleza: 1, ataque: 0, ouro: 130, enfermaria: 55, incursaoMede: 0.4, incursaoPiso: 0.3, incursaoIntervalo: 9, parada: { dias: 12, moral: 1 }, retirada: 55, texto: 'Guarnições menores e mais feridos recuperados. Para aprender ou descansar.' },
    veterano: { nome: 'Veterano', icone: 'medalha', guarnicao: 1.15, crescimento: 0.04, fortaleza: 1, ataque: 0, ouro: 125, enfermaria: 45, incursaoMede: 1.3, incursaoPiso: 0.35, incursaoIntervalo: 10, parada: { dias: 7, moral: 2 }, retirada: 45, texto: 'A horda cresce toda semana, e nem toda incursão deve ser enfrentada de peito aberto.' },
    implacavel: { nome: 'Implacável', icone: 'caveira', guarnicao: 1.3, crescimento: 0.055, fortaleza: 1, ataque: 2, ouro: 125, enfermaria: 35, incursaoMede: 1.35, incursaoPiso: 0.5, incursaoIntervalo: 9, parada: { dias: 7, moral: 2 }, retirada: 35, texto: 'A horda bate forte e guarda o que toma. Para quem já marchou uma vez.' }
  };

  /* ---------- Cartas ----------
     Efeitos: ouro, material, graca, moral, tropas:{tipo:n}, vigor, ou marcadores tratados em campanha.js */
  const CARTAS = {
    celeiros: { titulo: 'Inverno Seco', arte: 'casas/rowanmantle-castelo', texto: 'A caravana de grãos não chegou, e o pão encolheu. As vilas olham para os celeiros de Tilverton.', opcoes: [
      { nome: 'Abrir os celeiros', ef: { ouro: -150, moral: 12 } },
      { nome: 'Racionar', ef: { moral: -6 } },
      { nome: 'Requisitar grãos', ef: { ouro: 200, moral: -14 } }] },
    desertor: { titulo: 'O Desertor', arte: 'art/guerreiro-solitario', texto: 'Um lanceiro largou o posto em Tilver\'s Gap. Tem dezessete anos.', opcoes: [
      { nome: 'Perdoar', ef: { moral: 5, tropas: { lan: -4 } } },
      { nome: 'Trabalhos forçados', ef: { material: 8 } },
      { nome: 'Punição exemplar', ef: { moral: -8, atq: { v: 1, dias: 7 } } }] },
    corvo: { titulo: 'A Mesa do Windlord\'s Rest', arte: 'art/cavaleiro-moinho', texto: 'Purple Dragons da reserva bebem perto da lareira. Voltariam à sela, por soldo dobrado.', opcoes: [
      { nome: 'Pagar os cavaleiros', ef: { ouro: -450, tropas: { cav: 8 } } },
      { nome: 'Só os arqueiros', ef: { ouro: -200, tropas: { arq: 14 } } },
      { nome: 'Deixar que descansem', ef: { moral: 3 } }] },
    sinos: { titulo: 'Sinos na Poeira', arte: 'casas/helstallion-castelo', texto: 'Um santuário isolado toca há três noites. Ninguém sabe quem puxa a corda.', opcoes: [
      { nome: 'Enviar socorro', ef: { tropas: { mil: -10 }, graca: 2, moral: 8 } },
      { nome: 'Marcar no mapa', ef: { revelar: 2 } },
      { nome: 'Ignorar', ef: { moral: -3 } }] },
    ferro: { titulo: 'A Bigorna Rachada', arte: 'casas/hammerfalling-castelo', texto: 'Os Hammerfalling só dão conta de um pedido esta semana.', opcoes: [
      { nome: 'Armaduras', ef: { def: { v: 1, dias: 10 } } },
      { nome: 'Selos para as ruínas', ef: { graca: 2 } },
      { nome: 'Vender o aço', ef: { ouro: 250 } }] },
    refugiados: { titulo: 'Fugitivos de Neidling', arte: 'art/retirada', texto: 'Trezentos bedines diante do Cormyr Gate, e a noite cai.', opcoes: [
      { nome: 'Acolher todos', ef: { ouro: -200, tropas: { mil: 30 }, moral: 6 } },
      { nome: 'Só quem luta', ef: { tropas: { mil: 18 }, moral: -6 } },
      { nome: 'Fechar o portão', ef: { moral: -12 } }] },
    mapa: { titulo: 'O Mapa Esquecido', arte: 'casas/indesm-lorde', texto: 'Os Rogues of Tilverton esqueceram um mapa de trilhas sobre a sua mesa. Ou deixaram.', opcoes: [
      { nome: 'Seguir a trilha', ef: { emboscada: 1 } },
      { nome: 'Vender o mapa', ef: { ouro: 180 } }] },
    febre: { titulo: 'Febre no Acampamento', arte: 'art/muralha-inverno', texto: 'Os clérigos pedem silêncio e água limpa. Aqui, os dois são caros.', opcoes: [
      { nome: 'Quarentena', ef: { parar: 2 } },
      { nome: 'Remédios de Arabel', ef: { ouro: -250 } },
      { nome: 'Marchar assim mesmo', ef: { baixas: 8 } }] },
    conselho: { titulo: 'Conselho Dividido', arte: 'casas/rowanmantle-lorde', texto: 'Lorde Eleno quer muralhas. Os Purple Dragons querem cavalos.', opcoes: [
      { nome: 'Muralhas', ef: { obraMetade: 1 } },
      { nome: 'Cavalos', ef: { cavMais: 50 }, exige: 'estrebaria' },
      { nome: 'Ouvir as tropas', ef: { moral: 8 } }] },
    semente: { titulo: 'O Fragmento', arte: 'casas/sorndrake-lorde', texto: 'A pedra netherese pulsa debaixo do pano. Os Rowanmantle pedem que ninguém a toque.', opcoes: [
      { nome: 'Estudar', ef: { vigorMax: 10, incursaoMaior: 20 }, tardio: true },
      { nome: 'Lacrar com um clérigo de Helm', ef: { graca: 2 } },
      { nome: 'Vender a um colecionador', ef: { moral: -5, ouro: 300 } }] },
    nomes: { titulo: 'Noite dos Nomes', arte: 'casas/downshield-castelo', texto: 'Leem em voz alta o nome de quem caiu. A lista passou de uma página.', opcoes: [
      { nome: 'Vigília até o amanhecer', ef: { parar: 1, moral: 15 } },
      { nome: 'Discurso breve', ef: { moral: 6 } },
      { nome: 'Seguir em frente', ef: { moral: -4, vigor: 5 } }] },
    piada: { titulo: 'Quantos Goblins', arte: 'art/guerreiro-solitario', texto: 'Quantos goblins são precisos para atravessar uma muralha? Um pergaminho com a resposta corre o acampamento.', opcoes: [
      { nome: 'Ler em voz alta', ef: { moral: 7 } },
      { nome: 'Confiscar o pergaminho', ef: { moral: -3, graca: 1 } }] },
    brinde: { titulo: 'O Último Brinde', arte: 'casas/braelbane-castelo', texto: 'Neidling é nossa outra vez. Restam um barril e a estrada do deserto.', especial: true, opcoes: [
      { nome: 'Festa', ef: { ouro: -300, moral: 20 } },
      { nome: 'Treino', ef: { atqPerm: 1 } },
      { nome: 'Poupar', ef: { ouro: 400 } }] },
    chama: { titulo: 'Última Fogueira', arte: 'casas/misrim-castelo', texto: 'Os portões ficaram abertos esta noite. Ninguém quis fechá-los. Ainda dá tempo de acender alguma coisa.', especial: true, opcoes: [
      { nome: 'Acender a fogueira', ef: { ouroPct: -50, moralFixa: 25 } },
      { nome: 'Deixar apagar', ef: {  } }] }
  };

  /* ---------- Casas nobres: cena ao libertar a sede ----------
     Imagens em assets/casas/<casa>-{lorde,rosto,castelo,emblema,bandeira}.webp */
  const CASAS = {
    rowanmantle: { nome: 'Rowanmantle', lorde: 'Eleno Rowanmantle', sede: 'Castelo Whitepetal', lema: 'True to the End', fala: 'A espada vence batalhas. A memória impede que elas voltem. Leve as duas.' },
    misrim: { nome: 'Misrim', lorde: 'Zahira Misrim', sede: 'Halfhap', lema: 'We Endure the Time', fala: 'Vocês chegaram com sede. Nós guardamos água para três anos.' },
    hammerfalling: { nome: 'Hammerfalling', lorde: 'Dain Hammerfalling', sede: 'Bottomstone Keep', lema: 'Crafting Our Destiny', fala: 'A parede aguentou. Eu disse que aguentava.' },
    indesm: { nome: 'Indesm', lorde: 'Sereth Indesm', sede: 'Castelo Hawkhar', lema: 'We Watch Through Storms', fala: 'Eu sabia que viriam. Só não sabia se a tempo.' },
    downshield: { nome: 'Downshield', lorde: 'Farid Downshield', sede: 'Castelo de Darkenshield', lema: 'We Never Break', fala: 'Darkenshield caiu uma vez. Duas, não.', seGeneral: 'Em casa. Amanhã seguimos.' },
    helstallion: { nome: 'Helstallion', lorde: 'Aric Helstallion', sede: 'Griffon Roost', lema: 'Born to the Heights', fala: 'Os grifos desceram sozinhos para olhar vocês. Isso é um elogio.' },
    sorndrake: { nome: 'Sorndrake', lorde: 'Korlys Sorndrake', sede: 'Stormwatch Keep', lema: 'Lightning Remembers All', fala: 'Não encostem no cobre. Estou quase terminando.', seGeneral: 'Quem mexeu na minha bancada?' },
    braelbane: { nome: 'Braelbane', lorde: 'Saahir al-Ghani Braelbane', sede: 'Sandwatch', lema: 'Steel and Blood, Sand and Wind', fala: 'Andei vinte dias para ver a minha própria porta. Abram.', seGeneral: 'O deserto julgou. A casa é nossa.' }
  };

  const CONSELHOS = {
    1: { titulo: 'A Moonsea Ride está aberta', opcoes: [{ id: 'guerra', nome: 'Conselho de Guerra', icone: 'recrutas', texto: '+15% de recrutas por semana em todos os edifícios.' }, { id: 'logistica', nome: 'Conselho de Logística', icone: 'logistica', texto: 'Obras custam 20% menos.' }], arte: 'casas/misrim-castelo' },
    2: { titulo: 'Neidling é de Cormyr', opcoes: [{ id: 'aco', nome: 'Conselho do Aço', icone: 'armadura', texto: '+1 de Defesa para todos os exércitos.' }, { id: 'luz', nome: 'Conselho da Luz', icone: 'hospital', texto: '+10 pontos de baixas recuperadas após vitórias.' }], arte: 'casas/braelbane-castelo' }
  };

  const RECURSOS = {
    ouro: { nome: 'Ouro', icone: 'ouro' },
    material: { nome: 'Material', icone: 'materiais' },
    graca: { nome: 'Favor', icone: 'influencia', dica: 'Favor da Coroa. Suzail atende a pedidos de quem segura a fronteira.' },
    moral: { nome: 'moral', icone: 'moral' }
  };
  const BENCAOS = {
    vigor: { nome: 'Poções de Suzail', icone: 'energia', graca: 2, texto: '+10 de Vigor ao general selecionado.' },
    moral: { nome: 'Proclamação Real', icone: 'moral', graca: 3, texto: '+10 de moral.' },
    obra: { nome: 'Engenheiros da Coroa', icone: 'oficina', graca: 4, texto: 'Conclui a obra atual.' },
    sentinelas: { nome: 'Juramento da Rosa', icone: 'luz-sagrada', graca: 6, texto: '3 Lâminas Rowanmantle se apresentam ao exército selecionado.' }
  };

  /* ---------- Decretos: um por vez, escolhido pelo jogador ----------
     no: lugar que precisa estar livre. custo em recursos. mods lidos por campanha.js */
  const DECRETOS = {
    celeiros: { nome: 'Celeiros Abertos', icone: 'moral', no: 0, dias: 7, custo: { ouro: 150 }, texto: '+2 de moral por dia.', mods: { moral: 2 } },
    cisternas: { nome: 'Cisternas de Halfhap', icone: 'hospital', no: 2, dias: 7, custo: { graca: 2 }, texto: 'Mais 10% das baixas voltam depois de cada vitória.', mods: { enfermaria: 10 } },
    turno: { nome: 'Turno Dobrado', icone: 'oficina', no: 3, dias: 7, custo: { ouro: 100 }, texto: 'Obras custam 25% menos.', mods: { obra: 0.75 } },
    pedagio: { nome: 'Pedágio do Rio', icone: 'ouro', no: 4, dias: 10, custo: { moral: 8 }, texto: '+25% de renda de Ouro.', mods: { ouro: 25 } },
    ronda: { nome: 'Ronda dos Escudos', icone: 'escudo-magico', no: 5, dias: 7, custo: { ouro: 250 }, texto: '+1 de Defesa em todas as batalhas.', mods: { def: 1 } },
    mensageiros: { nome: 'Mensageiros Alados', icone: 'recrutas', no: 6, dias: 10, custo: { graca: 3 }, texto: '+20% de recrutas na virada da semana.', mods: { recrutas: 20 } }
  };

  /* ---------- Comandantes da horda: valem enquanto o "tipo" estiver na guarnição ---------- */
  const COMANDANTES = {
    4: { tipo: 'sus', nome: 'Voz da Rede Negra', passiva: 'Contas Antigas', texto: 'Magos Zhentarim e Midnight Men têm +1 de Ataque.', mods: { atqTipo: { sus: 1, mid: 1 } } },
    9: { tipo: 'sru', nome: 'Rei Srubaash', passiva: 'Guarda do Pátio', texto: 'Goblins e orcs têm +1 de Defesa enquanto o rei comanda.', mods: { defTipo: { ras: 1, cus: 1, car: 1 } } },
    13: { tipo: 'ara', nome: 'Grinnsira', passiva: 'Terror da Wyrm', texto: 'O seu exército luta com 1 a menos de moral.', mods: { moralInimiga: -1 } }
  };

  const REGRAS = {
    largura: 9,
    altura: 7,
    moralPct: 8,
    exaustaoRodada: 8,
    exaustaoPct: 35,
    rodadaMax: 20,
    tiroLongo: 6,
    velCarga: 6,
    debandada: 0.5,
    esquadroesCampo: 12,
    uniao: { muitos: 5, poucos: 2, regiao: 2 },
    inicio: { ouro: 400, material: 20, graca: 2, moral: 60, exercito: [['mil', 40], ['arq', 15], ['lan', 8]] },
    materialDia: 2,
    gracaDias: 3,
    incursaoDia: 10,
    vigorBase: 20,
    vigorNivel: 5,
    vigorDia: 5,
    guarnicaoCapital: 50,
    guarnicaoSemana: 12,
    moralVitoria: 5,
    moralChefe: 15,
    moralDerrota: -8,
    moralNo: -3,
    moralRecuo: -4,
    folegoDerrota: 5,
    paradaPiso: 20,
    incursaoDesgaste: 15,
    incursaoTeto: 1.5,
    incursaoVaria: 0.4,
    semanasCresce: 7,
    recompoe: 20,
    eclipseDano: 350,
    eclipseUsos: 6
  };

  /* ---------- Ambientação: todo nome próprio e frase que cita o cenário mora neste arquivo ----------
     {capital}, {posto}, {ninho1}, {final} e {chefe} saem de NOS e UNIDADES. */
  const AMBIENTE = { chave: 'segunda-marcha', titulo: 'Guerras Cormyrianas', linhas: ['Guerras', 'Cormyrianas'], sobre: 'Stonelands: A Segunda Marcha', faccao: 'Cormyr', inimigo: 'Horda', pinturas: ['casas/sorndrake-castelo', 'casas/braelbane-castelo', 'casas/downshield-castelo'], logo: 'Guerras Cormyrianas', ornamento: 'ui/ornamento-titulo', pinturaVitoria: 'casas/rowanmantle-castelo', pinturaDerrota: 'casas/downshield-castelo', cidadela: 'casas/rowanmantle-castelo', abertura: 'rowanmantle', estandarte: ['map/estandarte-cormyr'], estandarteInimigo: ['map/estandarte-horda', 'map/estandarte-inimigo'], fumaca: ['map/ocupado'] };
  const TEXTOS = {
    abertura: 'Há sessenta anos, a Marcha de Ferro limpou as Stonelands. Agora os tambores voltaram: Neidling caiu, a Moonsea Ride está cortada e as tribos obedecem a uma só voz. Tilverton lhe entrega sessenta e três soldados e um mapa. Marche.',
    novaTitulo: 'Quem conduz a marcha?',
    inicioDiario: 'A Segunda Marcha deixa os portões de {capital}.',
    renda0: 'Impostos de Tilverton',
    renda1: 'Pedreiros da cidade',
    renda2: 'Boa vontade da corte',
    noMeu: 'Cormyr',
    noInimigo: 'Horda',
    deMeu: 'De Cormyr.',
    deInimigo: 'Nas mãos da horda.',
    tomado: '{no} volta a ser de Cormyr.',
    capitalDica: 'Capital das Stonelands. Se ela cair, a campanha termina.',
    capitalResiste: '{capital} resistiu.',
    soNosFortes: 'Só em {capital} ou em {posto}.',
    noForteVigor: 'Em {capital}',
    segundoBloqueado: 'Segundo exército: liberte {ninho1}',
    segundoDica: 'Ao libertar {ninho1}, outro general se junta à marcha com tropas próprias.',
    furia: 'Fúria da horda',
    furiaDica: 'Quanto mais perto do covil e maior a dificuldade, melhor a horda luta.',
    parada: 'A marcha está parada. Moral −{v} por dia até tomar um lugar.',
    incursao: 'Incursão',
    incursaoDica: 'Chega a {capital} em {dias}. Toma os lugares por onde passa.',
    defenda: 'Defenda {capital}: incursão em {dias}.',
    objetivoFinal: 'Derrote Grinnsira no covil.',
    objetivoNinho: 'Tome: {no}.',
    moralFim: 'Moral em 0. A marcha se desfaz em {dias}.',
    semanaDica: 'No primeiro dia de cada semana chegam novos recrutas e as guarnições da horda crescem.',
    cidadela: 'Tilverton',
    bencaos: 'Um pedido por dia. Cormyr lhe deve {graca}.',
    guiaComeco: 'Comece por aqui. Clique em {no}.',
    nivelTitulo: '{general} chega ao nível {nivel}',
    segundoTitulo: 'Outro estandarte na estrada',
    segundoTexto: 'Com {ninho1} livre, outro general aceita o comando de um segundo exército, já com tropas em {capital}.',
    wyrmFoge: 'A wyrm bate em retirada',
    wyrmFogeTexto: 'Com uma asa rasgada, Grinnsira sobe sobre Anauroch e não olha para trás. A horda vê, e larga as armas.',
    vitoria: 'A Segunda Marcha venceu',
    vitoriaTexto: 'Grinnsira fugiu ferida sobre Anauroch, e as tribos acordaram sem dono. Em {capital}, alguém já discute o preço do pedágio.',
    derrotaCapital: 'Tilverton caiu',
    derrotaCapitalTexto: 'A porta oriental do reino está aberta. Em Arabel, começam a contar os dias.',
    derrotaMoral: 'A marcha se desfez',
    derrotaMoralTexto: 'Ninguém ordenou a retirada. Certa manhã, a estrada para o sul estava cheia e o acampamento, vazio.',
    ajObjetivo: '<p>Tome os lugares do mapa, um vizinho de cada vez, até o <b>{final}</b>, e derrote {chefe}. Você perde se <b>{capital}</b> cair ou se a moral ficar em 0 por 3 dias seguidos.</p><p>Perder uma batalha não encerra nada: o general volta ferido por 3 dias, e a guarnição inimiga guarda as perdas que sofreu.</p>',
    ajDias: '<p>Exércitos andam <b>1 lugar por dia</b> e seguem a rota sozinhos. <b>Até algo acontecer</b> passa os dias e para quando há uma decisão.</p><p>No 1º dia de cada semana chegam recrutas. As guarnições da horda crescem no mesmo dia, mais nas dificuldades altas.</p><p>Quem para de avançar perde moral: {parada} dias sem tomar um lugar, e ela cai todo dia até a marcha andar.</p><p>Um <b>decreto</b> por vez, por alguns dias. Cada casa libertada abre mais um.</p>',
    ajRecrutas: '<p>Recrute de qualquer lugar. Em {capital} e em {posto} a tropa entra na hora; longe dali, ela viaja por metade da distância em dias.</p><p><b>Casas Unidas:</b> um exército com 5 ou mais tipos de tropa luta com +1 de moral. Com 1 ou 2 tipos, da Stonebolt Trail em diante, luta com −1.</p><p>O nível do general define quantos esquadrões diferentes ele leva. Tropa sem vaga pode ficar na guarnição, que também defende a capital.</p>',
    ajGeneral: '<p>O general não entra na grade. Uma vez por rodada, na vez de um esquadrão seu, ele usa um poder e gasta <b>Vigor</b>. O Vigor volta 5 por dia, ou inteiro em {capital}.</p><p>Cada nível dá +1 de Ataque e Defesa ao exército e uma escolha entre duas melhorias.</p>',
    ajContra: '<p><b>Lanceiros</b> seguram Worgs e Wyverns.<br><b>Magos de Guerra e Purple Dragons</b> derrubam Trolls, que ignoram metade dos tiros comuns.<br><b>Purple Dragons e Grifos</b> caçam Arqueiros Orcs e Magos Zhentarim.<br><b>Escudos Downshield</b> moem Goblins, porque revidam sempre.</p>',
    ajIncursoes: '<p>A partir do dia 10, a horda envia incursões rumo à capital. A rota e os dias restantes aparecem no mapa. Intercepte com um exército no caminho, ou deixe tropas na guarnição. A horda mede o seu maior exército antes de mandar gente: umas são pequenas, outras pedem os dois exércitos juntos. A cada lugar que toma, a incursão perde 15% da tropa. Vencer a fortaleza inimiga da região dá 7 dias de trégua.</p>',
    terraFechada: 'Em breve',
    titulos: { quase: 'Quase em Casa', brasa: 'Fogueira Teimosa', nome: 'Nome na Lista', limpa: 'Marcha Impecável', rapida: 'Relâmpago das Stonelands', nomes: 'Guardião dos Nomes', media: 'Comando da Segunda Marcha', longa: 'A Marcha Mais Longa' },
    casaLibertada: '{sede} está livre',
    casaBotao: 'Hastear o estandarte',
    guiaLote: 'A linha dourada marca um bônus. A Forja ao lado do Quartel dá +1 de Ataque à infantaria. Escolha este terreno.',
    guiaObra: 'Confirme a obra. Leva 3 dias e libera os Escudos Downshield.',
    bencaosTitulo: 'Pedidos à Coroa',
    bencaosDica: 'Gaste Favor com pedidos a Suzail. Atalho: B',
    aberturaBotao: 'Marchar',
    creditosExtra: '<p>Mapa das Stonelands, retratos, castelos e estandartes das casas nobres: arte do autor da campanha. Cormyr e os Forgotten Realms pertencem à Wizards of the Coast; este é um projeto de fã, sem fins comerciais.</p>'
  };

  /* Tela "Escolha a campanha" */
  const MUNDO = {
    titulo: 'Cormyr, 1522 DR', chamada: 'Escolha a campanha', aberta: 'Campanha disponível', fechada: 'Em breve', entrar: 'Abrir Stonelands', arte: { luz: ['map/cormyr'], sombra: ['map/cormyr-sombra'] }, largura: GEO.mundo.largura, altura: GEO.mundo.altura,
    regioes: {
      stonelands: { nome: 'Stonelands', texto: 'A linha onde o reino enfrenta o desconhecido. 14 lugares, 3 generais, uma wyrm.', aberta: true },
      veilstone: { nome: 'Veilstone', texto: 'Gigantes juramentados vigiam as Goblin Marches.', aberta: false },
      ferlin: { nome: 'Ferlin', texto: 'O pântano virou floresta. Nem tudo saiu dele.', aberta: false },
      swordmark: { nome: 'Swordmark', texto: 'Fortalezas no fio dos Storm Horns.', aberta: false },
      crownlands: { nome: 'Crownlands', texto: 'Suzail, o trono e quem o cobiça.', aberta: false },
      helmlands: { nome: 'Helmlands', texto: 'Arabel ainda canta sobre os reis dragões.', aberta: false },
      elfhold: { nome: 'Elfhold', texto: 'A Hullack Forest escolhe quem entra.', aberta: false },
      volkumburgh: { nome: 'Volkumburgh', texto: 'Um reino anão espera embaixo dos Thunder Peaks.', aberta: false },
      shieldmark: { nome: 'Shieldmark', texto: 'Aqui se caçam dragões por ofício.', aberta: false },
      horselands: { nome: 'Horselands', texto: 'Estepe aberta, onde cavalo vale mais que muralha.', aberta: false },
      'costa-do-dragao': { nome: 'Costa do Dragão', texto: 'Portos, piratas e um preço para cada coisa.', aberta: false }
    }
  };

  for (const k in MUNDO.regioes) Object.assign(MUNDO.regioes[k], GEO.mundo.regioes[k]);

  const posto = NOS.find(n => n.recruta);
  /* Texto do cenário com as lacunas preenchidas */
  function txt(chave, v) {
    const base = { capital: NOS[0].nome, posto: posto ? posto.nome : NOS[0].nome, ninho1: NOS.find(n => n.chefe === 1).nome, final: NOS.find(n => n.chefe === 3).nome, chefe: UNIDADES.ara.nome };
    return TEXTOS[chave].replace(/\{(\w+)\}/g, (t, k) => v && v[k] !== undefined ? v[k] : base[k] !== undefined ? base[k] : t);
  }

  const DADOS = { MAPA, MUNDO, CASAS, AMBIENTE, TEXTOS, RECURSOS, txt, UNIDADES, TRACOS, PODERES, GENERAIS, NIVEIS, EDIFICIOS, MELHORIA_EDIFICIO, CIDADELA_INICIAL, NOS, ESTRADAS, REGIOES, TIPOS_NO, DIFICULDADES, CARTAS, CONSELHOS, BENCAOS, DECRETOS, COMANDANTES, REGRAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = DADOS;
  else raiz.DADOS = DADOS;
})(typeof window !== 'undefined' ? window : globalThis);
