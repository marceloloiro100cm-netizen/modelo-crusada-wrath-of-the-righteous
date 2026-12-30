/* Robôs que jogam qualquer campanha pelas mesmas funções da interface: require('./robo.js')({ D, B, C }) devolve { jogar, PERFIS }. Não é um teste, é usado pelos testes.
   descuidado: ataca no olho, erra um quarto das jogadas, compra ao acaso e ignora metade dos avisos.
   medio: consulta a previsão, erra algumas jogadas, constrói numa ordem razoável.
   bom: só ataca com vantagem clara, não erra, usa tudo.
   calmo: a pessoa que joga devagar: espera vantagem grande, perde meses sem dar ordem, esquece decretos e parte dos recrutas, e em metade das vezes lê a previsão da incursão e volta para a base. Serve para medir o ritmo. */
'use strict';
module.exports = ({ D, B, C }) => {
const U = D.UNIDADES;
const SLOT = { forja: 4, mercado: 0, ermida: 6, torre: 8, estrebaria: 2, enfermaria: 7, grifos: 1, salao: 1, vigia: 2 }, OBRAS = Object.keys(D.EDIFICIOS).filter(e => !D.EDIFICIOS[e].inicial);
const PERFIS = {
  descuidado: { olha: 0.5, sims: 4, erro: 0.25, perda: 1, ordem: null, incursao: 0.35, bencao: 0, decreto: 0, compra: 0.6, segundo: 0 },
  medio: { olha: 0.75, sims: 8, erro: 0.06, perda: 0.55, ordem: ['forja', 'mercado', 'ermida', 'torre', 'estrebaria', 'enfermaria', 'salao'], incursao: 0.8, bencao: 1, decreto: 0.5, compra: 1, segundo: 1 },
  bom: { olha: 0.9, sims: 10, erro: 0, perda: 0.32, ordem: ['mercado', 'forja', 'ermida', 'torre', 'estrebaria', 'enfermaria', 'grifos'], incursao: 1, bencao: 1, decreto: 1, compra: 1, segundo: 1 },
  calmo: { olha: 0.9, sims: 8, erro: 0.1, perda: 0.35, ordem: ['mercado', 'forja', 'ermida', 'enfermaria', 'estrebaria', 'torre', 'vigia', 'salao'], incursao: 0.6, bencao: 0.5, decreto: 0.3, compra: 0.7, segundo: 0.5, demora: 0.35, recolhe: 0.5 }
};
function dado(semente) { const o = { rng: semente | 0 }, f = () => B.sorte(o); f.i = (a, z) => a + Math.floor(f() * (z - a + 1)); f.de = l => l[Math.floor(f() * l.length)]; return f; }
/* Uma jogada válida qualquer */
function aoAcaso(b, r) {
  const s = B.atual(b), g = b.lados[s.lado].general;
  if (g && r() < 0.5) { const ids = D.GENERAIS[g.id].poderes.filter(p => !B.motivoPoder(b, s.lado, p)); if (ids.length) { const id = r.de(ids), tp = D.PODERES[id].alvo; if (tp === 'nenhum') return { t: 'poder', poder: id }; if (tp === 'casa') return { t: 'poder', poder: id, x: r.i(0, 8), y: r.i(0, 6) }; const al = B.alvosPoder(b, s.lado, id); if (al.length) return { t: 'poder', poder: id, alvo: r.de(al) }; } }
  const al = B.alvos(b, s), z = r(); if (al.length && z < 0.75) { const t = r.de(al); if (t.tiro) return { t: 'atirar', alvo: t.alvo }; const c = r.de(t.casas); return { t: 'atacar', alvo: t.alvo, x: c.x, y: c.y }; }
  const cu = B.alvosCura(b, s); if (cu.length && z < 0.85) return { t: 'curar', alvo: r.de(cu) }; if (z < 0.9 && !s.esperou && !s.agiu) return { t: 'esperar' }; if (z < 0.93) return { t: 'defender' };
  const q = B.alcance(b, s), ks = Object.keys(q).filter(k => !q[k].bloq && q[k].d); if (!ks.length) return { t: 'defender' }; const k = +r.de(ks); return { t: 'mover', x: k % D.REGRAS.largura, y: Math.floor(k / D.REGRAS.largura) };
}
function lutar(cfg, pf, r) {
  const b = B.criar(cfg); B.iniciar(b); let n = 0;
  while (b.fase === 'luta' && n++ < 6000) { const s = B.atual(b); if (!(s.lado === 0 && r() < pf.erro && B.agir(b, aoAcaso(b, r)))) B.autoTurno(b); }
  if (b.fase !== 'fim') throw new Error('batalha não terminou'); return b;
}
/* o: semente, general, dif, perfil, limite; decide (carta -> opção preferida); ver e depois (observadores: a cada passo, e a cada resultado), so (um só tipo de tropa), recarregar (função por passo), retomar (estado salvo) */
function jogar(o) {
  const nomePf = o.perfil || 'medio', pf = PERFIS[nomePf], ruim = nomePf === 'descuidado', bom = nomePf === 'bom', so = o.so, r = dado((o.semente || 1) * 7 + 3), reg = { batalhas: [], obras: [], valor: {}, cenas: [], cartas: [], valas: 0, sozinho: 0 }, val = e => C.valorDe(e.esq), medo = {}; let trava = 0;
  let c = o.retomar || C.novo({ semente: o.semente, general: o.general, dif: o.dif, guia: false });
  while (!c.fim && c.dia < (o.limite || 160) && trava++ < 5000) {
    if (o.recarregar) c = o.recarregar(c); const p = C.pendencia(c); if (o.ver) o.ver(c, p);
    if (['telas', 'salto', 'pagina', 'vala'].includes(p) || (p === 'carta' && c.fila[0].zero)) { reg.cenas.push([c.dia, p === 'telas' ? c.fila[0].ref : p]); C.passarCena(c); continue; }
    if (p === 'batalha') {
      const q = c.batalhas[0], cfg = C.cfgBatalha(c);
      if (q.tipo === 'assalto' && B.simular(cfg, pf.sims).vitoria < pf.olha * 0.75 && r() > (ruim ? 0.4 : 0) && C.evitarBatalha(c)) { medo[q.ex] = c.dia; continue; }
      const b = lutar(cfg, pf, r), antes = b.esq.filter(s => !s.lado).reduce((t, s) => t + s.n0 * U[s.tipo].ouro, 0), inim = C.valorDe(cfg.lados[1].esq); b.esq.forEach(s => { if (!s.lado) reg.valor[s.tipo] = (reg.valor[s.tipo] || 0) + s.n0 * U[s.tipo].ouro; });
      const rel = C.concluirBatalha(c, b); if (o.depois) o.depois(c, rel, q); reg.batalhas.push({ dia: c.dia, no: q.no, tipo: q.tipo, venceu: rel.venceu, rodadas: rel.rodadas, valor: antes, inim, perda: Math.round(100 * rel.esq.reduce((t, e) => t + (e.antes - e.fica) * U[e.tipo].ouro, 0) / antes) }); continue;
    }
    if (p === 'nivel') { C.escolherMelhoria(c, o.escolha !== undefined ? o.escolha : r.i(0, 1)); continue; }
    if (p === 'conselho') { C.escolherConselho(c, D.CONSELHOS[c.fila[0].n].opcoes[r.i(0, 1)].id); continue; }
    if (p === 'segundo') { C.escolherSegundo(c, r.de(Object.keys(D.GENERAIS).filter(g => !c.generais[g]))); continue; }
    if (p === 'carta') {
      const id = c.fila[0].id, ops = D.CARTAS[id].opcoes, ok = ops.map((_, i) => i).filter(i => !C.motivoOpcao(c, i)); if (!ok.length) throw new Error('carta sem saída: ' + id); reg.cartas.push([c.dia, id]); let i = r.de(ok);
      const nota = e => (e.ouro || 0) / 40 + (e.material || 0) + (e.graca || 0) * 5 + (e.moral || 0) * (c.moral < 45 ? 1.6 : 0.7) + (e.tropas ? Object.entries(e.tropas).reduce((t, [k, n]) => t + n * U[k].ouro / 40, 0) : 0) + (e.def ? 7 : 0) + (e.atq ? 5 : 0) + (e.atqPerm ? 20 : 0) + (e.vigorMax ? 9 : 0) - (e.parar || 0) * 5 - (e.baixas ? 8 : 0) + (e.emboscada ? 4 : 0) + (e.obraMetade ? 3 : 0) + (e.moralFixa ? 90 : 0);
      const vale = o => nota(o.ef) + (o.unidadeUnica ? 60 : 0); if (!ruim && (bom || r() >= 0.25)) i = ok.sort((a, b) => vale(ops[b]) - vale(ops[a]))[0]; if (o.decide && ok.includes(o.decide(id))) i = o.decide(id); C.decidirCarta(c, i); continue;
    }
    const e0 = c.exercitos[0], prox = pf.ordem && pf.ordem.find(id => D.EDIFICIOS[id] && !C.temPredio(c, id)), ergue = (id, s) => { if (s !== undefined && !C.motivoObra(c, id) && C.construir(c, id, s)) reg.obras.push([c.dia, id]); };
    // obras
    if (!c.obra && so) { const e = Object.keys(D.EDIFICIOS).find(k => D.EDIFICIOS[k].tropas.includes(so)); for (const id of [...(D.EDIFICIOS[e].exige || []), e, 'mercado', 'enfermaria', 'ermida']) if (!c.obra && !D.EDIFICIOS[id].inicial && !C.temPredio(c, id)) ergue(id, [0, 1, 2, 4, 6, 7, 8].find(i => !c.predios[i])); const i = c.predios.findIndex(x => x && x.id === e); if (i >= 0) C.melhorar(c, i); }
    else if (!c.obra && !pf.ordem) { if (r() < 0.25) { const l = OBRAS.filter(id => !C.motivoObra(c, id)), v = [0, 1, 2, 4, 6, 7, 8].filter(i => !c.predios[i]); if (l.length && v.length) ergue(r.de(l), r.de(v)); else C.melhorar(c, r.i(0, 8)); } } // sem terreno livre, melhora o que tiver
    else if (!c.obra) { if (prox) ergue(prox, [SLOT[prox], 1, 2, 0, 7, 8, 6].find(i => !c.predios[i])); else for (const s of [4, 2, 8, 6, 1, 5, 3]) if (c.predios[s] && C.melhorar(c, s)) break; }
    // pedidos e decretos
    if (pf.bencao && c.graca >= 3 && c.moral < D.REGRAS.faixasMoral[0].ate + 4) C.bencao(c, 'moral', 0); else if (pf.bencao && c.graca >= D.BENCAOS.sentinelas.graca && !so) C.bencao(c, 'sentinelas', 0);
    if (r() < pf.decreto && !C.decretoAtivo(c) && c.ouro > 350) { const d = ['mensageiros', 'pedagio', 'cisternas', 'turno', 'ronda', 'celeiros'].concat(Object.keys(D.DECRETOS)).find(id => D.DECRETOS[id] && !C.motivoDecreto(c, id) && !(id === 'pedagio' && c.moral < 50) && !(id === 'turno' && c.obra)); if (d) C.decretar(c, d); }
    // tropas
    const meta = prox && !c.obra && !so ? C.custoObra(c, prox) : null, guarda = bom && meta && c.material + 6 >= meta.material ? meta.ouro : 0;
    if (r() < pf.compra && c.ouro > guarda + 100) {
      if (so) { if (c.reserva[so]) C.recrutar(c, so, 9999, 0); else if (!C.crescimento(c, so)) for (const t of ['lan', 'arq', 'mil']) C.recrutar(c, t, 9999, 0); }
      else for (const t of ruim ? C.ORDEM.slice().sort(() => r() - 0.5) : C.ORDEM) { const mx = Math.floor((c.ouro - guarda) / U[t].ouro); if (mx > 0) C.recrutar(c, t, mx, 0); }
    }
    if (pf.segundo && c.exercitos[1] && c.ouro > 700) C.recrutarTudo(c, 1);
    if (C.temRecruta(c, e0.no) && !so && !ruim && e0.esq.length > 2) { const f0 = e0.esq.slice().sort((a, b) => a[1] * U[a[0]].ouro - b[1] * U[b[0]].ouro)[0], falta = ['sen', 'gri', 'cav', 'pir', 'gua', 'cur'].find(t => c.reserva[t] > 0 && !C.cabe(c, e0, t) && c.ouro >= U[t].ouro * 3); if (falta) { C.transferir(c, 0, 'guarnicao', f0[0], 9999); C.recrutar(c, falta, 9999, 0); } }
    if (so && C.temRecruta(c, e0.no)) for (const t of e0.esq.map(x => x[0])) if (t !== so && e0.esq.some(x => x[0] === so && x[1] * U[so].ouro > 1000)) C.transferir(c, 0, 'guarnicao', t, 9999);
    // marcha
    let cavou = false; const inc = c.incursoes.slice().sort((a, b) => C.etaIncursao(c, a) - C.etaIncursao(c, b))[0];
    const parado = pf.demora && r() < pf.demora; if (!parado) for (const ex of c.exercitos) {
      if (ex.rota.length || c.generais[ex.general].ferido) continue; if (ex.id === 1) { if (ex.no !== 0) C.definirRota(c, 1, 0); continue; } // o segundo exército guarda a capital
      if (inc && r() < pf.incursao && C.valorDe(inc.esq) < val(ex) * 0.95) { if (inc.no !== inc.origem && C.definirRota(c, 0, inc.no)) continue; if (C.etaIncursao(c, inc) <= C.distNos(c, ex.no, 0) + 1 && ex.no !== 0 && !c.exercitos[1] && C.definirRota(c, 0, 0)) continue; }
      if (pf.recolhe && inc && ex.no !== 0 && r() < pf.recolhe && C.rotaIncursao(c, inc).includes(ex.no) && B.simular(C.cfgBatalha(c, { tipo: 'incursao', no: ex.no, ex: ex.id, inc: inc.id, semente: 77 + c.dia }), 6).vitoria < 0.6) { C.definirRota(c, 0, 0); continue; }
      if (medo[ex.id] && c.dia - medo[ex.id] < 3) continue; const alvos = D.NOS.map((_, i) => i).filter(i => c.nos[i].dono === 1 && C.rotaAte(c, ex, i)).sort((a, b) => C.valorDe(c.nos[a].tropa) - C.valorDe(c.nos[b].tropa));
      if (ruim) { const a = alvos[0]; if (a !== undefined && val(ex) > C.valorDe(c.nos[a].tropa) * (0.75 + 0.5 * r())) C.definirRota(c, 0, a); continue; }
      if (alvos.length === 1 && alvos[0] === D.FINAL && !C.motivoCavar(c) && (!c.cerco || c.cerco.valas < D.MECANICA.cerco.maximo)) { const s = B.simular(C.cfgHipotetica(c, ex.id, D.FINAL), pf.sims); if (s.vitoria < pf.olha || s.perdaMed >= pf.perda) { cavou = true; break; } }
      let foi = false; for (const a of alvos) { const s = B.simular(C.cfgHipotetica(c, ex.id, a), pf.sims); if (s.vitoria >= pf.olha && s.perdaMed < pf.perda) { C.definirRota(c, ex.id, a); foi = true; break; } }
      if (!foi && !C.temRecruta(c, ex.no) && val(ex) < 1500) C.definirRota(c, 0, 0);
    }
    if (cavou && C.cavar(c)) { reg.valas++; continue; }
    if (!C.avancarDia(c)) throw new Error('dia não passou: ' + C.pendencia(c));
  }
  return { c, reg, venceu: !!(c.fim && c.fim.venceu) };
}
return { jogar, PERFIS };
};
