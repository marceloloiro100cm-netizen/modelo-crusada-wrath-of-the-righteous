/* O Livro das Leis: cada lei faz no motor o que a página promete. Uso: node testes/leis.js */
'use strict';
const assert = require('assert/strict'), fs = require('fs'), path = require('path'), { D, X } = require('../js/jogo.js').abrir('guerra-dos-goblins'), F = D.FRENTE; let n = 0, certos = 0;
const caso = (nome, f) => { n++; try { f(); certos++; } catch (e) { console.log(`ERRO  ${nome}\n  ${String(e.stack).split('\n').slice(0, 6).join('\n  ')}`); process.exitCode = 1; } };
const novo = () => { const c = X.novo({ general: 'aldren', semente: 5 }); c.fila = []; c.abertas = {}; for (const k in F.CARTAS) c.vistas[k] = 1; Object.assign(c, { ato: 3, dia: 60, ouro: 2000, material: 900, comida: 3000, remedio: 90 }); c.marcas.emergencia = 1; for (const f in c.frentes) c.frentes[f].fechada = true; c.colunas = []; return c; };
const com = (...l) => { const c = novo(); l.forEach(k => { c.leis[k] = 50; }); return c; }, dia = c => { c.fila = []; c.batalhas = []; for (const k of X.IDS) c.lugares[k].deposito = 99; X.avancarDia(c); return c; }, L = F.LEIS;

caso('cinco linhas de cinco questões, duas respostas cada, nenhuma lei solta', () => { assert.equal(F.QUESTOES.length, 25); const l = F.QUESTOES.flatMap(q => q.leis); assert.deepEqual([...l].sort(), Object.keys(L).sort()); assert.equal(new Set(l).size, 50); for (const a in F.AREAS_LEI) assert.equal(F.QUESTOES.filter(q => q.area === a).length, 5, a); });
caso('toda lei pesa depois de assinada, tem pintura, ícone e texto sem número escrito à mão', () => { const ic = new Set(fs.readdirSync(path.join(__dirname, '../assets/icons')).map(f => f.replace('.svg', ''))); for (const k in L) { const l = L[k]; assert.ok(Object.keys(l.vale || {}).length, k + ' não faz nada'); assert.ok(fs.existsSync(path.join(__dirname, '../assets', l.arte + '.webp')), k); assert.ok(ic.has(l.icone), k + ' ' + l.icone); assert.ok(l.nome && l.texto && !/[+−%]\d|\d%/.test(l.texto), k); const f = X.fichasLei(novo(), k); for (const e of [...f.agora, ...f.sempre, ...(f.acao || [])]) { assert.ok(ic.has(e.icone), k + ' ' + e.icone); assert.ok(!/undefined|NaN|null/.test(e.t), e.t); } } });
caso('nada é de graça: toda lei tem um preço, na hora ou por dia', () => { const gratis = []; for (const k in L) { const f = X.fichasLei(novo(), k); if (![...f.agora, ...f.sempre].some(e => e.tom === 'perda')) gratis.push(k); } assert.ok(gratis.length <= 4, gratis.join(', ')); });
caso('renda e consumo: a previsão da página é o que o painel cobra', () => { for (const k in L) { const c = novo(), p = X.previsaoLei(c, k), a = X.economia(c); c.leis[k] = 50; const b = X.economia(c), s = e => ({ ouro: e.ouro + e.soldo, material: e.material, comida: e.comida + e.boca + e.civis, remedio: e.remedio }); for (const q of ['ouro', 'material', 'comida', 'remedio']) { const d = s(b)[q] - s(a)[q]; if (Math.abs(d) >= .6) assert.ok(Math.abs((p[q] || 0) - d) < .11, `${k} ${q}: ${p[q]} contra ${d}`); } } });
caso('o consumo cai de verdade no dia seguinte', () => { const a = dia(novo()).comida, b = dia(com('racoes')).comida, z = dia(com('racoes', 'cozinhas')).comida; assert.ok(b > a && z > b); });
caso('esperança, insatisfação e legitimidade andam todo dia', () => { for (const [k, q, s] of [['fartas', 'esperanca', 1], ['turno', 'insatisf', 1], ['descanso', 'insatisf', -1], ['conselho', 'legit', 1], ['marcial', 'legit', -1]]) { const a = novo(), b = com(k); dia(a); dia(b); assert.ok(Math.sign(b[q] - a[q]) === s, k); } });
caso('obras, milícia, recrutas, marcha, cura, soldo, provisões e moral', () => {
  const a = novo(); assert.ok(X.custoObra(com('turno'), 'quartel').dias < X.custoObra(a, 'quartel').dias); assert.ok(X.custoObra(com('oficios'), 'quartel').material < X.custoObra(a, 'quartel').material); assert.ok(X.milicia(com('guarda'), 'arabel') > X.milicia(a, 'arabel')); assert.equal(X.passo(com('marcha'), com('marcha').exercitos[0]), X.passo(a, a.exercitos[0]) + 1);
  assert.ok(X.economia(com('terras')).soldo > X.economia(a).soldo); assert.ok(X.economia(com('soldo-dobro')).soldo < X.economia(a).soldo);
  const luta = c => { c.batalhas = [{ tipo: 'carta', em: 'arabel', ex: [c.exercitos[0].id], esq: [['ras', 5]], semente: 1 }]; return X.cfgBatalha(c); }; assert.equal(luta(com('corda')).lados[0].moral, luta(novo()).lados[0].moral + 1); assert.equal(luta(com('maos-templo')).enfermaria, luta(novo()).enfermaria + 10);
  const leva = c => { c.dia = 69; dia(c); return Object.values(c.lugares.arabel.reserva).reduce((t, v) => t + v, 0); }; assert.ok(leva(com('compulsorio')) > leva(novo()));
  const p = com('comboios'), q = novo(); [p, q].forEach(c => { for (let i = 0; i < 6; i++) dia(c); }); assert.equal(p.exercitos[0].prov, q.exercitos[0].prov + 3);
  const z = com('toque'), y = novo(); X.aplicar(z, { perdeCivis: { arabel: 20 } }, {}, []); X.aplicar(y, { perdeCivis: { arabel: 20 } }, {}, []); assert.ok(z.perdidos < y.perdidos);
});
caso('lei marcial faz o povo aguentar mais; mercado livre rende ouro', () => { const c = novo(); c.insatisf = 65; assert.equal(X.cansaco(c), 3); c.leis.marcial = 50; assert.equal(X.cansaco(c), 2); assert.ok(X.economia(com('livre')).ouro > X.economia(novo()).ouro); assert.ok(X.economia(com('tabela')).ouro < X.economia(novo()).ouro); });
caso('reassinar cobra o preço e não repete o ganho', () => { const c = novo(); c.marcas['lei:fila'] = 1; c.marcas['lei:racoes'] = c.marcas['lei:igualitaria'] = c.marcas['lei:cozinhas'] = 1; const a = c.comida; assert.ok(X.decretar(c, 'indenizada')); assert.equal(c.comida, a + 160); c.dia += 6; assert.ok(X.revogar(c, 'indenizada')); c.dia += 6; assert.ok(X.decretar(c, 'indenizada')); assert.equal(c.comida, a + 160); });
caso('uma questão, uma lei: assinar a outra troca, e a carta também', () => { const c = com('marcial'); X.aplicar(c, { lei: 'conselho' }, {}, []); assert.ok(c.leis.conselho && !c.leis.marcial); });
caso('habilidades: só com a lei em vigor, cobram, descansam e voltam', () => { for (const k in L) if (L[k].acao) { const c = novo(); assert.match(X.motivoAcaoLei(c, k), /vigor/); c.leis[k] = 50; c.insatisf = 50; if (L[k].acao.ef.obrasDias) { c.lugares.arabel.obras = c.lugares.arabel.obras.map(() => null); assert.ok(X.construir(c, 'arabel', 'quartel'), 'obra'); } assert.equal(X.motivoAcaoLei(c, k), null, k); assert.ok(X.usarLei(c, k)); assert.match(X.motivoAcaoLei(c, k), /De novo em/); c.dia += L[k].acao.espera; if (!L[k].acao.ef.obrasDias) assert.equal(X.motivoAcaoLei(c, k), null, k); assert.deepEqual(X.invariantes(c), []); } });
caso('o rumo: três, seis e dez leis abrem degraus, e eles pesam', () => { for (const v in F.VIAS) { const l = F.QUESTOES.map(q => q.leis.find(k => L[k].via === v)).filter(Boolean); assert.ok(l.length >= 10, `${v}: ${l.length}`); const c = novo(); l.slice(0, 2).forEach(k => { c.leis[k] = 1; }); assert.equal(X.grausDe(c, v).length, 0); c.leis[l[2]] = 1; assert.equal(X.grausDe(c, v).length, 1); l.slice(0, 10).forEach(k => { c.leis[k] = 1; }); assert.equal(X.grausDe(c, v).length, 3); } const c = com(...F.QUESTOES.map(q => q.leis.find(k => L[k].via === 'voz')).filter(Boolean).slice(0, 10)); c.esperanca = 10; dia(c); assert.ok(c.esperanca >= 34, String(c.esperanca)); });
caso('a linha avança: cada questão abre a seguinte, e a Lei Maior pede a linha inteira e um rumo', () => {
  for (const a in F.AREAS_LEI) { const c = novo(); delete c.marcas.x; const Q = F.QUESTOES.filter(q => q.area === a), M = Q[4]; assert.ok(M.maior, a); Q.slice(1, 4).forEach(q => assert.match(X.motivoLei(c, q.leis[0]), /^Antes, decida/)); assert.match(X.motivoLei(c, M.leis[0]), /Falta decidir 4 questões/); Q.slice(0, 4).forEach(q => { c.leis[q.leis[0]] = 1; }); for (const l in c.leis) if (!Q.some(q => q.leis.includes(l))) delete c.leis[l];
    for (const l of M.leis) { const v = L[l].via, d = Object.assign({}, c, { leis: Object.assign({}, c.leis) }); for (const z in d.leis) if (L[z].via === v) { d.leis[X.trocaLei(z)] = 1; delete d.leis[z]; } const poucas = X.viasDe(d)[v]; if (poucas < 4) assert.match(X.motivoLei(d, l), /Pede 4 leis de/); for (const q of F.QUESTOES) if (!q.maior) { const s = q.leis.find(z => L[z].via === v); if (s) { q.leis.forEach(z => { delete d.leis[z]; }); d.leis[s] = 1; } } assert.equal(X.motivoLei(d, l), null, l); assert.ok(Object.keys(L[l].vale).length >= 3 && L[l].acao, l); } }
});
caso('a pena pronta: falsa logo depois de assinar, verdadeira no dia certo', () => { const c = novo(); assert.ok(X.leiPronta(c)); X.decretar(c, 'racoes'); assert.ok(!X.leiPronta(c)); c.dia = c.proxLei - 1; assert.ok(!X.leiPronta(c)); c.dia++; assert.ok(X.leiPronta(c)); assert.ok(fs.statSync(path.join(__dirname, '../assets/audio/voz-nova-lei.mp3')).size > 9000); });
caso('legitimidade acelera ou atrasa a próxima lei', () => { const c = novo(); c.legit = 70; assert.equal(X.esperaLei(c), 3); c.legit = 50; assert.equal(X.esperaLei(c), 4); c.legit = 20; assert.equal(X.esperaLei(c), 6); });
caso('partida antiga: as duas requisições juntas viram uma, e o resto continua', () => { const c = novo(); c.leis = { racoes: 20, indenizada: 25, compulsoria: 30, toque: 28, abrigos: 33 }; delete c.usoLei; const r = X.restaurar(JSON.parse(JSON.stringify(c))); assert.ok(r); assert.deepEqual(Object.keys(r.leis).sort(), ['abrigos', 'compulsoria', 'racoes', 'toque']); assert.ok(r.usoLei); });
caso('as leis conversam com a cidade: trinta cartas, cada uma da sua lei', () => { const l = Object.keys(F.CARTAS).filter(k => /^lei-/.test(k)); assert.equal(l.length, 30); for (const k of l) { assert.ok(L[F.CARTAS[k].quando.lei], k); assert.equal(F.CARTAS[k].opcoes.length, 3); } });
caso('final bloqueia alterações inclusive por carta',()=>{
  for(const rota of ['vitoria','perdida','retirada','tempo']){
    const c=com('igualitaria');c.fim={rota,dia:c.dia};
    const antes=JSON.stringify(c);
    assert.ok(!X.decretar(c,'racoes')&&!X.revogar(c,'igualitaria')&&!X.usarLei(c,'igualitaria'));
    X.aplicar(c,{ouro:300,lei:'conselho'},{carta:'praca'},[]);
    assert.equal(JSON.stringify(c),antes);
  }
});
caso('cerco com demanda normal e com três políticas, sem gasto duplo',()=>{
  for(const [leis,saldo] of [[[],8],[['racoes','prioridade','cozinhas','compulsoria','guarda','marcial','intendencia'],8.46]]){
    const c=com(...leis),a=c.lugares.arabel,x=c.exercitos[0],prov=x.prov;
    X.aplicar(c,{coluna:{em:'arabel',esq:[['ras',4]],fixo:true}},{},[]);
    a.cerco={coluna:c.colunas.at(-1).id,dias:0};a.deposito=9;a.muro=500;
    X.avancarDia(c);
    assert.ok(Math.abs(a.deposito-saldo)<1e-6,String(a.deposito));
    assert.equal(x.prov,prov);
    if(leis.length)assert.equal(X.autonomia(c,'arabel'),15.7);
  }
});
caso('crise, restauração, prazo e regularização',()=>{
  let c=com('racoes','prioridade','cozinhas','compulsoria','guarda','marcial','intendencia');
  assert.ok(X.revogar(c,'racoes'));assert.equal(c.crises.intendencia,65);
  assert.ok(!X.ativa(c,'intendencia'));assert.ok(!X.usarLei(c,'intendencia'));
  c=X.restaurar(JSON.parse(JSON.stringify(c)));assert.equal(c.crises.intendencia,65);
  c.dia=65;assert.ok(X.decretar(c,'racoes'));assert.ok(!X.ativa(c,'intendencia'));
  c.dia=c.proxLei;assert.ok(X.decretar(c,'intendencia'));assert.ok(X.ativa(c,'intendencia'));
});
caso('reação repetida e carta invalidada antes da escolha',()=>{
  const c=novo(),a=c.insatisf;
  assert.ok(X.decretar(c,'racoes'));c.dia+=10;assert.ok(X.revogar(c,'racoes'));
  c.dia+=10;assert.ok(X.decretar(c,'racoes'));assert.equal(c.insatisf,a+12);
  c.leis.igualitaria=1;c.fila=[{carta:'lei-fila'},{carta:'praca'}];
  assert.ok(X.lerCarta(c));c.lugares.arabel.dono=1;
  assert.equal(X.decidir(c,0),null);assert.equal(c.insatisf,a+12);
});
caso('predominância nos dois sentidos e limites de estoque',()=>{
  for(const via of ['voz','ferro']){
    const c=novo(),outra=via==='voz'?'ferro':'voz';
    for(const [v,n] of [[via,6],[outra,4]])for(const l of Object.keys(L).filter(l=>L[l].via===v).slice(0,n))c.leis[l]=1;
    assert.equal(X.grausDe(c,via).length,1);
    delete c.leis[Object.keys(c.leis).find(l=>L[l].via===outra)];
    assert.equal(X.grausDe(c,via).length,2);
  }
  const c=com('intendencia');c.lugares.arabel.fundosLei={comida:13};const comida=c.comida;
  assert.ok(X.usarLei(c,'intendencia'));assert.equal(c.comida,comida+13);
  c.dia+=50;assert.ok(!X.usarLei(c,'intendencia'));
});
caso('todas as habilidades recusam ocupação, evacuação e bloqueio sem cobrança',()=>{
  for(const id in L)if(L[id].acao)for(const estado of [{dono:1},{evacuados:100},{cerco:{dias:2}}]){
    const c=com(id);Object.assign(c.lugares.arabel,estado);const antes=JSON.stringify(c);
    assert.ok(!X.usarLei(c,id));assert.equal(JSON.stringify(c),antes);
  }
});
console.log(`${certos} de ${n} casos certos`);
