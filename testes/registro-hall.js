'use strict';
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const J = require('../js/jogo').abrir('guerra-dos-goblins');
const storage = new Map(), fila = () => JSON.parse(storage.get('guerras-cormyrianas:conta')).fila;
let conta = 'ana', erro = 'network', envios = 0, cheio = false;
function abrir() {
  const ponte = { versao: 1, sessao: () => ({ entrou: true, conta }), aoMudar() {},
    async pedir(acao, x) {
      const perfil = { conquistas: [], conta: {}, salvos: [] };
      if (acao === 'perfil') return { ok: true, corpo: perfil };
      assert.equal(acao, 'encerrar');
      assert.equal(fila()[0].id, x.partida);
      assert.ok(fila()[0].estado.fim);
      envios++;
      if (erro) return { ok: false, motivo: erro };
      return { ok: true, corpo: { ...perfil, novas: [], partida: { id: x.partida, resumo: x.resumo } } };
    }
  };
  const w = vm.createContext({ console, parent: { ATLAS_CONTA: ponte }, JOGOS: { atual: J.id, aoTrocar() {} },
    DADOS: J.D, CAMPANHA: J.C, BATALHA: J.B, CAMPANHAS: {}, UI: {}, TELAS: {},
    document: { readyState: 'loading', querySelector: () => null }, addEventListener() {}, setTimeout() {}, clearTimeout() {},
    localStorage: { setItem(k,v) { if (cheio) throw Error(); storage.set(k,v); }, getItem: k => storage.get(k), removeItem: k => storage.delete(k) },
    CONQUISTAS: { patente: () => ({ id: 'a' }), contaDe: () => ({}), lista: () => [] } });
  w.window = w;
  for (const n of ['principal','conta','conta-telas']) vm.runInContext(fs.readFileSync(__dirname + '/../js/' + n + '.js','utf8'), w);
  return w;
}
(async () => {
  const w = abrir(), c = require('./robo-frente')(J,{ general:'helena', semente:2 });
  c.avisouFim = true; c.partida = 'partida-original'; c.contaHall = conta;
  w.JOGO.estado = c;
  w.JOGO.concluir(c); w.JOGO.concluir(c);
  await new Promise(setImmediate);
  assert.equal(envios,1); assert.equal(fila()[0].erro,'network');
  w.JOGO.apagarAuto(); assert.ok(storage.get(J.id + ':auto'));
  conta = 'bia'; const b = abrir(); await b.CONTA.atualizar(); assert.equal(envios,1);
  conta = 'ana'; erro = 'impossible_result'; const a = abrir(); await a.CONTA.atualizar();
  assert.equal(fila()[0].erro,erro); await a.CONTA.atualizar(); assert.equal(envios,2);
  erro = null; await a.CONTA.pendencias()[0].tentar(); assert.equal(envios,3); assert.equal(fila().length,0);
  cheio = true; const r = await a.CONTA.registrarFim(J.C.resumoFinal(c),{ partida:c.partida, estado:c });
  assert.equal(r.salvo,false); assert.equal(envios,3);
  console.log('OK: restauração, envio único, persistência, troca de conta, rejeição, reenvio e falta de espaço');
})();
