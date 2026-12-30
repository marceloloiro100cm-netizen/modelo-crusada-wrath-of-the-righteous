/* Inicialização, navegação, tempo, salvar e carregar.
   Cada campanha tem as suas vagas: "<id>:auto", "<id>:1" a "<id>:3". O que é do jogo inteiro fica em "guerras-cormyrianas:pref" e "guerras-cormyrianas:campanha" (a última jogada).
   Salvamento = estado do motor, que leva "campanha" e "pacote" (a versão), mais "ficha", o resumo que a lista mostra sem carregar a campanha. */
(function () {
  'use strict';
  const D = DADOS, C = CAMPANHA, B = BATALHA, CP = CAMPANHAS, GERAL = 'guerras-cormyrianas:', chave = (v, id) => (id || JOGOS.atual) + ':' + v; let armazem = null, ocupado = false;
  try { const k = GERAL + 'teste'; localStorage.setItem(k, '1'); localStorage.removeItem(k); armazem = localStorage; } catch (e) { armazem = null; }
  const memoria = {}, le = k => { if (memoria[k] !== undefined) return memoria[k]; try { return armazem ? armazem.getItem(k) : null; } catch (e) { return null; } }; // o que está na memória é sempre o mais novo
  let avisou = false; const avisar = () => { if (avisou || !UI.tela_ || UI.tela_.nome === 'titulo') return; avisou = true; UI.aviso(armazem ? 'O navegador está sem espaço para salvar. A campanha segue nesta aba, mas se perde ao fechar.' : 'Este navegador não deixa salvar. A campanha se perde ao fechar a aba.', 'alerta', 'mau'); };
  const grava = (k, v) => { memoria[k] = v; try { if (armazem) { armazem.setItem(k, v); return true; } } catch (e) { /* avisa abaixo */ } if (!k.startsWith(GERAL)) avisar(); return false; };
  /* Quem quiser saber o que acontece no jogo (conta, conquistas) escuta aqui: JOGO.ouvir('fim', f). Momentos: campanha, novo, salvar, apagar, fim */
  const ouvintes = {}, avisa = (quando, x) => (ouvintes[quando] || []).forEach(f => { try { f(x); } catch (e) { console.error(e); } });
  const VAGAS = ['auto', '1', '2', '3'], cru = (v, id) => { try { return JSON.parse(le(chave(v, id)) || 'null'); } catch (e) { return null; } };

  const JOGO = window.JOGO = {
    estado: null, batalha: null,
    podeSalvar: () => !!armazem,
    /* O estado salvo numa vaga da campanha da vez, pronto para jogar, ou null */
    lerVaga(v) { try { const c = cru(v); if (c) delete c.ficha; return C.restaurar(c); } catch (e) { return null; } },
    /* O que a lista mostra: { general, data, dif, lugares }. Serve a qualquer campanha, mesmo sem os arquivos dela */
    ficha: c => { const b = C.balanco(c); return { general: D.GENERAIS[c.exercitos[0].general].nome, data: C.nomeData(C.dataDe(c)), dif: D.DIFICULDADES[c.dif].nome, lugares: `${b.nos} de ${b.total}` }; },
    /* Vagas ocupadas de todas as campanhas instaladas, menos a da vez: [{ campanha, vaga, ficha }] */
    outrasVagas: () => CP.lista().filter(m => m.id !== JOGOS.atual && m.situacao === 'disponivel').flatMap(m => VAGAS.map(v => ({ campanha: m.id, vaga: v, ficha: (cru(v, m.id) || {}).ficha })).filter(x => x.ficha)),
    salvar(v) { const c = JOGO.estado; if (!c || (c.fim && v && v !== 'auto')) return false; // o fim também fica no automático: recarregar volta a ele, e não à última batalha
      const ok = grava(chave(v || 'auto'), JSON.stringify(Object.assign({}, c, { ficha: JOGO.ficha(c) }))); avisa('salvar', { campanha: D.ID, vaga: v || 'auto', estado: c, noNavegador: ok }); return ok; },
    apagarAuto() { const k = chave('auto'); delete memoria[k]; try { if (armazem) armazem.removeItem(k); } catch (e) { /* sem armazenamento */ } avisa('apagar', { campanha: D.ID, vaga: 'auto' }); },
    guardarPref() { grava(GERAL + 'pref', JSON.stringify(UI.pref)); },
    ouvir(quando, f) { (ouvintes[quando] = ouvintes[quando] || []).push(f); },
    /* Para a conta: tudo o que está salvo neste aparelho, e como pôr de volta o que veio de outro */
    exportar: () => CP.lista().flatMap(m => VAGAS.map(v => ({ campanha: m.id, vaga: v, dados: cru(v, m.id) })).filter(x => x.dados)),
    importar(l) { let n = 0; for (const x of l || []) if (CP.manifestoDe(x.campanha) && VAGAS.includes(x.vaga) && x.dados && typeof x.dados === 'object' && grava(chave(x.vaga, x.campanha), JSON.stringify(x.dados))) n++; return n; },
    /* Troca a campanha da vez: traz os arquivos dela, se ainda não vieram, e as imagens do mapa */
    async escolher(id) { if (JOGOS.atual === id) return; await CARREGADOR.carregar(id); JOGO.estado = JOGO.batalha = null; document.title = D.AMBIENTE.titulo; grava(GERAL + 'campanha', id); avisa('campanha', { id }); await UI.precarregar(imagensDoMapa(), null, 8000); },
    iniciarNovo(o) { JOGO.usar(C.novo(o), true); avisa('novo', { campanha: D.ID, estado: JOGO.estado }); },
    usar(c, nova) { JOGO.estado = c; JOGO.batalha = null; JOGO.salvar(); MAPA.exercito = 0; MAPA.abrir(); if (nova) TELAS.abertura(() => { SOM.tema('musica-deserto'); JOGO.assistir(() => MAPA.panorama()); }); else JOGO.seguir(); },
    mudou() { JOGO.salvar(); MAPA.atualizar(); },
    /* Resolve o que estiver pendente, uma coisa por vez */
    seguir() {
      const c = JOGO.estado; if (!c) return; const p = C.pendencia(c);
      if (p === 'fim') { if (!c.avisouFim) { c.avisouFim = true; JOGO.salvar(); avisa('fim', { campanha: D.ID, resumo: C.resumoFinal(c), conquistas: C.conquistas(c), estado: c }); } GUIA.esconder(); return UI.transicao(() => TELAS.fim()); } if (UI.topo() && UI.topo().fixo) return; if (p) UI.fecharTudo();
      if (p === 'batalha') TELAS.preBatalha(); else if (p) TELAS[p](); else if (c.resumo) { const e = c.resumo; if (c.dia === e.dia) TELAS.leva(e.ev); else delete c.resumo; }
      else if (!c.nota && D.TEXTOS.notaMapa) { c.nota = true; JOGO.salvar(); TELAS.falar(D.NARRADOR, D.txt('notaMapa')); }
      GUIA.atualizar();
    },
    abrirBatalha(cfg) { JOGO.batalha = B.criar(cfg); JOGO.estado.est.batalhasAMao = (JOGO.estado.est.batalhasAMao || 0) + 1; return BATALHA_UI.abrir(JOGO.batalha, cfg, fim => { const rel = C.concluirBatalha(JOGO.estado, fim); JOGO.batalha = null; JOGO.salvar(); UI.transicao(() => { MAPA.abrir(); TELAS.resultado(rel, { aceitar: () => JOGO.depoisBatalha(rel) }); }); }); },
    async depoisBatalha(rel) { JOGO.salvar(); if (JOGO.estado.fim) return JOGO.seguir(); MAPA.atualizar(); return JOGO.assistir(() => MAPA.animar(rel.eventos.filter(e => e.t !== 'batalha'))); },
    /* Cena no mapa: trava os comandos até acabar, depois resolve o que estiver pendente */
    async assistir(f) { const c = JOGO.estado; ocupado = true; MAPA.travar(true); try { await f(); } finally { ocupado = false; MAPA.travar(false); } if (JOGO.estado === c && MAPA.ativo) JOGO.seguir(); },
    acoes: {
      avancar: () => passar(1, false), avancarAte: () => passar(21, true),
      async cavar() { const c = JOGO.estado; if (ocupado) return; ocupado = true; MAPA.travar(true); GUIA.esconder(); try { const ev = C.cavar(c); if (ev) { const l = ev.find(e => e.t === 'leva'); if (l) c.resumo = { dia: c.dia, ev: l }; JOGO.salvar(); await MAPA.animar(ev, true); } } finally { ocupado = false; MAPA.travar(false); } if (JOGO.estado === c && MAPA.ativo) JOGO.seguir(); },
      async marchar(ex, no) { if (ocupado || !C.definirRota(JOGO.estado, ex, no)) return; MAPA.atualizar(); await passar(21, true, () => !JOGO.estado.exercitos[ex].rota.length); }
    }
  };
  async function passar(vezes, seguido, chegou) {
    const c = JOGO.estado; if (ocupado || !c) return; if (C.pendencia(c)) return JOGO.seguir(); ocupado = true; MAPA.travar(true); GUIA.esconder();
    try {
      for (let i = 0; i < vezes; i++) {
        const ev = C.avancarDia(c); if (!ev) break; const sem = ev.find(e => e.t === 'leva'); if (sem) c.resumo = { dia: c.dia, ev: sem }; JOGO.salvar(); await MAPA.animar(ev, seguido); if (JOGO.estado !== c || !MAPA.ativo) return;
        if (C.pendencia(c) || !seguido || C.interrompe(ev) || (chegou && chegou()) || c.incursoes.some(x => C.etaIncursao(c, x) === 1)) break;
      }
    } finally { ocupado = false; MAPA.travar(false); }
    if (JOGO.estado === c) JOGO.seguir();
  }

  /* Um Enter ou Espaço a mais, logo depois de uma tela trocar, não vale (UI.cedo) */
  addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (ev.isTrusted && UI.cedo() && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); return; } const p = UI.topo(), tecla = ev.key.toLowerCase();
    if (tecla === 'escape') { if (p) { if (!p.fixo) p.fechar(); else if (p.el.classList.contains('cena')) p.el.querySelector('[data-id=seguir]').click(); } else if (BATALHA_UI.ativa) BATALHA_UI.tecla('escape'); else if (MAPA.ativo && !ocupado) TELAS.menu(); else if (UI.tela_ && UI.tela_.nome === 'mundo') UI.transicao(() => TELAS.titulo()); return; }
    if (p) { // Enter aceita quando só há um botão principal
      if (tecla === 'enter' && !ev.repeat && !ev.target.matches('button,a,summary,input,select,textarea')) { const f = [...p.el.querySelectorAll('.k-botao.primario:not([aria-disabled=true])')]; if (f.length === 1) { ev.preventDefault(); f[0].click(); } } return;
    }
    if (ev.target.matches('input,select,textarea')) return; if (BATALHA_UI.ativa) { if (BATALHA_UI.tecla(tecla, ev)) ev.preventDefault(); return; } if (!MAPA.ativo || ocupado) return;
    const noBotao = ev.target.matches('button,[role=button],summary') && ev.target.matches(':focus-visible');
    const m = { c: () => TELAS.cidadela(), r: () => TELAS.recrutar(), e: () => TELAS.exercitos(), b: () => TELAS.bencaos(), d: () => TELAS.decretos(), j: () => TELAS.diario(), h: () => TELAS.ajuda(), ' ': () => noBotao || JOGO.acoes.avancar(), enter: () => noBotao || JOGO.acoes.avancarAte() }[tecla];
    if (m) { if (!noBotao) ev.preventDefault(); m(); }
  });

  /* O que o mapa e a escolha de general mostram logo de cara, na campanha da vez */
  const imagensDoMapa = () => [UI.arte(D.MAPA.antes), UI.arte(D.MAPA.imagem), UI.arte(D.MAPA.sombra), Object.keys(D.GENERAIS).map(g => UI.retratoGeneral(g, 'lorde')), Object.keys(D.GENERAIS).map(g => UI.retratoGeneral(g)), D.ABERTURA.map(t => UI.arte(t.pintura)), Object.values(D.GENERAIS).map(g => UI.casa(g.casa, 'emblema'))].flat();
  async function iniciar() {
    const falhou = t => { document.getElementById('carga').querySelector('small').textContent = t; };
    document.title = D.AMBIENTE.titulo; document.getElementById('carga').querySelector('b').textContent = D.AMBIENTE.logo; try { Object.assign(UI.pref, JSON.parse(le(GERAL + 'pref') || le('marcha-de-ferro:pref') || '{}')); } catch (e) { /* preferências padrão */ } // antes de existirem campanhas, a preferência morava na da Marcha
    // manifestos de todas; arquivos só da última jogada, ou da primeira disponível
    await CARREGADOR.manifestos(); const prontas = CP.lista().filter(m => m.situacao === 'disponivel').map(m => m.id), ultima = le(GERAL + 'campanha'); let foi = false;
    for (const id of [ultima, ...prontas].filter((x, i, l) => prontas.includes(x) && l.indexOf(x) === i)) { try { await CARREGADOR.carregar(id); foi = true; break; } catch (e) { console.error(e); } } if (!foi) return falhou('Nenhuma campanha abriu. Confira a pasta campanhas.');
    SOM.volume('musica', UI.pref.musica); SOM.volume('efeitos', UI.pref.efeitos); UI.montar(); document.body.classList.toggle('reduz', UI.reduzido());
    let volta = null; try { const q = window.claude && window.claude.hot; if (q && q.data) volta = C.restaurar(q.data.estado); if (q && q.dispose) q.dispose(d => { d.estado = JOGO.estado; }); } catch (e) { /* recarga a quente é opcional */ }
    const f = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, UI.espera(1500)]) : Promise.resolve();
    // só o que a primeira tela e o mapa usam; o resto entra quando a tela pede
    const lista = [UI.arte(D.AMBIENTE.capa)].concat(['ornamento-titulo', 'couro-noite', 'pergaminho', 'moldura-painel', 'moldura-cartao-lirio', 'moldura-cartao-ginkgo', 'botao', 'botao-hover', 'botao-ativo', 'botao-primario', 'botao-primario-hover', 'placa-nome', 'moldura-dica', 'tapete-cormyr'].map(n => UI.arte('ui/' + n)), UI.arte(D.MUNDO.arte.luz), UI.arte(D.MUNDO.arte.sombra), imagensDoMapa()), cx = document.getElementById('carga'), barra = cx.querySelector('.k-barra');
    Promise.all([f, UI.precarregar(lista, q => { barra.style.setProperty('--v', q); }, 20000)]).then(() => { if (volta) JOGO.usar(volta); else TELAS.titulo(); cx.classList.add('sai'); document.getElementById('cortina').classList.remove('ver'); setTimeout(() => cx.remove(), 700); });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
