/* Exporta a marca (assets/marca/*.svg) para PNG, ICO e a imagem de compartilhar.
   Uso: node tools/arte/logo-exporta.js      Precisa do Playwright com Chromium. */
'use strict';
const pw = require('playwright'), fs = require('fs'), path = require('path'), M = path.join(__dirname, '..', '..', 'assets', 'marca'), F = path.join(__dirname, '..', '..', 'assets', 'fonts');
const le = f => fs.readFileSync(path.join(M, f), 'utf8'), uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
// [svg, png, largura, fundo, margem]
const SAIDAS = [
  ...[16, 32, 48].map(n => ['03_Favicon_AppIcon.svg', `favicon-${n}.png`, n]),
  ...[180, 192, 512].map(n => ['03_Favicon_AppIcon.svg', `icone-${n}.png`, n]),
  ['03_Favicon_AppIcon.svg', 'icone-512-mascara.png', 512, 1, .16],
  ['01_Simbolo_Lirio_Transparente_Dourado.svg', 'emblema-1024.png', 1024]
];
(async () => {
  const n = await pw.chromium.launch(), p = await n.newPage();
  for (const [de, para, L, fundo, mg = 0] of SAIDAS) {
    const s = le(de), v = /viewBox="([^"]+)"/.exec(s)[1].split(' ').map(Number), A = Math.round(L * v[3] / v[2]), i = Math.round(L * (1 - 2 * mg)); await p.setViewportSize({ width: L, height: A });
    await p.setContent(`<style>body{margin:0;height:${A}px;display:grid;place-items:center;${fundo ? 'background:radial-gradient(circle at 50% 38%,#4a2a73 0,#2a1445 55%,#180a2a 100%)' : ''}}svg{display:block;height:auto;width:${i}px}</style>${s}`); await p.screenshot({ path: path.join(M, para), omitBackground: !fundo });
  }
  // favicon.ico com três tamanhos em PNG
  const pg = [16, 32, 48].map(t => fs.readFileSync(path.join(M, `favicon-${t}.png`))), cab = Buffer.alloc(6 + 16 * 3); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(3, 4); let pos = cab.length;
  pg.forEach((b, i) => { const o = 6 + 16 * i, t = [16, 32, 48][i]; cab[o] = t; cab[o + 1] = t; cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6); cab.writeUInt32LE(b.length, o + 8); cab.writeUInt32LE(pos, o + 12); pos += b.length; }); fs.writeFileSync(path.join(M, 'favicon.ico'), Buffer.concat([cab, ...pg]));
  // imagem de compartilhar, 1200 x 630
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.setContent(`<style>@font-face{font-family:Cinzel;src:url(${uri(path.join(F,'cinzel-var.woff2'),'font/woff2')});font-weight:400 900}
    body{margin:0;background:#1E0F29}svg{display:block;width:1200px;height:630px}</style>${le('10_Banner_Capa_Social_16x9.svg')}`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await p.screenshot({ path: path.join(M, 'social-1200x630.jpg'), type: 'jpeg', quality: 86 }); await n.close();
  for (const f of fs.readdirSync(M).filter(f => /\.(png|jpg|ico)$/.test(f))) console.log(f, Math.round(fs.statSync(path.join(M, f)).size / 1024), 'KB');
})();
