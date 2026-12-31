# Continuidade

Atualize este arquivo no fim de cada bloco. Quem pegar o trabalho no meio começa aqui.

## Situação
- **Bloco 1:** pronto. Plano, geografia e roteiro base.
- **Bloco 2:** pronto. 33 lugares e 55 estradas em `tools/helmlands/rede.py` (fonte única), que gera `campanhas/guerra-dos-goblins/mapa.js`. Pintura em `assets/map/helmlands-1370.webp` (4800 x 3200) e `-p.webp` (1500 x 1000).
- **Blocos 3 e 4:** prontos. `js/frente.js` (regras), `campanhas/guerra-dos-goblins/dados.js` (números), `testes/frente.js` e `testes/robo-frente.js`. `JOGOS.abrir('guerra-dos-goblins').X` é o motor.
- **Blocos 6 e 7:** prontos. Hoje são 127 acontecimentos (`ato1.js` a `ato5.js` e `companhias.js`), 11 finais, 8 legados e 54 ecos (`finais.js`). `testes/frente-historia.js [partidas]` confere nomes, marcas, saídas livres e quais finais aparecem.
- **Bloco 5:** pronto. `js/ui-frente.js` e `css/frente.css`. A função `ponteDeFrente` (fim de `js/frente.js`) faz o motor novo responder às telas comuns: título, salvamentos, conta, Hall e batalha. `testes/frente-telas.js [largura] [altura] [semente]` joga do título ao fim só com cliques.
- **Bloco 8:** jogável e testada. Oito conquistas em `conquistas.js`; 90 de 90 resultados de robô aceitos pelo contrato do site. Publicação no site autorizada pelo autor em 30/12/2026.

### Próximos passos possíveis
1. Ouvir o autor depois da primeira partida: ritmo, dificuldade e textos.
2. Pinturas próprias: hoje os acontecimentos usam as pinturas do tutorial. Trocar é mudar `arte` na carta.
3. Retratos próprios para os seis generais (hoje são recortes de figuras que o jogo já tinha).
4. Dicas de primeira vez no mapa novo (o guia do tutorial não vale aqui; existe só a tela "Como jogar").
5. Publicar: no repositório do site, `npm run jogo -- <pasta do jogo>`, testes, commit e envio.

### Equilíbrio medido com robô (Veterano)
Cerca de 150 dias, 60 acontecimentos vistos de 77, 6 a 9 perdidos por prazo, Arabel cai em perto de 40% das partidas. `acaso` tira alguns acontecimentos de cada partida.

### Decisões que simplificam o roteiro base
- Comida, ouro, material, remédio e arcano são **da frente inteira**, e não de cada lugar. Um exército só reabastece em lugar nosso ligado a Arabel ou Eveningstar por estrada livre. Água e lenha saíram: seis estoques em trinta lugares seria planilha.
- A guerra tem de 150 a 200 dias jogados; entre atos o calendário salta meses.
- Cerco: a muralha cai um pouco por dia. Dentro, dá para sair e lutar, segurar ou evacuar.

### Refazer o mapa
`python pinta.py <mapas regionais> <helmlands 1522> <saída>`, depois `dados.py <saída>` e `amplia.py`. Mudar um lugar em `rede.py` muda desenho, estrada e regra juntos. A pintura é feita de recortes dos mapas regionais do autor, costurados por corte de grafo; as estradas contornam o relevo sozinhas.
Lugares criados para o jogo: Estalagem Queimada (citada nas fichas), Cais do Wyvern, Vau do Starwater, Campo Sem Pássaros, Ponte do Plungepool, Clareira Sem Nome, Porta de Grodd, Pastos de Bridlehold e Vale da Tempestade (nomes de região das fichas e do mapa).

## Regras de trabalho
- Um bloco por vez, testado, na `main`.
- Rodar antes de enviar: `node testes/tudo.js`. O tutorial não pode mudar (`testes/igual.js`).
- Repositório público: sem chaves, e-mails, links de documentos nem segredos do Narrador.
- Textos em português do Brasil, frases curtas, sem travessão longo.
- O site (`npm run jogo` no repositório dele) só recebe a campanha pronta ou marcada como `em-breve`.

## Dúvidas para o autor
- Generais novos (Aldren Emmarask, Helena Marliir, Corvin Dracohorn) são propostas do roteiro.
- O destino de Nalavara em cada final precisa da aprovação do autor antes de virar fato da campanha de mesa.

## Bloco 9: O Exército que Você Escolhe (31/12/2026)
Pedido do autor: missões com consequência na história, aliados e tropas únicas que podem ou não surgir, obras com caminhos defendidos pelos generais.
- **Oito companhias:** Brugg, Nanna e Toco (Quedas), Patrulheiros de Maeve (Pavilhão), Dedos Leves (Arabel), Ssarkhun (Vale), Os Vinte e Dois (depois da Terceira Legião), Matilha de Blip, Guarda do Segundo Portão, Quatro Ganchos.
- **A oficina de Vorik Aris** (Estalagem Queimada): três etapas; no fim, a roda pode ficar ligada e mandar Armaduras a cada dez dias.
- **Quatro doutrinas:** arqueiros, lanceiros, cavalaria e magos, dois caminhos cada, mais o treino de sempre.
- **Missões de general:** as seis ganharam segunda parte e epílogo próprio.
- **Corrigidos:** vencer uma operação e estourar o prazo não vira mais derrota; fechar a Porta de Grodd agora fecha; cenas da cidade não saem com Arabel tomada.
- **Próximos blocos possíveis:** mapa maior, caminhos para anões e clérigos, mais companhias ligadas a classes, companhia com missão própria.

## Bloco 10: revisão do relatório V3.1 (31/12/2026)
Feito:
- **Flagelos:** cada um tem história, três caminhos próprios (seguir a pista, um jeito só dele que dispensa a batalha, e ir direto), corpo e traços de combate. A regra prometida no texto existe: traço `sombrio` (magia pela metade; ferro frio, 35% a mais). `batalha.ferro` ou a marca `ferro-frio` ligam o ferro. Os corpos são provisórios até chegar a arte.
- **Reconciliação:** a cena `dissolucao` e o epílogo contam o destino dos flagelos.
- **Arte:** nenhuma cena usa mais pergaminhos do tutorial. O teste em `testes/companhias.js` só aceita uma lista curta de paisagens neutras.
- **Outros:** abertura sem repetição; companhia destruída não volta por fonte; generais ausentes são apresentados como convidados do conselho.

Decisões do autor: no Ato V a **Batalha das Cinco Cores ainda não aconteceu**; não citar. Generais opinam nas doutrinas mesmo sem estar contratados.

Decididos em 31/12/2026, não reabrir:
- **Ulisses** continua "Ulisses, chamado Huntingdown". Não usar Papadopoulos. O apelido não é título nem dá terras.
- **O grupo** é "Desbravadores do Javali Assado", em toda parte.
- **Pastos de Bridlehold** fica. As fichas já usam o nome para a região em 1498, antes da casa Oldbridle (1502), então ele não nasceu com ela. Não há menção direta a 1370: é uso do jogo. Em 1370 são só pastos: sem os Oldbridle, sem Acheron Keep, sem poços de piche.
- **O pai de Corvin e o tio de Helena** ficam como estão na história.
- **Erdusking, Eldroon e Staghunt:** valem os emblemas que estão no jogo.

Pedidos de pintura: `ARTE-PEDIDOS.md`.

## Bloco 11: revisão do Jogador e do Game Designer (31/12/2026)
Regras (`js/frente.js`, provas em `testes/decisoes.js`):
- **Batalha de carta:** lutam todos os exércitos que estão no lugar. Com `muralha: true`, também a guarnição, a milícia e as defesas. Ela vem logo depois da resposta da carta.
- **Lugar perdido por carta** (`dono: 1`) recebe tropa de Grodd, e quem estava dentro recua.
- **Virada de ato:** o pedido com prazo continua valendo. Só se perde quando passam meses, e a página do ato conta o que ficou para trás. No salto, obras terminam, feridos voltam, cercos se desfazem e a pressão sobe 20.
- **Comida:** a guarnição ligada às bases come de verdade. Cozinhas Comuns vale para a tropa.
- **Insatisfação:** 30, menos recrutas; 45, obras param um dia em três; 60, cidades rendem menos ouro.
- **Paz com Grodd:** só do 5º dia do ato V em diante, com duas pistas de Grodd e confiança 65 (50 para quem escolheu ouvi-los).
- **Dificuldade:** só Veterano e Implacável ficaram mais duros (`inimigo`, `colunaDia`, `escolta`).
- **Consequências à vista:** opção ao abrir a aventura e em Ajustes (`c.mostra`). As fichas saem dos efeitos da carta por `consequencias`; carta nova não precisa escrever nada.

História: o guardião de Yeoman morto dá lugar à filha; o desfecho e o epílogo reconhecem a derrota para Nalavara, a escolha feita ao rei no começo do ato V e a promessa de Crag; `profecia` só sai depois de `sombras`.

**Doutrinas:** decisão do autor confirmada. Os generais discutem em cena mesmo sem contrato. Não voltar ao "Relatório dos instrutores".

Medido com `testes/robo-frente.js`, 30 partidas por nível: Recruta 29 vitórias, Veterano 25, Implacável 15.

## Bloco 12: Caderno V3.2 (31/12/2026)
Provas em `testes/caderno.js`.
- **Promessas à cidade** (`estadoPromessa`): com Arabel cercada só conta a reserva de cerco dela; se acaba, a promessa do pão se quebra na hora. Livre, são 200 de comida no 12º dia. Teto exige abrigo de pé em Arabel ou a lei. Perder a cidade quebra as duas. O painel de Arabel e "Casas e pistas" mostram como está.
- **Grodd:** a posição é de cada coluna (`x.grodd`). Quem deixa a Porta recomeça no Arco. Distritos visitados, apoios e custos pagos valem para todos. Partida antiga passa a posição guardada para quem está na Porta.
- **Coroa de Ferro:** carta `sucessao`, aberta por `conselhoGrodd` quando a coluna chega aos palácios com a Coroa. Civil, militar, "a escolha é deles" ou adiar. Um eco próprio para cada governo.
- **Vangerdahast:** `buscar-mago` só manda gente. O resultado sai em `mago-volta` (coluna, com batalha) ou `mago-sinal` (Magos de Guerra, sorteio). Falhar deixa tentar de novo. `mago-relato` decide se o reino lê o relatório. Decisão do autor: sem resgate, ele termina **desaparecido**, nunca morto.
- **Milícia das casas:** `FRENTE.CONTINGENTES` em `dados.js`, uma linha por casa.
- **Falas de general** (`falas` na carta): `{ g, texto }` só aparece se o general comanda e está em condição, três no máximo. `{disse}` vira "escreveu" para quem está em outro lugar. Usadas em `oficina-4` e `conselho-final`.
- **Myrmeen** é governante e já comandou homens. Não voltar à frase da pena.
- Toda opção tem resposta, menos o ponto final do rei (`desfecho`).

Roteiro das partidas com gente: `PARTIDAS-DE-TESTE.md`.

**Taverna (decisão do autor):** chama-se **Tábua de Carvalho**, por causa do balcão que Brisa salvou, e volta para **Redspring**. Só vai para Arabel se Redspring caiu ou foi esvaziada. "A Última Carroça" é só o nome do ato I e da primeira carta. A marca antiga `taverna-arabel` quer dizer "a taverna abriu"; `taverna-redspring` diz onde.

**Regra de texto:** toda escolha que ergue obra diz o lugar na nota da opção, e o lugar tem de combinar com a cena. `testes/caderno.js` confere.

**Missão na tela (sugestão de um jogador):** a carta diz o lugar e o exército que responde. Toda opção que faz esperar diz de quem é o exército, onde e por quantos dias (`quemPara`, em `js/frente.js`, é a mesma conta que o efeito usa). "Ver no mapa" guarda a missão numa faixa: o jogador olha o mapa e o dia só passa depois da resposta. Quem responde a uma missão não se dissolve nem se junta antes.

## Bloco 13: o Livro das Leis (31/12/2026)
Pedido do autor: leis no espírito de Frostpunk e Victoria 3, com duas opções, consequências à vista, visual de árvore, linhas que avançam e aviso falado.
- **Dados** em `leis.js`: cinco linhas (Pão, Trabalho, Ordem, Povo, Exército), cada uma com quatro questões em ordem e uma **Lei Maior** no fim. Cinquenta leis. A Lei Maior pede as quatro questões da linha decididas e quatro leis em vigor do mesmo rumo.
- **Motor** (`js/frente.js`): `L(c, 'chave')` soma tudo o que as leis e o rumo dão. Efeito novo entra em `EFEITOS_LEI` e no lugar do motor onde pesa. A tela nunca escreve efeito à mão. `testes/leis.js` prova que cada lei faz o que promete.
- **Rumo:** Voz do Povo e Mão de Ferro, com degraus em 3, 6 e 10 leis em vigor.
- **Assinar:** uma lei a cada 4 dias (3 com Legitimidade 65 ou mais, 6 abaixo de 40). Trocar ou revogar custa 4 de Legitimidade e pede 5 dias de vigência. O ganho da assinatura só acontece na primeira vez.
- **Habilidades:** 21 leis liberam uma ação com custo e tempo de espera.
- **Cartas `lei-*`:** dez acontecimentos que respondem a leis.
- **Voz:** `assets/audio/voz-nova-lei.mp3`, sintética (Kokoro, voz `pm_alex`, licença Apache 2.0), toca no dia em que se pode assinar de novo. Origem em `assets/CREDITS.md`.
- Antes disto, oito das vinte leis não faziam nada depois de assinadas.

## Bloco 14: a carreira dos comandantes, do nível 1 ao 20 (31/12/2026)
Fonte: documento do autor "Progressão dos Comandantes, V1.0". Vale só nesta campanha. O tutorial continua com seis níveis.
- **Dados** em `comandantes.js`: `NIVEIS`, `PODERES` por dados (`regra`), `CARREIRA` (caminho de cada general, doze especializações, trinta talentos, ordens no mapa, legado).
- **Batalha** (`js/batalha.js`): `comando()` soma os bônus antes de multiplicar, com teto de +60% e -50%. Poder com `regra` segue o motor geral (`poderPorDados`). Magia fere sombras pela metade e nunca tira mais de um quarto da vida de um chefe.
- **Mapa** (`js/frente.js`): experiência = 12 x raiz do valor abatido; 30% para quem comanda e 70% pela tropa, em luta conjunta; derrota ensina uma vez por inimigo; 100 por acontecimento em que o exército esteve.
- **Entrada tardia** (`nivelEntrada`): o maior entre o nível da pessoa (Corvin 4, Myrmeen 7, Elminster 8), o piso do ato (1, 3, 6, 9, 12) e a mediana dos colegas menos 2, até 12.
- **Partidas antigas** (`converterGeneral`): o nível é o maior entre o antigo, o que a experiência antiga vale hoje, o piso do ato e o da pessoa. Poderes e melhorias de antes ficam (`sabe`, `legado`). Converte uma vez só.
- **Tela:** `js/ui-comandante.js`. **Testes:** `testes/carreira.js` e `testes/fichas.js`.

O que mudou em relação ao documento, e por quê:
- Dano dos poderes cerca de duas vezes o proposto: com os valores do papel, um poder do nível 20 feria menos que um do nível 2 de hoje.
- Ordem de Avanço e Névoa da Manhã continuam como eram: a versão do papel seria muito mais fraca do que a que os jogadores já usam.
- Barreira da Trama vale para todo dano, em dobro contra magia: quase nenhum goblin usa magia.
- O nível dá +1 de Ataque e Defesa a cada quatro níveis (antes, a cada um).
- O motor não tem empurrão, "desorganização", nem perda de provisões na retirada. Sustentar a Linha, Disciplina, Formação Flexível, Planejamento Antecipado e Carroças Protegidas ganharam efeitos próximos que existem no jogo.

## Bloco 15: as cinco centrais de comando (31/12/2026)
Fonte: documento do autor "Cinco Centrais de Comando, V1.0". Atalhos fixos: Leis (L), Diplomacia (C), Construções (B), Exército (E) e Missões (M).
- **Telas** em `js/ui-centrais.js`. Só mostram o que as consultas de `js/frente.js` devolvem (`listaMissoes`, `compararChegadas`, `listaConstrucoes`, `listaRecrutamento`, `motivoDestino`, `balancoLeis`, `historicoLeis`) e chamam as operações de sempre. Abrir uma central não muda a partida: há teste para isso.
- **Diplomacia:** regras em `js/diplomacia.js`, dados em `diplomacia.js` da campanha. Estado em `c.dip`. Duas delegações; o custo sai na ida e volta inteiro se a conversa falhar; remessa sem estrada espera dez dias.
- **Reserva das casas:** quatro vezes o contingente de `CONTINGENTES`, renova um contingente a cada 30 dias. A convocação da milícia (`miliciaCasas`) gasta a mesma reserva.
- **Pedidos das casas:** nascem de uma causa (cerco, queda, guarnição fraca, falta de comida ou material, lei que ofende, estrada cortada). Um a cada oito dias, três no máximo.
- **Legado:** marcas `dip-alianca`, `dip-palavra`, `dip-calote` e `dip-rompeu`, com ecos em `finais.js`.
- **Histórico de missões** em `c.feitas`.
- "Casas e pistas" deixou de existir: casas em Diplomacia; pistas e conselho de guerra em Missões. "Nova coluna" está em Exército, Formação.
- **Testes:** `testes/diplomacia.js` (com os códigos da matriz do documento) e `testes/centrais.js` (pela tela).

Diferenças em relação ao documento: Diplomacia tem três abas (Casas, Acordos, A Coroa) em vez de seis; não há segunda confirmação quando a delegação volta; as falhas da página 7 já estavam corrigidas; relações entre casas ficaram de fora.

## Bloco 16: a última marcha e as melhorias da V1.4 (31/12/2026)
Fonte: "Plano de Melhorias V1.4", do autor.
- **Ofensiva final** (`OFENSIVA` em `finais.js`; `marchaDoDia`, `conferirMarcha` e `verMarcha` em `js/frente.js`). No 5º dia do ato V sai do Passo uma coluna de verdade, com alvo em Arabel. Cerca Lastrest e Crag, deixa 12% da tropa em cada lugar tomado e nunca cresce. `muralhas` só abre com ela diante de Arabel, e a batalha usa a tropa dela. Estado em `c.marcha`: marcha, vencida, impedida, rendida ou tomada.
- Vencida na estrada: `vitoria-estradas`, marcas `op-muralhas` e `venceu-estradas`. Passo fechado antes: `sem-marcha`. Paz ou nome devolvido: a coluna se desfaz. Enquanto ela marcha, Passo e Porta não mandam outra.
- Partida antiga com o pedido `muralhas` aberto: o pedido some e a marcha começa no dia seguinte.
- **Audiência** (`conselho-final`): quatro variantes, conforme Arabel esteja livre, cercada, ocupada ou remendada. O reforço vai para onde houver guarnição nossa.
- **Estacas** (`casasFosso`, em `js/batalha.js`): dois eixos (`orientacao`), as antigas ficam e a nova que não cabe vai para a casa vizinha. Vale também para os fossos do tutorial.
- **Magias:** `MAGIA`, em `js/ui-batalha.js`. O campo `visual` do poder escolhe o desenho; sem ele, vale o id. O tutorial manteve os raios, porque lá os poderes são de tempestade.
- **Centrais:** transferência em lote (`transferir`), cofre e saldo nas obras, estado de cada exército nas missões (`estado`, `destino`, `outra`).
- **Medido** (robô, 40 partidas por nível): Veterano 28 vitórias, Implacável 15. Antes, 28 a 29 e 20.
- **Testes:** `marcha.js`, `estacas.js`, `magias.js` e `centrais.js`.
