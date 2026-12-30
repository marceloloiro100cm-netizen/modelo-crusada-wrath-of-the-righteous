/* A Marcha de Ferro: apresentação da campanha. O título, o mapa do reino e a escolha leem só este arquivo. */
CAMPANHAS.manifesto({
  id: 'marcha-de-ferro', // nome da pasta e do salvamento; nunca muda
  versao: 1, // sobe quando um salvamento antigo deixa de servir
  nome: 'A Marcha de Ferro',
  regiao: 'stonelands', // região do mapa do reino (js/comum-textos.js, MUNDO)
  era: 'Cormyr, 1455 DR',
  anos: '1455 a 1460 DR',
  resumo: 'Terra de ninguém, dizem em Suzail. Os ninguéns discordam. 14 lugares, 3 generais, cinco anos.',
  capa: 'olivier/muralha-largo',
  arquivos: ['mapa.js', 'textos.js', 'dados.js', 'arte.js'], // a ordem é a da precedência: o último manda
  legado: true // abre os salvamentos feitos antes de existirem campanhas
});
