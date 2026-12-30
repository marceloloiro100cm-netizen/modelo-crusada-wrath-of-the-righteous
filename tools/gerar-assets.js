/* Gera o catálogo de arte: js/assets-data.js, comum a todas as campanhas, e o arte.js de cada pacote, só com o que é dele.
   Lê assets/ (arte comum) e <pacote>/arte/ (arte só daquela campanha, com as mesmas subpastas: map, art, portraits, units...).
   Rodar de novo sempre que entrar arte, tropa, lugar ou ícone novo: node tools/gerar-assets.js [pasta de outro pacote] */
'use strict';
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), abs = p => path.join(raiz, p), le = p => fs.readFileSync(abs(p), 'utf8'), existe = p => fs.existsSync(abs(p));
const JOGOS = require('../js/jogo.js'), CP = globalThis.CAMPANHAS, COMUM = CP.comumMontado();
const lerJson = p => (existe(p) ? JSON.parse(le(p)) : {}), pastas = p => (existe(p) ? fs.readdirSync(abs(p)).filter(d => fs.statSync(abs(p + '/' + d)).isDirectory()) : []);
/* Imagens de uma pasta de arte, sem units, fx e icons: 'map/cidade.webp', 'casas/misrim-lorde.webp'... (a interface escolhe a primeira candidata que existir) */
const imagens = base => pastas(base).filter(d => !['units', 'fx', 'icons'].includes(d)).flatMap(d => fs.readdirSync(abs(`${base}/${d}`)).filter(f => /\.(webp|svg|png)$/.test(f) && !/^hex-/.test(f)).sort().map(f => d + '/' + f));
const icones = base => (existe(base + '/icons') ? fs.readdirSync(abs(base + '/icons')).filter(f => f.endsWith('.svg') && f !== 'sprite.svg').map(f => f.slice(0, -4)) : []);
const simbolo = (base, n) => { const s = le(`${base}/icons/${n}.svg`); return `<symbol id="i-${n}" viewBox="${/viewBox="([^"]+)"/.exec(s)[1]}">${s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</symbol>`; };
const cita = (texto, n) => new RegExp(`['"\`]${n}['"\`]`).test(texto), semExt = a => a.replace(/\.\w+$/, '');
const folhas = lerJson('assets/units/units.json'), fx = lerJson('assets/fx/fx.json'), arquivos = imagens('assets'), nomes = icones('assets'), faltam = [];
const ficha = (s, base) => ({ src: base + '/' + s.sheet, w: s.frameW, h: s.frameH, cols: s.cols, corpo: s.body, esq: s.facing === 'left', anims: s.anims });
function resolver(t, u, temFolha, temImagem) {
  const a = u.arte || {}, sprite = (a.sprite || []).find(temFolha), retrato = (a.retrato || []).find(r => temImagem('portraits/' + r)) || null; if (!sprite) throw new Error(`A tropa "${t}" (${u.nome || 'sem nome'}) não tem figura: nenhum destes existe em units.json: ${(a.sprite || []).join(', ') || '(lista vazia)'}`);
  if (sprite !== a.sprite[0]) faltam.push(`${t}: ${a.sprite[0]} (usa ${sprite})`); if (retrato !== (a.retrato || [])[0]) faltam.push(`${t}: retrato ${(a.retrato || [])[0]} (usa ${retrato || 'o sprite'})`); return { sprite, retrato };
}

/* ---------- Comum ---------- */
const lista = new Set(arquivos.map(semExt)), unidades = {}, sprites = {}; for (const t in COMUM.UNIDADES) { unidades[t] = resolver(t, COMUM.UNIDADES[t], s => !!folhas[s], n => lista.has(n)); sprites[unidades[t].sprite] = ficha(folhas[unidades[t].sprite], 'assets'); }
const efeitos = {}; for (const k in fx) efeitos[k] = { src: 'assets/' + fx[k].src, w: fx[k].frameW, h: fx[k].frameH, n: fx[k].count, ms: fx[k].ms };
const codigo = fs.readdirSync(abs('js')).filter(f => f !== 'assets-data.js').map(f => le('js/' + f)).join('\n'), citados = nomes.filter(n => cita(codigo, n));
const saida = `/* GERADO por tools/gerar-assets.js. Não editar à mão. */\nwindow.ASSETS = ${JSON.stringify({ unidades, sprites, efeitos, arquivos, icones: citados }, null, 1)};\nwindow.ASSETS.simbolos = ${JSON.stringify(citados.map(n => simbolo('assets', n)).join(''))};\n`;
fs.writeFileSync(abs('js/assets-data.js'), saida); console.log(`comum: ${Object.keys(sprites).length} folhas, ${Object.keys(efeitos).length} efeitos, ${citados.length} ícones, ${arquivos.length} imagens, ${(saida.length / 1024).toFixed(0)} KB`);

/* ---------- Cada pacote ---------- */
const extras = pastas('testes/campanhas').map(d => 'testes/campanhas/' + d).concat(process.argv.slice(2).map(p => path.relative(raiz, path.resolve(p))));
for (const pasta of CP.indice.concat(extras)) {
  if (!existe(pasta + '/arte.js')) fs.writeFileSync(abs(pasta + '/arte.js'), ''); const M = JOGOS.lerPasta(pasta, true); JOGOS.lerPasta(pasta); const D = CP.montar(M.id, true), base = pasta + '/arte';
  const minhasF = lerJson(base + '/units/units.json'), minhasI = imagens(base), todas = new Set([...lista, ...minhasI.map(semExt)]), A = { unidades: {}, sprites: {}, arquivos: minhasI, pasta: base, icones: [] };
  for (const t in D.UNIDADES) { const u = D.UNIDADES[t]; if (COMUM.UNIDADES[t] && JSON.stringify(COMUM.UNIDADES[t].arte) === JSON.stringify(u.arte)) continue; const r = resolver(t, u, s => !!(minhasF[s] || folhas[s]), n => todas.has(n)); A.unidades[t] = r; if (!sprites[r.sprite] || minhasF[r.sprite]) A.sprites[r.sprite] = minhasF[r.sprite] ? ficha(minhasF[r.sprite], base) : ficha(folhas[r.sprite], 'assets'); }
  const texto = M.arquivos.filter(a => a !== 'arte.js').map(a => le(pasta + '/' + a)).join('\n'), meus = icones(base).filter(n => cita(texto, n)), doComum = nomes.filter(n => !citados.includes(n) && !meus.includes(n) && cita(texto, n)); A.icones = meus.concat(doComum); A.simbolos = meus.map(n => simbolo(base, n)).concat(doComum.map(n => simbolo('assets', n))).join('');
  const linha = v => JSON.stringify(v), corpo = Object.entries(A).map(([k, v]) => `  ${k}: ${linha(v)}`).join(',\n'); fs.writeFileSync(abs(pasta + '/arte.js'), `/* GERADO por tools/gerar-assets.js: a arte que só esta campanha usa. Não editar à mão. */\nCAMPANHAS.parte('${M.id}', { ARTE: {\n${corpo}\n} });\n`);
  console.log(`${M.id}: ${Object.keys(A.unidades).length} tropas próprias, ${Object.keys(A.sprites).length} folhas, ${A.icones.length} ícones, ${A.arquivos.length} imagens`);
}
if (faltam.length) console.log('Ainda com arte provisória:\n  ' + faltam.join('\n  '));
