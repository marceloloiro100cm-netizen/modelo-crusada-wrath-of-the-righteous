/* Pinta em três dimensões as cenas descritas em tools/arte/cenas3d/<nome>.glsl (formas por distância, raios passo a passo), no navegador.
   Uso: node tools/arte/cena3d.js <nome> [largura altura quadro]      Escreve <nome>-cor.png e <nome>-traco.png em tools/arte/trabalho; o acabamento de pincel e tinta é do oficio.py. */
'use strict';
const pw = require('playwright'), fs = require('fs'), path = require('path'), [, , nome, L = 1200, A = 900, quadro] = process.argv, sai = quadro === undefined ? nome : `${nome}-${quadro}`, C = path.join(__dirname, 'cenas3d'), T = path.join(__dirname, 'trabalho');
const base = fs.readFileSync(path.join(C, 'base.glsl'), 'utf8'), cena = fs.readFileSync(path.join(C, nome + '.glsl'), 'utf8'), tex = path.join(C, nome + '.svg');
(async () => {
  const n = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await n.newPage({ viewport: { width: 800, height: 600 } }); p.on('console', m => console.log(m.text())); p.setDefaultTimeout(580000);
  const saida = await p.evaluate(async ({ fonte, L, A, svg, quadro }) => {
    const c = document.createElement('canvas'); c.width = L; c.height = A; const g = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('sem WebGL2');
    const s = (t, f) => { const o = g.createShader(t); g.shaderSource(o, f); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, q = g.createProgram();
    g.attachShader(q, s(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(q, s(g.FRAGMENT_SHADER, fonte)); g.linkProgram(q); if (!g.getProgramParameter(q, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(q)); g.useProgram(q);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    if (svg) { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await im.decode(); const k = document.createElement('canvas'); k.width = k.height = 1024; k.getContext('2d').drawImage(im, 0, 0, 1024, 1024); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
    const u = x => g.getUniformLocation(q, x); g.uniform2f(u('uRes'), L, A); g.uniform1f(u('uQ'), quadro); g.viewport(0, 0, L, A); g.enable(g.SCISSOR_TEST); const out = [];
    for (const modo of [0, 1]) { g.uniform1i(u('uModo'), modo); const P = 100; for (let y = 0; y < A; y += P) for (let x = 0; x < L; x += P) { g.scissor(x, y, P, P); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); } out.push(c.toDataURL('image/png')); }
    return out;
  }, { fonte: base.replace('//CENA//', cena), L: +L, A: +A, quadro: +quadro || 0, svg: fs.existsSync(tex) ? fs.readFileSync(tex, 'utf8') : null });
  fs.mkdirSync(T, { recursive: true }); ['cor', 'traco'].forEach((k, i) => fs.writeFileSync(path.join(T, `${sai}-${k}.png`), Buffer.from(saida[i].split(',')[1], 'base64'))); await n.close();
})().catch(e => { console.error(String(e.message || e).slice(0, 1500)); process.exit(1); });
