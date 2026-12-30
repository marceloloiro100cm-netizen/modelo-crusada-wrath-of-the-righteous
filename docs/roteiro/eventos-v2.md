# Eventos e vida de Cormyr, segunda rodada
### Campanha "A Marcha de Ferro". Complemento do roteiro 2.1

**Como ler.** Tudo o que está aqui existe, igual, em `eventos-v2.js`, com as chaves que o jogo usa; este arquivo é a versão para ler. Se um texto divergir, vale o `.js`. As partes 1 a 8 são texto, a 9 tem as regras exatas para quem programa, a 10 o estado da arte e a 11 o que já foi decidido. Marcas: [CANON] vem dos documentos da campanha, [NOVO] é invenção, [CONCILIAÇÃO] resolve uma contradição.

**O que mudou de ideia nesta rodada**
- Quase toda escolha volta. Volta em outra carta, num boato, na tela de Hawkhar, no pátio da Barra, na mesa do rei ou na última página. Nenhuma marca fica sem ser lida.
- O começo do ato I, que era vazio, ganha nove histórias dentro de Hawkhar e na estrada, com as casas nobres agindo: Vayle, Warblade, Braelbane, Indesm, Thundersword e Dauntinghorn.
- Quinze unidades únicas, cada uma com um traço, uma morte contada e uma linha no livro.
- Quem se atrasa não fica sem história: há textos sem data, um evento só para isso e prazos que se adiantam.

**De onde vieram as peças.** O estudo de imersão desta rodada trazia textos prontos. Entraram aqui, ajustados à voz do jogo: o Juramento do Celeiro, parte dos boatos e festas, as vozes, a canção, a cozinha, os costumes dos lugares e a base dos seis decretos e da vitória. Ficaram de fora "Copos na Mesa" (o jantar de "À Direita da Rainha" já usa o serviço de Suzail, e os copos viraram o costume de "Jantar às Seis") e "Primeiro Sangue" (o duelo é "Assunto de Honra").

---

# 1. Os 34 eventos

Cada opção mostra o efeito, a marca, quando volta, quem a defende e o eco (em itálico).

## Ato I: Hawkhar e a estrada, antes de Halfhap

### 1. A Sela Vazia (`sela1`)
**Fita:** Hawkhar, o pátio. **Quando:** ato I, a partir de Mirtul de 1455. [NOVO] Continua a abertura do roteiro. Os hipogrifos de Halfhap são [CANON].

> O hipogrifo que trouxe o bilhete de Halfhap não deixa ninguém tirar a sela. Toda manhã voa para o norte, dá a volta no mesmo lugar e pousa no pátio sem comer. Quem o montava era a correio do forte, Merrit Dunn.

- **Tirar a sela à força** +15 Material, −5 moral · `sela-fim` · *volta com o vento norte*
  O intendente: "Falta braço no cais, general. Aquele tem quatro patas."
  *Foram seis homens e uma noite inteira. Agora ele puxa carroça no cais e, quando o vento vira para o norte, para no meio da rua.*
- **Mandar gente atrás dele, a pé** +3 moral, −4 Milicianos · `sela-segue` · *volta quando houver estrada*
  Cabo Wenna Holt: "Ele sabe aonde vai. A gente é que não sabe."
  *Quatro milicianos saíram pela estrada dos Picos, seguindo a sombra dele nas pedras.*
- **Deixá-lo voar** −40 Ouro, +2 moral · `sela-segue` · *volta quando houver estrada*
  Lady Zaynab al-Qadir: "Deixe. Também tenho gente assim na enfermaria."
  *A cabo Holt guarda uma maçã por dia para ele e anota os dias em que ele não aceita.*

**O costume:** No correio alado, quem cuida do ninho não escolhe a montaria. Espera um ano e vê quem o bicho escolhe.
**Onde volta:** sela2 e sela3; a unidade Bilhete; boato do hipogrifo de carroça (marca sela-fim).

### 2. O Lugar da Volta (`sela2`)
**Fita:** Perto de Black Crater. **Quando:** ato I ou II, com Black Crater já tomado, 3 meses ou mais depois de "A Sela Vazia", com `sela-segue`. [NOVO]

> Achamos o lugar onde o hipogrifo dá a volta. Merrit Dunn está sentada contra uma pedra, de frente para Halfhap, com uma flecha no lado e as rédeas cortadas na mão. Foi ela que cortou, para ele seguir sem ela.

- **Levá-la para a casa do pai, em Arabel** −120 Ouro, +8 moral · `merrit-casa` · *volta em Halfhap*
  Sargento Garrick: "Tem pai vivo. Pai vivo recebe a filha em casa."
  *O pai ficou com a espada e as botas. Devolveu as rédeas, porque eram do bicho.*
- **Enterrá-la ali, de frente para o forte** +6 moral, 1 mês parado · `merrit-pedra` · *volta em Halfhap*
  Emir Hassan Braelbane: "Ela escolheu para onde olhar. Eu não mudaria."
  *O hipogrifo pousou ao lado da pedra e deixou, pela primeira vez, que lhe tirassem a sela.*
- **Ficar com o mapa do alforje e seguir** −8 moral, revela 2 guarnições · `sela-parou`
  Sor Orlan Vayle: "Ela morreu por esse mapa. Usemos o mapa."
  *O mapa mostra duas guarnições que ninguém conhecia. As últimas notas estão em letra tremida. O hipogrifo não voltou ao pátio.*

**O costume:** Quem serviu a Helm vai para a terra com as armas, como quem continua de guarda.
**Onde volta:** sela3; a morte do Bilhete cita as rédeas cortadas.

### 3. Quem Ele Escolheu (`sela3`)
**Fita:** Halfhap, o forno do forte. **Quando:** ato II, com Halfhap já tomado, 2 meses ou mais depois de "O Lugar da Volta", com `merrit-casa` ou `merrit-pedra`. [NOVO]

> O comandante de Halfhap quer o hipogrifo de volta. O bicho passou por ele, pelos cavaleiros e por Olvir Helstallion, que trazia carne crua, e foi encostar a cabeça no padeiro do forte. O padeiro ia se casar com Merrit Dunn.

- **Dar a sela ao padeiro** −150 Ouro, −1 Favor, **ganha Bilhete** · `padeiro`
  O padeiro de Halfhap: "Nunca subi nem em telhado, general. Ela ria disso."
  *Caiu quatro vezes na primeira dezena. Na quinta, o hipogrifo o pegou no ar, antes do chão.*
- **Dar a sela a um cavaleiro** −6 moral, +5 Purple Dragons
  Um capitão: "Com respeito ao pão, isso é trabalho de cavaleiro."
  *O capitão deu uma volta bonita e desceu em cima do forno. Os outros cavaleiros preferiram cavalo.*
- **Pendurar a sela no portão** +9 moral
  Olvir Helstallion: "Já escolheu uma vez. Ninguém tem de escolher duas."
  *Ele dorme embaixo dela. Por ordem da Rainha, o correio de Halfhap agora sai sempre em dupla.*

**O costume:** Promessa feita na Noite Longa costuma virar noivado. Quem fica viúvo antes da festa guarda a fita do mesmo jeito.
**Onde volta:** Unidade Bilhete; linha no livro.

### 4. À Direita da Rainha (`lugar1`)
**Fita:** Hawkhar, a mesa grande. **Quando:** ato I, a partir de Kythorn de 1455, com Picos de Urlspur já tomado. [CANON] o serviço à moda de Suzail, a cadeira de honra à direita e a truta que ninguém alcança; as três casas na Marcha. [NOVO] o jantar.

> Jantar de gala em Hawkhar, à moda de Suzail, e Harun pede que você marque os lugares. Três querem a direita da Rainha: Sor Orlan Vayle, que trouxe cavalos, Regard Warblade, que trouxe machados, e o Emir Hassan, que conhece os poços.

Se o general é Rashid Braelbane: "Jantar de gala em Hawkhar, à moda de Suzail, e Harun pede que você marque os lugares. Três querem a direita da Rainha: Sor Orlan Vayle, que trouxe cavalos, Regard Warblade, que trouxe machados, e o seu pai, que não pediu nada e olhou para você."

- **Vayle** +200 Ouro, −6 moral · `lugar-vayle` · *volta com a conta*
  Sor Orlan Vayle: "Metade da cavalaria come do meu cocho. Só lembro."
  *Vayle falou dos cavalos e do preço dos cavalos. Regard comeu de pé, e Hassan foi embora antes do doce, com toda a educação.*
- **Regard Warblade** +15 Material, −1 Favor · `lugar-regard` · *volta com a conta*
  Lorde Regard Warblade: "Quatro mil machados, e me dão o canto?"
  *Ele contou a história de um primo e uma mina até tarde. Havia uma truta assada na outra ponta da mesa, e a Rainha nunca soube dela.*
- **O Emir Hassan** −100 Ouro, revela 1 guarnição · `lugar-hassan` · *volta com a conta*
  Sheikh Harun Indesm: "Ele não pediu. É por isso que eu poria."
  *Hassan elogiou o pão e desenhou na toalha onde há água até Black Crater. Harun mandou guardar a toalha.*

**O costume:** À moda de Suzail, todos os pratos vão à mesa de uma vez, e cada um come do que alcança. À direita de quem recebe senta o convidado de honra.
**Onde volta:** lugar2: Vayle não esquece, e a casa escolhida também não.

### 5. A Conta do Jantar (`lugar2`)
**Fita:** Hawkhar, a porta do salão. **Quando:** ato II, 8 meses ou mais depois de "À Direita da Rainha", com `lugar-vayle` ou `lugar-regard` ou `lugar-hassan`. [CANON] o Édito de Ferro e o mérito acima do sangue. [NOVO] Edric Vayle.

> Vayle lembra quem o sentou à direita da Rainha e cobra o favor: quer um sobrinho capitão nesta coluna. O Édito de Ferro proíbe parente no comando, e Vayle sabe. O sobrinho, Edric, está na porta com quatro baús.

Com `lugar-regard`: "Vayle não esqueceu a cadeira. Prendeu a ração dos cavalos e só solta se o sobrinho, Edric, virar capitão. O Édito de Ferro proíbe parente no comando. Regard soube, e trinta anões entraram no pátio carregando feno."

Com `lugar-hassan`: "Vayle não esqueceu a cadeira. Prendeu a ração dos cavalos e só solta se o sobrinho, Edric, virar capitão. O Édito de Ferro proíbe parente no comando. Hassan soube e mandou forragem do deserto, com um bilhete sobre cabras."

Ao abrir: com `lugar-regard`, +20 Material, +4 moral; com `lugar-hassan`, +150 Ouro, +4 moral.

- **Dar o posto ao sobrinho** +300 Ouro, −10 moral · `sobrinho-capitao` · *volta na última página*
  Sor Orlan Vayle: "É um rapaz ótimo. Monta bem e quase não fala."
  *Edric Vayle comandou nove dias. No décimo, pediu ao tio que o tirasse dali e à tropa que o desculpasse.*
- **Recusar e citar o Édito** +3 Favor, −3 Purple Dragons
  Rainha Olivier Phelles: "O Édito é curto. Leiam para ele devagar."
  *Vayle levou de volta três cavaleiros e elogiou a sua leitura. A Rainha pediu para ver o bilhete.*
- **Aceitá-lo como recruta** −80 Ouro, +6 moral · `sobrinho-recruta` · *volta num portão*
  Sargento Garrick: "Me dê o rapaz. Devolvo outro."
  *Edric começou nas latrinas, com um baú só. Meses depois já cavava reto, e Garrick pediu o rapaz para os sapadores.*

**O costume:** Quem cozinha demais dá outro jantar no dia seguinte, com a sobra, para convidado menor. Ser chamado para esse é ofensa que se guarda.
**Onde volta:** Com sobrinho-recruta, Edric é um dos cinco da Barra (CINCO).

### 6. Duzentas Mil Meias (`lavadeiras1`)
**Fita:** Hawkhar, o cais. **Cômica.** **Quando:** ato I, a partir de Kythorn de 1455. [NOVO]

> Cem mil soldados são duzentas mil meias, e as lavadeiras do cais de Hawkhar cruzaram os braços. Nan Tolliver fala por elas: querem soldo de sapador e o nome da rua. Faz três dias que a coluna se cheira de longe.

- **Pagar soldo de sapador** −200 Ouro, +8 moral · `lavadeiras-soldo` · *volta numa madrugada*
  Nan Tolliver, lavadeira: "A gente lava é a febre. A roupa vem junto."
  *A rua ganhou placa, com erro de grafia. Nan mandou refazer e descontou do pintor.*
- **Dar só a placa** +1 Favor, −4 moral · `lavadeiras-placa` · *volta numa madrugada*
  O escrivão: "Placa sai barato, general. Eu mesmo pinto."
  *Penduraram a placa no varal e voltaram ao trabalho sem cantar. As camisas chegam limpas e sem um botão.*
- **Cada um lava a sua** +80 Ouro, −8 moral · `lavadeiras-nao` · *volta numa madrugada*
  Sargento Garrick: "Soldado que mata orc sabe lavar meia."
  *Encolheu tudo. Há um pelotão de Arabel marchando com o umbigo de fora.*

**O costume:** Antes do verão, as vilas lavam e remendam tudo o que têm. Andar remendado não é vergonha nenhuma. Andar sujo é.
**Onde volta:** lavadeiras2: fogo no cais, meses depois.

### 7. Uma Jangada no Cais (`lavadeiras2`)
**Fita:** Hawkhar, de madrugada. **Cômica.** **Quando:** ato I ou II, 6 meses ou mais depois de "Duzentas Mil Meias", com `lavadeiras-soldo` ou `lavadeiras-placa` ou `lavadeiras-nao`. [NOVO]

> De madrugada, uma jangada de goblins encostou no cais de Hawkhar. Quando a guarda chegou, as lavadeiras já tinham acabado. Nan Tolliver torce o avental e diz que estavam em serviço, com soldo de sapador, como está escrito.

Com `lavadeiras-placa`: "De madrugada, uma jangada de goblins encostou no cais e um armazém ardeu. As lavadeiras viram tudo da janela. Nan Tolliver diz que avisar é serviço, e que serviço tem soldo. Ainda dá tempo de combinar."

Com `lavadeiras-nao`: "De madrugada, uma jangada de goblins encostou no cais e dois armazéns arderam. As lavadeiras viram tudo da janela. Nan Tolliver diz que avisar é serviço, e que serviço tem soldo. Ainda dá tempo de combinar."

Ao abrir: com `lavadeiras-placa`, −120 Ouro; com `lavadeiras-nao`, −200 Ouro.

- **Dar-lhes lanças e estandarte** −160 Ouro, −3 moral, **ganha Lavadeiras do Cais** · `lavadeiras-lanca`
  Nan Tolliver, lavadeira: "Lança é cabo de vassoura com opinião. A gente aprende."
  *O estandarte é um lençol, muito bem passado. O Pátio dos Purple Dragons foi treinar com elas e voltou molhado.*
- **Pagar em dobro e deixá-las no cais** −260 Ouro, +12 moral · `lavadeiras-cais`
  Lady Zaynab al-Qadir: "Quem conhece cada barco é que devia vigiar o cais."
  *Dormem em turnos, com um sino na janela. Tocaram duas vezes neste mês, uma por goblin e outra por marido.*
- **Pedir segredo sobre a jangada** +2 Favor, −8 moral
  O escrivão: "No relatório ficaria mais bonito com a guarda."
  *Nan quis a ordem por escrito. Depois pendurou no varal, onde a rua inteira lê.*

**O costume:** Na fronteira se dorme cedo. Quando o sol some, fecha-se o portão, acende-se o fogo e alguém fica acordado pelos outros.
**Onde volta:** Unidade Lavadeiras do Cais; linha no livro; boato do sino.

### 8. O Juramento do Celeiro (`celeiro1`)
**Fita:** Colheita Alta. **Quando:** ato I ou II, em Eleint. [CANON] o Juramento do Celeiro, na Colheita Alta. A cena nasceu no estudo de imersão desta rodada e foi ajustada. [NOVO] o menino.

> Quem comanda sobe num saco de grão e jura. A Rainha jurou ontem. Harun já separou um para você, o mais alto, e três mil pessoas esperam em silêncio. Na frente há um menino das vilas, contando os sacos.

- **Jurar por todos, soldados e vilas** −150 Ouro, +12 moral · `juramento` · *volta em Nightal*
  Sheikh Harun Indesm: "Jure alto. Quem está no fundo também come."
  *Você jurou até o fundo do pátio. O menino perguntou quando podia vir conferir, e Harun respondeu: em Nightal.*
- **Jurar só pela coluna** −60 Ouro, +5 moral
  Sargento Garrick: "Promessa curta a gente cumpre."
  *Bateram palma os da coluna. Os outros foram para casa contar os próprios sacos.*
- **Descer do saco sem jurar** +1 Favor, −8 moral
  Cabo Wenna Holt: "Honesto. Vou anotar que foi honesto."
  *Você desceu. O saco ficou lá, e ninguém quis sentar nele o dia inteiro.*

**O costume:** Na Colheita Alta, quem manda jura em público que ninguém passa fome no inverno. Chamam de Juramento do Celeiro. Quebrar é pior que perder batalha.
**Onde volta:** celeiro2, em Nightal.

### 9. O Menino Veio Conferir (`celeiro2`)
**Fita:** Hawkhar, o celeiro. **Quando:** ato I ou II ou III, 3 meses ou mais depois de "O Juramento do Celeiro", com `juramento`. [NOVO]

> O menino das vilas veio conferir o seu juramento. Harun abriu o celeiro: há pão para a coluna até a primavera, ou para a coluna e as vilas, se alguém comprar a diferença. O menino olha o fundo e espera.

- **Comprar a diferença** −200 Ouro, +1 Favor, +8 moral
  Sheikh Harun Indesm: "Pão emprestado volta. O outro também."
  *O pão deu até o último dia. O menino pediu para ver o fundo do celeiro outra vez, em Ches, e estava limpo.*
- **Meia ração para todos** +3 Favor, −4 moral
  Lady Zaynab al-Qadir: "Metade do prato sustenta. A outra metade ensina."
  *Comeu-se pouco, e igual. A Rainha mandou devolver o segundo prato que lhe serviram.*
- **Pedir um prazo** −12 moral
  O intendente: "Prazo é o que se dá a quem deve, general."
  *Ele não disse nada, e foi pior. Contou na vila, e a vila contou o resto.*

**O costume:** Quem jurou na Colheita Alta mostra o celeiro a quem pedir, no inverno, sem perguntar por quê.
**Onde volta:** Fecha a história do juramento.

### 10. Quem Fez a Sopa (`sopa`)
**Fita:** A tenda da cozinha. **Cômica.** **Quando:** ato I, com Picos de Urlspur já tomado. [NOVO]

> Faz uma dezena que a sopa está boa, e o cozinheiro jura que não é dele. A cabo Holt ficou acordada para ver. Antes do sol, um ogro entra na tenda, amarra o avental, prova, faz careta e põe mais alho.

- **Contratá-lo** −120 Ouro, −1 Favor, **ganha Mestre Colher**
  O ogro da cozinha: "Faltava sal. Faltava tudo. Desculpa."
  *O cozinheiro pediu demissão, jantou e retirou o pedido. O ogro atende por Colher e cobra em nabo.*
- **Fingir que ninguém viu** −60 Ouro, +8 moral
  Cabo Wenna Holt: "Eu não vi nada. E quero repetir."
  *Some um saco de cebola por noite e aparece uma panela cheia. A cabo Holt anotou como milagre, categoria pequena.*
- **Mandá-lo embora** +2 Favor, −8 moral · `sopa-ruim` · *volta toda noite, no prato*
  Lorde Regard Warblade: "É um ogro, general! Na cozinha! Com uma faca!"
  *Ele dobrou o avental antes de ir. A sopa voltou ao que era, e quem deu a ordem janta em outra fila.*

**O costume:** Nas pedras se cozinha com o que há: cordeiro, cominho, alho e pão na laje. Quem chega à panela prova antes de pedir.
**Onde volta:** Unidade Mestre Colher; a receita na parede de Hawkhar; boato da sopa ruim.

### 11. Assunto de Honra (`duelo`)
**Fita:** Hawkhar, atrás dos Banhos. **Cômica.** **Quando:** ato I ou II, a partir de Flamerule de 1455. [CANON] o costume do duelo: só espada, segundos, primeiro sangue, oficial precisa de licença; as duas casas. [NOVO] os alferes.

> Dois alferes, Cael Thundersword e Jory Dauntinghorn, marcaram duelo no cais de Hawkhar por causa da vez no banho quente. A lei proíbe, o costume finge que não vê, e os dois vieram pedir que você seja o segundo.

- **Primeiro sangue, e acabou** −2 Favor, +8 moral · `duelo-sangue` · *volta na última página*
  Sheikh Harun Indesm: "Deixe riscarem a pele. A outra briga é mais longa."
  *Cortaram a mesma orelha um do outro, com muita elegância. Zaynab costurou os dois e deu a vez do banho a um carroceiro.*
- **Proibir e rebaixar os dois** +3 Favor, −6 moral
  Rainha Olivier Phelles: "Oficial meu pede licença. Estes dois não pediram."
  *As duas casas escreveram à Rainha para reclamar. Foi a primeira carta que assinaram juntas em trinta anos.*
- **Amarrá-los um ao outro por uma dezena** −100 Ouro, +3 moral · `duelo-corda` · *volta num portão*
  Sargento Garrick: "Uma corda, dez dias. Já fiz com mula."
  *Comeram, marcharam e cavaram de pulso amarrado. No décimo dia cortaram a corda e seguiram andando juntos, brigando.*

**O costume:** Em Cormyr só se duela com espada. O desafiado escolhe o lugar, os segundos tentam fazer as pazes, e morte vira crime.
**Onde volta:** Com duelo-corda, os dois estão entre os cinco da Barra (CINCO).

### 12. Uma Árvore na Estrada (`carvalho`)
**Fita:** Estrada dos Picos. **Quando:** ato I, com Picos de Urlspur já tomado. [CANON] a região já foi parte das matas de Cormanthyr. [NOVO] o carvalho.

> Há um carvalho no meio da estrada. Ontem não havia. Ele fala devagar e quer saber para onde foi a floresta, que deixou aqui antes de dormir. Garrick olha o tronco e faz a conta das vigas que faltam para a ponte.

- **Contar a verdade** −3 moral, 1 mês parado, **ganha O Último Carvalho**
  O carvalho: "Fechei os olhos só um pouco. Onde foram todos?"
  *Ficou um mês parado, sem mexer uma folha. Depois perguntou quem mora aqui agora e veio andando atrás da coluna.*
- **Apontar para o sul** +3 Favor, −6 moral · `carvalho-sul`
  Sheikh Harun Indesm: "Há verdades que esperam o hóspede jantar."
  *Há mesmo uma floresta ao sul, e não é a dele. Agradeceu três vezes e foi, a uma légua por dia.*
- **Dar o machado a Garrick** +40 Material, −8 moral · `lenhador` · *volta na primavera*
  Sargento Garrick: "São dezesseis vigas, general. Eu não gosto, mas são."
  *Deu dezesseis vigas, as melhores da ponte. Garrick cortou sozinho e não quis ajuda para carregar.*

**O costume:** Na Colheita Alta, devoto de Silvanus enterra uma coisa de madeira, para devolver à mata um pouco do que tirou.
**Onde volta:** Unidade O Último Carvalho; na primavera seguinte, com lenhador, duas vigas da ponte dão folha (boato).

### 13. Sete Letras (`golem`)
**Fita:** Estrada de Tilverton. **Quando:** ato I ou II, com Black Crater já tomado. [NOVO] Parte do exemplo do dono: ajudar um alquimista e ganhar UM golem de ferro. O caso, os nomes, a causa (dívida, não acidente) e o desfecho (a palavra escolhida) são nossos.

> Um alquimista de Tilverton fugiu dos credores com um golem de ferro numa carroça de feno. A palavra na testa gastou até quase sumir, e o golem parou no meio da estrada. Edvin Sallow pede um buril emprestado. Na testa cabem sete letras.

- **Gravar DEFENDE** −200 Ouro, −10 Material, **ganha Golem de Ferro**
  Edvin Sallow, alquimista: "Escreva com calma. Ele leva tudo ao pé da letra."
  *Ele não deixou ninguém chegar perto das carroças, nem o cozinheiro, até Sallow apontar um por um quem era nosso.*
- **Gravar CARREGA** −100 Ouro, +15 Material, próxima obra pela metade · `golem-sentado` · *volta no cais*
  O intendente: "Um braço desses vale quarenta. E não janta."
  *Levou a carroça, a mula e o carroceiro. Em Hawkhar largou tudo no lugar da obra, sentou no cais e não se levantou mais.*
- **Gravar REPOUSA** +30 Material, −5 moral · `golem-repousa` · *volta na última página*
  Lady Zaynab al-Qadir: "Ele parou sozinho. Talvez estivesse cansado."
  *Os olhos dele se apagaram devagar. Do ferro saíram duzentas ferraduras, e Sallow guardou a mão esquerda.*

**O costume:** No sete de Eleint se festeja a riqueza que a magia traz. Alquimista costuma passar o dia trancado, por causa dos credores.
**Onde volta:** Unidade Golem de Ferro; com CARREGA, ele fica sentado no cais (vida em Hawkhar).

### 14. Quem Dá Mais (`condessa`)
**Fita:** Hawkhar, leilão no cais. **Cômica.** **Quando:** ato I ou II, com Black Crater já tomado, antes de tomar Covil de Ghondalaath, depois de "Vidro na Estrada". [NOVO] Continua a carta Vidro na Estrada.

> Das nove carroças que o dragão queimou, saiu andando uma mula. Levou dois raios e perdeu só a franja. O carroceiro vai leiloá-la no cais. Os magos querem estudá-la, o açougueiro quer outra coisa, e ela já mordeu os dois.

- **Cobrir todos os lances** −260 Ouro, **ganha Condessa, a Mula**
  Cabo Wenna Holt: "Entraram nove carroças na conta. Saiu ela."
  *No recibo consta o nome dela, Condessa, e uma linha dizendo que o comprador foi avisado.*
- **Deixar para os Magos de Guerra** +3 Favor, −4 moral
  Um Mago de Guerra: "É um caso raríssimo, general. Ela me mordeu com método."
  *Estudaram a mula um mês. Concluíram que ela não gosta de raio, e dois assistentes ficaram com o braço na tala.*
- **Soltá-la no pasto da cozinha** −60 Ouro, +7 moral · `mula-pasto` · *volta a cada leva*
  Um soldado: "Passei a mão nela, senhor. Estou vivo até agora."
  *Recruta novo passa a mão nela antes da primeira batalha, do lado que não morde.*

**O costume:** Leilão de cais se fecha com a mão no lombo do bicho. Quem levar coice pode retirar o lance.
**Onde volta:** Unidade Condessa; no covil, protege do sopro quem estiver ao lado; boato da mula.

### 15. Cartas de Perrin Vale (`perrin1`)
**Fita:** A tenda da cabo Holt. **Quando:** ato I ou II, com Picos de Urlspur já tomado, se já houve mortos. [NOVO]

> Perrin Vale, tanoeiro, morreu nos Picos. A mãe dele escreve de Arabel todo mês, e todo mês chega resposta. A cabo Holt começou para dar a notícia aos poucos. A coragem foi acabando, e as cartas não.

- **Mandar contar a verdade** +2 Favor, −6 moral · `perrin-verdade` · *volta no ano que vem*
  Sargento Garrick: "Mãe aguenta. O que ela não aguenta é descobrir."
  *Holt levou quatro dias para escrever meia página. Depois lavou a pena e guardou.*
- **Deixar que continue** +4 moral · `perrin-cartas` · *volta no ano que vem*
  Cabo Wenna Holt: "Só mais uma, general. Ela perguntou do casaco."
  *Perrin foi promovido em Kythorn, pegou um resfriado em Eleint e manda dizer que o casaco serviu.*
- **Escrever você mesmo** −120 Ouro, +1 Favor · `perrin-general` · *volta no ano que vem*
  Rainha Olivier Phelles: "Carta às famílias é de quem comanda."
  *Você assinou com o posto inteiro e mandou a pensão. A resposta veio curta: obrigada, general, e a cabo escreve melhor.*

**O costume:** Muita vila tem uma pessoa só que sabe ler. A carta chega, junta gente em volta, e quem lê escolhe o tom.
**Onde volta:** perrin2, um ano ou mais depois, já com a cabo Holt presa.

### 16. A Mãe de Perrin (`perrin2`)
**Fita:** O portão do quartel. **Quando:** ato III, 12 meses ou mais depois de "Cartas de Perrin Vale", com `perrin-verdade` ou `perrin-cartas` ou `perrin-general`. [NOVO]

> Agna Vale veio a pé de Arabel com um maço de cartas e um casaco de lã. Sabia desde a primeira, porque Perrin nunca aprendeu a escrever. Quer conhecer quem respondia. A cabo Holt está presa em Neidlig.

Com `perrin-verdade`: "Agna Vale veio a pé de Arabel com um maço de cartas e um casaco de lã. Já sabia antes da última, porque Perrin nunca aprendeu a escrever. Quer agradecer a quem escreveu todas. A cabo Holt está presa em Neidlig."

- **Mandar o casaco a Neidlig** −2 Favor, +9 moral · `casaco` · *volta em Neidlig*
  Agna Vale, mãe de Perrin: "É grande para ela, eu sei. Fiz para ele."
  *Foi com bandeira branca. Srubaash devolveu recibo: um casaco, de lã, entregue à cabo, que mandou dizer que serviu.*
- **Dar a Agna a mesa da cabo Holt** −120 Ouro, +1 Favor, +6 moral · `agna` · *volta na torre, à noite*
  Rainha Olivier Phelles: "A mesa está vazia. Dê-lhe a cadeira."
  *Agora é ela quem responde às mães. Em cada carta vão o nome, o dia e uma coisa boa que alguém lembra dele.*
- **Pagar a viagem de volta** +1 moral
  O escrivão: "Consta passagem para uma pessoa, só de volta."
  *Ela agradeceu e foi a pé do mesmo jeito. Deixou o casaco com a sentinela que tinha a manga mais curta.*

**O costume:** Mãe que bate à porta do quartel é recebida de pé, seja o oficial quem for.
**Onde volta:** ECOS.escada: com casaco, a cabo Holt é achada de casaco de lã; linha no livro.

## Ato II: gente que fica

### 17. Quem Herda a Dívida (`credores`)
**Fita:** Halfhap, diante do portão. **Cômica.** **Quando:** ato II, com Halfhap já tomado. [NOVO] Continua o contrato de Kront.

> Doze hobgoblins estão em formação diante de Halfhap desde o fim do cerco. A capitã Drusk traz a folha de soldo assinada por Idrel Kront, que fugiu. Para ela, quem toma o forte toma a dívida. A Rainha leu e achou bem escrito.

- **Pagar o atrasado e renovar** −350 Ouro, −5 moral, **ganha Os Credores de Drusk**
  Capitã Drusk: "Não é raiva, general. É a terceira coluna, linha nove."
  *Contaram as moedas duas vezes, assinaram o recibo e mudaram de lado sem sair da formação.*
- **Pagar só o atrasado** −150 Ouro, +2 Favor, revela 1 guarnição
  Lady Margareth Rowanmantle: "Pague o que é justo e deixe que contem por aí."
  *Foram embora no passo certo. A notícia chegou antes deles, e a rede negra passou a ter de pagar adiantado.*
- **Dizer que cobrem de Kront** +5 moral, Cidadela de Neidlig ganha 12 Hobgoblins · `credores-rei` · *volta em Neidlig*
  Lorde Regard Warblade: "Cobrem de quem assinou! Eu assino o quê? Nada!"
  *Drusk dobrou a folha, anotou os juros e o seu nome, e levou a companhia para o norte.*

**O costume:** Na Colheita Alta vencem impostos, dízimos e contratos. Quem deve costuma viajar na véspera.
**Onde volta:** Unidade Os Credores; ou os mesmos doze esperando você em Neidlig (ECOS.neidlig).

### 18. O Réu Come Muito (`reu`)
**Fita:** Darkenshield, o banco do juiz. **Quando:** ato II, com Darkenshield já tomado, 2 meses ou mais depois de "Vinte Famílias". [CANON] Darkenshield, as Starburst Swords e os trolls de 1352. [NOVO] o réu e o número 83.

> Um troll se entregou em Darkenshield e pede julgamento. A acusação diz que em 1352 ele comeu um regimento nosso. A defesa lembra que era o regimento que passou ao largo e deixou a vila queimar. A Rainha entregou o banco a você.

- **Fogueira** −2 Favor, +8 moral
  Sargento Garrick: "Eram dos nossos. Fossem o que fossem."
  *Ele perguntou se podia ficar de frente para a vila. Durou a tarde inteira, e no dia seguinte ninguém tocou no assunto.*
- **Oitenta e três anos de serviço** +1 Favor, −9 moral, **ganha Tum, o Condenado**
  O réu: "Eram ruins, senhor juiz. Tinham gosto de quem fugiu."
  *Um ano por soldado comido. Ele conferiu nos dedos, chegou à mesma conta e disse que era justo.*
- **Absolver** +3 Favor, −6 moral · `tum-livre` · *volta numa noite de neblina*
  Lady Margareth Rowanmantle: "A vila não teve juiz em 1352. Ele teve hoje."
  *Saiu, voltou e deixou na mesa um saco com oitenta e três insígnias de estrela. Fazia tempo que queria devolver.*

**O costume:** Lorde de Cormyr ouve queixa de qualquer um no dia de portas abertas. A lei nunca disse o que é qualquer um.
**Onde volta:** Unidade Tum; as insígnias reaparecem em espada2 (marca tum-livre).

### 19. Perdeu-se um Cachorro (`cachorro`)
**Fita:** Darkenshield, o portão. **Quando:** ato II, com Darkenshield já tomado, 3 meses ou mais depois de "Vinte Famílias", com `lavoura` ou `sozinhas`. [NOVO]

> Papel pregado no portão de Darkenshield, em letra de criança: perdeu-se um cachorro, grande, cinza, atende por Cachorro. Esta noite a ronda achou um worg do tamanho de um potro, com uma fita azul no pescoço.

- **Devolvê-lo ao menino** −90 Ouro, +2 Favor · `cachorro-casa`
  O menino de Darkenshield: "Ele não morde. Só segura."
  *O menino abraçou o bicho pelo focinho. A Coroa pagou três ovelhas, e os outros worgs não chegam mais perto da vila.*
- **Pedir o cachorro emprestado** −6 moral, **ganha Cachorro**
  Sargento Garrick: "Peça ao dono, general. É assim que se faz."
  *O menino pensou um dia inteiro e mandou uma lista: não gosta de tambor, dorme do lado esquerdo, vem se chamar baixo.*
- **Matar o worg** +60 Ouro, −2 Favor, +4 moral · `cachorro-morto` · *volta no papel do portão*
  Um capitão: "Pode chamar do que quiser. Aquilo é um worg."
  *Dissemos ao menino que não tínhamos achado. Ele deixou o papel no portão, e a chuva levou as letras aos poucos.*

**O costume:** Casa de fronteira tem cão, e o cão dorme do lado de dentro. Quem vende cachorro é malvisto.
**Onde volta:** Unidade Cachorro, que não gosta dos tambores de Srubaash; o papel no portão volta num boato.

### 20. Devolva em um Ano (`espada1`)
**Fita:** Darkenshield, altar de Tyr. **Quando:** ato II, com Darkenshield já tomado. [CANON] o santuário de Tyr e as Starburst Swords. [NOVO] a espada.

> No altar caído de Tyr, em Darkenshield, há uma espada sem ferrugem, com a estrela do regimento que passou ao largo em 1352. Embaixo dela, um papel dobrado: pode usar, devolva em um ano.

- **Levar a espada** −3 moral, +1 de Ataque por 12 meses · `espada-levou` · *volta daqui a um ano*
  Cabo Wenna Holt: "Um ano é bastante tempo. Muita gente não chega lá."
  *Corta bem e não esquenta na mão. Você marcou a data no calendário, e alguém marcou embaixo com outra letra.*
- **Deixá-la e acender uma vela** −30 Ouro, +5 moral · `espada-vela` · *volta daqui a um ano*
  Lady Zaynab al-Qadir: "O dono pode estar com frio. Deixe uma luz."
  *Vela de sebo dura duas noites. A sua durou nove.*
- **Mandá-la para a Rainha** +2 Favor · `espada-coroa` · *volta daqui a um ano*
  O escrivão: "Objeto sem dono é da Coroa. Preencho o papel."
  *Foi embrulhada, com lacre e escolta. Em Hawkhar abriram o pacote e dentro havia só o papel.*

**O costume:** Espada deixada em altar não se toma, se pede emprestada. O costume é devolver limpa.
**Onde volta:** espada2, um ano depois, com o dono.

### 21. O Fim da Coluna (`espada2`)
**Fita:** Estrada de Darkenshield. **Quando:** ato II ou III, 12 meses ou mais depois de "Devolva em um Ano", com `espada-levou` ou `espada-vela` ou `espada-coroa`. [CANON] os espíritos de Darkenshield descansaram em 1369; soldados ainda ouvem passos na neblina; a vigília dos Downshield na torre. [CONCILIAÇÃO] Penn era o último da fila e chegou tarde ao descanso.

> Neblina, passos de ferro na estrada. Um sargento das Starburst Swords, pálido demais, para diante de você. Os companheiros tiveram descanso em 1369. Ele vinha no fim da coluna e chegou agora. Pergunta se é aqui que se para.

Uma linha a mais, a primeira que servir:
- `tum-livre`: *Conta as insígnias que o troll devolveu. São oitenta e três, e ele era o oitenta e quatro.*
- `espada-levou`: *Olha para a sua cintura e espera.*
- `espada-vela`: *Traz na mão um toco de vela de sebo.*
- `espada-coroa`: *Já está com a espada. Ninguém perguntou como.*

- **“É aqui. Entre em forma.”** −6 moral, **ganha Sargento Penn**
  Sargento Aldric Penn: "Mandaram seguir em frente, e eu segui. Queria ficar."
  *Ele entrou na fila e respondeu presente. Ninguém tinha feito a chamada, e o cão do cozinheiro mudou de lado.*
- **“Acabou, sargento. Descanse.”** +1 Favor, +9 moral
  Lady Zaynab al-Qadir: "Ele não quer ordem. Quer que alguém diga chega."
  *Sentou no degrau do templo e tirou o elmo. Quando clareou, havia só o degrau, gasto no meio.*
- **Perguntar o que viu na estrada** −5 moral, revela 3 guarnições
  Emir Hassan Braelbane: "Quem andou tanto sabe onde a areia cede."
  *Andou cem anos por estas pedras e sabe onde cada um dorme. Contou tudo de pé e seguiu em frente, como lhe mandaram.*

**O costume:** Na Festa da Lua se diz que os mortos não vêm assombrar, vêm olhar. Por isso todos se comportam.
**Onde volta:** Unidade Sargento Penn; a noite dos senhores de Darkenshield na torre velha.

### 22. O Gambito da Rainha (`tabuleiro1`)
**Fita:** O Gambito da Rainha. **Quando:** ato II, em Tarsakh, com Halfhap já tomado. [CANON] o Gambito da Rainha, em 1 de Tarsakh, com torneios de lanceboard; Srubaash em Neidlig. [NOVO] a partida.

> Primeiro de Tarsakh, dia de descanso e de lanceboard. Um corvo trouxe de Neidlig um tabuleiro com a primeira jogada feita. Srubaash joga com as pretas, abriu assim mesmo e deseja boa festa. A Rainha pergunta o que você jogaria.

- **Avançar os peões** −4 moral, +1 de Defesa por 8 meses · `jogo` · *volta no lance dele*
  Cabo Wenna Holt: "Peão eu conheço, general. A gente anda junto."
  *Ele respondeu em nove dias. “Gente pequena na frente. Eu também começo assim.”*
- **Sair com o cavalo** +1 de Ataque por 8 meses, próxima incursão +20% · `jogo` · *volta no lance dele*
  Sor Orlan Vayle: "O cavalo salta. Ele não vai esperar isso."
  *Ele respondeu em nove dias, com um elogio ao cavalo e mais goblins na estrada.*
- **Devolver sem jogar** +2 Favor, −2 moral · `jogo-nao`
  Sargento Garrick: "Não jogo com quem segura o outro lado da corda."
  *Voltou com um bilhete: o tabuleiro era presente, e a cortesia também.*

**O costume:** No Gambito da Rainha, o clero da Cavaleira Vermelha descansa e joga lanceboard o dia inteiro. Quem ganha às vezes sai promovido.
**Onde volta:** tabuleiro2, tabuleiro3 e a mesa do rei em Neidlig (ECOS.neidlig).

### 23. O Peão na Caixa (`tabuleiro2`)
**Fita:** A tenda da Rainha. **Quando:** ato II ou III, 9 meses ou mais depois de "O Gambito da Rainha", com `jogo`. [NOVO]

> O rei tomou um peão nosso e mandou a peça de volta numa caixa, com recibo. Foi o jovem Korlys quem pôs o tabuleiro em cima do mapa: a casa do peão é o nosso depósito do rio, que pegou fogo ontem. A vez é nossa.

- **Oferecer o bispo** −6 Lanceiros, emboscada na próxima batalha · *volta no lance dele*
  Sargento Garrick: "Lona, corda e seis lanceiros calados. Está feito."
  *O bispo era um comboio vazio, com lanceiros debaixo da lona. Ele escreveu dando os parabéns.*
- **Fechar a defesa em volta do rei** −180 Ouro, +1 de Defesa por 8 meses · *volta no lance dele*
  Sheikh Harun Indesm: "Tranque a porta e deixe luz na janela."
  *Dobramos a guarda dos depósitos. Ele escreveu que esperava mais ousadia e agradeceu os meses tranquilos.*
- **Virar o tabuleiro** +10 moral, próxima incursão +25% · *volta no lance dele*
  Lorde Regard Warblade: "Vira a mesa, general! Sempre funcionou lá em casa!"
  *A tropa adorou. O rei mandou outro, com a partida montada de memória, e cobrou o primeiro.*

**O costume:** Jogo por carta pede dois tabuleiros. Mexer na peça do outro é a única falta sem perdão.
**Onde volta:** tabuleiro3.

### 24. A Dama (`tabuleiro3`)
**Fita:** A tenda da Rainha. **Quando:** ato III, com Wyvernwatch já tomado, depois de "O Peão na Caixa", 8 meses ou mais depois de "O Peão na Caixa", com `jogo`. [NOVO]

> Srubaash propõe empate, por escrito, e observa que os dois reis continuam de pé. A Rainha tem uma linha que ganha em quatro lances e perde a dama no segundo. Ela já sabe o que faria. Quer ouvir você primeiro.

- **Entregar a dama e ganhar** −8 moral, +2 de Ataque por 5 meses · `jogo-ganho` · *volta em Neidlig*
  Rainha Olivier Phelles: "É só uma peça. Diga em voz alta e veja como soa."
  *Ele tomou a dama, agradeceu e não escreveu mais. A Rainha guardou o rei preto e deixou a dama em cima da mesa.*
- **Aceitar o empate** +250 Ouro, −6 moral · `jogo-empate` · *volta em Neidlig*
  Lady Margareth Rowanmantle: "Empate também se assina. Eu vivo disso."
  *Veio metade da aposta, contada, e um bilhete: são raros os que sabem parar.*
- **Deixar sem resposta** +2 Favor, +3 moral · `jogo-aberto` · *volta em Neidlig*
  Korlys Sorndrake: "Se ninguém mexer, ninguém perdeu ainda."
  *O tabuleiro ficou montado na tenda dela. Ninguém tira o pó, e todos sabem de quem é a vez.*

**O costume:** Em Midwinter os nobres trocam presentes, e cada presente é um recado. Quem não entende agradece duas vezes.
**Onde volta:** ECOS.neidlig: a partida na mesa do rei.

### 25. Martelos e Pregos (`martelos`)
**Fita:** Noite de Martelos e Pregos. **Cômica.** **Quando:** ato II ou III, em Uktar, com Halfhap já tomado. [CANON] a Noite de Martelos e Pregos, em 10 de Uktar. [NOVO] o concurso.

> Dez de Uktar, Noite de Martelos e Pregos, festa de quem inventa sem magia. Garrick é o juiz. Restaram três: um guindaste, uma bota que não molha e uma catapulta de gnoma, de nome Opinião. A Coroa só paga uma.

- **O guindaste** +10 Material, −6 moral, próxima obra pela metade
  O intendente: "Pedra que sobe sozinha não cai em ninguém."
  *Levanta num dia o que dez homens levantavam numa dezena. Os dez vieram ver, de braços cruzados.*
- **A bota que não molha** −200 Ouro, +14 moral · `bota-seca` · *volta num par furtado*
  Um soldado: "Quem escolheu catapulta nunca marchou molhado."
  *Para cem mil não dava. Fizeram quatrocentos pares, e quem tem um dorme calçado.*
- **A catapulta** −300 Ouro, **ganha Opinião**
  Wilda Tackspring, gnoma: "Ela sempre acerta alguém. Quem, a gente vê depois."
  *Wilda agradeceu e deu um tiro de demonstração. A Coroa pagou também o telhado do juiz.*

**O costume:** Na Noite de Martelos e Pregos se brinda a quem inventou o balde, a dobradiça e o botão. Mago pode ir, sem cajado.
**Onde volta:** Unidade Opinião; boato das botas.

### 26. Catorze Pares (`casamentos`)
**Fita:** Midsummer, a Noite Longa. **Quando:** ato II ou III, em Flamerule, com Darkenshield já tomado. [CANON] Midsummer é a noite dos noivados. [NOVO] os pares.

> Midsummer. Catorze pares da coluna querem casar, e o clérigo de Helm só tem uma hora. Há uma anã de Goldblade com um carroceiro, e dois lanceiros que dividem a mesma tenda desde os Picos. Todos perguntam se depois tem terra.

- **Casar todos e dar terra** +3 Favor, +6 moral, −14 Milicianos · `catorze` · *volta nas luzes da estrada*
  Sheikh Harun Indesm: "Uma casa com fogo aceso vale dez sentinelas."
  *Catorze fogos novos na estrada de Darkenshield. Quem passa de noite conta as luzes.*
- **Casar todos e marchar de manhã** −150 Ouro, +10 moral · `casados` · *volta na estrada*
  Lorde Regard Warblade: "Casem hoje! Marchem amanhã! Bebam no meio!"
  *Marcharam com sono e dividiram o cantil. Dois pares pediram ao capitão para não lutar na mesma fila.*
- **Deixar para o fim da guerra** −8 moral, +1 de Ataque por 7 meses · `noivos` · *volta na lista*
  Emir Hassan Braelbane: "Quem tem para quem voltar luta melhor. Ou corre."
  *Ninguém reclamou. Passaram a assinar a lista com o sobrenome um do outro.*

**O costume:** Na Noite Longa as oficinas fecham ao meio-dia, os templos ficam abertos, e promessa feita antes da manhã costuma virar noivado.
**Onde volta:** Boatos um ano depois, um para cada escolha; linha no livro.

### 27. Jantar às Seis (`armaduras`)
**Fita:** Uma estalagem na trilha. **Quando:** ato II ou III, com Darkenshield já tomado. [CANON] o ataque de 1430. [NOVO] Ottilie Marsh e a companhia.

> Ottilie Marsh, maga de guerra aposentada, tem uma estalagem vazia na trilha. Seis armaduras sem ninguém dentro servem a mesa. São da companhia dela, morta em 1430. Ela oferece as seis à Marcha, se voltarem para o jantar.

- **Aceitar as seis** −200 Ouro, −1 Favor, **ganha A Companhia Vazia**
  Ottilie Marsh, maga de guerra: "Não aprendi a pôr mesa para uma, general."
  *Marcham no passo e não fazem conversa. À noite sentam em volta do fogo, e a tropa deixa seis canecas.*
- **Levar a maga para Hawkhar** −3 Favor, +5 de Vigor máximo · `ottilie` · *volta na torre*
  Um Mago de Guerra: "Li os livros dela. Ela riscou os meus."
  *Veio com um baú, um gato e seis cabides altos. Ensina os magos e corrige a pronúncia deles.*
- **Pedir que ela os dispense** +12 moral, 1 mês parado
  Lady Zaynab al-Qadir: "Já serviram bastante, senhora. Mande-os dormir."
  *Ela leu os seis nomes da porta, em voz alta. A cada nome, uma armadura caiu. Ficamos para o jantar.*

**O costume:** Até uns anos atrás não se punha copo na mesa: pedia-se a um criado, e ele trazia. Estalagem antiga ainda faz assim.
**Onde volta:** Unidade A Companhia Vazia; a estalagem em 1522.

### 28. O Dragão Não Leu o Plano (`atraso`)
**Fita:** O acampamento, meio-dia. **Quando:** ato II, a partir de Tarsakh de 1458, com Darkenshield já tomado, antes de tomar Covil de Ghondalaath. [NOVO]

> Chegou a conta de Suzail: a esta altura o dragão já devia estar morto. Ele passou por cima do acampamento enquanto liam a carta. A Rainha dobrou o papel, guardou e perguntou à coluna do que ela precisa.

- **De caçadores da Shieldmark** −100 Ouro, +14 Arqueiros
  Korlys Sorndrake: "Meu pai conhece todos. Atiram para cima sem piscar."
  *Vieram catorze, com corda, óleo e trinta anos de histórias. As histórias também ajudaram.*
- **De um mês de cama e sopa** +15 moral, 1 mês parado
  Lady Zaynab al-Qadir: "Ninguém mata dragão com sono, general."
  *Durante trinta dias ninguém disse a palavra dragão. No seguinte, foram eles que pediram para ir.*
- **De mais anões** −2 Favor, +9 Anões de Goldblade
  Lorde Regard Warblade: "Nove primos, general! Já estão aí na porta!"
  *Nove primos de Regard Warblade. Trouxeram o próprio barril e perguntaram de que lado desce o bicho.*

**O costume:** Conselho de guerra em Cormyr começa por quem carrega menos. O general fala no fim.
**Onde volta:** Ajuda para quem chega a Tarsakh de 1458 com o covil de pé. A partida do dono chegou a 1460 assim.

## Ato III: do covil a Neidlig

### 29. O Fragmento (`fragmento1`)
**Fita:** O fundo do covil. **Quando:** ato III, com Covil de Ghondalaath já tomado. [CANON] castelos do tempo de Netheril caíram do céu e deram nome às Stonelands; as ruínas e os portais netherinos. [NOVO] a pedra. É a carta O Fragmento do primeiro jogo, agora uma pedra de verdade.

> No fundo do covil há uma pedra presa por corrente. É negra, do tamanho de um barril, com letra de Netheril em volta, e flutua a um palmo do chão, puxando para cima. O dragão dormia em cima dela. Quando troveja, ela responde.

- **Levá-la na carroça, com corrente e tudo** +25 Material, −6 moral · `pedra-carroca` · *volta antes de Neidlig*
  Korlys Sorndrake: "Se puxa para cima, a carroça pesa menos. Eu testei."
  *A carroça ficou tão leve que uma mula dá conta. O carroceiro amarrou também o chapéu e dorme do outro lado do fogo.*
- **Entregá-la a Lady Margareth** −80 Ouro, +4 Favor · `pedra-tilver` · *volta antes de Neidlig*
  Lady Margareth Rowanmantle: "Mandem para mim. Tenho uma caixa e pouca curiosidade."
  *Veio buscá-la um sacerdote, um mago e uma caixa de chumbo. No recibo, Lady Margareth escreveu: por enquanto.*
- **Cortar a corrente** +7 moral · `pedra-solta` · *volta antes de Neidlig*
  Lorde Regard Warblade: "Pedra que não quer ficar no chão não é pedra honesta!"
  *Subiu sem pressa até virar um ponto. Um mago chorou, um goblin preso bateu palmas, e jantamos cedo.*

**O costume:** Dizem aqui que as pedras tortas caíram do céu, com castelo e tudo. Por isso ninguém ergue pedra grande sem olhar para cima.
**Onde volta:** fragmento2, meses depois, e o monte de pedras de Startop Peak em 1522.

### 30. A Pedra Quer Subir (`fragmento2`)
**Fita:** O céu do acampamento. **Quando:** ato III, com Startop Peak já tomado, 4 meses ou mais depois de "O Fragmento", com `pedra-carroca` ou `pedra-tilver` ou `pedra-solta`. [NOVO] O monte de pedras de Startop Peak já está no roteiro aprovado (EPILOGOS.lugares[12]); esta carta diz por que começou.

> Nesta noite a corrente cedeu. A pedra subiu com a carroça, dois barris e um ganso, e parou em cima do acampamento, na altura de uma torre. Korlys acha que ainda dá para puxá-la com corda, uma vez, para onde a gente quiser.

Com `pedra-tilver`: "Margareth escreve que a caixa de chumbo amanheceu no teto da capela de Tilverton, com o sacerdote pendurado nela. Manda a pedra de volta, presa a duas âncoras de barco, e pede que agora decidam direito."

Com `pedra-solta`: "A pedra que soltamos voltou. Desceu de madrugada e parou em cima do acampamento, na altura de uma torre, com a corrente pendurada. Trouxe outra atrás de si, do tamanho de uma casa. Korlys pede corda, muita corda."

- **Largá-la sobre Neidlig** −3 Favor, −4 moral, Cidadela de Neidlig perde 10% da guarnição · `pedra-caiu` · *volta em Neidlig*
  Korlys Sorndrake: "Só cai uma vez. Posso dizer onde. Não queria dizer."
  *Caiu sem barulho, e o barulho veio depois. Onde era a torre sul há um buraco redondo, e ninguém dos nossos deu viva.*
- **Cobri-la de pedras, em Startop Peak** −20 Material, +8 moral · `pedra-monte` · *volta em Startop Peak*
  Sargento Garrick: "Peso por cima e gente em volta. Conheço o serviço."
  *Cada soldado pôs uma pedra em cima, até ela sossegar. Quem passa por lá foi pegando o costume.*
- **Levá-la ao Arco Netherese** +4 Favor, 1 mês parado · `pedra-arco` · *volta no Arco*
  Emir Hassan Braelbane: "Devolvam a pedra à casa dela. O deserto não pede juros."
  *Ao pé do arco ela desceu até o chão, pela primeira vez, e ficou. Os magos apagaram as lanternas e foram embora de costas.*

**O costume:** Lei de sapador: corda se confere duas vezes, nó se confere três, e ninguém fica embaixo.
**Onde volta:** ECOS.livro: em 1522 o monte de Startop Peak ainda cresce, ou o buraco redondo de Neidling virou cisterna.

### 31. O Tio de Yurislav (`oleg`)
**Fita:** O campo de tiro. **Cômica.** **Quando:** ato III, depois de "A Queda de Braço", 3 meses ou mais depois de "A Queda de Braço". [CANON] os rashemitas na Marcha em 1458; kaeth é bebida de Cormyr. [NOVO] o tio.

> Os rashemitas chamam o urso manso de tio, e a gente achava que era carinho. Hoje, depois de três noites sem lua, um homem enorme acordou nu no campo de tiro e pediu kaeth e calças. Os capitães já querem apostar quem o derruba.

- **Oferecer soldo ao tio** −280 Ouro, **ganha Tio Oleg**
  Yurislav, de Rashemen: "Eu disse tio no primeiro dia. Vocês é que riram."
  *Recebe como homem e come como urso. O intendente pergunta qual dos dois assina o recibo.*
- **Apostar no tio** +320 Ouro, −7 moral
  Sargento Garrick: "Dez cobres no pelado."
  *Derrubou onze capitães e um anão. Você ficou com o soldo deles, e eles ficaram sabendo.*
- **Dar-lhe calças e não contar a ninguém** −1 Favor, +5 moral
  Lady Zaynab al-Qadir: "Primeiro as calças. Depois as perguntas."
  *Foi preciso costurar duas. No dia seguinte havia um urso dormindo no campo de tiro, com as calças dobradas ao lado.*

**O costume:** Kaeth vem de longe e custa caro. Em Cormyr, quem oferece uma xícara está para pedir alguma coisa.
**Onde volta:** Unidade Tio Oleg; as calças na estalagem de Griffon Hill.

### 32. Sor Ninguém (`ninguem`)
**Fita:** Dia das Lâminas Brilhantes. **Cômica.** **Quando:** ato II ou III, em Eleint, com Teerac-on-Water já tomado. [CANON] as Lâminas Brilhantes, em 28 de Eleint, e a figura do cavaleiro misterioso. [NOVO] os irmãos Fiz e Zut.

> Vinte e oito de Eleint, dia das Lâminas Brilhantes. Um cavaleiro sem brasão derrubou onze dos nossos e se inscreveu como Sor Ninguém. Na hora de ajoelhar para o prêmio, o elmo espirrou, e o peitoral respondeu saúde.

- **Entregar o prêmio e o posto** −200 Ouro, −1 Favor, **ganha Sor Ninguém**
  Sor Ninguém: "Venho de longe. Nós dois. Eu e o cavalo, digo."
  *São dois irmãos goblins de Teerac, um nos ombros do outro. O acampamento inteiro sabe, e ninguém contou ao escrivão.*
- **Levantar o elmo na frente de todos** +4 moral
  Um capitão: "Perdi para aquilo. Quero ver a cara. As caras."
  *Riram até doer. Os dois saíram a pé, cada um com metade da armadura, e o cavalo foi atrás.*
- **Pagar em prata e mostrar a estrada** −120 Ouro, +1 Favor, revela 2 guarnições
  Lady Margareth Rowanmantle: "Agradeça, pague e não veja nada. Funciona sempre."
  *Agradeceram com as duas vozes. No lugar da lança, deixaram um desenho dos túneis do norte.*

**O costume:** Nas Lâminas Brilhantes os regimentos desfilam, os cavaleiros disputam e os oficiais anotam nomes. Quem esconde o brasão tem direito ao segredo.
**Onde volta:** Unidade Sor Ninguém; no fim, a Rainha arma os dois cavaleiros.

### 33. Dez Passos por Dia (`lampiao1`)
**Fita:** A estrada do Arco. **Quando:** ato III, com Arco Netherese já tomado. [NOVO] Continua a nota das Gárgulas do Arco.

> Desde o Arco, uma gárgula nos segue. De dia é estátua, e a cada manhã está dez passos mais perto. Traz no pescoço o lampião que alguém da coluna pendurou nela por graça. O azeite acabou faz uma dezena.

- **Quebrá-la enquanto é estátua** +12 Material, −2 moral
  Lorde Regard Warblade: "De dia é pedra! Pedra eu resolvo!"
  *Virou cascalho antes do meio-dia. O lampião ficou inteiro, e ninguém o quis na tenda.*
- **Mandar encher o lampião** −60 Ouro, −5 moral · `lampiao-aceso` · *volta mais perto*
  Um soldado: "Fui eu que pendurei, senhor. Posso encher, se for o caso."
  *O recruta foi, encheu, acendeu e voltou andando. Contou depois que quis correr o caminho todo.*
- **Tirar o lampião dela** +1 Favor, −3 moral
  Um Mago de Guerra: "É da luz que ela gosta. Tirem a luz."
  *Na manhã seguinte ela estava de costas. Andou vinte passos naquele dia, para o outro lado.*

**O costume:** Na fronteira, quem anda de noite leva luz, para o guarda saber que é gente.
**Onde volta:** lampiao2.

### 34. Dentro do Acampamento (`lampiao2`)
**Fita:** A tenda dos feridos. **Quando:** ato III, 2 meses ou mais depois de "Dez Passos por Dia", com `lampiao-aceso`. [NOVO]

> Hoje ela amanheceu dentro do acampamento, sentada diante da tenda dos feridos, com o lampião aceso. Três sentinelas juram que não dormiram. Dois feridos contam que, pela primeira vez em meses, dormiram.

- **Deixá-la com os feridos** −60 Ouro, +11 moral · `lampiao-feridos` · *volta no telhado dos Banhos*
  Lady Zaynab al-Qadir: "Ela não dorme e não fala. É a melhor que já tive."
  *Lady Zaynab pede azeite para ela na mesma lista das ataduras.*
- **Levá-la para a frente** −120 Ouro, −6 moral, **ganha A Gárgula do Lampião**
  Um soldado: "Se ela for na frente, eu vou atrás com o azeite."
  *De noite ela voa com o lampião aceso. Do chão parece uma estrela com pressa.*
- **Mandá-la de volta ao Arco** +3 Favor, −3 moral
  Um Mago de Guerra: "No Arco ela era só um número. Que volte a ser."
  *Voltou, a dez passos por dia. Os Magos de Guerra calculam sete anos de viagem e já escalaram alguém para esperar.*

**O costume:** Em Hawkhar, a água quente é primeiro dos feridos. Depois vem lorde, se sobrar.
**Onde volta:** Unidade A Gárgula do Lampião; o telhado dos Banhos em 1522.

---

# 2. Unidades únicas

Só existem por evento, uma vez por campanha. O valor é o de ameaça, não preço. Os números são sugestão.

| Unidade | Chega | Papel | Atq | Def | Dano | PV | Vel | Inic | Valor | Traços |
|---|---|---|---|---|---|---|---|---|---|---|
| **Mestre Colher** | 1 | Ogro cozinheiro | 11 | 9 | 20 a 27 | 190 | 4 | 5 | 230 | Sopa Quente |
| **Lavadeiras do Cais** | 12 | Companhia de doze | 9 | 9 | 5 a 8 | 28 | 4 | 9 | 384 | Sabão no Chão |
| **O Último Carvalho** | 1 | Muralha viva | 12 | 13 | 28 a 38 | 320 | 2 | 1 | 380 | Pés de Pedra, Raiz Funda |
| **Golem de Ferro** | 1 | Portão que anda | 14 | 18 | 32 a 42 | 360 | 3 | 2 | 560 | Pés de Pedra, Corpo de Ferro |
| **Condessa, a Mula** | 1 | Veterana da estrada | 11 | 14 | 18 a 25 | 240 | 5 | 6 | 330 | Pés de Pedra, Já Levou Dois |
| **Bilhete** | 1 | Correio de Halfhap | 13 | 11 | 28 a 36 | 210 | 9 | 13 | 430 | Voo, Volta Sozinho |
| **Os Credores de Drusk** | 12 | Companhia de doze | 11 | 12 | 7 a 10 | 36 | 4 | 6 | 696 | Vontade Firme, Passo Certo |
| **Tum, o Condenado** | 1 | Troll em pena | 14 | 11 | 26 a 35 | 260 | 4 | 4 | 480 | Cumprindo Pena |
| **Cachorro** | 1 | Worg de estimação | 13 | 9 | 24 a 32 | 170 | 8 | 13 | 340 | Bote do Worg, Faro |
| **A Companhia Vazia** | 6 | Companhia de seis | 13 | 15 | 11 a 15 | 60 | 4 | 6 | 630 | Ninguém Dentro |
| **Sargento Penn** | 1 | O fim da coluna | 14 | 15 | 28 a 37 | 230 | 4 | 8 | 440 | Vontade Firme, Desta Vez, Fica |
| **Opinião** | 1 | Catapulta de gnoma | 14 | 6 | 44 a 62 | 120 | 2 | 2 | 460 | Tiro, Todo Mundo Leva |
| **Sor Ninguém** | 1 | Cavaleiro sem brasão | 14 | 13 | 30 a 40 | 230 | 7 | 10 | 520 | Investida, Dois em Um |
| **Tio Oleg** | 1 | Urso de Rashemen | 15 | 11 | 40 a 54 | 320 | 5 | 7 | 620 | Acorda de Mau Humor |
| **A Gárgula do Lampião** | 1 | Estátua com luz | 14 | 16 | 30 a 39 | 260 | 7 | 10 | 540 | Voo, Lampião Aceso |

**Como foram conferidos.** Duelo automático com o motor atual, quinze sorteios por medida, sem o traço próprio, contra Saqueadores Orcs, Hobgoblins e Gigantes. Contra orcs e hobgoblins, cada única empata com um grupo que vale de 60% a 125% do valor dela. No mesmo teste, 3 Companheiras de Ferro e 7 Purple Dragons ficam entre 80% e 110%. Contra Gigantes, quase todas rendem menos: um gigante, ou dois. Falta medir com os traços e com a regra nova em que só alguns revidam: das únicas, revidam Golem, Carvalho e Condessa.

### Mestre Colher (`colher`)
*Recolhia aluguel para os gigantes e queria saber o que havia para o jantar. Briga com uma concha de ferro e não deixa ninguém mexer na panela.*

- **Vem de:** "Quem Fez a Sopa".
- **Sopa Quente.** O exército em que ele está começa cada batalha com +1 de moral de combate.
- **Se cair:** Naquela noite ninguém quis fazer a sopa. O cozinheiro velho pendurou a concha de ferro acima do fogo e tempera tudo como ele ensinou, com alho demais.
- **No livro, se viveu:** A receita está na parede da cozinha de Hawkhar, em letra de ogro. Manda provar, fazer careta e pôr mais alho.
- **No livro, se morreu:** A concha do ogro continua pendurada na cozinha de Hawkhar. Quem entra bate nela com a colher, uma vez.
- **Arte:** hoje, `colher` e `u-ogro`. Retrato próprio, com avental e concha, está sendo refeito (u-colher).

### Lavadeiras do Cais (`lavadeiras`)
*Têm braço de quem torce lona molhada desde menina. O soldo é de sapador, e o recibo também.*

- **Vem de:** "Uma Jangada no Cais".
- **Sabão no Chão.** Na 1ª rodada, os inimigos que andam pelo chão se movem metade.
- **Se cair:** Voltou o estandarte, dobrado. Por uma dezena ninguém estendeu roupa na Rua das Lavadeiras, e Hawkhar inteira andou de camisa suja.
- **No livro, se viveu:** A rua ainda se chama Rua das Lavadeiras. No dez de Uktar elas desfilam na frente dos Purple Dragons, de pá no ombro.
- **No livro, se morreu:** Na Rua das Lavadeiras há um varal que ninguém usa. O estandarte passa o verão nele.
- **Arte:** hoje, `lavadeiras`. Retrato em refação (u-lavadeiras): doze mulheres. Até lá, a figura ampliada.

### O Último Carvalho (`carvalho`)
*Dormiu antes de Netheril cair e acordou sem vizinhos. Os arqueiros pedem licença antes de encostar nele.*

- **Vem de:** "Uma Árvore na Estrada".
- **Raiz Funda.** Se não andou desde a última vez, recupera 50 PV no começo da vez dele.
- **Se cair:** Queimou até a manhã seguinte, e ninguém quis se aquecer naquele fogo. Um lanceiro achou nove bolotas na cinza e escreveu para casa perguntando como se planta.
- **No livro, se viveu:** Atrás de Darkenshield há o único bosque destas pedras: quarenta e um carvalhos novos e um velho. Quando venta, ele conta para os outros como era.
- **No livro, se morreu:** Nove bolotas, plantadas por um lanceiro que nunca tinha plantado nada. Pegaram sete, e a gente senta embaixo.
- **Arte:** hoje, `ente` e `u-carvalho`. Pronta.

### Golem de Ferro (`golem`)
*Obedece à palavra que tem na testa. Quando chove, alguém sobe num banco e passa sebo nas letras.*

- **Vem de:** "Sete Letras".
- **Corpo de Ferro.** Sofre metade do dano de tiros. O Sopro de Raio não o fere, mas o faz perder a vez.
- **Se cair:** A palavra DEFENDE se partiu ao meio, e na testa do golem sobrou só a primeira metade. Ele parou de pé, com o braço erguido. Edvin Sallow desceu da carroça, fechou-lhe os olhos, que eram dois rebites, e pediu uma pá.
- **No livro, se viveu:** O golem ficou na cabeceira da ponte de Hawkhar. A chuva apagou a palavra há trinta anos, e ele continua. Ninguém teve coragem de avisar.
- **No livro, se morreu:** Na ponte de Hawkhar há um rebite que não segura nada. Sallow pregou ali um olho do golem, virado para o norte.
- **Arte:** hoje, `golem-ferro` e `u-golem-ferro`. Pronta. A palavra DEFENDE está na testa do retrato.

### Condessa, a Mula (`condessa`)
*Comandou sozinha a retirada de nove carroças. Escoiceia para a frente e para trás com a mesma boa vontade.*

- **Vem de:** "Quem Dá Mais".
- **Já Levou Dois.** O Sopro de Raio não fere a mula nem os aliados encostados nela.
- **Se cair:** Os carroceiros pararam os comboios um dia inteiro, sem pedir licença a ninguém. Nenhuma outra mula quis passar pelo lugar, e a estrada hoje faz uma curva ali.
- **No livro, se viveu:** Morreu de velha em 1474, mordendo. Há em Hawkhar um bebedouro com o nome dela, e cavalo de lorde espera a vez.
- **No livro, se morreu:** A estrada do norte faz uma curva sem motivo. Perguntei a um carroceiro, e ele tirou o chapéu.
- **Arte:** hoje, `condessa`. Retrato em refação (u-condessa). Até lá, a figura ampliada.

### Bilhete (`bilhete`)
*Trouxe o papel que pôs cem mil soldados na estrada. Voa com um padeiro em cima e cheira a pão.*

- **Vem de:** "Quem Ele Escolheu".
- **Volta Sozinho.** A primeira vez que cair, foge e aparece em Hawkhar 2 meses depois. Na segunda, não volta.
- **Se cair:** Desta vez a sela não voltou. Achamos os dois juntos. O padeiro tinha cortado as rédeas, para o hipogrifo seguir sem ele, e o hipogrifo não quis ir.
- **No livro, se viveu:** Em Everflow, todo hipogrifo do correio se chama Bilhete. O primeiro viveu trinta anos e só aceitava pão de um homem.
- **No livro, se morreu:** Há duas pedras de frente para Halfhap, uma ao lado da outra. Na segunda alguém deixa pão, e os pássaros não mexem.
- **Arte:** hoje, `bilhete` e `u-bilhete`. Pronta.

### Os Credores de Drusk (`credores`)
*Lutam enquanto o soldo está em dia. Nenhuma companhia da Marcha confere o soldo com tanto cuidado.*

- **Vem de:** "Quem Herda a Dívida".
- **Passo Certo.** Aliados encostados na companhia ganham +2 de Defesa.
- **Se cair:** Caíram em formação, com a capitã na ponta. No colete dela estava a folha de soldo, com todas as dívidas riscadas. A última era a nossa, e estava paga.
- **No livro, se viveu:** Drusk abriu uma escola de ordem unida em Halfhap. Três gerações de Purple Dragons marcham como hobgoblins e não gostam que se comente.
- **No livro, se morreu:** A folha de soldo da capitã Drusk está emoldurada em Halfhap. É o único livro de contas da guerra que fechou certo.
- **Arte:** hoje, `credores` e `u-orc-veterano`. Serve o retrato do hobgoblin do jogo.

### Tum, o Condenado (`tum`)
*Cumpre oitenta e três anos, um por soldado que comeu em 1352. Risca os dias na parede e não pula nenhum.*

- **Vem de:** "O Réu Come Muito".
- **Cumprindo Pena.** Recupera um quarto da vida no começo de cada rodada, menos se levou tiro de mago na anterior. Se cair e a batalha for vencida, levanta depois dela.
- **Se cair:** Do outro lado sabiam de trolls e tinham óleo. Quando recuperamos o campo, só restava o saco de insígnias. Faltava quase toda a pena, e a Rainha a deu por cumprida.
- **No livro, se viveu:** Tum continua no portão norte de Darkenshield, e a pena acaba daqui a uns vinte anos. Perguntei o que ele faz depois. Quis saber se podia pedir outra.
- **No livro, se morreu:** Na lista dos mortos da Marcha há um troll. O escrivão perguntou o regimento, e Amaury Downshield respondeu: o meu.
- **Arte:** hoje, `tum` e `u-tum`. Pronta.

### Cachorro (`cachorro`)
*É um worg. O menino jura que é cachorro, e ninguém da coluna quis ter essa conversa com ele.*

- **Vem de:** "Perdeu-se um Cachorro".
- **Faro.** Age antes de todos na 1ª rodada. Não gosta de tambor: com os tambores de Hlundadim tocando, causa o dobro de dano.
- **Se cair:** Levamos a fita azul de volta a Darkenshield. O menino leu a lista outra vez, em voz alta, e perguntou se a gente tinha chamado baixo.
- **No livro, se viveu:** No fim da Marcha voltou para o menino, com um dente a menos. Os netos dele guardam metade dos portões da fronteira, e nenhum livro de raça os aceita.
- **No livro, se morreu:** Em Darkenshield há um menino de setenta anos que cria cães. Nenhum deles se chama Cachorro.
- **Arte:** hoje, `cachorro`. Retrato em refação (u-cachorro): o mesmo lobo, sem o laço colado. Até lá, a figura ampliada.

### A Companhia Vazia (`armaduras`)
*Morreram em 1430 e continuam de serviço. Batem continência para Ottilie Marsh e para mais ninguém.*

- **Vem de:** "Jantar às Seis".
- **Ninguém Dentro.** Não sente medo nem ânimo: a moral de combate dela é sempre 0. Entre uma batalha e outra, Ottilie remonta uma armadura por mês.
- **Se cair:** Havia seis elmos no campo e nada para enterrar. Levamos à estalagem. Às seis em ponto, Ottilie Marsh pôs a mesa para uma pessoa.
- **No livro, se viveu:** A estalagem de Ottilie Marsh ainda abre na trilha. Ela morreu em 1471, e as seis continuam servindo. O jantar é às seis, e convém não atrasar.
- **No livro, se morreu:** Os seis elmos estão na parede da estalagem, cada um acima da sua cadeira. Eu jantei lá. A comida é boa e ninguém levanta a voz.
- **Arte:** hoje, `armadura-animada`. Retrato em refação (u-armaduras). Até lá, a figura ampliada.

### Sargento Penn (`penn`)
*Marchou cento e poucos anos porque ninguém mandou parar. Responde presente antes de o nome dele ser chamado.*

- **Vem de:** "O Fim da Coluna".
- **Desta Vez, Fica.** Se você recuar com ele de pé, os caídos são recolhidos como numa vitória e a moral não cai. Ele fica, e não volta.
- **Se cair:** No lugar dele ficaram um elmo antigo, uma espada limpa e a marca de dois pés que não deram um passo para trás. Pusemos o nome na lista, com a data de 1352.
- **No livro, se viveu:** Todo senhor de Darkenshield passa uma noite sozinho na torre velha. De manhã contam que alguém fez a ronda por eles e parou um pouco diante da porta.
- **No livro, se morreu:** Na estalagem de Darkenshield estão os nomes dos que caíram pela vila. O último é de um soldado que chegou cento e tantos anos atrasado.
- **Arte:** hoje, `penn` e `u-penn`. Pronta.

### Opinião (`opiniao`)
*Wilda Tackspring carrega, mira e pede desculpas, nessa ordem. Todo mundo no acampamento já foi atingido uma vez.*

- **Vem de:** "Martelos e Pregos".
- **Todo Mundo Leva.** O tiro atinge também as oito casas em volta do alvo, com metade do dano, amigo ou inimigo. Depois de atirar, passa a vez seguinte carregando.
- **Se cair:** Quebraram o braço da máquina. Wilda Tackspring recolheu os pregos num saco de pano, um por um. Disse que a próxima vai se chamar Silêncio.
- **No livro, se viveu:** Opinião está no pátio de Black Crater, enferrujada. Disparou pela última vez em 1483, no meio de um casamento, sem ninguém por perto.
- **No livro, se morreu:** Wilda Tackspring fez Silêncio dois anos depois. Funcionou tão bem que ninguém reparou, e ela voltou para casa ofendida.
- **Arte:** hoje, `opiniao`. Retrato em refação (u-opiniao). Até lá, a figura ampliada.

### Sor Ninguém (`ninguem`)
*Monta bem, cumprimenta todo mundo e discute consigo mesmo dentro da armadura.*

- **Vem de:** "Sor Ninguém".
- **Dois em Um.** Na primeira vez que cair em cada batalha, o irmão de baixo levanta sozinho, a pé, com metade da vida.
- **Se cair:** Abrimos a armadura para enterrar o cavaleiro e achamos os dois, Fiz e Zut, de mãos dadas na altura do cinto. A Rainha leu Sor antes de cada nome.
- **No livro, se viveu:** No fim da Marcha a Rainha os armou cavaleiros de verdade, um de cada vez, em cima de um banquinho. Os netos guardam o elmo e brigam por quem fica por cima.
- **No livro, se morreu:** Na lista da Marcha há dois cavaleiros enterrados na mesma armadura. A Coroa pagou duas pedras, e os goblins de Teerac pediram uma só.
- **Arte:** hoje, `ninguem` e `u-ninguem`. Pronta.

### Tio Oleg (`oleg`)
*Manso, até alguém o acordar. Os rashemitas deixam sempre um pote de mel do lado de quem fica com o primeiro turno.*

- **Vem de:** "O Tio de Yurislav".
- **Acorda de Mau Humor.** Dorme até alguém o ferir ou até a 3ª rodada. Acordado, causa +30% de dano até o fim da batalha.
- **Se cair:** Os rashemitas o enterraram como homem, de calças novas, com um pote de mel. Yurislav pediu que ninguém tocasse corneta. O tio detestava acordar com barulho.
- **No livro, se viveu:** Tio Oleg voltou para casa no fim da Marcha e esqueceu as calças. Estão penduradas na estalagem de Griffon Hill, e cabem dois homens e um banco nelas.
- **No livro, se morreu:** Em Griffon Hill, no dia mais frio do ano, os netos dos rashemitas deixam um pote de mel na neve. Na manhã seguinte está vazio.
- **Arte:** hoje, `urso` e `u-oleg`. Pronta.

### A Gárgula do Lampião (`lampiao`)
*Seguiu a coluna desde o Arco por causa de um lampião. Aceita azeite, não aceita elogio.*

- **Vem de:** "Dentro do Acampamento".
- **Lampião Aceso.** Tiros dos aliados contra inimigos encostados nela causam +25% de dano, a qualquer distância.
- **Se cair:** Caiu em pedra, como tinha vivido. Juntamos os cacos numa carroça sem saber para quê. O lampião ficou aceso mais três noites, sem azeite.
- **No livro, se viveu:** Está no telhado dos Banhos de Hawkhar, sentada, de frente para o rio. Toda tarde alguém sobe com azeite, e nunca se perguntou de quem é a vez.
- **No livro, se morreu:** Os cacos dela estão no jardim dos Banhos de Hawkhar, arrumados por alguém com paciência. O lampião fica aceso no meio.
- **Arte:** hoje, `lampiao`. Retrato em refação (u-lampiao). Até lá, a figura ampliada.

---

# 3. Festivais e dias menores

### Ano Novo, a primeira caneca
Saída de Nightal. +1 moral. [CANON] a festa da virada. [NOVO] as cenas; duas vêm do estudo de imersão.

- *outros anos:* Cada um ergueu a caneca e disse um nome. Faltou cerveja antes de faltar nome.
- *outros anos:* Prometeram largar os dados e apostaram quanto ia durar.
- *outros anos:* O escrivão pôs o ano novo na capa do livro e deixou bastante espaço embaixo.
- *outros anos:* Meia-noite, sino, abraço. Um lanceiro abraçou a sentinela errada e ganhou um cobertor.

### Midwinter, o Dia do Inverno Morto
Saída de Hammer. +1 moral. [CANON] portas marcadas com carvão, carne e vinho quente, dança de capa com a mão na espada, presentes com recado. [NOVO] as cenas.

- **1456:** Em casa marcam a porta com carvão, contra o resto do inverno. Aqui marcamos a aba das tendas, e a da Rainha amanheceu com mais de cem riscos.
- **1457:** Havia um javali só. O intendente dividiu em partes tão iguais que ninguém teve do que reclamar, e reclamaram disso.
- **1458:** A dança de Midwinter é de capa, com a mão na espada. Feita dentro de uma tenda de nove, deu em três capas rasgadas e um noivado.
- **1460 (ato III):** Último inverno, dizem, como disseram dos outros. Alguém deixou carvão aceso diante da tenda da cabo Holt, que continua vazia.
- *outros anos:* Torta de carneiro e vinho quente com mel. Marcaram as tendas com carvão, e marcaram também a mula.
- *outros anos:* Roda de canto até tarde. A música da Marcha já tem quarenta e uma estrofes, e as que falam de oficiais esperam os oficiais saírem.
- *outros anos:* Os lordes trocaram presentes. Um deu uma lâmina, e o outro entendeu o recado.

### Greengrass, a Folhagem
Saída de Tarsakh. +2 moral. [CANON] flores na armadura, escudos enfeitados, pétalas vendidas por crianças, flores queimadas à noite. [NOVO] as cenas.

- **1455:** Dia de pôr flor na armadura. Nestas pedras só havia cardo, e a coluna inteira marchou espetada e contente.
- **1456 (com Picos de Urlspur já tomado):** Veio de Arabel uma carroça só de flores, meio murchas. Regard Warblade pôs uma na barba e passou o dia encarando quem olhasse.
- **1457:** Pintaram os escudos de verde, com tinta de lona. O inimigo achou que era regimento novo e recuou uma légua.
- **1458:** Um lanceiro plantou um pessegueiro no lugar onde tinha perdido um dedo. Queria um motivo melhor para voltar ali.
- **1459 (com Darkenshield já tomado):** As crianças das vilas novas vendiam pétala a um cobre. Compramos todas. À tarde elas voltaram com capim, pelo mesmo preço.
- **1460 (com o cerco começado):** Nasceu uma flor no cascalho da primeira vala. O turno da manhã passou por ela um a um, levantando o pé.
- *outros anos:* Quem achou flor pôs na armadura. Quem não achou pôs capim, e ninguém fez distinção.
- *outros anos:* Queimaram as flores à noite, para entregar a estação. Ficou cheiro bom até na latrina.

### Midsummer, a Noite Longa
Saída de Flamerule. +2 moral. [CANON] a noite dos noivados; lanternas; tempo ruim é mau sinal. [NOVO] as cenas.

- **1455:** Ninguém trouxe músico. Dançou-se de bota, com um miliciano batendo colher em panela. A panela não serviu mais para sopa.
- **1457 (antes de tomar Covil de Ghondalaath):** Céu limpo na Noite Longa, sinal de ano bom. Metade da tropa dançou. A outra metade ficou olhando para cima.
- **1458 (depois de "A Queda de Braço"):** Os rashemitas ensinaram uma dança em que se agacha e chuta. Zaynab separou doze camas antes de a música começar.
- **1459:** Nasceram três crianças na coluna este ano. Na fogueira passaram de colo em colo, e só uma voltou com o gorro certo.
- *outros anos:* Penduraram lanterna em tudo que parava quieto. O inimigo contou o dobro de nós.
- *outros anos:* Ninguém dormiu, ninguém marchou, e três noivados foram desmentidos no desjejum.
- *outros anos:* Dançou-se até o cozinheiro pedir a panela de volta.

### Shieldmeet, o Encontro dos Escudos
Saída de Flamerule, nos anos múltiplos de quatro. +2 Favor. [CANON] de quatro em quatro anos; dia de petições e juramentos; torneio em Silverymoon em 1456 e em Baldur's Gate em 1460. [NOVO] as cenas.

- **1456:** O dia que só existe de quatro em quatro anos. O torneio é em Silverymoon, e mandamos desculpas e um arqueiro. Aqui a Rainha julgou quarenta e duas petições, e a primeira era sobre uma galinha.
- **1460:** O convite do torneio veio de Baldur's Gate. A Rainha leu em voz alta, com a bota na lama, e voltou às petições. Quase todas pediam terra.
- *outros anos:* A Rainha abriu a tenda, e quem tinha queixa fez fila. A fila dava a volta no pátio.

### Highharvestide, a Colheita Alta
Saída de Eleint. +1 moral. [CANON] anão só bebe água e elfo só orvalho neste dia, costume já raro; o Juramento do Celeiro. [NOVO] as cenas.

- **1455 (com Picos de Urlspur já tomado):** Pelo costume antigo, na Colheita Alta anão só bebe água. Quatro mil anões cumpriram, e foi a noite mais silenciosa do ano.
- **1457:** Pelo costume antigo, elfo só bebe orvalho neste dia. A Rainha recusou o vinho, e alguém deixou um copo do lado de fora da tenda, para a noite encher.
- **1458:** Corrida de sacos no pátio de Hawkhar. Ganhou uma lavadeira do cais, e os Purple Dragons pediram para pesar o saco.
- **1459 (com Darkenshield já tomado):** Chegou a Hawkhar o primeiro pão de cevada das Stonelands. É escuro, duro e veio com uma pedra dentro. Comemos tudo, e alguém guardou a pedra.
- *outros anos:* Harun trouxe de novo o saco de grão do juramento. Está mais alto.
- *outros anos:* Todo mundo comeu. Quem não gosta de nabo aprendeu.
- *outros anos:* A Rainha jurou pão para cem mil e foi contar os sacos com o intendente. Contou duas vezes.

### Feast of the Moon, a Festa da Lua
Saída de Uktar. +1 Favor. [CANON] uma vela por morto, o prato preferido deles, o Silêncio da Meia-Noite, os mortos que vêm olhar. [NOVO] as cenas.

- **1455:** Uma vela por nome. A cabo Holt acendeu todas com a mesma mecha e ficou até a última apagar, para conferir.
- **1456:** Faz-se o prato preferido dos mortos. Por causa de um carpinteiro de Arabel, a nona companhia jantou mingau com pimenta.
- **1457:** À meia-noite o acampamento se calou, como se faz em Suzail. Ouviu-se o rio, um cavalo e, muito longe, um tambor, que também parou.
- **1459:** Pusemos uma vela a cada dez passos da estrada. Do lado de lá, no escuro, alguém acendeu outras tantas.
- *outros anos:* Dizem que nesta noite os mortos vêm olhar. A tropa engraxou as botas.
- *outros anos:* Contaram a história dos que caíram. Ninguém corrigiu os exageros.
- *outros anos:* Puseram as velas em cima da muralha. Do vale, Hawkhar parecia uma cidade grande.

### Dias menores

- **Grand Revel** (14 de Alturiak). Dia de doce e de bilhete. O correio trouxe duzentos para a coluna, e Garrick recebeu três sem assinatura. Perguntou se era denúncia. [CANON] a festa de 14 de Alturiak.
- **Festival das Cores** (21 de Mirtul, com Black Crater já tomado, antes de tomar Covil de Ghondalaath). Jogam-se pós de cinco cores, contra os cinco dragões. Um capitão ficou verde, branco, preto e vermelho. Azul, ninguém quis jogar. [CANON] a festa de 21 de Mirtul, em memória dos dragões cromáticos.
- **Festival das Cores** (21 de Mirtul, com Covil de Ghondalaath já tomado). Pintaram um dragão azul na carroça do pão, e a tropa fez fila para chutar. O padeiro cobrou uma casca por pontapé. [CANON] a festa.
- **Dia do Cavaleiro** (12 de Kythorn). Espadas fincadas no chão, sete juramentos e um joelho que não quis dobrar. O dono do joelho tem sessenta anos. Esperaram por ele. [CANON] a festa de 12 de Kythorn e o juramento em sete nomes.
- **Marthoon** (1 de Marpenoth). Dia em que mercador agradece a soldado. Veio de Arabel uma carroça de maçãs, com a conta colada embaixo, já paga. [CANON] a homenagem a soldados e guardas em 1 de Marpenoth.
- **Noite dos Mentirosos** (30 de Marpenoth). Costume que um mercador trouxe de fora: enquanto a vela dura, mentira não conta. Um recruta disse à Rainha que não tinha medo. Ela respondeu que também não. [CANON] a festa de 30 de Marpenoth. Em Cormyr ela só pega no fim do século; por isso aqui vem de fora.
- **Orbar** (25 de Nightal). Dia contra a ganância. O intendente perdoou as dívidas de menos de um cobre. Era uma só, e era dele. [CANON] a festa de Waukeen em 25 de Nightal.

---

# 4. Boatos, vozes e canção

## 63 boatos, preços e cartas

1. *Preço.* A cevada rendeu em Arabel. O pão da Marcha voltou ao tamanho antigo, e o padeiro pôs uma placa para ninguém deixar de reparar. (outono)
2. *Preço.* Cobertor está a quatro pratas no cais de Hawkhar. Quem tem dois ficou com muitos amigos. (inverno)
3. Dizem que o rei goblin também manda apagar as luzes mais cedo. O óleo está caro para todo mundo. (inverno)
4. Choveu nas pedras uma noite inteira. Um lanceiro de Marsember, que reclamava de chuva em casa, dormiu do lado de fora. (primavera)
5. *Preço.* Um barril de água custa hoje o mesmo que um de cerveja. Os anões acham justo e continuam na cerveja. (verão)
6. *Preço.* O ferro baixou em Arabel e a farinha subiu. O intendente brincou que era melhor marchar com menos espada. A Rainha quis saber quantas a menos.
7. *Preço.* Sembia anda comprando trigo caro. Os anões dizem que é só para nos ver comprar mais caro ainda. (de 1456 em diante)
8. Proskur é Cormyr desde 1405, e ainda enfeita as carroças para contar isso. Chegaram trinta a Hawkhar, de fita, com farinha de verdade embaixo. (em Tarsakh ou Mirtul)
9. Um mercador de Proskur se ofendeu quando o chamaram de estrangeiro. Mostrou o papel de 1405, que anda com ele, dobrado, dentro da bota.
10. Uma cadela teve sete filhotes dentro do elmo do capitão da terceira. Ele vai lutar de gorro até desmamarem.
11. A música nova tem quatro versos sobre a Rainha e vinte sobre o cozinheiro. A Rainha pediu para ouvir os vinte.
12. Morreu em Arabel a velha Hobb, que benzia as botas de cada leva. Os recrutas que passaram por ela mandaram um cadarço cada um.
13. Em Arabel, uma padeira põe de castigo quem fala mal da Marcha. O castigo é o pão de ontem.
14. Uma velha de Arabel tricota para o exército inteiro. Já fez onze meias, todas do mesmo pé.
15. Dizem que a Rainha não dorme. Dizem também que ronca. As duas versões vêm da mesma sentinela.
16. Dizem que as pedras da planície andam de noite. Mandaram um cabo medir, e o cabo voltou querendo falar de outra coisa.
17. Um menino de Hawkhar vende pedras das Stonelands para os recrutas. Eles compram.
18. Um mercador jurou que viu Neidlig por dentro. Pelo que contou, viu uma estalagem.
19. Em Suzail já há uma peça sobre a Marcha. O ator que faz você é mais alto. (de 1456 em diante)
20. As crianças do cais brincam de Marcha. Uma faz a Rainha, as outras morrem, e depois trocam. (de 1457 em diante)
21. Desde que levaram a cabo Holt, ninguém conta a coluna em voz alta. Cada um conta baixo, e os números não batem. (ato III)
22. Em Hawkhar já se marca encontro pelo dragão: depois que ele passar. Ele passa todo dia à mesma hora. (ato II, de 1458 em diante)
23. *Carta.* De um recruta para a mãe: estou na retaguarda, não há perigo nenhum. A mãe veio conferir.
24. *Carta.* De uma mãe de Marsember para o filho: mandei meias, queijo e seu irmão. O irmão chegou, de meias.
25. *Carta.* De um lanceiro para casa: aqui é seco, come-se pouco e conheci um lorde. Não se preocupem com o lorde.
26. *Carta.* De um alfaiate de Suzail: o casaco da sua volta está pronto desde 1455. Pergunto, com respeito, pela barriga. (de 1457 em diante)
27. Sor Orlan Vayle perdeu nos dados o cavalo, a sela e a história de como tinha ganhado o cavalo. (ato I ou II)
28. O Sheikh Harun pôs mais dez cadeiras na mesa grande. Perguntaram para quem eram. Ele ainda não sabia.
29. Olvir Helstallion encomendou uma luva de três dedos. A luveira de Arabel mandou três pares, por precaução. (de 1456 em diante)
30. Vieram cobrar dos Indesm o aluguel de um campo onde ninguém pisa há cem anos. Agora se pisa, disseram.
31. Lady Margareth Rowanmantle recusou um pedido de casamento em Tilverton. O rapaz saiu de lá agradecendo. (com Tilverton já tomado)
32. Os Huntingdown emprestaram vinte cães à coluna, com a lista dos nomes e das manias. É mais completa que a dos nossos oficiais. (com Wyvernwatch já tomado)
33. Os anões deram nome às duas montanhas de Urlspur. Regard Warblade não quis traduzir na frente do clérigo. (com Picos de Urlspur já tomado)
34. Chegou a primeira lenha a Black Crater desde 1430. O sargento assinou o recibo duas vezes, uma delas por quem tinha pedido. (com Black Crater já tomado)
35. Em Tilverton, dois templos disputam quem reza melhor por nós. Os dois mandaram a conta. (com Tilverton já tomado)
36. Nasceu uma menina em Halfhap, a primeira desde o cerco. Chama-se Mirtul, e lá ninguém pergunta por quê. (com Halfhap já tomado)
37. A estalagem de Griffon Hill serve cordeiro quando os grifos deixam. O aviso fica na porta e muda durante o almoço. (com Griffon Hill já tomado)
38. O portão norte de Gnoll Pass grita quando abre. O sapador trouxe graxa, e a guarda pediu que não. É com ele que eles acordam. (com Gnoll Pass já tomado)
39. *Preço.* Em Teerac, uma goblin vende peixe a dois cobres para soldado e a cinco para lorde. Os lordes acham barato. (com Teerac-on-Water já tomado)
40. *Preço.* Já se vende escama de dragão azul em toda feira. Um mago somou, e Ghondalaath tinha o tamanho de três vilas. (com Covil de Ghondalaath já tomado)
41. *Carta.* De Lady Erina para um açougueiro de Arabel: ossos com tutano, vinte arrobas. São para os cães. Ela sublinhou cães. (com Wyvernwatch já tomado)
42. De Startop Peak se vê Neidlig e, em dia limpo, se ouve. Alguém lá dentro toca tambor muito bem. (com Startop Peak já tomado)
43. Saiu fumaça de chaminé em Darkenshield. A torre de Hawkhar deu o alarme e, meia hora depois, mandou pedir desculpa. (com `lavoura`)
44. Em Darkenshield as famílias batem panela quando escurece, para afastar os worgs. Só há uma panela, e fazem escala. (com `sozinhas`)
45. Em Arabel, um menino pergunta em todo balcão quando se volta para Darkenshield. Leva a galinha junto, para verem que é sério. (com `adiou`)
46. Chegou de Neidlig um sapateiro goblin com bandeira branca. Veio tirar a medida do outro pé. (com `bota`)
47. *Preço.* Um recibo do Rei Srubaash correu o mercado de Hawkhar e foi aceito por dois queijos. Dizem que é papel mais firme que o nosso. (com `recibo`)
48. Duas vigas da ponte de Hawkhar deram folha. Garrick proibiu a poda e pôs uma sentinela. (com Halfhap já tomado, com `lenhador`, primavera)
49. O hipogrifo da carroça parou outra vez no meio da rua, virado para o norte. O carroceiro desce, tira o chapéu e espera. (com `sela-fim`)
50. A sopa continua como era. Nos Picos, contam os batedores, há uma aldeia goblin que janta muito bem. (com `sopa-ruim`)
51. A leva nova fez fila para encostar na mula. Três voltaram mordidos e muito animados. (com `mula-pasto`)
52. Furtaram um par das botas que não molham. Acharam o ladrão parado no meio do rio, sorrindo. (com `bota-seca`)
53. Nasceram gêmeos na estrada das catorze luzes. As sentinelas mudaram o caminho da ronda para passar mais longe do choro. (9 meses ou mais depois de "Catorze Pares", com `catorze`)
54. Um dos catorze pares já não espera o fim da guerra. Ficou um lanceiro, que continua assinando com os dois sobrenomes. (7 meses ou mais depois de "Catorze Pares", com `noivos`)
55. O carroceiro e a anã de Goldblade discutiram por três léguas. A coluna marchou calada, para não perder nada. (5 meses ou mais depois de "Catorze Pares", com `casados`)
56. O papel do portão de Darkenshield perdeu as últimas letras. Alguém pregou um novo, e a letra não é do menino. (com `cachorro-morto`)
57. Viram doze hobgoblins na estrada de Neidlig, no passo certo. Param em cada vila e perguntam por Idrel Kront. (com `credores-rei`)
58. O menino de Darkenshield ensinou o worg a sentar. A vila inteira sentou junto, por via das dúvidas. (com `cachorro-casa`)
59. Em Halfhap o pão agora sai às onze. O padeiro voa até as dez. (com `padeiro`)
60. Viram um hipogrifo de sela vazia perto dos Picos. Dá a volta sempre no mesmo lugar, e ninguém consegue chegar perto. (com `sela-parou`)
61. O Rei Srubaash mandou perguntar, com toda a cortesia, se a Rainha prefere jogar damas. (com `jogo-nao`)
62. O sino das lavadeiras tocou de madrugada. Era um barco de Arabel com sabão, e foi muito bem recebido. (com `lavadeiras-cais`)
63. Na estrada de Arabel, um carvalho pediu informação a um carteiro. O carteiro mudou de ofício. (com `carvalho-sul`, de 1456 em diante)

## Vozes da coluna

- **Marcha comum:** "Falta muito?" / "Falta. Sempre falta." / "Essa pedra já passou por mim ontem." / "Quem pôs o morro aqui?" / "Troco o meu pão pelo seu silêncio."
- **Inverno:** "Não estou parado. Estou congelado." / "A minha bota rachou. O meu pé também." / "Quem respirar mais quente dorme no meio."
- **Verão:** "Sombra de carroça também é terra de Cormyr." / "Bebi a minha água e estou olhando a sua." / "O elmo ferve ovo. Alguém tem ovo?"
- **Moral alta:** "Se cair um raio, eu agradeço." / "Canta outra. Essa eu já sei."
- **Moral baixa:** "Ninguém ri mais da mula." / "Contei as estrelas. Depois contei a gente."
- **Depois de vencer:** "Vencemos? Então posso sentar." / "Procurem o elmo dele. A mãe vai querer."
- **Antes de chefe:** "Escrevi uma carta. Se eu voltar, eu queimo." / "Fica do meu lado. Do esquerdo, que o direito é ruim."
- **Com Mesa Posta:** "Tem repetição?" / "Sentado! Comi sentado!"
- **Perto de Halfhap:** "Quem enche isto?" / "Bebe e não pergunta."
- **Com o dragão vivo, no ato II:** "Se ele descer, eu sou o de trás." / "Não aponta! Ele acha que é convite."
- **Neidlig à vista:** "É maior do que me contaram." / "Escuta. É a gente deles, cavando de volta."
- **Com uma unidade única no exército:** "Marcha do lado dele. Ele não reclama." / "Conta ele como um ou como vinte?"

## A canção

**A Ponte de Hawkhar** (*Cantam errado de propósito. W. Holt*)

> *Início.* Sessenta e três na estrada, / a ponte dentro do rio. / Quem tem bota vai de bota, / quem não tem, de assobio.

> *Halfhap tomado.* Em Halfhap a água era pouca / e subia sem chover. / Perguntei quem é que enchia. / Mandaram eu só beber.

> *Covil de Ghondalaath tomado.* Azul no céu é bom tempo, / minha mãe sempre dizia. / Minha mãe não viu o azul / que desceu ao meio-dia.

> *Terceira vala.* Cavei uma rua inteira, / tem esquina e tem vizinho. / Se a guerra durar mais ano, / ponho porta e faço vinho.

> *Vitória.* Cem mil passaram na estrada, / a ponte de pé no rio. / Quem voltou canta quem falta, / e a mula faz o assobio.

---

# 5. Vida em Hawkhar e costume dos lugares

Uma linha por visita à tela de Hawkhar. A mais específica ganha: marca, depois obra, depois estação.

| Obra | Linhas |
|---|---|
| Pátio dos Purple Dragons | O recruta que marcha torto foi posto na frente da fila. Agora marcham todos tortos, e juntos. / Os milicianos treinam com cabo de vassoura. As vassouras do cais sumiram. |
| Campo de Tiro | Apareceu um alvo com a cara do instrutor. Ninguém acerta nele, e o instrutor levou a mal. / As crianças devolvem flecha perdida a um cobre cada. Torcem sempre pelo vento. |
| Forja de Goldblade | O fogo de Goldblade não apaga à noite. Todos os gatos de Hawkhar se mudaram para lá. / Um anão consertou a dobradiça dos Banhos sem ninguém pedir. Abriu e fechou a porta nove vezes. |
| Capela de Helm | O clérigo de Helm dormiu em pé na vigília. Alguém o cobriu com a toalha do altar. / Toda dezena aparece uma bota no altar, sempre a esquerda. |
| Mercado do Cais | Um mercador vende três mapas das Stonelands. Nenhum concorda com o outro. / Cominho, pão na pedra, cordeiro na brasa. Quem fecha os olhos fica mais um pouco. |
| Cavalariças do Regimento | Os cavalos já conhecem o toque do rancho. Alguns cavaleiros ainda confundem. / Um potro nasceu esta noite. O regimento inteiro tem opinião sobre o nome. |
| Torre dos Magos | A torre dos magos amanheceu com uma janela nova. Eles não tinham encomendado janela. / Um mago comprou todo o giz do cais. As crianças fizeram uma queixa por escrito, com carvão. |
| Banhos de Hawkhar | Zaynab trocou os ferrolhos dos Banhos por cortinas. Quem tem uma mão só não abre ferrolho. / Dois feridos jogam dados por canja. O cozinheiro joga com eles e perde de propósito. |
| Torre de Sinais Indesm | O vigia canta para não dormir. Na rua de baixo também não se dorme. / Harun sobe à torre toda noite, conta as luzes e desce sem dizer o número. |
| Salão da Ordem de Ferro | As Companheiras de Ferro lavam a própria louça. Ontem a Rainha enxugou, e quebrou dois pratos. / No salão todos os bancos são iguais. Um lorde procurou o maior por meia hora. |
| Poleiro dos Helstallion | Um grifo comeu o chapéu do intendente. Devolveu a fivela. / Caem do poleiro penas do tamanho de um braço. As crianças correm o cais batendo asas. |

| Estação | Linhas |
|---|---|
| primavera | O rio subiu e levou uma tábua do cais. Um menino a trouxe de volta e cobrou o frete. / Lama até o joelho na rua principal. Alguém pôs uma placa: vau. |
| verão | Dorme-se no telhado. De um para o outro, conversa-se a noite inteira. / A pedra do cais queima o pé. Os barqueiros cobram para molhar. |
| outono | Chegam barris de Arabel. O taverneiro prova todos, por escrúpulo, e canta por volta do sexto. / Defumam carpa no quintal dos Indesm. O bairro engordou dois dedos. |
| inverno | Fazem fila nos Banhos só para ficar perto da parede quente. / A água do balde congelou com a colher dentro. Venderam assim mesmo. |

| Se existe a marca | Linha |
|---|---|
| `lavadeiras-soldo` | A placa diz Rua das Lavadeiras. É a única da cidade que está sempre limpa. |
| `lavadeiras-nao` | No varal da rua do cais só há camisa de soldado, e nenhuma do tamanho certo. |
| `lavadeiras-lanca` | As Lavadeiras do Cais treinam às seis. Os recrutas assistem de longe e tomam nota. |
| `golem-sentado` | As crianças penduram roupa molhada no golem sentado. Ele esquenta no sol e seca depressa. |
| `ottilie` | Na torre há seis cabides altos com seis capas. Os magos juram que é decoração. |
| `agna` | Há sempre luz na mesa da cabo Holt. Agna Vale escreve de casaco, e ninguém senta na outra cadeira. |
| `sela-segue` | O hipogrifo sai cedo para o norte. O pátio inteiro para e olha até ele voltar. |
| `lampiao-feridos` | A gárgula fica no telhado dos Banhos. Os feridos pedem cama perto da janela. |
| `tum-livre` | Uma velha de Darkenshield vende bolinhos no cais e separa um para o troll, se ele aparecer. |
| `mula-pasto` | Há uma ferradura pregada na cozinha e um aviso: a Condessa não deve ser chamada de mula. |
| `juramento` | O menino das vilas passa todo dia pelo celeiro e conta os sacos pela janela. |

**Hoje na cozinha:** Hammer: Caldo de osso, pão escuro e pressa; Alturiak: Cordeiro salgado, nabo, mais nabo; Ches: Ensopado para quem acabou de chegar; Tarsakh: Pão na pedra com erva do rio; Mirtul: Cordeiro com mel, porque há flor; Kythorn: Peixe do Immerflow, com espinha; Flamerule: Coalhada com hortelã, servida na sombra; Eleasis: Cabrito no espeto, cominho e poeira; Eleint: Pão novo, queijo novo, fila velha; Marpenoth: Figo seco, mel e nozes para a estrada; Uktar: Linguiça do Vale com pimenta bedine; Nightal: Torta fechada. Harun não diz de quê.

**Costume de cada lugar** (depois que é nosso):

- Hawkhar: Ninguém fala de guerra antes do segundo prato.
- Picos de Urlspur: Quem ouve pedra rolar grita “é minha!” e corre.
- Black Crater: A guarda nova traz lenha. A velha deixa o fogo aceso.
- Tilverton: Tira-se o chapéu para a cidade, nunca para a bandeira.
- Halfhap: Não se pergunta quem encheu o copo.
- Darkenshield: Quem passa pela torre para e diz o próprio nome.
- Griffon Hill: Ovelha velha não se conta. É do grifo.
- Gnoll Pass: O portão grita, e a guarda responde bom dia.
- Teerac-on-Water: Na ilha, porta fica aberta. Já houve tranca demais.
- Covil de Ghondalaath: Quem leva um caco de vidro deixa uma moeda.
- Wyvernwatch: Limpa-se a bota. Os cães dormem lá dentro.
- Arco Netherese: Ninguém fica de costas para ele, nem para rezar.
- Startop Peak: Lá em cima se fala baixo. Neidlig escuta. Com `pedra-monte`: Quem sobe leva uma pedra e deixa no alto.
- Cidadela de Neidlig: Quem tira água diz obrigado, mesmo sozinho.

---

# 6. Decretos como documentos

A abertura muda de decreto para decreto. A data sai do calendário do jogo. No rodapé há o "Conferido. W. Holt, cabo."; depois que ela é levada, a linha fica só "Conferido.", sem nome.

## Os seis que já existem

### Mesa Posta (`celeiros`)
> *Olivier Phelles, Rainha de Cormyr, aos que marcham, aos que cozinham e aos que furam fila:*
>
> Ordeno que as cozinhas de Hawkhar fiquem abertas da primeira ronda à última, e que todo soldado coma sentado ao menos uma vez por dia. O Sheikh Harun Indesm responde pelo tempero, e a Coroa, pela conta. Quem furar a fila volta para o fim dela.
>
> Dado em Hawkhar, na mesa da cozinha, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** O arauto leu a ordem no pátio. Na última linha, já havia fila.
- **O cozinheiro:** "O fim dela, Majestade? Faz três dias que eu não vejo o fim dela."

### Turno dos Anões (`turno`)
> *Olivier Phelles, Rainha de Cormyr, aos que constroem, aos que dormem e aos que tentam:*
>
> Ordeno que os mestres de Goldblade trabalhem da meia-noite ao amanhecer, com o martelo que quiserem, e que ninguém atire bota neles por causa do barulho. Bota atirada fica com quem foi atingido. O canto não se cobra à parte.
>
> Dado nos Picos de Urlspur, com o martelo batendo, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** Na primeira noite, os anões ganharam onze botas.
- **Lorde Regard Warblade:** "Onze botas, todas do pé esquerdo! Atirem o par, homens de pouca fé!"

### Feira dos Currais (`pedagio`)
> *Olivier Phelles, Rainha de Cormyr, aos que compram, aos que vendem e à cidade livre de Tilverton, com respeito:*
>
> Ordeno que se abra feira nos currais de Tilverton a cada dezena, com a nossa balança e o preço deles. Tilverton não nos deve obediência, e não vou fingir que deve. Quem brigar pelo troco volta a pé.
>
> Dado às portas de Tilverton, do lado de fora, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** A tropa vendeu o que tinha e comprou o que não precisava.
- **Lady Margareth Rowanmantle:** "Elogio, lá dentro, sobe o preço. Avisei os sargentos um por um."

### Água de Halfhap (`cisternas`)
> *Olivier Phelles, Rainha de Cormyr, aos feridos, aos sedentos e a quem não quis dizer o nome:*
>
> Ordeno que todo ferido beba primeiro, antes de capitão, de lorde e de cavalo. A cisterna de Halfhap fica sem guarda. Quem a enche não pediu guarda, e não vou perguntar de novo.
>
> Dado em Halfhap, à beira da cisterna, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** De manhã havia um copo de barro azul na borda. Ninguém mexeu nele.
- **Uma sentinela:** "Tenho ordem de não vigiar. Fico de costas e, quando ouço o balde, dou boa noite."

### Vigília da Torre Negra (`ronda`)
> *Olivier Phelles, Rainha de Cormyr, aos que guardam, aos que passam e aos que um dia passaram:*
>
> Ordeno que a torre de Darkenshield tenha fogo a noite toda e duas pessoas acordadas. Em 1352 um regimento nosso passou por aqui e preferiu não parar. Quem passar agora vai parar, entrar e perguntar se precisam de alguma coisa.
>
> Dado em Darkenshield, ao pé da torre, de noite, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** Pararam três carroças e um pastor. O pastor só queria saber as horas.
- **Sargento Garrick:** "Parei, entrei e perguntei. Precisavam de sal."

### Correio de Hipogrifos (`mensageiros`)
> *Olivier Phelles, Rainha de Cormyr, aos que escrevem, aos que esperam e aos que leem por cima do ombro:*
>
> Ordeno que carta de soldado voe de graça, uma por mês, sem passar por mão de oficial. O hipogrifo traz a resposta e quem quiser se alistar, se pesar menos que um saco de farinha. Quem abrir carta alheia vai lê-la ao dono, em pessoa.
>
> Dado em Griffon Hill, contra o vento, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** A primeira carta pedia meias. A segunda também.
- **Olvir Helstallion:** "Pesei todos os recrutas. Um mentiu, e o hipogrifo contou."

## Quatro novos: a terra depois da tomada

### Carta de Terra (`foral`)
> *Olivier Phelles, Rainha de Cormyr, aos que vieram, aos que ficaram e aos que ainda vêm:*
>
> Ordeno que quem lavrar três colheitas seguidas nesta terra seja dono dela, com marco e papel, venha de Arabel, do deserto ou desta coluna. O que se der por esta carta não se tomará de volta por dívida, por casa nem por mim.
>
> Dado em Darkenshield, no meio da roça, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** O arauto leu devagar. Uma mulher pediu que lesse outra vez a parte do dono.
- **Um soldado:** "Três colheitas. A primeira deu pedra, senhora. Essa conta?"
- **Regra:** Darkenshield, 10 meses, custa 4 de Favor. +15% de renda de Ouro e +1 de moral por mês.

### Marcos de Légua (`marcos`)
> *Olivier Phelles, Rainha de Cormyr, aos que andam, aos que puxam e aos que perguntam se falta muito:*
>
> Ordeno que se ponha uma pedra a cada légua, de Hawkhar até onde chegar a estrada, com a distância escrita dos dois lados. A pedra dirá a verdade, ainda que desanime. Quem a mudar de lugar andará a diferença com ela no ombro.
>
> Dado em Black Crater, sobre a primeira pedra, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** Na primeira noite alguém riscou embaixo: é mais.
- **Uma sentinela:** "A pedra diz quatro léguas. As minhas botas dizem sete, mas não têm onde escrever."
- **Regra:** Black Crater, 10 meses, custa 15 de Material. Os reforços chegam 1 mês antes.

### Uma Lei na Estrada (`lei`)
> *Olivier Phelles, Rainha de Cormyr, aos lordes, aos carroceiros e aos goblins, nesta ordem ou em outra:*
>
> Ordeno que valha uma lei só nas estradas que a Coroa guarda. O juiz ouvirá todos sentados no mesmo banco, na ordem em que chegaram. Quem não couber no banco será ouvido de pé, com a mesma atenção.
>
> Dado em Teerac-on-Water, num banco comprido, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** O primeiro da fila era um goblin. O segundo, o lorde que ele processava.
- **O escrivão:** "Veio um gigante. Ficou de pé, falou baixo e tinha razão."
- **Regra:** Teerac-on-Water, 10 meses, custa 10 de moral. Incursões 25% menores.

### Registro dos Nomes (`registro`)
> *Olivier Phelles, Rainha de Cormyr, às mães, aos pais e a quem ficou com uma cadeira vazia:*
>
> Ordeno que de todo morto da Marcha vá à sua vila uma carta com o nome, o dia e o lugar, escrita por alguém que o conheceu. Será lida no templo e guardada lá. Se ninguém souber o nome, escreva-se o que ele levava nos bolsos.
>
> Dado em Wyvernwatch, à luz de vela, em {mes} de {ano}.
> **Olivier R.**

- **O arauto:** O arauto leu e ficou. Queria saber quem escreveria a do irmão dele.
- **O escrivão:** "Um deles levava pão para dois. Foi o que escrevi."
- **Regra:** Wyvernwatch, 7 meses, custa 200 de Ouro. Derrotas e lugares perdidos custam metade da moral.

---

# 7. Vitória, painel da campanha e notas de margem

### As Stonelands são Cormyr

**No cartão da tela de vitória:**

> O nome é mais velho que o reino: vem das pedras tortas da planície, que, segundo a lenda, caíram do céu com os castelos que voavam por aqui.
>
> Em Nightal de 1460, a Rainha repartiu a terra entre as casas que marcharam e mandou pintá-la no mapa com a tinta de Cormyr. O escrivão perguntou que nome pôr. A tropa já tinha um.
>
> Em 1463, a primeira caravana foi e voltou inteira. O resto foi gente que ficou, cavou poço e aprendeu a chamar aquilo de casa.
>
> *Korlys Sorndrake, 1522, que estava lá*

**No cartão, se a campanha passa de Nightal de 1460:**

> O nome é mais velho que o reino: vem das pedras tortas da planície, que, segundo a lenda, caíram do céu com os castelos que voavam por aqui.
>
> Quando a Marcha acabou, a Rainha repartiu a terra entre as casas que marcharam e mandou pintá-la no mapa com a tinta de Cormyr. O escrivão perguntou que nome pôr. A tropa já tinha um.
>
> Anos depois, a primeira caravana foi e voltou inteira. O resto foi gente que ficou, cavou poço e aprendeu a chamar aquilo de casa.

**O texto longo, em Ler o livro inteiro:**

> O nome é mais velho que o reino. Vem das pedras tortas da planície, que, segundo a lenda, caíram do céu com os castelos que voavam por aqui. Por séculos, quem dizia Stonelands em Suzail queria dizer: dali para cima, não. Em Nightal de 1460, a Rainha repartiu a terra entre as casas que marcharam e mandou pintá-la no mapa com a mesma tinta do resto de Cormyr. O escrivão perguntou que nome devia pôr. Ela perguntou à tropa, e a tropa já tinha um. Em 1461, seis fortalezas acenderam fogo na fronteira. Em 1463, a primeira caravana foi e voltou inteira. A anexação coube numa folha. O resto foi gente que ficou, cavou poço, plantou cevada e aprendeu a chamar aquilo de casa.

Com atraso, o mesmo sem os anos (`textoAtraso`).

**Em duas frases:** Stonelands é o nome das pedras que, segundo a lenda, caíram do céu com castelo e tudo, e em Suzail queria dizer: dali para cima, não. No fim da Marcha a Rainha repartiu a terra e mandou pintá-la no mapa com a tinta de Cormyr, e o nome ficou.

[CANON] a origem do nome (castelos suspensos que caíram numa guerra, por volta de -200 DR), a Marcha de 1455 a 1460, as seis fortalezas de 1461, as primeiras rotas seguras de 1463. [NOVO] o escrivão, a tinta e a pergunta à tropa. Junta a versão do estudo de imersão com a desta frente.

### Painel da escolha de campanha

- **Guerras Cormyrianas** (nome do jogo, sozinho na capa)
- **A Marcha de Ferro**, nome desta campanha, só na escolha
- Stonelands, 1455 a 1460 DR
- "Um forte cercado, uma ponte no fundo do rio e uma rainha com pressa. Olivier Phelles leva cem mil soldados para a terra que Cormyr nunca conseguiu segurar. Os primeiros sessenta e três são seus."
- Cinco anos de marcha / 14 lugares, 3 generais / Um rei goblin que manda recibo
- Botão: Marchar

### Notas de margem, agora por extenso

A dona das notas aparece logo na primeira página de 1522, falando do livro, e dali em diante assina com o nome inteiro.

- `MOLDURA.margem (nova, na primeira página de 1522)`: "O livro é dele e a margem é minha. Em 1455 eu era a embaixadora da Rainha em Tilverton, e lembro melhor do que ele gostaria." *Lady Margareth Rowanmantle, 94 anos*
- `ATOS[1].saida, a tela do risco no mapa`: "A lenha chega até hoje. Quem assina o pedido sou eu." *Lady Margareth Rowanmantle*
- `ATOS[2].virada.margem`: "Não sobrou. Um dia eu explico." *Lady Margareth Rowanmantle*
- `ATOS[2].virada.margemGeral.ysolda`: "O rapaz dormiu mal aquela dezena inteira. Eu soube por carta." *Lady Margareth Rowanmantle*
- `ATOS[3].entrada, a tela dos doze nomes`: "Mandaram-me os doze nomes, para eu negociar. Ainda sei todos." *Lady Margareth Rowanmantle*
- `TEXTOS.notaMapa`: "Este mapa é de 1522, e me mandaram conferir. Mostra castelos onde havia buracos e pinta de vermelho um dragão que era azul. Eu avisei o pintor. Ele tinha tinta vermelha sobrando." *Korlys Sorndrake, que estava lá*
- `TEXTOS.casaGuardada`: "Esta página eu guardo por enquanto." *Korlys Sorndrake*

---

# 8. Ecos em cenas que já existem

Linhas que entram no fim de telas do roteiro aprovado, só se a marca existir.

**CARTAS.barra.cena[1]**

- `sobrinho-recruta`: Um dos cinco tinha o sobrenome de Vayle. O tio passou por ele no pátio e não soube o que dizer.
- `duelo-corda`: Dois deles dividiam a mesma tala, de pulso amarrado outra vez.
- `tobin-ponte` + `sobrinho-recruta` + `duelo-corda`: Garrick, Tobin Marl, Edric Vayle, Cael Thundersword e Jory Dauntinghorn. A Rainha escreveu os cinco de próprio punho.

**ATOS[3].saida, a tela do trono vazio**

- `jogo`: Na mesa dele estava o nosso tabuleiro, com a partida no ponto em que parou. Embaixo, na letra do rei, como ele ganharia em seis lances.
- `credores-rei`: Doze hobgoblins esperavam na porta, em formação. A capitã Drusk trazia a folha de soldo, com os juros até aquele dia.
- `pedra-caiu`: A torre sul era um buraco redondo. No fundo, a pedra estava a um palmo do chão.

**ATOS[3].saida, a tela em que acham a cabo Holt**

- `casaco`: Vestia um casaco de lã dois números maior que ela, abotoado até em cima.

**EPILOGOS.pessoas, em Ler o livro inteiro**

- `pedra-monte`: O monte de Startop Peak tem embaixo uma pedra que não quer ficar. Por isso a gente põe outra em cima. Ao cartógrafo eu só disse que é costume.
- `pedra-caiu`: O buraco redondo de Neidling virou cisterna. Os guardas da cidadela dizem que a água, ali, não encosta no fundo.
- `pedra-arco`: Ao pé do Arco há uma pedra negra encostada no chão. Uma vez por ano um mago tenta passar um papel por baixo. Por enquanto, o papel não passa.
- `lenhador`: Duas vigas da ponte de Hawkhar ainda dão folha na primavera. Garrick nunca deixou podar e nunca disse por quê.
- `golem-sentado`: O golem de Sallow continua sentado no cais de Hawkhar. Três gerações de namorados marcaram encontro no colo dele.
- `golem-repousa`: Edvin Sallow foi enterrado em Tilverton com uma mão de ferro no peito. A família não explica. A pedra diz: repousa.
- `catorze`: Das catorze luzes da estrada de Darkenshield saíram duas vilas e uma briga de família que ainda não acabou.
- `noivos`: Dos catorze pares, nove casaram quando a guerra acabou. Na lista dos nomes há cinco pessoas com dois sobrenomes.
- `sobrinho-recruta`: Edric Vayle trabalhou nos muros de Castle Crag até ficar velho. Assinava só Edric.
- `duelo-corda`: Os Thundersword e os Dauntinghorn ainda disputam a vez no banho de Hawkhar. Hoje é uma corrida, em pares, de pulso amarrado.
- `sobrinho-capitao`: Edric Vayle, que comandou nove dias, mandou vinho à nossa coluna todo ano, até morrer. Nunca assinou o cartão.
- `duelo-sangue`: Cael Thundersword e Jory Dauntinghorn usaram brinco na mesma orelha a vida inteira. As famílias dizem que era moda.
- `jogo-ganho`: Numa gaveta de Srubaash estava a nossa dama, embrulhada num recibo.
- `jogo-empate`: O papel do empate está comigo. Assinam dois reis, e um deles escreveu: ao colega.
- `jogo-aberto`: O tabuleiro foi com a Rainha para Suzail, montado, numa carroça só para ele. Ela reinou até 1505 e nunca mexeu na peça.
- `agna`: Agna Vale respondeu a quatro mil cartas de mães. Quem ficou no lugar dela aprendeu primeiro a ouvir e só depois a escrever.
- `casaco`: O casaco de lã está em Neidling, dobrado, com os Braelbane. Agna Vale nunca o pediu de volta.
- `tum-livre`: As oitenta e três insígnias estão no santuário de Tyr, em Darkenshield. Alguém acrescentou uma, de ferro velho, muito gasta.

---

# 9. Regras exatas

## 9.1 Campos novos das cartas
- `classe: 'encontro'`. `serie`: só para agrupar no diário.
- `quando.mes`: lista de meses; a carta só sai neles. `quando.mesesDepois: { carta, n }`: a carta citada já saiu e passaram `n` turnos ou mais. `quando.semMarca`: falha se qualquer uma existir. `quando.valas: 1`: já se cavou uma vala. `quando.ano`: ano mínimo (só em boatos).
- `data` funciona como hoje: mês mais cedo. `se`, `geral`, `ecoMarca` e `aoAbrir` não mudam.
- `faixa`, `costume` e, na opção, `voz` e `volta`: só tela. `voz.quem` é chave de `PESSOAS` ou de `PESSOAS_NOVAS`. Sem rosto, valem as iniciais.
- `arte` já aponta para o que pode entrar hoje. `arteFutura`: a pintura que está sendo refeita; quando for aprovada, toma o lugar.
- `retorno` e `fonte` são para quem trabalha no texto e não vão para o jogo.

## 9.2 Quando sai um encontro
1. No começo da campanha o jogo sorteia, com a semente, quais eventos de `ORDEM_ENCONTROS.sorteio` valem em cada ato, e guarda a lista no salvamento. Evento em duas listas só vale uma vez.
2. No fim do mês entram duas regras novas na ordem de 11.3 do roteiro, entre "De porta, adiantada" e "De fio":
   - **Continuação:** a primeira de `continuacoes` cuja condição serve, se a última carta saiu há 1 mês ou mais.
   - **Garantida:** a primeira de `garantidas` cuja condição serve, com o mesmo intervalo.
3. Encontro comum: a primeira de `comeco` (ato I) ou da lista sorteada do ato que servir, com o intervalo de `ORDEM_ENCONTROS.intervalo`: 1 mês no ato I, 2 nos outros. Alterna com as cartas de fio: se a última comum foi de fio, tenta um encontro primeiro, e ao contrário.
4. Carta com `mes` que está no mês certo passa na frente das outras comuns, porque só tem uma chance por ano.
5. **Tom.** Carta com `comica: true` não sai logo depois de outra cômica, nova ou antiga (`comicasAntigas`): o motor passa para a próxima da lista e, se não houver, espera o mês seguinte. Entre `oleg`, `ninguem` e `martelos` (`umaPorAto`), sai no máximo uma por ato. O sorteio do ato já respeita isso.
6. Não sai encontro no mês de uma porta, nem com batalha à espera. Continua valendo uma carta por mês, no máximo.
7. **Na véspera de Neidlig:** se `fragmento2` ou `perrin2` ainda não saiu e a marca dela existe, sai antes das cartas da porta 6, sem olhar o prazo.
8. `maximoUnicas`: com 7 unidades únicas ganhas na campanha, os eventos sorteados que ainda não saíram e só valem pela unidade deixam de sair. Os que já começaram uma série continuam.

## 9.3 Efeito novo: `unidadeUnica`
1. `unidadeUnica: 'golem'` entrega `UNICAS.golem.n` soldados desse tipo ao Exército I, pela mesma função que recebe tropa de carta. Uma vez por campanha.
2. **Lugar de honra.** Cada exército tem uma vaga a mais, só para uma unidade única. Ela não conta em `vagas` nem em "Regimentos juntos". A segunda única do mesmo exército usa vaga comum. Sem lugar, vai para a guarnição de Hawkhar, com aviso dizendo onde está.
3. Não se recruta, não cresce na leva, não se divide e não se dispensa. Pode mudar de exército ou ficar na guarnição, e ali defende Hawkhar.
4. **Feridos.** A regra de recuperação de hoje arredonda: com 1 soldado perdido, 50% ou mais sempre devolve, e menos nunca devolve. Sem cuidado, uma única seria imortal no Recruta e condenada nas outras dificuldades. Portanto: unidade de um só não usa a recuperação. Se acabou a batalha de pé, está inteira; se caiu, morreu. Companhia (12, 12 ou 6) usa a recuperação normal enquanto restar pelo menos um de pé. Se todos caíram, a companhia acabou.
5. Vale também na derrota: quem estava de pé volta com o exército; quem caiu, não.
6. **Veterana.** Cada chefe de região derrotado com ela no exército dá +25% de vida e de dano, sobre o valor inicial. Serve para a única do ato I ainda contar no ato III.
7. **Morte.** Depois da tela de resultado aparece uma tela com o retrato, o nome e o texto `morte`, com lacre negro. O diário guarda o texto, a moral cai 5 e os mortos entram na lista dos nomes. No fim, "Ler o livro inteiro" mostra `vivo` ou `morto`.
8. O resumo da partida leva as vivas em `unicas` e as mortas em `unicasPerdidas`.
9. `ouro` é valor de ameaça e entra na conta do tamanho das incursões, como o de qualquer tropa.

## 9.4 Um traço para cada uma
- `sopa`: moral de combate do lado aliado +1 no começo da batalha, se ele está no exército.
- `sabao`: na rodada 1, velocidade dos inimigos sem voo pela metade, arredondada para cima.
- `raiz`: no começo da vez, se a casa é a mesma da vez anterior, +50 PV, até o máximo. Não vale na primeira vez.
- `ferro`: dano de tiro comum vezes 0,5. O Sopro de Raio causa 0 e tira a próxima vez. Poder de general causa dano normal.
- `mula`: Sopro de Raio causa 0 nela e nos aliados a 1 casa, contando as quinas.
- `voltasozinho`: na primeira queda da campanha, não morre: volta para a guarnição de Hawkhar 2 turnos depois. Guardar no salvamento que já usou.
- `passocerto`: aliados a 1 casa da companhia ganham +2 de Defesa. Não soma com outra companhia igual, porque só há uma.
- `pena`: no começo da rodada, recupera 25% da vida máxima, se não sofreu tiro de mago na rodada anterior. Se caiu e o lado dele venceu, está vivo depois da batalha. Só morre em batalha perdida.
- `faro`: iniciativa 99 na rodada 1. Com os tambores de Srubaash tocando, dano vezes 2. Ele também tem Bote do Worg.
- `vazia`: moral de combate sempre 0, nem boa nem ruim. A cada turno, se faltar alguma e restar pelo menos uma, volta 1.
- `fica`: ao recuar com Penn de pé, os caídos são recuperados com a taxa de vitória e a moral não cai. Penn sai do exército e conta como morto.
- `opiniao`: o tiro atinge o alvo e as oito casas em volta, com metade do dano, dos dois lados. Depois de atirar, a próxima vez é só recarregar. Não atira em alvo encostado.
- `doisemum`: na primeira queda de cada batalha, volta na mesma casa com metade da vida, velocidade 4 e sem Investida. Se cai de novo, morreu.
- `sono`: não age nem revida até sofrer dano ou até começar a rodada 3. Depois, dano +30%.
- `acesa`: tiro aliado contra inimigo a 1 casa dela causa +25%, sem a perda por distância.

## 9.5 Efeito novo: `guarnicaoInimiga`
`{ no, tropas }` soma tropas à guarnição daquele lugar. `{ no, pct }` tira a porcentagem de cada esquadrão, arredondada para cima, sem baixar de 1 e sem tocar no chefe. Não vale em lugar nosso. Durante o cerco, muda também a base gravada na primeira vala. Os doze Hobgoblins de Drusk entram uma vez e não crescem na leva.

## 9.6 Decretos
Três modificadores novos, cada um com um substituto que já funciona (`trocaPor` é o modificador comum que sai quando o novo existir):
- `comboio: -1`: o reforço leva 1 mês a menos, no mínimo 1.
- `incursao: -25`: incursões que saem durante o decreto são 25% menores.
- `perdaMoral: 0.5`: a perda de moral por derrota, recuo ou lugar perdido cai pela metade.

## 9.7 A faixa do mês
Uma linha por mês, na ordem: festival, dia menor, boato. Nunca duas. Não param o avanço. Boato de marca ou de lugar sai antes dos gerais, e cada um sai uma vez. Quando a lista acaba, a faixa mostra o texto do mês, que já existe em `CALENDARIO.meses`. Todos ficam guardados no diário. As festas somam no máximo 7 de moral e 3 de Favor num ano com Shieldmeet.

## 9.8 Para quem se atrasa
O dono chegou a 1460 com o dragão vivo. Por isso:
- As condições olham o ato e o que já foi tomado, e não o ano. Só o começo do ato I tem data mínima.
- `atraso` sai uma vez, a partir de Tarsakh de 1458, se o Covil ainda está de pé, e dá uma ajuda grande por pouco.
- Festival cujo texto depende de um fato tem `quando`. Se o fato não aconteceu, ou o ano passou de 1460, usa a lista `outros`.
- As linhas do livro dizem "no fim da Marcha", sem ano.
- `VITORIA.cartaoAtraso` (na tela) e `VITORIA.textoAtraso` (no livro) valem quando a última batalha acontece depois de Nightal de 1460.
- As séries longas (tabuleiro, espada, Perrin) contam meses jogados desde a carta anterior.

## 9.9 O que foi testado e o que falta
Conferido por programa: tamanho de todos os textos, marcas (todas têm onde nascer e onde ser lidas), cartas, tropas, obras, decretos e sprites citados, ausência de travessão longo e carga em Node. Conferido também que toda carta, das 24 antigas e das 34 novas, tem pelo menos uma escolha possível com Ouro, Material e Favor em zero e sem ceder tropa; quem acrescentar carta deve manter isso, senão o mês trava. **Não** foi testado no jogo, porque os efeitos novos ainda não existem. Falta medir: quantos encontros saem por campanha em cada dificuldade, o peso das únicas nas incursões e a soma de moral com festas e eventos.

---

# 10. Arte

Texto dentro de imagem só em português correto. Os nomes seguem `docs/identidade-visual.md`.

- **Prontas e ligadas:** `fragmento`, `fragmento-ceu`, `cena-colher`, os decretos celeiros, turno, pedágio, cisternas e ronda, as figuras das quinze únicas e os retratos do Golem, do Carvalho, do Bilhete, de Tum, de Penn, de Sor Ninguém e de Oleg.
- **Em refação, com reserva ligada** (`arteFutura` diz o nome): as cenas do golem, da Condessa, das armaduras, do carvalho, de Oleg e da Opinião, e a gravura do correio. Primeiro a do golem.
- **Retratos em refação:** Condessa, Lavadeiras, Opinião, Gárgula do Lampião, Companhia Vazia, Cachorro e Mestre Colher. Até lá, a figura ampliada, e `u-ogro` para o Colher.
- **Sem pintura própria ainda:** os quatro decretos novos, o duelo atrás dos Banhos, as lavadeiras com o estandarte e o hipogrifo pousado ao lado da pedra de Merrit Dunn. Usam cenas que já existem.

---

# 11. Decidido

Sem resposta do dono, vale a sugestão: kaeth importado e caro; alferes inventados das duas casas, sem mexer na linhagem; o sargento Penn; o casal de lanceiros; única que morre não volta (menos Bilhete, uma vez, e Tum, que só morre em derrota).
