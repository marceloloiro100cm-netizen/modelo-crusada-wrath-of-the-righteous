APROVO

# Voto do revisor sobre a versão 2

Os 44 itens da `revisao-1.md` (5 graves, 18 médios, 21 leves) estão fechados. Não há erro grave novo. Sobram 6 médios e 12 leves. Os médios devem entrar quando os textos forem para o jogo. Cada um muda uma linha de texto, uma regra ou uma nota, e nenhum pede outra rodada de roteiro.

**Siglas.** T = `textos.js`, R = `roteiro.md`, SL = `08_Stonelands_EN_.txt`. O número depois de ":" é a linha. As contagens de campanha vêm do robô médio, 36 partidas por dificuldade, na cópia do jogo que o autor montou para testar as regras da parte 11.

## Médios

| Nº | Onde | O que resta | Evidência | Correção exata |
|---|---|---|---|---|
| 1 | T:515, R:486, porta 1 | "O último regimento chegou com neve pela canela" aparece no verão para quem chega tarde a Halfhap. | Sem salto, a cena toca do mesmo jeito (R:1362). A porta abriu fora do inverno em 10 de 36 campanhas no Veterano e 29 de 36 no Implacável. | Em `ATOS[1].antesChefe[1]`: `textoFora: 'O último regimento chegou coberto de poeira. Ainda eram onze. Descemos.'`. Em R:1367: "`textoFora` vale também para a cena da porta 1." |
| 2 | T:710, R:1210, marca `entregou` | A lista "começava na letra da cabo Holt" e está "no verso de uma carta de Vayle". A carta chega depois que ela foi levada. | A captura é na entrada do ato III; a carta é da porta 5. | "A Rainha leu os nomes no pátio de Hawkhar: {baixas} da nossa coluna, em {noites}. A lista começava na letra da cabo Holt e terminava em letra de escrivão, no verso de uma carta de Vayle. No fim, perguntou se alguém tinha ficado de fora." |
| 3 | T:530 a 532, R:550 a 554 | Korlys diz que tinha dezessete anos, e Rashid vinte, mesmo quando o dragão cai em 1458 ou depois. A frase de atraso, que cobria isso na versão 1, ficou só no fim. | O dragão caiu de 1458 em diante em 20 de 36 campanhas no Veterano e 33 de 36 no Implacável. | Em 11.2: "Se o dragão cai depois de Nightal de 1457, as telas de saída do ato II abrem com `CALENDARIO.atraso`, com {ano} = 1457. Na montagem, {ano} = 1460." |
| 4 | T:599, R:691 | Yurislav pergunta "Isto é inverno?" fora do inverno. | Sem salto, "A Queda de Braço" mostra a data do jogo. Caiu fora do inverno em 18 de 36 no Veterano e 23 de 36 no Implacável. | Gatilho: "junto da carta brinde, se a data que ela mostra é de inverno". |
| 5 | T:305, R:885, parte 13 | Vinte famílias moram e colhem em Darkenshield durante a Marcha. A ficha diz que a região só voltou a ser povoada de vez depois dela. Falta a conciliação. | SL:4201 e SL:4205. | Acrescentar a [CONCILIAÇÃO]: "*Darkenshield.* As famílias acampam nas ruínas durante a Marcha. A vila só é refeita e reconhecida depois de 1460, com os Downshield." |
| 6 | R:1378, regra 4 de 11.3 | "Se a data da carta (`data`) já chegou" não diz o que fazer com as cartas sem `data`. A tabela de 11.2 também chama de data o que é só cabeçalho. | `poco`, `cobrador`, `isca`, `carta` e `proposta` não têm `data`. Quem usar a data do cabeçalho atrasa as cinco. | "Carta sem `data` pode sair assim que `quando` for verdadeiro. A data da tabela de 11.2 é só o cabeçalho." |

## Leves

| Nº | Onde | O que resta | Correção exata |
|---|---|---|---|
| 7 | T:382 e T:421 | O sujeito se perde. Depois de "A Rainha quer saber a quem deve", vem "Deixou um copo azul"; depois de "A Rainha pergunta", vem "Pergunta se o velho". Parece que é ela. | "A velha deixou um copo azul para a cabo Holt." e "O rei pergunta se o velho do livro-caixa está comendo." Cabem no limite: 252 e 250. |
| 8 | T:441, R:239 e R:240 | A aposta é de Hammer de 1458, e a captura, "na noite seguinte" à ronda, é de Ches. | Cabeçalho de `brinde`: "Alturiak de 1458". Mudar também R:239, R:1354 e R:1566. |
| 9 | R:1361 | O cabeçalho pode andar para trás. Se o dragão cai em Hammer ou Alturiak de 1458, `nomes` mostra Nightal de 1457. | "O cabeçalho mostra a mais tardia entre a data da tabela e a data em que a porta abriu." |
| 10 | T:10, T:546 | Antes da batalha vale o general do Exército I. Se quem chega a Neidlig é o Exército II de Rashid, a tela dele não aparece. | "Em `antesChefe`, vale o general do exército que chegou." |
| 11 | R:1421, R:649 | "25% ou mais de mortos" e "total de pé" não dizem a base da conta. | "Mortos são os que não voltaram, sobre o tamanho do exército no começo da batalha. {m} já conta os recuperados." |
| 12 | T:706 | Não está dito se `zero` vem antes de `se`. Com `entregou` e nenhuma baixa, sairia "0 nomes". | "`zero` vem antes de `geral` e de `se`." |
| 13 | T:709, R:1208 | A folha está "na letra da cabo Holt" e está vazia. | "A folha da nossa coluna, aberta pela cabo Holt, estava vazia." |
| 14 | T:669 e T:672 | "De ombros tortos" pode ser do general, e "o seu nome" pode ser o de Vayle. Com Marco, "o nosso general" é o pai do narrador. | "Em 1470, de ombros tortos, encontrou o nosso general e perguntou se ele ainda estava com pressa." Com Marco: "encontrou meu pai". Vayle: "e você aparece entre os amigos dele." |
| 15 | T:189 | A ficha de Halfhap se lê desde Ches de 1455 e já estranha que haja gente viva depois de Mirtul. | "O último forte de Cormyr. A água dá até Mirtul, e o cerco é bem cavado." |
| 16 | R:1366, T:767 | As incursões trazem o selo de Srubaash, mas se desfazem porque acabou o contrato de Kront. | Trocar o motivo por "porque perderam o acampamento de Halfhap, de onde vinham". |
| 17 | R:1377 | Falta a ordem das telas nos lugares sem porta. | "Resultado, virada, página de 1522, carta imediata." |
| 18 | T:718, parte 13 | Hild Marrow ergue uma das seis fortalezas do cânone, e isso não está marcado. | Acrescentar a [NOVO]: "Hild Marrow ter erguido uma das seis fortalezas de 1461." |

## O que conferi de novo

- **Cabo Holt.** Sessenta e três soldados, e ela conta sessenta e dois. A contagem sai sempre com um a menos. Depois da captura ela não age em nenhum texto fora da cidadela; o único deslize é o do item 2.
- **Os doze.** Sem a emenda: doze presos, onze batidas, onze que saem do poço, onze nós. Com a emenda: onze devolvidos, uma batida, ela sozinha lá embaixo, onze nós. Nos dois ramos a Rainha leva doze nós em 1505. Os números fecham.
- **1505.** Abdicação depois de cinquenta e cinco anos de reinado, como no Livro 4 (linha 510). O sucessor não é citado.
- **Marcas.** São 33, e a tabela 11.9 bate com `textos.js` sem diferença.
- **Fim.** Testei 174.960 combinações de marca, general e baixas. Toda parada tem texto e nenhuma lacuna sobra. Só a linha de Tobin some, se a carta dele nunca sair, e isso não aconteceu em nenhuma partida.
- **Portas.** As seis datas mínimas seguem a cronologia: 1457 para o dragão, 1458 para Rashemen e a Barra, 1460 para Neidlig. Refiz o teste de 11.10 e deu os mesmos números.
- **Tamanhos.** Todos dentro dos limites, já com as linhas de lembrança.
- **Roteiro e textos.** Nenhuma diferença de texto ou de número.
- **Estradas e arte.** Com a ponte caída chega-se aos lugares 1 a 4; com ela, aos 14. `gerar-assets.js` roda com as tropas novas.
- **Cânone e reserva.** Nada das seções reservadas, nenhum nome proibido, nenhuma revelação de 1520 a 1522.
- **Língua.** Nenhum travessão longo, nenhum erro de ortografia, crases certas.
