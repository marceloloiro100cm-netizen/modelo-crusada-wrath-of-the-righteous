/* Converte docs/roteiro/textos.js (o roteiro aprovado) em js/dados-marcha.js, que o navegador lê direto.
   Mudou um texto no roteiro? Basta rodar de novo: node tools/gerar-marcha.js
   O conteúdo de NOVA_MECANICA, que no roteiro mora dentro de cada item, sobe um nível: opcao.NOVA_MECANICA.marca vira opcao.marca.
   O bloco NOVA_MECANICA do fim do arquivo (números) vira MECANICA. */
'use strict';
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), origem = path.join(raiz, 'docs/roteiro/textos.js'), T = require(origem);
const FORA = ['FIOS']; // só orienta quem escreve
function achata(x) {
  if (Array.isArray(x)) return x.map(achata); if (!x || typeof x !== 'object') return x;
  const o = {}; for (const k in x) { if (k === 'NOVA_MECANICA') Object.assign(o, achata(x[k])); else o[k] = achata(x[k]); } return o;
}
const M = {}; for (const k in T) if (!FORA.includes(k)) M[k === 'NOVA_MECANICA' ? 'MECANICA' : k] = achata(T[k]);
M.MECANICA = Object.fromEntries(['calendario', 'cartas', 'ponte', 'ceu', 'cerco'].map((k, i) => [k, M.MECANICA[i + 1].numeros]));
// conferências que o jogo supõe
const erros = [], anda = (x, onde) => { if (typeof x === 'string') { if (/\u2014/.test(x)) erros.push(`travessão em ${onde}`); if (!x.trim() && !/falas\.derrota$/.test(onde)) erros.push(`texto vazio em ${onde}`); } else if (x && typeof x === 'object') for (const k in x) anda(x[k], `${onde}.${k}`); };
for (const k in M) anda(M[k], k);
const lido = new Set(), nasce = new Set(); for (const id in M.CARTAS) M.CARTAS[id].opcoes.forEach(o => { if (o.marca) nasce.add(o.marca); if (o.sorteio) ['sim', 'nao'].forEach(s => { if (o.sorteio[s].marca) nasce.add(o.sorteio[s].marca); }); });
(function busca(x, chave) { if (!x || typeof x !== 'object') return; if (/^(se|falaSe|entradaSe|ecoMarca|aoAbrir)$/.test(chave)) { if (!Array.isArray(x)) Object.keys(x).forEach(k => lido.add(k)); } if (typeof x.se === 'string') lido.add(x.se); if (x.seSem) lido.add(x.seSem); if (x.travaMarca) lido.add(x.travaMarca); if (x.quando && x.quando.marca) x.quando.marca.forEach(m => lido.add(m)); for (const k in x) busca(x[k], k); })(M, '');
lido.forEach(m => { if (!nasce.has(m)) erros.push(`marca "${m}" é lida e nunca nasce`); });
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
const linha = v => JSON.stringify(v), bloco = v => (v && typeof v === 'object' && Object.keys(v).length > 1 ? (Array.isArray(v) ? '[\n    ' + v.map(linha).join(',\n    ') + '\n  ]' : '{\n    ' + Object.entries(v).map(([k, x]) => `${linha(k)}: ${linha(x)}`).join(',\n    ') + '\n  }') : linha(v));
fs.writeFileSync(path.join(raiz, 'js/dados-marcha.js'), `/* GERADO por tools/gerar-marcha.js a partir de docs/roteiro/textos.js. Não editar à mão.
   Textos e regras da campanha "A Marcha de Ferro" (Stonelands, 1455 a 1460 DR). */
(function (raiz) {
  const MARCHA = {
  ${Object.entries(M).map(([k, v]) => `${k}: ${bloco(v)}`).join(',\n  ')}
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = MARCHA; else raiz.MARCHA = MARCHA;
})(typeof window !== 'undefined' ? window : globalThis);
`);
console.log(`js/dados-marcha.js: ${Object.keys(M.CARTAS).length} cartas, ${nasce.size} marcas, ${M.NOS.length} lugares, ${Math.round(fs.statSync(path.join(raiz, 'js/dados-marcha.js')).size / 1024)} KB`);
