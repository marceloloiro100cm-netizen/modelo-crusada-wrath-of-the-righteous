'use strict';
const assert = require('node:assert/strict');
const {X,D}=require('../js/jogo').abrir('guerra-dos-goblins');
const F=D.FRENTE;
const nova=()=>X.novo({general:'aldren',semente:32});
assert.equal(F.SEQUOIAS.length,24);
for(const id of F.SEQUOIAS)for(const i of [0,1]){
  const c=nova(), q=F.CARTAS[id].quando;
  c.ato=[].concat(q.ato)[0];c.diaAto=q.diaAto;c.dia=140;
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

// As cartas já abertas em versões anteriores também precisam reconhecer o que se sabe.
{
  const c=nova(); c.ato=3;c.diaAto=19;c.marcas['viu-ritual']=1;c.fila=[{carta:'dragao'}];
  assert.match(X.lerCarta(c).opcoes[0].rotulo,/Lorelei/);
  c.lugares.arabel.dono=1;
  assert.match(X.lerCarta(c).opcoes[0].rotulo,/Lorelei/);
}
for(const marca of ['espelho-irta','hask-vivo',null]){
  const c=nova();c.ato=4;c.diaAto=17;c.fila=[{carta:'bosque19'}];
  if(marca)c.marcas[marca]=1;
  const texto=X.lerCarta(c).texto;
  assert.match(texto,marca==='espelho-irta'?/Irta/:marca?/Hask/:/família de Grodd/);
  assert(X.decidir(c,0));
  const salvo=X.restaurar(JSON.parse(JSON.stringify(c)));
  assert.equal(salvo.memoriaSequoias.bosque19,texto);
}
{
  const c=nova();c.ato=5;c.diaAto=2;c.dia=115;c.exercitos[0].em='sequoias';
  c.fila=[{carta:'cacada',em:'sequoias',ex:c.exercitos[0].id}];
  c.marcas['circulo-elfo']=1;c.marcas['limite-plano']=2;
  const preparar=()=>X.lerCarta(c).opcoes.find(o=>o.rotulo.includes('Aguardar os magos'));
  c.marcas['recusou-selo']=3;assert(!preparar());
  delete c.marcas['recusou-selo'];
  assert(X.decidir(c,preparar().i));assert(c.marcas['selo-pronto']);
  assert(c.agenda.some(a=>a.carta==='cacada2'&&a.dia===117));
}
assert(D.CARTAS.cacada.opcoes.some(o=>o.id==='conter'));
assert.equal(F.CAPITULOS.length,8);
assert.equal(new Set(F.CAPITULOS.flatMap(c=>c.slice(1))).size,24);
console.log('Partidas antigas, relatos de Grodd, Diário, Hall e preparação na clareira conferidos.');

const {C}=require('../js/jogo').abrir('guerra-dos-goblins');
for(const g of Object.keys(F.REACOES_RITUAL)){
  const c=nova();c.ato=3;c.diaAto=17;c.dia=85;c.fila=[{carta:'bosque12'}];
  c.generais[g]=c.generais.aldren;c.exercitos[0].general=g;
  assert(X.lerCarta(c).texto.includes(F.REACOES_RITUAL[g]));
  c.generais[g].ferido=1;
  assert(!X.lerCarta(c).texto.includes(F.REACOES_RITUAL[g]));
}
for(const reparada of [false,true]){
  const c=nova();c.ato=5;c.dia=130;c.diaAto=15;
  Object.assign(c.marcas,{'levou-pedra':23,'viu-ritual':85,'dragoa-venceu':126});
  if(reparada)c.marcas['deixou-flores']=127;
  c.fila=[{carta:'cacada-volta'}];
  assert.equal(X.lerCarta(c).texto.includes('cova aberta'),!reparada);
  c.fim={rota:'vitoria',dia:130};
  const e=X.epilogo(c);
  assert.equal(e.texto.includes('em volta da pedra'),reparada);
  assert.equal(e.texto.includes('cova vazia'),!reparada);
  assert(e.despedida.texto);
  for(const k of ['op-nome','op-prisao','op-dragoa']){
    c.marcas[k]=129;assert.equal(X.epilogo(c).despedida,null);delete c.marcas[k];
  }
}
{
  const c=nova();c.ato=5;c.dia=130;c.diaAto=15;
  Object.assign(c.marcas,{'arquivo:resumo':99,'arquivo:guardar':125,'cacada:ouvir':120,'cacada2:reparar':122,'cacada2:nome':129});
  const salvas=C.resumoFinal(X.restaurar(JSON.parse(JSON.stringify(c)))).decisoes;
  for(const k of ['arquivo.resumo','arquivo2.guardar','cacada.ouvir','cacada2.reparar','cacada3.nome'])assert(salvas.includes(k),k);
  c.visitasCacada=['reparar','aguardar','aguardar','aguardar','nome'];
  assert.deepEqual(C.resumoFinal(c).decisoes.filter(k=>k.startsWith('cacada')),['cacada.ouvir','cacada2.reparar','cacada3.aguardar','cacada4.aguardar','cacadaSeguinte.nome']);
}
console.log('Reações, memorial, despedida, retornos e segunda pesquisa conferidos.');
