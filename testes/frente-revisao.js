'use strict';
const assert = require('node:assert/strict');
const {X,D} = require('../js/jogo').abrir('guerra-dos-goblins');
const novo = () => X.novo({ general: 'aldren', semente: 123 });
const c = novo(), a = c.lugares.arabel, pop = a.pop;
for (let i=0;i<2;i++) X.aplicar(c,{evacua:'arabel'},{},[]);
assert.equal(a.evacuados, Math.round(pop*.85));
assert.equal(a.evacuados+a.pop,pop);
X.aplicar(c,{perdeCivis:{arabel:100}},{},[]);
assert.equal(c.perdidos,pop-a.evacuados);
for(const [ato,mes,ano] of [[3,11,1370],[4,2,1371],[5,4,1371]]) {
  X.aplicar(c,{ato},{},[]);
  assert.equal(X.dataDe(c).mes,mes);
  assert.equal(X.dataDe(c).ano,ano);
}
for (const f of D.FRENTE.FINAIS.principais) {
  const s = novo(), id = f.id;
  s.fim = {rota: ['perdida','tempo','retirada'].includes(id)?id:'vitoria'};
  if (id==='cinzas') s.perdidos = Math.floor(X.IDS.reduce((n,k)=>n+s.lugares[k].pop,0)*.6);
  if (id==='fronteira') s.lugares.arabel.dono=1;
  if (['retirada','tempo','perdida'].includes(id)) Object.assign(s.marcas,{'op':1,'op-paz':1});
  if (f.quando?.marca) s.marcas[f.quando.marca]=1;
  assert.equal(X.epilogo(s).id,id);
}
for(const [id,k] of Object.entries(D.FRENTE.CARTAS)) {
  const s=novo();
  s.fila=[{carta:id}];
  for(const r of ['ouro','comida','material','arcano','remedio']) s[r]=0;
  for(const o of X.lerCarta(s).opcoes) {
    if(Object.keys(o.custo).some(r=>r!=='dias')) assert.ok(o.motivo,id);
    if(o.motivo) assert.equal(X.decidir(s,o.i),null,id);
  }
}
const s=novo();
s.fila=[{carta:'portoes'}];
for(const [estado,arte] of [[{},'arabel'],[{cerco:{}},'cerco'],[{cerco:null,dono:1},'queda'],[{dono:0},'retomada']]) {
  Object.assign(s.lugares.arabel,estado);
  if(arte==='retomada') s.marcas['retomou:arabel']=1;
  assert.equal(X.lerCarta(s).arte,'helmlands/'+arte);
}
console.log('Evacuação, calendário, 11 finais, custos das cartas e quatro estados de Arabel conferidos.');
