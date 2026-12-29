# Análise do modo Cruzada e brief de design

Data: 29/12/2026. Objeto: só o modo Cruzada de *Pathfinder: Wrath of the Righteous* (Owlcat). Fim: um jogo de navegador **original**, de 30 a 60 minutos.

## 0. Como ler: o que é confiável

| Marca | Significado |
|---|---|
| **[P]** | Fonte lida diretamente por mim |
| **[F]** | Fonte secundária vista **só em trechos de busca**, sem abrir a página (os sites estavam bloqueados pela rede da sessão) |
| **[M]** | Memória / conhecimento prévio, sem fonte conferida |
| **[?]** | Fontes em conflito ou dado suspeito |

A única fonte lida na íntegra foi a documentação do mod Darkvision, no GitHub. Quase todos os números do jogo original vêm de guias de fãs, em **[F]**, de versões diferentes. Servem de referência de *ordem de grandeza*, não de verdade exata. O brief (parte B) não depende deles: seus números foram calibrados em simulação própria (seção B13).

---

# PARTE A. O modo original

## A1. Loop central

- Começa no Ato 2, quando a pessoa assume o comando da cruzada [F: PC Gamer, Prima]. A gestão completa, com capital e fortes, vem no Ato 3; há uma pausa no Ato 4 e retorno no Ato 5 [M].
- Três camadas:
  1. **Mapa estratégico**: nós ligados por estradas; exércitos, fortes e guarnições inimigas ficam sobre os nós. O personagem de RPG anda no mesmo mapa.
  2. **Batalha tática** em grade, no estilo Heroes of Might and Magic [F: PC Gamer, GameRant].
  3. **Gestão**: recrutamento, obras, decretos, eventos e conselhos.
- **Relógio**: movimento dos exércitos e progresso dos decretos atualizam à meia-noite; o recrutamento se renova a cada 7 dias, às 7h [F: Steam 2816357591].
- **Movimento**: 40 pontos por dia por padrão. Se o trajeto passa do limite, **não continua sozinho**: é preciso reordenar todo dia. Ao fundir exércitos, vale o menor saldo [F: Steam, Fextralife].
- Vencer guarnições libera fortes e abre a região; fortes viram bases de construção [F/M].

## A2. Recursos, moral e estatísticas

| Recurso | Uso | Observações |
|---|---|---|
| Finanças | recrutar tropas, contratar generais, decretos | recurso principal |
| Materiais | construir | valor relativo de 10× Finanças, segundo guia [F] |
| Favores/Energia | unidades e obras especiais, teleporte | valor relativo de 25× Finanças, segundo guia [F] |

- Renda **diária**, vinda sobretudo de edifícios. Exemplos [F]: Estalagem +200 Finanças/dia (um guia), Centro de Suprimentos +3 Materiais/dia, Santuário +4 Energia/dia, Palácio +25% dos três.
- Renda multiplicada por **(1 + moral/100)**, arredondada [F: Steam 2816357591].
- Decretos repetíveis [F]: doações (+5000 / +500 / +200 e +20 moral, a cada 15 dias); requisições (+15000 / +1000 e **−35 moral**, a cada 30 dias). Bom modelo de dilema: ganho rápido contra moral.

**Moral da cruzada** [F]
- Faixa de −100 a +20. O recrutamento vai de ×1,2 em +20 até **×0 em −100**.
- Três "estandartes" (Vitórias, Conquista, Defesa): verde ou amarelo dá +1/dia; vermelho dá −3/dia. As durações variam entre guias (vitória: 7 dias ou +4 dias; conquista: 20 ou +30 dias) [?].
- Consequência: quem demora afunda. Há relatos de campanhas travadas sem conseguir recrutar, sem tela de derrota [F: fóruns Steam].

**Estatísticas/ranks** [F]: Militar (sobe recrutando), Logística (construindo), Diplomacia (acumulando recursos), Liderança (batalhas, eventos). Cada uma tem um conselho de personagens; cada rank abre uma decisão permanente que troca tropas ou altera obras e decretos. Exemplo: rank militar 3 promove arqueiros, 4 a cavalaria. Só **um decreto por categoria** de cada vez, com custo e duração em dias.

## A3. Recrutamento e unidades

- Fórmula: `base × (dificuldade + bônus) × moral = semanal` [F: Steam].
- Bases semanais [F: wiki]: Footmen 33 · Conscripts 36 · Spearmen 15 · Archers 22 (os edifícios definem a base).
- **Mercenários**: 2 vagas no Ato 2, 3 a 4 no Ato 3, +1 por guilda; uma troca grátis por semana, as seguintes custam cada vez mais; é possível travar uma oferta [F].

Tabela parcial **[F: guia Neoseeker, com cerca de 4 anos]**. Outro guia dá 42 PV aos Spearmen, e vários avisam que a ficha exibida diverge do valor usado em combate [?].

| Unidade | Preço | PV | CA | Inic. | Ataque | Dano | Especial |
|---|---|---|---|---|---|---|---|
| Footmen | 15 | 42 | 13 | 1 | 5 | 7–9 | nenhum |
| Archers | 25 | 24 | 10 | 2 | 11 | 10–12 | à distância |
| Spearmen | 45 | 45 | 12 | 2 | 10 | 9–11 | lanças |
| Slingers | 50 | 24 | 8 | 1 | 12 | 12–14 | penetra armadura |
| Clerics | 110 | 97 | 8 | 5 | 9 | 7–9 | cura |
| Barbarians | 150 | 59 | 7 | 7 | ? | ? | |
| Infernal Infantry | 450 | 394 | 18 | 7 | ? | ? | |

Topo de linha [F]: Golden Legionnaires com 614 PV, velocidade 6, iniciativa 2.
Inimigos [F: wiki]: Dretch 96 PV/CA 17 · Babau 91/17 · Brimorak 112/17 · Vrock 229/20 · Nalfeshnee 456/24. Custo e crescimento aparecem todos como "10" nessa tabela, provável preenchimento genérico [?].

- **Pilhas**: o esquadrão soma PV e dano por cabeça; dano excedente passa para a próxima unidade [F].
- Aprimorar conserva o valor total: 400 Archers (valor 5) viram 100 Marksmen (valor 20) [F].

## A4. Generais

- Três classes [F]: **Guerreiro** (fortalece tropas), **Patrulheiro** (enfraquece inimigos, armadilhas e cerco), **Mago** (magias).
- Limite inicial de **3 esquadrões**, até **7** com a perícia de manobra. Todo guia manda pegar essa perícia primeiro, então ela é uma falsa escolha [F].
- Energia: recupera 10% do máximo por dia. Habilidades de Guerreiro e Patrulheiro têm usos por batalha [F].
- Outras perícias [F]: Desbravar (+10 movimento), Liderança (+10 de moral de combate por nível), treino defensivo (+1 defesa).
- **Enfermaria**: após a vitória, devolve parte das baixas até um limite de capacidade; tropas mais valiosas consomem mais e têm prioridade. Hospitais dão +5% cada [F]. O modo exato de cálculo varia entre relatos [?].
- Contratar mais generais encarece a cada contratação [F].

## A5. Combate tático

- **Grade de 9 colunas × 7 linhas**, com diagonais [P: Darkvision]. Portanto quadrada (inferência a partir da coordenada tipo xadrez e do movimento diagonal).
- Interface [P]: previsão de ataque com **dano e tropas mortas**; ordem de turno **desta rodada e da próxima**; Esperar e Defesa Total; mana, barra de magias e grimório; contagem da enfermaria; combate automático, acelerar, recuar com confirmação; tela final com perdas e tropas restauradas. O combate automático mostra uma **previsão**, com opção de jogar manualmente.
- **Dano** [F: guias Steam]: `N × dano base × (21 + Ataque − CA) × 0,05`. Cada ponto vale 5%. A fórmula vira multiplicador 1,0 quando Ataque − CA = −1.
- **Iniciativa**: da maior para a menor; quem espera age no fim, em ordem inversa [F].
- **Retaliação**: não é padrão. GameSpace diz não ter visto contra-ataque; aparece só como habilidade ("1/rodada contra-ataca") [F].
- **Moral de combate**: alta dá chance de ação extra, baixa dá chance de perder a ação ou fugir; mortos-vivos ignoram [F]. Um guia cita início em +15 para nós e −15 para inimigos [F, uma fonte].
- Tiro rende 1 a 2 ataques antes do contato [F]. Efeitos de recuo sobre baixas: **não verificado**.

## A6. Fortes e edifícios

- Vagas: **4** no posto básico, **9** no bastião, **16** na fortaleza; evoluir exige ocupar 3 das 4 vagas [F: Steam]. Vagas da capital: não verificado.
- Adjacência exige **lado a lado**; cantos não contam. Isso leva todos ao mesmo desenho em xadrez [F].

| Edifício | Custo* | Efeito [F] |
|---|---|---|
| Estábulo principal | 1000/500/0 | recruta montados |
| Boticário | 450/110/5 | +10% PV adjacentes |
| Arsenal | 150/150/0 | +1 CA adjacentes |
| Ferraria | 350/125/0 | +1 ataque adjacentes |
| Campo de treino | 650/100/0 | +10% dano adjacentes |
| Torre de vigia | 250/75/0 | +1 ataque, CA, testes e iniciativa na área do forte |
| Arena | ? | +1 iniciativa adjacentes |
| Cervejaria | ? | moral e redução de dano |
| Teleporte | ? | só na capital e em fortes de nível 2+ |

*Ordem presumida: Finanças/Materiais/Energia [?].

## A7. Inimigos, ameaça e derrota

- Guarnições fixas com índice de força (ex.: 6 e 7 em postos do Ato 3) e exércitos que saem para atacar fortes [F: GameFAQs].
- Forte sitiado: estandarte de Defesa amarelo por 3 dias, depois vermelho [F].
- Capital perdida: segundo um guia, o modo **passa para o automático**, sem fim de jogo; outro relato fala em 4 a 5 derrotas [?]. Moral em −100 trava a campanha sem avisar [F].

## A8. Recepção

**Reclamações e correção proposta**

| Problema | Evidência | Nossa correção |
|---|---|---|
| Lutas longas | Relatos de centenas de turnos, "800 rodadas" [F: gamepressure] | Alvo de 3 a 7 rodadas; "Exaustão" a partir da 10ª |
| Automático pune | Derrota prevista que vira vitória sem baixas no manual [F: ResetERA, Steam] | Automático usa **a mesma simulação**; mostra faixa e aceita refazer manualmente |
| General mago domina | "Mage > all else"; perto do meio nem precisa de exército [F: Steam, guias] | 1 poder por rodada para todos; Vigor igual; dano por nível, sem multiplicadores |
| Mal explicado | "Not well explained", erros caros [F: GamingTrend] | Introdução jogável, dica com a conta aberta |
| Falta de equilíbrio | Só um punhado de unidades vale a pena [F: enquete de fãs] | 8 unidades com função própria, medidas em simulação |
| Bola de neve ou beco sem saída | "Faceroll" para uns, sem recrutas para outros [F] | Pisos de moral e recrutamento; saques constantes |
| Tarefas repetitivas | Reordenar marcha todo dia; telas de carga [F] | Rota persistente; "avançar até o próximo evento"; sem carga |
| Ficha diverge do combate | [F: Steam 2636866538] | Uma só fonte de dados para ficha, previsão e combate |
| Parece corpo estranho | "HOMM diluído", "inacabado" [F] | Aqui é o jogo inteiro |

**Elogios** [F]: mudança de ritmo; sensação de travar a guerra pessoalmente; ver o exército crescer; escolhas com consequência; melhora sobre a gestão do jogo anterior (alguns). Numa enquete de fãs, há quem diga que funcionaria melhor **como jogo independente**, exatamente a proposta aqui.

**Resposta da Owlcat** [F]: pesquisa pública sobre a Cruzada em 2022. Não achei resultado publicado nem retrabalho confirmado. O modo automático corta recompensas e o final secreto.

## A9. Linguagem visual

Não encontrei fonte sobre isto; tudo abaixo é **[M]**, exceto onde indicado.
- Mapa como carta ilustrada: relevo pintado, estradas claras, nós com ícones, bandeiras de dono, áreas tomadas em tom doentio de vermelho e roxo.
- Interface de pergaminho, couro escuro e metal dourado; retratos pintados; eventos como páginas de livro.
- No combate, uma figura representa o esquadrão, com o número ao lado [F: Turn Based Lovers], e barra de iniciativa.
- O que dá prazer: número grande caindo, estandarte trocando de cor, carta de evento com consequência clara, mapa clareando a cada conquista.

---

# PARTE B. Brief de design

## B1. Conceito

**Título provisório: _A Última Vigília_.** Um lago morto transbordou **Breu**, uma escuridão viva que apaga o sol e molda criaturas. Você comanda a Vigília, última força organizada da Marca de Valdoura, a partir do **Forte Alvorada**. Precisa retomar três regiões e derrubar o **Arauto do Eclipse**.

Tratar quem joga como "Comandante" (neutro). Nomes, lugares e textos são originais. Não usar nomes do jogo de referência nem seus demônios, deuses e ícones.

**Pilares**: (1) cada clique decide algo; (2) o jogo sempre mostra a conta; (3) errar custa tempo, não a campanha; (4) o mapa fica mais claro e bonito conforme você vence.

## B2. Manter, cortar, mudar

| Manter | Cortar | Mudar |
|---|---|---|
| Mapa de nós, semana de 7 dias | RPG, corrupção, relíquias, teleporte | Marcha em nós por dia, rota persistente |
| Três recursos, moral | Quatro ranks, três estandartes | Moral 0–100 com três faixas |
| Recrutamento semanal, pilhas | Mercenários com troca paga | Eventos oferecem mercenários |
| Três classes de general, enfermaria | Perícia que libera vagas | Vagas por nível, automáticas |
| Grade 9×7, fila de iniciativa, previsão | Centenas de rodadas | Retaliação 1/rodada, Exaustão |
| Decretos com escolha | Decretos paralelos por conselho | Uma carta por vez, efeito visível |
| Adjacência de obras | 9 e 16 vagas, vários fortes | Uma cidadela 3×3, três combinações |

## B3. Ciclo e tempo

- 1 turno = 1 dia. Semana = 7 dias; no 1º dia renova-se o recrutamento, com um resumo de uma tela.
- Exército anda **1 nó por dia**; batalhar encerra o dia. Rota de vários nós segue sozinha.
- Botão **"Avançar até algo acontecer"**: para em chegada, obra pronta, carta, ataque à vista ou nova semana.
- Meta (Veterano): cerca de 48 dias, 13 batalhas e 2 a 3 defesas, algo como 45 min.
- **Máximo de 2 exércitos** (o segundo libera na Região 2, junto do segundo general). É o suficiente para atacar e defender sem microgestão.

## B4. Recursos

| Recurso | Início | Base | Fontes | Uso |
|---|---|---|---|---|
| **Ouro** | 400 | +100/dia | vilas, Mercado, saques | tropas, obras |
| **Material** | 20 | +2/dia | Pedreira, saques | obras |
| **Graça** | 2 | +1 a cada 3 dias | santuários e Ermida (+1 a cada 3 dias cada) | Bênçãos, abaixo |
| **Moral** | 60 | tende a 50 (±1/dia) | vitórias, cartas | faixas abaixo |

| Moral | Faixa | Efeito |
|---|---|---|
| 0–24 | **Abatida** | recrutas −20%, moral de combate −1 |
| 25–74 | **Firme** | sem efeito |
| 75–100 | **Inspirada** | recrutas +15%, moral de combate +1 |

**Bênçãos** (uma por dia): 2 Graça, +10 Vigor ao general · 3 Graça, +10 moral · 4 Graça, conclui a obra atual · 6 Graça, 3 Sentinelas da Aurora.

Vitória +5; chefe +15; derrota −12; nó perdido −8. **Piso**: recrutamento nunca abaixo de 80% da base. Nada de renda atrelada à moral (dupla punição).

Exército inicial: **40 Milicianos, 15 Arqueiros, 8 Lanceiros**. Reserva da 1ª semana: metade do crescimento. Sem manutenção de tropas.

## B5. Unidades da Vigília (8)

Vel. em casas; "tiro" sem limite de munição. Cresc. = recrutas por semana com o edifício.

| Id | Nome (pt-BR) | Função | Atq | Def | Dano | PV | Vel | Inic | Ouro | Cresc. | Traço |
|---|---|---|---|---|---|---|---|---|---|---|---|
| mil | **Milicianos** | linha barata | 5 | 5 | 2–3 | 10 | 4 | 5 | 12 | 24 | nenhum (unidade de aprendizado) |
| lan | **Lanceiros** | anti-investida | 6 | 6 | 3–4 | 15 | 4 | 6 | 20 | 10 | *Parede de Lanças*: golpeia antes de quem vem atacar (1×/rodada, gasta a retaliação); +50% contra velocidade 7+ |
| arq | **Arqueiros** | tiro | 8 | 4 | 3–4 | 11 | 4 | 8 | 18 | 12 | *Tiro*: metade do dano além de 5 casas ou no corpo a corpo |
| gua | **Guardas de Ferro** | muralha | 8 | 11 | 5–7 | 30 | 3 | 4 | 40 | 9 | *Inabaláveis*: retaliação ilimitada |
| cur | **Curandeiros** | apoio | 7 | 8 | 4–6 | 24 | 4 | 7 | 38 | 8 | *Tiro*; *Socorro* (2×/batalha): cura 12 PV por curandeiro e reergue caídos, até o tamanho inicial |
| cav | **Cavaleiros** | flanco | 12 | 9 | 10–14 | 42 | 7 | 10 | 75 | 7 | *Investida*: +8% de dano por casa percorrida, máx. +40% |
| pir | **Piromantes** | área | 12 | 7 | 11–14 | 30 | 4 | 9 | 65 | 7 | *Tiro*; *Labareda*: 50% nos inimigos vizinhos ao alvo |
| sen | **Sentinelas da Aurora** | elite | 15 | 14 | 22–30 | 115 | 5 | 9 | 220 | 3 | *Vontade Firme*: imune a moral negativa |

## B6. Crias do Breu (8)

"Ouro" aqui é o **valor de ameaça**, usado em previsão, XP e geração de exércitos.

| Id | Nome | Atq | Def | Dano | PV | Vel | Inic | Valor | Traço |
|---|---|---|---|---|---|---|---|---|---|
| ras | **Rastejantes** | 5 | 4 | 2–3 | 9 | 5 | 7 | 11 | *Enxame*: +20% se o alvo já foi atacado na rodada |
| cus | **Cuspidores** | 8 | 4 | 3–4 | 12 | 3 | 6 | 18 | *Tiro*; *Ácido*: −1 Def no alvo, acumula até −3 |
| mas | **Mastins de Breu** | 8 | 5 | 4–6 | 17 | 7 | 11 | 28 | *Bote*: não sofre retaliação |
| car | **Carniceiros** | 11 | 8 | 8–11 | 42 | 4 | 6 | 58 | *Frenesi*: +25% com metade ou menos do efetivo |
| asa | **Asas-Rotas** | 11 | 8 | 9–12 | 36 | 7 | 12 | 65 | *Voo*: ignora obstáculos e tropas |
| sus | **Sussurrantes** | 11 | 7 | 9–13 | 32 | 4 | 8 | 64 | *Tiro*; *Pavor*: −1 moral de combate no alvo (até −3) |
| col | **Colossos de Piche** | 14 | 14 | 21–29 | 135 | 3 | 3 | 210 | *Couraça*: metade do dano de tiros |
| ara | **Arauto do Eclipse** (chefe, 1 un.) | 18 | 16 | 60–80 | 900 | 5 | 10 | 1500 | *Varredura*: 50% nos vizinhos do alvo; *Eclipse*: 350 de dano num esquadrão, uma vez por rodada nas 6 primeiras rodadas, com o alvo avisado uma rodada antes |

Pares de resposta para ensinar: Lanceiros contra Mastins e Asas-Rotas; Piromantes e Cavaleiros contra Colossos (magia do general não sofre Couraça); Cavaleiros contra Cuspidores e Sussurrantes; Guardas contra Rastejantes.

## B7. Regras de combate

- **Grade 9x7 quadrada com diagonais, como no original, a pedido do autor.** Oito vizinhos, e o passo em diagonal custa 1, para andar, bater e ficar encostado. Quem anda no chão não passa na diagonal entre duas casas ocupadas; quem voa, passa. Formas de área: poder numa casa pega 3 por 3; cauda e garras, os oito vizinhos; fogo dos magos, só os quatro lados; fossos, três casas em fila. 3 a 5 obstáculos nas colunas centrais. Jogador à esquerda: corpo a corpo na 2ª coluna, tiro na 1ª. Permitir reposicionar antes de começar.
- `dano = N × sorteio(mín, máx) × limitar(1 + 0,05 × (Atq − Def); 0,3; 2,5) × modificadores`, mínimo 1. Dano excedente passa à próxima unidade da pilha.
- **Retaliação**: 1 por rodada, com as tropas que sobraram. Atirador revida com metade.
- **Moral de combate** de −3 a +3: por ponto, 8% de chance de ação extra ou de perder a ação. Máximo de uma ação extra por rodada. Mostrar a porcentagem.
- **Esperar** (age no fim da rodada) e **Defender** (+3 Def até o próximo turno).
- **General**: fora da grade, 1 poder por rodada, a qualquer momento da própria vez.
- **Exaustão**: da 10ª rodada em diante, todos causam +20% cumulativo. Rodada 30: retirada do atacante.
- **Previsão ao passar o mouse**: dano, baixas (mín a máx), retaliação esperada e a conta detalhada.
- **Recuar**: perde 20% de cada esquadrão, volta ao nó anterior, −4 moral. **Derrota**: 20% das baixas voltam; general ferido por 3 dias, nunca morto.
- **Enfermaria** (após vitória): Recruta 55%, Veterano 45%, Implacável 35% das baixas voltam; Enfermaria +10 pontos.
- **Automático**: roda a mesma lógica 20 vezes para a previsão ("vitória provável, perdas de 10 a 18%"), depois resolve. Se o resultado desagradar, uma chance de jogar manualmente.

## B8. Generais (3)

Nível 1 a 6; XP = valor de ameaça derrotado; limiares **0 / 1200 / 3500 / 8000 / 16000 / 28000**. Cada nível: +1 Atq e +1 Def ao exército e escolha de 1 entre 2 melhorias. Vagas de esquadrão por nível: **4 / 5 / 5 / 6 / 7 / 7**.
Vigor máximo = 20 + 5 × (nível − 1); recupera 5/dia, tudo no Forte Alvorada. `L` = nível.

**Odila Ferraz, Marechal** (moldura azul, escudo). *Passiva: Linha Cerrada, +1 Def do exército.*
| Poder | Vigor | Efeito |
|---|---|---|
| Ordem de Avanço | 8 | esquadrão age imediatamente após o atual, com +2 casas |
| Muralha Humana | 10 | aliado: −35% de dano sofrido por 2 rodadas |
| Brado da Alvorada | 10 | todos: +1 moral de combate por 3 rodadas |
| Última Reserva | 14 | reergue 80 + 60×L PV de um esquadrão, 1×/batalha |

**Caio Ventaneira, Batedor** (verde, flecha). *Passiva: Trilhas Ocultas, 2 nós por dia em território próprio e vê a composição exata de guarnições.*
| Poder | Vigor | Efeito |
|---|---|---|
| Presa Marcada | 8 | alvo sofre +25% de dano por 2 rodadas |
| Fosso de Estacas | 10 | armadilha em 3 casas: 40 + 40×L e encerra o movimento |
| Chuva de Flechas | 12 | 40 + 40×L a até 3 inimigos próximos |
| Emboscada | 14 | só na 1ª rodada: inimigos agem por último |

**Ysolda Quaresma, Arcanista** (violeta, chama). *Passiva: Foco, +5 de Vigor máximo.*
| Poder | Vigor | Efeito |
|---|---|---|
| Lança de Brasa | 10 | 60 + 60×L num alvo |
| Névoa Lenta | 8 | alvo: −3 casas e −4 iniciativa por 2 rodadas |
| Véu Prateado | 10 | aliado absorve 60 + 50×L |
| Estrela Cadente | 16 | 50 + 45×L no alvo e vizinhos, **atinge aliados**, 1×/batalha |

Travas contra domínio da Arcanista: um poder por rodada, mesmo Vigor de todos, sem bônus percentual de dano mágico. Referência: Lança de Brasa no nível 6 causa 420, comparável a um ataque de 35 Cavaleiros contra defesa equivalente.

## B9. Edifícios (10)

Cidadela 3×3, **2 vagas já ocupadas** (Quartel e Campo de Tiro), 7 livres para 8 opções. Uma obra por vez. Adjacência só por lados, com linhas luminosas **antes** de confirmar. Demolir devolve 50%.

| Edifício | Ouro/Mat. | Dias | Efeito | Adjacência |
|---|---|---|---|---|
| Quartel (inicial) | n/a | n/a | Milicianos 24, Lanceiros 10 por semana | |
| Campo de Tiro (inicial) | n/a | n/a | Arqueiros 12 por semana | |
| Forja | 250/15 | 3 | libera Guardas de Ferro | ao lado do Quartel: +1 Atq a Milicianos, Lanceiros e Guardas |
| Ermida | 300/15 | 3 | libera Curandeiros; +1 Graça a cada 3 dias | ao lado da Enfermaria: +5 pontos de enfermaria |
| Mercado | 250/12 | 2 | +40 Ouro/dia; pode haver dois | |
| Estrebaria | 450/20 | 4 | libera Cavaleiros | |
| Torre Arcana | 400/20 | 4 | libera Piromantes; +5 Vigor máximo | ao lado do Campo de Tiro: +1 Atq a Arqueiros e Piromantes |
| Enfermaria | 300/15 | 3 | +10 pontos de baixas recuperadas | (ver Ermida) |
| Torre de Vigia | 200/12 | 2 | vê ataques 3 dias antes; defensores da cidadela +2 Def | |
| Salão da Aurora | 700/30 | 5 | libera Sentinelas; exige Forja e Ermida | |

Contando dois Mercados, são 9 obras para 7 vagas: sempre se abre mão de duas. Melhoria única por edifício de tropa, 250/15: +50% de crescimento.

## B10. Decretos e eventos (12)

Uma carta a cada 4 ou 5 dias, sem repetir. Cada botão mostra o efeito em ícones; nenhuma consequência fica oculta. Se houver efeito tardio, o botão avisa "terá consequências".

| # | Título | Situação (texto base) | Escolhas |
|---|---|---|---|
| 1 | **Celeiros Vazios** | "O inverno chegou antes da colheita. As vilas pedem pão." | Abrir os celeiros: −150 Ouro, +12 moral · Racionar: −6 moral · Requisitar grãos: +200 Ouro, −14 moral |
| 2 | **O Desertor** | "Um lanceiro fugiu do posto. Tem dezessete anos." | Perdoar: +5 moral, −4 Lanceiros · Trabalhos forçados: +8 Material · Punição exemplar: −8 moral, +1 Atq por 7 dias |
| 3 | **Companhia do Corvo** | "Mercenários oferecem lâminas. O preço é alto, a fama é pior." | Contratar: −450 Ouro, +8 Cavaleiros · Só os arqueiros: −200 Ouro, +14 Arqueiros · Recusar: +3 moral |
| 4 | **Sinos na Névoa** | "Uma capela isolada toca há três noites." | Enviar socorro: −10 Milicianos, +2 Graça, +8 moral · Marcar no mapa: revela 2 guarnições · Ignorar: −3 moral |
| 5 | **Ferro ou Fé** | "A oficina só dá conta de um pedido." | Armaduras: +1 Def por 10 dias · Relicários: +2 Graça · Vender o ferro: +250 Ouro |
| 6 | **Refugiados da Charneca** | "Trezentas pessoas diante do portão, e a noite cai." | Acolher: −200 Ouro, +30 Milicianos, +6 moral · Só quem luta: +18 Milicianos, −6 moral · Fechar: −12 moral |
| 7 | **O Mapa Queimado** | "Metade das trilhas sobreviveu ao fogo." | Seguir a trilha: próxima batalha começa com Emboscada · Vender: +180 Ouro |
| 8 | **Febre no Acampamento** | "Os curandeiros pedem silêncio e água limpa." | Quarentena: exército parado por 2 dias · Remédios caros: −250 Ouro · Marchar assim mesmo: −8% do maior esquadrão |
| 9 | **Conselho Dividido** | "Odila quer muralhas. Caio quer cavalos." | Muralhas: próxima obra pela metade do Material · Cavalos: próxima semana +50% Cavaleiros · Ouvir as tropas: +8 moral |
| 10 | **Semente de Breu** | "O cristal pulsa. Ysolda não desvia os olhos." | Estudar: +10 Vigor máximo, próximo ataque inimigo 20% maior · Destruir: +2 Graça · Entregar ao povo: −5 moral, +300 Ouro |
| 11 | **Noite dos Nomes** | "Leem em voz alta o nome de quem caiu." | Vigília até o amanhecer: 1 dia, +15 moral · Discurso breve: +6 moral · Seguir em frente: −4 moral, +5 Vigor |
| 12 | **O Último Brinde** (ao cair o 2º chefe) | "Restam um barril e uma estrada." | Festa: −300 Ouro, +20 moral · Treino: +1 Atq permanente · Poupar: +400 Ouro |

**Conselhos** (no lugar dos quatro ranks): ao vencer cada chefe regional, uma escolha permanente. Chefe 1: *Guerra* (+15% de crescimento básico) ou *Logística* (−20% no custo das obras). Chefe 2: *Aço* (+1 Def) ou *Luz* (+10 pontos de enfermaria).

## B11. Mapa: 14 nós, 3 regiões

Posições em % (x, y a partir do topo). Guarnição no dia 0, dificuldade Veterano.

| # | Nó | Pos. | Tipo | Guarnição | Recompensa | Renda |
|---|---|---|---|---|---|---|
| 0 | **Forte Alvorada** | 13,80 | capital | n/a | n/a | base |
| | **Região 1: Vale das Sentinelas** (verde, manhã) | | | | | |
| 1 | Vau do Moinho | 26,72 | vila | 20 ras, 6 cus | 200 Ouro | +20 Ouro |
| 2 | Aldeia das Tílias | 18,56 | vila | 26 ras, 8 mas | 200 Ouro, 5 Mat | +25 Ouro |
| 3 | Pedreira Velha | 36,85 | mina | 30 ras, 12 cus, 8 mas | 100 Ouro, 15 Mat | +2 Mat |
| 4 | **Ninho do Vale** (chefe) | 38,60 | ninho | 36 ras, 14 cus, 7 car, 8 mas | 500 Ouro, 15 Mat | conselho |
| | **Região 2: Charneca Partida** (ocre, tempestade) | | | | | |
| 5 | Ponte Partida | 48,50 | passagem | 40 ras, 16 mas, 10 car | 300 Ouro | +25 Ouro |
| 6 | Santuário Submerso | 43,32 | santuário | 40 ras, 7 sus, 10 car, 18 cus | 300 Ouro | +1 Graça/3 dias |
| 7 | Salinas Brancas | 62,66 | vila | 22 mas, 26 cus, 8 asa, 10 car | 400 Ouro | +40 Ouro |
| 8 | Forte Cinzel | 60,42 | forte | 18 car, 8 sus, 9 asa, 45 ras | 400 Ouro, 15 Mat | +25 Ouro; ponto de recrutamento |
| 9 | **Ninho da Charneca** (chefe) | 73,52 | ninho | 18 car, 11 sus, 11 asa, 26 cus, 3 col | 900 Ouro, 20 Mat | +30 Ouro; conselho |
| | **Região 3: Coroa do Breu** (violeta, noite) | | | | | |
| 10 | Passo dos Corvos | 80,36 | passagem | 19 asa, 30 mas, 13 sus, 70 ras | 600 Ouro | |
| 11 | Bosque de Vidro | 64,20 | santuário | 28 car, 16 sus, 44 cus, 5 col | 600 Ouro | +1 Graça/3 dias |
| 12 | Portão de Breu | 87,20 | forte | 28 car, 6 col, 18 asa, 14 sus, 60 ras | 900 Ouro | |
| 13 | **Trono do Eclipse** (final) | 74,8 | ninho | Arauto, 6 col, 28 car, 16 sus, 16 asa, 50 ras | vitória | |

**Estradas**: 0–1, 1–2, 1–3, 2–4, 3–4, 4–5, 5–6, 5–7, 6–8, 7–8, 8–9, 9–10, 10–11, 10–12, 11–12, 12–13. São opcionais 2 *ou* 3, 6 *ou* 7, e 11.

**Névoa**: nós a 1 estrada mostram tipos e faixas ("algumas dezenas"); além disso, só o ícone.

## B12. Pressão, vitória, derrota e dificuldade

- **Incursões**: a partir do dia 10, uma a cada 7 dias (Veterano), com cerca de 35% do valor da guarnição mais forte ainda não vencida **na região atual**. Anda 1 nó por dia rumo à capital, com rota e contagem visíveis. Nó capturado perde a renda até ser retomado. Vencer o ninho da região encerra as incursões por 7 dias.
- **Capital**: guarnição própria e gratuita (milícia de 30 + 5 por semana, +2 Def com a Torre de Vigia).
- **Vitória**: derrotar o Arauto. Tela final com dias, baixas, nós, escolhas e título.
- **Derrota**: (a) a capital cai; (b) moral 0 por 3 dias seguidos, com contagem na tela e uma carta de socorro no primeiro dia ("Última Chama": −50% do Ouro, moral volta a 25, uma vez por campanha). Sem travas silenciosas.

| Dificuldade | Tamanho das guarnições | Crescimento/semana | Ouro base/dia | Baixas recuperadas | Dias (mediana simulada) |
|---|---|---|---|---|---|
| Recruta | ×0,75 | +1% | 120 | 55% | 37 |
| **Veterano** (padrão) | ×1,00 | +2% | 100 | 45% | 48 |
| Implacável | ×1,25 | +3% | 90 | 35% | 77 |

## B13. Balanceamento: o que foi testado

Na primeira fase, escrevi um simulador com as unidades e traços acima e a **mesma IA simples** nos dois lados, e uma campanha automática que recruta, constrói e só ataca com 80% de vitória prevista.

- **Campanha (12 execuções por dificuldade)**: conclusões 12/12, 12/12 e 11/12 (limite de 90 dias). Batalhas de 1 a 8 rodadas nos registros exibidos, a maioria entre 2 e 6.
- **Curva no Veterano, uma execução** (valor do jogador × inimigo): nó 1, 1262×328 (já com a primeira leva de recrutas; o exército inicial puro vale 910); nó 4, 1570×1289; nó 8, 2996×2792; nó 9, 2652×3784; nó 12, 4092×6254; final, 6360×7706. Perda líquida por batalha, já descontada a enfermaria, em % do valor do exército: 0 a 27% até o nó 8 e 33 a 52% do nó 9 em diante.
- **Mesmo custo, composição aleatória de 5 esquadrões**: a Vigília vence cerca de 62%, por ter apoio e retaliação melhores. Entre as próprias unidades, a taxa vai de 55% (Arqueiros, Piromantes) a 75% (Sentinelas); entre as Crias, de 36% a 39%.

**Limites, para os testes fecharem:**
- Incursões, moral estratégica, cartas, adjacência, conselhos, melhorias de edifício por tipo, enfermaria construída e segundo exército **não** foram simulados. Os valores deles são estimativas.
- Na simulação, o general era genérico: 60 + 60×L de dano, 2 a 5 usos. Os 12 poderes reais precisam de teste.
- Esperar, Defender, Exaustão e o aviso prévio do Eclipse também não estavam no simulador, assim como o gasto de Graça.
- A campanha assumiu uma ordem fixa de obras (dois Mercados e uma melhoria básica) e sem tempo de construção.
- Quem joga bem supera a IA. Se o fim ficar fácil, aumentar o tamanho das guarnições da Região 3 em 10 a 15% antes de mexer nas unidades.
- Atiradores são os mais fracos em custo puro. Se parecerem ruins, baixar Arqueiros para 16 e Piromantes para 60 de Ouro.
- Perdas altas na Região 3 podem cansar; ajuste preferido: +5 a +10 pontos de enfermaria.

## B14. Primeiros 5 minutos

1. **0:00** Uma tela, três frases, botão "Assumir o comando". Escolha do general por retrato; Odila vem recomendada.
2. **0:30** Mapa com **um** nó pulsando: Vau do Moinho. Dica: "Clique para marchar."
3. **0:50** Batalha 1, vantagem grande (910×328 em valor). Três dicas no contexto: mover, atirar, ler a previsão. Um poder do general na 2ª rodada, se houver.
4. **2:30** Resultado: baixas, recuperados, saque. O nó clareia e o estandarte sobe.
5. **3:00** Cidadela com uma sugestão: Forja ao lado do Quartel, mostrando a linha de adjacência.
6. **3:45** Recrutar com o botão "Recrutar tudo que der", com ajuste fino.
7. **4:15** Primeira carta: Celeiros Vazios.
8. **5:00** Dois destinos abertos (Tílias ou Pedreira). O guia se cala; botão "?" sempre disponível. Tudo pode ser pulado.

Painel fixo "**Próximo objetivo**" com uma linha, durante toda a campanha.

## B15. Direção visual

**Paleta** (luz contra breu)
| Uso | Cor |
|---|---|
| Fundo noturno | `#14121C` |
| Painel | `#231F2E` |
| Borda metálica | `#B08D4C` |
| Ouro e destaque | `#E8B84A` |
| Pergaminho | `#E9DCC0` |
| Texto sobre pergaminho | `#2B2118` |
| Vigília (aliados) | `#4F8FC0` |
| Breu (inimigos) | `#8E3B6E` com brilho `#D0457A` |
| Cura e ganho | `#6FAF6A` |
| Perigo | `#D2553D` |

- **Tipografia**: serifada de caráter nos títulos (Cinzel ou Cormorant, conferir acentos), sem serifa legível nos números e corpo, mínimo 14 px, algarismos tabulares.
- **Mapa**: carta ilustrada com relevo desenhado, estradas pontilhadas, névoa roxa animada que **recua a cada conquista**. É a principal recompensa visual.
- **Batalha**: ficha grande por esquadrão, com silhueta própria, número em placa contrastante, barra de PV da primeira unidade. Aliado e inimigo diferem por **cor, forma da base e lado**, não só cor. Fundo muda por região.
- **Fila de turnos** no topo com retratos; brilho no ativo; a rodada seguinte esmaecida.
- **Impacto**: tremor de 80 ms, número saltando, fichas tombando, retaliação com atraso legível de 250 ms. Velocidades 1×, 2× e 4×, e respeito a `prefers-reduced-motion`.
- **Cartas**: página de pergaminho com vinheta, inicial decorada e botões com ícones de custo e ganho.
- **Regra de ouro**: nenhum valor sem dica explicativa; nenhum botão desativado sem dizer o motivo.

## B16. Critérios de aceitação sugeridos

1. Primeira batalha começa em menos de 60 s.
2. Previsão, ficha e resultado sempre concordam (dano real dentro da faixa mostrada).
3. Nenhuma batalha passa de 12 rodadas em 100 simulações por nó.
4. As três classes completam o Veterano com até 15 pontos de diferença na taxa de vitória.
5. Nenhum exército vencedor usa só um tipo de unidade da Região 2 em diante.
6. Automático e manual jogado pela IA dão resultados iguais em média.
7. Impossível ficar sem ação útil: sempre há recruta, rota ou carta.
8. Salvar e continuar a qualquer dia; campanha completa em 30 a 60 min no Veterano.
9. Funciona em 1280×720 e em celular na horizontal.
10. Nenhum nome do universo de referência; acentuação revisada.

---

# Fontes

**Lida na íntegra (seção da Cruzada)**
- https://github.com/bradjrenshaw/darkvision-wotr

**Vistas em trechos de busca**
- Guia do estrategista: https://steamcommunity.com/sharedfiles/filedetails/?id=2617268104
- "Crusading: most things you want to know": https://steamcommunity.com/sharedfiles/filedetails/?id=2816357591
- Unidades: https://steamcommunity.com/sharedfiles/filedetails/?id=2636866538
- Neoseeker: https://www.neoseeker.com/pathfinder-wrath-of-the-righteous/guides/Crusade
- GameFAQs: https://gamefaqs.gamespot.com/ps4/324475-pathfinder-wrath-of-the-righteous/faqs/80843/crusade-mode
- Fextralife: https://pathfinderwrathoftherighteous.wiki.fextralife.com/Army_Management · https://pathfinderwrathoftherighteous.wiki.fextralife.com/Buildings · https://pathfinderwrathoftherighteous.wiki.fextralife.com/Crusade_Management
- Wikis Fandom: https://pathfinder-wrath-of-the-righteous.fandom.com/wiki/Crusade · https://pathfinderkingmaker.fandom.com/wiki/Crusade/Army/Units · https://pathfinderkingmaker.fandom.com/wiki/Crusade/Army/Recruitment
- PC Invasion (custos de obras): https://pcinvasion.com/?p=287888
- Prima Games: https://primagames.com/gaming/pathfinder-wrath-of-the-righteous-crusader-army-guide
- PC Gamer: https://www.pcgamer.com/pathfinder-wrath-of-the-righteous-guide-tips
- GameSpace (combate): https://gamespace.com/all-articles/news/pathfinder-tactical-battles-tips-tricks/
- GameSpace (pesquisa da Owlcat): https://gamespace.com/all-articles/news/pf-wotr-participate-in-the-survey-to-improve-crusade-mode/
- Gamepressure, "800 rounds": https://www.gamepressure.com/newsroom/crusade-in-pathfinder-wrath-of-the-righteous-annoys-players/z638fe
- GamingTrend: https://gamingtrend.com/reviews/pathfinder-wrath-of-the-righteous-review-a-leap-forward-for-tabletop-fans/
- GameRant: https://gamerant.com/pathfinder-wrath-of-the-righteous-review/
- Turn Based Lovers: https://turnbasedlovers.com/review/pathfinder-wrath-of-the-righteous-tbl/
- Fóruns: https://steamcommunity.com/app/1184370/discussions/0/2961670087563118314 · https://steamcommunity.com/app/1184370/discussions/0/2961670087555827445/ (enquete de fãs) · https://steamcommunity.com/app/1184370/discussions/0/3815166265403731767/ (cerco da capital) · https://www.resetera.com/threads/pathfinder-wrath-of-the-righteous-ot-crusader-kings-3-5.479329/page-38
