/* O que a conta do jogador precisa saber de uma campanha e ainda não sabe: nomes das criaturas únicas e frases das escolhas.
   Lê o pacote e o conquistas.js dele (se houver) e escreve na tela as linhas prontas para colar em "unicas" e "marcas".
   Uso: node tools/para-a-conta.js [marcha-de-ferro] [caminho do conquistas.js] */
'use strict';
const fs = require('fs'), path = require('path'), id = process.argv[2] || 'marcha-de-ferro', raiz = path.join(__dirname, '..'), arq = process.argv[3] || path.join(raiz, 'campanhas', id, 'conquistas.js'), { D } = require('../js/jogo.js').abrir(id);
const conta = fs.existsSync(arq) ? require(path.resolve(arq)).CAMPANHAS[id] : { unicas: {}, marcas: {} }, q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`, chave = k => (/^[a-z_]\w*$/i.test(k) ? k : q(k));
const unicas = Object.keys(D.UNICAS).filter(k => !conta.unicas[k]).map(k => `${chave(k)}: ${q(D.UNICAS[k].nome)}`), marcas = {}; for (const k in D.CARTAS) D.CARTAS[k].opcoes.forEach(o => { if (!o.marca || conta.marcas[o.marca] || marcas[o.marca]) return; marcas[o.marca] = `${D.CARTAS[k].titulo}: ${o.nome.replace(/\.$/, '')}`; });
const temMarca = m => Object.values(D.CARTAS).some(k => k.opcoes.some(o => o.marca === m || Object.values(o.sorteio || {}).some(q => q && q.marca === m))), sobra = Object.keys(conta.marcas).filter(m => !temMarca(m));
console.log(`// ${unicas.length} criaturas únicas que faltam em "unicas"\n${unicas.join(',\n')}\n\n// ${Object.keys(marcas).length} escolhas que faltam em "marcas"\n${Object.entries(marcas).map(([k, v]) => `${chave(k)}: ${q(v)}`).join(',\n')}`);
if (sobra.length) console.log(`\n// marcas que a conta conhece e a campanha não tem mais: ${sobra.join(', ')}`);
