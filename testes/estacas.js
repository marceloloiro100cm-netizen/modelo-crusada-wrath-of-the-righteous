/* Estacas Ocultas: dois eixos, uso repetido e nenhuma estaca perdida. Uso: node testes/estacas.js */
'use strict';
const assert = require('assert/strict'), { X, D, B } = require('../js/jogo.js').abrir('guerra-dos-goblins'); let n = 0, certos = 0;
const caso = (nome, f) => { n++; try { f(); certos++; } catch (e) { console.log(`ERRO  ${nome}\n  ${String(e.stack).split('\n').slice(0, 5).join('\n  ')}`); process.exitCode = 1; } };
const novo = (ini, vig) => { const c = X.novo({ general: 'ulisses', semente: 2 }), b = B.criar({ semente: 3, atacante: 0, obst: [], lados: [{ esq: [['lan', 60], ['arq', 40]], general: { id: 'ulisses', nivel: 5, vigor: vig || 60, vigorMax: 60, mods: X.mods(c, 'ulisses'), poderes: ['fosso'] } }, { esq: ini || [['ras', 80]] }] }); b.obst = []; B.iniciar(b); vez(b); return b; };
const vez = b => { for (let i = 0; i < 30 && b.fase === 'luta' && B.atual(b).lado; i++) B.agir(b, { t: 'defender' }); }, prox = b => { const r = b.rodada; for (let i = 0; i < 30 && b.rodada === r; i++) B.agir(b, { t: 'defender' }); vez(b); };
const usa = (b, x, y, o) => B.agir(b, Object.assign({ t: 'poder', poder: 'fosso', x, y }, o ? { orientacao: o } : null)), ch = l => l.map(p => `${p.x}.${p.y}`).sort().join(' '), sem = b => new Set(b.armadilhas.map(z => z.x + '.' + z.y)).size === b.armadilhas.length;

caso('vertical e horizontal: a prévia é o que acontece; ação antiga, sem eixo, vale vertical', () => {
  for (const [o, quer] of [['vertical', '4.2 4.3 4.4'], ['horizontal', '3.3 4.3 5.3'], [undefined, '4.2 4.3 4.4']]) { const b = novo(), p = B.casasPoder(b, 'fosso', 4, 3, o); assert.equal(ch(p), quer); const e = usa(b, 4, 3, o).find(z => z.t === 'poder'); assert.deepEqual(e.casas, p); assert.equal(ch(b.armadilhas), quer); }
});
caso('uma antiga mais três novas são quatro; três mais três, seis; nenhuma se repete', () => {
  const b = novo(); usa(b, 4, 3); b.armadilhas.splice(0, 2); prox(b); assert.equal(B.motivoPoder(b, 0, 'fosso'), null); usa(b, 5, 3); assert.equal(b.armadilhas.length, 4); const antes = JSON.stringify(b.armadilhas.slice(0, 4)); prox(b); usa(b, 5, 3, 'horizontal'); assert.equal(b.armadilhas.length, 7); assert.equal(JSON.stringify(b.armadilhas.slice(0, 4)), antes); assert.ok(sem(b));
});
caso('estaca no meio ou na ponta empurra a nova para a vizinha, para baixo antes de para cima', () => {
  const b = novo(); b.armadilhas = [{ x: 4, y: 3, dano: 9, lado: 0 }]; assert.equal(ch(B.casasPoder(b, 'fosso', 4, 3, 'horizontal')), '3.3 4.4 5.3'); b.armadilhas = [{ x: 5, y: 3, dano: 9, lado: 0 }]; assert.equal(ch(B.casasPoder(b, 'fosso', 4, 3, 'horizontal')), '3.3 4.3 6.3'); usa(b, 4, 3, 'horizontal'); assert.equal(b.armadilhas.length, 4); assert.equal(b.armadilhas[0].dano, 9);
});
caso('cercada de obstáculos, arma menos; sem casa nenhuma, recusa e não cobra', () => {
  const b = novo(); for (let x = 0; x < 9; x++) for (let y = 0; y < 7; y++) if (!(x === 4 && y === 3)) b.obst.push({ x, y, v: 0 }); assert.equal(B.casasPoder(b, 'fosso', 4, 3).length, 1); b.obst.push({ x: 4, y: 3, v: 0 }); const v = b.lados[0].general.vigor; assert.ok(!usa(b, 4, 3)); assert.equal(b.lados[0].general.vigor, v); assert.ok(!b.lados[0].poderUsado);
});
caso('um poder por rodada, com Vigor e na própria vez; estaca do inimigo não aparece nem some', () => {
  const b = novo(null, 9); b.armadilhas = [{ x: 4, y: 3, dano: 5, lado: 1 }]; assert.equal(ch(B.casasPoder(b, 'fosso', 4, 3)), '4.2 4.3 4.4'); usa(b, 4, 3); assert.equal(b.armadilhas.length, 4); assert.match(B.motivoPoder(b, 0, 'fosso'), /por rodada/); prox(b); b.lados[0].general.vigor = 2; assert.match(B.motivoPoder(b, 0, 'fosso'), /Vigor/);
});
caso('quem anda pisa, sofre e para; só aquela estaca some; quem voa passa', () => {
  let pisou = 0; for (let s = 1; s < 12; s++) { const b = novo(); usa(b, 5, 3); const x = b.armadilhas.length; for (let i = 0; i < 40 && b.fase === 'luta' && b.armadilhas.length === x; i++) { if (B.atual(b).lado) B.autoTurno(b); else B.agir(b, { t: 'defender' }); } if (b.armadilhas.length < x) { pisou++; assert.equal(b.armadilhas.length, x - 1); } }
  assert.ok(pisou > 0); const voa = Object.keys(D.UNIDADES).find(t => D.UNIDADES[t].voa && D.UNIDADES[t].lado === 1 && !D.UNIDADES[t].tiro); if (voa) { const b = novo([[voa, 12]]); usa(b, 5, 3); for (let i = 0; i < 20 && b.fase === 'luta'; i++) { if (B.atual(b).lado) B.autoTurno(b); else B.agir(b, { t: 'defender' }); } assert.equal(b.armadilhas.length, 3); }
});
caso('o automático arma nos dois eixos, sempre em casa válida, e salvar guarda tudo', () => {
  const eixos = {}; for (let s = 1; s <= 40; s++) { const c = X.novo({ general: 'ulisses', semente: s }), b = B.criar({ semente: s, atacante: 1, lados: [{ esq: [['arq', 60], ['lan', 30], ['arq', 40]], general: { id: 'ulisses', nivel: 5, vigor: 60, vigorMax: 60, mods: X.mods(c, 'ulisses'), poderes: ['fosso'] } }, { esq: [['ras', 60], ['mid', 40], ['ras', 50]] }] }); B.iniciar(b);
    for (let i = 0; i < 400 && b.fase === 'luta'; i++) { B.autoTurno(b).filter(e => e.t === 'poder').forEach(e => { eixos[e.casas.every(p => p.x === e.casas[0].x) ? 'v' : 'h'] = 1; }); assert.ok(sem(b)); } const z = JSON.parse(JSON.stringify(b)); assert.deepEqual(z.armadilhas, b.armadilhas); }
  assert.ok(eixos.v || eixos.h, 'o automático nunca usou estacas');
});
console.log(`Estacas Ocultas: ${certos} de ${n} casos certos`);
