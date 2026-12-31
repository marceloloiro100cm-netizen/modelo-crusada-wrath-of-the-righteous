/* Robô para campanhas de frente: joga uma partida inteira e devolve o estado. Uso em testes e equilíbrio.
   estilo: 'atento' (vai atrás de ameaças e acontecimentos), 'parado' (só guarda a base), 'sorte' (marcha ao acaso). poupa: guarda ouro para melhorar obras e aceitar ofertas caras */
'use strict';
module.exports = function robo(J, o) {
  const { X, B, D } = J, c = X.novo(o), est = o.estilo || 'atento'; let s = (o.semente || 1) * 7 + 3, erros = []; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, escolhe = l => l[Math.floor(r() * l.length)];
  const F = D.FRENTE, bases = F.REGRAS.bases; let passos = 0;
  const pend = () => {
    for (let g = 0; g < 400; g++) { const p = X.pendencia(c); if (!p || p === 'fim') return p;
      if (p === 'carta') { const k = X.lerCarta(c), l = k.opcoes.filter(z => !z.motivo); if (k.opcoes.length && !l.length) throw new Error('carta sem saída: ' + k.id); const i = l.length ? (o.escolha ? o.escolha(c, k, l, r) : escolhe(l).i) : 0; if (!X.decidir(c, i)) throw new Error('carta não decide: ' + k.id); if (o.aoDecidir) o.aoDecidir(c, k, i); }
      else if (p === 'nivel') X.escolherMelhoria(c, Math.floor(r() * X.melhoriaPendente(c).opcoes.length));
      else { const b = c.batalhas[0], cfg = X.cfgBatalha(c, b); if (!cfg.lados[0].esq.length) throw new Error('batalha sem tropa ' + JSON.stringify(b)); const v = X.opcoesBatalha(c).includes('evitar') ? B.simular(cfg, 8).vitoria : 1; if (v < .45) X.evitar(c); else X.concluirBatalha(c, B.resolver(B.criar(cfg))); }
      const e = X.invariantes(c); if (e.length) throw new Error(`dia ${c.dia}, ${p}: ${e.join('; ')}`); }
    throw new Error('pendência sem fim: ' + X.pendencia(c) + ' ' + JSON.stringify(c.batalhas).slice(0, 400) + JSON.stringify(c.fila).slice(0, 300));
  };
  const obras = ['celeiro', 'quartel', 'campo', 'mercado', 'enfermaria', 'taverna', 'santuario', 'muralha', 'estabulo', 'forja', 'horta', 'hospital', 'vigia', 'sino', 'academia', 'abrigo']; if (o.poupa) obras.unshift(...obras.splice(obras.indexOf('academia'), 1), ...obras.splice(obras.indexOf('estabulo'), 1));
  while (!c.fim && passos++ < 420) {
    if (pend() === 'fim') break;
    if (est !== 'nada') {
      for (const k of X.IDS) { const l = c.lugares[k]; if (l.dono !== 0 || !l.gere) continue; if (X.LUG[k].grade && c.ouro > (o.poupa ? 460 : 260) && !l.fila.length) { const id = obras.find(q => (q !== 'taverna' || r() < .4) && !X.motivoObra(c, k, id0(q), undefined)); if (id) X.construir(c, k, id); } for (const t of ['cav', 'pir', 'gua', 'cur', 'arq', 'lan', 'mil']) { const n = Math.min(l.reserva[X.hoje(c, t)] || 0, Math.floor((c.ouro - (o.poupa ? 520 : 60)) / D.UNIDADES[X.hoje(c, t)].ouro)); if (n > 0 && !l.cerco) { const x = X.noLugar(c, k)[0]; X.recrutar(c, k, X.hoje(c, t), n, x && x.id); } } }
      const sobe = []; for (const k of X.IDS) c.lugares[k].obras.forEach((z, j) => { if (z && F.OBRAS[z.id].doutrina && !X.motivoMelhorar(c, k, j)) sobe.push([k, j]); }); if (sobe.length) { const [k, j] = escolhe(sobe); X.melhorar(c, k, j); }
      for (const g of X.emReserva(c)) { const k = X.IDS.filter(q => !X.motivoFormar(c, g, q)).sort((a, b) => X.valorDe(c.lugares[b].guarn) - X.valorDe(c.lugares[a].guarn))[0]; if (k && X.valorDe(c.lugares[k].guarn) > 500) X.formar(c, g, k); }
      if (c.dia % 3 === 0) c.exercitos.forEach(x => { for (const k of X.ordensDe(c, x.general)) if (r() < .4 && !X.motivoOrdem(c, x.general, k)) X.darOrdem(c, x.general, k); const q = X.conhecidos(c, x.general).filter(p => !X.equipados(c, x.general).includes(p)); if (q.length && r() < .2) { X.equipar(c, x.general, escolhe(X.equipados(c, x.general))); X.equipar(c, x.general, escolhe(q)); } });
      if (X.DIP && o.politica !== false) { const P = X.DIP; for (const z of P.garantir(c).demandas.slice()) { const v = P.verDemanda(c, z); if (v.meta === 'paga' && !v.motivo && r() < .3) P.atender(c, z.id); } if (P.livres(c) && r() < .35) { const ops = P.lista(c).flatMap(h => P.ficha(c, h.id).propostas.filter(p => !p.motivo).map(p => [h.id, p.id])); if (ops.length) P.negociar(c, ...escolhe(ops)); } }
      if (c.dia % 6 === 0) for (const l in c.leis) if (r() < .5 && !X.motivoAcaoLei(c, l)) X.usarLei(c, l);
      if (c.dia % 5 === 0 && r() < .5) { const l = Object.keys(F.LEIS).filter(q => !X.motivoLei(c, q)); if (l.length) X.decretar(c, escolhe(l)); }
      const v = X.vistos(c), ocupado = new Set();
      c.exercitos.forEach((x, i) => {
        if (x.via || x.rota.length || x.preso) return; const l = c.lugares[x.em];
        if (l.dono === 0 && l.guarn.length && l.gere && X.valorDe(x.esq) < 2600) l.guarn.slice().forEach(e => { if (['cav', 'lan', 'arq', 'gua', 'pir', 'cur'].includes(e[0])) X.trocar(c, x.em, 'lugar', x.id, e[0], e[1]); });
        const f = X.valorDe(x.esq); if (l.cerco && f > X.valorDe(c.colunas.find(q => q.id === l.cerco.coluna).esq) * .9) { X.sortida(c, x.em); return; }
        if (x.prov < 3 || x.fadiga > 70 || (f < 420 && c.dia > 20)) { const b = bases.find(q => c.lugares[q].dono === 0); if (b && b !== x.em) X.marchar(c, x.id, b); return; }
        if (est === 'parado' && i === 0) return; const alvos = [];
        if (c.ato >= 4 && c.marcas['achou:porta'] && !c.marcas.sucessao && f > 700 && !ocupado.has('porta')) { /* expedição de Grodd */
          if (x.em === 'porta') { const l = X.distritos.map((_, q) => q).filter(q => !X.motivoGrodd(c, q, x.id)), novos = l.filter(q => !c.cronica || !c.cronica.groddMapa.visitados.includes(q)); if (X.conselhoGrodd(c, x.id) || (l.length && X.ordemGrodd(c, escolhe(novos.length ? novos : l), x.id))) { ocupado.add('porta'); return; } }
          else alvos.push(['porta', 2.4]); }
        if (est === 'atento') c.colunas.forEach(q => { const k = q.via ? q.via.para : q.em; if (X.visivel(c, q, v) && X.valorDe(q.esq) < f * 1.05) alvos.push([k, 3]); });
        for (const id in c.abertas) alvos.push([c.abertas[id].em[0], 2]); if (f > 1100) for (const k of X.IDS) if (c.lugares[k].dono === 1 && X.valorDe(c.lugares[k].guarn) < f * .75) alvos.push([k, 2.2]);
        if (est === 'sorte') alvos.push([escolhe(X.IDS), 4]);
        const m = alvos.filter(a => !ocupado.has(a[0]) && !X.motivoMarchar(c, x, a[0])).map(a => [a[0], a[1] / (4 + X.previsao(c, x.id, a[0]).dias)]).sort((a, b) => b[1] - a[1])[0]; if (m) { ocupado.add(m[0]); X.marchar(c, x.id, m[0]); }
      });
    }
    if (!X.avancarDia(c) && !X.pendencia(c)) throw new Error('o dia não anda'); const e = X.invariantes(c); if (e.length) throw new Error(`dia ${c.dia}: ${e.join('; ')}`); if (o.porDia) o.porDia(c);
  }
  return c; function id0(q) { return q; }
};
