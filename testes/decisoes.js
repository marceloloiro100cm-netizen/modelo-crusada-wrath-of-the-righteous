/* Regras da revisão dos dois agentes: batalhas de carta, lugares perdidos, virada de ato, comida, cansaço do povo e consequências à vista.
   Uso: node testes/decisoes.js */
'use strict';
const assert = require('assert/strict'), J = require('../js/jogo.js').abrir('guerra-dos-goblins'), { D, B, X } = J, F = D.FRENTE; let n = 0, certos = 0;
const caso = (nome, f) => { n++; try { f(); certos++; } catch (e) { console.log(`ERRO  ${nome}\n  ${String(e.message).split('\n').slice(0, 6).join('\n  ')}`); process.exitCode = 1; } };
const limpo = (o) => { const c = X.novo(Object.assign({ general: 'aldren', semente: 5 }, o)); c.fila = []; c.abertas = {}; for (const k in F.CARTAS) c.vistas[k] = 1; return c; }, zera = c => { let g = 0; while (X.pendencia(c) === 'carta' && g++ < 40) { const k = X.lerCarta(c); X.decidir(c, k.opcoes.length ? k.opcoes.find(o => !o.motivo).i : 0); } };
const abre = (c, id, em) => { c.fila = [{ carta: id, em, ex: em ? c.exercitos[0].id : undefined }]; if (em) c.exercitos[0].em = em; }, escolhe = (c, id, op) => X.decidir(c, F.CARTAS[id].opcoes.findIndex(o => o.id === op));

caso('na última noite lutam os exércitos, a guarnição, a milícia e a muralha de Arabel', () => {
  const c = limpo(); c.ato = 5; X.aplicar(c, { general: { id: 'helena', em: 'arabel', esq: [['lan', 30]] } }, {}, []); c.lugares.arabel.guarn = [['arq', 70]]; c.colunas.push({ id: 900, marcha: true, em: 'arabel', via: null, rota: [], esq: [['ras', 90], ['mid', 30]], alvo: 'arabel', espera: 0 }); c.marcha = { estado: 'marcha', id: 900, onde: 'arabel', n0: 120, desde: 1, chegou: 1, visto: { em: 'arabel', dia: 1, n: 120 } }; c.lugares.arabel.cerco = { coluna: 900, dias: 0 }; c.exercitos[0].em = 'arabel'; X.adiarNivel(c, 60); c.fila = [{ carta: 'muralhas', em: 'arabel' }]; escolhe(c, 'muralhas', 'lutar'); if (c.fila.length) X.decidir(c, 0);
  assert.equal(X.pendencia(c), 'batalha'); const l = X.cfgBatalha(c).lados[0]; assert.equal(c.batalhas[0].ex.length, c.exercitos.filter(x => x.em === 'arabel').length); assert.ok(c.batalhas[0].ex.length >= 2); assert.ok(l.esq.some(e => e[2].origem === 'g')); assert.ok(l.esq.some(e => e[2].origem === 'm')); assert.ok(l.def >= 2);
});
caso('lugar perdido por acontecimento fica com tropa de Grodd, e quem estava lá recua', () => {
  const c = limpo(), l = c.lugares.redspring; c.exercitos[0].em = 'redspring'; const caidos = c.est.caidos, esp = c.esperanca; X.aplicar(c, { dono: { redspring: 1 } }, {}, []);
  assert.equal(l.dono, 1); assert.ok(l.guarn.length && l.guarn.every(e => D.UNIDADES[e[0]].lado === 1)); assert.notEqual(c.exercitos[0].em, 'redspring'); assert.equal(c.est.caidos, caidos + 1); assert.ok(c.esperanca < esp); assert.deepEqual(X.invariantes(c), []);
});
caso('virar o ato não apaga pedido que ainda tem prazo; o salto de meses apaga e avisa', () => {
  const c = limpo(); c.abertas = { eveningstar1: { em: ['eveningstar'], desde: 1, ate: 60 } }; X.aplicar(c, { ato: 2 }, {}, []); assert.ok(c.abertas.eveningstar1); assert.equal(X.lerCarta(c).id, 'ato');
  c.fila = []; c.batalhas = []; c.abertas = { yeoman: { em: ['yeoman'], desde: 1, ate: 90 } }; c.generais.aldren.ferido = 9; X.aplicar(c, { ato: 3 }, {}, []); assert.ok(!c.abertas.yeoman); const v = c.fila.find(f => f.virada); assert.deepEqual(v.perdidos, ['yeoman']); assert.ok(v.dias > 100); c.fila = [v]; assert.match(X.lerCarta(c).texto, /terceira opção/); assert.equal(c.generais.aldren.ferido, 1);
});
caso('a batalha que a carta abriu vem antes da próxima carta', () => { const c = limpo(); abre(c, 'redspring', 'redspring'); c.fila.push({ carta: 'mula' }); escolhe(c, 'redspring', 'defender'); assert.equal(X.lerCarta(c).resposta, true); X.decidir(c, 0); assert.equal(X.pendencia(c), 'batalha'); });
caso('"Ainda falta uma coisa" faz o rei perguntar de novo', () => { const c = limpo(); c.ato = 5; c.marcas.op = 1; c.fila = [{ carta: 'desfecho' }]; escolhe(c, 'desfecho', 'mais'); assert.ok(c.agenda.some(a => a.carta === 'desfecho' && a.dia === c.dia + 8)); });
caso('a comida do painel é a que o dia cobra', () => { for (const lei of [null, 'cozinhas']) { const c = limpo(); if (lei) c.leis[lei] = 1; c.exercitos.forEach(x => { x.prov = F.REGRAS.provisoes + 9; }); const e = X.economia(c), antes = c.comida; for (const k of X.IDS) c.lugares[k].deposito = 99; X.avancarDia(c); assert.ok(Math.abs(c.comida - antes - (e.comida + e.boca + e.civis)) < .6, `${lei}: ${c.comida - antes} contra ${e.comida + e.boca + e.civis}`); } });
caso('quem disse "hoje não" ainda pode ler a página para Nalavara', () => { const c = limpo(); c.ato = 5; ['guardou-pagina', 'deixou-flores', 'perguntou-nome'].forEach(m => { c.marcas[m] = 1; }); abre(c, 'cacada2', 'sequoias'); const o = X.lerCarta(c).opcoes[0]; assert.equal(o.motivo, null); assert.match(o.rotulo, /ler a página/); });
caso('companhia sem vaga avisa onde ficou', () => { const c = limpo(), ev = []; c.exercitos[0].em = 'crag'; X.aplicar(c, { companhia: 'lad' }, { em: 'arabel' }, ev); const e = ev.find(z => z.t === 'companhia'); assert.equal(e.em, 'arabel'); assert.ok(!e.ex); assert.match(c.diario.at(-1).texto, /à espera em Arabel/); });
caso('moral de carta sem lugar vale para todos', () => { const c = limpo(), m = c.exercitos[0].moral; X.aplicar(c, { moral: 6 }, {}, []); assert.equal(c.exercitos[0].moral, m + 6); });
caso('o povo cansado pesa: obras e renda', () => { const c = limpo(); assert.equal(X.cansaco(c), 0); const r = X.economia(c).ouro; c.insatisf = 65; assert.equal(X.cansaco(c), 3); assert.ok(X.economia(c).ouro < r); });
caso('doutrina: os generais discutem mesmo sem contrato', () => { const c = limpo(); c.fila = [{ carta: 'doutrina-campo' }]; const k = X.lerCarta(c); assert.equal(k.arte, 'helmlands/doutrina-campo'); assert.ok(k.opcoes.every(o => !/^Adotar/.test(o.rotulo))); });
caso('lugares e gente perdidos não voltam nos textos', () => {
  const c = limpo(); c.ato = 5; c.marcas['tarde:yeoman'] = 1; const t = F.CARTAS.corredor.opcoes.find(o => o.id === 'ponte').texto; assert.match(X.variante(c, t), /filha do guardião/);
  c.fim = { rota: 'retirada', dia: 1 }; assert.ok(!/conservou seus portões/.test(X.epilogo(c).texto)); c.fim = { rota: 'vitoria', dia: 1 }; c.marcas['dragoa-venceu'] = 1; assert.match(X.epilogo(c).texto, /Nalavara venceu/); assert.match(X.variante(c, F.CARTAS.desfecho.texto), /tipoia/);
});
caso('consequências: escondidas por padrão, completas quando pedidas', () => {
  const a = limpo(); abre(a, 'redspring', 'redspring'); assert.ok(X.lerCarta(a).opcoes.every(o => !o.efeitos)); const b = limpo({ mostra: true }); abre(b, 'redspring', 'redspring'); const o = X.lerCarta(b).opcoes; assert.ok(o.every(z => z.efeitos.length && z.efeitos.every(g => g.itens.length))); assert.deepEqual(o[0].efeitos.map(g => g.rot), ['', 'Vencendo', 'Perdendo']); assert.ok(o[0].efeitos[2].itens.some(i => i.t === 'perde Redspring' && i.tom === 'perda'));
});
caso('toda opção do jogo vira ficha, sem número quebrado nem nome faltando', () => {
  const icones = new Set(require('fs').readdirSync(__dirname + '/../assets/icons').map(f => f.replace('.svg', ''))); let q = 0;
  for (const id in F.CARTAS) for (const o of F.CARTAS[id].opcoes || []) { const c = limpo({ mostra: true }); c.ato = 4; for (const g of X.consequencias(c, o, { ex: c.exercitos[0], em: [].concat(F.CARTAS[id].em || 'arabel')[0], carta: id })) for (const i of g.itens) { q++; assert.ok(!/undefined|NaN|null|\[object/.test(i.t), `${id}:${o.id} ${i.t}`); assert.ok(icones.has(i.icone), `${id}:${o.id} ícone ${i.icone}`); } }
  assert.ok(q > 700, String(q));
});
caso('o número da ficha é o número aplicado', () => { for (const id in F.CARTAS) for (const o of F.CARTAS[id].opcoes || []) { const ef = o.ef || {}, c = limpo({ mostra: true }); c.ouro = c.material = c.comida = c.remedio = 5000; c.arcano = 40; if (ef.ato || ef.fim || ef.fonte) continue; const antes = { ouro: c.ouro, material: c.material }; X.aplicar(c, ef, { ex: c.exercitos[0], em: 'arabel', carta: id }, []); const itens = X.consequencias(limpo(), o, { em: 'arabel', carta: id })[0].itens; for (const k of ['ouro', 'material']) if (ef[k]) { const v = c[k] - antes[k], t = `${v > 0 ? '+' : '−'}${Math.abs(v)} de ${F.RECURSOS[k].nome}`; assert.ok(itens.some(i => i.t === t), `${id}:${o.id} esperava ${t}`); } } });
console.log(`Decisões e consequências: ${certos} de ${n} casos certos`);
