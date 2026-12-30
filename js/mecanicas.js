/* Guerras Cormyrianas: mecânicas opcionais. Cada uma é um módulo que a campanha liga pondo o nome dele em MECANICA, com os números que quiser:
     MECANICA: { ponte: {}, cerco: { deOnde: 12, maximo: 6, ... } }
   Sem o nome, a mecânica não existe naquela campanha. Nada aqui conhece um lugar, uma pessoa ou um número de história: tudo vem da configuração.

   Um módulo é uma função que recebe X (dados, motor e a configuração em X.cfg) e devolve os ganchos que usa:
     viz(c, i, lista)               filtra os vizinhos de um lugar
     aoTomar(c, i, ev, geral)       um lugar foi tomado pela primeira vez
     noAssalto(c, no, ex, ev)       um exército chegou a um lugar guardado
     naAgenda(c, item, ev)          resolve um item marcado para este mês; devolve true se resolveu
     naPorta(c, n, item)            completa a cena que uma porta abre
     telas(c, item, telas)          muda as telas de uma cena
     efeitoDeCena(c, efeito, ev)    uma cena com "efeito" foi fechada
     aposBatalha(c, rel, ex, o)     depois de cada batalha; o = { mortos, muito }
     cfgBatalha(c, p, cfg)          muda a preparação de uma batalha
     antesDosComboios(c, ev)        no mês, antes de o reforço andar
     naoCresce(c, i)                true: a guarnição do lugar não recebe reforço na leva
     territorio(c, i)               false: o lugar rende, mas não conta como nosso
     filaOk(item), valido(c)        conferências de um salvamento
     nomesAMais(c), resumo(c, r)    contas do fim
     acoes                          funções que o módulo acrescenta a CAMPANHA
   A ordem dos módulos neste arquivo é a ordem em que os ganchos rodam. Um pacote pode registrar o seu com MECANICAS.registrar(nome, fábrica). */
(function (raiz) {
  'use strict';
  const fabricas = {}, ordem = [];
  const MECANICAS = {
    registrar(id, fabrica) { if (!fabricas[id]) ordem.push(id); fabricas[id] = fabrica; },
    existe: id => !!fabricas[id], nomes: () => ordem.slice(),
    /* Liga os módulos de uma campanha. X: ver o fim de js/campanha.js */
    ligar(X) {
      const M = X.D.MECANICA, ativas = ordem.filter(id => M[id]), mods = ativas.map(id => fabricas[id](Object.assign({ cfg: M[id] }, X))), por = {};
      const com = g => por[g] || (por[g] = mods.filter(m => m[g]).map(m => m[g].bind(m)));
      return {
        ativas, tem: id => ativas.includes(id), acoes: Object.assign({}, ...mods.map(m => m.acoes)),
        cada: (g, ...a) => { for (const f of com(g)) f(...a); }, algum: (g, ...a) => com(g).some(f => f(...a)), todos: (g, ...a) => com(g).every(f => f(...a)), soma: (g, ...a) => com(g).reduce((t, f) => t + f(...a), 0), usa: g => com(g).length > 0,
        filtra: (g, c, i, l) => com(g).reduce((r, f) => f(c, i, r), l)
      };
    }
  };

  /* ---------- Ponte: estradas que só existem depois que um lugar é tomado pela primeira vez ----------
     D.PONTE = { estradas: ['0-4', '0-5'], abreComLugar: 4 }; textos: ponteAberta, estradaFechada */
  MECANICAS.registrar('ponte', X => {
    const { D } = X, P = Object.assign({}, D.PONTE, X.cfg), ch = (a, b) => [a, b].sort((p, q) => p - q).join('-'), fechadas = P.estradas.map(k => ch(...k.split('-').map(Number)));
    const naPonte = (a, b) => fechadas.includes(ch(a, b)), ponteAberta = c => c.nos[P.abreComLugar].jaTomado;
    return { viz: (c, i, l) => (ponteAberta(c) ? l : l.filter(v => !naPonte(i, v))), aoTomar(c, i, ev) { if (i !== P.abreComLugar) return; ev.push({ t: 'ponte' }); X.anotar(c, D.txt('ponteAberta')); }, acoes: { naPonte, ponteAberta } };
  });

  /* ---------- Cidade livre: lugar com "livre: true" rende e dá passagem, mas não é território ---------- */
  MECANICAS.registrar('cidadeLivre', X => ({ territorio: (c, i) => !X.D.NOS[i].livre }));

  /* ---------- Céu inimigo: comboio na estrada pode ser atacado no primeiro mês ----------
     doLugar e ateOLugar: vale entre a tomada de um e a do outro; chance; perda (parte do comboio);
     protecoes: [{ marca, perda, texto }], a primeira marca que o jogador tiver manda; golpeMenor: { marca, usos }, no lugar onde o dono do céu cai.
     perda e usos aceitam o nome de outro número da mesma configuração. Texto comum: comboioAtacado */
  MECANICAS.registrar('ceu', X => {
    const { D, U, cfg } = X, valor = v => (typeof v === 'string' ? cfg[v] : v), ceuAberto = c => c.nos[cfg.doLugar].jaTomado && !c.nos[cfg.ateOLugar].jaTomado;
    return {
      antesDosComboios(c, ev) {
        c.comboios.forEach(k => {
          if (k.testado) return; k.testado = true; if (!ceuAberto(c) || X.sorte(c) >= cfg.chance || k.n < 2) return; const g = (cfg.protecoes || []).find(p => X.temMarca(c, p.marca)), p = g ? valor(g.perda) : cfg.perda, n = Math.min(k.n - 1, Math.max(1, Math.floor(k.n * p)));
          k.n -= n; c.est.baixas += n; const texto = D.txt(g ? g.texto : 'comboioAtacado', { n: `${n} ${n === 1 ? U[k.tipo].um : U[k.tipo].nome}` }); ev.push({ t: 'comboio', ex: k.ex, texto }); X.anotar(c, texto);
        });
      },
      cfgBatalha(c, p, b) { const g = cfg.golpeMenor; if (g && p.no === cfg.ateOLugar && X.temMarca(c, g.marca)) b.eclipseUsos = valor(g.usos); },
      acoes: { ceuAberto }
    };
  });

  /* ---------- Cerco: um exército ao lado da última fortaleza pode cavar em vez de assaltar ----------
     deOnde, maximo, perda, perdaComSapadores, moral, moralSemAgua; maisPerda e semAgua: marcas; porta: a porta que recebe a tela da água se ninguém cavou.
     D.CERCO: titulo, botao, dica, meses (um texto por vala), agua, semAgua, sapadores, pinturas, falas { vala: [quem, fala, { sem: marca }] } */
  MECANICAS.registrar('cerco', X => {
    const { D, NOS, U, cfg } = X, T = D.CERCO, seca = c => !!cfg.semAgua && X.temMarca(c, cfg.semAgua);
    const perdaDaVala = c => (cfg.maisPerda && X.temMarca(c, cfg.maisPerda) ? cfg.perdaComSapadores : cfg.perda), moralDaVala = c => (seca(c) ? cfg.moralSemAgua : cfg.moral);
    function motivoCavar(c) {
      if (c.nos[D.FINAL].dono === 0) return D.txt('cercoNosso'); if (c.nos[cfg.deOnde].dono !== 0 || !c.exercitos.some(e => e.no === cfg.deOnde && e.esq.length)) return `Leve um exército a ${NOS[cfg.deOnde].nome}.`;
      if (c.batalhas.length || c.fila.length) return 'Resolva antes o que está pendente.'; if (c.cerco && c.cerco.valas >= cfg.maximo) return D.txt('cercoPronto'); return null;
    }
    function cavar(c) {
      if (motivoCavar(c) || X.pendencia(c)) return null; const n = c.nos[D.FINAL], p = perdaDaVala(c); if (!c.cerco) c.cerco = { valas: 0, base: n.tropa.filter(e => !U[e[0]].chefe).map(e => e.slice()) };
      c.cerco.base.forEach(([t, q]) => { const e = n.tropa.find(x => x[0] === t); if (e) e[1] = Math.max(1, e[1] - Math.ceil(q * p)); }); c.cerco.valas++; X.mudarMoral(c, moralDaVala(c)); c.avanco++;
      const v = c.cerco.valas, ev = X.avancarDia(c); if (!c.fim) c.fila.unshift({ k: 'vala', n: v, em: X.dataDe(c) }); X.anotar(c, T.meses[v - 1] ? X.variante(c, T.meses[v - 1]) : ''); return ev;
    }
    /* Os textos da vala n, na ordem */
    function textosDaVala(c, n) { const l = T.meses[n - 1] ? [X.variante(c, T.meses[n - 1])] : []; if (n === 1) l.push(seca(c) ? T.semAgua : T.agua); if (n === 2 && cfg.maisPerda && X.temMarca(c, cfg.maisPerda)) l.push(T.sapadores); return l.filter(Boolean); }
    function falaDaVala(c, n) { const f = (T.falas || {})[n]; if (!f || (f[2] && f[2].sem && X.temMarca(c, f[2].sem))) return null; return { quem: f[0], texto: D.FALAS[f[0]][f[1]].falas[0] }; }
    return {
      naPorta(c, n, item) { if (n === cfg.porta && !(c.cerco && c.cerco.valas)) item.agua = true; },
      telas(c, it, telas) { if (it.agua) telas.unshift({ texto: T[seca(c) ? 'semAgua' : 'agua'] }); }, // ninguém cavou: a água abre a véspera
      naoCresce: (c, i) => i === D.FINAL && !!c.cerco,
      filaOk: it => it.k === 'vala' && X.int(it.n, 1, cfg.maximo), valido: c => !c.cerco || (X.int(c.cerco.valas, 0, cfg.maximo) && X.tropas(c.cerco.base)),
      resumo(c, r) { r.valas = c.cerco ? c.cerco.valas : 0; },
      acoes: { motivoCavar, cavar, perdaDaVala, moralDaVala, textosDaVala, falaDaVala }
    };
  });

  /* ---------- Captura: uma cena com efeito { captura: n } leva n soldados do primeiro exército ----------
     primeiro: tipos que saem antes, na ordem; depois, do mais barato ao mais caro; ficam: quantos sobram no mínimo */
  MECANICAS.registrar('captura', X => {
    const { cfg } = X, P = cfg.primeiro || [];
    function capturar(c, n, ev) {
      const l = c.exercitos[0].esq, de = P.concat(X.ORDEM.slice().reverse().filter(t => !P.includes(t))), tot = () => l.reduce((t, e) => t + e[1], 0); let falta = n;
      for (const t of de) { const q = Math.min(falta, X.quantos(l, t), Math.max(0, tot() - (cfg.ficam || 0))); if (q > 0) { X.somar(l, t, -q); falta -= q; } } c.capturada = true; ev.push({ t: 'captura', n: n - falta });
    }
    return { efeitoDeCena(c, e, ev) { if (e.captura) capturar(c, e.captura, ev); }, acoes: { capturar } };
  });

  /* ---------- Contagem: alguém conta os de pé depois de cada batalha de um exército ----------
     exercito (índice), pessoa (o rosto), nomeAMais (soma na lista do fim). D.CONTAGEM: quem, primeira, normal, muitasBaixas, semBaixas, derrota,
     e, depois da captura, semHolt (uma vez) e depois. {m} são todos; {n}, todos menos quem conta */
  MECANICAS.registrar('contagem', X => ({
    aposBatalha(c, rel, ex, o) {
      if (!ex || ex.id !== (X.cfg.exercito || 0)) return; const P = X.D.CONTAGEM, m = ex.esq.reduce((t, e) => t + e[1], 0), diz = (k, quem) => { const l = P[k], g = c.contagem.giro[k] || 0; c.contagem.giro[k] = g + 1; return { texto: X.D.lacunas(l[g % l.length], { m, n: m - 1 }), quem }; };
      if (c.capturada) { rel.contagem = diz(c.contagem.papel ? 'depois' : 'semHolt', null); c.contagem.papel = true; }
      else { const k = rel.venceu && !c.contagem.primeira ? 'primeira' : !rel.venceu ? 'derrota' : o.muito ? 'muitasBaixas' : !o.mortos ? 'semBaixas' : 'normal'; if (rel.venceu) c.contagem.primeira = true; rel.contagem = diz(k, P.quem); }
    },
    nomesAMais: c => (c.fim && c.fim.venceu ? X.cfg.nomeAMais || 0 : 0)
  }));

  /* ---------- Portas: pontos do calendário que a campanha não atravessa antes da data ----------
     D.PORTAS[n] = { gatilho: { assalto: lugar } ou { tomado: lugar }, data, cartas, datas, cena, espera (meses até abrir), cenaEspera (meses até a cena),
     soltaAgenda (adianta o que estava marcado), pinturaSalto }. Quem chega antes da data passa o tempo nos quartéis: o calendário salta. */
  MECANICAS.registrar('portas', X => {
    const { D } = X, ref = P => P.cena.replace(/\[(\d+)\]/, '.$1'), acha = (g, no) => +Object.keys(D.PORTAS).find(n => D.PORTAS[n].gatilho[g] === no) || 0, portaDoAssalto = no => acha('assalto', no);
    function abrirPorta(c, n, ev, o) {
      if (!n || c.portas.includes(n)) return; o = o || {}; const P = D.PORTAS[n]; c.portas.push(n); c.portaDia = c.dia; const abriu = X.dataDe(c), falta = X.indice(P.data) - X.indice(abriu); let saltou = false;
      if (falta > 0) {
        c.salto += falta; saltou = true; const d = X.dataDe(c), novos = X.mesDeLeva(d) ? X.chegarLeva(c, ev, o.no) : null, t = D.CALENDARIO.salto.porta; ev.push({ t: 'salto', meses: falta });
        if (t[n] !== null) X.por(c, { k: 'salto', porta: n, meses: falta, mes: d.mes, ano: d.ano, novos });
      }
      (P.cartas || []).forEach((id, i) => { const zero = !!D.CARTAS[id].zero && !c.est.baixas; if (!c.cartasUsadas.includes(id) && (zero || X.cartaPode(c, id, true))) X.porCarta(c, id, saltou ? [X.lerData(P.datas[i]), abriu].sort((a, b) => X.indice(b) - X.indice(a))[0] : null, zero); });
      if (P.cena && P.cenaEspera) c.agenda.push({ dia: c.dia + P.cenaEspera, ref: ref(P) }); // a história respira: a cena vem no fim de um mês seguinte
      else if (P.cena) { const it = { k: 'telas', ref: ref(P), geral: o.geral }; X.MEC().cada('naPorta', c, n, it); X.por(c, it); }
    }
    return {
      noAssalto(c, no, ex, ev) { const n = portaDoAssalto(no); if (n && !c.portas.includes(n)) { if (D.PORTAS[n].soltaAgenda) X.soltarAgenda(c, ev, true); abrirPorta(c, n, ev, { no, geral: ex.general }); } },
      aoTomar(c, i, ev, geral) { const n = acha('tomado', i); if (!n) return; if (D.PORTAS[n].espera) c.agenda.push({ dia: c.dia + D.PORTAS[n].espera, porta: n }); else abrirPorta(c, n, ev, { geral }); },
      naAgenda(c, a, ev) { if (!a.porta) return false; abrirPorta(c, a.porta, ev); return true; },
      acoes: { abrirPorta, portaDoAssalto }
    };
  });

  /* ---------- Traços por código ----------
     Para um traço que não cabe em TRACOS[id].regra (só multiplicador). MECANICAS.traco(id, ganchos), num arquivo do pacote. Ganchos, todos opcionais:
       aoComecar(b, s, x)          antes da 1ª rodada
       aoComecarRodada(b, s, x)    no começo de cada rodada, com s de pé
       aoComecarVez(b, s, x)       antes da vez dele; devolver true faz perder a vez
       conta(b, s, a, o, f, lado)  f(rótulo, multiplicador); lado é 'ataca' (o dono é s) ou 'sofre' (o dono é a)
       aura(b, dono, s, a, o, f)   o mesmo, para golpes entre outros dois
       moral(b, s, m), velocidade(s, v), defesa(b, s, d)      devolvem o novo valor
       defesaDeOutro(b, dono, s, d)                           idem, para um vizinho
       aoCair(b, s, x)             devolver true (e deixar s.n maior que zero) impede a queda
     x traz { ev, curar, ferir, distancia, vivos, pvTotal, U }. O que o traço quiser lembrar vai em s.memoria = s.memoria || {} (JSON). */
  const tracos = {}; MECANICAS.traco = (id, ganchos) => { tracos[id] = ganchos; }; MECANICAS.tracos = tracos;

  raiz.MECANICAS = MECANICAS; if (typeof module !== 'undefined' && module.exports) module.exports = MECANICAS;
})(typeof window !== 'undefined' ? window : globalThis);
