/* node testes/ordem-sequoias.js [quantidade] [primeira] [passo] */
'use strict';
const J=require('../js/jogo').abrir('guerra-dos-goblins');
const robo=require('./robo-frente');
const assert=require('node:assert/strict');
const quantidade=Number(process.argv[2]||300),primeira=Number(process.argv[3]||0),passo=Number(process.argv[4]||1);
const fins={};
for(let i=primeira;i<quantidade;i+=passo){
  const vistas=new Set();
  const c=robo(J,{semente:9700+i,estilo:['atento','parado','sorte'][i%3],
    dif:['recruta','veterano','implacavel'][Math.floor(i/3)%3],
    general:['aldren','helena','ulisses'][Math.floor(i/9+i)%3],poupa:i%2===1,
    aoDecidir(c,k){
      if(!k.opcoes.length)return;
      const antes=id=>assert(vistas.has(id), (9700+i)+' · '+id+' deve vir antes de '+k.id);
      if(k.id==='bosque5')antes('bosque4');
      if(k.id==='bosque11')antes('bosque10');
      if(k.id==='bosque6')antes('bosque5');
      if(k.id==='bosque12')antes('dragao');
      if(k.id==='dragao')antes('bosque11');
      if(k.id==='bosque22')antes('conselho-final');
      if(k.id==='cacada'){
        antes('bosque22');
        if(c.marcas['limite-plano']&&c.marcas['circulo-elfo'])antes('bosque24');
      }
      if(k.id.startsWith('bosque'))assert(!vistas.has(k.id));
      vistas.add(k.id);
    }});
  assert(c.fim);
  if(c.ato>=4)assert(vistas.has('bosque12'));
  const fim=J.X.epilogo(c);
  assert(!/undefined|NaN/.test(fim.texto));
  fins[fim.id]=(fins[fim.id]||0)+1;
}
console.log(fins);
