/* Botões do mapa, num Chromium de verdade: com o exército longe, clicar em Hawkhar (e em cada lugar) não pode escrever um botão por cima do outro;
   e balão de fala nunca cobre a ficha aberta de um lugar. Caso obrigatório: erro visto pelo dono do jogo.
   Uso: node testes/botoes.js [tamanho ...]      sem tamanho, roda todos os de TAMANHOS */
'use strict';
let pw; try { pw = require('playwright'); } catch (e) { console.log('playwright não encontrado: teste de botões pulado.'); process.exit(0); }
const path = require('path'), assert = require('assert'), alvo = process.env.JOGO || path.join(__dirname, '..', 'index.html'), TAMANHOS = ['1240x818', '1366x650', '390x844', '1280x720', '844x390', '768x1024']; let certos = 0, falhas = 0;

/* Na página: cada botão à vista, só com a parte que as caixas de rolagem deixam ver, e cada pedaço de texto dele */
function olhar() {
  const corta = (r, e) => { const o = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let q = e.parentElement; q; q = q.parentElement) { const s = getComputedStyle(q); if (/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) { const c = q.getBoundingClientRect(); o.l = Math.max(o.l, c.left); o.t = Math.max(o.t, c.top); o.r = Math.min(o.r, c.right); o.b = Math.min(o.b, c.bottom); } } return o; };
  const some = e => { for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return true; } return false; }, nome = b => (b.dataset.id ? `[${b.dataset.id}] ` : '') + (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 40), ruins = [];
  const lista = [...document.querySelectorAll('button')].filter(b => !b.closest('.palco') && !b.closest('[inert]') && !some(b)).map(b => ({ b, r: corta(b.getBoundingClientRect(), b) })).filter(x => x.r.r - x.r.l > 2 && x.r.b - x.r.t > 2);
  lista.forEach(({ b }) => { const c = b.getBoundingClientRect(), w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (!n.data.trim() || some(n.parentElement) || n.parentElement.closest('.selo')) continue; const g = document.createRange(); g.selectNodeContents(n); [...g.getClientRects()].filter(r => r.width > 1).forEach(r => { if (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 2 || r.bottom > c.bottom + 2) ruins.push(`texto de ${nome(b)} sai do botão`); }); } });
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) { const a = lista[i], q = lista[j]; if (a.b.contains(q.b) || q.b.contains(a.b)) continue; const x = Math.min(a.r.r, q.r.r) - Math.max(a.r.l, q.r.l), y = Math.min(a.r.b, q.r.b) - Math.max(a.r.t, q.r.t); if (x > 2 && y > 2) ruins.push(`${nome(a.b)} por cima de ${nome(q.b)} (${Math.round(x)}x${Math.round(y)} px)`); }
  return { ruins: [...new Set(ruins)], botoes: lista.map(x => nome(x.b)) };
}
/* Quanto o balão cobre da ficha e da plaqueta de ordem, em px, só se os dois aparecem */
function coberto() { const e = document.querySelector('.falador'); if (!e) return -1; if (!e.classList.contains('ver')) return 0; const b = e.getBoundingClientRect(); return [...document.querySelectorAll('.no-cx.k-painel, .mapa .ordem')].reduce((t, q) => { const r = q.getBoundingClientRect(); return t + Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top)); }, 0); }

(async () => {
  const nav = await pw.chromium.launch(), erros = [], t0 = Date.now(), pedidos = process.argv.slice(2);
  for (const tam of pedidos.length ? pedidos : TAMANHOS) {
    const [w, h] = tam.split('x').map(Number), toque = Math.min(w, h) < 600 || w < 900, ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: toque, isMobile: toque }), p = await ctx.newPage(), ms = t => p.waitForTimeout(t), ev = (f, a) => p.evaluate(f, a); p.on('pageerror', e => erros.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    await p.goto('file://' + path.resolve(alvo)); await p.waitForFunction(() => window.JOGO && UI.tela_ && !document.getElementById('carga'), null, { timeout: 40000 });
    const monta = async (longe, dois) => { await ev(([l, d]) => { UI.fecharTudo(); document.querySelectorAll('.falador').forEach(e => e.remove()); const c = CAMPANHA.novo({ semente: 7, general: 'odila', dif: 'veterano', guia: false }); Object.assign(c, { ouro: 900, material: 80, nota: true, moldura: true, dia: 16, proxIncursao: 999, cartasUsadas: Object.keys(DADOS.CARTAS), portas: [1, 2, 3, 4, 5, 6] }); for (const i of [1, 2, 3, 4]) { c.nos[i].dono = 0; c.nos[i].tropa = []; c.nos[i].jaTomado = true; } if (d) { c.generais.caio = JSON.parse(JSON.stringify(c.generais.odila)); c.exercitos.push(Object.assign(JSON.parse(JSON.stringify(c.exercitos[0])), { general: 'caio', no: 2 })); } c.exercitos[0].no = l; JOGO.usar(c); }, [longe, dois]); await ms(700); };
    const clica = async n => { await ev(k => { MAPA.selecionar(null); MAPA.centrar(k, true); }, n); await ms(250); const [x, y] = await ev(k => { const r = MAPA.no(k).querySelector('.placa').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, n); await p[toque ? 'touchscreen' : 'mouse'][toque ? 'tap' : 'click'](x, y); await ms(600); };
    const limpo = async onde => { const r = await ev(olhar); assert.deepEqual(r.ruins, [], `${onde}: ${r.ruins.slice(0, 4).join('; ')}`); return r.botoes; };
    const caso = async (nome, f) => { try { await f(); certos++; } catch (e) { falhas++; console.log(`  FALHOU em ${tam}: ${nome}\n    ${String(e.message).split('\n').slice(0, 2).join(' ')}`); } };
    const ficha = () => ev(() => { const b = document.querySelector('.ordem.ver [data-id=ver-lugar]'); if (b && b.getBoundingClientRect().width && !document.querySelector('.mapa.ficha-aberta')) { b.click(); return true; } return false; });
    for (const dois of [false, true]) await caso(`exército longe${dois ? ', com o segundo' : ''}, clicar em Hawkhar`, async () => {
      await monta(4, dois); await clica(0); const b = await limpo('Hawkhar'); assert.ok(b.some(t => /\[marchar\]/.test(t)), 'faltou o botão de marchar: ' + b.join(', ')); if (await ficha()) { await ms(450); await limpo('Hawkhar, ficha aberta'); }
      const c = await ev(olhar); assert.ok(c.botoes.some(t => /Abrir Hawkhar|Abrir/.test(t)), 'faltou o botão de abrir Hawkhar: ' + c.botoes.join(', ')); });
    await caso('ordem dada, clicar de novo em Hawkhar', async () => { await monta(4); await ev(() => ORDENS.ordenar(0, 0)); await clica(0); await limpo('Hawkhar com ordem'); if (await ficha()) { await ms(450); await limpo('Hawkhar com ordem, ficha aberta'); } });
    await caso('exército em Hawkhar, clicar em cada lugar', async () => { await monta(0); for (let n = 0; n < await ev(() => DADOS.NOS.length); n++) { await clica(n); await limpo('lugar ' + n); if (await ficha()) { await ms(300); await limpo(`lugar ${n}, ficha aberta`); } } });
    await caso('balão de fala espera a ficha fechar', async () => {
      await monta(4); await clica(0); if (toque) { await ficha(); await ms(400); } await ev(() => TELAS.falar(DADOS.NARRADOR, DADOS.txt('notaMapa'))); await ms(700); assert.equal(await ev(coberto), 0, 'o balão cobre a ficha');
      await ev(() => MAPA.selecionar(null)); await ms(900); assert.ok(await ev(() => !!document.querySelector('.falador.ver')), 'o balão não apareceu depois de fechar a ficha'); await clica(0); if (toque) { await ficha(); await ms(500); } assert.ok(await ev(coberto) <= 0, 'o balão cobre a ficha aberta depois dele'); });
    await ctx.close();
  }
  await nav.close(); erros.slice(0, 6).forEach(e => console.log('  console: ' + e.slice(0, 300))); console.log(`Botões: ${certos} de ${certos + falhas} casos certos, ${erros.length} erros de console, ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(falhas || erros.length ? 1 : 0);
})().catch(e => { console.error('FALHA:', e.message.slice(0, 500)); process.exit(1); });
