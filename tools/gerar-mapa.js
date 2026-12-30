/* Gera, a partir de docs/mapa-stonelands.json, o desenho do mapa da Marcha (campanhas/marcha-de-ferro/mapa.js: posições, estradas, contornos e rótulos)
   e o contorno das regiões do reino, comum a todas as campanhas (js/mundo.js).
   Rodar de novo sempre que o desenho do mapa mudar: node tools/gerar-mapa.js */
'use strict';
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), M = JSON.parse(fs.readFileSync(path.join(raiz, 'docs/mapa-stonelands.json'), 'utf8'));
const K = 0.5; // a tela usa metade dos pixels da arte: o mapa fica nítido ao aproximar
const r = (v, c = 1) => +v.toFixed(c), caminho = d => d.replace(/-?\d+(?:\.\d+)?/g, v => r(v * K));
/* Estrada que só a campanha de 1455 usa: de Teerac-on-Water ao covil. Pontos de 1536 x 1024, chave pelos índices de docs/roteiro. */
const NOVA_COVIL = 'M548 318 C556 306 566 300 578 296 C592 291 606 296 620 298 C634 300 646 296 656 288 C664 282 670 276 680 272';
const G = {
  largura: M.base.w * K, altura: M.base.h * K,
  nos: M.nos.map(n => ({ x: n.x, y: n.y, area: [n.area.rx, n.area.ry], centro: [n.area.cx, n.area.cy], rotulo: r(n.rotuloDy * K) })),
  estradas: Object.fromEntries(M.estradas.map(e => [`${e.de}-${e.para}`, caminho(e.d)])),
  novas: { '8-9': NOVA_COVIL },
  terra: [M.contorno, ...M.chifres].map(caminho),
  vizinhas: M.bloqueadas.map(b => ({ id: b.id, nome: b.nome, x: b.x, y: b.y, giro: b.angulo, d: caminho(b.d) })),
  rotulos: M.rotulos.filter(t => !M.bloqueadas.some(b => b.nome === t.texto)).map(t => ({ texto: t.texto, x: t.x, y: t.y, giro: t.angulo, tam: r(t.tamanho * K), cls: t.tipo }))
};
require('../js/registro.js'); require('../js/comum-textos.js'); const NOMES = CAMPANHAS.comumMontado().MUNDO.regioes; // só as que têm nome e convite
const MUNDO = { largura: M.mundo.w, altura: M.mundo.h, regioes: Object.fromEntries(M.mundo.regioes.filter(t => NOMES[t.id]).map(t => [t.id, { x: t.x, y: t.y, giro: t.angulo, d: t.d }])) };
const lista = o => (Array.isArray(o) ? '[\n    ' + o.map(x => JSON.stringify(x)).join(',\n    ') + '\n  ]' : '{\n    ' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n    ') + '\n  }');
fs.writeFileSync(path.join(raiz, 'campanhas/marcha-de-ferro/mapa.js'), `/* GERADO por tools/gerar-mapa.js a partir de docs/mapa-stonelands.json. Não editar à mão.
   x, y, area e centro em % do mapa; caminhos e rótulos em pontos de ${G.largura} x ${G.altura}. */
CAMPANHAS.parte('marcha-de-ferro', { GEO: {
  largura: ${G.largura}, altura: ${G.altura},
  nos: ${lista(G.nos)},
  estradas: ${lista(G.estradas)},
  novas: ${lista(G.novas)},
  terra: ${lista(G.terra)},
  vizinhas: ${lista(G.vizinhas)},
  rotulos: ${lista(G.rotulos)}
} });
`);
fs.writeFileSync(path.join(raiz, 'js/mundo.js'), `/* GERADO por tools/gerar-mapa.js a partir de docs/mapa-stonelands.json. Não editar à mão.
   O contorno das regiões de Cormyr no mapa de escolha, em pontos de ${MUNDO.largura} x ${MUNDO.altura}. Nomes e convites: js/comum-textos.js. */
(typeof CAMPANHAS !== 'undefined' ? CAMPANHAS : require('./registro.js')).comum({ MUNDO: { largura: ${MUNDO.largura}, altura: ${MUNDO.altura}, regioes: ${lista(MUNDO.regioes)} } });
`);
console.log(`${G.nos.length} lugares, ${Object.keys(G.estradas).length} estradas, ${G.vizinhas.length} terras vizinhas, ${Object.keys(MUNDO.regioes).length} regiões`);
