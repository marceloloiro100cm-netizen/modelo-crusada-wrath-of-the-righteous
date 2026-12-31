'use strict';
const assert = require('node:assert/strict');
const {D, X} = require('../js/jogo').abrir('guerra-dos-goblins');
const F = D.FRENTE;
function cena(id, marcas=[], dono=0) {
  const c = X.novo({general:'helena',semente:7});
  c.ato = ['tratado','cacada-volta'].includes(id) ? 5 : ['hask2','chave'].includes(id) ? 4 : 3;
  c.lugares.arabel.dono=dono;
  c.fila=[{carta:id}];
  marcas.forEach(m=>{c.marcas[m]=1;});
  const carta=X.lerCarta(c);
  return {c,carta, resposta(op) {
    const i=F.CARTAS[id].opcoes.findIndex(o=>o.id===op);
    assert.ok(X.decidir(c,i),id+' '+op);
    return X.lerCarta(c)?.texto;
  }};
}
assert.equal(X.VIZ.arabel.length,7);
assert.match(F.LUGARES.arabel.texto,/sete estradas/i);
assert.doesNotMatch(cena('tratado',['hask-morto']).resposta('terra'),/Hask/);
assert.match(cena('tratado',['hask-vivo']).carta.texto,/Hask/);
assert.match(cena('hask2',['hask-morto']).carta.texto,/irmão/);
assert.match(cena('chave',['adegas']).resposta('abrir'),/dezessete/);
assert.doesNotMatch(cena('chave').resposta('abrir'),/voluntários|Brisa/);
assert.doesNotMatch(cena('cacada-volta',['levou-pedra']).carta.texto,/perto da pedra/);
assert.match(cena('dragao',[],1).carta.texto,/ocupada/);
assert.doesNotMatch(cena('dragao').carta.texto,/ocupada/);
for (const op of ['pagar','estrada','esperar']) {
  const {c,resposta}=cena('credor2',['divida-ambruar']);
  c.ouro=260;
  resposta(op);
  assert.equal(c.ouro,op==='pagar'?0:260);
  const legado=X.epilogo(c).legados.find(l=>l.id==='credores');
  if(op==='pagar') assert.equal(legado,undefined);
  else assert.match(legado.texto,op==='estrada'?/quitada/:/juros/);
}
function revisar(x){
  if(typeof x==='string'){
    assert.equal(x.split('“').length,x.split('”').length,x);
    assert.doesNotMatch(x,/ +[,.!?]| {2,}|\[object Object\]/);
  } else if(x && typeof x==='object') Object.values(x).forEach(revisar);
}
[F.CARTAS,F.FINAIS,F.PISTAS,F.LUGARES].forEach(revisar);
console.log('Textos e variantes de Hask, Arabel, Nalavara e Ambruar conferidos.');
