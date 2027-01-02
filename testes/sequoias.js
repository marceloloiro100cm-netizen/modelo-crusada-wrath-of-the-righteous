'use strict';
const assert = require('node:assert/strict');
const {X,D}=require('../js/jogo').abrir('guerra-dos-goblins');
const F=D.FRENTE;
const nova=()=>X.novo({general:'aldren',semente:32});
assert.equal(F.SEQUOIAS.length,24);
for(const id of F.SEQUOIAS)for(const i of [0,1]){
  const c=nova(), q=F.CARTAS[id].quando;
  c.ato=q.ato;c.diaAto=q.diaAto;c.dia=140;
  c.ouro=100;c.arcano=70;c.remedio=20;
  for(const m of [].concat(q.todas||q.marca||[]))c.marcas[m]=1;
  c.fila=[{carta:id}];
  assert.equal(X.lerCarta(c).id,id);
  assert.ok(X.decidir(c,i),id);
  assert.ok(c.marcas[id+':'+(i?'seguir':'buscar')]);
  assert.ok(X.restaurar(JSON.parse(JSON.stringify(c))),id);
  assert.deepEqual(X.invariantes(c),[]);
}
for(const carta of ['cacada','cacada2']){
  const c=nova();c.ato=5;c.dia=120;c.diaAto=14;
  c.exercitos[0].em='sequoias';
  c.fila=[{carta,em:'sequoias',ex:c.exercitos[0].id}];
  const selo=()=>X.lerCarta(c).opcoes.find(o=>o.rotulo.includes('segunda prisão'));
  assert.equal(selo(),undefined);
  c.marcas['selo-pronto']=119;c.arcano=34;
  assert.ok(selo().motivo);
  assert.ok(!X.decidir(c,selo().i));
  c.arcano=35;
  assert.ok(X.decidir(c,selo().i));
  assert.equal(c.arcano,0);
  assert.equal(X.cronica(c).nalavara,'aprisionada');
  c.fila=[{carta:'cacada'},{carta:'cacada2'},{carta:'bosque23'},{carta:'tratado'}];
  assert.equal(X.lerCarta(c).id,'tratado');
  c.fim={rota:'vitoria',dia:121};
  assert.equal(X.epilogo(c).id,'prisao');
  c.fim={rota:'retirada',dia:121};
  assert.equal(X.epilogo(c).id,'retirada');
}
console.log('Sequoias: 48 escolhas, restauração, duas caçadas, custo, tratado e finais conferidos.');
