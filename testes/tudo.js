/* Roda todos os testes ao mesmo tempo e resume. Uso: node testes/tudo.js [rapido]
   "rapido" deixa de fora a interface. Os de interface precisam do pacote playwright; sem ele, são pulados. */
'use strict';
const { spawn } = require('child_process'), path = require('path'), t0 = Date.now(), rapido = process.argv[2] === 'rapido';
const lista = [['motor.js'], ['regras.js'], ['salvar.js'], ['campanha.js']]; if (!rapido) lista.push(['navegador.js', 'odila', '1280', '720'], ['navegador.js', 'caio', '390', '844', 'toque']);
Promise.all(lista.map(([arq, ...arg]) => new Promise(r => { const t = Date.now(), f = spawn(process.execPath, [path.join(__dirname, arq), ...arg], { env: Object.assign({ DIAS: 8, LUTAR: 1 }, process.env) }); let s = ''; f.stdout.on('data', d => { s += d; }); f.stderr.on('data', d => { s += d; }); f.on('close', c => { const n = [arq, ...arg].join(' '); console.log(`\n${c ? 'FALHOU' : 'certo'}  ${n}  (${((Date.now() - t) / 1000).toFixed(0)} s)\n${s.trimEnd()}`); r(!c); }); }))).then(l => { const ok = l.filter(Boolean).length; console.log(`\n${ok} de ${l.length} testes certos em ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(ok === l.length ? 0 : 1); });
