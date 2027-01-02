// node testes/ritual.js — relógio e carregamento controlados, sem dependência do navegador.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const fonte=fs.readFileSync(path.join(__dirname,'../js/ui-frente.js'),'utf8');
const codigo=fonte.slice(fonte.indexOf('  const imagemBosque'),fonte.indexOf('  function memorias('));
const tick=()=>new Promise(r=>setImmediate(r));
async function testar(reduzido){
  const fotos=[],relogio=new Map(),ouvintes={};
  let dialogo;
  const h=(tag,props,...children)=>{
    const e={...props,children,addEventListener(k,f){this['on'+k]=f;},
      append(f){this.children.push(f);f.remove=()=>this.children.splice(this.children.indexOf(f),1);},
      replaceChildren(){this.children=[];},get firstChild(){return this.children[0];},get lastChild(){return this.children.at(-1);},
      showModal(){dialogo=this;this.open=true;},close(){this.open=false;this.onclose?.();},remove(){},focus(){},
      setAttribute(){},removeAttribute(){},animate(){assert(!reduzido);},naturalWidth:640};
    if(tag==='img')fotos.push(e);
    return e;
  };
  const doc={body:{append(){}},addEventListener(k,f){ouvintes[k]=f;},removeEventListener(k){delete ouvintes[k];}};
  const abrir=new Function('document','HTMLDialogElement','UI','h','setTimeout','clearTimeout',codigo+';return ritual;');
  abrir(doc,class{showModal(){}},{reduzido:()=>reduzido},h,(f,ms)=>{relogio.set(ms,f);return ms;},ms=>relogio.delete(ms))();
  const [palco,legenda,nav]=dialogo.children,[voltar,pausa,proximo,pular]=nav.children;
  assert.equal(fotos.length,7);
  assert(!relogio.has(6200));
  for(const foto of fotos)assert(fs.existsSync(path.join(__dirname,'..',foto.src)));
  let liberar;
  fotos[0].decode=()=>new Promise(resolve=>{liberar=resolve;});
  fotos[0].onload();assert(!relogio.has(6200));
  liberar();await tick();
  assert.equal(relogio.has(6200),!reduzido);
  if(!reduzido){
    relogio.get(6200)();assert(!relogio.has(6200));
    pausa.onclick();voltar.onclick();await tick();
  }
  for(let i=1;i<7;i++){
    proximo.onclick();
    if(i===2)fotos[i].onerror();
    else if(i===3)relogio.get(8000)();
    else fotos[i].onload();
    await tick();
    assert(legenda.textContent.startsWith((i+1)+' / 7'));
    if(i===2||i===3)assert(palco.hidden);
    else assert.equal(palco.lastChild,fotos[i]);
    assert(!relogio.has(6200));
  }
  fotos[3].onload();await tick();assert.equal(palco.lastChild,fotos[6]);
  pausa.onclick();await tick();assert.equal(palco.lastChild,fotos[0]);
  doc.hidden=true;ouvintes.visibilitychange();await tick();assert(!relogio.has(6200));
  pular.onclick();assert(!dialogo.open);assert(!relogio.size);
}
(async()=>{await testar(false);await testar(true);console.log('Ritual conferido com carregamento lento, falhas, pausa e movimento reduzido.');})();
