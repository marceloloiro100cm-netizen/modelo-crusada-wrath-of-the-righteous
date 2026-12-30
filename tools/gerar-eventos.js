/* Converte docs/roteiro/eventos-v2.js (eventos, únicas, festas, boatos, decretos, vitória) em campanhas/marcha-de-ferro/eventos.js.
   Rodar de novo sempre que um texto mudar: node tools/gerar-eventos.js && node tools/gerar-assets.js && node tools/validar-campanha.js
   Só muda a forma: o que o roteiro escreve para gente (retorno, fonte, arte que falta) fica de fora, e as condições em palavras viram condições do motor.
   Tudo o que aqui parece da Marcha é dado; as regras que leem isto são comuns (js/campanha.js, js/mecanicas.js, js/tracos.js). */
'use strict';
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), E = require('../docs/roteiro/eventos-v2.js'); for (const f of ['registro', 'comum', 'comum-textos', 'mundo']) require('../js/' + f + '.js');
const DEST = 'campanhas/marcha-de-ferro/eventos.js', COMUM = CAMPANHAS.comumMontado(), erros = [], FORA = ['retorno', 'fonte', 'arteFutura', 'arteNova', 'garantida', 'trocaPor'];
/* NOVA_MECANICA sobe um nível, como em gerar-marcha.js, e as notas de trabalho saem */
const limpa = x => { if (Array.isArray(x)) return x.map(limpa); if (!x || typeof x !== 'object') return x; const o = {}; for (const k in x) { if (FORA.includes(k)) continue; if (k === 'NOVA_MECANICA') { const n = limpa(x[k]); for (const q in n) o[q] = q === 'mods' ? n.mods : n[q]; } else if (k === 'nota' && /^Unidade única: /.test(x[k])) { const t = x[k].replace(/^Unidade única: [^.]*\.\s*/, ''); if (t) o[k] = t; } // a tela já mostra a ficha da criatura
    else if (!(k === 'mods' && x.NOVA_MECANICA && x.NOVA_MECANICA.mods)) o[k] = limpa(x[k]); } return o; };
const iniciais = nome => nome.replace(/,.*$/, '').split(' ').filter(p => /^[A-ZÀ-Ú]/.test(p) || nome.split(' ').length < 3).map(p => p[0]).slice(-2).join('').toUpperCase();
/* Pinturas refeitas e já aprovadas: escreva aqui a chave da carta e "arteFutura" toma o lugar da reserva. Vale também para decreto. Ex.: ['golem', 'condessa'] */
const APROVADAS = ['carvalho', 'golem', 'condessa', 'martelos', 'armaduras', 'oleg', 'mensageiros'], pronta = (id, k) => (APROVADAS.includes(id) && k.arteFutura ? Object.assign({}, k, { arte: k.arteFutura }) : k);
/* "lugar 4 tomado", "terceira vala", "vitória": condições escritas em palavras */
const quando = t => { if (typeof t !== 'string') return t; let m; if (/^in[ií]cio/.test(t)) return null; if ((m = /lugar (\d+) tomado/.exec(t))) return { depois: +m[1] }; if ((m = /(primeira|segunda|terceira|quarta|quinta|sexta) vala/.exec(t))) return { valas: ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'].indexOf(m[1]) + 1 }; if (/^vit[oó]ria/.test(t)) return { venceu: true }; erros.push(`não entendi a condição "${t}"`); return null; };
const sem = (o, ...k) => { const x = Object.assign({}, o); k.forEach(q => delete x[q]); return x; };

/* Quando cada voz da coluna cabe. As que só existem nesta história estão aqui porque dependem dos lugares dela */
const VOZ = { marcha: null, inverno: { estacao: 'inverno' }, verao: { estacao: 'verao' }, moralAlta: { moral: 'inspirada' }, moralBaixa: { moral: 'abatida' }, vitoria: null, vespera: { depois: 12, antes: 13 }, mesaPosta: { decreto: 'celeiros' }, halfhap: { exercitoEm: 4 }, dragaoVivo: { depois: 2, antes: 9 }, neidlig: { exercitoEm: 12 }, comUnica: { unica: true } };
for (const k in E.VOZES) if (!(k in VOZ)) erros.push(`VOZES.${k}: diga em tools/gerar-eventos.js quando ela cabe`);

const documento = d => ({ arte: d.arte, formula: d.formula, texto: d.texto, dado: d.dado, arauto: d.arauto, reacao: d.reacao }), P = {
  CARTAS: limpa(Object.fromEntries(Object.entries(E.EVENTOS).map(([id, k]) => [id, pronta(id, k)]))),
  UNICAS: limpa(E.UNICAS),
  TRACOS: E.TRACOS_UNICOS,
  PESSOAS: Object.fromEntries(Object.entries(E.PESSOAS_NOVAS).map(([k, p]) => [k, p.rosto ? p : Object.assign({ iniciais: iniciais(p.nome) }, p)])),
  CALENDARIO: { festas: limpa(E.FESTIVAIS), dias: limpa(E.COSTUMES) },
  RUMORES: limpa(E.BOATOS),
  VOZES: Object.entries(E.VOZES).filter(([k]) => k !== 'vitoria').map(([k, falas]) => (VOZ[k] ? { quando: VOZ[k], falas } : { falas })),
  VIDA_HAWKHAR: E.VIDA_HAWKHAR, COSTUME_DO_LUGAR: E.COSTUME_DO_LUGAR, CANCAO: Object.assign({}, E.CANCAO, { estrofes: E.CANCAO.estrofes.map(e => { const q = quando(e.quando); return q ? { quando: q, versos: e.versos } : { versos: e.versos }; }) }), CHANCELARIA: E.CHANCELARIA,
  /* O decreto novo: "resumo" é o efeito, para a lista; o texto por extenso é o documento */
  DECRETOS: Object.fromEntries(Object.entries(E.DECRETOS_NOVOS).map(([id, d]) => { const x = limpa(d); return [id, { nome: x.nome, icone: x.icone, no: x.no, dias: x.dias, custo: x.custo, texto: x.resumo, mods: x.mods }]; })),
  DOCUMENTOS: Object.assign(limpa(Object.fromEntries(Object.entries(E.DOCUMENTOS).map(([id, d]) => [id, pronta(id, d)]))), Object.fromEntries(Object.entries(E.DECRETOS_NOVOS).map(([id, d]) => [id, documento(pronta(id, d))]))),
  VITORIA: sem(E.VITORIA, 'fonte'),
  MECANICA: { encontros: Object.assign(sem(E.ORDEM_ENCONTROS, 'naVespera', 'comicasAntigas', 'umaPorAto'), { umPorAto: [E.ORDEM_ENCONTROS.umaPorAto] }) },
  /* As garantidas saem mesmo para quem corre: o golem antes do dragão, a pedra antes de Startop, e na véspera de Neidlig o que ainda faltava */
  PORTAS: { 3: { antes: ['golem'] }, 5: { antes: ['fragmento1'] }, 6: { antes: E.ORDEM_ENCONTROS.naVespera } }
};
/* Mesma mecânica em outra ordem de leitura: um item em "quando.mes" com um só mês vira número igual; nada a fazer. */

/* Linhas a mais em telas que já existem, e no livro */
const M = require('../docs/roteiro/textos.js'), ate = (n, i, x) => Array.from({ length: n }, (_, k) => (k === i ? x : {})), acha = (l, t) => { const i = l.findIndex(x => new RegExp(t).test(JSON.stringify(x))); if (i < 0) erros.push(`não achei a tela que fala de "${t}"`); return i; }, mais = e => (e.todos ? { mais: e.linhas, maisTodas: e.todos } : { mais: e.linhas }), X = E.ECOS;
const saida = M.ATOS[3].saida, cinco = M.CARTAS.barra.cena, iT = acha(saida, 'tambores pararam'), iH = acha(saida, 'corpo da cabo Wenna Holt'), iC = acha(cinco, 'senhor daquele forte');
for (const id of E.ORDEM_ENCONTROS.comicasAntigas) (P.CARTAS[id] = P.CARTAS[id] || {}).comica = true; // as cômicas da primeira leva contam na regra de tom
P.CARTAS.barra = { cena: ate(cinco.length, iC, mais(X.cinco)) }; P.ATOS = { 3: { saida: saida.map((_, i) => (i === iT ? mais(X.neidlig) : i === iH ? mais(X.escada) : {})) } }; P.EPILOGOS = { ecos: X.livro.linhas };
/* Notas de margem: a primeira apresenta quem escreve; as outras já estão no roteiro */
const N = E.NOTAS_MARGEM.find(n => /^MOLDURA/.test(n.troca)); if (N) P.MOLDURA = { margem: N.texto, margemAssina: N.assina };

/* ---------- Conferências ---------- */
(function anda(x, onde) { if (typeof x === 'string') { if (/\u2014/.test(x)) erros.push(`travessão em ${onde}`); } else if (x && typeof x === 'object') for (const k in x) anda(x[k], `${onde}.${k}`); })(P, '');
const MAN = (require('../campanhas/marcha-de-ferro/manifesto.js'), CAMPANHAS.manifestoDe('marcha-de-ferro')); if (MAN.texto !== E.PAINEL.texto || JSON.stringify(MAN.fatos) !== JSON.stringify(E.PAINEL.fatos) || MAN.botao !== E.PAINEL.botao) console.log('Aviso: PAINEL no roteiro difere de campanhas/marcha-de-ferro/manifesto.js (texto, fatos ou botao).');
for (const id of APROVADAS) { const k = E.EVENTOS[id] || E.DOCUMENTOS[id] || E.DECRETOS_NOVOS[id]; if (!k || !k.arteFutura || !fs.existsSync(path.join(raiz, 'assets', k.arteFutura + '.webp'))) erros.push(`APROVADAS: ${id} não tem pintura pronta em assets/`); }
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), obj = x => x && typeof x === 'object' && !Array.isArray(x), sobra = (a, b) => { if (!obj(a) || !obj(b)) return igual(a, b) ? undefined : a; const o = {}; let n = 0; for (const k in a) { const v = sobra(a[k], b[k]); if (v !== undefined) { o[k] = v; n++; } } return n ? o : undefined; };
for (const k in P) { const v = sobra(P[k], COMUM[k]); if (v === undefined) delete P[k]; else P[k] = v; }
const linha = v => JSON.stringify(v), bloco = v => (Array.isArray(v) ? '[\n    ' + v.map(linha).join(',\n    ') + '\n  ]' : obj(v) && Object.keys(v).length > 1 ? '{\n    ' + Object.entries(v).map(([k, x]) => `${linha(k)}: ${linha(x)}`).join(',\n    ') + '\n  }' : linha(v));
fs.writeFileSync(path.join(raiz, DEST), `/* GERADO por tools/gerar-eventos.js a partir de docs/roteiro/eventos-v2.js. Não editar à mão.\n   Eventos, criaturas únicas, festas, boatos, decretos e vitória da campanha "A Marcha de Ferro". */\nCAMPANHAS.parte('marcha-de-ferro', {\n  ${Object.entries(P).map(([k, v]) => `${k}: ${bloco(v)}`).join(',\n  ')}\n});\n`);
console.log(`${DEST}: ${Object.keys(E.EVENTOS).length} eventos, ${Object.keys(E.UNICAS).length} únicas, ${E.BOATOS.length} boatos, ${Object.keys(E.FESTIVAIS).length} festas, ${Object.keys(P.DECRETOS).length} decretos novos, ${Math.round(fs.statSync(path.join(raiz, DEST)).size / 1024)} KB`);
