# Progresso do programador

## Feito
- Jogo completo, do título ao fim, com o kit visual, o mapa pintado e os três generais.
- Relatórios dos testadores (regras, interface e crítica): todos os itens tratados, cada defeito de regra com um caso em `testes/`.
- Regras novas: marcha parada (moral cai sem avançar, com piso), incursões medidas pelo maior exército, desgaste de 15% por lugar tomado, Casas Unidas (variedade de tropas), debandada sem o chefe, tambores do Rei, fuga ferida da wyrm, terreno próprio em Everflow, Darkenshield e Gnoll Pass, exaustão a partir da rodada 8.
- Interface: abertura panorâmica, libertação com a cor se espalhando, batalha jogável só pelo teclado, foco preso nas janelas, aviso de falta de espaço, fontes embutidas (`node tools/gerar-fontes.js`).

## Equilíbrio (48 campanhas por célula, `node testes/campanha.js 16 <perfil>`)
| Robô | Recruta | Veterano | Implacável |
|---|---|---|---|
| descuidado | 100%, 1,0 derrota | 44%, 4,6 | 0%, 8,4 |
| médio | 100%, 0,1 | 100%, 1,2 | 75%, 5,1 |
| bom | 100%, 0,0 | 98%, 1,5 | 23%, 6,8 |

Porcentagem = campanhas vencidas até o dia 160 (limite do robô; o jogo não tem limite). Quase todo o resto não terminou, em vez de perder. Com 16 campanhas por general, diferenças de até uns 25 pontos entre generais podem ser sorte.

Fora da meta: o médio vence mais que o pedido no Veterano e perde menos batalhas (meta: 85 a 95% e 2 a 4 derrotas). Apertar mais derruba o descuidado, porque quem consulta a previsão evita quase toda briga ruim.

## Próximos passos
1. Sentir o ritmo com pessoas jogando; os números acima são de robôs.
2. Obras por forte conquistado e conselhos que promovem tropas (ideias de `comparacao-videos.md`).

## Defeitos conhecidos
- Implacável pode empacar para quem só ataca com 90% de certeza: em 24 campanhas do robô bom, 7 seguiam sem fim no dia 320. As incursões crescem com o exército, então esperar não basta.
- Nenhum que impeça a partida. Raras batalhas (menos de 0,1%) passam de 12 rodadas.

## Como rodar
- Jogo: abrir `index.html`.
- `node testes/tudo.js` roda tudo ao mesmo tempo; `node testes/tudo.js rapido` deixa a interface de fora.
- `node testes/navegador.js [odila|caio|ysolda] [largura] [altura] [toque]` joga uma campanha por cliques (precisa de playwright; `FOTOS=pasta` guarda imagens, `DIAS=130` vai até o fim).
- Trocou o mapa: `node tools/gerar-mapa.js`. Trocou arte ou ícones: `node tools/gerar-assets.js`. Trocou fontes: `node tools/gerar-fontes.js`.
- `js/dados.js` é editado à mão; dificuldades e regras ficam em `DIFICULDADES` e `REGRAS`.
