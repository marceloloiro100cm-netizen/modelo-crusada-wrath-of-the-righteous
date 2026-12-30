/* Apoio mínimo dos testes: cada arquivo registra casos e chama fim(). */
'use strict';
const assert = require('assert'); let ok = 0; const falhas = [], t0 = Date.now();
function caso(nome, f) { try { f(); ok++; } catch (e) { falhas.push(nome); console.log(`  FALHOU: ${nome}\n    ${String(e && e.stack || e).split('\n').slice(0, 4).join('\n    ')}`); } }
function fim(titulo) { console.log(`${titulo}: ${ok} de ${ok + falhas.length} casos certos, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exitCode = falhas.length ? 1 : 0; }
/* O jogo que o teste usa: a Marcha, ou outra pela variável CAMPANHA (id, ou pasta a partir da raiz do projeto) */
const JOGOS = require('../js/jogo.js'), qual = process.env.CAMPANHA || 'marcha-de-ferro', J = qual.includes('/') ? JOGOS.abrirPasta(qual) : JOGOS.abrir(qual);
/* AJUSTE='{"REGRAS":{"moralMeio":50}}' troca números só nesta execução: serve para medir uma ideia antes de escrevê-la nos dados */
if (process.env.AJUSTE) (function poe(a, b) { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) poe(a[k], b[k]); else a[k] = b[k]; })(J.D, JSON.parse(process.env.AJUSTE));
module.exports = Object.assign({ assert, caso, fim, copia: x => JSON.parse(JSON.stringify(x)), JOGOS, J }, J);
