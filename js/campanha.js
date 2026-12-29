/* Guerras Cormyrianas: motor da campanha. PURO (sem DOM).
   O estado "c" é JSON simples. Toda função que muda o tempo devolve uma lista de eventos para a tela. */
(function (raiz) {
  'use strict';
  const D = typeof module !== 'undefined' && module.exports ? require('./dados.js') : raiz.DADOS;
  const B = typeof module !== 'undefined' && module.exports ? require('./batalha.js') : raiz.BATALHA;
  const U = D.UNIDADES, R = D.REGRAS, NOS = D.NOS, ED = D.EDIFICIOS;
  const sorte = c => B.sorte(c), inteiro = (c, a, z) => a + Math.floor(sorte(c) * (z - a + 1)), lim = (v, a, z) => Math.max(a, Math.min(z, v));
  const VIZ = NOS.map((_, i) => D.ESTRADAS.filter(e => e[0] === i || e[1] === i).map(e => e[0] === i ? e[1] : e[0]));
  const ORDEM = Object.keys(U).filter(t => !U[t].lado).sort((a, b) => U[b].ouro - U[a].ouro); // do mais valioso ao mais simples
  const valorDe = l => l.reduce((t, e) => t + e[1] * U[e[0]].ouro, 0);
  const semana = c => Math.floor((c.dia - 1) / 7) + 1;
  const dif = c => D.DIFICULDADES[c.dif];

  /* ---------- Novo jogo ---------- */
  function novo(o) {
    const c = {
      v: 1, rng: (o.semente | 0) || 1, dif: o.dif || 'veterano', dia: 1, ouro: R.inicio.ouro, material: R.inicio.material, graca: R.inicio.graca, moral: R.inicio.moral,
      contaGraca: 0, moralZero: 0, avanco: 1, decreto: null, erguidos: [], chamaUsada: false,
      nos: NOS.map((n, i) => ({ dono: i ? 1 : 0, tropa: i ? guarnicaoPlena(n, D.DIFICULDADES[o.dif || 'veterano'], 1) : [], revelado: false, jaTomado: false })),
      generais: {}, exercitos: [], comboios: [], guarnicao: [], reserva: {}, predios: D.CIDADELA_INICIAL.map(p => p ? { id: p, melhorado: false } : null), obra: null,
      incursoes: [], proxIncursao: R.incursaoDia, seqInc: 0, treguaAte: 0, carta: null, cartasUsadas: [], proxCarta: 0, conselhos: [], conselhoPendente: null, efeitos: [],
      permanente: { atq: 0, vigorMax: 0 }, bencaoDia: 0, batalhas: [], casas: [], segundoPendente: false, fim: null, guia: o.guia === false ? -1 : 0,
      diario: [], est: { batalhas: 0, vitorias: 0, derrotas: 0, baixas: 0, recuperados: 0, abatidos: 0, incursoes: 0, recrutas: 0, escolhas: [], maior: 0 }
    };
    novoGeneral(c, o.general || 'odila', 1);
    c.exercitos.push(exercitoNovo(c, o.general || 'odila', R.inicio.exercito.map(e => e.slice())));
    for (const t in U) if (U[t].cresc) c.reserva[t] = 0;
    for (const t of ['mil', 'lan', 'arq']) c.reserva[t] = Math.round(U[t].cresc / 2);
    anotar(c, D.txt('inicioDiario'));
    return c;
  }
  const exercitoNovo = (c, g, esq) => ({ id: c.exercitos.length, general: g, no: 0, antes: 0, rota: [], esq, parado: 0, inicial: valorDe(esq) });
  function novoGeneral(c, id, nivel) { c.generais[id] = { nivel, xp: D.NIVEIS.xp[nivel - 1], melhorias: [], pendentes: 0, vigor: 0, ferido: 0 }; c.generais[id].vigor = vigorMax(c, id); }
  function anotar(c, texto) { c.diario.push({ dia: c.dia, texto }); if (c.diario.length > 60) c.diario.shift(); }
  function guarnicaoPlena(n, d, sem) { const f = d.guarnicao * (n.chefe ? d.fortaleza : 1) * (1 + d.crescimento * (Math.min(sem, R.semanasCresce) - 1)); return n.guarnicao.map(([t, q]) => [t, U[t].chefe ? 1 : Math.max(1, Math.round(q * f))]); }

  /* Reforço semanal: quem não foi atacado cresce; quem sofreu um assalto se recompõe aos poucos, e chefe morto não volta */
  function reforcar(n, plena) {
    if (!n.abalada) { if (valorDe(plena) > valorDe(n.tropa)) n.tropa = plena; return; }
    let falta = false; n.tropa = plena.map(([t, q]) => { const v = (n.tropa.find(e => e[0] === t) || [0, 0])[1]; if (U[t].chefe) return [t, v]; const x = Math.min(q, v + Math.ceil(q * R.recompoe / 100)); if (x < q) falta = true; return [t, Math.max(x, v)]; }).filter(e => e[1] > 0); n.abalada = falta;
  }

  /* ---------- Generais ---------- */
  function mods(c, id) {
    const m = {}, junta = x => { for (const k in x) if (typeof x[k] === 'object') { m[k] = m[k] || {}; for (const t in x[k]) m[k][t] = (m[k][t] || 0) + x[k][t]; } else m[k] = (m[k] || 0) + x[k]; };
    const g = D.GENERAIS[id]; junta(g.passiva.mods);
    c.generais[id].melhorias.forEach(mid => g.melhorias.forEach(par => par.forEach(x => { if (x.id === mid) junta(x.mods); })));
    return m;
  }
  const temPredio = (c, id) => c.predios.some(p => p && p.id === id);
  function vigorMax(c, id) { const g = c.generais[id]; return R.vigorBase + R.vigorNivel * (g.nivel - 1) + (mods(c, id).vigorMax || 0) + (temPredio(c, 'torre') ? 5 : 0) + c.permanente.vigorMax; }
  const vagas = (c, id) => D.NIVEIS.vagas[c.generais[id].nivel - 1];
  function ganharXp(c, id, v, ev) {
    const g = c.generais[id]; g.xp += v;
    while (g.nivel < D.NIVEIS.max && g.xp >= D.NIVEIS.xp[g.nivel]) { g.nivel++; g.pendentes++; g.vigor = Math.min(vigorMax(c, id), g.vigor + 5); ev.push({ t: 'nivel', general: id, nivel: g.nivel }); anotar(c, `${D.GENERAIS[id].nome} chega ao nível ${g.nivel}.`); }
  }
  /* Próxima escolha de melhoria: {general, nivel, opcoes} */
  function melhoriaPendente(c) {
    for (const e of c.exercitos) { const g = c.generais[e.general]; if (g.pendentes > 0) { const i = g.nivel - 1 - g.pendentes; return { general: e.general, nivel: i + 2, opcoes: D.GENERAIS[e.general].melhorias[i] }; } }
    return null;
  }
  function escolherMelhoria(c, i) {
    const p = melhoriaPendente(c); if (!p || !p.opcoes[i]) return false;
    const g = c.generais[p.general], antes = vigorMax(c, p.general); g.melhorias.push(p.opcoes[i].id); g.pendentes--; g.vigor += vigorMax(c, p.general) - antes;
    c.est.escolhas.push(`${D.GENERAIS[p.general].nome.split(' ')[0]}: ${p.opcoes[i].nome}`); return true;
  }

  /* ---------- Decretos: um por vez, por alguns dias ---------- */
  const decretoAtivo = c => c.decreto && D.DECRETOS[c.decreto.id] && c.dia <= c.decreto.ate ? { id: c.decreto.id, dias: Math.max(1, c.decreto.ate - c.dia), d: D.DECRETOS[c.decreto.id] } : null;
  const modDecreto = (c, k) => { const a = decretoAtivo(c); return (a && a.d.mods[k]) || 0; };
  function motivoDecreto(c, id) {
    const a = decretoAtivo(c), d = D.DECRETOS[id]; if (a) return `${a.d.nome} vale por mais ${a.dias} ${a.dias > 1 ? 'dias' : 'dia'}.`;
    if (c.nos[d.no].dono !== 0) return `Liberte ${NOS[d.no].nome} primeiro.`; for (const r in d.custo) if (c[r] < d.custo[r]) return `${d.custo[r] - c[r] === 1 ? 'Falta' : 'Faltam'} ${d.custo[r] - c[r]} de ${D.RECURSOS[r].nome}.`; return null;
  }
  function decretar(c, id) {
    if (motivoDecreto(c, id)) return false; const d = D.DECRETOS[id]; for (const r in d.custo) if (r === 'moral') mudarMoral(c, -d.custo[r]); else c[r] -= d.custo[r];
    c.decreto = { id, ate: c.dia + d.dias }; anotar(c, `Decreto: ${d.nome}, por ${d.dias} dias.`); return true;
  }

  /* ---------- Economia ---------- */
  function renda(c) {
    const o = [[D.txt('renda0'), dif(c).ouro]], m = [[D.txt('renda1'), R.materialDia]], g = [[D.txt('renda2'), 1]];
    c.nos.forEach((n, i) => { if (n.dono === 0 && NOS[i].renda) { const r = NOS[i].renda; if (r.ouro) o.push([NOS[i].nome, r.ouro]); if (r.material) m.push([NOS[i].nome, r.material]); if (r.graca) g.push([NOS[i].nome, r.graca]); } });
    c.predios.forEach(p => { if (p && p.id === 'mercado') o.push([ED.mercado.nome, 40]); if (p && p.id === 'ermida') g.push([ED.ermida.nome, 1]); });
    const s = l => l.reduce((t, x) => t + x[1], 0), pd = modDecreto(c, 'ouro'); if (pd) o.push([decretoAtivo(c).d.nome, Math.round(s(o) * pd / 100)]);
    return { ouro: s(o), material: s(m), graca: s(g), itens: { ouro: o, material: m, graca: g } };
  }
  function faixaMoral(c) { return c.moral < 25 ? { id: 'abatida', nome: 'Abatida', recr: -20, comb: -1 } : c.moral < 75 ? { id: 'firme', nome: 'Firme', recr: 0, comb: 0 } : { id: 'inspirada', nome: 'Inspirada', recr: 15, comb: 1 }; }
  /* Marcha parada: sem tomar um lugar por alguns dias, a moral cai um pouco a cada dia */
  function marchaParada(c) { const o = dif(c).parada, d = c.dia - (c.avanco || c.dia); return { dias: d, limite: o.dias, perda: d > o.dias && c.moral > R.paradaPiso ? o.moral : 0, falta: Math.max(0, o.dias - d) }; }
  function mudarMoral(c, v) { const a = c.moral; c.moral = lim(c.moral + v, 0, 100); return c.moral - a; }
  function crescimento(c, t) { // recrutas por semana, já com tudo
    const p = c.predios.find(x => x && ED[x.id].tropas.includes(t)); if (!p) return 0;
    let v = U[t].cresc * (p.melhorado ? 1 + D.MELHORIA_EDIFICIO.bonus / 100 : 1), pct = faixaMoral(c).recr;
    pct += modDecreto(c, 'recrutas'); if (c.conselhos.includes('guerra')) pct += 15; if (t === 'cav' && c.efeitos.some(e => e.id === 'cavMais')) pct += 50;
    return Math.max(1, Math.round(v * Math.max(0.8, 1 + pct / 100)));
  }
  function taxaEnfermaria(c, id) {
    const it = [[`Dificuldade ${dif(c).nome}`, dif(c).enfermaria]];
    if (temPredio(c, 'enfermaria')) it.push([ED.enfermaria.nome, 10]);
    if (adjacencias(c).includes('ermida')) it.push([`${ED.ermida.nome} e ${ED.enfermaria.nome} lado a lado`, 5]);
    if (c.conselhos.includes('luz')) it.push([D.CONSELHOS[2].opcoes.find(o => o.id === 'luz').nome, 10]);
    const dc = modDecreto(c, 'enfermaria'); if (dc) it.push([decretoAtivo(c).d.nome, dc]);
    const m = id ? mods(c, id).enfermaria : 0; if (m) it.push(['Cirurgiões de Campo', m]);
    return { total: Math.min(85, it.reduce((t, x) => t + x[1], 0)), itens: it };
  }

  /* ---------- Cidadela ---------- */
  const LADOS = i => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(j => j >= 0 && j < 9);
  /* ids dos edifícios cuja adjacência está ativa */
  function adjacencias(c, predios) {
    const p = predios || c.predios, r = [];
    p.forEach((x, i) => { if (x && ED[x.id].adj && LADOS(i).some(j => p[j] && p[j].id === ED[x.id].adj.com)) r.push(x.id); });
    return r;
  }
  function adjacenciaEm(c, id, slot) { // vagas vizinhas que dariam bônus se id fosse construído em slot
    return LADOS(slot).filter(j => { const v = c.predios[j]; return v && ((ED[id].adj && ED[id].adj.com === v.id) || (ED[v.id].adj && ED[v.id].adj.com === id)); });
  }
  function custoObra(c, id) {
    const e = id === 'melhoria' ? D.MELHORIA_EDIFICIO : ED[id], l = (c.conselhos.includes('logistica') ? 0.8 : 1) * (modDecreto(c, 'obra') || 1), m = c.efeitos.some(x => x.id === 'obraMetade') ? 0.5 : 1;
    return { ouro: Math.round(e.ouro * l), material: Math.round(e.material * l * m), dias: e.dias };
  }
  const falta = (c, k) => { const f = []; if (c.ouro < k.ouro) f.push(`${k.ouro - c.ouro} de Ouro`); if (c.material < k.material) f.push(`${k.material - c.material} de Material`); return f.length ? `Faltam ${f.join(' e ')}.` : null; };
  function motivoObra(c, id) {
    const e = ED[id]; if (c.obra) return 'Já existe uma obra em andamento.';
    if (c.predios.filter(p => p && p.id === id).length >= (e.maximo || 1)) return 'Já construído.';
    if (e.exigeNo !== undefined && c.nos[e.exigeNo].dono !== 0) return `Exige ${NOS[e.exigeNo].nome} em nossas mãos.`;
    const ex = (e.exige || []).filter(x => !temPredio(c, x)); if (ex.length) return `Exige ${ex.map(x => ED[x].nome).join(' e ')}.`;
    if (!c.predios.some(p => !p)) return 'Sem terreno livre. Demolir devolve metade do custo.';
    return falta(c, custoObra(c, id));
  }
  function construir(c, id, slot) {
    if (motivoObra(c, id) || c.predios[slot] || !(slot in c.predios)) return false;
    const k = custoObra(c, id), desc = c.efeitos.find(e => e.id === 'obraMetade') || null; c.ouro -= k.ouro; c.material -= k.material; c.efeitos = c.efeitos.filter(e => e.id !== 'obraMetade');
    c.obra = { id, slot, desc, dias: k.dias, total: k.dias, ouro: k.ouro, material: k.material }; return true;
  }
  function motivoMelhoria(c, slot) {
    const p = c.predios[slot]; if (!p || !ED[p.id].tropas.length) return 'Só edifícios de tropa têm melhoria.';
    if (p.melhorado) return 'Já melhorado.'; if (c.obra) return 'Já existe uma obra em andamento.'; return falta(c, custoObra(c, 'melhoria'));
  }
  function melhorar(c, slot) {
    if (motivoMelhoria(c, slot)) return false; const k = custoObra(c, 'melhoria'), desc = c.efeitos.find(e => e.id === 'obraMetade') || null; c.ouro -= k.ouro; c.material -= k.material; c.efeitos = c.efeitos.filter(e => e.id !== 'obraMetade');
    c.obra = { id: c.predios[slot].id, slot, desc, melhoria: true, dias: k.dias, total: k.dias, ouro: k.ouro, material: k.material }; return true;
  }
  function motivoDemolir(c, slot) {
    const p = c.predios[slot]; if (!p) return 'Terreno vazio.'; if (ED[p.id].inicial) return 'Os edifícios iniciais não podem ser demolidos.';
    if (c.obra && c.obra.slot === slot) return 'Há uma obra neste terreno.'; return null;
  }
  function demolir(c, slot) {
    if (motivoDemolir(c, slot)) return false; const e = ED[c.predios[slot].id]; c.ouro += Math.round(e.ouro / 2); c.material += Math.round(e.material / 2);
    c.predios[slot] = null; Object.keys(c.generais).forEach(g => { c.generais[g].vigor = Math.min(c.generais[g].vigor, vigorMax(c, g)); }); return true;
  }
  function cancelarObra(c) { if (!c.obra) return false; c.ouro += c.obra.ouro; c.material += c.obra.material; if (c.obra.desc) c.efeitos.push(c.obra.desc); c.obra = null; return true; }
  function concluirObra(c, ev) {
    const o = c.obra; if (!o) return; if (o.melhoria) c.predios[o.slot].melhorado = true; else c.predios[o.slot] = { id: o.id, melhorado: false };
    const marco = o.id + (o.melhoria ? '+' : ''), primeira = !c.erguidos.includes(marco); c.obra = null; if (primeira) c.erguidos.push(marco); // demolir e refazer não traz recrutas de novo
    if (primeira) ED[o.id].tropas.forEach(t => { c.reserva[t] += Math.round(o.melhoria ? U[t].cresc / 4 : crescimento(c, t) / 2); });
    if (o.id === 'torre' && !o.melhoria) Object.keys(c.generais).forEach(g => { c.generais[g].vigor += 5; });
    anotar(c, o.melhoria ? `${ED[o.id].nome}: melhoria concluída.` : `Obra concluída: ${ED[o.id].nome}.`); ev.push({ t: 'obra', id: o.id, slot: o.slot, melhoria: !!o.melhoria });
  }

  /* ---------- Tropas ---------- */
  function somar(l, t, n) { const e = l.find(x => x[0] === t); if (e) e[1] += n; else if (n > 0) l.push([t, n]); for (let i = l.length - 1; i >= 0; i--) if (l[i][1] <= 0) l.splice(i, 1); }
  const temRecruta = (c, no) => no === 0 || (NOS[no].recruta && c.nos[no].dono === 0);
  const tiposDe = (c, ex) => new Set(ex.esq.map(e => e[0]).concat(c.comboios.filter(k => k.ex === ex.id).map(k => k.tipo)));
  const cabe = (c, ex, t) => tiposDe(c, ex).has(t) || tiposDe(c, ex).size < vagas(c, ex.general);
  function distNos(c, a, b, soMeus) { // BFS; -1 se não há
    const d = { [a]: 0 }, f = [a]; for (let i = 0; i < f.length; i++) for (const v of VIZ[f[i]]) if (d[v] === undefined && (!soMeus || c.nos[v].dono === 0 || v === b)) { d[v] = d[f[i]] + 1; f.push(v); } return d[b] === undefined ? -1 : d[b];
  }
  /* Dias até o reforço alcançar o exército: 0 no ponto de recrutamento; senão metade da distância. */
  function diasReforco(c, ex) {
    if (temRecruta(c, ex.no)) return 0; let m = 99; NOS.forEach((_, i) => { if (temRecruta(c, i)) { const d = distNos(c, i, ex.no); if (d >= 0) m = Math.min(m, d); } }); return Math.ceil(m / 2);
  }
  /* destino: índice do exército ou 'guarnicao' */
  function motivoRecrutar(c, t, destino) {
    if (!crescimento(c, t)) { const e = Object.keys(ED).find(k => ED[k].tropas.includes(t)); return `Construa ${ED[e].nome} para liberar.`; }
    if (c.reserva[t] <= 0) return 'Sem recrutas. A reserva se renova a cada semana.';
    if (c.ouro < U[t].ouro) return `${U[t].ouro - c.ouro === 1 ? 'Falta' : 'Faltam'} ${U[t].ouro - c.ouro} de Ouro para o primeiro.`;
    if (destino !== 'guarnicao' && !cabe(c, c.exercitos[destino], t)) return `Sem vaga de esquadrão (${vagas(c, c.exercitos[destino].general)} no nível atual). Envie à guarnição ou dispense um tipo.`;
    return null;
  }
  const maxRecrutar = (c, t) => Math.min(c.reserva[t] || 0, Math.floor(c.ouro / U[t].ouro));
  function recrutar(c, t, n, destino) {
    n = Math.min(n | 0, maxRecrutar(c, t)); if (n <= 0 || motivoRecrutar(c, t, destino)) return 0;
    c.reserva[t] -= n; c.ouro -= n * U[t].ouro; c.est.recrutas += n;
    if (destino === 'guarnicao') somar(c.guarnicao, t, n);
    else { const ex = c.exercitos[destino], d = diasReforco(c, ex); if (!d) somar(ex.esq, t, n); else { const k = c.comboios.find(k => k.ex === ex.id && k.tipo === t && k.dias === d); if (k) k.n += n; else c.comboios.push({ ex: ex.id, tipo: t, n, dias: d }); } c.est.maior = Math.max(c.est.maior, valorDe(ex.esq)); }
    return n;
  }
  /* Ouro que o recrutamento rápido deixa de lado: o decreto mais barato à mão, se nenhum está em vigor e há folga */
  function poupaDecreto(c) { if (decretoAtivo(c)) return 0; const l = Object.values(D.DECRETOS).filter(d => c.nos[d.no].dono === 0 && d.custo.ouro).map(d => d.custo.ouro), m = l.length ? Math.min(...l) : 0; return c.ouro >= m * 2 ? m : 0; }
  /* Recruta o que der, do mais valioso ao mais simples. Devolve {tipo:n}. */
  function recrutarTudo(c, destino, simular) {
    const g = simular ? JSON.parse(JSON.stringify(c)) : c, r = {}, guarda = poupaDecreto(c); g.ouro -= guarda;
    for (const t of ORDEM) { const n = recrutar(g, t, 9999, destino); if (n) r[t] = n; }
    g.ouro += guarda; return r;
  }
  /* Transferência entre exércitos ou guarnição, no mesmo lugar */
  function motivoTransferir(c, de, para, t) {
    const a = de === 'guarnicao' ? null : c.exercitos[de], b = para === 'guarnicao' ? null : c.exercitos[para], na = a ? a.no : 0, nb = b ? b.no : 0;
    if (a && b ? na !== nb : !temRecruta(c, a ? na : nb)) return a && b ? 'Os exércitos precisam estar no mesmo lugar.' : D.txt('soNosFortes');
    if (b && !cabe(c, b, t)) return 'O destino não tem vaga de esquadrão.'; return null;
  }
  function transferir(c, de, para, t, n) {
    if (motivoTransferir(c, de, para, t)) return false; const A = de === 'guarnicao' ? c.guarnicao : c.exercitos[de].esq, P = para === 'guarnicao' ? c.guarnicao : c.exercitos[para].esq;
    const e = A.find(x => x[0] === t); if (!e) return false; n = Math.min(n, e[1]); if (de !== 'guarnicao' && A.length === 1 && n >= e[1]) return false;
    somar(A, t, -n); somar(P, t, n); return true;
  }
  function receber(c, ex, t, n) { somar(cabe(c, ex, t) ? ex.esq : c.guarnicao, t, n); }

  /* ---------- Rotas ---------- */
  /* Caminho mais curto; passa por território próprio e termina no destino. */
  function rotaAte(c, ex, para) {
    if (para === ex.no) return []; const ant = { [ex.no]: -1 }, f = [ex.no];
    for (let i = 0; i < f.length; i++) for (const v of VIZ[f[i]]) if (ant[v] === undefined) { ant[v] = f[i]; if (c.nos[v].dono === 0) f.push(v); }
    if (ant[para] === undefined) return null; const r = []; let k = para; while (k !== ex.no) { r.unshift(k); k = ant[k]; } return r;
  }
  function motivoMarchar(c, ex, para) {
    if (para === ex.no) return 'O exército já está aqui.'; const g = c.generais[ex.general];
    if (g.ferido > 0) return `${D.GENERAIS[ex.general].nome} se recupera por mais ${g.ferido} ${g.ferido > 1 ? 'dias' : 'dia'}.`;
    if (!ex.esq.length) return 'O exército não tem tropas.';
    const r = rotaAte(c, ex, para); if (!r) return 'Nenhuma estrada livre até aqui. Tome antes o nó vizinho.';
    return null;
  }
  function definirRota(c, exId, para) { const ex = c.exercitos[exId]; if (motivoMarchar(c, ex, para)) return false; ex.rota = rotaAte(c, ex, para); return true; }
  const parar = (c, exId) => { c.exercitos[exId].rota = []; };
  function diasRota(c, ex, rota) { const r = rota || ex.rota; if (!r.length) return 0; if (!mods(c, ex.general).marcha) return r.length + ex.parado; let d = 0, i = 0; while (i < r.length) { d++; const a = r[i]; i++; if (i < r.length && c.nos[a].dono === 0 && c.nos[r[i]].dono === 0) i++; } return d + ex.parado; }

  /* ---------- Visão ---------- */
  function visao(c, i) { // 0 só ícone, 1 tipos e faixas, 2 exato
    if (c.nos[i].dono === 0 || c.nos[i].revelado) return 2; if (!VIZ[i].some(v => c.nos[v].dono === 0) && !c.exercitos.some(e => VIZ[i].includes(e.no))) return 0;
    return c.exercitos.some(e => mods(c, e.general).batedor) ? 2 : 1;
  }
  const faixaNumero = n => n <= 1 ? 'um só' : n < 5 ? 'poucos' : n < 10 ? 'um punhado' : n < 20 ? 'uma dezena' : n < 50 ? 'algumas dezenas' : n < 100 ? 'muitas dezenas' : 'uma centena ou mais';
  const faixaCurta = n => n <= 1 ? '1' : [100, 50, 20, 10, 5, 2].find(x => n >= x) + '+';
  const aviso = c => temPredio(c, 'vigia') ? 3 : 0;

  /* ---------- Batalhas ---------- */
  /* Casas Unidas: exército variado luta com ânimo; exército de um ou dois tipos, longe de casa, desanima */
  function uniao(tipos, regiao) { const v = tipos >= R.uniao.muitos ? 1 : tipos <= R.uniao.poucos && regiao >= R.uniao.regiao ? -1 : 0; return { v, tipos }; }
  const uniaoDe = (l, regiao) => uniao(new Set(l.map(e => e[0])).size, regiao);
  function ladoAliado(c, ex, extra, p) {
    const l = { esq: [], atq: c.permanente.atq, def: (c.conselhos.includes('aco') ? 1 : 0) + modDecreto(c, 'def'), moral: faixaMoral(c).comb, atqTipo: {} }, ad = adjacencias(c);
    c.efeitos.forEach(e => { if (e.id === 'atq') l.atq += e.v; if (e.id === 'def') l.def += e.v; });
    if (ad.includes('forja')) ['mil', 'lan', 'gua'].forEach(t => { l.atqTipo[t] = 1; }); if (ad.includes('torre')) ['arq', 'pir'].forEach(t => { l.atqTipo[t] = 1; });
    if (ex) { const g = c.generais[ex.general]; l.esq = ex.esq.map(e => [e[0], e[1], { origem: 'ex' }]); if (!g.ferido) l.general = { id: ex.general, nivel: g.nivel, vigor: Math.min(g.vigor, vigorMax(c, ex.general)), vigorMax: vigorMax(c, ex.general), mods: mods(c, ex.general) }; }
    if (extra) l.esq = l.esq.concat(extra); l.uniao = uniaoDe(l.esq, p ? NOS[p.no].regiao : 0); l.moral += l.uniao.v; return l;
  }
  const furia = no => NOS[no].chefe === 3 ? D.REGIOES[3].furia + 1 : D.REGIOES[NOS[no].regiao].furia;
  /* Quem comanda a guarnição, enquanto estiver vivo */
  const comandante = (c, no) => { const m = D.COMANDANTES[no]; return m && !c.nos[no].jaTomado && c.nos[no].tropa.some(e => e[0] === m.tipo) ? m : null; };
  function furiaIncursao(i) { return D.REGIOES[NOS[i.origem].regiao].furia; }
  const linhaDaGuarnicao = (c, noCampo) => c.guarnicao.slice().sort((a, b) => valorDe([b]) - valorDe([a])).slice(0, Math.max(0, R.esquadroesCampo - 1 - noCampo));
  function defensoresCapital(c, noCampo) {
    const d = temPredio(c, 'vigia') ? 2 : 0, m = [['mil', R.guarnicaoCapital + R.guarnicaoSemana * (semana(c) - 1), { origem: 'milicia', def: d }]];
    linhaDaGuarnicao(c, noCampo || 0).forEach(e => m.push([e[0], e[1], { origem: 'guarnicao', def: d }])); return m;
  }
  /* cfg para o motor de batalha a partir da batalha pendente */
  function cfgBatalha(c, p) {
    p = p || c.batalhas[0]; if (!p) return null; const ex = p.ex !== null && p.ex !== undefined ? c.exercitos[p.ex] : null, inc = p.inc ? c.incursoes.find(i => i.id === p.inc) : null;
    const emb = p.tipo !== 'capital' && c.efeitos.some(e => e.id === 'emboscada'), fu = inc ? furiaIncursao(inc) : furia(p.no);
    const cm = p.tipo === 'assalto' && comandante(c, p.no), m = cm ? cm.mods : {}, nosso = ladoAliado(c, ex, p.tipo === 'capital' ? defensoresCapital(c, ex ? ex.esq.length : 0) : null, p); if (m.moralInimiga) nosso.moral += m.moralInimiga;
    return { semente: p.semente, obst: NOS[p.no].obst, semRecuo: p.tipo === 'capital', atacante: p.tipo === 'assalto' ? 0 : 1, regiao: Math.max(1, NOS[p.no].regiao), emboscada: emb, no: p.no, comandante: cm ? p.no : null, enfermaria: taxaEnfermaria(c, ex ? ex.general : null).total, retirada: dif(c).retirada,
      lados: [nosso, { esq: (inc ? inc.esq : c.nos[p.no].tropa).map(e => e.slice()), atq: fu + dif(c).ataque, def: fu, atqTipo: m.atqTipo, defTipo: m.defTipo }] };
  }
  /* Estimativa para o painel do nó, sem precisar estar lá */
  function cfgHipotetica(c, exId, no) { return cfgBatalha(c, { tipo: 'assalto', ex: exId, no, semente: 1000 + no * 31 + c.dia }); }
  const novaBatalha = (c, p, ev) => { p.semente = inteiro(c, 1, 1e9); c.batalhas.push(p); ev.push(Object.assign({ t: 'batalha' }, p)); };

  function voltarCapital(c, ex) { ex.no = 0; ex.antes = 0; ex.rota = []; c.comboios.forEach(k => { if (k.ex === ex.id) k.dias = 1; }); }
  /* Aplica o resultado de uma batalha terminada (estado b do motor). Devolve o relatório. */
  function concluirBatalha(c, b) {
    const p = c.batalhas.shift(), ev = [], ex = p.ex !== null && p.ex !== undefined ? c.exercitos[p.ex] : null, venceu = b.vencedor === 0, recuo = b.motivo === 'recuo', inc = p.inc ? c.incursoes.find(i => i.id === p.inc) : null, no = NOS[p.no];
    const rel = { venceu, recuo, motivo: b.motivo, tipo: p.tipo, no: p.no, rodadas: b.rodada, esq: [], inim: [], saque: {}, moral: 0, xp: 0, eventos: ev, ex: p.ex };
    const taxa = venceu ? taxaEnfermaria(c, ex ? ex.general : null) : { total: dif(c).retirada, itens: [['Retirada dos feridos', dif(c).retirada]] }; rel.taxa = taxa;
    if (b.lados[0].general && ex) c.generais[ex.general].vigor = b.lados[0].general.vigor;
    const novo = [], guarn = []; let abatido = 0;
    b.esq.forEach(s => {
      if (s.lado === 0) {
        const perdeu = s.n0 - s.n, volta = recuo ? 0 : Math.floor(perdeu * taxa.total / 100 + 0.5), fica = s.n + volta;
        rel.esq.push({ tipo: s.tipo, antes: s.n0, perdeu, volta, fica, origem: s.origem });
        if (s.origem === 'ex') { if (fica > 0) somar(novo, s.tipo, fica); } else if (s.origem === 'guarnicao' && fica > 0) somar(guarn, s.tipo, fica);
        if (s.origem !== 'milicia') { c.est.baixas += perdeu - volta; c.est.recuperados += volta; }
      } else { rel.inim.push({ tipo: s.tipo, antes: s.n0, perdeu: s.n0 - s.n }); abatido += (s.n0 - s.n) * U[s.tipo].ouro; c.est.abatidos += s.n0 - s.n; }
    });
    if (ex) { ex.esq = novo.length ? novo : [['mil', 5]]; }
    if (p.tipo === 'capital') { const lutou = new Set(b.esq.filter(s => s.origem === 'guarnicao').map(s => s.tipo)); c.guarnicao = guarn.concat(c.guarnicao.filter(e => !lutou.has(e[0]))); }
    c.efeitos = c.efeitos.filter(e => e.id !== 'emboscada' || p.tipo === 'capital'); c.est.batalhas++;
    const sobra = b.esq.filter(s => s.lado === 1 && s.n > 0).map(s => [s.tipo, s.n]);
    if (ex) { rel.xp = Math.round(venceu ? abatido : abatido * 0.5); ganharXp(c, ex.general, rel.xp, ev); }
    if (venceu) {
      c.est.vitorias++; rel.moral = mudarMoral(c, no.chefe && p.tipo === 'assalto' ? R.moralChefe : R.moralVitoria);
      if (p.tipo === 'assalto') { const sq = c.nos[p.no].jaTomado ? {} : no.saque, extra = 1 + ((ex && mods(c, ex.general).saque) || 0) / 100; if (sq.ouro) rel.saque.ouro = Math.round(sq.ouro * extra); if (sq.material) rel.saque.material = sq.material; tomarNo(c, p.no, ev); }
      if (inc) { c.incursoes = c.incursoes.filter(i => i !== inc); c.est.incursoes++; rel.saque.ouro = Math.round(valorDe(inc.esq) * 0.12 * (1 + ((ex && mods(c, ex.general).saque) || 0) / 100) / 10) * 10; anotar(c, `Incursão destruída em ${no.nome}.`); }
      c.ouro += rel.saque.ouro || 0; c.material += rel.saque.material || 0;
    } else {
      if (recuo) { rel.moral = mudarMoral(c, R.moralRecuo); if (p.tipo === 'assalto') ex.no = ex.antes; else if (ex) { const v = VIZ[ex.no].filter(v => c.nos[v].dono === 0).sort((a, d) => distNos(c, a, 0) - distNos(c, d, 0))[0]; if (v !== undefined) ex.no = v; } ex.rota = []; }
      else { c.est.derrotas++; rel.moral = mudarMoral(c, R.moralDerrota); c.proxIncursao = Math.max(c.proxIncursao, c.dia + R.folegoDerrota); if (ex) { c.generais[ex.general].ferido = 3; voltarCapital(c, ex); } }
      if (inc) inc.esq = sobra; else { c.nos[p.no].tropa = sobra; c.nos[p.no].abalada = true; }
      anotar(c, recuo ? `Retirada de ${no.nome}.` : `Derrota em ${no.nome}.`);
      if (p.tipo === 'capital') { c.fim = { venceu: false, motivo: 'capital' }; ev.push({ t: 'fim' }); }
      else if (inc) chegadaIncursao(c, inc, ev);
    }
    if (venceu && p.tipo === 'incursao' && ex.no === p.no && c.nos[p.no].dono === 1) { // vencida a incursão, resta a guarnição do nó
      if (c.nos[p.no].tropa.length) novaBatalha(c, { tipo: 'assalto', no: p.no, ex: ex.id }, ev); else tomarNo(c, p.no, ev);
    }
    if (p.tipo === 'capital' && venceu) anotar(c, D.txt('capitalResiste'));
    // batalhas que perderam o sentido
    c.batalhas = c.batalhas.filter(q => !(q.inc && !c.incursoes.some(i => i.id === q.inc)) && !(q.ex !== null && q.ex !== undefined && c.exercitos[q.ex].no !== q.no && q.tipo !== 'capital') && !(q.tipo === 'assalto' && c.nos[q.no].dono === 0));
    return rel;
  }
  /* Desistir antes do primeiro golpe: volta ao nó anterior, sem perdas. */
  function motivoEvitar(c) { const p = c.batalhas[0]; return !p ? 'Sem batalha.' : p.tipo === 'capital' ? 'A capital não pode ser abandonada.' : p.tipo === 'incursao' ? 'A incursão já está sobre o exército.' : null; }
  function evitarBatalha(c) { if (motivoEvitar(c)) return false; const p = c.batalhas.shift(), ex = c.exercitos[p.ex]; ex.no = ex.antes; ex.rota = []; return true; }

  function tomarNo(c, i, ev) {
    const n = c.nos[i], primeiro = !n.jaTomado; n.dono = 0; n.tropa = []; n.jaTomado = true; c.avanco = c.dia; ev.push({ t: 'tomado', no: i, primeiro }); anotar(c, primeiro ? D.txt('tomado', { no: NOS[i].nome }) : `${NOS[i].nome} foi retomado.`);
    if (primeiro && NOS[i].casa) c.casas.push(i);
    if (primeiro && NOS[i].chefe) {
      if (NOS[i].chefe === 3) { c.fim = { venceu: true }; ev.push({ t: 'fim' }); return; }
      c.conselhoPendente = NOS[i].chefe; c.treguaAte = c.dia + 7; c.proxIncursao = Math.max(c.proxIncursao, c.dia + 7);
      if (NOS[i].chefe === 1) c.segundoPendente = true; if (NOS[i].chefe === 2 && !c.cartasUsadas.includes('brinde')) { c.carta = 'brinde'; c.cartasUsadas.push('brinde'); }
    }
  }
  function escolherConselho(c, id) {
    if (!c.conselhoPendente) return false; const o = D.CONSELHOS[c.conselhoPendente].opcoes.find(x => x.id === id); if (!o) return false;
    c.conselhos.push(id); c.conselhoPendente = null; c.est.escolhas.push(o.nome); return true;
  }
  function escolherSegundo(c, id) {
    if (!c.segundoPendente || c.generais[id]) return false; const nv = Math.max(1, c.generais[c.exercitos[0].general].nivel - 1); novoGeneral(c, id, nv); c.generais[id].pendentes = nv - 1;
    c.exercitos.push(exercitoNovo(c, id, [['mil', 24], ['arq', 12], ['lan', 8]])); c.segundoPendente = false; anotar(c, `${D.GENERAIS[id].nome} assume o segundo exército.`); return true;
  }

  /* ---------- Incursões ---------- */
  function regiaoAtual(c) { const i = NOS.findIndex((n, k) => n.chefe && c.nos[k].dono === 1 && !c.nos[k].jaTomado); return i < 0 ? 3 : NOS[i].regiao; }
  function criarIncursao(c, ev) {
    const reg = regiaoAtual(c), cand = NOS.map((n, i) => i).filter(i => NOS[i].regiao === reg && c.nos[i].dono === 1 && !c.nos[i].jaTomado).sort((a, b) => valorDe(guarnicaoPlena(NOS[b], dif(c), semana(c)).filter(e => !U[e[0]].chefe)) - valorDe(guarnicaoPlena(NOS[a], dif(c), semana(c)).filter(e => !U[e[0]].chefe)));
    if (!cand.length) return; const o = cand[0], mx = c.efeitos.find(e => e.id === 'incursaoMaior'), f = (mx ? 1 + mx.v / 100 : 1) * (1 - R.incursaoVaria + 2 * R.incursaoVaria * sorte(c)); c.efeitos = c.efeitos.filter(e => e !== mx);
    // a horda mede o seu maior exército: a incursão é uma parte dele, entre um mínimo e um teto dados pela maior guarnição da região
    const base = guarnicaoPlena(NOS[o], dif(c), semana(c)).filter(e => !U[e[0]].chefe), vb = valorDe(base), nosso = Math.max(...c.exercitos.map(e => valorDe(e.esq))), total = lim(nosso * dif(c).incursaoMede, vb * dif(c).incursaoPiso, vb * R.incursaoTeto) * f, tipos = base.slice().sort((a, b) => b[1] * U[b[0]].ouro - a[1] * U[a[0]].ouro).slice(0, 4), soma = valorDe(tipos);
    const esq = tipos.map(([t, n]) => [t, Math.max(1, Math.round(n * total / soma))]);
    const inc = { id: ++c.seqInc, origem: o, no: o, esq, espera: 1, vista: false }; c.incursoes.push(inc); c.proxIncursao = Math.max(c.proxIncursao, c.dia) + dif(c).incursaoIntervalo; verIncursao(c, inc, ev); anotar(c, `Uma incursão deixa ${NOS[o].nome}.`);
  }
  function rotaIncursao(c, inc) { const d = NOS.map((_, i) => distNos(c, i, 0)); let k = inc.no; const r = []; while (k !== 0) { k = VIZ[k].slice().sort((a, b) => d[a] - d[b] || (c.nos[b].dono === 1) - (c.nos[a].dono === 1) || a - b)[0]; r.push(k); } return r; }
  function etaIncursao(c, inc) { const r = rotaIncursao(c, inc); return inc.espera + r.length + r.slice(0, -1).filter(i => c.nos[i].dono === 0).length; }
  function verIncursao(c, inc, ev) { if (!inc.vista) { inc.vista = true; ev.push({ t: 'incursao', id: inc.id, dias: etaIncursao(c, inc) }); } }
  function chegadaIncursao(c, inc, ev) { // toma o nó onde está, se for nosso
    if (inc.no !== 0 && c.nos[inc.no].dono === 0) { c.nos[inc.no].dono = 1; c.nos[inc.no].tropa = []; inc.espera = 1; inc.esq.forEach(e => { e[1] = Math.max(1, Math.round(e[1] * (1 - R.incursaoDesgaste / 100))); }); const m = mudarMoral(c, R.moralNo); ev.push({ t: 'perdido', no: inc.no, moral: m }); anotar(c, `${NOS[inc.no].nome} caiu.`); }
  }
  function moverIncursoes(c, ev) {
    for (const inc of c.incursoes.slice()) {
      if (c.batalhas.some(b => b.inc === inc.id)) continue; if (inc.espera > 0) { inc.espera--; continue; }
      const p = rotaIncursao(c, inc)[0]; if (p === undefined) continue; const de = inc.no; inc.no = p; ev.push({ t: 'incursaoAnda', id: inc.id, de, para: p });
      const ex = c.exercitos.find(e => e.no === p && e.esq.length);
      if (p === 0) { novaBatalha(c, { tipo: 'capital', no: 0, ex: ex ? ex.id : null, inc: inc.id }, ev); if (ex) ex.rota = []; }
      else if (ex) { ex.rota = []; novaBatalha(c, { tipo: 'incursao', no: p, ex: ex.id, inc: inc.id }, ev); }
      else chegadaIncursao(c, inc, ev);
    }
  }

  /* ---------- Cartas ---------- */
  function sortearCarta(c, ev) {
    if (c.carta || c.dia < c.proxCarta || !c.proxCarta) return; const ok = Object.keys(D.CARTAS).filter(k => !D.CARTAS[k].especial && !c.cartasUsadas.includes(k) && (k !== 'nomes' || c.est.baixas > 0));
    if (!ok.length) return; const id = c.cartasUsadas.length === 0 ? 'celeiros' : ok[inteiro(c, 0, ok.length - 1)];
    c.carta = id; c.cartasUsadas.push(id); c.proxCarta = c.dia + inteiro(c, 4, 5); ev.push({ t: 'carta', id });
  }
  const quantos = (l, t) => (l.find(x => x[0] === t) || [0, 0])[1];
  const doExercito = (ex, t) => Math.max(0, quantos(ex.esq, t) - (ex.esq.length === 1 ? 1 : 0)); // o exército nunca fica vazio
  const disponiveis = (c, ex, t) => doExercito(ex, t) + quantos(c.guarnicao, t);
  function cobrar(c, ex, t, n) { const a = Math.min(n, doExercito(ex, t)); somar(ex.esq, t, -a); somar(c.guarnicao, t, -(n - a)); }
  function motivoOpcao(c, i) {
    const o = c.carta && D.CARTAS[c.carta].opcoes[i]; if (!o) return 'Sem carta.'; const e = o.ef, ex = c.exercitos[0];
    if (e.ouro < 0 && c.ouro < -e.ouro) return `${-e.ouro - c.ouro === 1 ? 'Falta' : 'Faltam'} ${-e.ouro - c.ouro} de Ouro.`; if (o.exige && !temPredio(c, o.exige)) return `Exige ${ED[o.exige].nome}.`;
    if (e.tropas) for (const t in e.tropas) if (e.tropas[t] < 0 && disponiveis(c, ex, t) < -e.tropas[t]) return `Precisa de ${-e.tropas[t]} ${U[t].nome}, sem esvaziar o exército.`;
    return null;
  }
  function decidirCarta(c, i) {
    if (motivoOpcao(c, i)) return null; const o = D.CARTAS[c.carta].opcoes[i], e = o.ef, ex = c.exercitos[0], ev = [], g = c.generais[ex.general];
    if (e.ouro) c.ouro += e.ouro; if (e.ouroPct) c.ouro = Math.round(c.ouro * (1 + e.ouroPct / 100)); if (e.material) c.material += e.material; if (e.graca) c.graca += e.graca; if (e.moral) mudarMoral(c, e.moral); if (e.moralFixa) { c.moral = e.moralFixa; c.moralZero = 0; }
    if (e.tropas) for (const t in e.tropas) if (e.tropas[t] < 0) cobrar(c, ex, t, -e.tropas[t]); else receber(c, ex, t, e.tropas[t]);
    if (e.atq) c.efeitos.push({ id: 'atq', v: e.atq.v, ate: c.dia + e.atq.dias, nome: o.nome }); if (e.def) c.efeitos.push({ id: 'def', v: e.def.v, ate: c.dia + e.def.dias, nome: o.nome });
    if (e.emboscada) c.efeitos.push({ id: 'emboscada', nome: o.nome }); if (e.obraMetade) c.efeitos.push({ id: 'obraMetade', nome: o.nome }); if (e.cavMais) c.efeitos.push({ id: 'cavMais', v: e.cavMais, nome: o.nome });
    if (e.incursaoMaior) c.efeitos.push({ id: 'incursaoMaior', v: e.incursaoMaior, nome: o.nome }); if (e.vigorMax) { c.permanente.vigorMax += e.vigorMax; g.vigor += e.vigorMax; } if (e.atqPerm) c.permanente.atq += e.atqPerm;
    if (e.vigor) g.vigor = Math.min(vigorMax(c, ex.general), g.vigor + e.vigor); if (e.parar) ex.parado += e.parar;
    if (e.baixas) { const m = ex.esq.slice().sort((a, b) => b[1] * U[b[0]].ouro - a[1] * U[a[0]].ouro)[0]; if (m) m[1] = Math.max(1, m[1] - Math.max(1, Math.round(m[1] * e.baixas / 100))); }
    if (e.revelar) NOS.map((_, k) => k).filter(k => c.nos[k].dono === 1 && !c.nos[k].revelado && !NOS[k].chefe).slice(0, e.revelar).forEach(k => { c.nos[k].revelado = true; ev.push({ t: 'revelado', no: k }); });
    c.est.escolhas.push(`${D.CARTAS[c.carta].titulo}: ${o.nome}`); anotar(c, `${D.CARTAS[c.carta].titulo}: ${o.nome.toLowerCase()}.`); c.carta = null; return ev;
  }

  /* ---------- Bênçãos ---------- */
  function motivoBencao(c, id) {
    const b = D.BENCAOS[id]; if (c.bencaoDia === c.dia) return 'Um por dia. Volte amanhã.'; if (c.graca < b.graca) return `${b.graca - c.graca === 1 ? 'Falta' : 'Faltam'} ${b.graca - c.graca} de ${D.RECURSOS.graca.nome}.`; if (id === 'obra' && !c.obra) return 'Nenhuma obra em andamento.'; if (id === 'moral' && c.moral >= 100) return 'A moral já está no máximo.'; return null;
  }
  function bencao(c, id, exId) {
    if (motivoBencao(c, id)) return null; const ev = [], ex = c.exercitos[exId || 0]; if (id === 'vigor') { const g = c.generais[ex.general]; if (g.vigor >= vigorMax(c, ex.general)) return null; g.vigor = Math.min(vigorMax(c, ex.general), g.vigor + 10); }
    if (id === 'moral') mudarMoral(c, 10); if (id === 'obra') concluirObra(c, ev); if (id === 'sentinelas') receber(c, ex, 'sen', 3);
    c.graca -= D.BENCAOS[id].graca; c.bencaoDia = c.dia; return ev;
  }

  /* ---------- Tempo ---------- */
  /* O que precisa ser resolvido antes de o dia passar */
  /* Casa nobre libertada: a cena aparece uma vez por lugar */
  function verCasa(c) { const no = c.casas.shift(); return no; }
  /* Estado vindo de um salvamento: confere cada campo, porque o arquivo pode estar velho ou estragado */
  const num = (v, a, z) => Number.isFinite(v) && v >= (a === undefined ? -Infinity : a) && v <= (z === undefined ? Infinity : z), int = (v, a, z) => Number.isInteger(v) && num(v, a, z);
  const tropas = l => Array.isArray(l) && l.every(e => Array.isArray(e) && U[e[0]] && int(e[1], 1)), lista = (l, f) => Array.isArray(l) && l.every(f), noOk = i => int(i, 0, NOS.length - 1);
  function valido(c) {
    try {
      return !!c && c.v === 1 && !!D.DIFICULDADES[c.dif] && int(c.rng) && int(c.dia, 1) && num(c.ouro, 0) && num(c.material, 0) && num(c.graca, 0) && num(c.moral, 0, 100) && [c.contaGraca, c.moralZero, c.avanco, c.proxIncursao, c.seqInc, c.treguaAte, c.proxCarta, c.bencaoDia, c.guia].every(v => Number.isFinite(v))
        && Array.isArray(c.nos) && c.nos.length === NOS.length && c.nos.every(n => (n.dono === 0 || n.dono === 1) && tropas(n.tropa))
        && !!c.generais && Object.keys(c.generais).length > 0 && Object.keys(c.generais).every(id => { const g = c.generais[id]; return D.GENERAIS[id] && int(g.nivel, 1, D.NIVEIS.max) && num(g.xp, 0) && num(g.vigor, 0) && num(g.ferido, 0) && int(g.pendentes, 0, D.NIVEIS.max) && Array.isArray(g.melhorias); })
        && lista(c.exercitos, (e, i) => e.id === i && D.GENERAIS[e.general] && c.generais[e.general] && noOk(e.no) && noOk(e.antes) && num(e.parado, 0) && lista(e.rota, noOk) && tropas(e.esq) && e.esq.length > 0) && c.exercitos.length > 0
        && tropas(c.guarnicao) && lista(c.comboios, k => c.exercitos[k.ex] && U[k.tipo] && int(k.n, 1) && num(k.dias)) && !!c.reserva && Object.keys(U).every(t => !U[t].cresc || num(c.reserva[t], 0))
        && Array.isArray(c.predios) && c.predios.length === 9 && c.predios.every(p => !p || ED[p.id]) && (!c.obra || (ED[c.obra.id] && int(c.obra.slot, 0, 8) && num(c.obra.dias) && num(c.obra.ouro) && num(c.obra.material))) && Array.isArray(c.erguidos)
        && lista(c.incursoes, i => noOk(i.no) && noOk(i.origem) && int(i.id) && num(i.espera) && tropas(i.esq) && i.esq.length > 0) && lista(c.batalhas, p => ['assalto', 'incursao', 'capital'].includes(p.tipo) && noOk(p.no) && int(p.semente) && (p.ex === null || p.ex === undefined || !!c.exercitos[p.ex]) && (!p.inc || c.incursoes.some(i => i.id === p.inc)))
        && lista(c.efeitos, e => e && typeof e.id === 'string') && lista(c.conselhos, x => typeof x === 'string') && (!c.conselhoPendente || !!D.CONSELHOS[c.conselhoPendente]) && (!c.carta || !!D.CARTAS[c.carta]) && lista(c.cartasUsadas, k => !!D.CARTAS[k]) && lista(c.casas, i => noOk(i) && NOS[i].casa)
        && (!c.decreto || (!!D.DECRETOS[c.decreto.id] && num(c.decreto.ate))) && !!c.permanente && num(c.permanente.atq) && num(c.permanente.vigorMax) && lista(c.diario, x => num(x.dia) && typeof x.texto === 'string') && !!c.est && ['batalhas', 'vitorias', 'derrotas', 'baixas', 'recuperados', 'abatidos', 'incursoes', 'recrutas', 'maior'].every(k => Number.isFinite(c.est[k])) && Array.isArray(c.est.escolhas);
    } catch (e) { return false; }
  }
  /* Completa o que uma versão mais nova acrescentou e devolve o estado pronto para jogar, ou null */
  function restaurar(c) {
    try {
      if (!c || typeof c !== 'object' || !D.DIFICULDADES[c.dif]) return null; const m = novo({ semente: 1, dif: c.dif, general: c.exercitos && c.exercitos[0] && D.GENERAIS[c.exercitos[0].general] ? c.exercitos[0].general : undefined });
      for (const k of ['decreto', 'erguidos', 'efeitos', 'conselhos', 'conselhoPendente', 'cartasUsadas', 'permanente', 'comboios', 'guarnicao', 'diario', 'casas', 'contaGraca', 'moralZero', 'bencaoDia', 'guia', 'chamaUsada', 'segundoPendente']) if (c[k] === undefined) c[k] = m[k];
      if (c.avanco === undefined) c.avanco = c.dia; if (c.est) for (const k in m.est) if (c.est[k] === undefined) c.est[k] = m.est[k];
      return valido(c) ? c : null;
    } catch (e) { return null; }
  }
  function pendencia(c) { return c.fim ? 'fim' : c.batalhas.length ? 'batalha' : c.casas.length ? 'casa' : melhoriaPendente(c) ? 'nivel' : c.conselhoPendente ? 'conselho' : c.segundoPendente ? 'segundo' : c.carta ? 'carta' : null; }
  function marchar(c, ex, ev) {
    if (ex.parado > 0) { ex.parado--; return; } if (!ex.rota.length || c.generais[ex.general].ferido > 0) return;
    let passos = mods(c, ex.general).marcha ? 2 : 1; const de = ex.no, trilha = [de];
    while (passos-- > 0 && ex.rota.length) {
      const p = ex.rota[0]; if (!VIZ[ex.no].includes(p)) { ex.rota = []; break; } if (trilha.length > 1 && (c.nos[p].dono !== 0 || c.nos[ex.no].dono !== 0)) break;
      ex.antes = ex.no; ex.no = p; ex.rota.shift(); trilha.push(p); const inc = c.incursoes.find(i => i.no === p);
      if (inc) { ex.rota = []; ev.push({ t: 'marcha', ex: ex.id, trilha }); novaBatalha(c, { tipo: 'incursao', no: p, ex: ex.id, inc: inc.id }, ev); return; }
      if (c.nos[p].dono === 1) {
        ex.rota = []; ev.push({ t: 'marcha', ex: ex.id, trilha });
        if (c.nos[p].tropa.length) novaBatalha(c, { tipo: 'assalto', no: p, ex: ex.id }, ev); else { tomarNo(c, p, ev); mudarMoral(c, 2); } return;
      }
    }
    if (trilha.length > 1) { ev.push({ t: 'marcha', ex: ex.id, trilha }); if (!ex.rota.length) ev.push({ t: 'chegada', ex: ex.id, no: ex.no }); }
  }
  function avancarDia(c) {
    if (pendencia(c)) return null; const ev = []; c.dia++; const r = renda(c); c.ouro += r.ouro; c.material += r.material;
    c.contaGraca++; if (c.contaGraca >= R.gracaDias) { c.contaGraca = 0; c.graca += r.graca; ev.push({ t: 'graca', v: r.graca }); }
    ev.push({ t: 'dia', dia: c.dia, ouro: r.ouro, material: r.material });
    if (c.moral > 50) c.moral--; else if (c.moral < 50 && c.moral > 0) c.moral++; if (modDecreto(c, 'moral')) mudarMoral(c, modDecreto(c, 'moral'));
    const par = marchaParada(c); if (par.perda) { if (c.moral > R.paradaPiso) mudarMoral(c, -Math.min(par.perda, c.moral - R.paradaPiso)); // sozinha, nunca encerra a campanha
      if (par.dias === par.limite + 1) ev.push({ t: 'parada', perda: par.perda }); }
    if (c.decreto && c.dia > c.decreto.ate) { ev.push({ t: 'decretoFim', id: c.decreto.id }); c.decreto = null; }
    c.efeitos = c.efeitos.filter(e => !e.ate || c.dia <= e.ate);
    for (const id in c.generais) { const g = c.generais[id], ex = c.exercitos.find(e => e.general === id); if (g.ferido > 0 && --g.ferido === 0) ev.push({ t: 'recuperado', general: id }); g.vigor = Math.min(vigorMax(c, id), ex && ex.no === 0 ? 999 : g.vigor + R.vigorDia); }
    c.comboios.forEach(k => { k.dias--; if (k.dias <= 0) { receber(c, c.exercitos[k.ex], k.tipo, k.n); ev.push({ t: 'reforco', ex: k.ex, tipo: k.tipo, n: k.n }); } }); c.comboios = c.comboios.filter(k => k.dias > 0);
    if (c.obra && --c.obra.dias <= 0) concluirObra(c, ev);
    if ((c.dia - 1) % 7 === 0) {
      const novos = {}; for (const t in c.reserva) { const n = crescimento(c, t); if (n) { novos[t] = n; c.reserva[t] += n; } } c.efeitos = c.efeitos.filter(e => e.id !== 'cavMais');
      c.nos.forEach((n, i) => { if (n.dono === 1 && !n.jaTomado) reforcar(n, guarnicaoPlena(NOS[i], dif(c), semana(c))); });
      ev.push({ t: 'semana', n: semana(c), novos });
    }
    c.exercitos.forEach(ex => marchar(c, ex, ev)); if (c.fim) return ev;
    moverIncursoes(c, ev);
    if (c.dia >= c.proxIncursao - aviso(c) && c.dia > c.treguaAte - aviso(c) && c.incursoes.length < 2 && regiaoAtual(c)) { criarIncursao(c, ev); if (aviso(c)) { const i = c.incursoes[c.incursoes.length - 1]; i.espera += aviso(c); } }
    if (c.moral <= 0) {
      c.moralZero++; ev.push({ t: 'moralZero', dias: 3 - c.moralZero });
      if (!c.chamaUsada && !c.carta) { c.chamaUsada = true; c.carta = 'chama'; ev.push({ t: 'carta', id: 'chama' }); } else if (c.moralZero >= 3) { c.fim = { venceu: false, motivo: 'moral' }; ev.push({ t: 'fim' }); }
    } else c.moralZero = 0;
    if (c.proxCarta === 0 && c.est.vitorias > 0) c.proxCarta = c.dia; if (!c.fim && !c.batalhas.length) sortearCarta(c, ev); if (c.fim) c.batalhas = [];
    return ev;
  }
  const PARA = ['batalha', 'obra', 'carta', 'incursao', 'perdido', 'semana', 'chegada', 'tomado', 'fim', 'reforco', 'recuperado', 'moralZero', 'nivel', 'decretoFim', 'parada'];
  const interrompe = ev => ev.some(e => PARA.includes(e.t));
  function avancarAte(c, max) { // até algo acontecer; devolve lista de dias (cada um com seus eventos)
    const dias = []; for (let i = 0; i < (max || 14); i++) { const ev = avancarDia(c); if (!ev) break; dias.push(ev); if (interrompe(ev) || pendencia(c) || c.incursoes.some(x => etaIncursao(c, x) === 1)) break; } return dias;
  }

  /* ---------- Objetivo e fim ---------- */
  function objetivo(c) {
    if (c.fim) return { texto: 'A campanha terminou.' }; const perigo = c.incursoes.map(i => [etaIncursao(c, i), i]).sort((a, b) => a[0] - b[0])[0];
    if (perigo && perigo[0] <= 3) return { texto: D.txt('defenda', { dias: `${perigo[0]} ${perigo[0] > 1 ? 'dias' : 'dia'}` }), no: perigo[1].no, perigo: true };
    const ab = NOS.map((_, i) => i).filter(i => c.nos[i].dono === 1 && VIZ[i].some(v => c.nos[v].dono === 0)); const ret = ab.find(i => c.nos[i].jaTomado); if (ret !== undefined) return { texto: `Retome ${NOS[ret].nome}.`, no: ret };
    const ch = ab.find(i => NOS[i].chefe); if (ch !== undefined) return { texto: NOS[ch].chefe === 3 ? D.txt('objetivoFinal') : D.txt('objetivoNinho', { no: NOS[ch].nome }), no: ch };
    if (ab.length === 1) return { texto: `Tome ${NOS[ab[0]].nome}.`, no: ab[0] }; return ab.length ? { texto: `Abra caminho: ${ab.map(i => NOS[i].nome).join(' ou ')}.`, no: ab[0] } : { texto: 'Avance.' };
  }
  function balanco(c) {
    const nos = c.nos.filter(n => n.dono === 0).length - 1, d = c.dia; let tit; const T = D.TEXTOS.titulos;
    if (!c.fim || !c.fim.venceu) tit = nos >= 9 ? T.quase : nos >= 4 ? T.brasa : T.nome;
    else tit = c.est.derrotas === 0 && d <= 45 ? T.limpa : d <= 45 ? T.rapida : c.est.baixas < c.est.recuperados ? T.nomes : d <= 70 ? T.media : T.longa;
    return { titulo: tit, dias: d, nos, total: NOS.length - 1 };
  }

  const CAMPANHA = { poupaDecreto, uniaoDe, restaurar, linhaDaGuarnicao, marchaParada, faixaCurta, decretoAtivo, motivoDecreto, decretar, comandante, ORDEM, novo, valido, verCasa, VIZ, valorDe, semana, dif, mods, vigorMax, vagas, melhoriaPendente, escolherMelhoria, renda, faixaMoral, crescimento, taxaEnfermaria, LADOS, adjacencias, adjacenciaEm, custoObra, motivoObra, construir, motivoMelhoria, melhorar, motivoDemolir, demolir, cancelarObra, temPredio, temRecruta, cabe, diasReforco, motivoRecrutar, maxRecrutar, recrutar, recrutarTudo, motivoTransferir, transferir, rotaAte, motivoMarchar, definirRota, parar, diasRota, visao, faixaNumero, cfgBatalha, cfgHipotetica, defensoresCapital, concluirBatalha, motivoEvitar, evitarBatalha, escolherConselho, escolherSegundo, regiaoAtual, rotaIncursao, etaIncursao, motivoOpcao, decidirCarta, motivoBencao, bencao, pendencia, avancarDia, avancarAte, objetivo, balanco, distNos, furia, furiaIncursao, interrompe, diasPara: (c, ex, para) => { const r = rotaAte(c, ex, para); return r ? diasRota(c, ex, r) : null; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = CAMPANHA; else raiz.CAMPANHA = CAMPANHA;
})(typeof window !== 'undefined' ? window : globalThis);
