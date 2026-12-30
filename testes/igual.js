/* A mesma semente dá a mesma campanha, lance por lance? Compara com testes/referencia-marcha.json.
   Uso: node testes/igual.js            confere uma parte (rápido)
        node testes/igual.js tudo       confere todas as campanhas da referência
        node testes/igual.js gravar     regrava a referência. Só depois de uma mudança de regra feita de propósito, com o motivo escrito em docs/progresso-arquitetura.md */
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os'), ARQ = path.join(__dirname, 'referencia-marcha.json');
if (!isMainThread) { const J = require('../js/jogo.js').abrir('marcha-de-ferro'), jogar = require('./robo.js')(J).jogar, { rastrear } = require('./rastro.js'); parentPort.on('message', t => { let r; try { r = rastrear(Object.assign({ jogar }, J), t); } catch (e) { r = { erro: String(e.stack).slice(0, 600) }; } parentPort.postMessage({ t, r }); }); }
else {
  const modo = process.argv[2] || '', ref = JSON.parse(fs.readFileSync(ARQ, 'utf8')), nomes = Object.keys(ref).filter((k, i) => modo || i % 4 === 1), fila = nomes.map(k => { const [perfil, general, dif, semente] = k.split(' '); return { k, perfil, general, dif, semente: +semente }; }), tot = fila.length, t0 = Date.now(), dif = [], novo = {}; let n = 0, passos = 0;
  const fim = () => {
    if (modo === 'gravar') { const F = path.join(__dirname, 'salvamento-antigo.json'), S = JSON.parse(fs.readFileSync(F, 'utf8')), J = require('../js/jogo.js').abrir('marcha-de-ferro'), q = require('./rastro.js').rastrear(Object.assign({ jogar: require('./robo.js')(J).jogar }, J), { retomar: J.C.restaurar(JSON.parse(JSON.stringify(S.estado))), semente: S.semente, perfil: 'medio', limite: S.limite }); Object.assign(S, { rastro: q.rastro, dia: q.dia }); fs.writeFileSync(F, JSON.stringify(S) + '\n');
      fs.writeFileSync(ARQ, '{\n' + Object.keys(ref).map(k => `${JSON.stringify(k)}: ${JSON.stringify(novo[k])}`).join(',\n') + '\n}\n'); console.log(`Referência regravada: ${tot} campanhas, ${dif.length} diferentes da anterior`); return; }
    dif.slice(0, 8).forEach(d => console.log('  FALHOU: ' + d)); console.log(`Mesma campanha: ${tot - dif.length} de ${tot} idênticas, ${passos.toLocaleString('pt-BR')} lances comparados, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exitCode = dif.length ? 1 : 0;
  };
  for (let i = 0; i < Math.min(tot, 4, Math.max(2, os.cpus().length)); i++) {
    const w = new Worker(__filename), dar = () => { const t = fila.shift(); if (t) w.postMessage(t); else w.terminate(); };
    w.on('message', ({ t, r }) => { const a = ref[t.k]; novo[t.k] = r; passos += r.passos || 0; if (r.erro) dif.push(`${t.k}: ${r.erro}`); else if (r.rastro !== a.rastro) { const m = a.marcos.findIndex((x, j) => x !== r.marcos[j]); dif.push(`${t.k}: difere ${m < 0 ? 'depois do lance ' + a.marcos.length * 200 : 'entre os lances ' + m * 200 + ' e ' + (m + 1) * 200}; antes mês ${a.dia}, ${a.fim}; agora mês ${r.dia}, ${r.fim}`); } if (++n === tot) fim(); dar(); }); dar();
  }
}
