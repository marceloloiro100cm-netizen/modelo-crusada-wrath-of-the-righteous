/* Auditoria de leitura: abre TODAS as telas do jogo em vários tamanhos e mede o que atrapalha quem lê.
   Precisa do pacote playwright; sem ele, avisa e sai sem falhar.
   Uso:  node testes/leitura.js [tamanho ...]      sem tamanho, roda todos os de TAMANHOS (ex.: node testes/leitura.js 1366x768 390x844)
   Variáveis:  JOGO=caminho do index.html ou endereço   FOTOS=pasta (guarda telas com os problemas marcados)   SAIDA=arquivo .json
               SO=trecho do nome da tela (ex.: SO=carta; separe vários com |)   LIMPAS=pasta (guarda toda tela visitada, sem marcas)   RAPIDO=1 (sem fotos de contraste)   TUDO=1 (lista também os avisos leves)
   Sai com erro se houver problema grave ou médio que não esteja em TOLERADOS.

   Regras medidas
     lixo        texto de programa na tela ([object ...], undefined, NaN, {lacuna})
     cortado     palavra cortada por caixa sem rolagem, por limite de linhas ou pela borda da janela
     sai         palavra que passa da caixa desenhada (botão, placa, painel, contador)
     encosta     palavra em cima do enfeite das pontas da placa
     coberto     palavra ou botão embaixo de outro elemento
     sobreposto  duas frases no mesmo lugar
     tapado      quantos botões e palavras uma janelinha (dica guiada, balão, aviso, previsão) esconde
     rotulo      nome do mapa cortado pela borda da janela ou por um painel
     letra       letra menor que o mínimo (13 px; no telefone, 12 px), já com a escala do mapa
     contraste   menos de 4,5:1 (3:1 em letra grande) contra os pixels de verdade em volta da letra
     linha       parágrafo com mais de 75 letras por linha
     toque       alvo de toque com menos de 40 px
     rolagem     conteúdo que continua sem barra, seta ou item pela metade que avise
     rosto       rosto ou cabeça fora do recorte da pintura (tabela ROSTOS)
     dica        dica que sai da janela ou cobre o próprio alvo */
'use strict';
let pw; try { pw = require('playwright'); } catch (e) { console.log('playwright não encontrado: auditoria de leitura pulada.'); process.exit(0); }
const path = require('path'), fs = require('fs');

/* zoom é o do navegador: 125% numa janela de 1366x768 dá 1093x614 px de página */
const TAMANHOS = {
  '1240x818': { w: 1240, h: 818, nota: 'monitor de 1920 com o painel lateral do navegador aberto' },
  '1280x720': { w: 1280, h: 720 }, '1366x650': { w: 1366, h: 650, nota: 'notebook de 1366x768, descontada a barra do navegador' }, '1366x768': { w: 1366, h: 768 }, '1536x864': { w: 1536, h: 864, nota: '1920x1080 a 125%' }, '1920x1080': { w: 1920, h: 1080 },
  '390x844': { w: 390, h: 844, toque: 1 }, '844x390': { w: 844, h: 390, toque: 1 }, '768x1024': { w: 768, h: 1024, toque: 1 },
  '1366x768@125': { w: 1093, h: 614, zoom: 125 }, '1366x768@150': { w: 911, h: 512, zoom: 150 }, '1280x720@125': { w: 1024, h: 576, zoom: 125 }, '1280x720@150': { w: 853, h: 480, zoom: 150 }
};
const LIMITES = { letra: 13, letraTelefone: 12, contraste: 4.5, contrasteGrande: 3, linha: 75, toque: 40, rosto: 0.9 };
/* Problemas conhecidos e aceitos: 'regra seletor'. Cada um precisa de um motivo. */
const TOLERADOS = {
  'coberto .f-texto .f-capitular': 'letra capitular: a primeira letra fica numa caixa roxa, e o medidor a dá por sumida',
  'coberto .f-hist .f-capitular': 'letra capitular, como acima',
  'tapado .batalha.tela .b-prev.k-dica': 'previsão do golpe no telefone: janela com botão próprio, some no toque seguinte',
  'tapado .guia.k-painel': 'dica dos primeiros meses: some no toque seguinte e já escolhe o lugar que cobre menos'
};
/* Rosto principal de cada pintura, em % da imagem: x0, y0, x1, y1 (do alto da cabeça ao queixo). Pintura nova com gente entra aqui. */
const ROSTOS = {
  'olivier/conselho-largo': [43, 3, 60, 34], 'olivier/mapa': [46, 17, 61, 32], 'olivier/muralha-largo': [43, 9, 58, 38], 'olivier/neve': [44, 10, 57, 24], 'olivier/trono': [43, 25, 60, 40],
  'casas/braelbane-lorde': [43, 3, 66, 20], 'casas/downshield-lorde': [42, 1, 57, 14], 'casas/hammerfalling-lorde': [30, 2, 62, 32], 'casas/helstallion-lorde': [28, 3, 60, 28], 'casas/indesm-lorde': [33, 9, 57, 35], 'casas/misrim-lorde': [40, 6, 58, 24], 'casas/rowanmantle-lorde': [25, 2, 41, 15], 'casas/sorndrake-lorde': [38, 10, 80, 52],
  'portraits/general-marechal': [42, 8, 64, 36], 'portraits/general-espadachim-deserto': [19, 8, 37, 34], 'portraits/general-arquimago': [28, 30, 48, 55],
  'art/cavaleiro-moinho': [23, 27, 31, 38], 'art/cena-cobrador': [27, 26, 50, 62], 'art/cena-dragao': [58, 13, 77, 34], 'art/cena-golem': [55, 21, 69, 39], 'art/cena-condessa': [64, 15, 79, 47], 'art/cena-opiniao': [46, 22, 58, 48], 'art/cena-grifo': [20, 14, 60, 48], 'art/cena-cisterna': [42, 41, 55, 56], 'art/cena-persuasao': [42, 11, 60, 45], 'art/cena-piada': [26, 28, 50, 54], 'art/cena-rei': [52, 42, 75, 70], 'art/cena-ruina': [76, 42, 91, 68], 'art/cena-sapador': [53, 31, 64, 42], 'art/cena-vayle': [57, 12, 80, 68], 'art/retirada': [54, 28, 67, 53], 'art/titulo-estandartes': [79, 10, 89, 25], 'art/vilao-horda': [32, 26, 48, 62]
};

const LEVE = new Set(['linha', 'dica', 'encosta', 'rotulo']), alvoDoJogo = process.env.JOGO || path.join(__dirname, '..', 'index.html');
const endereco = /^(https?|file):/.test(alvoDoJogo) ? alvoDoJogo : 'file://' + path.resolve(alvoDoJogo), FOTOS = process.env.FOTOS, LIMPAS = process.env.LIMPAS, SO = process.env.SO, RAPIDO = !!process.env.RAPIDO;

/* ======================= Dentro da página ======================= */

/* Antes do jogo: dá para congelar a animação e saber o que o canvas escreve */
function preparar() {
  const raf = window.requestAnimationFrame.bind(window), espera = []; let parado = false;
  window.requestAnimationFrame = f => parado ? (espera.push(f), 0) : raf(f);
  const st = window.setTimeout.bind(window), depois = []; window.setTimeout = (f, ms, ...a) => st(() => { if (parado) depois.push(() => f(...a)); else f(...a); }, ms); // faixa e balão não somem no meio da foto
  const P = CanvasRenderingContext2D.prototype, fill = P.fillText, stroke = P.strokeText; let anota = null, mudo = false;
  P.fillText = function (t, x, y, m) {
    if (anota && this.canvas.isConnected && String(t).trim()) {
      const q = this.getTransform(), r = this.canvas.getBoundingClientRect(), k = r.width / this.canvas.width, med = this.measureText(t), px = parseFloat((this.font.match(/([\d.]+)px/) || [0, 0])[1]), L = med.actualBoundingBoxLeft, R = med.actualBoundingBoxRight, S = med.actualBoundingBoxAscent, D = med.actualBoundingBoxDescent;
      const cx = [[x - L, y - S], [x + R, y + D]].map(([a, b]) => [r.left + (q.a * a + q.c * b + q.e) * k, r.top + (q.b * a + q.d * b + q.f) * k]);
      anota.push({ t: String(t), px: px * Math.hypot(q.a, q.b) * k, cor: this.fillStyle, peso: /\b(bold|[6-9]00)\b/.test(this.font) ? 700 : 400, op: this.globalAlpha, r: [Math.min(cx[0][0], cx[1][0]), Math.min(cx[0][1], cx[1][1]), Math.max(cx[0][0], cx[1][0]), Math.max(cx[0][1], cx[1][1])] });
    }
    if (!mudo) return m === undefined ? fill.call(this, t, x, y) : fill.call(this, t, x, y, m);
  };
  P.strokeText = function (...a) { return stroke.apply(this, a); };
  window.__leitura = {
    parar(v) { parado = v; if (!v) { espera.splice(0).forEach(f => raf(f)); depois.splice(0).forEach(f => f()); } },
    quadro(semTexto) { mudo = !!semTexto; anota = []; const l = espera.splice(0), t = performance.now(); l.forEach(f => f(t)); const r = anota; anota = null; mudo = false; return r; } // roda um quadro com a animação parada
  };
}

/* Mede a tela aberta: devolve as palavras (para o contraste), as pinturas e os problemas de geometria */
function sondar(o) {
  const W = innerWidth, H = innerHeight, ach = [], topo = UI.topo(), solto = [...document.querySelectorAll('.guia, .falador, #avisos .aviso')].filter(e => e.isConnected), raizes = [topo ? topo.veu : document.querySelector('#app > .tela')].concat(solto).filter(Boolean);
  const limpa = c => (typeof c === 'string' ? c : '').split(/\s+/).filter(k => k && !/^(ver|sel|com-pe|aliado|horda|vig|breu|vira|virou|reduz|cap|bom|medio|ruim)$/.test(k)).slice(0, 2).map(k => '.' + k).join('');
  const umSel = e => (e.dataset && e.dataset.id ? `[data-id=${e.dataset.id}]` : limpa(e.className) || e.tagName.toLowerCase());
  const sel = e => { const p = []; let a = e; while (a && a !== document.body && p.length < 3) { p.unshift(umSel(a)); if (p.length > 1 && limpa(a.className)) break; a = a.parentElement; } return p.join(' '); };
  const corta = (t, n) => { t = String(t).replace(/\s+/g, ' ').trim(); return t.length > (n || 48) ? t.slice(0, n || 48) + '…' : t; };
  const achei = (regra, e, texto, medida, r, extra) => ach.push(Object.assign({ regra, sel: e.nodeType ? sel(e) : e, texto: corta(texto), medida, r: r && [r.left !== undefined ? r.left : r[0], r.top !== undefined ? r.top : r[1], r.right !== undefined ? r.right : r[2], r.bottom !== undefined ? r.bottom : r[3]].map(Math.round) }, extra));
  const est = new Map(), cs = e => { let s = est.get(e); if (!s) est.set(e, s = getComputedStyle(e)); return s; }, cxs = new Map(), caixa = e => { let r = cxs.get(e); if (!r) cxs.set(e, r = e.getBoundingClientRect()); return r; };
  const opac = new Map(), opacidade = e => { if (!e || e === document.documentElement) return 1; if (opac.has(e)) return opac.get(e); const v = +cs(e).opacity * opacidade(e.parentElement); opac.set(e, v); return v; };
  const some = e => { for (let a = e; a && a !== document.body; a = a.parentElement) { const s = cs(a); if (s.display === 'none' || s.visibility === 'hidden' || /inset\(50%/.test(s.clipPath)) return true; } return opacidade(e) < 0.05; };
  const escala = e => { let a = e; while (a && !a.offsetWidth) a = a.parentElement; if (!a) return 1; const r = caixa(a), g = cs(a).transform; if (a.offsetHeight && Math.abs(r.width / a.offsetWidth - r.height / a.offsetHeight) > 0.04) { let k = 1; for (let b = a; b && b !== document.body; b = b.parentElement) { const m = new DOMMatrix(cs(b).transform); k *= Math.hypot(m.a, m.b); } return k; } void g; return r.width / a.offsetWidth; };
  const noPalco = e => !!e.closest('.palco'), rolaX = s => /auto|scroll/.test(s.overflowX), rolaY = s => /auto|scroll/.test(s.overflowY), fecha = v => /hidden|clip|auto|scroll/.test(v);
  const blocoDe = e => { let a = e; while (a.parentElement && /^inline$|^contents$/.test(cs(a).display)) a = a.parentElement; return a; };
  const temCaixa = s => s.borderImageSource !== 'none' || s.backgroundImage !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/, 0(\.[0-2]\d*)?\)$/.test(s.backgroundColor)) || (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && parseFloat(s.borderLeftWidth) > 0);

  /* ---------- Palavras ---------- */
  const palavras = [], blocos = new Map(), visto = new Set();
  for (const raiz of raizes) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let no;
    while ((no = w.nextNode())) {
      const e = no.parentElement; if (!no.data.trim() || !e || /^(SCRIPT|STYLE|TITLE)$/.test(e.tagName) || e.closest('svg, noscript') || visto.has(no) || some(e)) continue; visto.add(no);
      const s = cs(e), k = escala(e), px = parseFloat(s.fontSize) * k; if (px < 1) continue; const bl = blocoDe(e), re = /\S+/g, g = document.createRange(); let m;
      if (!blocos.has(bl)) blocos.set(bl, []);
      while ((m = re.exec(no.data))) {
        g.setStart(no, m.index); g.setEnd(no, m.index + m[0].length); const l = [...g.getClientRects()].filter(r => r.width > 0.5); if (!l.length) continue; const r = l[0], folga = Math.max(0, (r.height - px * 0.98) / 2);
        const p = { t: m[0], e, bl, px, k, r: { left: r.left, right: r.right, top: r.top + folga, bottom: r.bottom - folga }, cor: s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color, peso: +s.fontWeight || 400, traco: parseFloat(s.webkitTextStrokeWidth) || 0, op: opacidade(e), palco: noPalco(e) }; blocos.get(bl).push(p); palavras.push(p);
      }
    }
  }
  /* cortado: cada caixa que esconde o que passa dela; rolável não conta, só se a rolagem não existir */
  for (const p of palavras) {
    const larg = Math.max(1, p.r.right - p.r.left), alt = Math.max(1, p.r.bottom - p.r.top); p.fora = false;
    for (let a = p.e; a && a !== document.documentElement; a = a.parentElement) {
      const s = cs(a); if (!fecha(s.overflowX) && !fecha(s.overflowY)) continue; const c = caixa(a), k = a.offsetWidth ? c.width / a.offsetWidth : 1, q = { left: c.left + a.clientLeft * k, top: c.top + a.clientTop * k }; q.right = q.left + a.clientWidth * k; q.bottom = q.top + a.clientHeight * k;
      const dx = Math.max(0, q.left - p.r.left) + Math.max(0, p.r.right - q.right), dy = Math.max(0, q.top - p.r.top) + Math.max(0, p.r.bottom - q.bottom), sx = fecha(s.overflowX) && dx > 1.5, sy = fecha(s.overflowY) && dy > Math.max(1.5, alt * 0.12); if (!sx && !sy) continue;
      if ((!sx || (rolaX(s) && a.scrollWidth > a.clientWidth + 1)) && (!sy || (rolaY(s) && a.scrollHeight > a.clientHeight + 1))) { p.fora = true; break; } // alcança rolando
      p.fora = true; if (p.palco || a === document.body || a.id === 'app' || a.classList.contains('tela') || a.classList.contains('janela')) { if (!p.palco) p.corte = ['a janela', Math.max(sx ? dx : 0, sy ? dy : 0), a]; break; } p.corte = [s.webkitLineClamp !== 'none' ? `limite de ${s.webkitLineClamp} linhas` : umSel(a), sx ? dx : dy, a]; break;
    }
    if (!p.fora && !p.palco && (p.r.left < -1.5 || p.r.top < -1.5 || p.r.right > W + 1.5 || p.r.bottom > H + 1.5)) { p.fora = true; p.corte = ['a janela', Math.max(-p.r.left, -p.r.top, p.r.right - W, p.r.bottom - H), document.body]; } void larg;
  }
  for (const [bl, l] of blocos) {
    if (/\[object |\bundefined\b|\bNaN\b|\$\{|\{[a-z]{2,}\}/.test(l.map(p => p.t).join(' '))) achei('lixo', bl, l.map(p => p.t).join(' '), 'código do programa no lugar do texto', caixa(bl), { n: 9 });
    if (!l.length) continue; const cort = l.filter(p => p.corte), todo = bl.textContent; if (cort.length) achei('cortado', bl, todo, `${cort.length} de ${l.length} palavras cortadas por ${cort[0].corte[0]}: "${corta(cort.map(p => p.t).join(' '), 60)}"`, caixa(bl), { n: cort.length });
    /* letras por linha */
    const linhas = []; let at = null; for (const p of l) { if (p.fora && p.corte) continue; if (!at || p.r.top > at.b - 2 || p.r.left < at.x - 2) { at = { n: 0, b: p.r.bottom, x: p.r.left }; linhas.push(at); } at.n += (at.n ? 1 : 0) + p.t.length; at.x = p.r.right; at.b = Math.max(at.b, p.r.bottom); }
    const mx = Math.max(0, ...linhas.map(q => q.n)); if (linhas.length > 1 && mx > o.L.linha && !noPalco(bl)) achei('linha', bl, todo, `${mx} letras na linha mais longa`, caixa(bl), { v: mx });
    /* letra pequena */
    const pq = l.reduce((a, b) => (b.px < a.px ? b : a)); if (pq.px < o.minimo - 0.15) achei('letra', pq.e, pq.t.length < 4 ? todo : l.filter(p => p.e === pq.e).map(p => p.t).join(' '), `${pq.px.toFixed(1)} px`, pq.r, { v: pq.px });
    /* sai da caixa desenhada, ou encosta no enfeite da placa */
    const vis = l.filter(p => !p.fora); if (!vis.length) continue; let d = bl; while (d && !temCaixa(cs(d)) && !raizes.includes(d)) d = d.parentElement; if (!d || raizes.includes(d) || d.classList.contains('tela')) continue;
    const c = caixa(d), sai = Math.max(...vis.map(p => Math.max(c.left - p.r.left, p.r.right - c.right, c.top - p.r.top, p.r.bottom - c.bottom)));
    if (sai > 1.5) achei('sai', d, todo, `${sai.toFixed(0)} px para fora de ${umSel(d)} (${Math.round(c.width)}x${Math.round(c.height)})`, { left: Math.min(...vis.map(p => p.r.left)), top: Math.min(...vis.map(p => p.r.top)), right: Math.max(...vis.map(p => p.r.right)), bottom: Math.max(...vis.map(p => p.r.bottom)) }, { v: sai });
    else if (d.classList.contains('k-placa') && cs(d).borderImageSource !== 'none') { const pt = parseFloat(cs(d).height) * 0.5 * (c.width / d.offsetWidth), en = Math.max(...vis.map(p => Math.max(c.left + pt - p.r.left, p.r.right - c.right + pt))); if (en > 2) achei('encosta', d, todo, `${en.toFixed(0)} px sobre a ponta da placa`, c, { v: en }); }
  }
  /* letras que só existem no CSS (::before e ::after) */
  raizes.forEach(raiz => raiz.querySelectorAll('*').forEach(e => ['::before', '::after'].forEach(q => { const s = getComputedStyle(e, q); if (!/[a-zà-ú0-9]/i.test(s.content.replace(/^(none|normal|url.*|counter.*)$/, '')) || some(e)) return; const px = parseFloat(s.fontSize) * escala(e); if (px < o.minimo) achei('letra', e, s.content, `${px.toFixed(1)} px`, caixa(e), { v: px }); })));

  /* ---------- Botões ---------- */
  /* rótulo do mapa cortado pela borda ou por um painel, na posição em que o jogo pôs o mapa */
  document.querySelectorAll('.palco .placa, .palco .fechada b, .palco .geo').forEach(e => { if (topo || some(e)) return; const r = caixa(e), beira = [[0, r.right > 0 ? -r.left : 0], [1, r.left < W ? r.right - W : 0]].map(x => x[1]), hudLado = [...document.querySelectorAll('.ex-card, .k-botao.atalho, .dir > .k-painel, .objetivo-cx')].filter(x => !some(x)).map(caixa).map(c => r.bottom > c.top + 3 && r.top < c.bottom - 3 ? Math.min(r.right, c.right) - Math.max(r.left, c.left) : 0), some_ = Math.max(...beira, ...hudLado); if (some_ > 6 && some_ < r.width * 0.8) achei('rotulo', e, e.textContent, `${Math.round(some_)} de ${Math.round(r.width)} px escondidos`, r, { v: some_ }); });
  const JANELINHA = '.guia, .falador, .aviso, .b-balao, .b-prev.ver, .b-faixa, .k-mais.ver', janelas = [...document.querySelectorAll(JANELINHA)].filter(e => !some(e) && caixa(e).width), esconde = new Map(), sobJanela = (r, e) => janelas.find(j => { const c = caixa(j), w = Math.min(r.right, c.right) - Math.max(r.left, c.left), h = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top); return !j.contains(e) && w > 0 && h > 0 && w * h > 0.25 * (r.right - r.left) * (r.bottom - r.top); }), guarda = (j, tipo, v) => { const g = esconde.get(j) || { botao: new Set(), palavra: [] }; esconde.set(j, g); if (tipo === 'botao') g.botao.add(v); else g.palavra.push(v); };
  const mexe = [...new Set(raizes.flatMap(r => [...r.querySelectorAll('button, a[href], input, select, summary, [role=button], label.marca')]))].filter(e => !e.closest('[inert]') && !some(e) && caixa(e).width > 0 && !(e.type === 'checkbox'));
  const recorte = (e, semRolagem) => { let q = semRolagem ? { left: -1e5, top: -1e5, right: 1e5, bottom: 1e5 } : { left: 0, top: 0, right: W, bottom: H }, rola = false; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = cs(a); if (!fecha(s.overflowX) && !fecha(s.overflowY)) continue; const c = caixa(a); if (semRolagem && (rolaY(s) || rolaX(s))) break; q = { left: Math.max(q.left, c.left), top: Math.max(q.top, c.top), right: Math.min(q.right, c.right), bottom: Math.min(q.bottom, c.bottom) }; if ((rolaY(s) && a.scrollHeight > a.clientHeight + 1) || (rolaX(s) && a.scrollWidth > a.clientWidth + 1)) rola = true; } return { q, rola }; };
  const nome = e => e.getAttribute('aria-label') || e.textContent.trim() || (e.dataset.id || '');
  for (const e of mexe) {
    const r = caixa(e), min = Math.min(r.width, r.height); if (o.toque && min < o.L.toque - 0.6 && e.type !== 'range') achei('toque', e, nome(e), `${Math.round(r.width)}x${Math.round(r.height)} px`, r, { v: min }); if (noPalco(e)) continue;
    const { q, rola } = recorte(e), vw = Math.min(r.right, q.right) - Math.max(r.left, q.left), vh = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (vw < r.width * 0.9 || vh < r.height * 0.9) { if (!rola) achei('cortado', e, nome(e), `botão ${vw <= 0 || vh <= 0 ? 'inteiro fora da área visível' : `com ${Math.round(100 * (1 - Math.max(0, vw) * Math.max(0, vh) / (r.width * r.height)))}% fora da área visível`}`, r, { n: 9 }); continue; }
    const pts = [[0.5, 0.5], [0.2, 0.3], [0.8, 0.3], [0.2, 0.7], [0.8, 0.7]], cob = pts.map(([a, b]) => document.elementFromPoint(r.left + r.width * a, r.top + r.height * b)).filter(z => z && !e.contains(z) && !z.contains(e) && !(e.id && z.closest(`label[for="${e.id}"]`)) && !(e.closest('label') && e.closest('label').contains(z))); const jn = cob.length > 1 || sobJanela(r, e) ? sobJanela(r, e) : null; if (jn) { guarda(jn, 'botao', nome(e)); continue; } if (cob.length > 2) achei('coberto', e, nome(e), `botão coberto por ${sel(cob[0])}`, r, { n: cob.length });
  }
  const presos = raizes.flatMap(r => [...r.querySelectorAll('*')]).filter(e => cs(e).position === 'sticky' && !some(e)); // barra presa ao pé da lista: o que passa por baixo se alcança rolando
  palavras.forEach(p => { if (p.fora || p.palco) return; if (presos.some(e => { const c = caixa(e); return !e.contains(p.e) && p.r.bottom > c.top + 1 && p.r.top < c.bottom - 1 && p.r.right > c.left && p.r.left < c.right; })) { p.sob = true; return; } const j = sobJanela(p.r, p.e); if (janelas.some(q => q.contains(p.e))) { if (j) p.sob = true; return; } /* uma janelinha sobre a outra: a de cima manda */ if (j) { p.sob = true; guarda(j, 'palavra', p.t); } });
  esconde.forEach((g, j) => achei('tapado', j, j.textContent, `${umSel(j)} esconde ${g.botao.size} ${g.botao.size === 1 ? 'botão' : 'botões'} e ${g.palavra.length} palavras${g.botao.size ? `: ${corta([...g.botao].join(', '), 70)}` : `: "${corta(g.palavra.join(' '), 50)}"`}`, caixa(j), { v: g.botao.size * 3 + g.palavra.length }));
  /* ajudas que se abrem com um toque e são pequenas demais para o dedo */
  if (o.toque) raizes.forEach(raiz => raiz.querySelectorAll('[data-dica]').forEach(e => { if (mexe.includes(e) || some(e)) return; const r = caixa(e); if (r.width && Math.min(r.width, r.height) < 28) achei('toque', e, nome(e), `ajuda por toque com ${Math.round(r.width)}x${Math.round(r.height)} px`, r, { v: Math.min(r.width, r.height), leve: 1 }); }));

  /* ---------- Rolagem sem aviso ---------- */
  raizes.forEach(raiz => [raiz, ...raiz.querySelectorAll('*')].forEach(e => {
    const s = cs(e), fy = e.scrollHeight - e.clientHeight, fx = e.scrollWidth - e.clientWidth; if (!e.clientHeight || some(e)) return; const c = caixa(e);
    const barraY = e.offsetWidth - e.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth) > 2, barraX = e.offsetHeight - e.clientHeight - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth) > 2;
    if (rolaY(s) && fy > 16 && !barraY) { const seta = [...raiz.querySelectorAll('.k-mais.ver')].some(m => { const q = caixa(m); return q.left > c.left - 40 && q.right < c.right + 40 && Math.abs(q.bottom - c.bottom) < 60; }); if (!seta) achei('rolagem', e, e.textContent, `${Math.round(fy)} px escondidos para baixo, sem barra nem seta`, c, { v: fy }); }
    if (rolaX(s) && fx > 0 && fx <= 60 && barraX) achei('rolagem', e, e.textContent, `barra lateral à toa: o conteúdo passa só ${fx} px`, c, { v: 61 });
    if (rolaX(s) && fx > 8 && !barraX) { const meio = [...e.children].some(f => { const q = caixa(f); return q.left < c.right - 12 && q.right > c.right + 8; }); if (!meio && (s.maskImage || s.webkitMaskImage || 'none') === 'none') achei('rolagem', e, e.textContent, `${Math.round(fx)} px escondidos para o lado, sem aviso`, c, { v: fx }); }
  }));

  /* ---------- Pinturas: que parte da imagem aparece ---------- */
  const pinturas = [], sobra = (v, dentro, fora) => (dentro - fora) * v; // posição em % do CSS
  const pos = (t, dentro, fora) => /%$/.test(t) ? sobra(parseFloat(t) / 100, dentro, fora) : parseFloat(t) || 0, arq = u => decodeURIComponent(String(u).split('/assets/').pop()).replace(/\.\w+$/, '');
  raizes.forEach(raiz => raiz.querySelectorAll('img, [style*="url"], .pintura, .ben-arte, .no-topo, .pre-fundo, .patio-cx').forEach(e => {
    if (some(e)) return; const s = cs(e); let src, nw, nh, w, a, lw, la, px, py; const c = caixa(e); if (c.width < 24) return;
    if (e.tagName === 'IMG') { src = e.currentSrc || e.src; nw = e.naturalWidth; nh = e.naturalHeight; w = c.width; a = c.height; if (!nw) return; const z = s.objectFit === 'cover' ? Math.max(w / nw, a / nh) : s.objectFit === 'contain' ? Math.min(w / nw, a / nh) : 0; lw = z ? nw * z : w; la = z ? nh * z : a; const [x, y] = s.objectPosition.split(' '); px = pos(x, w, lw); py = pos(y, a, la); }
    else { const u = (s.backgroundImage.match(/url\("?([^")]+)"?\)/g) || []).map(x => x.replace(/^url\("?|"?\)$/g, '')).find(x => /\/(art|olivier|casas|portraits|terrain)\//.test(x)); if (!u || /blur/.test(s.filter)) return; const im = UI.imagem(u.startsWith('file') || u.startsWith('http') ? 'assets/' + u.split('/assets/').pop() : u); src = u; nw = im.naturalWidth; nh = im.naturalHeight; if (!nw) return; w = c.width; a = c.height; const t = s.backgroundSize.split(',').pop().trim(), z = t === 'cover' ? Math.max(w / nw, a / nh) : t === 'contain' ? Math.min(w / nw, a / nh) : /%/.test(t) ? w * parseFloat(t) / 100 / nw : 0; if (!z) return; lw = nw * z; la = nh * z; const [x, y] = s.backgroundPosition.split(',').pop().trim().split(' '); px = pos(x, w, lw); py = pos(y, a, la); }
    const { q } = recorte(e, true), vx0 = Math.max(c.left, q.left), vy0 = Math.max(c.top, q.top), vx1 = Math.min(c.right, q.right), vy1 = Math.min(c.bottom, q.bottom); if (vx1 - vx0 < 8 || vy1 - vy0 < 8) return;
    const jan = [(vx0 - c.left - px) / lw, (vy0 - c.top - py) / la, (vx1 - c.left - px) / lw, (vy1 - c.top - py) / la].map(v => Math.max(0, Math.min(1, v)));
    pinturas.push({ img: arq(src), sel: sel(e), jan: jan.map(v => +(v * 100).toFixed(1)), ve: +((jan[2] - jan[0]) * (jan[3] - jan[1])).toFixed(3), r: [vx0, vy0, vx1, vy1].map(Math.round) });
  }));
  for (const p of pinturas) { const f = o.ROSTOS[p.img]; if (!f) continue; const dentro = Math.max(0, Math.min(f[2], p.jan[2]) - Math.max(f[0], p.jan[0])) * Math.max(0, Math.min(f[3], p.jan[3]) - Math.max(f[1], p.jan[1])) / ((f[2] - f[0]) * (f[3] - f[1])); p.rosto = +dentro.toFixed(2); if (dentro < o.L.rosto) achei('rosto', `${p.sel} ${p.img}`, p.img, `só ${Math.round(dentro * 100)}% do rosto aparece (recorte mostra ${Math.round(p.ve * 100)}% da pintura)`, p.r, { v: dentro }); }

  /* ---------- Dicas ---------- */
  if (o.dicas) {
    const jaVi = new Set(), cx = document.getElementById('dica'); raizes.forEach(raiz => raiz.querySelectorAll('[data-dica]').forEach(e => {
      if (some(e) || e.closest('[inert]')) return; UI.mostrarDica(e); if (!cx.classList.contains('ver') || jaVi.has(cx.textContent)) return; jaVi.add(cx.textContent); const r = cx.getBoundingClientRect(), a = e.getBoundingClientRect(); if (a.right < 0 || a.bottom < 0 || a.left > W || a.top > H) return;
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) achei('dica', e, cx.textContent, `a dica sai da janela (${Math.round(r.width)}x${Math.round(r.height)} px)`, r); const cob = Math.max(0, Math.min(r.right, a.right) - Math.max(r.left, a.left)) * Math.max(0, Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top)) / Math.max(1, a.width * a.height); if (cob > 0.5) achei('dica', e, cx.textContent, `a dica cobre ${Math.round(cob * 100)}% do próprio alvo`, r);
      cx.querySelectorAll('td, p, b').forEach(t => { if (t.scrollWidth > t.clientWidth + 2 && t.clientWidth) achei('cortado', t, t.textContent, `texto da dica passa ${t.scrollWidth - t.clientWidth} px`, r, { n: 1 }); }); const px = Math.min(...[...cx.querySelectorAll('*')].map(t => parseFloat(getComputedStyle(t).fontSize))); if (px < o.minimo) achei('letra', cx, cx.textContent, `${px} px na dica`, r, { v: px });
    })); UI.esconderDica();
  }
  /* o mapa corre por baixo dos painéis: rótulo tapado por eles não é problema */
  const hud = [...document.querySelectorAll('.barra, .esq > *, .dir > *, .zoom, .ex-card, .k-botao.atalho, .guia, .falador, .aviso')].filter(e => !some(e) && caixa(e).width).filter(e => !/^(exercitos|atalhos)$/.test(e.className)).map(caixa), tapado = p => p.palco && hud.some(h => p.r.right > h.left - 4 && p.r.left < h.right + 4 && p.r.bottom > h.top - 4 && p.r.top < h.bottom + 4);
  /* devolve palavras visíveis para a conta dos pixels */
  const ids = new Map(), idDe = e => { if (!ids.has(e)) ids.set(e, ids.size); return ids.get(e); };
  return { ach, pinturas, palavras: palavras.filter(p => !p.fora && !p.sob && !tapado(p) && p.r.right > 1 && p.r.bottom > 1 && p.r.left < W - 1 && p.r.top < H - 1).map(p => ({ t: p.t, sel: sel(p.e), bl: idDe(p.bl), pais: [...ids.keys()].filter(b => b !== p.bl && b.contains(p.bl)).map(idDe), px: p.px, cor: p.cor, peso: p.peso, traco: p.traco, op: p.op, palco: p.palco, apagado: !!p.e.closest('[aria-disabled=true], :disabled, .nao, .trancada, .falta, .indo'), r: [p.r.left, p.r.top, p.r.right, p.r.bottom] })) };
}

/* Numa página em branco: compara a tela com letras e a mesma tela sem letras.
   O que muda é a letra; o que está encostado nela, sem a letra, é o fundo de verdade (com a sombra do texto incluída). */
async function olhar({ com, sem, palavras }) {
  const abre = async b => { const m = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), c = new OffscreenCanvas(m.width, m.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0); return { d: x.getImageData(0, 0, m.width, m.height).data, w: m.width, h: m.height }; };
  const A = await abre(com), B = await abre(sem), W = A.w, H = A.h, lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, tab = Array.from({ length: 256 }, (_, i) => lin(i)), lum = (r, g, b) => 0.2126 * tab[r | 0] + 0.7152 * tab[g | 0] + 0.0722 * tab[b | 0];
  const cor = t => { const m = String(t).match(/[\d.]+/g); if (String(t)[0] === '#') { const h = t.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(1); } return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; };
  return palavras.map(p => {
    const x0 = Math.max(0, Math.floor(p.r[0]) - 1), y0 = Math.max(0, Math.floor(p.r[1]) - 2), x1 = Math.min(W, Math.ceil(p.r[2]) + 1), y1 = Math.min(H, Math.ceil(p.r[3]) + 2), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return null; const m = new Uint8Array(w * h); let n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * W + x + x0) * 4; if (Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]) > 45) { m[y * w + x] = 1; n++; } }
    const c = cor(p.cor), op = c[3] * p.op;
    for (let k = 0; k < w * h; k++) if (m[k]) { const i = ((((k / w) | 0) + y0) * W + (k % w) + x0) * 4; let falta = 0, tudo = 1; for (let q = 0; q < 3; q++) { const f = B.d[i + q], alvo = c[q] * op + f * (1 - op); falta += Math.abs(A.d[i + q] - alvo); tudo += Math.abs(f - alvo); } if (falta / tudo > 0.75) { m[k] = 2; n--; } } // a letra que mudou ali é de outro elemento
    const cheio = n / (w * h), r = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (m[y * w + x]) continue; let perto = false; const g = p.traco > 2 ? 1 : 2; for (let b = -g; b <= g && !perto; b++) for (let a = -g; a <= g; a++) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < w && v < h && m[v * w + u] === 1) { perto = true; break; } } if (!perto) continue; const i = ((y + y0) * W + x + x0) * 4, f = [B.d[i], B.d[i + 1], B.d[i + 2]], l1 = lum(...f), l2 = lum(...f.map((q, k) => c[k] * op + q * (1 - op))); r.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)); }
    if (r.length < 6) return { cheio, c: null }; r.sort((a, b) => a - b); return { cheio, c: r[Math.floor(r.length / 2)], pior: r[Math.floor(r.length * 0.15)] };
  });
}
/* Marca os problemas na foto, para olhos humanos */
async function marcar({ com, caixas }) {
  const m = await createImageBitmap(await (await fetch('data:image/png;base64,' + com)).blob()), c = new OffscreenCanvas(m.width, m.height), x = c.getContext('2d'); x.drawImage(m, 0, 0); x.font = '700 12px sans-serif'; x.textBaseline = 'bottom';
  caixas.forEach(({ r, t }) => { x.lineWidth = 2; x.strokeStyle = '#FF1744'; x.strokeRect(r[0] - 1, r[1] - 1, r[2] - r[0] + 2, r[3] - r[1] + 2); if (t === 'toque') return; const w = x.measureText(t).width + 6, px = Math.max(0, Math.min(m.width - w, r[2] + 1 - w)), py = Math.max(14, r[1] - 1); x.fillStyle = '#FF1744'; x.fillRect(px, py - 14, w, 14); x.fillStyle = '#fff'; x.fillText(t, px + 3, py - 1); });
  const b = await c.convertToBlob({ type: 'image/jpeg', quality: 0.82 }), a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s);
}

/* Estados de jogo montados à mão, só com a parte pública do motor: servem a qualquer campanha */
function montador() {
  const D = DADOS, C = CAMPANHA, G = Object.keys(D.GENERAIS), F = D.FINAL;
  window.LEITURA = {
    novo(o) {
      o = o || {}; const c = C.novo({ semente: 3, general: o.geral || G[0], dif: 'veterano', guia: !!o.guia }); c.nota = c.moldura = !o.nota; c.ultimaCarta = c.dia; if (o.puro) { if (o.f) o.f(c); return c; }
      c.ouro = 4830; c.material = 612; c.graca = 14; c.cartasUsadas = Object.keys(D.CARTAS); const ate = o.ate || 0; for (let i = 1; i <= ate; i++) Object.assign(c.nos[i], { dono: 0, tropa: [], jaTomado: true, tomadoEm: 1 }); if (ate) { c.portas = Object.keys(D.PORTAS).map(Number); c.capturada = true; c.dia = 38; c.avanco = 38; }
      const e = c.exercitos[0], alia = C.ORDEM.filter(t => D.UNIDADES[t].cresc !== undefined || D.UNIDADES[t].ouro); e.no = o.no || 0; e.antes = Math.max(0, e.no - 1); if (ate) { e.esq = ['mil', 'arq', 'lan', 'gua', 'cur', 'cav', 'pir'].filter(t => alia.includes(t)).map((t, i) => [t, [340, 215, 188, 60, 44, 37, 29][i]]); c.generais[e.general].nivel = 6; c.predios = D.CIDADELA_INICIAL.map(() => null); Object.keys(D.EDIFICIOS).slice(0, 9).forEach((id, i) => { c.predios[i] = { id, melhorado: i % 3 === 0 }; }); for (const t in c.reserva) c.reserva[t] = 33; c.guarnicao = [['mil', 60], ['arq', 24]]; }
      if (o.dois) { c.fila = [{ k: 'segundo' }]; C.escolherSegundo(c, G.find(g => !c.generais[g])); c.fila = []; Object.values(c.generais).forEach(g => { g.pendentes = 0; }); }
      if (o.incursao) { c.incursoes = [{ id: 1, origem: F, no: F, esq: D.NOS[F].guarnicao.slice(0, 4).map(x => x.slice()), espera: 1, vista: true }]; c.comboios = [{ ex: 0, tipo: 'cav', n: 7, dias: 2 }]; } if (o.f) o.f(c); return c;
    },
    usar(o) { UI.fecharTudo(); if (typeof GUIA !== 'undefined') GUIA.esconder(); JOGO.usar(LEITURA.novo(o)); },
    fila(it, o) { LEITURA.usar(Object.assign({ ate: F - 1, no: F - 1 }, o, { f: c => { c.fila = [it]; } })); },
    maisLongo: l => l.map((t, i) => [String(typeof t === 'object' && t ? JSON.stringify(t) : t || '').length, i]).sort((a, b) => b[0] - a[0])[0][1]
  };
}

/* ======================= Roteiro: todas as telas ======================= */
async function percorrer(p, medir) {
  const ms = t => p.waitForTimeout(t), faz = (f, a) => p.evaluate(f, a), fecha = () => faz(() => UI.fecharTudo()), passa = () => faz(() => { const b = UI.topo() && UI.topo().el.querySelector('[data-id=seguir]'); if (b) b.click(); });
  const livro = async (nome, max) => { for (let i = 0; i < (max || 20); i++) { if (!(await faz(() => { const t = UI.topo(); return !!t && t.el.classList.contains('cena'); }))) break; await medir(`${nome} ${i + 1}`); await passa(); await ms(60); } };
  const info = await faz(() => { const D = DADOS; return { gerais: Object.keys(D.GENERAIS), cartas: Object.keys(D.CARTAS), conselhos: Object.keys(D.CONSELHOS), nos: D.NOS.length, fim: D.FINAL, casas: D.NOS.map((n, i) => n.casa1522 ? i : 0).filter(Boolean), chefes: D.NOS.map((n, i) => n.chefe ? i : 0).filter(Boolean), portas: Object.keys(D.PORTAS).map(Number), vala: D.MECANICA.cerco.maximo, telas: Object.keys(D.ATOS).flatMap(a => Object.keys(D.ATOS[a]).filter(k => { const x = D.ATOS[a][k]; return (Array.isArray(x) || (x && typeof x === 'object')) && [].concat(x).every(t => t && (t.texto || t.fala || t.geral)); }).map(k => `ATOS.${a}.${k}`)) }; });

  /* Fora da campanha */
  await medir('título', { dicas: 1 }); for (const t of ['ajustes', 'creditos']) { await faz(t => TELAS[t](), t); await medir(t); await fecha(); }
  await faz(() => TELAS.ajuda(0)); const na = await p.$$eval('.aj-nav button', l => l.length); for (let i = 0; i < na; i++) { await faz(i => document.querySelectorAll('.aj-nav button')[i].click(), i); await medir(`ajuda ${i + 1}`); } await fecha();
  await faz(() => TELAS.mundo()); await ms(150); await medir('escolha da campanha', { dicas: 1 }); await faz(() => { const r = Object.entries(DADOS.MUNDO.regioes).filter(x => !x[1].aberta).sort((a, b) => b[1].texto.length - a[1].texto.length)[0][0]; document.querySelector(`.reg-n[data-reg="${r}"]`).focus(); }); await medir('escolha da campanha, região fechada');
  await faz(() => TELAS.prologo(() => {})); await livro('prólogo'); for (const g of info.gerais) { await faz(g => { UI.fecharTudo(); TELAS.nova(); document.querySelector(`.gen-op[data-gen=${g}]`).click(); }, g); await medir(`escolha do general ${g}`, { dicas: 1 }); } await fecha();
  for (const g of info.gerais) { await faz(g => { UI.fecharTudo(); JOGO.usar(LEITURA.novo({ puro: 1, geral: g })); TELAS.abertura(() => {}); }, g); await livro(`abertura ${g}`); }

  /* Mapa */
  await faz(() => LEITURA.usar({ puro: 1, guia: 1 })); await ms(260); await medir('mapa, dica inicial'); await faz(() => { MAPA.selecionar(CAMPANHA.viz(JOGO.estado, 0)[0]); GUIA.atualizar(); }); await ms(260); await medir('mapa, dica de marchar');
  await faz(() => { LEITURA.usar({ puro: 1, guia: 1, f: c => { c.est.vitorias = 1; c.est.batalhas = 1; c.ouro = 900; c.material = 200; } }); GUIA.atualizar(); }); await ms(260); await medir('mapa, dica da obra'); await faz(() => { TELAS.cidadela(); GUIA.atualizar(); }); await ms(260); await medir('cidadela com dica'); await fecha(); await faz(() => { TELAS.recrutar(); GUIA.atualizar(); }); await ms(260); await medir('recrutar com dica'); await fecha();
  await faz(() => LEITURA.usar({ puro: 1 })); await ms(200); await medir('mapa, começo', { dicas: 1 }); for (let i = 0; i < info.nos; i++) { await faz(i => MAPA.selecionar(i), i); await ms(120); await medir(`mapa, começo, lugar ${i}`, { dicas: i === 1 || i === info.fim }); }
  await faz(() => LEITURA.usar({ ate: DADOS.FINAL - 1, no: DADOS.FINAL - 1, dois: 1, incursao: 1 })); await ms(200); await medir('mapa, fim', { dicas: 1 }); for (let i = 0; i < info.nos; i++) { await faz(i => MAPA.selecionar(i), i); await ms(120); await medir(`mapa, fim, lugar ${i}`, { dicas: i === info.fim }); }
  const falas = await faz(() => Object.entries(DADOS.FALAS).flatMap(([q, v]) => Object.values(v).flatMap(x => x.falas.map(t => [q, typeof t === 'string' ? t : t.texto || '']))).sort((a, b) => b[1].length - a[1].length).slice(0, 2)); await faz(() => MAPA.selecionar(null)); for (const [q, t] of falas) { await faz(([q, t]) => TELAS.falar(q, t), [q, t]); await ms(200); await medir(`fala de ${q} no mapa`); } await faz(() => document.querySelectorAll('.falador').forEach(e => e.remove()));
  await faz(() => { UI.aviso('Obra concluída: Enfermaria dos Clérigos.', 'oficina', 'bom'); UI.aviso('Um lugar foi perdido para a incursão que vinha do norte.', 'cancelar', 'mau'); }); await ms(200); await medir('avisos no mapa');
  for (const t of ['menu', 'diario', 'decretos', 'exercitos', 'bencaos', 'recrutar', 'cidadela']) { await faz(t => { UI.fecharTudo(); if (t === 'diario') JOGO.estado.est.escolhas.length = 0; TELAS[t](); }, t); await medir(t, { dicas: 1 }); }
  await faz(() => document.querySelector('.cidadela .lote').click()); await medir('cidadela, edifício escolhido'); await fecha(); await faz(() => { TELAS.exercitos(); const l = document.querySelectorAll('.exs .k-aba'); if (l[1]) l[1].click(); }); await medir('exércitos, segundo general'); await fecha(); await faz(() => { TELAS.recrutar(); [...document.querySelectorAll('.recrutar .k-aba')].pop().click(); }); await medir('recrutar para a guarnição');
  await faz(() => { UI.fecharTudo(); TELAS.recrutar(); document.querySelector('.recrutar .passo .k-botao:last-child:not([aria-disabled=true])').click(); }); await medir('recrutar, tropa escolhida'); await faz(() => { UI.fecharTudo(); TELAS.decretos(); const l = [...document.querySelectorAll('.k-opcao:not([aria-disabled=true])')].pop(); if (l) l.click(); }); await medir('decretos, um escolhido'); await faz(() => { UI.fecharTudo(); JOGO.estado.bencaoDia = 0; JOGO.estado.graca = 30; JOGO.estado.moral = 40; TELAS.bencaos(); const b = document.querySelector('.bens .k-botao:not([aria-disabled=true])'); if (b) b.click(); }); await ms(150); await medir('pedido atendido'); await fecha();
  await faz(() => { JOGO.salvar('1'); TELAS.vagas('salvar'); }); await medir('salvar'); await fecha(); await faz(() => TELAS.vagas('carregar')); await medir('carregar'); await fecha(); await faz(() => UI.confirmar('Nova campanha', 'A campanha salva automaticamente será substituída. Os espaços manuais não mudam.', 'Começar', () => {})); await medir('confirmar'); await fecha();
  await faz(() => { LEITURA.usar({ puro: 1, f: c => { c.ouro = 900; c.material = 300; } }); TELAS.cidadela(); const v = [...document.querySelectorAll('.lote.vago')]; if (v[1]) v[1].click(); }); await ms(100); await medir('cidadela, começo'); await faz(() => { const o = document.querySelector('[data-obra]:not(.feito):not(.nao)'); if (o) o.click(); }); await medir('cidadela, construir'); await faz(() => { const b = document.querySelector('[data-id=construir]'); if (b) b.click(); }); await medir('cidadela, em obra'); await fecha(); await medir('mapa com obra');

  /* Cartas, com o eco mais longo de cada uma */
  for (const id of info.cartas) {
    await faz(id => LEITURA.fila({ k: 'carta', id }), id); await ms(60); await medir(`carta ${id}`, { dicas: id === info.cartas[0] });
    const ok = await faz(id => { const k = DADOS.CARTAS[id], ordem = k.opcoes.map((o, i) => [JSON.stringify(o.eco || '').length, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]), l = [...document.querySelectorAll('.decisao .k-opcao')], i = ordem.find(i => l[i] && l[i].getAttribute('aria-disabled') !== 'true'); if (i === undefined) return false; l[i].click(); return true; }, id); if (!ok) continue; await faz(() => document.querySelector('.decisao [data-id=assinar]').click()); await ms(60); if (await faz(() => !!document.querySelector('.carta-t.virou'))) await medir(`carta ${id}, resposta`);
  }
  for (const n of info.conselhos) { await faz(n => LEITURA.fila({ k: 'conselho', n }), n); await medir(`conselho ${n}`); }
  for (const g of info.gerais) { await faz(g => LEITURA.usar({ geral: g, puro: 1, f: c => { c.generais[g].nivel = 2; c.generais[g].pendentes = 1; } }), g); await medir(`nível de ${g}`); }
  await faz(() => LEITURA.usar({ puro: 1, f: c => { c.fila = [{ k: 'segundo' }]; } })); await medir('segundo general');
  const leva = () => Object.fromEntries(CAMPANHA.ORDEM.filter(t => DADOS.UNIDADES[t].cresc).map((t, i) => [t, 21 - i])); await faz(f => { const l = new Function('return (' + f + ')()')(); LEITURA.usar({ ate: DADOS.FINAL - 1, f: c => { c.resumo = { dia: c.dia, ev: { novos: l } }; } }); }, leva.toString()); await medir('chegada da leva', { dicas: 1 });

  /* Cenas */
  await faz(() => LEITURA.fila({ k: 'telas', ref: 'MOLDURA' })); await livro('moldura'); for (const ref of info.telas) { await faz(ref => LEITURA.fila({ k: 'telas', ref }), ref); await livro(`cena ${ref.replace('ATOS.', 'ato ').replace('.', ', ')}`, 8); }
  for (let n = 1; n <= info.vala; n++) { await faz(n => LEITURA.fila({ k: 'vala', n }, { f: null }), n); await livro(`vala ${n}`, 2); } for (const no of info.casas) { await faz(no => LEITURA.fila({ k: 'pagina', no }), no); await livro(`página de 1522, lugar ${no}`, 1); }
  for (const porta of info.portas) { await faz(([porta, f]) => LEITURA.fila({ k: 'salto', porta, meses: 5, mes: 3, ano: 1458, novos: new Function('return (' + f + ')()')() }), [porta, leva.toString()]); await livro(`salto do calendário ${porta}`, 1); }

  /* Batalhas */
  const luta = async (nome, o) => {
    await faz(o => LEITURA.usar({ ate: DADOS.FINAL - 1, no: o.no, dois: 1, f: c => { if (o.assalto) { Object.assign(c.nos[o.no], { dono: 1, jaTomado: false, tropa: DADOS.NOS[o.no].guarnicao.map(e => e.slice()) }); c.batalhas = [{ tipo: 'assalto', no: o.no, ex: 0, semente: 4 }]; } else { c.guarnicao = [['mil', 30], ['lan', 20], ['arq', 22]]; c.incursoes = [{ id: 1, origem: DADOS.FINAL, no: 0, esq: DADOS.NOS[DADOS.FINAL].guarnicao.slice(0, 4).map(x => x.slice()), espera: 0, vista: true }]; c.batalhas = [{ tipo: 'capital', no: 0, ex: 0, inc: 1, semente: 4 }]; } } }), o); await ms(200); await medir(`antes da batalha ${nome}`, { dicas: 1 });
    await faz(() => UI.topo().el.querySelector('[data-id=lutar]').click()); await p.waitForSelector('[data-id=comecar]', { timeout: 15000 }); await ms(500); await medir(`formação ${nome}`, { dicas: 1 }); await faz(() => { UI.pref.velocidade = 4; document.querySelector('[data-id=comecar]').click(); }); await ms(500); if (await faz(() => !!document.querySelector('.b-balao'))) await medir(`balão do comandante ${nome}`);
    await p.waitForFunction(() => BATALHA_UI.livre || !BATALHA_UI.ativa, null, { timeout: 15000 }).catch(() => {}); await ms(200); await medir(`vez do jogador ${nome}`, { dicas: 1 });
    const alvo = await faz(() => { const e = JOGO.batalha && JOGO.batalha.esq.find(e => e.lado && e.n > 0); return e ? BATALHA_UI.casa(e.x, e.y) : null; }); if (alvo) { await p.mouse.move(alvo.x, alvo.y); await p.mouse.move(alvo.x + 2, alvo.y + 2); await ms(200); await medir(`previsão do golpe ${nome}`); }
    await faz(() => { const b = document.querySelector('.reg-t'); if (b && b.offsetParent) b.click(); }); await ms(150); await medir(`registro ${nome}`); await faz(() => { BATALHA.resolver(JOGO.batalha); const c = JOGO.estado, r = CAMPANHA.concluirBatalha(c, JOGO.batalha); JOGO.batalha = null; MAPA.abrir(); TELAS.resultado(r, { aceitar() {}, manual() {} }); }); await ms(150); await medir(`resultado ${nome}`, { dicas: 1 }); await fecha();
  };
  await luta('do primeiro lugar', { no: 1, assalto: 1 }); for (const no of info.chefes) await luta(`do chefe no lugar ${no}`, { no, assalto: 1 }); await luta('da capital', { no: 0 });
  await faz(() => { LEITURA.usar({ puro: 1, no: 0, f: c => { c.exercitos[0].esq = [['mil', 3]]; const no = DADOS.FINAL; c.batalhas = [{ tipo: 'assalto', no, ex: 0, semente: 4 }]; } }); UI.fecharTudo(); const c = JOGO.estado, b = BATALHA.resolver(BATALHA.criar(CAMPANHA.cfgBatalha(c))), r = CAMPANHA.concluirBatalha(c, b); TELAS.resultado(r, { aceitar() {}, manual() {} }); }); await ms(100); await medir('resultado de derrota'); await fecha();

  /* Fim */
  for (const [v, m] of [[true, null], [false, 'capital'], [false, 'moral']]) { await faz(([v, m]) => { UI.fecharTudo(); const D = DADOS, c = LEITURA.novo({ ate: 12, no: 12 }); c.est = Object.assign(c.est, { batalhas: 24, vitorias: 23, abatidos: 3254, baixas: 1234, recuperados: 381, recrutas: 865, incursoes: 10, escolhas: Object.values(D.CARTAS).slice(0, 12).map(k => ({ de: k.titulo, nome: k.opcoes[0].nome, eco: typeof k.opcoes[0].eco === 'string' ? k.opcoes[0].eco : '' })) }); if (v) Object.assign(c.nos[D.FINAL], { dono: 0, tropa: [], jaTomado: true }); c.fim = { venceu: v, motivo: m, geral: c.exercitos[0].general, contado: true }; JOGO.estado = c; TELAS.fimCartao(); }, [v, m]); await ms(150); await medir(`fim, ${v ? 'vitória' : 'derrota por ' + m}`); if (v) { await faz(() => TELAS.livroInteiro()); await medir('o livro inteiro'); await fecha(); } }
  await faz(() => { const c = JOGO.estado; c.fim = { venceu: true, geral: c.exercitos[0].general }; c.salto = 62; TELAS.fim(); }); await ms(200); await livro('final', 24);
}

/* ======================= Uma volta por tamanho ======================= */
async function auditar(tam) {
  const T = TAMANHOS[tam] || (m => m && { w: +m[1], h: +m[2], toque: Math.min(m[1], m[2]) < 600 })(tam.match(/^(\d+)x(\d+)$/)); if (!T) throw new Error('tamanho desconhecido: ' + tam);
  const telefone = T.toque && Math.min(T.w, T.h) < 600, minimo = telefone ? LIMITES.letraTelefone : LIMITES.letra, achados = [], pinturas = {}, vistos = new Set(), t0 = Date.now(); let telas = 0;
  const nav = await pw.chromium.launch({ ignoreDefaultArgs: T.toque ? [] : ['--hide-scrollbars'], args: ['--mute-audio'] }), ctx = await nav.newContext({ viewport: { width: T.w, height: T.h }, hasTouch: !!T.toque, isMobile: !!T.toque, reducedMotion: 'reduce' }), p = await ctx.newPage(), lupa = await ctx.newPage();
  const falhas = []; p.on('pageerror', e => falhas.push(String(e).slice(0, 200))); await p.addInitScript(preparar); await p.goto(endereco); await p.waitForFunction(() => window.JOGO && UI.tela_ && !document.getElementById('carga'), null, { timeout: 60000 }); await p.evaluate(() => UI.precarregar(ASSETS.arquivos.filter(f => /\.(webp|png|svg)$/.test(f)).map(f => 'assets/' + f), null, 30000)); await p.evaluate(montador); await p.bringToFront();
  const medir = async (tela, o) => {
    o = o || {}; if (SO && !SO.split('|').some(q => tela.includes(q))) return; telas++; await p.waitForTimeout(50); await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 500))])); await p.waitForTimeout(30); await p.evaluate(() => { __leitura.parar(true); const a = document.activeElement; if (a && a.blur) a.blur(); }); let r, com = null, tela2d = [];
    try {
      r = await p.evaluate(sondar, { minimo, toque: !!T.toque, dicas: !!o.dicas, L: LIMITES, ROSTOS }); tela2d = await p.evaluate(() => __leitura.quadro(false)); tela2d.forEach(x => { if (x.px < minimo - 0.15 && x.op > 0.05) r.ach.push({ regra: 'letra', sel: 'canvas da batalha', texto: x.t, medida: `${x.px.toFixed(1)} px`, v: x.px, r: x.r.map(Math.round) }); });
      if (!RAPIDO) {
        com = (await p.screenshot({ animations: 'allow' })).toString('base64'); const st = await p.addStyleTag({ content: '*, *::before, *::after, *::first-letter { -webkit-text-fill-color: transparent !important; transition: none !important; }' }); await p.evaluate(() => __leitura.quadro(true)); const sem = (await p.screenshot({ animations: 'allow' })).toString('base64'); await st.evaluate(e => e.remove());
        const pal = r.palavras.concat(tela2d.map(x => ({ t: x.t, sel: 'canvas da batalha', bl: -1, px: x.px, cor: x.cor, peso: x.peso, op: x.op, r: x.r, canvas: true }))), v = await lupa.evaluate(olhar, { com, sem, palavras: pal }), grupo = {};
        pal.forEach((q, i) => { const z = v[i]; if (!z) return; q.ve = z.cheio; const largo = q.r[2] - q.r[0]; if (z.cheio < 0.012 && !q.palco && !q.canvas && q.op > 0.3 && largo > 6) { (grupo['coberto|' + q.sel + '|' + q.bl] = grupo['coberto|' + q.sel + '|' + q.bl] || { regra: 'coberto', q, l: [] }).l.push(q); return; } if (z.c === null || z.cheio < 0.03) return; const grande = q.px >= 24 || (q.px >= 18.66 && q.peso >= 700), min = grande ? LIMITES.contrasteGrande : LIMITES.contraste; if (z.c < min || z.pior < min * 0.72) { const k = 'contraste|' + q.sel + '|' + q.bl; const g = grupo[k] = grupo[k] || { regra: 'contraste', q, l: [], c: 99, pior: 99, min }; g.l.push(q); g.c = Math.min(g.c, z.c); g.pior = Math.min(g.pior, z.pior); } });
        for (const g of Object.values(grupo)) { const r0 = [Math.min(...g.l.map(q => q.r[0])), Math.min(...g.l.map(q => q.r[1])), Math.max(...g.l.map(q => q.r[2])), Math.max(...g.l.map(q => q.r[3]))].map(Math.round), t = g.l.map(q => q.t).join(' ').slice(0, 48); r.ach.push(g.regra === 'coberto' ? { regra: 'coberto', sel: g.q.sel, texto: t, medida: `${g.l.length} ${g.l.length === 1 ? 'palavra não aparece' : 'palavras não aparecem'} na foto`, r: r0, n: g.l.length } : { regra: 'contraste', sel: g.q.sel, texto: t, medida: `${g.c.toFixed(1)}:1 no meio, ${g.pior.toFixed(1)}:1 no pior trecho, ${g.q.px.toFixed(0)} px (pede ${g.min}:1)${g.q.apagado ? ', controle apagado' : ''}`, v: g.c, r: r0, apagado: g.q.apagado, leve: g.c >= g.min || (g.q.canvas && /[−+]/.test(t)) /* número de dano que sobe e some */ }); }
        /* duas frases no mesmo lugar: só conta se as duas aparecem na foto */
        const vis = r.palavras.filter(q => q.ve > 0.03), par = new Set(); for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i], b = vis[j]; if (a.bl === b.bl || a.palco !== b.palco /* o mapa passa por baixo dos painéis */ || a.pais.includes(b.bl) || b.pais.includes(a.bl)) continue; const w = Math.min(a.r[2], b.r[2]) - Math.max(a.r[0], b.r[0]), h = Math.min(a.r[3], b.r[3]) - Math.max(a.r[1], b.r[1]); if (w > 3 && h > 0.3 * Math.min(a.r[3] - a.r[1], b.r[3] - b.r[1])) { const k = a.sel + b.sel; if (par.has(k)) continue; par.add(k); r.ach.push({ regra: 'sobreposto', sel: `${a.sel} × ${b.sel}`, texto: `${a.t} / ${b.t}`, medida: `${Math.round(w)}x${Math.round(h)} px em comum`, r: [Math.min(a.r[0], b.r[0]), Math.min(a.r[1], b.r[1]), Math.max(a.r[2], b.r[2]), Math.max(a.r[3], b.r[3])].map(Math.round) }); } }
      }
    } finally { await p.evaluate(() => __leitura.parar(false)); }
    if (!o.denovo && (r.ach.filter(a => a.regra === 'coberto' && a.n && /na foto/.test(a.medida)).reduce((t, a) => t + a.n, 0) > 3 || r.ach.some(a => a.regra === 'contraste' && a.v < 3 && !a.leve && !a.apagado && !vistos.has(a.regra + a.sel)))) { telas--; await p.waitForTimeout(500); return medir(tela, Object.assign({}, o, { denovo: 1 })); } // página que ainda virava ou imagem que ainda abria: mede outra vez
    const arquivo = `${tam.replace('@', 'z')}-${tela.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W+/g, '-')}.jpg`; if (LIMPAS) { fs.mkdirSync(LIMPAS, { recursive: true }); await p.screenshot({ path: path.join(LIMPAS, arquivo), type: 'jpeg', quality: 80 }); }
    r.pinturas.forEach(q => { const k = q.img + ' ' + q.sel; if (!pinturas[k] || q.ve < pinturas[k].ve) pinturas[k] = Object.assign({ tela }, q); });
    const novos = r.ach.filter(a => { const k = a.regra + a.sel; if (vistos.has(k)) return false; vistos.add(k); return true; }); let foto = null;
    if (FOTOS && com && novos.length) { fs.mkdirSync(FOTOS, { recursive: true }); foto = arquivo; fs.writeFileSync(path.join(FOTOS, foto), Buffer.from(await lupa.evaluate(marcar, { com, caixas: r.ach.filter(a => a.r).map(a => ({ r: a.r, t: a.regra })) }), 'base64')); }
    r.ach.forEach(a => achados.push(Object.assign(a, { tela, tam, foto: novos.includes(a) ? foto : null })));
  };
  try { await percorrer(p, medir); } catch (e) { falhas.push(`o roteiro parou depois de ${telas} telas: ${e.message.slice(0, 300)}`); }
  await nav.close(); return { tam, telas, falhas, achados, pinturas, seg: Math.round((Date.now() - t0) / 1000) };
}

/* Gravidade: grave = perde informação ou não dá para usar; médio = custa ler; leve = incomoda */
function gravidade(a) {
  if (a.leve || LEVE.has(a.regra) || a.apagado) return 'leve'; if (a.regra === 'lixo' || a.regra === 'cortado' || a.regra === 'coberto' || a.regra === 'rosto') return 'grave';
  if (a.regra === 'contraste') return a.v < 3 ? 'grave' : 'médio'; if (a.regra === 'letra') return a.v < 11 ? 'grave' : 'médio'; if (a.regra === 'tapado') return a.v > 9 ? 'médio' : 'leve'; if (a.regra === 'rolagem') return a.v > 60 ? 'médio' : 'leve'; if (a.regra === 'toque') return a.v < 32 ? 'médio' : 'leve'; return 'médio';
}

if (require.main === module) (async () => {
  const lista = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TAMANHOS), tudo = []; let ruim = 0;
  for (const tam of lista) {
    const r = await auditar(tam); tudo.push(r); const g = {}; r.achados.forEach(a => { a.grav = gravidade(a); const k = `${a.regra} ${a.sel}`; const x = g[k] = g[k] || { a, telas: new Set(), n: 0 }; x.telas.add(a.tela); x.n++; const pior = /^(linha|sai|rolagem|tapado)$/.test(a.regra) ? (a.v || 0) > (x.a.v || 0) : (a.v === undefined ? 99 : a.v) < (x.a.v === undefined ? 99 : x.a.v); if (pior) x.a = Object.assign({}, a, { foto: a.foto || x.a.foto }); });
    const l = Object.entries(g).map(([k, x]) => Object.assign(x, { k })), conta = q => l.filter(x => x.a.grav === q).length; console.log(`\n${tam}: ${r.telas} telas em ${r.seg} s. Graves ${conta('grave')}, médios ${conta('médio')}, leves ${conta('leve')}`); r.falhas.forEach(f => { ruim++; console.log('  FALHA ' + f); });
    ['grave', 'médio', 'leve'].forEach(q => { if (q === 'leve' && !process.env.TUDO) return; l.filter(x => x.a.grav === q).sort((a, b) => b.telas.size - a.telas.size).forEach(x => { const tol = TOLERADOS[x.k]; if (!tol) ruim++; console.log(`  ${tol ? 'aceito' : q}  ${x.k}  [${x.telas.size} ${x.telas.size === 1 ? 'tela' : 'telas'}, ex.: ${x.a.tela}]  ${x.a.medida}  "${x.a.texto}"${x.a.foto ? '  ' + x.a.foto : ''}`); }); });
    if (process.env.SAIDA) fs.writeFileSync(process.env.SAIDA, JSON.stringify(tudo));
  }
  process.exit(ruim ? 1 : 0);
})().catch(e => { console.error('FALHA:', e.stack.slice(0, 900)); process.exit(2); });
module.exports = { auditar, gravidade, TAMANHOS, LIMITES, ROSTOS };
