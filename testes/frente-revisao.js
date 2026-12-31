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
  // vencer uma operação e estourar o prazo não é derrota: "tempo" só vale para quem não venceu nenhuma
  if (['retirada','perdida'].includes(id)) Object.assign(s.marcas,{'op':1,'op-paz':1});
  if (f.quando?.marca) s.marcas[f.quando.marca]=1;
  assert.equal(X.epilogo(s).id,id);
}
for(const [id,k] of Object.entries(D.FRENTE.CARTAS)) {
  const s=novo();
  s.ato=5;
  s.marcas={op:1,'divida-ambruar':1,'quer-retirada':1,'mago-sumiu':1,'oficina-desceu':1,'zelador-caiu':1};
  if(['queda','resistencia'].includes(id))s.lugares.arabel.dono=1;
  if(id==='ssarkhun-conta')s.exercitos[0].esq.push(['drg',1]);
  if(id==='dissolucao')Object.assign(s.marcas,{'op-nome':1,profecia:1});
  if(id==='oficina-nomes'){s.fontes=[{id:'vorik',em:'estalagem'}];s.lugares.estalagem.dono=0;}
  if(id==='sino'){s.marcas['sino-border']=1;s.lugares.border.dono=0;s.lugares.border.obras=[{id:'sino'}];}
  if(id==='mortos')s.marcas['baixas-grodd']=1;
  if(id==='tambores')s.marcas['filhos-tambor']=1;
  if(id==='wyrvar')s.lugares.redspring.dono=0;
  if(id.startsWith('missao-elminster'))s.lugares.eveningstar.dono=0;
  if(id==='mago-volta')s.marcas['mago-expedicao']=1;
  if(id==='mago-sinal')s.marcas['mago-circulo']=1;
  if(id==='mago-relato')s.marcas['mago-salvo']=1;
  if(id==='sucessao')s.marcas['coroa-ferro']=1;
  if(id.startsWith('missao-'))X.aplicar(s,{general:id.split('-')[1]},{},[]);
  if(k.governo){
    const g=k.governo;
    s.dia=60;s.leis[g.lei]=1;s.lugares.arabel.dono=0;
    if(g.anterior)s.marcas[g.anterior]=20;
    s.lugares.arabel.fila.push({dias:3});
    s.marcas['lei-servico-1:voto-1']=1;
    s.leis.abrigos=1;s.casasMobilizadas=['marliir','emmarask'];
  }
  if(['marcha-norte','muralhas','muralhas2'].includes(id)){ s.ato=5; s.colunas.push({id:900,marcha:true,em:'arabel',via:null,rota:[],esq:[['ras',30]],alvo:'arabel',espera:0}); s.marcha={estado:'marcha',id:900,onde:'arabel',n0:30,desde:1,visto:{em:'arabel',dia:1,n:30}}; s.lugares.arabel.dono=0; s.lugares.arabel.cerco={coluna:900,dias:0}; }
  if(id==='vitoria-estradas'||id==='sem-marcha'){ s.ato=5; s.marcha={estado:id==='sem-marcha'?'impedida':'vencida',onde:'crag'}; }
  s.fila=[{carta:id}];
  for(const r of ['ouro','comida','material','arcano','remedio']) s[r]=0;
  assert.ok(X.lerCarta(s),id); for(const o of X.lerCarta(s).opcoes) {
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
const base = novo();
base.fila = [];
base.agenda = [];
base.abertas = {};
for (const id in D.FRENTE.CARTAS) base.vistas[id]=1;
for (const f of Object.values(base.frentes)) f.fechada=true;
base.colunas=[];
base.comida=1000;
base.material=1000;
X.avancarDia(base);
assert.equal(base.lugares.arabel.deposito,1);
X.aplicar(base,{coluna:{em:'arabel',esq:[['ras',20]],alvo:'arabel'}},{},[]);
base.colunas[0].em='arabel';
X.avancarDia(base);
assert.ok(base.lugares.arabel.cerco);
assert.equal(base.lugares.arabel.deposito,0);
const rico=JSON.parse(JSON.stringify(base)), pobre=JSON.parse(JSON.stringify(base));
rico.material=10000;
pobre.material=0;
X.avancarDia(rico);
X.avancarDia(pobre);
assert.equal(rico.lugares.arabel.muro,pobre.lugares.arabel.muro);
console.log('Depósito abastecido e consumido. O material do reino não atravessa o cerco.');
const fs=require('node:fs'), path=require('node:path');
const manifest=fs.readFileSync(path.join(__dirname,'../js/assets-data.js'),'utf8');
for(const key of [...Object.values(D.GENERAIS).map(g=>g.retrato), ...Object.values(D.FRENTE.CARTAS).map(k=>k.arte), ...D.FRENTE.FINAIS.principais.map(f=>f.arte)]) {
  assert.ok(manifest.includes('"'+key+'.webp"'),key);
}
const pago=novo();
pago.ouro=150;
pago.fila=[{carta:'wyvernwatch',ex:pago.exercitos[0].id,em:'wyvernwatch'}];
const pagar=D.FRENTE.CARTAS.wyvernwatch.opcoes.findIndex(o=>o.id==='pagar');
assert.ok(X.decidir(pago,pagar));
assert.equal(pago.ouro,0);
assert.ok(X.epilogo(pago).ecos.some(e=>e.id==='desbravadores'));
console.log('Manifesto de arte e quitação dos Desbravadores conferidos.');
