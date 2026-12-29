/* Gera js/assets-data.js a partir de assets/: folhas de sprites, efeitos, ícones usados e a lista de imagens existentes.
   Rodar de novo sempre que entrar arte nova: node tools/gerar-assets.js */
'use strict';
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), le = p => fs.readFileSync(path.join(raiz, p), 'utf8');
const D = require('../js/dados.js');
const folhas = JSON.parse(le('assets/units/units.json')), fx = JSON.parse(le('assets/fx/fx.json'));
// imagens que existem, sem extensão: 'map/cidade', 'casas/misrim-lorde'... (a interface escolhe a primeira candidata que existir)
const arquivos = []; for (const p of fs.readdirSync(path.join(raiz, 'assets'))) { const d = path.join(raiz, 'assets', p); if (fs.statSync(d).isDirectory() && !['units', 'fx', 'icons'].includes(p)) fs.readdirSync(d).filter(f => /\.(webp|svg|png)$/.test(f) && !/^hex-/.test(f)).sort().forEach(f => arquivos.push(p + '/' + f)); }
const tem = n => arquivos.some(a => a.replace(/\.\w+$/, '') === n), unidades = {}, faltam = [];
for (const t in D.UNIDADES) {
  const a = D.UNIDADES[t].arte, sprite = a.sprite.find(s => folhas[s]), retrato = a.retrato.find(r => tem('portraits/' + r)) || null; if (!sprite) throw new Error('nenhuma folha para ' + t);
  unidades[t] = { sprite, retrato }; if (sprite !== a.sprite[0]) faltam.push(`${t}: ${a.sprite[0]} (usa ${sprite})`); if (retrato !== a.retrato[0]) faltam.push(`${t}: retrato ${a.retrato[0]} (usa ${retrato || 'o sprite'})`);
}
const sprites = {}; for (const k of new Set(Object.values(unidades).map(u => u.sprite))) { const s = folhas[k]; sprites[k] = { src: 'assets/' + s.sheet, w: s.frameW, h: s.frameH, cols: s.cols, corpo: s.body, esq: s.facing === 'left', anims: s.anims }; }
const efeitos = {}; for (const k in fx) efeitos[k] = { src: 'assets/' + fx[k].src, w: fx[k].frameW, h: fx[k].frameH, n: fx[k].count, ms: fx[k].ms };
// ícones: todo nome de arquivo de assets/icons citado entre aspas em js/*.js
const nomes = fs.readdirSync(path.join(raiz, 'assets/icons')).filter(f => f.endsWith('.svg') && f !== 'sprite.svg').map(f => f.slice(0, -4));
const codigo = fs.readdirSync(path.join(raiz, 'js')).filter(f => f !== 'assets-data.js').map(f => le('js/' + f)).join('\n');
const citados = nomes.filter(n => new RegExp(`['"\`]${n}['"\`]`).test(codigo));
const simbolos = citados.map(n => { const s = le('assets/icons/' + n + '.svg'); return `<symbol id="i-${n}" viewBox="${/viewBox="([^"]+)"/.exec(s)[1]}">${s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</symbol>`; }).join('');
const saida = `/* GERADO por tools/gerar-assets.js. Não editar à mão. */\nwindow.ASSETS = ${JSON.stringify({ unidades, sprites, efeitos, arquivos, icones: citados }, null, 1)};\nwindow.ASSETS.simbolos = ${JSON.stringify(simbolos)};\n`;
fs.writeFileSync(path.join(raiz, 'js/assets-data.js'), saida);
console.log(`${Object.keys(sprites).length} folhas, ${Object.keys(efeitos).length} efeitos, ${citados.length} ícones, ${arquivos.length} imagens, ${(saida.length / 1024).toFixed(0)} KB`);
if (faltam.length) console.log('Ainda com arte provisória:\n  ' + faltam.join('\n  '));
