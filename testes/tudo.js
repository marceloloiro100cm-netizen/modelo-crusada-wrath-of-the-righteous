/* Roda todos os testes, três por vez, e resume. Uso: node testes/tudo.js [rapido]
   "rapido" deixa de fora a interface. Os de interface precisam do pacote playwright; sem ele, são pulados. */
'use strict';
const { spawn } = require('child_process'), path = require('path'), t0 = Date.now(), rapido = process.argv[2] === 'rapido', EXEMPLO = 'testes/campanhas/helmlands-exemplo';
const lista = [['motor.js'], ['frente.js'], ['companhias.js'], ['decisoes.js'], ['caderno.js'], ['leis.js'], ['frente-revisao.js'], ['frente-textos.js'], ['frente-historia.js'], ['regras.js'], ['salvar.js'], ['historia.js', '3'], ['campanha.js'], ['igual.js'], ['pacotes.js'], ['eventos.js'], ['conta.js'], ['defeitos.js'], ['../tools/validar-campanha.js']];
if (!rapido) lista.push(['cliques.js'], ['frente-telas.js'], ['frente-telas.js', '390', '844', '12'], ['telas.js'], ['telas.js', EXEMPLO], ['fichas.js'], ['padrao.js'], ['navegador.js', 'odila', '1280', '720'], ['navegador.js', 'caio', '390', '844', 'toque']);
if (!rapido) for (const f of ['ordens.js', 'botoes.js', 'leitura.js']) if (require('fs').existsSync(path.join(__dirname, f))) lista.push([f]); // da frente de interface
const total = lista.length, certos = [], roda = ([arq, ...arg]) => new Promise(r => { const t = Date.now(), f = spawn(process.execPath, [path.join(__dirname, arq), ...arg], { env: Object.assign({ DIAS: 8, LUTAR: 1 }, process.env) }); let s = ''; f.stdout.on('data', d => { s += d; }); f.stderr.on('data', d => { s += d; }); f.on('close', c => { const n = [arq, ...arg].join(' '); console.log(`\n${c ? 'FALHOU' : 'certo'}  ${n}  (${((Date.now() - t) / 1000).toFixed(0)} s)\n${s.trimEnd()}`); if (!c) certos.push(n); r(); }); });
const fila = async () => { while (lista.length) await roda(lista.shift()); };
Promise.all([fila(), fila(), fila()]).then(() => { console.log(`\n${certos.length} de ${total} testes certos em ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(certos.length === total ? 0 : 1); });
