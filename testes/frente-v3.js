'use strict';
const assert=require('node:assert/strict');
const {X,D}=require('../js/jogo').abrir('guerra-dos-goblins');
const novo=()=>{const c=X.novo({general:'aldren',semente:42}); c.fila=[];return c};
const efeito=(c,ef)=>X.aplicar(c,ef,{},[]);
const antigo=process.argv[2]?JSON.parse(require('node:fs').readFileSync(process.argv[2])):novo();
delete antigo.cronica;
assert.ok(X.restaurar(antigo).cronica.destinos);
for(const qtd of [1,3,6]){
  const c=novo(); c.ato=5;
  for(const general of Object.keys(D.GENERAIS).slice(1,qtd))efeito(c,{general});
  assert.equal(c.exercitos.length,qtd);
  assert.equal(X.restaurar(JSON.parse(JSON.stringify(c))).exercitos.length,qtd);
  c.generais.aldren.ferido=2;
  assert.equal(X.cronica(c).comandos.aldren,'ferido');
  c.generais.aldren.fora=true;
  assert.equal(X.cronica(c).comandos.aldren,'afastado');
}
for(const ordem of [['op-paz','op-dragoa'],['op-dragoa','op-paz']]){
  const c=novo();c.ato=5;
  for(const marca of ordem)efeito(c,{marca});
  c.fila=['cacada','cacada2','tratado','ssarkhun-conta','credor2'].map(carta=>({carta}));
  assert.equal(X.lerCarta(c),null);
  assert.equal(X.cronica(c).grodd,'tratado');
  assert.equal(X.cronica(c).nalavara,'morta');
}
for(const voto of ['civil','militar']){
  const c=novo();c.ato=4;c.marcas['achou:porta']=1;
  const x=c.exercitos[0];x.em='porta';
  assert.equal(X.ordemGrodd(c,7),false);const op={civil:0,militar:1}[voto];
  for(const i of (voto==='civil'?[1,3,6,7]:[2,5,6,7])){
    x.preso=0;assert.ok(X.ordemGrodd(c,i),'Grodd '+i);
    assert.ok(x.preso);
  }
  assert.equal(X.lerCarta(c).id,'sucessao');assert.ok(X.decidir(c,op));assert.ok(c.marcas['sucessao-'+voto]);
  c.fila=[];x.preso=0;assert.equal(X.conselhoGrodd(c,x.id),false);
}
const c=novo(),a=c.lugares.arabel,pop=a.pop;
efeito(c,{evacua:'arabel'});efeito(c,{dono:{arabel:1}});
assert.equal(X.regresso(c,'arabel'),false);
efeito(c,{dono:{arabel:0}});c.marcas['reparos-pendentes']=1;
assert.ok(X.regresso(c,'arabel'));assert.equal(a.pop,pop);assert.equal(X.regresso(c,'arabel'),false);
for(const juros of [true,false]){
  const s=novo();s.ato=3;s.marcas['divida-ambruar']=1;
  if(!juros)s.marcas['devolveu-contrato']=1;
  s.fila=[{carta:'credor2'}];
  const saldo=s.ouro;
  X.decidir(s,X.lerCarta(s).opcoes[0].i);
  assert.equal(saldo-s.ouro,juros?260:240);
}
console.log('V3 conferida. Salvamentos, comandos, operações, Grodd, regresso e juros.');
