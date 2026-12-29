/* Joga a campanha pela interface, só com cliques e teclas, num Chromium de verdade. Precisa do pacote playwright; sem ele, avisa e sai.
   Uso: node testes/navegador.js [general] [largura] [altura] [toque]   Variáveis: FOTOS=pasta, URL=endereço, LUTAR=número de batalhas à mão, DIAS=limite */
'use strict';
let pw; try { pw = require('playwright'); } catch (e) { console.log('playwright não encontrado: teste de navegador pulado.'); process.exit(0); }
const path = require('path'), [, , general = 'odila', larg = 1280, alt = 720, toque] = process.argv, FOTOS = process.env.FOTOS, URL_ = process.env.URL || 'file://' + path.join(__dirname, '..', 'index.html'), LUTAR = +(process.env.LUTAR || 2), DIAS = +(process.env.DIAS || 60);

(async () => {
  const nav = await pw.chromium.launch(), ctx = await nav.newContext({ viewport: { width: +larg, height: +alt }, hasTouch: !!toque, isMobile: !!toque }), p = await ctx.newPage(), erros = [], vistos = {}; const t0 = Date.now();
  p.on('console', m => { if (/error|warning/.test(m.type())) erros.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => erros.push('exceção: ' + (e.stack || e))); p.on('requestfailed', r => erros.push('arquivo: ' + r.url()));
  const ms = t => p.waitForTimeout(t), foto = async n => { if (!FOTOS || vistos[n]) return; vistos[n] = 1; await ms(650); await p.screenshot({ path: path.join(FOTOS, n + '.png') }); }, clicar = (s, o) => p[toque ? 'tap' : 'click'](s, Object.assign({ timeout: 6000 }, o));
  await p.goto(URL_); await p.waitForFunction(() => window.JOGO && UI.tela_ && !document.getElementById('carga'), null, { timeout: 40000 });
  await foto('01-titulo'); await clicar('button:has-text("Nova campanha")'); await p.waitForSelector('.reg-n.aberta'); await foto('02-mundo'); await clicar('.reg-n.aberta'); await p.waitForSelector('.nova'); await ms(500);
  await p.evaluate(g => { const i = Object.keys(DADOS.GENERAIS).indexOf(g); document.querySelectorAll('.gen-op')[i].click(); }, general); await foto('03-general'); await p.evaluate(() => { const c = document.querySelector('.nova .marca input'); if (c && c.checked) c.click(); }); await clicar('[data-id=assumir]');
  await p.waitForSelector('.cena [data-id=seguir]'); await foto('04-abertura');
  await p.evaluate(() => { UI.pref.velocidade = 4; }); let lutas = 0, parado = 0, ultimo = '', recrutou = -1, obrou = -1, pediu = -1, fim = null;
  const estado = () => p.evaluate(() => { const c = JOGO.estado, t = UI.topo(); return { tela: UI.tela_ && UI.tela_.nome, topo: t ? t.el.className : '', dia: c.dia, conq: c.nos.filter(n => n.dono === 0).length, bat: BATALHA_UI.ativa, chefe: c.batalhas[0] ? c.batalhas[0].no === 13 && c.batalhas[0].tipo === 'assalto' : false, fim: c.fim, preso: (q => !!q && q.getAttribute('aria-disabled') === 'true')(document.querySelector('[data-id=dia]')) }; });
  for (let i = 0; i < 1500; i++) {
    const e = await estado(), ass = JSON.stringify(e); parado = ass === ultimo ? parado + 1 : 0; ultimo = ass; if (parado > 60) throw new Error('interface parada em ' + ass);
    if (e.tela === 'fim') { fim = e.fim; await ms(900); await foto('90-fim'); break; } if (e.dia > DIAS) { fim = { limite: true }; break; }
    if (e.tela === 'batalha') { const pos = await p.$('[data-id=comecar]'); if (pos) { await foto(e.chefe ? '80-chefe-formacao' : '20-formacao'); await ms(e.chefe ? 2500 : 0); await clicar('[data-id=comecar]').catch(() => {}); await ms(700); } else { const a = await p.evaluate(() => BATALHA_UI.auto); if (!a) { if (await p.evaluate(() => BATALHA_UI.livre)) { await foto(e.chefe ? '81-chefe-vez' : '21-vez'); await clicar('[data-id=b-auto]').catch(() => {}); } else await ms(150); } else { await ms(500); if (e.chefe && FOTOS) await foto('82-chefe-' + (i % 4)); parado = 0; } } continue; }
    const k = e.topo;
    if (/\bcena\b/.test(k)) { if (e.dia > 1) await foto('30-casa'); await clicar('.cena [data-id=seguir]').catch(() => {}); await ms(260); continue; }
    if (/\bpre\b/.test(k)) { await foto(e.chefe ? '79-pre-chefe' : '19-pre'); const mao = e.chefe || lutas < LUTAR; if (mao) lutas++; await clicar(`.pre [data-id=${mao ? 'lutar' : 'auto'}]`).catch(() => {}); await ms(mao ? 900 : 260); continue; }
    if (/\bresultado\b/.test(k)) { await foto(/\bder\b/.test(k) ? '41-derrota' : '40-vitoria'); await clicar('.resultado [data-id=aceitar]').catch(() => {}); await ms(260); continue; }
    if (/\bdecisao\b/.test(k)) { await clicar('.k-opcao:not([aria-disabled=true]) >> nth=0').catch(() => {}); await foto(await p.evaluate(() => '31-' + CAMPANHA.pendencia(JOGO.estado))); await clicar('.decisao [data-id=assinar]').catch(() => {}); await ms(260); continue; }
    if (/\bsegundo\b/.test(k)) { await foto('32-segundo'); await clicar('.segundo .k-cartao-rodape .k-botao >> nth=0').catch(() => {}); await ms(260); continue; }
    if (/\bsemana\b/.test(k)) { await foto('33-semana'); await clicar('.semana [data-id=seguir]').catch(() => {}); await ms(260); continue; }
    if (k) { await p.keyboard.press('Escape'); await ms(250); continue; }
    if (e.preso) { await ms(200); continue; }
    await p.evaluate(() => { const a = document.querySelector('.avancos [data-id=ate]'), x = document.querySelector('.mapa [data-id=fechar-lugar]'); if (x && a && !a.offsetParent) x.click(); }); // no telefone deitado, o painel do lugar cobre os botões de avançar
    await foto('10-mapa'); if (e.conq >= 5) await foto('11-mapa-meio'); if (e.conq >= 11) await foto('12-mapa-fim');
    if (obrou !== e.dia) { // obra: escolhe na lista, escolhe o terreno, constrói
      obrou = e.dia; const alvo = await p.evaluate(() => { const c = JOGO.estado, C = CAMPANHA; if (c.obra) return null; const pl = { forja: 4, mercado: 0, ermida: 6, torre: 8, estrebaria: 2, enfermaria: 7, grifos: 1 }, id = ['forja', 'mercado', 'ermida', 'estrebaria', 'torre', 'grifos', 'enfermaria'].find(x => !C.temPredio(c, x)); return id && !C.motivoObra(c, id) ? [id, pl[id]] : null; });
      if (alvo) { await clicar('[data-id=cidadela]'); await p.waitForSelector('.cidadela .obras'); await ms(250); await clicar(`[data-obra=${alvo[0]}]`); await clicar(`[data-slot="${alvo[1]}"]`); await foto('13-cidadela'); await clicar('[data-id=construir]'); await ms(150); if (e.dia > 12) await foto('14-cidadela-depois'); await p.keyboard.press('Escape'); await ms(260); continue; }
    }
    if (e.dia >= 5 && !vistos.recarga) { // recarregar a página no meio da campanha e continuar de onde parou
      vistos.recarga = 1; const antes = await p.evaluate(() => JSON.stringify(JOGO.estado)); await p.reload(); await p.waitForFunction(() => window.JOGO && UI.tela_ && !document.getElementById('carga'), null, { timeout: 40000 }); await clicar('[data-id=continuar]'); await p.waitForFunction(() => JOGO.estado && UI.tela_.nome === 'mapa', null, { timeout: 8000 });
      if (await p.evaluate(() => JSON.stringify(JOGO.estado)) !== antes) throw new Error('a campanha recarregada difere da salva'); await p.evaluate(() => { UI.pref.velocidade = 4; }); await ms(500); continue;
    }
    if (recrutou !== e.dia) { recrutou = e.dia; if (await p.evaluate(() => Object.keys(CAMPANHA.recrutarTudo(JOGO.estado, 0, true)).length > 0 && (CAMPANHA.temPredio(JOGO.estado, 'forja') || JOGO.estado.obra || JOGO.estado.dia % 7 > 3))) { await clicar('[data-id=recrutar]'); await p.waitForSelector('.recrutar'); await foto('15-recrutar'); await clicar('.recrutar [data-id=tudo]').catch(() => {}); await ms(200); await p.keyboard.press('Escape'); await ms(260); continue; } }
    if (pediu !== e.dia) { // Favor da Coroa e decretos, quando valem a pena
      pediu = e.dia; const q = await p.evaluate(() => { const c = JOGO.estado, C = CAMPANHA; if (c.moral < 30 && !C.motivoBencao(c, 'moral')) return ['bencaos', 'pedir-moral']; if (!C.motivoBencao(c, 'sentinelas')) return ['bencaos', 'pedir-sentinelas']; if (c.ouro > 450 && !C.decretoAtivo(c) && Object.keys(DADOS.DECRETOS).some(id => !C.motivoDecreto(c, id))) return ['decretos']; return null; });
      if (q) { await clicar(`[data-id=${q[0]}]`); await ms(250); if (q[1]) { await foto('17-pedidos'); await clicar(`[data-id=${q[1]}]`); await ms(200); await p.keyboard.press('Escape'); } else { await foto('34-decretos'); await clicar('.k-opcao:not([aria-disabled=true]) >> nth=0'); await clicar('.decisao [data-id=assinar]'); } await ms(300); continue; }
    }
    if (!vistos['16-exercitos'] && FOTOS && e.conq > 2) { await clicar('[data-id=exercitos]'); await foto('16-exercitos'); await p.keyboard.press('Escape'); await ms(260); await clicar('[data-id=bencaos]'); await foto('17-pedidos'); await p.keyboard.press('Escape'); await ms(260); }
    const no = await p.evaluate(() => { const c = JOGO.estado, C = CAMPANHA, ex = c.exercitos[0]; if (ex.rota.length || c.generais[ex.general].ferido) return -1; const inc = c.incursoes.find(x => x.no !== x.origem && C.valorDe(x.esq) < C.valorDe(ex.esq) * 0.9 && C.rotaAte(c, ex, x.no)); if (inc && inc.no !== ex.no) return inc.no; const l = c.nos.map((n, i) => i).filter(i => c.nos[i].dono === 1 && C.rotaAte(c, ex, i)).sort((a, b) => C.valorDe(c.nos[a].tropa) - C.valorDe(c.nos[b].tropa)); for (const i of l) { const s = BATALHA.simular(C.cfgHipotetica(c, 0, i), 10); if (s.vitoria >= (c.dia > 50 ? 0.6 : 0.85) && s.perdaMed < (c.dia > 50 ? 0.7 : 0.5)) return i; } return -1; });
    if (no >= 0) { await p.evaluate(n => document.querySelectorAll('.no')[n].click(), no); await ms(250); await foto('18-lugar'); const m = await p.$('[data-id=marchar]:not([aria-disabled=true])'); if (m) { await m.evaluate(b => b.click()); await ms(300); continue; } }
    await clicar(no < 0 && e.dia % 7 < 5 && !(await p.evaluate(() => JOGO.estado.exercitos[0].rota.length)) ? '[data-id=dia]' : '[data-id=ate]').catch(() => {}); await ms(200);
  }
  const s = await p.evaluate(() => ({ dia: JOGO.estado.dia, nos: JOGO.estado.nos.filter(n => n.dono === 0).length, bat: JOGO.estado.est.batalhas })); await nav.close();
  console.log(`${general} ${larg}x${alt}${toque ? ' toque' : ''}: dia ${s.dia}, ${s.nos}/14 lugares, ${s.bat} batalhas, ${fim ? fim.venceu ? 'vitória' : fim.limite ? 'limite de dias' : 'derrota' : 'sem fim'}, ${Math.round((Date.now() - t0) / 1000)} s, ${erros.length} erros de console`); erros.slice(0, 8).forEach(x => console.log('  ' + x)); process.exit(erros.length || !fim ? 1 : 0);
})().catch(e => { console.error('FALHA:', e.message.slice(0, 600)); process.exit(1); });
