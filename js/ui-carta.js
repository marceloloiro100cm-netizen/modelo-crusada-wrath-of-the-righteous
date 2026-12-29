/* Cenas das casas, decretos, conselhos, níveis, resumo da semana, antes e depois da batalha, fim. */
(function () {
  'use strict';
  const { h, ic, num, sinal, plural, botao, abrir, dicaHTML, arte } = UI, D = DADOS, C = CAMPANHA, B = BATALHA, U = D.UNIDADES, RC = D.RECURSOS;

  /* ---------- Cena: castelo pintado ao fundo, estandarte da casa, retrato do lorde e a fala sobre papel ---------- */
  TELAS.cena = o => {
    const k = D.CASAS[o.casa], im = p => UI.casa(o.casa, p);
    const p = abrir({ fixo: true, moldura: 'cena', cls: 'cena', veu: 'cheio', rotulo: k.sede, corpo: [
      h('img', { class: 'k-cena-fundo', src: im('castelo'), alt: k.sede, style: { '--foco': k.foco || '50% 40%' } }), h('figure', { class: 'k-estandarte cena-est' }, h('img', { src: im('bandeira'), alt: `Estandarte da casa ${k.nome}. ${k.lema}` })),
      h('div', { class: 'k-painel papel caixa' }, UI.moldura(im('rosto'), 'aliado', null, k.lorde),
        h('div', { class: 'caixa-t' }, h('p', { class: 'k-sub' }, o.rot), h('h2', { class: 'k-titulo' }, k.lorde), h('p', { class: 'k-fala' }, o.fala), o.texto ? h('p', { class: 'cena-p' }, o.texto) : null),
        h('div', { class: 'caixa-pe' }, h('div', { class: 'k-custos' }, o.ganhos), botao({ id: 'seguir', texto: o.botao || 'Continuar', cls: 'forte', som: o.som, acao: () => { p.fechar(); o.acao(); } })))] });
    return p;
  };
  TELAS.abertura = acao => { const id = D.AMBIENTE.abertura; TELAS.cena({ casa: id, rot: D.CASAS[id].sede, fala: D.CASAS[id].fala, texto: D.txt('abertura'), botao: D.txt('aberturaBotao'), som: 'trompa-batalha', acao }); };
  TELAS.casa = () => {
    const c = JOGO.estado, no = c.casas[0], n = D.NOS[no], k = D.CASAS[n.casa], comigo = c.exercitos.some(e => D.GENERAIS[e.general].casa === n.casa), g = [], ganho = (icone, t, dica) => g.push(UI.dica(UI.custo(icone, t, 'ganho'), dica));
    Object.entries(n.renda || {}).forEach(([r, v]) => ganho(RC[r].icone, `+${v} ${r === 'graca' ? 'a cada 3 dias' : 'por dia'}`, `${RC[r].nome}: renda de ${n.nome}`));
    if (n.recruta) ganho('recrutas', 'Recrutas na hora', `Tropas recrutadas entram na hora em ${n.nome}.`);
    Object.keys(D.EDIFICIOS).filter(e => D.EDIFICIOS[e].exigeNo === no).forEach(e => ganho(D.EDIFICIOS[e].icone, D.EDIFICIOS[e].nome, 'Nova obra disponível na cidadela.'));
    SOM.tocar('fanfarra', 0.7); TELAS.cena({ casa: n.casa, rot: D.txt('casaLibertada', { sede: k.sede, no: n.nome }), fala: comigo && k.seGeneral ? k.seGeneral : k.fala, ganhos: g, botao: D.txt('casaBotao'), acao: () => { C.verCasa(c); JOGO.salvar(); JOGO.assistir(() => MAPA.libertar(no)); } });
  };

  /* Efeitos de uma escolha viram fichas com ícone */
  function fichasEf(ef) {
    const TOM = { mais: 'ganho', menos: 'perda', neutro: '' }, r = [], f = (icone, t, cls, dica) => r.push(UI.dica(UI.custo(icone, t, TOM[cls]), dica)), pm = (k, v) => f(RC[k].icone, `${sinal(v)}${k === 'moral' ? ' de moral' : k === 'graca' ? ` de ${RC[k].nome}` : ''}`, v > 0 ? 'mais' : 'menos', `${sinal(v)} de ${RC[k].nome}`);
    ['ouro', 'material', 'graca', 'moral'].forEach(k => { if (ef[k]) pm(k, ef[k]); }); if (ef.ouroPct) f('ouro', `−${-ef.ouroPct}%`, 'menos', `Perde ${-ef.ouroPct}% do Ouro guardado`); if (ef.moralFixa) f('moral', `volta a ${ef.moralFixa}`, 'mais', `A moral volta a ${ef.moralFixa}`);
    if (ef.tropas) for (const t in ef.tropas) { const n = ef.tropas[t]; r.push(UI.dica(UI.custo('recrutas', `${sinal(n)} ${n === 1 || n === -1 ? U[t].um : U[t].nome}`, n > 0 ? 'ganho' : 'perda'), dicaHTML(`${sinal(n)} ${U[t].nome}`, n > 0 ? 'Entram no Exército I, ou na guarnição se não houver vaga.' : 'Saem do Exército I ou da guarnição.'))); }
    if (ef.atq) f('ataque', `+${ef.atq.v}, ${ef.atq.dias} dias`, 'mais', `+${ef.atq.v} de Ataque para todos os exércitos por ${ef.atq.dias} dias`); if (ef.def) f('defesa', `+${ef.def.v}, ${ef.def.dias} dias`, 'mais', `+${ef.def.v} de Defesa para todos os exércitos por ${ef.def.dias} dias`); if (ef.atqPerm) f('ataque', `+${ef.atqPerm} para sempre`, 'mais', `+${ef.atqPerm} de Ataque permanente`);
    if (ef.emboscada) f('espiar', 'Emboscada', 'mais', 'Na próxima batalha em campo, todos os inimigos agem por último na 1ª rodada'); if (ef.parar) f('esperar', plural(ef.parar, 'dia parado', 'dias parados'), 'menos', `O Exército I não marcha por ${plural(ef.parar, 'dia', 'dias')}`); if (ef.baixas) f('caveira', `−${ef.baixas}% do maior esquadrão`, 'menos', `O esquadrão mais valioso do Exército I perde ${ef.baixas}%`);
    if (ef.revelar) f('espiar', `revela ${ef.revelar} guarnições`, 'mais', `Mostra a composição exata de ${ef.revelar} guarnições`); if (ef.obraMetade) f('materiais', 'metade na próxima obra', 'mais', 'A próxima obra custa metade do Material'); if (ef.cavMais) f('cavalaria', `+${ef.cavMais}% na próxima leva`, 'mais', `+${ef.cavMais}% de ${U.cav.nome} na próxima semana`);
    if (ef.vigorMax) f('energia', `+${ef.vigorMax} máximo`, 'mais', `+${ef.vigorMax} de Vigor máximo para os generais, para sempre`); if (ef.vigor) f('energia', `+${ef.vigor}`, 'mais', `+${ef.vigor} de Vigor`); if (ef.incursaoMaior) f('cerco', `incursão +${ef.incursaoMaior}%`, 'menos', `A próxima incursão será ${ef.incursaoMaior}% maior`);
    if (!r.length) f('cancelar', 'nada muda', 'neutro', 'Sem efeito imediato'); return r;
  }
  const figura = (a, alt) => { const src = arte(a); return src ? h('div', { class: 'k-cartao-arte', style: { '--foco': /-lorde$/.test(a) ? '50% 6%' : '50% 40%', '--alt': (alt || 190) + 'px' } }, h('img', { src, alt: '' })) : null; };
  const carta = o => abrir(Object.assign({ fixo: true, moldura: 'cartao', veu: 'escuro' }, o, { cls: `carta ${o.cls || ''}` }));

  /* Carta de decisão: escolhe uma linha, depois assina. Decretos, conselhos e níveis usam a mesma folha */
  function decisao(o) {
    let sel = -1, feito = false; o.fechar = () => p.fechar(); const ops = h('div', { class: 'k-opcoes', role: 'radiogroup', 'aria-label': 'Escolhas', onkeydown: e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...ops.children], i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); } }), pe = h('div', { class: 'pe-carta' });
    const assinar = i => { if (feito) return; feito = true; SOM.tocar(o.som || 'ouro', 0.5); p.fechar(); o.acao(i); };
    const pintar = () => {
      ops.replaceChildren(...o.opcoes.map((x, i) => { const b = h('button', { type: 'button', class: 'k-opcao', 'data-foco': i, role: 'radio', 'aria-checked': String(sel === i), 'data-op': i, onclick: () => { if (x.motivo) { SOM.tocar('erro-golpe', 0.5); return; } sel = i; SOM.tocar('selecionar', 0.5); pintar(); }, ondblclick: () => { if (!x.motivo) assinar(i); } }, h('span', { class: 'op-n' }, x.icone ? ic(x.icone) : null, x.nome), x.texto ? h('span', { class: 'op-t' }, x.texto) : null, x.efeitos ? h('span', { class: 'k-custos' }, x.efeitos) : null, x.nota ? h('span', { class: 'op-t' }, x.nota) : null, x.motivo ? h('small', {}, x.motivo) : null); if (x.motivo) b.setAttribute('aria-disabled', 'true'); return b; }));
      if (sel >= 0) ops.children[sel].focus({ preventScroll: true });
      pe.replaceChildren(...(o.solta ? [botao({ id: 'depois', texto: 'Agora não', acao: () => p.fechar() })] : []), botao({ id: 'assinar', texto: o.botao || 'Confirmar', cls: 'forte', motivo: sel < 0 ? 'Escolha uma das linhas.' : null, som: 'clique', acao: () => assinar(sel) }));
    }; pintar();
    const p = carta({ rotulo: o.titulo, fixo: !o.solta, cls: `decisao ${o.arte ? 'com-arte' : ''} ${o.cls || ''}`, corpo: [o.arte ? figura(o.arte, o.alt) : null, h('div', { class: 'carta-t' }, o.rot ? h('p', { class: 'k-sub' }, o.rot) : null, h('h2', { class: 'k-titulo' }, o.titulo), h('hr', { class: 'k-divisor' }), o.texto ? h('p', {}, o.texto) : null, ops)], pe: [pe] }); return p;
  }
  TELAS.carta = () => {
    const c = JOGO.estado, k = D.CARTAS[c.carta]; SOM.tocar('bau', 0.6);
    decisao({ arte: k.arte, titulo: k.titulo, texto: k.texto, botao: 'Selar a decisão', opcoes: k.opcoes.map((o, i) => ({ nome: o.nome, efeitos: fichasEf(o.ef), nota: o.tardio ? 'Terá consequências.' : null, motivo: C.motivoOpcao(c, i) })), acao: i => { const ev = C.decidirCarta(c, i); if (!ev) return; JOGO.mudou(); JOGO.assistir(() => MAPA.animar(ev)); } });
  };
  /* Decretos: um por vez, à escolha do jogador */
  TELAS.decretos = () => {
    const c = JOGO.estado, at = C.decretoAtivo(c);
    decisao({ solta: true, cls: 'decretos', rot: at ? `Em vigor: ${at.d.nome}, por mais ${plural(at.dias, 'dia', 'dias')}` : 'Um por vez', titulo: 'Decretos', botao: 'Assinar o decreto', som: 'fanfarra', opcoes: Object.entries(D.DECRETOS).map(([id, d]) => ({ id, icone: d.icone, nome: d.nome, texto: d.texto, efeitos: Object.entries(d.custo).map(([r, v]) => UI.dica(UI.custo(RC[r].icone, `−${v}${r === 'moral' ? ' de moral' : ''}`, c[r] < v ? 'perda' : ''), `Custa ${v} de ${RC[r].nome}`)).concat(UI.custo('calendario', plural(d.dias, 'dia', 'dias'))), motivo: C.motivoDecreto(c, id) })), acao: i => { C.decretar(c, Object.keys(D.DECRETOS)[i]); JOGO.mudou(); } });
  };
  TELAS.conselho = () => { const c = JOGO.estado, k = D.CONSELHOS[c.conselhoPendente]; decisao({ arte: k.arte, rot: 'Conselho', titulo: k.titulo, texto: 'Uma escolha, para sempre.', botao: 'Decidir', som: 'fanfarra', opcoes: k.opcoes, acao: i => { C.escolherConselho(c, k.opcoes[i].id); JOGO.mudou(); JOGO.seguir(); } }); };
  TELAS.nivel = () => { const c = JOGO.estado, p = C.melhoriaPendente(c), g = D.GENERAIS[p.general], v = D.NIVEIS.vagas; decisao({ arte: `casas/${g.casa}-lorde`, alt: 210, rot: `Nível ${p.nivel}`, titulo: g.nome, texto: `+1 de Ataque e +1 de Defesa para o exército.${v[p.nivel - 1] > v[p.nivel - 2] ? ' Abre mais uma vaga de esquadrão.' : ''} Escolha uma melhoria:`, botao: 'Aprender', som: 'fanfarra', opcoes: p.opcoes, acao: i => { C.escolherMelhoria(c, i); JOGO.mudou(); JOGO.seguir(); } }); };
  TELAS.segundo = () => {
    const c = JOGO.estado, ids = Object.keys(D.GENERAIS).filter(id => !c.generais[id]);
    const p = abrir({ fixo: true, moldura: 'noite', veu: 'escuro', cls: 'segundo', titulo: D.txt('segundoTitulo'), corpo: [h('p', { class: 'texto' }, D.txt('segundoTexto')), h('div', { class: 'dupla' }, ids.map(id => { const g = D.GENERAIS[id]; return h('article', { class: 'k-cartao ginkgo' }, figura(`casas/${g.casa}-lorde`, 180), h('div', { class: 'sobre-arte' }, h('span', { class: 'k-placa' }, g.nome)), h('p', { class: 'k-sub' }, g.titulo), h('p', { class: 'lema' }, g.lema), h('p', {}, h('b', {}, `${g.passiva.nome}. `), g.passiva.texto), h('div', { class: 'k-cartao-rodape' }, botao({ id: 'dar-' + id, texto: 'Dar o comando', som: 'fanfarra', acao: () => { p.fechar(); C.escolherSegundo(c, id); JOGO.mudou(); JOGO.seguir(); } }))); }))] });
  };

  TELAS.semana = ev => {
    const c = JOGO.estado, r = C.renda(c), tr = Object.entries(ev.novos);
    const p = carta({ rotulo: 'Nova semana', cls: 'semana', corpo: h('div', { class: 'carta-t' }, h('p', { class: 'k-sub' }, `Dia ${c.dia}`), h('h2', { class: 'k-titulo' }, `Semana ${ev.n}`), h('hr', { class: 'k-divisor' }), h('p', {}, tr.length ? 'Novos recrutas se apresentam nos pátios:' : 'Nenhum recruta novo.'), h('div', { class: 'tropas-n' }, tr.map(([t, n]) => UI.dica(h('span', { class: 'tropa-n' }, UI.contado(t, `+${n}`), h('small', {}, U[t].nome)), () => UI.fichaUnidade(t)))), h('div', { class: 'k-custos centro' }, UI.dica(UI.custo('ouro', `+${num(r.ouro)} por dia`, 'ganho'), 'Renda de Ouro'), UI.dica(UI.custo('materiais', `+${num(r.material)} por dia`, 'ganho'), 'Renda de Material'), ev.n <= D.REGRAS.semanasCresce ? UI.dica(UI.custo('cerco', `guarnições +${Math.round(C.dif(c).crescimento * 100)}%`, 'perda'), 'A horda também recebe reforços a cada semana.') : null)),
      pe: [botao({ texto: 'Recrutar', acao: () => { delete c.resumo; p.fechar(); JOGO.mudou(); JOGO.seguir(); TELAS.recrutar(); } }), botao({ id: 'seguir', texto: 'Continuar', cls: 'forte', acao: () => { delete c.resumo; p.fechar(); JOGO.mudou(); JOGO.seguir(); } })] });
  };

  /* ---------- Antes da batalha ---------- */
  const lista = esq => h('div', { class: 'tropas-n' }, esq.map(e => UI.dica(h('span', { class: 'tropa-n' }, UI.contado(e[0], e[1]), h('small', {}, e[2] && e[2].origem === 'milicia' ? 'Milícia' : U[e[0]].nome)), () => UI.fichaUnidade(e[0]))));
  /* Casas Unidas: variedade de tropas vira moral de combate */
  const uniaoEl = u => UI.dica(h('p', { class: `nota uniao ${u.v > 0 ? 'ganho' : u.v < 0 ? 'perda' : ''}` }, ic('moral'), u.v > 0 ? 'Casas Unidas: +1 de moral' : u.v < 0 ? 'Casas divididas: −1 de moral' : `Casas Unidas: ${u.tipos} de ${D.REGRAS.uniao.muitos} tipos`), dicaHTML('Casas Unidas', `Com ${D.REGRAS.uniao.muitos} ou mais tipos de tropa, o exército luta com +1 de moral. Com ${D.REGRAS.uniao.poucos} ou menos, da ${D.REGIOES[D.REGRAS.uniao.regiao].nome} em diante, luta com −1.`, [['Tipos agora', u.tipos]])); TELAS.uniaoEl = uniaoEl;
  const veredito = s => s.vitoria >= 0.7 && s.perdaMed > 0.4 ? ['Vitória custosa', 'medio'] : s.vitoria >= 0.95 ? ['Vitória provável', 'bom'] : s.vitoria >= 0.7 ? ['Vitória possível', 'bom'] : s.vitoria >= 0.4 ? ['Resultado incerto', 'medio'] : s.vitoria > 0.05 ? ['Derrota provável', 'ruim'] : ['Derrota quase certa', 'ruim'];
  TELAS.preBatalha = () => {
    const c = JOGO.estado, q = c.batalhas[0], cfg = C.cfgBatalha(c), n = D.NOS[q.no], s = B.simular(cfg, 20), v = veredito(s), g = cfg.lados[0].general, fa = cfg.lados[1].atq, fd = cfg.lados[1].def, fu = fa ? `${D.txt('furia')}: +${fa} de Ataque${fd ? `, +${fd} de Defesa` : ''}` : '', un = cfg.lados[0].uniao, inim = cfg.lados[1].esq, chefe = inim.find(e => U[e[0]].chefe), pct = x => Math.round(x * 100), pintura = n.casa && q.tipo !== 'incursao' ? UI.casa(n.casa, 'castelo') : UI.fundoDe(q.no);
    const cm = cfg.comandante !== null && cfg.comandante !== undefined ? D.COMANDANTES[cfg.comandante] : null;
    const lado = (cls, foto, nome, sub, esq, mais) => h('section', { class: cls }, foto, h('h3', { class: 'k-titulo' }, nome), sub, mais || null, lista(esq));
    const p = abrir({ fixo: true, cls: 'pre', veu: 'escuro', rotulo: 'Batalha', corpo: [h('div', { class: 'pre-fundo', style: { backgroundImage: `url(${pintura})` } }), h('header', { class: 'pre-topo' }, h('p', { class: 'k-sub' }, { assalto: 'Assalto', incursao: 'Incursão interceptada', capital: 'Defesa da capital' }[q.tipo]), h('h2', { class: 'k-titulo' }, n.nome)),
      h('div', { class: 'pre-lados' }, lado('vig', UI.moldura(g ? UI.retratoGeneral(g.id) : UI.casa(D.AMBIENTE.abertura, 'rosto'), 'aliado', null, ''), g ? D.GENERAIS[g.id].nome : 'Guarnição', g ? UI.barra(g.vigor, g.vigorMax, 'vigor', `Vigor ${g.vigor} / ${g.vigorMax}`) : h('p', { class: 'nota' }, 'Sem general em campo'), cfg.lados[0].esq, uniaoEl(un)), h('div', { class: 'versus' }, ic('combate')),
        lado('breu', UI.retrato(cm ? cm.tipo : (chefe || inim.slice().sort((a, b) => U[b[0]].ouro - U[a[0]].ouro)[0])[0], 'redondo'), cm ? cm.nome : chefe ? U[chefe[0]].nome : D.AMBIENTE.inimigo, cm ? UI.dica(h('p', { class: 'nota perda' }, cm.passiva), dicaHTML(cm.passiva, cm.texto, null, fu)) : fu ? UI.dica(h('p', { class: 'furia perda' }, ic('demonio'), D.txt('furia')), dicaHTML(fu, D.txt('furiaDica'))) : h('p', { class: 'nota' }, plural(inim.length, 'esquadrão', 'esquadrões')), inim)),
      UI.dica(h('div', { class: `veredito ${v[1]}` }, h('b', {}, v[0]), h('span', {}, s.vitoria > 0 ? pct(s.perdaMin) === pct(s.perdaMax) ? `Perdas por volta de ${pct(s.perdaMed)}%, antes dos curativos` : `Perdas de ${pct(s.perdaMin)} a ${pct(s.perdaMax)}%, antes dos curativos` : 'Nenhuma simulação venceu')), dicaHTML('20 batalhas simuladas', 'Mesmas regras, mesma sorte e mesma inteligência do combate automático. Jogando bem, dá para fazer melhor.', [['Vitórias', `${Math.round(s.vitoria * 20)} de 20`], ['Duração média', `${s.rodadas.toFixed(1).replace('.', ',')} rodadas`]]))],
      pe: [botao({ id: 'evitar', texto: 'Voltar', motivo: C.motivoEvitar(c), dicaTitulo: 'Voltar sem lutar', dica: 'O exército retorna ao lugar anterior. Nada se perde além do dia.', acao: () => { p.fechar(); C.evitarBatalha(c); JOGO.mudou(); JOGO.seguir(); } }), botao({ id: 'auto', texto: 'Automático', dicaTitulo: 'Combate automático', dica: 'Resolve na hora com a mesma inteligência. Se não gostar do resultado, ainda pode lutar à mão.', acao: () => { p.fechar(); automatico(cfg); } }), botao({ id: 'lutar', texto: 'Lutar', icone: 'combate', cls: 'forte', som: 'trompa-batalha', acao: () => { p.fechar(); UI.transicao(() => JOGO.abrirBatalha(cfg)); } })] });
  };
  function automatico(cfg) {
    const b = B.resolver(B.criar(cfg)), copia = JSON.parse(JSON.stringify(JOGO.estado)), rel = C.concluirBatalha(copia, b);
    TELAS.resultado(rel, { aceitar: () => { Object.keys(JOGO.estado).forEach(k => { delete JOGO.estado[k]; }); Object.assign(JOGO.estado, copia); JOGO.depoisBatalha(rel); }, manual: () => UI.transicao(() => JOGO.abrirBatalha(cfg)) });
  }

  /* ---------- Depois da batalha ---------- */
  TELAS.resultado = (rel, o) => {
    const n = D.NOS[rel.no], v = rel.venceu, tit = v ? 'Vitória' : rel.recuo ? 'Retirada' : 'Derrota'; SOM.tocar(v ? 'trompa-vitoria' : 'derrota', 0.8);
    const sq = Object.entries(rel.saque).filter(x => x[1]), sub = { assalto: v ? D.txt('tomado', { no: n.nome }) : `${n.nome} resiste.`, incursao: v ? 'A incursão foi destruída.' : 'A incursão segue adiante.', capital: v ? D.txt('capitalResiste') : '' }[rel.tipo];
    const caidos = rel.esq.reduce((t, e) => t + e.perdeu, 0), volta = rel.esq.reduce((t, e) => t + e.volta, 0), mort = rel.inim.reduce((t, e) => t + e.perdeu, 0);
    const ganho = (icone, t, bom, dica) => UI.dica(UI.custo(icone, t, bom ? 'ganho' : 'perda'), dica);
    const wyrm = v && rel.no === D.NOS.length - 1 && rel.tipo === 'assalto', nEsq = rel.esq.length;
    const p = carta({ cls: `resultado ${v ? 'vit' : 'der'} ${nEsq > 4 ? 'cheia' : ''} ${wyrm ? 'wyrm com-arte' : ''}`, rotulo: tit, corpo: [wyrm ? h('div', { class: 'k-cartao-arte wyrm-arte', style: { '--alt': '190px' } }, h('img', { src: arte('terrain/batalha-covil'), alt: '' }), UI.spriteEl(UI.folhaDe('ara'), 165)) : null, h('div', { class: 'carta-t' }, h('header', { class: 'res-topo' }, wyrm ? null : h('span', { class: `k-selo ${v ? 'vitoria' : 'derrota'}` }), h('h2', { class: 'k-titulo' }, wyrm ? D.txt('wyrmFoge') : tit), h('p', {}, `${wyrm ? D.txt('wyrmFogeTexto') : sub} ${plural(rel.rodadas, 'rodada', 'rodadas')}, ${plural(mort, 'inimigo abatido', 'inimigos abatidos')}.`)), h('hr', { class: 'k-divisor' }),
      h('div', { class: 'res-esq' }, rel.esq.map(e => h('div', { class: 'res-l' }, UI.retrato(e.tipo), h('div', { class: 'res-t' }, h('b', {}, e.origem === 'milicia' ? 'Milícia' : U[e.tipo].nome), h('span', { class: 'k-barra fina res-b', style: { '--v': e.fica / e.antes, '--w': (e.fica - e.volta) / e.antes } }, h('i', {}))), UI.dica(h('span', { class: 'res-n' }, h('b', {}, num(e.fica)), e.perdeu ? h('small', {}, `${num(e.perdeu)} ${e.perdeu === 1 ? 'caiu' : 'caíram'}${e.volta ? `, ${num(e.volta)} ${e.volta === 1 ? 'volta' : 'voltam'}` : ''}`) : h('small', {}, 'sem baixas')), dicaHTML(U[e.tipo].nome, `${num(e.antes)} em campo, ${num(e.perdeu)} ${e.perdeu === 1 ? 'caiu' : 'caíram'}, ${num(e.volta)} ${e.volta === 1 ? 'recuperado' : 'recuperados'}.`))))),
      h('div', { class: 'k-custos centro' }, sq.map(([k, x]) => ganho(RC[k].icone, `+${num(x)}`, true, `Saque: ${num(x)} de ${RC[k].nome}`)), rel.moral ? ganho('moral', `${sinal(rel.moral)} de moral`, rel.moral > 0, 'Moral da campanha') : null, rel.xp ? ganho('experiencia', `+${num(rel.xp)}`, true, 'Experiência do general') : null, caidos ? UI.dica(UI.custo('hospital', `${num(volta)} de ${num(caidos)}`), dicaHTML('Baixas recuperadas', '', rel.taxa.itens.map(x => [x[0], x[1] + '%']))) : null))],
      pe: [o.manual ? botao({ id: 'manual', texto: 'Lutar à mão', dica: 'Descarta este resultado e joga a mesma batalha. Só uma vez.', acao: () => { p.fechar(); o.manual(); } }) : null, botao({ id: 'aceitar', texto: 'Continuar', cls: 'forte', acao: () => { p.fechar(); o.aceitar(); } })].filter(Boolean) });
  };

  /* ---------- Fim ---------- */
  TELAS.fim = () => {
    const c = JOGO.estado, v = c.fim.venceu, bl = C.balanco(c), k = v ? 'vitoria' : c.fim.motivo === 'moral' ? 'derrotaMoral' : 'derrotaCapital', cv = h('canvas', { class: 'brasas' }), e = c.est, A = D.AMBIENTE; JOGO.apagarAuto();
    const st = [['Dias', num(bl.dias)], ['Lugares tomados', `${bl.nos} de ${bl.total}`], ['Batalhas vencidas', `${e.vitorias} de ${e.batalhas}`], ['Incursões destruídas', num(e.incursoes)], ['Inimigos abatidos', num(e.abatidos)], ['Soldados perdidos', num(e.baixas)], ['Salvos nos curativos', num(e.recuperados)], ['Recrutas alistados', num(e.recrutas)]];
    const el = h('section', { class: `k-cena ${v ? 'fim-v' : 'fim-d'}` }, h('img', { class: 'k-cena-fundo', src: arte(v ? A.pinturaVitoria : A.pinturaDerrota), alt: '' }), cv, h('article', { class: 'k-cartao medio fim-cx' }, h('div', { class: 'carta-t' }, h('header', { class: 'res-topo' }, h('span', { class: `k-selo ${v ? 'vitoria' : 'derrota'}` }), h('p', { class: 'k-sub' }, `${D.GENERAIS[c.exercitos[0].general].nome}, ${D.DIFICULDADES[c.dif].nome}`), h('h1', { class: 'k-titulo' }, D.txt(k))), h('p', { class: 'fim-t' }, D.txt(k + 'Texto')), h('hr', { class: 'k-divisor' }), h('p', { class: 'fim-tit' }, 'Seu nome nos registros: ', h('b', {}, bl.titulo)), h('dl', { class: 'fichas' }, st.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), e.escolhas.length ? h('details', {}, h('summary', {}, 'Suas escolhas'), h('ul', {}, e.escolhas.map(x => h('li', {}, x)))) : null, h('div', { class: 'k-cartao-rodape' }, botao({ texto: 'Nova campanha', acao: () => UI.transicao(() => TELAS.mundo()) }), botao({ texto: 'Voltar ao título', cls: 'forte', acao: () => UI.transicao(() => TELAS.titulo()) })))));
    UI.tela('fim', el); TELAS.brasas(cv, { max: 70, roxo: v ? 0 : 0.3 }); SOM.tema(null); SOM.tocar(v ? 'vitoria' : 'derrota', 0.9);
  };
})();
