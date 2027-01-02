// A Memória das Sequoias. As marcas e vistas do motor bastam para retomar partidas antigas.
(() => {
  'use strict';
  const cartas = {}, arte = i => 'helmlands/lorelei-' + i;
  const escolha = (id, rotulo, texto, ef = {}) => ({id, rotulo, texto, ef});
  function cena(n, ato, diaAto, imagem, titulo, quem, texto, opcoes, cond = {}) {
    cartas['bosque'+n] = {titulo, quem, texto, opcoes, arte:arte(imagem), memoria:true,
      rara:Object.keys(cond).length>0, quando:{ato,diaAto,...cond}};
  }
  const a = (r,t,e) => escolha('buscar',r,t,e), b = (r,t,e) => escolha('seguir',r,t,e);
  cena(1,1,4,6,'Flores no forro','Posto de triagem',
    'O alfaiate descosturou o forro de uma túnica de Grodd. De dentro caíram três flores brancas, cada uma embrulhada num pedaço de linho. O capelão reconheceu o costume dos elfos. “Uma por morto. Onde esse soldado aprendeu a contar os seus?”',[
    a('Pedir ao capelão que procure as famílias','Uma costureira reconheceu o ponto de sua aldeia. Guardou as flores para os parentes do soldado.',{marca:'flores-grodd',casa:{grodd:2}}),
    b('Examinar a costura com os batedores','A linha ainda cheirava à resina das Sequoias. Os batedores marcaram o caminho.',{marca:'trilha-resina'})]);
  cena(2,1,9,2,'A canção do outro lado','Sentinela da ponte',
    'Uma voz canta em élfico no acampamento de Grodd. Na nossa margem, um arqueiro completa o verso sem perceber. “Minha avó cantou isso no casamento de minha irmã. Agora vem a parte em que o noivo promete voltar.” Do outro lado, ninguém termina a canção.',[
    a('Deixar o arqueiro responder','Por um instante os dois lados cantaram juntos. Ao amanhecer, havia um pássaro de madeira na ponte.',{marca:'ave-madeira'}),
    b('Manter silêncio até a troca da guarda','O arqueiro escreveu os versos para que você os guardasse.',{marca:'versos'})],{marca:'flores-grodd'});
  cena(3,1,14,4,'A clareira proibida','Ordens interceptadas',
    '“Derrubem as pontes. Queimem os celeiros da Coroa. Quem tocar nas árvores da clareira responderá diante da Senhora.” A última ordem foi copiada três vezes, em três idiomas.',[
    a('Enviar o mapa aos arquivos de Suzail','Sob o desenho das estradas apareceu o curso de um riacho antigo.',{marca:'mapa-bosque'}),
    b('Marcar uma passagem segura para os feridos','As macas passaram sem que uma flecha viesse da mata.',{marca:'passagem-mata'})]);
  cena(4,2,3,1,'A dobra do papel','Tanalasta',
    '“Encontrei uma carta de Lorelei Alavara, maga élfica. Quem a guardou dobrou o papel em volta de um anel. Ainda se vê a marca redonda no meio da folha.” A princesa pede dois copistas para recuperar o verso.',[
    a('Pagar os copistas','Ao separar as folhas, descobriram uma segunda letra na margem.',{ouro:-15,marca:'carta-riacho'}),
    b('Pedir apenas a assinatura','Junto à de Lorelei havia outra assinatura, Thatoryl Elian.',{marca:'assinaturas'})]);
  cena(5,2,7,3,'A casa junto ao riacho','Uma carta de Lorelei',
    '“Thatoryl insiste em construir nossa casa junto ao riacho. Expliquei que na primavera a água chegará à porta. Ele diz que assim poderemos pescar da cama. Como vou dizer a meu pai que vou me casar com esse idiota?”\n\nNa margem, o noivo desenhou dois anzóis.',[
    a('Devolver o original à família élfica','Recebemos de volta um desenho da casa. A porta ficava no alto de seis degraus.',{marca:'desenho-casa'}),
    b('Guardar a carta com o registro de casamento','O escrivão deixou livre a coluna da data. O casamento nunca aconteceu.',{marca:'carta-cofre'})],{marca:['carta-riacho','deixou-flores','levou-pedra']});
  cena(6,2,11,4,'A última caçada','Depoimentos da floresta',
    'Três caçadores voltaram com dois arcos. O terceiro ficou junto ao corpo de Thatoryl Elian, noivo de Lorelei. Uma tradição atribui a morte ao primeiro rei. O registro da caçada omite quem disparou. Ambos situam os homens a serviço da Coroa.',[
    a('Confrontar as listas de serviço','O mesmo selo autorizava a caçada e dispensava os homens de depor.',{marca:'selo-caca'}),
    b('Ouvir os parentes de Thatoryl','“Ele entalhava pássaros. Ainda temos um que ficou sem asas.”',{marca:'parentes-elfos'})]);
  cena(7,2,15,5,'A audiência adiada','Livro de audiências',
    'Na primeira petição, Lorelei pediu os nomes dos três. Na segunda, uma data para depor. Na última, escreveu uma única pergunta. “Preciso continuar vindo a cada inverno?” As linhas seguintes registram a compra de cavalos.',[
    a('Pedir que Tanalasta reabra o processo','A petição recebeu uma data nova e o selo da princesa.',{marca:'peticao',casa:{coroa:-2}}),
    b('Preservar o livro sem romper o lacre','O bibliotecário anotou a prateleira e entregou a chave.',{marca:'livro-selado'})],{marca:'selo-caca'});
  cena(8,2,19,7,'O juramento','Vigília élfica',
    'Lorelei jurou caçar os homens que haviam matado Thatoryl. Anos depois, ainda emboscava viajantes. Um barqueiro encontrou entre os mortos o filho do homem que a conduzira até a corte.',[
    a('Anotar também os nomes das vítimas','O barqueiro ditou onze nomes antes de pedir água.',{marca:'onze-nomes'}),
    b('Mandar avisar as aldeias','As travessias passaram a ter sentinelas em ambas as margens.',{marca:'aviso-rio'})]);
  cena(9,2,23,1,'O exílio','Conselho dos elfos',
    '“Fui eu quem votou pelo exílio dela”, admite o ancião. “Naquela noite escondi pão na estrada. De manhã, ela tinha levado o pão e deixado a chave de casa.”',[
    a('Perguntar onde ela se refugiou','Ele traçou no barro as raízes de três sequoias.',{marca:'tres-raizes'}),
    b('Perguntar quem recebeu a chave','“Guardei-a. Ainda não tive coragem de abrir a porta.”',{marca:'chave-elfa'})],{marca:['onze-nomes','parentes-elfos']});
  cena(10,3,4,8,'Sangue entre as raízes','Relatório dos Magos de Guerra',
    'Em 55 CV, ferida pelos homens de Cormyr, Lorelei foi levada da estrada. O relatório encerra a busca com a palavra “morta”. O responsável pelo enterro devolveu o pagamento. Não havia corpo.',[
    a('Examinar a resina que cobria as marcas','Sob a luz de uma vela a resina guardava a imagem de uma mão fechada.',{marca:'resina',arcano:-4}),
    b('Procurar os nomes dos curandeiros','Três magos haviam jurado nunca mais usar o feitiço que lançaram ali.',{marca:'curandeiros'})]);
  cena(11,3,9,9,'A magia proibida','Círculo dos intérpretes',
    'A resina aquece sem fogo. Um mago aproxima o ouvido. “Dizem que podem salvar a vida dela. Um deles pede que lhe expliquem primeiro o que vai perder.” O círculo consegue preservar uma das duas faces do encantamento.',[
    a('Copiar o desenho do círculo','O traço de fora serve para conter uma criatura. Falta descobrir como fechar o selo.',{marca:'circulo-elfo'}),
    b('Isolar a voz de Lorelei','“Deixem a aliança comigo.” É a única frase que os magos conseguem salvar.',{marca:'voz-elfa'})],{marca:['resina','tres-raizes']});
  cena(12,3,17,10,'O último dia de Lorelei','A memória das Sequoias',
    'A floresta guardou a lembrança da maga élfica Lorelei Alavara. Depois que os caçadores da Coroa mataram Thatoryl Elian, seu noivo, ela jurou vingança. Anos mais tarde, à beira da morte, aceitou um ritual proibido de Alta Magia.\n\nA elfa sobreviveu. Quando tentou apanhar a aliança, tinha garras. Era Nalavara, a dragoa vermelha. Agora ela cobra de todo o reino a morte de um homem.',[
    a('Conservar a memória no Diário','Tanalasta escreveu os dois nomes na mesma linha. Pela primeira vez os arquivos concordavam.',{marca:['viu-ritual','registro-elfo']}),
    b('Levar a descoberta aos oficiais','Um capitão fechou o mapa. “Então é por isso que ninguém corta aquelas árvores.”',{marca:'viu-ritual'})]);
  cena(13,3,20,12,'O que a escama guardou','Torre do mercado',
    'Um soldado esfregou o fragmento de escama recolhido depois da salva. No reflexo viu a torre em chamas e ouviu uma mulher chamar por Thatoryl.',[
    a('Enviar a escama aos magos','As marcas repetem o traçado de um círculo de contenção.',{marca:'circulo-elfo'}),
    b('Devolvê-la aos sobreviventes','Uma mãe embrulhou o fragmento no pano que cobria a cama do filho.',{marca:'cinza-torre'})],{todas:['atirou-dragoa','viu-ritual']});
  cena(14,3,22,2,'O pássaro sem asas','Oficina do quartel',
    'A família de Thatoryl reconheceu no pássaro da ponte a maneira como ele entalhava cada pena. Os artesãos de Grodd ainda ensinam o mesmo corte aos aprendizes.',[
    a('Mandar uma cópia à Terceira Legião','Veio uma resposta de duas palavras. “Ela ensinou.”',{marca:'artesaos',casa:{grodd:2}}),
    b('Guardar o pássaro para o encontro','O entalhe coube no bolso da túnica.',{marca:'ave-guardada'})],{todas:['ave-madeira','viu-ritual']});
  cena(15,3,24,13,'Os pecados da Coroa','Tanalasta',
    '“Os sete Ghazneths já tiveram rosto e família. Nalavara escolheu traidores da nossa história para nos atacar. Veja as datas. Ela conhecia nossos livros melhor do que eu.”',[
    a('Identificar os antigos traidores','Ao lado de cada nome, a princesa anotou o mal que voltara a causar.',{marca:'rol-sombras'}),
    b('Copiar os sinais de alerta','Os vigias receberam instruções para reconhecer as sombras.',{marca:'vigias-avisados'})],{marca:'profecia'});
  cena(16,4,2,13,'Mil anos de silêncio','Atlas dos planos',
    'Magos humanos aprisionaram Nalavara fora deste mundo. Durante mais de mil anos, os mapas de Cormyr ganharam estradas e cidades. No mapa da prisão há apenas uma anotação, repetida à margem de cada cópia. “Ainda se ouve a prisioneira.”',[
    a('Estudar os limites da prisão','Um selo só poderia ser refeito nas Sequoias. Seria preciso recuperar o desenho élfico e reservar 35 de arcano.',{marca:'limite-plano'}),
    b('Procurar a primeira passagem para Grodd','A estrada atravessava uma cidade inteira. Havia casas nos dois lados do portão.',{marca:'rua-grodd'})]);
  cena(17,4,6,14,'A Senhora de Grodd','Tradução de um caderno escolar',
    'Na primeira folha, a letra de uma criança. “A Senhora ensinou minha avó a contar os sacos de trigo.” Na última, a mesma mão adulta. “Hoje contei os filhos que devo entregar à Primeira Legião.”',[
    a('Fazer circular o relato entre os oficiais','Dois intérpretes pediram para acompanhar as negociações.',{marca:'caderno-grodd',casa:{grodd:3}}),
    b('Proteger a autoria do caderno','O nome da família ficou sob a guarda dos intérpretes.',{marca:'autor-protegido'})]);
  cena(18,4,11,15,'A cidade que morreu','Inventário dos poços',
    'A peste levou primeiro os carregadores de água. Depois os coveiros. Na última semana, a lista de mortos passou a ser escrita por uma garra no chão da praça. A chuva nunca chegava àquele lugar.',[
    a('Enviar remédios aos descendentes dos sobreviventes','Uma delegação trouxe em troca o desenho do selo que fechava o portão.',{remedio:-3,marca:'circulo-elfo',casa:{grodd:3}}),
    b('Copiar os nomes da praça','Os copistas passaram a noite tentando distinguir os traços menores.',{marca:'nomes-praca'})],{marca:['caderno-grodd','rua-grodd','espelho-irta']});
  cena(19,4,15,15,'Os filhos da vingança','O espelho de Irta',
    '“Minha mãe dizia que os homens mataram o amado da Senhora. A mãe dela também dizia.” Irta segura a mão do filho. “Eu acredito. Só queria saber por que o meu menino tinha de morrer por isso.”',[
    a('Pedir autorização para citar Irta','Ela autorizou a leitura sem os nomes dos filhos.',{marca:'palavra-irta'}),
    b('Fechar o vidro e guardar segredo','Do outro lado, uma pequena mão acenou antes de o vidro escurecer.',{marca:'silencio-irta'})],{marca:'espelho-irta'});
  cena(20,4,19,13,'O erro do mago real','Notas de Vangerdahast',
    '“Reconheço minha assinatura no feitiço. Quando tentei sair da prisão, dei força à magia que ligava os mundos. Nalavara encontrou uma passagem onde eu procurava uma saída.”',[
    a('Pedir o contrafeitiço','Os magos copiaram o círculo. Com o limite da prisão e 35 de arcano, será possível refazer o selo na Caçada.',{marca:'circulo-elfo'}),
    b('Mandar conferir os portais menores','As patrulhas encontraram duas inscrições invertidas.',{marca:'portais-menores',arcano:3})],{marca:'mago-salvo'});
  cena(21,5,2,16,'O preço da verdade','Um bilhete do rei',
    '“Disseram-me que o nome de Lorelei passou a ser lido nas praças. Peço-lhe que mande ler também os nomes dos mortos desta guerra. Comece pelas aldeias que não têm mais quem os leia.”',[
    a('Enviar arautos às aldeias','Em cada praça, alguém acrescentou um nome à lista.',{marca:'arautos',ouro:-20,legit:2}),
    b('Reunir as listas no quartel','As listas foram costuradas num só volume.',{marca:'volume-mortos'})],{marca:'leu-pagina'});
  cena(22,5,3,16,'A consciência de um rei','Azoun IV',
    'Azoun afasta o prato. “Quantas mães em Grodd pronunciam hoje o meu nome como Lorelei pronunciava o de meu antepassado? Se ela voltar a atacar, darei a ordem de matá-la. Até lá quero ouvir seu conselho.”',[
    a('Pedir que reconheça a dívida da Coroa','O rei tirou o sinete. “Nesse caso, terei de falar com ela de rosto descoberto.”',{marca:'rei-divida'}),
    b('Lembrar o dever com os vivos','“Então deixe uma passagem para os que quiserem depor as armas.”',{marca:'rei-vivos'})]);
  cena(23,5,6,12,'Aquilo que restou','Clareira das Sequoias',
    'Uma voz atravessa o sonho dos sentinelas. “Lembro o rosto dele. Já não consigo lembrar sua risada.” Sobre o mapa, a marca redonda de uma aliança aquece a cera.',[
    a('Contar a história da casa junto ao riacho','“Ele acabou fazendo seis degraus”, responde a voz. Pela manhã, a cera está fria.',{marca:'lembranca-riacho'}),
    b('Perguntar pelos que perderam suas casas','A voz se cala. Do lado de fora começa a chover.',{marca:'lembrou-aldeias'})],{marca:['desenho-casa','carta-cofre']});
  cena(24,5,8,9,'A última volta do selo','Círculo dos intérpretes',
    'O desenho da prisão cabe sobre o mapa das Sequoias. “Se completarmos a volta, ela ficará sozinha outra vez. Quem responderá quando alguém tornar a abrir a porta?”',[
    a('Preparar a contenção para a Caçada','Os magos separaram os instrumentos. A decisão final ainda cabe a você.',{marca:'selo-pronto'}),
    b('Deixar o círculo incompleto','O mestre recolheu o giz. Restam a palavra e as armas.',{marca:'recusou-selo'})],{todas:['limite-plano','circulo-elfo']});

  CAMPANHAS.parte('guerra-dos-goblins',{FRENTE:{CARTAS:cartas},ajustar(D){
    const F=D.FRENTE, C=F.CARTAS;
    F.SEQUOIAS = Object.keys(cartas);
    F.ATOS[3].resumo='A dragoa nasceu elfa. Lorelei Alavara jurou vingança quando homens da Coroa mataram seu noivo, Thatoryl Elian. A Alta Magia salvou sua vida e deu a ela a forma de Nalavara. Agora a guerra alcança os filhos de quem nem sequer havia nascido.';
    C.sequoias.opcoes[0].texto='Lorelei Alavara e Thatoryl Elian prometeram casar-se aqui. Entre as letras, o entalhe de dois anzóis. Nos arquivos de Suzail, a página seguinte ao registro foi arrancada.';
    C.sequoias.opcoes[1].texto+=' Sob a pedra havia dois anzóis de bronze, unidos pela mesma linha.';
    C.arquivo.texto=C.arquivo.texto.replace('No alto da folha','No verso, o selo da Coroa confirma o que os depoimentos sozinhos não provavam. No alto da folha');
    F.PISTAS['rei-antigo'].texto='Thatoryl Elian morreu durante uma caçada da Coroa. Sua noiva, a maga élfica Lorelei Alavara, jurou vingança. Anos depois, um ritual de Alta Magia salvou sua vida e a transformou em Nalavara.';
    for(const id of ['cacada','cacada2']) C[id].opcoes.push({
      id:'conter',se:{marca:'selo-pronto'},rotulo:'Fechar a segunda prisão',nota:'Nalavara será banida viva. As legiões ainda podem lutar.',
      ef:{arcano:-35,marca:['op-prisao','op'],frente:{sequoias:false,porta:false},agenda:{carta:'desfecho',em:0}},
      texto:'Os magos fecham o círculo. Por um instante, a sombra que fica na relva tem a forma de uma mulher. “Quanto tempo, desta vez?” O último traço de giz apaga a voz.'});
    F.FINAIS.principais.splice(1,0,{id:'prisao',nome:'A Segunda Prisão',arte:arte(13),venceu:true,quando:{marca:'op-prisao',rota:['vitoria','tempo']},
      texto:'No primeiro inverno, Azoun enviou guardas para vigiar o círculo. No segundo, mandou construir uma casa para eles. No terceiro, chegou a primeira pergunta de um menino nascido ali.\n\n“Pai, quem está cantando debaixo das árvores?”'});
    F.FINAIS.ecos.push({id:'memoria-sequoias',titulo:'A memória das Sequoias',quando:{marca:['viu-ritual','guardou-pagina','queimou-pagina']},texto:[
      {se:{marca:'queimou-pagina'},texto:'No lugar da folha destruída, os copistas encontraram apenas o desenho de um anel marcado na página seguinte.'},
      {se:{marca:'op-prisao'},texto:'O livro de guarda registra o nome da prisioneira, Lorelei Alavara. A coluna reservada ao dia de soltura ficou vazia.'},
      {se:{marca:'op-nome'},texto:'A primeira muda junto ao memorial recebeu uma placa com o nome de Thatoryl Elian.'},
      {se:{marca:'op-dragoa'},texto:'Ao lado do registro da batalha, Tanalasta acrescentou os dois nomes da morta. Lorelei Alavara. Nalavara.'},
      {se:{marca:'op-paz'},texto:'Os filhos de Grodd ainda aprendem a história de Lorelei. Podem escolher se querem servir nas legiões.'},
      'Os sobreviventes levaram consigo a história da elfa que perdera o noivo e fizera um reino inteiro pagar por ele.']});
  }});
})();
