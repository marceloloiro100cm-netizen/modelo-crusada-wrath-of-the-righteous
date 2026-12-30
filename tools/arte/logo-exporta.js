/* Exporta a marca (assets/marca/*.svg) para PNG, ICO e a imagem de compartilhar.
   Uso: node tools/arte/logo-exporta.js      Depois de tools/arte/logo.py. Precisa do Playwright com Chromium. */
'use strict';
const pw = require('playwright'), fs = require('fs'), path = require('path'), M = path.join(__dirname, '..', '..', 'assets', 'marca'), F = path.join(__dirname, '..', '..', 'assets', 'fonts');
const le = f => fs.readFileSync(path.join(M, f), 'utf8'), uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
// [svg, png, largura, fundo, margem]
const SAIDAS = [
  ['emblema-mini.svg', 'favicon-16.png', 16], ['emblema-simples.svg', 'favicon-32.png', 32], ['emblema-simples.svg', 'favicon-48.png', 48],
  ['emblema.svg', 'icone-180.png', 180, 1, .06], ['emblema.svg', 'icone-192.png', 192, 1, .06], ['emblema.svg', 'icone-512.png', 512, 1, .06], ['emblema.svg', 'icone-512-mascara.png', 512, 1, .16],
  ['emblema.svg', 'emblema-1024.png', 1024], ['logo-horizontal-escuro.svg', 'logo-horizontal-escuro-1200.png', 1200], ['logo-horizontal-claro.svg', 'logo-horizontal-claro-1200.png', 1200], ['logo-empilhado-ouro.svg', 'logo-empilhado-ouro-1200.png', 1200], ['logo-empilhado-claro.svg', 'logo-empilhado-claro-1200.png', 1200]];
(async () => {
  const n = await pw.chromium.launch(), p = await n.newPage();
  for (const [de, para, L, fundo, mg = 0] of SAIDAS) {
    const s = le(de), v = /viewBox="([^"]+)"/.exec(s)[1].split(' ').map(Number), A = Math.round(L * v[3] / v[2]), i = Math.round(L * (1 - 2 * mg)); await p.setViewportSize({ width: L, height: A });
    await p.setContent(`<style>body{margin:0;height:${A}px;display:grid;place-items:center;${fundo ? 'background:radial-gradient(circle at 50% 38%,#4a2a73 0,#2a1445 55%,#180a2a 100%)' : ''}}svg{display:block;width:${i}px}</style>${s}`); await p.screenshot({ path: path.join(M, para), omitBackground: !fundo });
  }
  // favicon.ico com três tamanhos em PNG
  const pg = [16, 32, 48].map(t => fs.readFileSync(path.join(M, `favicon-${t}.png`))), cab = Buffer.alloc(6 + 16 * 3); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(3, 4); let pos = cab.length;
  pg.forEach((b, i) => { const o = 6 + 16 * i, t = [16, 32, 48][i]; cab[o] = t; cab[o + 1] = t; cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6); cab.writeUInt32LE(b.length, o + 8); cab.writeUInt32LE(pos, o + 12); pos += b.length; }); fs.writeFileSync(path.join(M, 'favicon.ico'), Buffer.concat([cab, ...pg]));
  // imagem de compartilhar, 1200 x 630
  await p.setViewportSize({ width: 1200, height: 630 }); const pano = path.join(__dirname, 'trabalho', 'pano-social.png');
  await p.setContent(`<style>@font-face{font-family:Cz;src:url(${uri(path.join(F, 'cinzel-var.woff2'), 'font/woff2')});font-weight:400 900}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#241335 ${fs.existsSync(pano) ? `url(${uri(pano, 'image/png')}) center/cover` : ''}}
    .q{position:absolute;inset:22px;border:2px solid #c9973a;box-shadow:inset 0 0 0 5px #1a0b2a99,inset 0 0 0 6px #c9973a88}.q i{position:absolute;width:26px;height:26px;background:#2a1445;border:2px solid #c9973a;transform:rotate(45deg)}
    .l{position:absolute;left:70px;right:70px;top:112px}.l svg{display:block;width:100%;filter:drop-shadow(0 6px 14px #0a0214cc)}
    p{position:absolute;left:0;right:0;bottom:76px;margin:0;text-align:center;font:600 25px Cz;letter-spacing:.2em;color:#f0d58e;text-shadow:0 2px 6px #0a0214}</style>
    <div class="q"><i style="left:-15px;top:-15px"></i><i style="right:-15px;top:-15px"></i><i style="left:-15px;bottom:-15px"></i><i style="right:-15px;bottom:-15px"></i></div><div class="l">${le('logo-horizontal-ouro.svg')}</div><p>CAMPANHAS NO REINO DO DRAGÃO PÚRPURA</p>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await p.screenshot({ path: path.join(M, 'social-1200x630.jpg'), type: 'jpeg', quality: 86 }); await n.close();
  for (const f of fs.readdirSync(M).filter(f => /\.(png|jpg|ico)$/.test(f))) console.log(f, Math.round(fs.statSync(path.join(M, f)).size / 1024), 'KB');
})();
