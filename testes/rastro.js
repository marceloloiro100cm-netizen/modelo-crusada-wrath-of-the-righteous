/* Rastro de uma campanha: uma impressão digital de tudo o que aconteceu, lance por lance.
   A cada decisão do robô entram o estado inteiro, os eventos de cada golpe e o resultado de cada batalha.
   Duas versões do jogo com o mesmo rastro jogaram a mesma campanha. Usado por testes/igual.js. */
'use strict';
const { createHash } = require('crypto');
/* Campos que só existem na versão modular: identificam a campanha e não mudam o que acontece nela. Os vazios também ficam de fora. */
const NOVOS = ['campanha', 'pacote', 'ficha', 'cartasDia', 'avisouFim'], VAZIOS = ['unicas', 'mostradas', 'rumores'], CONTAS = ['decretos', 'batalhasAMao'];
const limpo = c => { const o = Object.assign({}, c); NOVOS.forEach(k => delete o[k]); VAZIOS.forEach(k => { if (o[k] && !Object.keys(o[k]).length) delete o[k]; }); o.fila = o.fila.map(({ em, ...it }) => it); o.est = Object.assign({}, o.est); CONTAS.forEach(k => delete o.est[k]); return escreve(o); };
/* Texto não muda a partida: trocar uma frase do roteiro não pode acusar diferença de regra */
const semTexto = (k, v) => (k === 'escolhas' && Array.isArray(v) ? v.map(({ id, ...e }) => e) : typeof v === 'string' && ['texto', 'eco', 'nome', 'de', 'titulo', 'carta'].includes(k) ? undefined : v), escreve = x => JSON.stringify(x, semTexto);
/* J = { B, C, D, jogar }; o = o mesmo que jogar() recebe */
function rastrear(J, o) {
  const { B } = J, h = createHash('sha1'), marcos = []; let n = 0; const poe = x => { h.update(x); if (++n % 200 === 0) marcos.push(h.copy().digest('hex').slice(0, 8)); };
  const orig = {}; for (const k of ['iniciar', 'agir', 'autoTurno']) { orig[k] = B[k]; B[k] = (...a) => { const r = orig[k](...a); poe(k + escreve(r)); return r; }; }
  try {
    const r = J.jogar(Object.assign({ ver: (c, p) => poe(p + limpo(c)), depois: (c, rel) => poe(escreve(rel)) }, o)); poe(limpo(r.c) + JSON.stringify(r.reg));
    return { rastro: h.digest('hex').slice(0, 16), passos: n, marcos, dia: r.c.dia, fim: r.c.fim ? r.c.fim.motivo || (r.c.fim.venceu ? 'vitoria' : '?') : 'limite', batalhas: r.reg.batalhas.length };
  } finally { Object.assign(B, orig); }
}
module.exports = { rastrear };
