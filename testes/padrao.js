/* Um jogo só: abre o mapa de TODAS as aventuras disponíveis e confere que a tela é a mesma (docs/PADRAO-VISUAL.md). Aventura nova entra sozinha na lista.
   Uso: node testes/padrao.js */
'use strict';
let pw; try { pw = require('playwright'); } catch (e) { console.log('pulado: falta o playwright'); process.exit(0); }
const assert = require('assert'), fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '..'); let ok = 0, n = 0;
const caso = async (t, f) => { n++; try { await f(); ok++; } catch (e) { console.log('ERRO  ' + t + '\n  ' + String(e.message).split('\n').slice(0, 14).join('\n  ')); } };
(async () => {
  const lidos = fs.readdirSync(path.join(RAIZ, 'campanhas')).filter(d => fs.existsSync(path.join(RAIZ, 'campanhas', d, 'manifesto.js')));
  await caso('pacote de campanha não traz estilo próprio', () => { const ruim = []; const ve = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) return ve(p); if (/\.(css|scss|html)$/.test(e.name)) ruim.push(p); if (/\.js$/.test(e.name) && /createElement\(|\.style\.|<style/.test(fs.readFileSync(p, 'utf8'))) ruim.push(p + ' desenha tela'); }); lidos.forEach(d => ve(path.join(RAIZ, 'campanhas', d))); assert.deepEqual(ruim, []); });
  const nav = await pw.chromium.launch(), erros = [], fichas = {};
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    for (const id of lidos) {
      const cel = w < 700, p = await nav.newPage({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel }); p.on('pageerror', e => erros.push(id + ': ' + e.message)); await p.goto('file://' + path.join(RAIZ, 'index.html')); await p.waitForFunction(() => window.JOGO && UI.tela_ && !document.getElementById('carga'), null, { timeout: 40000 });
      if (!await p.evaluate(async i => { try { await JOGO.escolher(i); return DADOS.MANIFESTO.situacao !== 'em-breve'; } catch (e) { return false; } }, id)) { await p.close(); continue; }
      await p.evaluate(() => { const g = Object.keys(DADOS.GENERAIS).find(k => DADOS.GENERAIS[k] && !DADOS.GENERAIS[k].depois), c = CAMPANHA.novo({ general: g, semente: 9 }); c.fila = []; c.guia = -1; JOGO.usar(c); }); await p.waitForSelector('.mapa .avancos .k-botao'); await p.waitForTimeout(700);
      await p.evaluate(() => { if (!document.querySelector('.no-cx.ver')) { const c = JOGO.estado; if (window.FRENTE) FRENTE_UI.tocarLugar(c.exercitos[0].em); else MAPA.selecionar(c.exercitos[0].no); } }); await p.waitForTimeout(400);
      fichas[`${w} ${id}`] = await p.evaluate(() => {
        const q = s => document.querySelector('.mapa ' + s), est = (s, l) => { const e = q(s); if (!e) return 'falta ' + s; const c = getComputedStyle(e); return Object.fromEntries(l.map(k => [k, c[k]])); }, caixa = ['backgroundColor', 'backgroundImage', 'borderImageSource', 'color', 'fontFamily'], letra = ['color', 'fontFamily', 'fontWeight'];
        const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, dentro = e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; };
        return { ordem: [...document.querySelector('.mapa').children].map(e => e.classList[0]).filter(c => ['barra', 'esq', 'dir', 'zoom'].includes(c)),
          partes: ['.barra.k-hud.cantos .k-recursos', '.barra .dia', '.barra .menu', '.esq .exercitos .ex-card', '.esq .atalhos .atalho', '.dir .objetivo-cx .objetivo', '.dir .no-cx .no-topo', '.dir .avancos'].filter(s => !q(s)),
          menu: [...document.querySelectorAll('.barra .menu .k-botao')].map(b => b.getAttribute('aria-label')), tempo: [...document.querySelectorAll('.avancos .k-botao')].map(b => b.dataset.id + (b.classList.contains('primario') ? ' roxo' : '')),
          semNome: [...document.querySelectorAll('.k-recurso')].filter(e => !e.querySelector('small') || !e.querySelector('small').textContent.trim()).length + [...document.querySelectorAll('.atalhos .k-botao')].filter(e => !e.querySelector('.bt-t')).length,
          fora: [...document.querySelectorAll('.barra .k-recurso, .barra .menu .k-botao, .atalhos .k-botao, .avancos .k-botao, .no-topo .k-titulo, .no-cx .k-aba')].filter(e => vis(e) && !dentro(e)).map(e => e.textContent.trim() || e.getAttribute('aria-label')),
          cortado: [...document.querySelectorAll('.no-cx .k-abas, .barra .k-recursos')].filter(e => e.scrollWidth > e.clientWidth + 2).map(e => e.className),
          estilos: { barra: est('.barra', caixa), exercito: est('.ex-card.sel', caixa), objetivo: est('.objetivo-cx', caixa), ficha: est('.no-cx', caixa), titulo: est('.no-topo .k-titulo', letra), roxo: est('.avancos .primario', caixa), escuro: est('.atalhos .k-botao', caixa), redondo: est('.menu .k-botao', caixa), numero: est('.k-recurso b', letra), data: est('.dia b', letra), nome: est('.ex-inf b', letra) } };
      }); await p.close();
    }
    const ids = Object.keys(fichas).filter(k => k.startsWith(w + ' ')), base = fichas[ids.find(k => /marcha-de-ferro/.test(k))];
    for (const k of ids) {
      const f = fichas[k]; await caso(`${k}: tem todas as partes, na ordem do tutorial`, () => { assert.deepEqual(f.partes, []); assert.deepEqual(f.ordem, base.ordem); assert.deepEqual(f.menu, ['Diário', 'Ajuda', 'Menu']); });
      await caso(`${k}: encerrar o tempo é o único botão roxo do grupo`, () => assert.deepEqual(f.tempo, ['dia roxo', 'ate']));
      await caso(`${k}: número e tela sempre com nome escrito, nada cortado nem fora da janela`, () => { assert.equal(f.semNome, 0); assert.deepEqual(f.fora, []); assert.deepEqual(f.cortado, []); });
      await caso(`${k}: mesmas cores, molduras e letras do tutorial`, () => assert.deepEqual(f.estilos, base.estilos));
    }
  }
  await nav.close(); erros.forEach(e => console.log('ERRO de página ', e)); console.log(`Padrão visual: ${ok} de ${n} casos certos, ${lidos.length} aventuras, ${erros.length} erros de página`); process.exit(ok === n && !erros.length ? 0 : 1);
})();
