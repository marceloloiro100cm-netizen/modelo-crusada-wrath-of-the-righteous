/* Robô que joga a campanha pelas mesmas funções da interface. Não é um teste, é usado pelos testes. */
'use strict';
const D = require('../js/dados.js'), B = require('../js/batalha.js'), C = require('../js/campanha.js');
const U = D.UNIDADES;

function jogar(o) {
  const c = C.novo({ semente: o.semente, general: o.general, dif: o.dif, guia: false }), reg = { batalhas: [], obras: [] }, risco = o.risco || 0.9;
  const planoSlots = { forja: 4, mercado: 0, ermida: 6, torre: 8, estrebaria: 2, enfermaria: 7, grifos: 1, salao: 1 }; // forja encosta no quartel, torre no campo, ermida na enfermaria
  const ordem = ['forja', 'mercado', 'ermida', 'estrebaria', 'torre', o.semente % 2 ? 'salao' : 'grifos', 'enfermaria'];
  const val = e => C.valorDe(e.esq);
  let trava = 0;
  while (!c.fim && c.dia < (o.limite || 150) && trava++ < 3000) {
    const p = C.pendencia(c); if (p === 'casa') { C.verCasa(c); continue; }
    if (p === 'batalha') {
      const q = c.batalhas[0], cfg = C.cfgBatalha(c);
      if (q.tipo === 'assalto' && B.simular(cfg, 12).vitoria < risco * 0.8 && C.evitarBatalha(c)) { c.exercitos[q.ex].rota = []; continue; }
      const b = B.resolver(B.criar(cfg)); if (b.fase !== 'fim') throw new Error('batalha não terminou');
      const antes = b.esq.filter(s => s.lado === 0).reduce((t, s) => t + s.n0 * U[s.tipo].ouro, 0), inim = C.valorDe(cfg.lados[1].esq), rel = C.concluirBatalha(c, b);
      reg.batalhas.push({ dia: c.dia, no: q.no, tipo: q.tipo, venceu: rel.venceu, rodadas: rel.rodadas, valor: antes, inim, perda: Math.round(100 * rel.esq.reduce((t, e) => t + (e.antes - e.fica) * U[e.tipo].ouro, 0) / antes), tipos: new Set(cfg.lados[0].esq.map(e => e[0])).size });
      continue;
    }
    if (p === 'nivel') { C.escolherMelhoria(c, o.escolha === undefined ? (B.sorte(c) < 0.5 ? 0 : 1) : o.escolha); continue; }
    if (p === 'conselho') { C.escolherConselho(c, D.CONSELHOS[c.conselhoPendente].opcoes[0].id); continue; }
    if (p === 'segundo') { C.escolherSegundo(c, Object.keys(D.GENERAIS).find(g => !c.generais[g])); continue; }
    if (p === 'carta') {
      const n = D.CARTAS[c.carta].opcoes.length, ok = []; for (let i = 0; i < n; i++) if (!C.motivoOpcao(c, i)) ok.push(i);
      if (!ok.length) throw new Error('carta sem saída: ' + c.carta); const m = ok.find(i => (D.CARTAS[c.carta].opcoes[i].ef.moral || 0) >= 0 && !D.CARTAS[c.carta].opcoes[i].ef.parar); C.decidirCarta(c, c.moral < 35 && m !== undefined ? m : ok[Math.floor(B.sorte(c) * ok.length)]); continue;
    }
    // obras
    if (!c.obra) { const prox = ordem.find(id => !C.temPredio(c, id)); if (prox && !C.motivoObra(c, prox)) { C.construir(c, prox, planoSlots[prox]); reg.obras.push([c.dia, prox]); } else if (!prox) for (const s of [3, 5, 4]) if (C.melhorar(c, s)) break; }
    if (c.graca >= 6) C.bencao(c, 'sentinelas', 0);
    if (!o.semDecreto && !C.decretoAtivo(c) && c.ouro > 300) { const d = ['mensageiros', 'pedagio', 'cisternas', 'turno', 'ronda', 'celeiros'].find(id => !C.motivoDecreto(c, id) && !(id === 'pedagio' && c.moral < 50)); if (d) C.decretar(c, d); }
    // tropas: guarda parte do Ouro se a próxima obra está perto
    const prox = ordem.find(id => !C.temPredio(c, id)), meta = prox && !c.obra ? C.custoObra(c, prox) : null;
    if (!meta || c.material < meta.material || c.dia % 7 > 2) for (const t of C.ORDEM) C.recrutar(c, t, 9999, 0);
    if (c.exercitos[1] && c.ouro > 900) C.recrutarTudo(c, 1);
    // troca milicianos por vaga quando o exército está cheio
    const e0 = c.exercitos[0], falt = ['sen', 'gri', 'cav', 'pir', 'gua'].find(t => c.reserva[t] > 0 && !C.cabe(c, e0, t) && c.ouro >= U[t].ouro * 2);
    if (falt && C.temRecruta(c, e0.no)) { const f = e0.esq.slice().sort((a, b) => a[1] * U[a[0]].ouro - b[1] * U[b[0]].ouro)[0]; C.transferir(c, 0, 'guarnicao', f[0], 9999); }
    // defesa: incursão chegando
    const inc = c.incursoes.slice().sort((a, b) => C.etaIncursao(c, a) - C.etaIncursao(c, b))[0];
    for (const ex of c.exercitos) {
      if (ex.rota.length || c.generais[ex.general].ferido) continue;
      if (ex.id === 1) { if (ex.no !== 0) C.definirRota(c, 1, 0); continue; } // segundo exército guarda a capital
      if (inc && C.valorDe(inc.esq) < val(ex) * 0.9) { const alvo = C.rotaIncursao(c, inc)[0] || inc.no; if (inc.no !== inc.origem && C.definirRota(c, 0, inc.no)) continue; if (C.etaIncursao(c, inc) <= C.distNos(c, ex.no, 0) + 1 && ex.no !== 0 && !c.exercitos[1] && C.definirRota(c, 0, 0)) continue; void alvo; }
      const alvos = D.NOS.map((_, i) => i).filter(i => c.nos[i].dono === 1 && C.rotaAte(c, ex, i) && !(o.direto && [2, 6, 11].includes(i))).sort((a, b) => C.valorDe(c.nos[a].tropa) - C.valorDe(c.nos[b].tropa));
      let foi = false; for (const a of alvos) { const s = B.simular(C.cfgHipotetica(c, ex.id, a), 10); if (s.vitoria >= risco && s.perdaMed < (o.perda || 0.45)) { C.definirRota(c, ex.id, a); foi = true; break; } }
      if (!foi && !C.temRecruta(c, ex.no) && c.dia % 7 === 0) { /* espera reforço onde está */ }
    }
    const ev = C.avancarDia(c); if (!ev) throw new Error('dia não passou: ' + C.pendencia(c));
  }
  return { c, reg, venceu: !!(c.fim && c.fim.venceu) };
}
module.exports = { jogar };
