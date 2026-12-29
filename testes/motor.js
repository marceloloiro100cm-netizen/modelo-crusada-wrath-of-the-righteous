/* Motor de batalha: dano, retaliação, traços, poderes, previsão e término. Uso: node testes/motor.js */
'use strict';
const { assert, caso, fim, copia } = require('./apoio.js'), D = require('../js/dados.js'), B = require('../js/batalha.js'), U = D.UNIDADES, R = D.REGRAS;
const lado = (esq, o) => Object.assign({ esq, atq: 0, def: 0 }, o), cfg = (a, b, o) => Object.assign({ semente: 7, atacante: 0, regiao: 1, lados: [a, b] }, o);
const general = (id, nivel, o) => Object.assign({ id, nivel, vigor: 60, vigorMax: 60, mods: {} }, o);
/* Campo limpo com os esquadrões onde o caso pede, na vez do primeiro */
function campo(a, b, pos, o) { const z = B.criar(cfg(a, b, o)); z.obst = []; pos.forEach((p, i) => { z.esq[i].x = p[0]; z.esq[i].y = p[1]; }); B.iniciar(z); z.atual = 0; z.esq.forEach(s => { s.agiu = false; s.ret = 0; }); return z; }
const nossos = Object.keys(U).filter(t => !U[t].lado), deles = Object.keys(U).filter(t => U[t].lado);

caso('a grade hexagonal tem distâncias simétricas e vizinhos a 1 casa', () => { for (let x = 0; x < R.largura; x++) for (let y = 0; y < R.altura; y++) for (const v of B.vizinhos(x, y)) { assert.equal(B.distancia({ x, y }, v), 1); assert.equal(B.distancia(v, { x, y }), 1); } });
caso('toda unidade tem números válidos, papel, traços conhecidos', () => { for (const t in U) { const u = U[t]; assert.ok(u.atq > 0 && u.def > 0 && u.min > 0 && u.max >= u.min && u.pv > 0 && u.vel > 0 && u.ouro > 0 && u.papel, t); u.tracos.forEach(k => assert.ok(D.TRACOS[k], `${t}: ${k}`)); } });
caso('5% de dano por ponto de Ataque acima da Defesa, entre 30% e 250%', () => {
  const z = campo(lado([['mil', 10]]), lado([['ras', 10]]), [[3, 3], [4, 3]]), s = z.esq[0], a = z.esq[1];
  s.atq = 12; a.def = 8; assert.ok(Math.abs(B.conta(z, s, a, { passos: 0 }).mult - 1.2) < 1e-9); s.atq = 1; a.def = 40; assert.ok(Math.abs(B.conta(z, s, a, {}).mult - 0.3) < 1e-9); s.atq = 90; assert.ok(Math.abs(B.conta(z, s, a, {}).mult - 2.5) < 1e-9);
});
caso('retaliação acontece uma vez por rodada', () => {
  const z = campo(lado([['mil', 40], ['mil', 40]]), lado([['car', 30]]), [[3, 3], [5, 3], [4, 3]]); z.atual = 0;
  const e1 = B.agir(z, { t: 'atacar', alvo: 2, x: 3, y: 3 }); assert.equal(e1.filter(e => e.t === 'atacar' && e.reacao).length, 1); z.atual = 1; z.esq[1].agiu = false;
  const e2 = B.agir(z, { t: 'atacar', alvo: 2, x: 5, y: 3 }); assert.equal(e2.filter(e => e.t === 'atacar' && e.reacao && e.id === 2).length, 0);
});
caso('atirador não atira com inimigo encostado, e tiro não sofre retaliação', () => {
  const z = campo(lado([['arq', 20]]), lado([['ras', 20]]), [[0, 3], [4, 3]]), ev = B.agir(z, { t: 'atirar', alvo: 1 }); assert.ok(ev && !ev.some(e => e.reacao));
  const y = campo(lado([['arq', 20]]), lado([['ras', 20]]), [[3, 3], [4, 3]]); assert.equal(B.podeAtirar(y, y.esq[0]), false); assert.equal(B.agir(y, { t: 'atirar', alvo: 1 }), null);
});
caso('Lanceiros batem primeiro em quem investe', () => { const z = campo(lado([['lan', 30]]), lado([['mas', 20]]), [[5, 3], [1, 3]]); z.atual = 1; const ev = B.agir(z, { t: 'atacar', alvo: 0, x: 4, y: 3 }), g = ev.filter(e => e.t === 'atacar'); assert.equal(g[0].id, 0); assert.ok(g[0].parede); });
caso('Trolls ignoram metade do tiro comum', () => { const z = campo(lado([['arq', 20]]), lado([['col', 4]]), [[2, 3], [5, 3]]); assert.ok(B.conta(z, z.esq[0], z.esq[1], { tiro: true }).itens.some(i => i[1] === 0.5)); });
caso('a previsão contém o resultado em 400 ataques sorteados', () => {
  let n = 0; for (let i = 0; i < 400; i++) {
    const a = nossos[i % nossos.length], d = deles.filter(t => !U[t].chefe)[(i * 7) % deles.filter(t => !U[t].chefe).length], z = campo(lado([[a, 5 + i % 30]]), lado([[d, 5 + (i * 3) % 30]]), [[3, 3], [4, 3]], { semente: 100 + i }), s = z.esq[0], alvo = z.esq[1], p = B.prever(z, s, alvo, { x: 3, y: 3, d: 0 }), n0 = alvo.n;
    const ev = B.agir(z, { t: 'atacar', alvo: 1, x: 3, y: 3 }), g = ev.find(e => e.t === 'dano' && e.alvo === 1); assert.ok(g.dano >= p.min && g.dano <= p.max, `${a} contra ${d}: ${g.dano} fora de ${p.min} a ${p.max}`); assert.ok(n0 - alvo.n >= p.bMin && n0 - alvo.n <= p.bMax); n++;
  } assert.equal(n, 400);
});
caso('a previsão acerta mesmo quando a Fúria Orc liga no meio da troca', () => { let n = 0; for (let i = 0; i < 600; i++) { const z = campo(lado([['gua', 10 + i % 20]]), lado([['car', 12 + i % 9]]), [[3, 3], [4, 3]], { semente: 900 + i }), a = z.esq[1]; a.n = Math.ceil(a.n0 / 2) + 1 + i % 4; const vira = i % 2; z.atual = vira ? 1 : 0; const s = z.esq[vira ? 1 : 0], o = z.esq[vira ? 0 : 1], p = B.prever(z, s, o, { x: s.x, y: s.y, d: 0 }), ev = B.agir(z, { t: 'atacar', alvo: o.id, x: s.x, y: s.y }), g = ev.find(e => e.t === 'dano' && !e.reacao), q = ev.find(e => e.t === 'dano' && e.reacao); assert.ok(g.dano >= p.min && g.dano <= p.max); if (q) { assert.ok(p.ret && q.dano >= p.ret.min && q.dano <= p.ret.max, `revide ${q.dano} fora de ${p.ret.min} a ${p.ret.max}`); n++; } } assert.ok(n > 300); });
caso('fugir até o limite de rodadas não é vitória', () => { const z = B.criar(cfg(lado([['gri', 1]]), lado([['mid', 30]]), { atacante: 1 })); B.iniciar(z); let g = 0; while (z.fase === 'luta' && g++ < 500) { const s = B.atual(z); s.x = s.lado ? 8 : 0; s.y = s.lado ? 0 : 6; B.agir(z, { t: 'defender' }); } assert.equal(z.motivo, 'tempo'); assert.equal(z.vencedor, 1); });
caso('sem o chefe, a horda em minoria debanda; em maioria, segue lutando', () => { for (const [n, acaba] of [[3, true], [200, false]]) { const z = campo(lado([['gua', 60]]), lado([['sru', 1], ['ras', n]]), [[3, 3], [4, 3], [8, 0]]); z.esq[1].topo = 1; const ev = B.agir(z, { t: 'atacar', alvo: 1, x: 3, y: 3 }); assert.equal(z.esq[1].n, 0); assert.equal(ev.some(e => e.t === 'debandada'), acaba); assert.equal(z.fase === 'fim', acaba); if (acaba) assert.equal(z.vencedor, 0); } });
caso('o rei toca os tambores uma vez, com meia vida', () => { const z = campo(lado([['mil', 30]]), lado([['sru', 1], ['ras', 20]]), [[3, 3], [4, 3], [8, 0]]), g = () => B.conta(z, z.esq[2], z.esq[0], {}).itens.some(i => i[0] === D.TRACOS.tambores.nome); z.esq[1].topo = U.sru.pv / 2 + 5; assert.equal(g(), false); const ev = B.agir(z, { t: 'atacar', alvo: 1, x: 3, y: 3 }); assert.ok(ev.some(e => e.t === 'rufo')); assert.ok(g()); });
caso('worgs não alcançam a retaguarda na primeira rodada', () => { for (let i = 0; i < 30; i++) { const z = B.criar(cfg(lado([['mil', 40], ['lan', 20], ['arq', 15]]), lado([['ras', 20], ['mas', 9]]), { semente: 50 + i })), w = z.esq[4], a = z.esq[2]; B.iniciar(z); assert.ok(!B.alvos(z, w, B.alcance(z, w)).some(t => t.alvo === a.id)); } });
caso('os doze poderes funcionam, gastam Vigor e só um por rodada', () => {
  for (const g in D.GENERAIS) for (const id of D.GENERAIS[g].poderes) {
    const z = campo(lado([['mil', 30], ['arq', 10]], { general: general(g, 3) }), lado([['ras', 40], ['cus', 10]]), [[1, 3], [0, 2], [5, 3], [7, 3]]); z.esq[1].n = 6; z.emboscada = null; const tipo = D.PODERES[id].alvo, alvos = B.alvosPoder(z, 0, id), v0 = z.lados[0].general.vigor;
    const ac = { t: 'poder', poder: id }; if (tipo === 'casa') { ac.x = 5; ac.y = id === 'fosso' ? 5 : 3; } else if (tipo !== 'nenhum') ac.alvo = alvos[0]; const ev = B.agir(z, ac); assert.ok(ev, `${g}: ${id} recusado: ${B.motivoPoder(z, 0, id)}`);
    assert.equal(v0 - z.lados[0].general.vigor, D.PODERES[id].vigor); assert.ok(z.fase === 'fim' || B.motivoPoder(z, 0, id)); assert.ok(!/[{}]/.test(B.textoPoder(z.lados[0].general, id)), 'texto incompleto: ' + id);
  }
});
caso('sem Vigor, o motivo é dito e nada muda', () => { const z = campo(lado([['mil', 30], ['arq', 9]], { general: general('ysolda', 1, { vigor: 3 }) }), lado([['ras', 40]]), [[1, 3], [0, 3], [5, 3]]), a = JSON.stringify(z); assert.match(B.motivoPoder(z, 0, 'lanca'), /Vigor/); assert.equal(B.agir(z, { t: 'poder', poder: 'lanca', alvo: 2 }), null); assert.equal(JSON.stringify(z), a); });
caso('ação inválida devolve null sem mexer no estado', () => { const z = campo(lado([['mil', 30]]), lado([['ras', 40]]), [[1, 3], [7, 3]]), a = JSON.stringify(z); for (const ac of [{ t: 'atacar', alvo: 1, x: 6, y: 3 }, { t: 'mover', x: 99, y: 1 }, { t: 'atirar', alvo: 1 }, { t: 'curar', alvo: 0 }, { t: 'nada' }]) assert.equal(B.agir(z, ac), null, ac.t); assert.equal(JSON.stringify(z), a); });
caso('recuar encerra a batalha e salva 80% de quem está de pé', () => { const z = campo(lado([['mil', 50]]), lado([['ras', 40]]), [[1, 3], [7, 3]]); B.agir(z, { t: 'recuar' }); assert.equal(z.fase, 'fim'); assert.equal(z.vencedor, 1); assert.equal(z.esq[0].n, 40); for (const n of [1, 2]) { const y = campo(lado([['mil', n]]), lado([['ras', 4]]), [[1, 3], [7, 3]]); B.agir(y, { t: 'recuar' }); assert.equal(y.esq[0].n, n); } });
caso('a mesma semente dá a mesma batalha; salvar no meio não muda o resto', () => {
  const c = cfg(lado([['mil', 40], ['arq', 20], ['gua', 10]], { general: general('odila', 2) }), lado([['ras', 60], ['cus', 15], ['mas', 8]])), a = B.resolver(B.criar(copia(c))), b = B.criar(copia(c)); B.iniciar(b); for (let i = 0; i < 6 && b.fase !== 'fim'; i++) B.autoTurno(b); const d = B.resolver(copia(b)); assert.deepEqual(copia(d), copia(a));
});
caso('300 batalhas ao acaso terminam, sem número quebrado nem tropa fora da grade', () => {
  let maior = 0; for (let i = 0; i < 300; i++) {
    const rng = { rng: 900 + i }, tira = (l, n) => { const o = l.slice(), r = []; while (r.length < n) r.push(o.splice(B.inteiro(rng, 0, o.length - 1), 1)[0]); return r; }, exer = (l, valor) => { const t = tira(l, B.inteiro(rng, 1, 5)); return t.map(k => [k, U[k].chefe ? 1 : Math.max(1, Math.round(valor / t.length / U[k].ouro))]); }, v = B.inteiro(rng, 400, 9000), gs = Object.keys(D.GENERAIS);
    const z = B.resolver(B.criar(cfg(lado(exer(nossos, v), { general: general(gs[i % 3], 1 + i % 6) }), lado(exer(deles, v)), { semente: i + 1, emboscada: i % 9 === 0, regiao: 1 + i % 3 }))); assert.equal(z.fase, 'fim', 'batalha ' + i + ' não terminou'); maior = Math.max(maior, z.rodada);
    z.esq.forEach(s => { assert.ok(Number.isInteger(s.n) && s.n >= 0 && s.n <= s.n0, `${s.tipo} n=${s.n}`); if (s.n) assert.ok(s.x >= 0 && s.x < R.largura && s.y >= 0 && s.y < R.altura); });
  } assert.ok(maior <= 20, 'rodadas: ' + maior); console.log(`  batalha mais longa: ${maior} rodadas`);
});
caso('a previsão de campanha usa o mesmo motor e não altera o pedido', () => { const c = cfg(lado([['mil', 60], ['arq', 25]], { general: general('caio', 1) }), lado([['ras', 20]])), a = JSON.stringify(c), s = B.simular(c, 10); assert.ok(s.vitoria > 0.9); assert.ok(s.perdaMed < 0.5); assert.equal(JSON.stringify(c), a); });
fim('Motor de batalha');
