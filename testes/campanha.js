/* Campanhas inteiras jogadas pelo robô: 3 generais × 3 dificuldades.
   Uso: node testes/campanha.js [campanhas por combinação] [perfil]
   Perfis: descuidado, medio, bom (ver robo.js).
   Sem argumentos roda 3 por combinação em menos de um minuto e confere os limites; com mais campanhas, serve para medir o equilíbrio. */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), { J, D } = require('./apoio.js');
const { jogar, PERFIS } = require('./robo.js')(J);
if (!isMainThread) {
  parentPort.on('message', t => {
    let r; try { const { c, reg, venceu } = jogar({ semente: 3000 + t.i, general: t.general, dif: t.dif, perfil: t.perfil }); r = { venceu, dia: c.dia, fim: c.fim ? c.fim.motivo || 'vitoria' : 'limite', derrotas: c.est.derrotas, batalhas: reg.batalhas.length, rodadas: reg.batalhas.map(b => b.rodadas) }; } catch (e) { r = { erro: String(e.stack || e).slice(0, 500) }; }
    parentPort.postMessage(Object.assign(r, t));
  });
} else {
  const N = +process.argv[2] || 3, perfil = process.argv[3] || 'medio', t0 = Date.now(), fila = [], res = []; if (!PERFIS[perfil]) { console.log('Perfil desconhecido: ' + perfil); process.exit(1); }
  for (let i = 0; i < N; i++) for (const dif of Object.keys(D.DIFICULDADES).reverse()) for (const general in D.GENERAIS) fila.push({ i, dif, general, perfil }); const total = fila.length;
  const acabou = () => {
    const erros = res.filter(r => r.erro), problemas = erros.map(r => `${r.general}/${r.dif}/${r.i}: ${r.erro}`), med = l => l.slice().sort((a, b) => a - b)[l.length >> 1], pct = l => Math.round(100 * l.filter(r => r.venceu).length / l.length), rod = [].concat(...res.map(r => r.rodadas || []));
    console.log(`Perfil ${perfil}, ${N} por combinação`); for (const dif in D.DIFICULDADES) { const l = res.filter(r => r.dif === dif && !r.erro), v = l.filter(r => r.venceu), g = Object.keys(D.GENERAIS).map(id => `${D.GENERAIS[id].nome.split(' ')[0]} ${pct(l.filter(r => r.general === id))}%`).join(', ');
      console.log(`  ${D.DIFICULDADES[dif].nome.padEnd(11)} vitórias ${pct(l)}% (${g}); meses ${v.length ? med(v.map(r => r.dia)) : '-'}; derrotas por campanha ${(l.reduce((t, r) => t + r.derrotas, 0) / l.length).toFixed(1)}; batalhas ${(l.reduce((t, r) => t + r.batalhas, 0) / l.length).toFixed(0)}; fins ${JSON.stringify(l.reduce((t, r) => { t[r.fim] = (t[r.fim] || 0) + 1; return t; }, {}))}`); }
    const longas = rod.filter(x => x > 12).length; console.log(`  rodadas por batalha: média ${(rod.reduce((a, b) => a + b, 0) / rod.length).toFixed(1)}, maior ${Math.max(...rod)}, acima de 12: ${longas} de ${rod.length}`);
    if (longas > rod.length * 0.01) problemas.push('mais de 1% das batalhas passa de 12 rodadas'); if (perfil === 'medio') { const p = d => pct(res.filter(r => r.dif === d && !r.erro)); if (p('recruta') < 95) problemas.push('Recruta difícil demais'); if (p('veterano') < 70) problemas.push('Veterano difícil demais'); if (p('implacavel') > p('veterano') + 12) problemas.push('Implacável mais fácil que Veterano'); if (p('implacavel') < 30) problemas.push('Implacável impossível'); }
    problemas.forEach(p => console.log('  FALHOU: ' + p)); console.log(`Campanhas: ${total - erros.length} de ${total} sem erro, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(problemas.length ? 1 : 0);
  };
  for (let k = 0; k < Math.min(total, Math.max(2, os.cpus().length)); k++) { const w = new Worker(__filename, { workerData }), dar = () => { const t = fila.shift(); if (t) w.postMessage(t); else w.terminate(); }; w.on('message', r => { res.push(r); if (res.length === total) acabou(); else dar(); }); w.on('error', e => { console.log('FALHOU: ' + e); process.exit(1); }); dar(); }
}
