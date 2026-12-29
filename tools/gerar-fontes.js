/* Escreve css/fontes.css com as fontes embutidas (data: URI). Assim elas carregam também por file:// e dentro de um iframe isolado,
   onde o navegador bloqueia arquivos de fonte. Rodar de novo se algo mudar em assets/fonts. Uso: node tools/gerar-fontes.js */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const FONTES = [['Cinzel', 'cinzel-var', '400 900'], ['Cinzel Decorative', 'cinzel-decorative-bold', '700'], ['Alegreya', 'alegreya-var', '400 900'], ['Alegreya', 'alegreya-italic-var', '400 900', 'italic'], ['Alegreya Sans', 'alegreya-sans-regular', '400'], ['Alegreya Sans', 'alegreya-sans-bold', '700']];
const css = FONTES.map(([nome, arq, peso, estilo]) => `@font-face { font-family: "${nome}"; font-weight: ${peso};${estilo ? ` font-style: ${estilo};` : ''} font-display: swap; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(R, 'assets/fonts', arq + '.woff2')).toString('base64')}) format("woff2"); }`);
fs.writeFileSync(path.join(R, 'css/fontes.css'), `/* Gerado por tools/gerar-fontes.js. Não editar à mão. Fontes sob a SIL Open Font License 1.1. */\n${css.join('\n')}\n`); console.log(`css/fontes.css: ${FONTES.length} fontes, ${Math.round(fs.statSync(path.join(R, 'css/fontes.css')).size / 1024)} KB`);
