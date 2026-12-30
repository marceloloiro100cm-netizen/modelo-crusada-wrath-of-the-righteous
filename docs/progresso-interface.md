# Progresso da interface (segunda versão)

Ramo `v2`, já com motor, conteúdo e pinturas juntos. Pedidos trocados com a outra frente: `docs/pedidos-entre-frentes.md`.

## Etapas
- [x] 1. Leitura: as 67 correções da auditoria. Auditor em `testes/leitura.js`.
- [x] 2. Mapa e ordens (`js/ui-ordens.js`, `css/mapa.css`): ordem de graça e reversível, só "Encerrar o mês" passa o tempo, peças juntas, sem freio nem trava, botão direito, arrasto, teclas, desfazer, acampar, encontrar, cavar como ordem, troca de tropas numa tela só.
- [x] 3. Papéis (`js/ui-papel.js`, `css/firulas.css`): decreto com assinatura e selo (dez, com a coluna que rola), evento e conselho com a pintura inteira, tropa única, vitória.
- [x] 4. Capa só com a marca; escolha da campanha pelo manifesto.
- [x] 5. Previsão das incursões, efeito da moral escrito, ganhos ao lado do contador, escudo de quem revida.
- [x] 6. Conta: `js/conta.js`, `js/conta-telas.js`, `js/conquistas.js`, `css/conta.css` e `campanhas/marcha-de-ferro/conquistas.js`, copiados do site. O manifesto diz o arquivo de conquistas em `conta`.
- [x] 7. Dados de verdade: saiu `js/ui-provisorio.js`; aviso de tropa única em perigo na ficha do lugar e antes da batalha (`TELAS.perigoDasUnicas`); pinturas e retratos novos ligados, com os focos conferidos em carta e em página do livro; vozes da coluna na tira do mês; canção no diário; volta do Bilhete avisada.
- [x] 8. Erros vistos pelo dono: botões de Hawkhar que se cobriam (`testes/botoes.js`, obrigatório) e balão de fala por cima da ficha (o balão espera).

## Última conferência
| O quê | Resultado |
|---|---|
| Auditor, 255 telas em cada um dos 7 tamanhos | 0 grave e 0 médio fora dos aceitos em `TOLERADOS` |
| `testes/botoes.js` | todos certos em 6 tamanhos |
| `testes/ordens.js`, `cliques.js`, `telas.js` | 10 de 10, 16 de 16, 187 telas sem problema |
| Campanha inteira por clique, Veterano, 1280x720 | vitória no mês 66, 22 batalhas, 0 erros de console |
| Campanha inteira por toque, Recruta, 390x844 | vitória, 15 batalhas, 0 erros de console |

## O que ficou de fora
- De `ux-imersao.md`: cartas de casa, notícias de Suzail, livro do mês, conselho com balança, tempo que muda no mapa, vela do decreto. A canção está só escrita, sem música.
- A conta com o site em volta (entrar, nuvem) não foi testada aqui: só o modo deste aparelho.
- Letreiros da coluna da esquerda viram ícones quando há dois exércitos e pouca altura.
