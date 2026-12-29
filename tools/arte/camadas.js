/* Desenha com o navegador as camadas em vetor e em letra de mão usadas por cenas.py.
   Uso: node tools/arte/camadas.js <pasta de trabalho> <pasta das fontes, assets/fonts> */
'use strict';
const pw = require('playwright'), fs = require('fs'), path = require('path'), [, , saida, fontes] = process.argv, fonte = path.join(fontes, 'alegreya-italic-var.woff2'), C = path.join(__dirname, 'camadas');
(async () => {
  const n = await pw.chromium.launch(), p = await n.newPage({ viewport: { width: 1200, height: 1000 } });
  const cz = fs.readFileSync(path.join(fontes, 'cinzel-var.woff2')).toString('base64');
  for (const n of ['poco', 'poco-holt']) { await p.setContent(`<style>@font-face{font-family:Cz;src:url(data:font/woff2;base64,${cz}) format('woff2');font-weight:400 900}body{margin:0;background:transparent}svg{display:block}</style>${fs.readFileSync(path.join(C, n + '.svg'), 'utf8')}`); await p.evaluate(() => document.fonts.load('700 25px Cz')); await p.waitForTimeout(200); await (await p.$('svg')).screenshot({ path: path.join(saida, n + '.png'), omitBackground: true }); }
  await p.setViewportSize({ width: 1010, height: 960 });
  for (const [n, agua] of [['lista', ''], ['lista-chuva', ' chuva']]) { await p.setContent(fs.readFileSync(path.join(C, 'lista.html'), 'utf8').replace('FONTE', 'data:font/woff2;base64,' + fs.readFileSync(fonte).toString('base64')).replace("'Água:'", `'Água:${agua}'`)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: path.join(saida, n + '.png'), omitBackground: true }); }
  await n.close();
})();
