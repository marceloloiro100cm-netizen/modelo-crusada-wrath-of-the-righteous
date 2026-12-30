/* A história inteira, sem interface: todo texto que o jogador pode ler, em todas as marcas, variantes e portas.
   Uso: node testes/historia.js [campanhas por general e dificuldade]   Confere que nenhuma tela fica vazia, que nenhuma chave {assim} escapa, que as catorze cartas garantidas saem sempre e que as cenas não se empilham. */
'use strict';
const { assert, caso, fim, copia, J, D, C } = require('./apoio.js'), { jogar } = require('./robo.js')(J), N = +process.argv[2] || 4, GENS = Object.keys(D.GENERAIS);
const GARANTIDAS = ['desertor', 'poco', 'cobrador', 'familias', 'escravos', 'fortalezas', 'isca', 'nomes', 'brinde', 'linha', 'carta', 'barra', 'cerca', 'proposta'], MARCAS = [...new Set(JSON.stringify(D.CARTAS).match(/"marca":"([\w-]+)"/g).map(x => x.slice(9, -1)))];
const lidos = new Set(), bom = (t, onde) => { assert.ok(typeof t === 'string' && t.trim().length > 1, `texto vazio: ${onde}`); assert.ok(!/[{}]|undefined|NaN|null|—|\[object/.test(t), `texto quebrado: ${onde}: ${t}`); lidos.add(t); return t; };
const tela = (t, onde) => { const algo = [].concat(t.texto || [], t.pessoas || []); algo.forEach(x => bom(x, onde)); if (t.fala) { bom(t.fala, onde + ' fala'); bom(t.quem, onde + ' quem fala'); } if (t.margem) bom(t.margem, onde + ' margem'); if (t.antes) bom(t.antes, onde + ' antes'); assert.ok(algo.length || t.fala || t.mapa, `tela sem nada: ${onde}`); };
const novo = (general, dif) => C.novo({ semente: 9, general, dif: dif || 'veterano', guia: false }), carta = (c, onde) => { const k = C.lerCarta(c); bom(k.titulo, onde); bom(k.texto, onde); if (k.lembra) bom(k.lembra, onde + ' lembra'); if (k.fala) { bom(k.fala.texto, onde); assert.ok(D.PESSOAS[k.fala.quem], onde); } k.opcoes.forEach(o => { bom(o.nome, onde); if (o.nota) bom(o.nota, onde); }); assert.ok(k.zero || k.opcoes.length >= 2, onde); return k; };
const REFS = ['MOLDURA', 'CERCO.agua', 'CERCO.semAgua', 'CARTAS.barra.cena'].concat(...Object.keys(D.ATOS).map(n => ['entrada', 'virada', 'antesChefe', 'saida'].filter(k => D.ATOS[n][k]).map(k => `ATOS.${n}.${k}`)));

const DO_FIO = new Set(Object.keys(D.CARTAS).filter(k => D.CARTAS[k].classe !== 'encontro').flatMap(k => JSON.stringify(D.CARTAS[k]).match(/"marca":"([\w-]+)"/g) || []).map(x => x.slice(9, -1)));
caso('36 marcas do roteiro e as dos eventos, cada uma nasce de uma escolha', () => { assert.equal(DO_FIO.size, 36); assert.ok(MARCAS.length > 80); });
caso('cenas: toda tela tem texto com qualquer marca, general, estação e campanha sem baixas', () => { for (const g of GENS) for (const m of [null, ...MARCAS]) for (const [salto, baixas] of [[0, 0], [9, 7], [40, 900]]) { const c = novo(g); c.salto = salto; c.est.baixas = baixas; if (m) c.marcas = [m]; for (const ref of REFS) for (const outro of GENS) { const l = C.telasDe(c, { ref, geral: outro }); assert.ok(l.length, ref); l.forEach((t, i) => tela(t, `${ref}[${i}] ${g} ${m}`)); } } });
caso('cartas: texto, lembrança, fala, opções e eco com qualquer marca e general', () => { for (const id in D.CARTAS) for (const g of GENS) for (const m of [null, ...MARCAS]) { const c = novo(g); c.ouro = 5000; c.material = 300; c.graca = 40; if (m) c.marcas = [m]; c.exercitos[0].esq = ['mil', 'lan', 'arq', 'cav', 'gua'].map(t => [t, 40]); c.fila = [{ k: 'carta', id }]; const k = carta(c, `${id} ${g} ${m}`); if (!m) k.opcoes.forEach((o, i) => { for (const rng of [1, 77777, 999999999]) { const d = copia(c); d.rng = rng; const q = C.decidirCarta(d, i); bom(q.eco, `${id} opção ${i}`); assert.ok(C.valido(d), id); } }); } const c = novo('odila'); c.fila = [{ k: 'carta', id: 'nomes', zero: true }]; carta(c, 'nomes sem baixas'); C.passarCena(c); assert.equal(c.fila.length, 0); });
caso('cerco: as seis valas têm texto, com e sem a água de Mahin', () => { for (const m of [null, 'escrito', 'sapadores', 'emenda']) for (let n = 1; n <= 6; n++) { const c = novo('caio'); if (m) c.marcas = [m]; C.textosDaVala(c, n).forEach(t => bom(t, 'vala ' + n)); const f = C.falaDaVala(c, n); if (f) bom(f.texto, 'vala ' + n); } });
caso("memorial inclui Holt uma única vez e preserva a data histórica", () => {
  for (const baixas of [0, 1, 120]) {
    const c = novo("odila"); c.est.baixas = baixas; c.fim = { venceu: true, geral: "odila" }; c.salto = 100;
    const p = C.montagem(c);
    assert.equal(C.balanco(c).nomes, baixas + 1);
    assert.ok(p[1].texto.includes(`${baixas + 1} nome`));
    assert.equal(p.at(-1).data, "1522");
    assert.ok(!p[0].data.includes("1460"));
    assert.ok(!D.CARTAS.proposta.opcoes[0].ef.tropas);
  }
});
caso('fim: doze paradas, livro inteiro e títulos com qualquer marca, general, atraso e lugar que faltou', () => {
  for (const g of GENS) for (const geral of GENS) for (const m of [null, ...MARCAS]) for (const [falta, baixas, salto] of [[[], 0, 60], [[6, 7, 11], 1, 60], [[], 640, 90]]) { const c = novo(g); c.salto = salto; c.est.baixas = baixas; if (m) c.marcas = [m]; c.cartasUsadas = GARANTIDAS.slice(); c.nos.forEach((n, i) => { if (!falta.includes(i)) Object.assign(n, { dono: 0, jaTomado: true, tropa: [] }); }); c.fim = { venceu: true, geral }; const p = C.montagem(c); assert.equal(p.length, 12); p.forEach((t, i) => { if (t.pessoas && !t.pessoas.length) return; tela(t, `parada ${i + 1} ${m}`); bom(t.data, 'data ' + i); }); const L = C.livro(c); assert.equal(L.lugares.length, 14); L.lugares.forEach(l => { bom(l.nome, 'lugar'); bom(l.texto, 'lugar'); if (l.casa) { bom(l.lorde, l.casa); bom(l.fala, l.casa); } }); L.pessoas.forEach(t => bom(t, 'livro')); bom(C.balanco(c).titulo, 'título'); }
  for (const [m, a] of [[null, 'art/cena-copo'], ['choveu', 'art/cena-copo-chuva'], ['escrito', 'art/cena-copo-raspada']]) { const c = novo('odila'); if (m) c.marcas = [m]; c.fim = { venceu: true, geral: 'odila' }; assert.ok(C.montagem(c).some(t => t.pintura === a), a); }
  const c = novo('caio'); c.fim = { venceu: true, geral: 'caio' }; assert.match(C.montagem(c)[4].texto, /poço/i, 'com Rashid no comando, a parada do Pátio guarda o poço');
});
caso('páginas de 1522, conselhos, decretos, generais, falas e frases da interface', () => { D.NOS.forEach(n => { bom(n.texto, n.nome); if (n.depois) for (const g of GENS) bom(C.variante(novo(g), { texto: n.depois, geral: n.geral }), n.nome); if (n.casa1522) for (const g of GENS) bom(C.falaDaCasa(novo(g), n.casa1522), n.casa1522); }); for (const q in D.FALAS) for (const k in D.FALAS[q]) D.FALAS[q][k].falas.forEach(t => bom(t, `${q}.${k}`)); for (const k in D.TEXTOS) if (typeof D.TEXTOS[k] === 'string') bom(D.txt(k, { graca: '3 de Favor', dias: '3 meses', no: 'X', general: 'X', nivel: 2, v: 2, n: '3 Lanceiros', sede: 'X', parada: 8, chefe: 'X' }), 'TEXTOS.' + k); for (const g of GENS) for (const f in D.GENERAIS[g].falas) [].concat(D.GENERAIS[g].falas[f]).forEach(t => bom(t, g)); });

/* Campanhas inteiras com escolhas ao acaso, olhando cada tela na hora em que ela aparece */
const nasceram = new Set(), portas = new Set(), reg = { seguidas: 0, onde: '', semAgua: 0, agua: 0, contagens: {}, vit: 0, tot: 0 };
for (const dif of Object.keys(D.DIFICULDADES)) for (const general of GENS) caso(`${N} campanhas de ${D.GENERAIS[general].nome}, ${D.DIFICULDADES[dif].nome}`, () => {
  for (let i = 0; i < N; i++) {
    let seq = 0, antes = null, captura = 0, brinde = 0; const semente = 700 + i * 31 + GENS.indexOf(general) * 7, r = jogar({ semente, general, dif, perfil: i % 3 ? 'medio' : 'bom', limite: 200, decide: id => (semente * 13 + id.length * 7 + id.charCodeAt(0) * (i + 1)) % 3,
      ver: (c, p) => {
        const it = c.fila[0]; if (!it) { seq = 0; antes = null; return; } if (it === antes) return; antes = it; assert.ok(C.valido(JSON.parse(JSON.stringify(c))), 'estado inválido em ' + JSON.stringify(it));
        if (it.k === 'telas') { const l = C.telasDe(c, it); l.forEach(t => tela(t, it.ref)); seq += l.length; if (it.ref === 'ATOS.3.entrada') { captura = c.dia; assert.ok(brinde && c.dia > brinde, 'a captura vem no mês seguinte à festa'); assert.equal(it, c.fila[0]); } if (it.ref === 'ATOS.3.antesChefe') { const agua = D.CERCO[c.marcas.includes('escrito') ? 'semAgua' : 'agua'], cavou = !!(c.cerco && c.cerco.valas); assert.equal(l[0].texto === agua, !cavou, 'sem vala, a água abre a véspera'); if (!cavou) reg[c.marcas.includes('escrito') ? 'semAgua' : 'agua']++; } }
        else if (it.k === 'carta') { carta(c, it.id); if (it.zero) seq++; else seq = 0; if (it.id === 'brinde') brinde = c.dia; else assert.ok(!brinde || captura, `${it.id} saiu entre a festa e a captura`); } else if (it.k === 'salto') { portas.add(it.porta); seq++; bom(D.lacunas(D.CALENDARIO.salto.porta[it.porta] || D.CALENDARIO.salto.texto, { meses: C.meses(it.meses), mes: 'X', ano: 1 }), 'salto'); } else if (it.k === 'pagina' || it.k === 'vala') seq++; else seq = 0;
        if (it.k === 'pagina') assert.notEqual(it.no, D.FINAL, 'a página de Neidlig fica no livro'); if (seq > reg.seguidas) { reg.seguidas = seq; reg.onde = c.fila.map(f => f.ref || f.k).join(', ') + ` (mês ${c.dia})`; }
      }, depois: (c, rel, q) => { seq = 0; if (q.ex === 0) { assert.ok(rel.contagem, 'sem a linha da contagem'); bom(rel.contagem.texto, 'contagem'); reg.contagens[c.capturada ? 'depois' : rel.contagem.quem] = 1; } } }), c = r.c;
    c.marcas.forEach(m => nasceram.add(m)); reg.tot++; if (r.venceu) { reg.vit++; const f = GARANTIDAS.filter(k => !c.cartasUsadas.includes(k)); assert.deepEqual(f, [], `cartas que faltaram, semente ${semente}`); assert.ok(c.capturada); assert.deepEqual(c.portas.slice().sort(), [1, 2, 3, 4, 5, 6]); assert.ok(C.montagem(c).every(t => !t.pessoas || t.pessoas.length), 'parada sem ninguém'); C.montagem(c).forEach((t, k) => tela(t, 'parada ' + (k + 1))); }
  }
});
caso('todas as marcas nascem em alguma campanha', () => { // a que depende de sorte e não saiu na amostra: põe a carta na mesa e escolhe a opção dela, em várias sementes
  const faltam = () => [...DO_FIO].filter(m => !nasceram.has(m)); for (const m of faltam()) for (const id in D.CARTAS) (D.CARTAS[id].opcoes || []).forEach((o, i) => { if (!JSON.stringify(o).includes(`"marca":"${m}"`)) return;
    for (let s = 1; s < 40 && !nasceram.has(m); s++) { const c = novo(GENS[0]); c.rng = s * 7919; c.ouro = c.material = 2000; c.graca = 60; c.fila = [{ k: 'carta', id }]; if (!C.motivoOpcao(c, i)) { C.decidirCarta(c, i); c.marcas.forEach(x => nasceram.add(x)); } } });
  assert.deepEqual(faltam(), []); });
caso('nunca mais de cinco telas seguidas sem uma decisão', () => assert.ok(reg.seguidas <= 5, `${reg.seguidas} telas: ${reg.onde}`));
console.log(`  ${reg.vit} vitórias em ${reg.tot}; ${lidos.size} textos lidos; no máximo ${reg.seguidas} telas seguidas (${reg.onde}); água ${reg.agua}, sem água ${reg.semAgua}; saltos nas portas ${[...portas].sort().join(', ')}`);
fim('História');
