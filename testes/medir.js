/* Mede o equilíbrio e o ritmo: vitórias, meses, em que data cai cada chefe, moral, decretos e quantas criaturas únicas chegam vivas ao fim.
   Uso: node testes/medir.js [campanhas por general] [perfis separados por vírgula] [dificuldades]   Ex.: node testes/medir.js 14 medio,calmo veterano
   Variável GUARDAR=arquivo.json guarda as linhas para comparar depois. */
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads'), os = require('os'), fs = require('fs'), { J, D, C } = require('./apoio.js'), { jogar, PERFIS } = require('./robo.js')(J);
if (!isMainThread) {
  parentPort.on('message', t => {
    let r; try {
      const quando = {}, moral = []; let abatida = 0, inspirada = 0, meses = 0, ult = 0;
      const { c, reg, venceu } = jogar({ semente: 5000 + t.i * 17, general: t.general, dif: t.dif, perfil: t.perfil, limite: 200, ver: x => { x.nos.forEach((n, i) => { if (D.NOS[i].chefe && n.jaTomado && !quando[i]) quando[i] = [x.dia, C.dataDe(x)]; }); if (x.dia !== ult) { ult = x.dia; meses++; const f = C.faixaMoral(x).id; if (f === 'abatida') abatida++; if (f === 'inspirada') inspirada++; moral.push(x.moral); } } });
      const s = C.resumoFinal(c); r = { venceu, dia: c.dia, fim: s.motivo, ano: C.dataDe(c), quando, derrotas: s.derrotas, batalhas: s.batalhas, abatida: abatida / meses, inspirada: inspirada / meses, decretos: s.decretos, vivas: s.unicas.length, mortas: s.unicasPerdidas.length, unicas: s.unicas, caidas: s.unicasPerdidas, cartas: reg.cartas.length, valas: reg.valas, rodadas: reg.batalhas.map(b => b.rodadas), perda: reg.batalhas.filter(b => b.venceu).map(b => b.perda) };
    } catch (e) { r = { erro: String(e.stack || e).slice(0, 700) }; } parentPort.postMessage(Object.assign(r, t));
  });
} else {
  const N = +process.argv[2] || 14, perfis = (process.argv[3] || 'medio').split(','), difs = (process.argv[4] || Object.keys(D.DIFICULDADES).join(',')).split(','), fila = [], res = [], t0 = Date.now(); perfis.forEach(p => { if (!PERFIS[p]) { console.log('Perfil desconhecido: ' + p); process.exit(1); } });
  for (let i = 0; i < N; i++) for (const perfil of perfis) for (const dif of difs) for (const general in D.GENERAIS) fila.push({ i, perfil, dif, general }); const total = fila.length, chefes = D.NOS.map((n, i) => i).filter(i => D.NOS[i].chefe).sort((a, b) => D.NOS[a].chefe - D.NOS[b].chefe);
  const med = l => (l.length ? l.slice().sort((a, b) => a - b)[l.length >> 1] : NaN), media = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), pct = x => Math.round(100 * x) + '%', data = l => { const m = med(l.map(d => d.ano * 12 + d.mes - 1)); return Number.isFinite(m) ? `${m % 12 + 1}/${Math.floor(m / 12)}` : '-'; };
  const fim = () => {
    const erros = res.filter(r => r.erro), linhas = []; for (const perfil of perfis) for (const dif of difs) { const l = res.filter(r => r.perfil === perfil && r.dif === dif && !r.erro), v = l.filter(r => r.venceu), un = l.reduce((t, r) => t + r.vivas + r.mortas, 0);
      const linha = { perfil, dif, campanhas: l.length, vitorias: pct(v.length / l.length), meses: med(v.map(r => r.dia)), chefes: chefes.map(i => data(l.filter(r => r.quando[i]).map(r => r.quando[i][1]))).join(' '), fim: data(v.map(r => r.ano)), derrotas: +media(l.map(r => r.derrotas)).toFixed(1), perda: med([].concat(...l.map(r => r.perda))) + '%', rodadas: `${med([].concat(...l.map(r => r.rodadas)))}, max ${Math.max(...[].concat(...l.map(r => r.rodadas)))}`, abatida: pct(media(l.map(r => r.abatida))), inspirada: pct(media(l.map(r => r.inspirada))), decretos: +media(l.map(r => r.decretos)).toFixed(1), cartas: Math.round(media(l.map(r => r.cartas))), valas: med(l.map(r => r.valas)) };
      if (un) { linha.unicas = (un / l.length).toFixed(1); linha.vivas = pct(l.reduce((t, r) => t + r.vivas, 0) / un); } linhas.push(linha); console.log(Object.entries(linha).map(([k, x]) => `${k} ${x}`).join(' | ') + ` | generais ${Object.keys(D.GENERAIS).map(g => pct(media(l.filter(r => r.general === g).map(r => +r.venceu)))).join('/')} | fins ${JSON.stringify(l.reduce((t, r) => { t[r.fim] = (t[r.fim] || 0) + 1; return t; }, {}))}`);
      if (un && process.env.UNICAS) { const q = {}; l.forEach(r => { r.unicas.forEach(u => { q[u] = q[u] || [0, 0]; q[u][0]++; q[u][1]++; }); r.caidas.forEach(u => { q[u] = q[u] || [0, 0]; q[u][0]++; }); }); console.log('   ' + Object.entries(q).map(([u, [a, b]]) => `${u} ${b}/${a}`).join(', ')); } }
    erros.slice(0, 5).forEach(r => console.log(`ERRO ${r.perfil} ${r.dif} ${r.general} ${r.i}: ${r.erro}`)); console.log(`${total} campanhas, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (process.env.GUARDAR) fs.writeFileSync(process.env.GUARDAR, JSON.stringify(linhas, null, 1)); process.exit(erros.length ? 1 : 0);
  };
  for (let k = 0; k < Math.min(total, 4, Math.max(2, os.cpus().length)); k++) { const w = new Worker(__filename), dar = () => { const t = fila.shift(); if (t) w.postMessage(t); else w.terminate(); }; w.on('message', r => { res.push(r); if (res.length === total) fim(); else dar(); }); w.on('error', e => { console.log('FALHOU: ' + e); process.exit(1); }); dar(); }
}
