# Comparação com o modo Cruzada original

Pesquisa de 29/12/2026 (UTC). Compara estrutura, fluxo, disposição de tela e sensação. Arte, nomes e textos ficam de fora: os nossos são próprios.

## 1. Limite principal: nenhum vídeo foi assistido

- O analisador de vídeo ligado à conta do usuário recusou a primeira chamada: erro 402, créditos pré-pagos do Google AI Studio esgotados. Não houve nova tentativa.
- O YouTube e os sites de guias (GameSpace, PC Invasion, Prima Games) estão fora da rede liberada nesta sessão.
- Portanto **a semelhança visual e o ritmo do original não foram validados em vídeo**. As notas abaixo são estimativas feitas com texto.

### Vídeos localizados, para assistir depois

| Vídeo | Assunto | O que foi visto |
|---|---|---|
| https://www.youtube.com/watch?v=q4GXl1FuuOM | Exércitos e combate, Ato 3 | Título, descrição e um comentário, em resumo de busca |
| https://www.youtube.com/watch?v=-FUFtD-b8fE | Guia com exemplos de batalha e mapa | Lista de capítulos, em resumo de busca |
| https://www.youtube.com/watch?v=KJGEOn5vhrg | Guia geral: generais, tropas, obras, decretos | Lista de capítulos, em resumo de busca |
| https://www.youtube.com/watch?v=1Yn2rXjPA2s | 10 dicas do sistema | Lista de capítulos, em resumo de busca |
| https://www.youtube.com/watch?v=lcYJblS5oEk | Obras, eventos e decretos em Drezen | Título e descrição, em resumo de busca |

### De onde vêm os dados

- **[D]** Lido direto: manual do mod de acessibilidade Darkvision, que descreve os painéis da batalha (https://github.com/bradjrenshaw/darkvision-wotr).
- **[B]** Resumo de busca: vídeos acima, fóruns da Steam, Neoseeker e Gamepressure.
- **[A]** `docs/analise-modo-cruzada.md`, parte A (na maioria, também trechos de busca).
- **Nosso jogo**: 4 fotos em 1280x720 (batalha, mapa, cidadela, recrutar), leitura do código e 12 campanhas simuladas pelo robô no Veterano.

## 2. Tabela comparativa

| Elemento | No original | No nosso | Parecido? | Ação sugerida |
|---|---|---|---|---|
| Grade | 9x7 com diagonais, obstáculos [D] | 9x7 quadrada com diagonais, obstáculos | sim | Feito: grade 9x7 quadrada com diagonais, como no original, a pedido do autor |
| Pilha | Uma figura por esquadrão, com a contagem [D][A] | Figura, placa com número e barra de vida | sim | Melhorar a leitura de pilhas coladas (item 2) |
| Vida da criatura da frente | Informada por casa [D] | No painel de informação ("10/11") | sim | Nenhuma |
| Ordem de turno | Rodada atual e a próxima [D] | Fila no topo, rodada atual e a próxima | sim | Nenhuma; posição na tela do original não verificada |
| Previsão de ataque | Dano e tropas mortas, ou "fora de alcance" [D] | Dano, baixas, revide e a conta | sim | Nenhuma; a nossa informa mais |
| Clique para atacar | Clicar no inimigo aproxima e ataca; tiro sai do lugar [D] | Igual, e o lado escolhido define a posição | sim | Nenhuma |
| Esperar e Defender | Ações do esquadrão [D] | Botões na barra inferior | sim | Nenhuma |
| Magias do general | Mana, barra de magias e grimório completo [D] | Vigor e 4 poderes no painel | parcial | Manter a barra curta |
| General inimigo | Listado com ficha própria, quando existe [D] | Não encontrado | não | Item 5 |
| Enfermaria na luta | Contador [D], barra azul ao lado do general [B] | Percentual fixo, só aparece no resultado | não | Item 1 |
| Automático, acelerar, recuar | Botões de canto; recuo confirma [D] | Auto, velocidade e recuo na barra | sim | Nenhuma |
| Tela de resultado | Perdas, experiência, recursos, tropas devolvidas [D] | Mesma estrutura (código) | sim | Nenhuma |
| Mapa de campanha | Lugares ligados por estradas, exércitos nos nós [A] | Igual, com bandeiras de dono | sim | Painéis laterais cobrem nomes de lugares; ver seção 5 |
| Marcha | 40 pontos por dia, reordenar todo dia [A] | 1 nó por dia, rota persistente | parcial | Manter: reordenar é reclamação conhecida |
| Força do inimigo | Índice de força na guarnição [A] | Composição e previsão ao selecionar vizinho | parcial | Item 4 |
| Recrutar | Estoque semanal, depende de obras [A][B] | Igual, com barra, "Máx." e "Tudo que der" | sim | Nenhuma |
| Mercenários | Vagas com troca paga [A] | Não há tela própria | não | Deixar fora: mais uma tarefa semanal |
| Obras | Capital e fortes; bônus por vizinhança [A] | Só a capital, 3x3, bônus desenhado na tela | parcial | Item 7 |
| Decretos | Um por categoria, com custo e dias [A] | Pedidos à Coroa, com efeito imediato | parcial | Item 6 |
| Conselhos e ranks | 4 estatísticas; decisões permanentes [A] | 2 conselhos, ligados a conquistas | parcial | Item 8 |
| Moral da cruzada | Três estandartes e uma faixa [A] | Número e três faixas | parcial | Item 3 |

## 3. Semelhança por área

A nota mede **semelhança**, não qualidade. Todas são provisórias, por falta de vídeo.

| Área | Nota | Justificativa |
|---|---|---|
| Mapa | 7 | Mesma lógica de lugares, estradas, bandeiras e exércitos. Faltam a força visível e os fortes que viram base |
| Batalha | 8 | Quase todos os painéis descritos no manual existem. Faltam a enfermaria ao vivo e o general inimigo |
| Gestão | 6 | Recrutamento e obras próximos. Decretos, ranks e fortes bem simplificados |
| Generais | 6 | Retrato, energia, poderes e níveis. Sem adversário e com menos magias |
| Ritmo | 4 | Diferença proposital: batalhas curtas, avanço automático, nenhuma marcha repetida |

Ritmo medido no nosso jogo: 205 batalhas do robô, mediana de 3 rodadas, 90% em até 6, máximo de 10. Campanhas de 35 a 48 dias. No original há relato de batalha com mais de 800 turnos [B]; a duração típica não foi verificada.

## 4. Oito mudanças, da melhor relação ganho/esforço para a pior

1. **Feridos ao vivo ao lado do general** (baixo). Linha "Voltam 6, perdidos 7", com a mesma conta do resultado. Não copiar o limite da barra: segundo um comentário [B], ele leva a deixar um inimigo vivo só para curar.
2. **Pilhas coladas legíveis** (baixo). Na foto, os Cavaleiros de Worg somem atrás de três aliados. Contorno no alvo, placa sempre à frente e figura da frente translúcida ao mirar.
3. **Três estandartes na dica da moral** (baixo). Vitória, Avanço e Defesa, cada um com o motivo da última mudança. Só informa; não criar nova punição diária.
4. **Força na bandeira inimiga** (baixo). Um selo de risco nos lugares vizinhos, com a previsão que o painel já calcula.
5. **Comandante inimigo com retrato e ficha** (médio). Em chefes e guarnições fortes, uma passiva simples e anunciada. Sem magias, para não alongar a luta.
6. **Um decreto em andamento** (médio). Custo, prazo em dias e barra no mapa. Um por vez, sem categorias paralelas.
7. **Uma obra por forte conquistado** (médio). Uma vaga e três opções: recrutas, defesa ou renda. Dá o gosto de tomar uma base sem repetir a tela da capital.
8. **Conselho que promove tropa** (médio a alto). Um marco troca uma tropa por versão melhor, escolha permanente. Exige novo equilíbrio.

### O que não trazer de volta

- Reordenar marcha todo dia, trocar mercenários e administrar vários fortes completos.
- Automático com perdas muito piores que as do jogo manual. Um jogador diz evitá-lo em 90% dos casos [B].
- Moral que trava o recrutamento, ficha que diverge do combate e batalhas sem limite de rodadas.

## 5. Observações das fotos

- Mapa: os painéis laterais cobrem parte de Tilverton e do Portal Netherese. O jogo estava em edição, então convém conferir de novo.
- A dica do botão de velocidade ficou aberta sobre o campo; pode ser efeito do cursor do teste.

## 6. O que não foi verificado

- Posição exata dos painéis do original, velocidade das animações, segundos por turno e duração média das batalhas.
- Passo a passo das telas de recrutar, construir e decretar do original.
- O que jogadores elogiam ou criticam em voz alta nos vídeos.
- No nosso: previsão, resultado e recuo foram conferidos no código, não em foto. Não foi medida a duração das animações.

Para fechar a validação: recarregar os créditos do Google AI Studio, ou o usuário enviar 3 ou 4 capturas do original (batalha, mapa, recrutar, obras).
