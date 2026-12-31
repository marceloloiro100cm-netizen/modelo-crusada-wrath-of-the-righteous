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

// O território muda entre a leitura e a ordem. Um clique antigo não pode resolver outra opção.
{
  const {c,carta}=cena('dragao');
  assert.match(carta.texto,/primeiros homens/);
  const a=c.lugares.arabel;
  a.guarn=[];c.exercitos=[];
  assert.match(X.lerCarta(c).opcoes[1].motivo,/arqueiros/);
  a.guarn=[['arq',3]];a.cerco={dias:2};
  assert.match(X.lerCarta(c).texto,/tambores/);
  a.cerco=null;a.dono=1;
  assert.equal(X.decidir(c,1),null);
  assert.equal(c.marcas['atirou-dragoa'],undefined);
  assert.ok(X.lerCarta(c).opcoes.every(o=>!o.rotulo.includes('arqueiros')));
  a.dono=0;c.marcas['retomou:arabel']=1;
  assert.match(X.lerCarta(c).texto,/reconquistadas/);
  const muro=a.muro,pop=a.pop;
  assert.ok(X.decidir(c,1));
  assert.equal(a.muro,muro-15);assert.ok(a.pop<pop&&c.pistas.includes('escama'));
  assert.ok(!c.marcas['perguntou-nome']);
}
{
  const {c}=cena('dragao',['rede-abrigo'],1);
  assert.ok(X.decidir(c,X.lerCarta(c).opcoes[0].i));
  assert.ok(!c.marcas['perguntou-nome']);
  assert.ok(c.agenda.some(a=>a.carta==='resposta-torre'&&a.dia===c.dia+3));
}
{
  const {c}=cena('milicia');c.lugares.eveningstar.dono=1;
  assert.ok(X.decidir(c,0));assert.equal(c.exercitos.find(x=>x.general==='myrmeen').em,'arabel');
  assert.doesNotMatch(cena('hask2',['hask-morto','enterrou-mortos']).resposta('trocar'),/Fui eu/);
  assert.equal(cena('mortos').carta,null);
  assert.ok(cena('mortos',['baixas-grodd']).carta);
  assert.equal(cena('sino',['sino-border']).carta,null);
  assert.equal(cena('lei-andaime').carta,null);
}
for(const [escolha,dias,marca] of [[0,3,'achou-blip'],[1,10,'deixou-blip']]){
  let c=X.novo({general:'ulisses',semente:3});
  c.fila=[{carta:'missao-ulisses-2'}];c.abertas={};
  for(const k in F.CARTAS)c.vistas[k]=1;
  for(const f of Object.values(c.frentes))f.fechada=true;
  assert.ok(X.decidir(c,escolha));
  for(let i=0;i<dias;i++){
    assert.ok(!c.marcas[marca]&&!c.marcas['tem:mat']);
    c.fila=[];assert.ok(X.avancarDia(c));
    if(i===0)c=X.restaurar(JSON.parse(JSON.stringify(c)));
  }
  assert.ok(c.marcas[marca]);assert.equal(!!c.marcas['tem:mat'],escolha===0);
}
{ const { D } = require('../js/jogo.js').abrir('guerra-dos-goblins'), ruins = Object.entries(D.FRENTE.CARTAS).filter(([, c]) => !c.titulo || c.titulo.length > 60 || /[\n;]|\bP[0-3]\b/.test(c.titulo) || (c.opcoes || []).some(o => `${c.titulo}: ${o.rotulo}`.length > 90)).map(z => z[0]); if (ruins.length) { console.log('ERRO  título ou opção fora do padrão: ' + ruins.join(', ')); process.exitCode = 1; } } // o site recusa frase com mais de 90 letras
console.log('Território, ordens desatualizadas, captura, baixas, sino e calendário de Blip conferidos.');
{
  const {c}=cena('dragao',['rede-armada'],1);
  for(const k in F.CARTAS)if(k!=='resposta-torre')c.vistas[k]=1;
  for(const f of Object.values(c.frentes))f.fechada=true;
  c.abertas={};c.agenda=[];c.colunas=[];
  assert.ok(X.decidir(c,10));
  for(let i=0;i<3;i++){
    c.fila=[];assert.ok(X.avancarDia(c));
    assert.ok(!c.marcas['perguntou-nome']);
    assert.equal(c.fila.some(f=>f.carta==='resposta-torre'),i===2);
  }
  assert.equal(X.lerCarta(c).id,'resposta-torre');
  assert.ok(X.decidir(c,0));assert.equal(c.marcas['perguntou-nome'],c.dia);
}
{
  const {c}=cena('oficina-nomes',['vorik-ligada']);
  c.fontes=[{id:'vorik',em:'estalagem'}];c.fila=[{carta:'oficina-nomes'}];
  assert.ok(X.lerCarta(c));
  c.lugares.estalagem.dono=1;assert.equal(X.lerCarta(c),null);
}
