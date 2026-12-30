/* A Guerra dos Goblins: os cinco atos, os finais, os legados e os ecos (o que as sementes viram no fim) */
CAMPANHAS.parte('guerra-dos-goblins', { FRENTE: {
  ATOS: [
    { nome: 'A Última Carroça', pergunta: 'Quem está fazendo isto?', vagas: 2, minimo: 16, maximo: 34, pressao: 2.6 },
    { nome: 'As Estradas em Chamas', pergunta: 'O que dá para salvar?', vagas: 4, minimo: 26, maximo: 48, pressao: 3.6, quando: { pistas: { oficial: 2 } }, entrada: ['selo-rei'] },
    { nome: 'A Cidade dos Portões Fechados', pergunta: 'O que você aceita fazer para resistir?', vagas: 5, minimo: 20, maximo: 42, pressao: 4.2, quando: { pistas: { arcana: 3 }, diaAto: 32 } },
    { nome: 'A Milícia do Norte', pergunta: 'Quem ainda atende ao chamado?', vagas: 6, minimo: 18, maximo: 40, pressao: 4.4, quando: { diaAto: 999 } },
    { nome: 'O Último Estandarte', pergunta: 'Como isto termina, e a que preço?', vagas: 6, maximo: 40, pressao: 4.6, quando: { diaAto: 999 } }
  ],
  FINAIS: { principais: [{ id: 'andaime', nome: 'Em construção', texto: 'Os atos III a V ainda estão sendo escritos.' }], legados: [], ecos: [] }
} });
