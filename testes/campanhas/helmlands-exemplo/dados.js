/* EXEMPLO TÉCNICO: o menor pacote que se joga do começo ao fim. O que não está aqui vem do comum (js/comum.js e js/comum-textos.js). */
CAMPANHAS.parte('helmlands-exemplo', {
  /* Duas criaturas novas e um chefe, com figuras que já existem. O traço "seco" é só de dados */
  TRACOS: { seco: { nome: 'Osso Seco', texto: 'Sofre 40% menos dano de tiros.', regra: { lado: 'sofre', modo: 'tiro', mult: 0.6 } }, rancor: { nome: 'Rancor', texto: '+25% de dano contra cavaleiros e grifos.', regra: { lado: 'ataca', contra: { tipos: ['cav', 'gri'] }, mult: 1.25 } } },
  UNIDADES: {
    osso: { lado: 1, nome: 'Sentinelas de Osso', um: 'Sentinela de Osso', papel: 'Linha que não cansa', nota: 'Continuam no posto.', atq: 7, def: 6, min: 3, max: 4, pv: 14, vel: 4, inic: 5, ouro: 18, icone: 'erguer-mortos', escala: 1, tracos: ['seco', 'vontade'], som: ['espada-1', 'morto'], arte: { sprite: ['esqueleto'], retrato: ['u-esqueleto'] } },
    besta: { lado: 1, nome: 'Besteiros Renegados', um: 'Besteiro Renegado', papel: 'Tiro', nota: 'Venderam o uniforme e ficaram com a besta.', atq: 9, def: 5, min: 4, max: 5, pv: 13, vel: 4, inic: 7, ouro: 24, icone: 'arqueiros', escala: 1, tiro: true, projetil: 'flecha', tracos: ['tiro', 'rancor'], som: ['espada-1', 'humano'], arte: { sprite: ['besteiro'], retrato: ['u-besteiro'] } },
    senhor: { lado: 1, chefe: true, nome: 'Senhor da Torre', um: 'Senhor da Torre', papel: 'Dono da torre caída', nota: 'Só para testes.', atq: 13, def: 12, min: 24, max: 32, pv: 300, vel: 4, inic: 8, ouro: 450, icone: 'coroa', escala: 1.7, tracos: ['vontade'], som: ['machado', 'morto'], arte: { sprite: ['cavaleiro-morte'], retrato: ['u-cavaleiro-morte'] } }
  },
  /* Uma criatura única, que só a carta traz */
  UNICAS: { sentinela: { nome: 'A Armadura de Ronda', um: 'Armadura de Ronda', papel: 'Guarda antiga', nota: 'Só para testes.', atq: 12, def: 13, min: 18, max: 24, pv: 160, vel: 4, inic: 6, ouro: 260, escala: 1.1, icone: 'armadura', tracos: ['inabalavel'], som: ['maca', 'pedra'], arte: { sprite: ['infantaria-pesada'], retrato: ['u-infantaria-pesada'] }, chegada: 'A armadura desceu do pedestal e entrou em forma.', morte: 'A armadura se desfez no meio do campo. Dentro dela não havia ninguém.', vivo: 'A armadura voltou ao pedestal.', morto: 'O pedestal continua vazio.' } },
  GENERAIS: {
    capita: { nome: 'Lyra Modelo', titulo: 'Capitã de Teste', casa: 'exemplo', recomendado: 'Única', cor: '#5E7F4E', icone: 'defesa', foco: '50% 0', retrato: 'portraits/general-cavaleiro', rosto: 'portraits/general-cavaleiro', sobre: 'General do exemplo.', passiva: { nome: 'Formação', texto: '+1 de Defesa para todo o exército.', mods: { def: 1 } }, poderes: ['muralha', 'brado', 'lanca', 'reserva'], falas: { escolha: 'Pronta para o teste.', vitoria: 'Passou.', derrota: 'De novo.', nivel: 'Mais um degrau.' },
      melhorias: [2, 3, 4, 5, 6].map(n => [{ id: `l${n}a`, nome: `Escudo ${n}`, texto: '+1 de Defesa.', icone: 'defesa', mods: { def: 1 } }, { id: `l${n}b`, nome: `Lâmina ${n}`, texto: '+1 de Ataque.', icone: 'ataque', mods: { atq: 1 } }]) }
  },
  CASAS: { exemplo: { nome: 'Exemplo', lorde: 'Lorde Exemplo', sede: 'Base de Teste', fala: 'Só para testes.' } },
  REGIOES: [{ nome: 'Base', fundo: ['batalha-campo'], furia: 0 }, { nome: 'Colinas', fundo: ['batalha-ravinas'], furia: 1 }],
  /* Lugares: o primeiro é a base; o de "chefe" mais alto é o último objetivo */
  NOS: [
    { nome: 'Base de Teste', tipo: 'capital', regiao: 0, casa: 'exemplo', texto: 'Onde o exemplo começa.' },
    { nome: 'Moinho', tipo: 'vila', regiao: 1, artigo: 'o', marco: 'moinho', guarnicao: [['osso', 10], ['ras', 10]], saque: { ouro: 150 }, renda: { ouro: 40 }, texto: 'Um moinho parado.', depois: 'O moinho voltou a rodar.' },
    { nome: 'Passagem', tipo: 'passagem', regiao: 1, artigo: 'a', marco: 'fortim', recruta: true, guarnicao: [['osso', 18], ['besta', 10]], saque: { ouro: 200, material: 10 }, renda: { material: 2 }, texto: 'Um corredor entre duas colinas.', depois: 'A passagem está aberta.' },
    { nome: 'Torre Caída', tipo: 'ninho', chefe: 1, regiao: 1, artigo: 'a', marco: 'fortaleza-demoniaca', fundo: ['batalha-ruinas'], guarnicao: [['senhor', 1], ['osso', 40], ['besta', 18]], texto: 'O fim do exemplo.', depois: 'A torre está em silêncio.' }
  ],
  ESTRADAS: [[0, 1], [1, 2], [2, 3], [0, 3]],
  PONTE: { estradas: ['0-3'], abreComLugar: 2 },
  MECANICA: { ponte: {}, cartas: { classes: [['fio', 1], ['encontro', 1]] } },
  /* Sem desenho de estrada em GEO, elas saem em linha reta */
  GEO: { largura: 768, altura: 512, nos: [[28, 70], [45, 45], [62, 58], [78, 30]].map(([x, y]) => ({ x, y, area: [6, 8], centro: [x, y], rotulo: 34 })), estradas: {}, terra: ['M60 60L710 60L710 450L60 450Z'], vizinhas: [], rotulos: [{ texto: 'Colinas', x: 55, y: 75, giro: 0, tam: 20 }] },
  MAPA: { imagem: ['map/mapa-pergaminho'], antes: ['map/mapa-pergaminho'], sombra: ['map/estandarte-livre'], alt: 'Mapa do exemplo' },
  CALENDARIO: { inicio: { mes: 3, ano: 1500 }, festas: { exemplo: { mes: 5, nome: 'Festa do Exemplo', texto: 'Um dia de folga.', ef: { moral: 2 } } } },
  ATOS: { 1: { nome: 'Único', titulo: 'Ato único', regiao: 1, chefe: 3, pintura: 'art/cena-campo', entrada: [{ texto: 'O exemplo começa.' }], saida: [{ texto: 'O exemplo termina.' }] } },
  CARTAS: {
    pedestal: { titulo: 'O Pedestal', arte: 'art/cena-ruina', classe: 'encontro', quando: { depois: 1 }, texto: 'Uma armadura vazia monta guarda no moinho.', opcoes: [{ nome: 'Dar uma ordem', ef: { ouro: -50 }, unidadeUnica: 'sentinela', marca: 'armadura', eco: 'Ela obedeceu.' }, { nome: 'Deixar quieta', ef: { moral: 3 }, eco: 'Ela não se mexeu.' }] }
  },
  ORDEM_CARTAS: { encontro: ['pedestal'] },
  DECRETOS: { rancho: { nome: 'Rancho Dobrado', icone: 'moral', no: 0, dias: 6, custo: { ouro: 120 }, texto: '+2 de moral por mês.', mods: { moral: 2 } } },
  EDIFICIOS: { grifos: null, torre: { nome: 'Torre do Exemplo' } }, // tira o poleiro e muda o nome da torre
  PESSOAS: { guia: { nome: 'Guia do Exemplo', iniciais: 'GE' } }, NARRADOR: 'guia',
  FALAS: { guia: { oi: { uma: true, falas: ['Primeira vitória do exemplo.'] } } },
  GATILHOS: [{ quando: 'vitoria', total: 1, fala: ['guia', 'oi'] }],
  RUMORES: [{ texto: 'Dizem que a torre acende à noite.' }, { texto: 'O moinho já tem dono.', quando: { depois: 1 } }],
  CONQUISTAS: [{ id: 'exemplo-guarda', nome: 'Guarda de Pé', texto: 'Termine com a armadura viva.', icone: 'armadura', escopo: 'helmlands-exemplo', todos: [{ campo: 'venceu', op: '=', valor: true }, { campo: 'unicas', op: 'tem', valor: 'sentinela' }] }]
});
