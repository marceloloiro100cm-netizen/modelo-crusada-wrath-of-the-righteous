/* Salvar e carregar: o jogo restaurado segue idêntico, e estado estragado é recusado. Uso: node testes/salvar.js */
'use strict';
const { assert, caso, fim, copia } = require('./apoio.js'), C = require('../js/campanha.js'), D = require('../js/dados.js'), { jogar } = require('./robo.js');
for (const [general, dif] of [['odila', 'recruta'], ['caio', 'veterano'], ['ysolda', 'implacavel']]) caso(`${general}, ${dif}: salvar e recarregar todo dia não muda a campanha`, () => {
  const o = { semente: 77, general, dif, perfil: 'medio', limite: 45 }, a = jogar(o), b = jogar(Object.assign({ recarregar: x => { const t = JSON.stringify(x), y = JSON.parse(t); assert.ok(C.valido(y), 'dia ' + x.dia); return y; } }, o));
  assert.ok(a.c.dia > 20); assert.equal(JSON.stringify(b.c), JSON.stringify(a.c));
});
caso('decreto, obra, comboio, incursão e batalha pendente sobrevivem', () => { const c = C.novo({ semente: 5, general: 'caio', dif: 'veterano', guia: false }); c.ouro = 5000; c.material = 200; C.construir(c, 'forja', 4); C.decretar(c, Object.keys(D.DECRETOS).find(id => !C.motivoDecreto(c, id))); C.definirRota(c, 0, 1); C.avancarDia(c); const d = copia(c); assert.ok(C.valido(d)); assert.deepEqual(d, c); assert.equal(C.pendencia(d), 'batalha'); assert.deepEqual(C.cfgBatalha(d), C.cfgBatalha(c)); assert.deepEqual(C.decretoAtivo(d), C.decretoAtivo(c)); assert.ok(d.obra); });
caso('salvamento antigo, sem os campos novos, ainda abre e anda', () => { const c = C.novo({ semente: 5, general: 'odila', dif: 'veterano', guia: false }); for (const k of ['avanco', 'decreto', 'erguidos']) delete c[k]; assert.equal(C.valido(c), false); assert.equal(C.restaurar(c), c); for (let i = 0; i < 12; i++) { c.carta = null; assert.ok(C.avancarDia(c)); } assert.ok(Number.isFinite(c.moral)); });
caso('estado estragado é recusado', () => { const b = C.novo({ semente: 5, general: 'odila', dif: 'veterano' }); for (const f of [() => null, () => ({}), () => 'x', c => { c.v = 9; return c; }, c => { c.nos.pop(); return c; }, c => { c.ouro = null; return c; }, c => { c.dif = 'nenhuma'; return c; }, c => { c.exercitos = []; return c; }, c => { c.exercitos[0].esq = [['xyz', 3]]; return c; }, c => { delete c.est; return c; }, c => { c.carta = 'nada'; return c; }, c => { delete c.comboios; return c; }, c => { c.moral = 400; return c; }, c => { c.exercitos[0].rota = [99]; return c; }]) assert.equal(!!C.valido(f(copia(b))), false, String(f)); });
caso('300 estados com um campo apagado ou trocado: recusa, ou completa e joga sem quebrar', () => {
  const { sorte } = require('../js/batalha.js'), rng = { rng: 41 }, r = l => l[Math.floor(sorte(rng) * l.length)], base = []; let recusou = 0, seguiu = 0;
  jogar({ semente: 9, general: 'caio', dif: 'veterano', perfil: 'medio', limite: 30, recarregar: x => { if (x.dia % 6 === 0) base.push(JSON.stringify(x)); return x; } });
  for (let i = 0; i < 300; i++) {
    const c = JSON.parse(r(base)); let alvo = c, k = r(Object.keys(alvo)); while (alvo[k] && typeof alvo[k] === 'object' && Object.keys(alvo[k]).length && sorte(rng) < 0.6) { alvo = alvo[k]; k = r(Object.keys(alvo)); } const v = r([undefined, null, 'x', -5, {}, []]); if (v === undefined) delete alvo[k]; else alvo[k] = v;
    const d = C.restaurar(JSON.parse(JSON.stringify(c))); if (!d) { recusou++; continue; } seguiu++; jogar({ retomar: d, perfil: 'medio', limite: d.dia + 6 });
  } assert.ok(recusou > 100 && seguiu > 10, `${recusou} recusados, ${seguiu} seguiram`);
});
fim('Salvar e carregar');
