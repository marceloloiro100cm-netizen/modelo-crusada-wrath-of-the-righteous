/* AMBIENTAÇÃO: Stonelands de Cormyr, 1522 DR. Fonte para substituir os textos de js/dados.js.
   Não é carregado pelo jogo. Chaves iguais às de dados.js; o que não aparece aqui não muda (números, ids, efeitos).
   Convenções da campanha: nomes de casas, cidades e ordens em inglês; texto em pt-BR; sem travessão longo. */
module.exports = {
  AMBIENTE: {
    chave: 'segunda-marcha', titulo: 'Stonelands: A Segunda Marcha', linhas: ['A Segunda', 'Marcha'],
    sobre: 'Stonelands de Cormyr, 1522 DR', faccao: 'Cormyr', inimigo: 'Horda',
  },

  UNIDADES: { // só nome/um/papel; números iguais, salvo as novas
    mil: { nome: 'Milicianos', um: 'Miliciano' },
    lan: { nome: 'Lanceiros', um: 'Lanceiro' },
    arq: { nome: 'Arqueiros', um: 'Arqueiro' },
    gua: { nome: 'Escudos Downshield', um: 'Escudo Downshield' },
    cur: { nome: 'Clérigos de Helm', um: 'Clérigo de Helm' },
    cav: { nome: 'Purple Dragons', um: 'Purple Dragon' },          // lanceiros montados veteranos
    pir: { nome: 'Magos de Guerra', um: 'Mago de Guerra' },
    sen: { nome: 'Lâminas Rowanmantle', um: 'Lâmina Rowanmantle' }, // guerreiros arcanos da Major House
    gri: { NOVA: true, nome: 'Cavaleiros de Grifo', um: 'Cavaleiro de Grifo', lado: 0, atq: 13, def: 10, min: 16, max: 21, pv: 62, vel: 8, inic: 12, ouro: 130, cresc: 4, edificio: 'grifos', voa: true, tracos: ['voo'], papel: 'Ataque aéreo' },

    ras: { nome: 'Goblins', um: 'Goblin' },
    cus: { nome: 'Arqueiros Orcs', um: 'Arqueiro Orc' },
    mas: { nome: 'Cavaleiros de Worg', um: 'Cavaleiro de Worg' },
    car: { nome: 'Saqueadores Orcs', um: 'Saqueador Orc' },
    asa: { nome: 'Wyverns', um: 'Wyvern' }, // ajustar ao sprite que existir (fera voadora)
    sus: { nome: 'Magos Zhentarim', um: 'Mago Zhentarim' },
    col: { nome: 'Trolls das Ravinas', um: 'Troll das Ravinas' },
    mid: { NOVA: true, nome: 'Midnight Men', um: 'Midnight Man', lado: 1, atq: 9, def: 8, min: 5, max: 7, pv: 26, vel: 4, inic: 5, ouro: 36, tracos: ['vontade', 'ossos'], papel: 'Mortos em formação' },
    sru: { NOVA: true, nome: 'Rei Srubaash', um: 'Rei Srubaash', lado: 1, chefe: true, atq: 14, def: 12, min: 30, max: 40, pv: 380, vel: 4, inic: 8, ouro: 600, tracos: ['tambores'], papel: 'Rei goblin de Neidlig' },
    ara: { nome: 'Grinnsira', um: 'Grinnsira', papel: 'A grande wyrm vermelha' }, // pode voar, se o equilíbrio permitir
  },
  TRACOS: {
    acido: { nome: 'Pontas Farpadas', texto: 'Cada tiro tira 1 de Defesa do alvo, até 3.' },
    bote: { nome: 'Bote do Worg', texto: 'Ataca sem sofrer retaliação.' },
    frenesi: { nome: 'Fúria Orc', texto: '+25% de dano com metade do efetivo ou menos.' },
    pavor: { nome: 'Medo Negro', texto: 'Cada tiro tira 1 de moral de combate do alvo, até o mínimo de -3.' },
    couraca: { nome: 'Pele de Pedra', texto: 'Sofre metade do dano de tiros. Poderes do general causam dano normal.' },
    labareda: { nome: 'Fogo de Guerra', texto: 'O fogo atinge também os inimigos vizinhos ao alvo, com metade do dano.' },
    varredura: { nome: 'Cauda e Garras', texto: 'O golpe atinge também os vizinhos do alvo, com metade do dano.' },
    eclipse: { nome: 'Sopro de Fogo', texto: 'Grinnsira enche o peito e marca um esquadrão. No começo da rodada seguinte, o sopro causa 350 de dano. Quem estiver em posição de Defesa sofre metade. Seis vezes por batalha.' },
    ossos: { NOVO: true, nome: 'Só Ossos', texto: 'Sofre 25% menos dano de flechas e tiros comuns.' },
    tambores: { NOVO: true, nome: 'Tambores de Hlundadim', texto: 'Goblins, orcs e worgs ao lado do rei causam +20% de dano.' },
  },

  GENERAIS: {
    odila: { nome: 'Farid Downshield', titulo: 'Marechal', casa: 'downshield', cor: '#5E7F4E',
      lema: 'Nunca quebramos.',
      sobre: 'Senhor de Darkenshield. Escudo cormyriano, cimitarra do deserto. Defesa e ordem: perdoa erros de posição. Bom para a primeira campanha.' },
    caio: { nome: 'Saahir Braelbane', titulo: 'Batedor', casa: 'braelbane', cor: '#B23A35',
      lema: 'O deserto não é inimigo. É juiz.',
      sobre: 'Lorde bedine de Neidling, sem Neidling. Mobilidade e armadilhas: recompensa quem planeja a primeira rodada.' },
    ysolda: { nome: 'Korlys Sorndrake', titulo: 'Arcanista', casa: 'sorndrake', cor: '#3F64A8',
      lema: 'O relâmpago se lembra de tudo.',
      sobre: 'Oitenta e dois anos, uma vida de bobinas e tempestades, e um dragão azul no currículo. Dano direto e controle: acerta o que as tropas não alcançam.' },
  }, // retrato: assets/casas/<casa>-lorde.webp; rosto: assets/casas/<casa>-rosto.webp
  PODERES: { // efeitos iguais
    avanco: { nome: 'Ordem de Avanço' }, muralha: { nome: 'Muro de Escudos' }, brado: { nome: 'Pelo Trono do Dragão' }, reserva: { nome: 'Última Reserva' },
    presa: { nome: 'Presa Marcada' }, fosso: { nome: 'Areia Traiçoeira', texto: 'Arma 3 casas com fossos cobertos de areia. O inimigo que pisar sofre {fosso} de dano e para ali.' },
    chuva: { nome: 'Chuva de Flechas' }, emboscada: { nome: 'Véu de Areia', texto: 'Só na 1ª rodada: a tempestade cega a horda e todos os inimigos agem por último.' },
    lanca: { nome: 'Lança de Raio', icone: 'raio' }, nevoa: { nome: 'Muralha de Poeira' }, veu: { nome: 'Bobina de Cobre' },
    estrela: { nome: 'Fúria de Ghondalaath', icone: 'tempestade', texto: 'Causa {estrela} de dano na casa escolhida e nas vizinhas{estrelaAliados}. 1 vez por batalha.' },
  },
  MELHORIAS: { // renomear onde citar poderes ou tropas antigas
    y3a: { nome: 'Ponta de Mithral', texto: 'Lança de Raio causa 15% mais dano.' }, y3b: { nome: 'Poeira Densa', texto: 'Muralha de Poeira dura 3 rodadas.' },
    y2a: { nome: 'Bobina Dupla', texto: 'Bobina de Cobre absorve 40% mais dano.' }, y5a: { nome: 'Tempestade Domada', texto: 'Fúria de Ghondalaath não atinge aliados.' },
    y1a: { texto: 'Arqueiros, Clérigos e Magos de Guerra: +2 de Defesa.' },
    o1a: { texto: 'Milicianos, Lanceiros e Escudos: +2 de Defesa.' }, o1b: { texto: 'Milicianos, Lanceiros e Escudos: +1 de velocidade e +1 de iniciativa.' },
    o3a: { nome: 'Nunca Quebramos', texto: 'Muro de Escudos reduz 50% do dano em vez de 35%.' },
    c1b: { texto: 'Todo o exército: +1 de iniciativa. Purple Dragons: +1 de velocidade.' }, c3b: { nome: 'Estacas na Areia', texto: 'Areia Traiçoeira causa 50% mais dano.' },
    c5a: { nome: 'Olho da Tempestade', texto: 'Véu de Areia também dá +15% de dano aos aliados na 1ª rodada.' },
  },

  EDIFICIOS: {
    quartel: { nome: 'Quartel dos Dragons', texto: 'Treina Milicianos e Lanceiros toda semana.' },
    campo: { nome: 'Campo de Tiro' },
    forja: { nome: 'Forja Hammerfalling', texto: 'Aço de Bottomstone. Libera os Escudos Downshield.' },
    ermida: { nome: 'Altar dos Escudos', texto: 'O santuário de Helm. Libera os Clérigos de Helm. +1 Favor a cada 3 dias.' },
    mercado: { nome: 'Mercado das Caravanas' },
    estrebaria: { nome: 'Cavalariças Tanalar', texto: 'Montarias de guerra. Libera os Purple Dragons montados.' },
    torre: { nome: 'Torre dos Magos', texto: 'Libera os Magos de Guerra. +5 de Vigor máximo aos generais.' },
    enfermaria: { nome: 'Casa de Cura' },
    vigia: { nome: 'Torre de Sinais Indesm', texto: 'Quem sabe antes, golpeia antes. Avista incursões 3 dias antes. Defensores da capital: +2 de Defesa.' },
    salao: { nome: 'Salão da Rosa Branca', texto: 'Libera as Lâminas Rowanmantle.' },
    grifos: { NOVO: true, nome: 'Poleiro Helstallion', icone: 'voar', ouro: 550, material: 25, dias: 4, tropas: ['gri'], exigeNo: 6, texto: 'Libera os Cavaleiros de Grifo. Exige Griffon Hill livre.' },
  },

  NOS: [ // coordenadas virão de docs/mapa-stonelands.json. "casa": sede de casa nobre (assets/casas/<casa>-*.webp)
    { slug: 'tilverton', casa: 'rowanmantle', nome: 'Tilverton', texto: 'A porta oriental do reino. Ruínas de uma feiticeira no alto, um quarto de milhão de pessoas embaixo.' },
    { slug: 'black-crater', nome: 'Black Crater', tipo: 'vila', texto: 'O posto dos Purple Dragons parou de mandar sinais há seis noites.' },
    { slug: 'everflow', casa: 'misrim', nome: 'Everflow', tipo: 'vila', texto: 'Halfhap ainda resiste atrás dos portões. Os Misrim não têm sede. Têm pressa.' },
    { slug: 'bottomstone', casa: 'hammerfalling', nome: 'Bottomstone', tipo: 'mina', texto: 'Se um Hammerfalling disse que a parede aguenta, ela aguenta. Até alguém cavar por baixo.' },
    { slug: 'hawkhar', casa: 'indesm', nome: 'Hawkhar', tipo: 'ninho', chefe: 1, texto: 'Mortos de uniforme azul-escuro patrulham o cais. A rede negra tem contas antigas com os Indesm.' },
    { slug: 'darkenshield', casa: 'downshield', nome: 'Darkenshield', tipo: 'passagem', texto: 'Já queimou uma vez, em 1352. Os Downshield juraram que seria a última.' },
    { slug: 'griffon-hill', casa: 'helstallion', nome: 'Griffon Hill', tipo: 'santuario', texto: 'O céu escolhe o cavaleiro. Desta vez, o céu está cheio de flechas.' },
    { slug: 'gnoll-pass', nome: 'Gnoll Pass', tipo: 'vila', texto: 'Quem segura Castle Crag cobra pedágio até do vento.' },
    { slug: 'teerac', casa: 'sorndrake', nome: 'Teerac Citadel', tipo: 'forte', recruta: true, texto: 'Uma cidadela no meio de um lago, dentro de uma cratera. Algo bate nos túneis selados.' },
    { slug: 'neidling', casa: 'braelbane', nome: 'Cidadela de Neidling', tipo: 'ninho', chefe: 2, texto: 'Diziam que Srubaash morreu no Pátio do Rei. Os tambores discordam.' },
    { slug: 'startop-peak', nome: 'Startop Peak', tipo: 'passagem', texto: 'Alusair caiu numa emboscada aqui. A pedra guarda o lugar para o próximo.' },
    { slug: 'portal-netherese', nome: 'Portal Netherese', tipo: 'santuario', texto: 'Os Rowanmantle lacraram o arco. O brilho azul não leu o lacre.' },
    { slug: 'wyvernwatch', nome: 'Wyvernwatch', tipo: 'forte', texto: 'O castelo de um traidor. As wyverns ficaram com o aluguel.' },
    { slug: 'covil-grinnsira', nome: 'Covil de Grinnsira', tipo: 'ninho', chefe: 3, texto: 'Metade das tribos obedece a uma voz que nunca viu. Ela mora aqui.' },
  ],
  /* Cena ao libertar a sede de uma casa: pintura do castelo, retrato do lorde, bandeira subindo no mapa e uma fala.
     "seGeneral" é a fala quando esse lorde já marcha com você. */
  CASAS: {
    rowanmantle: { nome: 'Rowanmantle', lorde: 'Eleno Rowanmantle', sede: 'Castelo Whitepetal', lema: 'True to the End', fala: 'A espada vence batalhas. A memória impede que elas voltem. Leve as duas.' }, // usar na abertura
    misrim: { nome: 'Misrim', lorde: 'Zahira Misrim', sede: 'Halfhap', lema: 'We Endure the Time', fala: 'Vocês chegaram com sede. Nós guardamos água para três anos.' },
    hammerfalling: { nome: 'Hammerfalling', lorde: 'Dain Hammerfalling', sede: 'Bottomstone Keep', lema: 'Crafting Our Destiny', fala: 'A parede aguentou. Eu disse que aguentava.' },
    indesm: { nome: 'Indesm', lorde: 'Sereth Indesm', sede: 'Castelo Hawkhar', lema: 'We Watch Through Storms', fala: 'Eu sabia que viriam. Só não sabia se a tempo.' },
    downshield: { nome: 'Downshield', lorde: 'Farid Downshield', sede: 'Castelo de Darkenshield', lema: 'We Never Break', fala: 'Darkenshield caiu uma vez. Duas, não.', seGeneral: 'Em casa. Amanhã seguimos.' },
    helstallion: { nome: 'Helstallion', lorde: 'Aric Helstallion', sede: 'Griffon Roost', lema: 'Born to the Heights', fala: 'Os grifos desceram sozinhos para olhar vocês. Isso é um elogio.' },
    sorndrake: { nome: 'Sorndrake', lorde: 'Korlys Sorndrake', sede: 'Stormwatch Keep', lema: 'Lightning Remembers All', fala: 'Não encostem no cobre. Estou quase terminando.', seGeneral: 'Quem mexeu na minha bancada?' },
    braelbane: { nome: 'Braelbane', lorde: 'Saahir al-Ghani Braelbane', sede: 'Sandwatch', lema: 'Steel and Blood, Sand and Wind', fala: 'Andei vinte dias para ver a minha própria porta. Abram.', seGeneral: 'O deserto julgou. A casa é nossa.' },
  },
  GUARNICOES: 'Manter o VALOR de ameaça de cada nó, trocando a composição pelo tema: região 1 = goblins, worgs e Midnight Men (Hawkhar é dos Midnight Men com Magos Zhentarim); região 2 = goblins, orcs, trolls e Srubaash em Neidling; região 3 = orcs, wyverns, Zhentarim, trolls, algum Midnight Man no Portal; final = Grinnsira com wyverns, trolls e orcs.',
  REGIOES: [
    { nome: 'Tilverton', fundo: 'batalha-campo' },
    { nome: 'Moonsea Ride', cor: '#8C6A9E', fundo: 'batalha-ravinas' },
    { nome: 'Stonebolt Trail', cor: '#B5653A', fundo: 'batalha-ravinas' }, // Portal: batalha-ruinas
    { nome: 'Boca do Deserto', cor: '#D9A441', fundo: 'batalha-deserto' }, // covil: batalha-covil
  ],
  TIPOS_NO: { capital: 'Capital', vila: 'Povoado', mina: 'Minas', ninho: 'Fortaleza inimiga', passagem: 'Passagem', santuario: 'Lugar sagrado', forte: 'Forte' },

  RECURSOS: { ouro: 'Ouro', material: 'Material', graca: 'Favor', dicaGraca: 'Favor da Coroa. Suzail atende a pedidos de quem segura a fronteira.' },
  BENCAOS_TITULO: 'Pedidos à Coroa',
  BENCAOS: {
    vigor: { nome: 'Poções de Suzail', texto: '+10 de Vigor ao general selecionado.' },
    moral: { nome: 'Proclamação Real', texto: '+10 de moral.' },
    obra: { nome: 'Engenheiros da Coroa', texto: 'Conclui a obra atual.' },
    sentinelas: { nome: 'Juramento da Rosa', texto: '3 Lâminas Rowanmantle se apresentam ao exército selecionado.' },
  },
  CONSELHOS: { 1: { titulo: 'A Moonsea Ride está aberta' }, 2: { titulo: 'Neidling é de Cormyr' } },
  DIFICULDADES: {
    recruta: { texto: 'Guarnições menores e mais feridos recuperados. Para aprender ou descansar.' },
    veterano: { texto: 'A fronteira como ela é. Cada decisão conta, nenhuma condena.' },
    implacavel: { texto: 'A horda cresce rápido e guarda o que toma. Para quem já marchou uma vez.' },
  },

  CARTAS: { // efeitos iguais aos de dados.js, na mesma ordem de opções
    celeiros: { titulo: 'Inverno Seco', texto: 'A caravana de grãos não chegou, e o pão encolheu. As vilas olham para os celeiros de Tilverton.', opcoes: ['Abrir os celeiros', 'Racionar', 'Requisitar grãos'] },
    desertor: { titulo: 'O Desertor', texto: 'Um lanceiro largou o posto em Tilver\'s Gap. Tem dezessete anos.', opcoes: ['Perdoar', 'Trabalhos forçados', 'Punição exemplar'] },
    corvo: { titulo: 'A Mesa do Windlord\'s Rest', texto: 'Purple Dragons da reserva bebem perto da lareira. Voltariam à sela, por soldo dobrado.', opcoes: ['Pagar os cavaleiros', 'Só os arqueiros', 'Deixar que descansem'] },
    sinos: { titulo: 'Sinos na Poeira', texto: 'Um santuário isolado toca há três noites. Ninguém sabe quem puxa a corda.', opcoes: ['Enviar socorro', 'Marcar no mapa', 'Ignorar'] },
    ferro: { titulo: 'A Bigorna Rachada', texto: 'Os Hammerfalling só dão conta de um pedido esta semana.', opcoes: ['Armaduras', 'Selos para as ruínas', 'Vender o aço'] },
    refugiados: { titulo: 'Fugitivos de Neidling', texto: 'Trezentos bedines diante do Cormyr Gate, e a noite cai.', opcoes: ['Acolher todos', 'Só quem luta', 'Fechar o portão'] },
    mapa: { titulo: 'O Mapa Esquecido', texto: 'Os Rogues of Tilverton esqueceram um mapa de trilhas sobre a sua mesa. Ou deixaram.', opcoes: ['Seguir a trilha', 'Vender o mapa'] },
    febre: { titulo: 'Febre no Acampamento', texto: 'Os clérigos pedem silêncio e água limpa. Aqui, os dois são caros.', opcoes: ['Quarentena', 'Remédios de Arabel', 'Marchar assim mesmo'] },
    conselho: { titulo: 'Conselho Dividido', texto: 'Lorde Eleno quer muralhas. Os Purple Dragons querem cavalos.', opcoes: ['Muralhas', 'Cavalos', 'Ouvir as tropas'] },
    semente: { titulo: 'O Fragmento', texto: 'A pedra netherese pulsa debaixo do pano. Os Rowanmantle pedem que ninguém a toque.', opcoes: ['Estudar', 'Lacrar com um clérigo de Helm', 'Vender a um colecionador'] },
    nomes: { titulo: 'Noite dos Nomes', texto: 'Leem em voz alta o nome de quem caiu. A lista passou de uma página.', opcoes: ['Vigília até o amanhecer', 'Discurso breve', 'Seguir em frente'] },
    piada: { NOVA: true, titulo: 'Quantos Goblins', arte: 'guerreiro-solitario', texto: 'Quantos goblins são precisos para atravessar uma muralha? Um pergaminho com a resposta corre o acampamento.', opcoes: ['Ler em voz alta (moral +7)', 'Confiscar o pergaminho (moral -3, Favor +1)'] },
    brinde: { titulo: 'O Último Brinde', texto: 'Neidling é nossa outra vez. Restam um barril e a estrada do deserto.', opcoes: ['Festa', 'Treino', 'Poupar'] },
    chama: { titulo: 'Última Fogueira', texto: 'Os portões ficaram abertos esta noite. Ninguém quis fechá-los. Ainda dá tempo de acender alguma coisa.', opcoes: ['Acender a fogueira', 'Deixar apagar'] },
  },

  TEXTOS: {
    abertura: 'Há sessenta anos, a Marcha de Ferro limpou as Stonelands. Agora os tambores voltaram: Neidling caiu, a Moonsea Ride está cortada e as tribos obedecem a uma só voz. Tilverton lhe entrega sessenta e três soldados e um mapa. Marche.',
    novaTitulo: 'Quem conduz a marcha?', inicioDiario: 'A Segunda Marcha deixa os portões de {capital}.', renda0: 'Impostos de Tilverton', renda1: 'Pedreiros da cidade', renda2: 'Boa vontade da corte',
    noMeu: 'Cormyr', noInimigo: 'Horda', deMeu: 'De Cormyr.', deInimigo: 'Nas mãos da horda.', tomado: '{no} volta a ser de Cormyr.',
    capitalDica: 'Capital das Stonelands. Se ela cair, a campanha termina.', capitalResiste: '{capital} resistiu.', soNosFortes: 'Só em {capital} ou em {posto}.', noForteVigor: 'Em {capital}',
    segundoBloqueado: 'Segundo exército: liberte {ninho1}', segundoDica: 'Ao libertar {ninho1}, outro general se junta à marcha com tropas próprias.',
    furia: 'Fúria da wyrm', furiaDica: 'Quanto mais perto do covil, melhor a horda luta: +{v} de Ataque e +{v} de Defesa.', incursao: 'Incursão', incursaoDica: 'Chega a {capital} em {dias}. Toma os lugares por onde passa.',
    defenda: 'Defenda {capital}: incursão em {dias}.', objetivoFinal: 'Derrote Grinnsira no covil.', objetivoNinho: 'Tome: {no}.', moralFim: 'Moral em 0. A marcha se desfaz em {dias}.', semanaDica: 'No primeiro dia de cada semana chegam novos recrutas e as guarnições da horda crescem.',
    cidadela: 'Tilverton', bencaos: 'Um pedido por dia. Cormyr lhe deve {graca}.', guiaComeco: 'Comece por aqui. Clique em {no}.',
    nivelTitulo: '{general} chega ao nível {nivel}', segundoTitulo: 'Outro estandarte na estrada', segundoTexto: 'Com {ninho1} livre, outro general aceita o comando de um segundo exército, já com tropas em {capital}.',
    vitoria: 'A Segunda Marcha venceu', vitoriaTexto: 'Grinnsira fugiu ferida sobre Anauroch, e as tribos acordaram sem dono. Em {capital}, alguém já discute o preço do pedágio.',
    derrotaCapital: 'Tilverton caiu', derrotaCapitalTexto: 'A porta oriental do reino está aberta. Em Arabel, começam a contar os dias.',
    derrotaMoral: 'A marcha se desfez', derrotaMoralTexto: 'Ninguém ordenou a retirada. Certa manhã, a estrada para o sul estava cheia e o acampamento, vazio.',
    ajContra: '<p><b>Lanceiros</b> seguram Worgs e Wyverns.<br><b>Magos de Guerra e Purple Dragons</b> derrubam Trolls, que ignoram metade dos tiros comuns.<br><b>Purple Dragons e Grifos</b> caçam Arqueiros Orcs e Magos Zhentarim.<br><b>Escudos Downshield</b> moem Goblins, porque revidam sempre.</p>',
    titulos: { quase: 'Quase a Aurora', brasa: 'Fogueira Teimosa', nome: 'Nome na Lista', limpa: 'Marcha Impecável', rapida: 'Relâmpago das Stonelands', nomes: 'Guardião dos Nomes', media: 'Comando da Segunda Marcha', longa: 'A Marcha Mais Longa' },
    // demais "aj*": reescrever trocando Vigília/Breu/Forte pelos termos acima
  },

  /* Tela "Escolha a campanha": mapa de Cormyr inteiro. Só as Stonelands abrem; as demais ficam sombreadas, com selo "Em breve". */
  MUNDO: {
    titulo: 'Cormyr, 1522 DR', chamada: 'Escolha a campanha', aberta: 'Campanha disponível', fechada: 'Em breve',
    regioes: {
      stonelands: { nome: 'Stonelands', texto: 'A linha onde o reino enfrenta o desconhecido. 14 lugares, 3 generais, uma wyrm.' },
      veilstone: { nome: 'Veilstone', texto: 'Gigantes juramentados vigiam as Goblin Marches.' },
      ferlin: { nome: 'Ferlin', texto: 'O pântano virou floresta. Nem tudo saiu dele.' },
      swordmark: { nome: 'Swordmark', texto: 'Fortalezas no fio dos Storm Horns.' },
      crownlands: { nome: 'Crownlands', texto: 'Suzail, o trono e quem o cobiça.' },
      helmlands: { nome: 'Helmlands', texto: 'Arabel ainda canta sobre os reis dragões.' },
      elfhold: { nome: 'Elfhold', texto: 'A Hullack Forest escolhe quem entra.' },
      volkumburgh: { nome: 'Volkumburgh', texto: 'Um reino anão espera embaixo dos Thunder Peaks.' },
      shieldmark: { nome: 'Shieldmark', texto: 'Aqui se caçam dragões por ofício.' },
      horselands: { nome: 'Horselands', texto: 'Estepe aberta, onde cavalo vale mais que muralha.' },
      costa: { nome: 'Costa do Dragão', texto: 'Portos, piratas e um preço para cada coisa.' },
    },
  },
};
