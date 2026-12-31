# Como criar uma campanha

> **Antes de tudo: é um jogo só.** Aventura nova usa a mesma tela, os mesmos botões e as mesmas cores. O padrão está em [PADRAO-VISUAL.md](PADRAO-VISUAL.md) e é conferido por `node testes/padrao.js`.

O jogo tem duas partes. O **núcleo** (pasta `js/`) tem as regras, as telas, o exército de Cormyr e um bestiário comum. Cada **campanha** é uma pasta em `campanhas/`, só com dados: lugares, criaturas, generais, cartas, cenas e arte. Para fazer Helmlands, ninguém mexe em `js/`.

Há dois modelos para copiar:

- `testes/campanhas/helmlands-exemplo/`: o menor pacote que se joga do começo ao fim. Comece por ele.
- `campanhas/marcha-de-ferro/`: uma campanha completa, com todas as mecânicas ligadas.

## O que é comum e o que é local

| Assunto | Comum (vale para todas) | Local (só da campanha) |
|---|---|---|
| Exército de Cormyr | 9 tropas, com números, figura e som | mudar nome, texto ou número; tirar uma tropa |
| Inimigos | Goblins, Arqueiros Orcs, Cavaleiros de Worg, Saqueadores Orcs, Wyverns, Magos Zhentarim, Gigantes, Hobgoblins, Ogros, Trolls, Gárgulas | criaturas novas e chefes |
| Traços de combate | os 37 que o motor conhece, 15 deles de criaturas únicas | traços novos, por dados ou por código |
| Generais | níveis, vagas e 12 poderes | quem são, quais 4 poderes usam, melhorias |
| Obras, dificuldades, regras | tudo | qualquer valor, um por um |
| Mapa | o do reino, com as regiões | o da campanha: pintura, lugares, estradas |
| História | a fila de cenas, cartas, atos, falas | todos os textos |
| Mecânicas opcionais | o código das oito | quais ligar, e com que números |
| Eventos | sorteio, ordem, intervalo, regra de tom, condições, efeitos | as cartas e quais entram no sorteio |
| Calendário | os 12 meses de Harptos e as 7 festas de Faerûn | mês e ano do começo, a frase de cada festa, dias menores, boatos |
| Conquistas | as de todo jogador | as da campanha |
| Frases da interface | uma versão neutra de cada uma | a versão com o sabor da história |
| Salvamentos | 4 vagas por campanha, resumo na lista | converter salvamento antigo, se preciso |

**Quem manda.** Os dados se juntam em camadas, e a de cima vence:

1. o comum: `js/comum.js` (números e arte) e `js/comum-textos.js` (frases);
2. os arquivos do pacote, na ordem de `arquivos` no manifesto: o último manda;
3. a função `ajustar(D)` do pacote, para o que não cabe em dados.

**Como se juntam.** Objeto junta chave por chave: só escreva o que muda. Lista de objetos junta item a item, na mesma ordem. Lista simples e número são trocados. `null` tira uma peça comum (`EDIFICIOS: { grifos: null }`). `GATILHOS`, `RUMORES`, `VOZES`, `CONQUISTAS` e `CREDITOS` somam: os da campanha entram depois dos comuns.

## Passo a passo

### 1. A pasta e o manifesto
Crie `campanhas/helmlands/manifesto.js`. O nome da pasta é o id, e ele nunca muda, porque os salvamentos o usam.

```js
CAMPANHAS.manifesto({
  id: 'helmlands', versao: 1,
  nome: 'Nome da Campanha',
  regiao: 'helmlands',            // região do mapa do reino, em js/comum-textos.js
  era: 'Cormyr, 1480 DR', anos: '1480 a 1483 DR',
  resumo: 'Uma frase para a tela de escolha.',
  historia: 'Um parágrafo a mais, se quiser.',
  texto: 'O parágrafo da escolha, com gosto da história.', fatos: ['Dois anos de estrada', '9 lugares'],
  etiqueta: 'Nova',               // opcional: caixinha vermelha embaixo da campanha (a Marcha usa 'Tutorial')
  botao: 'Iniciar campanha',      // opcional: é o texto padrão do botão roxo
  dificuldade: 'veterano',        // opcional: a que vem marcada na escolha do general
  situacao: 'disponivel',         // ou 'em-breve', que mostra só o convite
  convite: 'Frase da região enquanto ela está fechada.',
  arquivos: ['mapa.js', 'textos.js', 'dados.js', 'arte.js'],
  conta: 'conquistas.js'          // se houver: conquistas da campanha, lidas já no título
});
```

Depois, uma linha em `campanhas/indice.js`: `'campanhas/helmlands'`. O nome da campanha aparece só na tela de escolha, nunca na capa. Nessa tela, clicar na região só mostra o texto ao lado; a campanha abre pelo botão roxo. Isso vale para todas e não precisa ser configurado.

### 2. O mapa
`NOS` é a lista de lugares. O primeiro é a base (`tipo: 'capital'`). O que tiver o maior `chefe` encerra a campanha.

```js
NOS: [
  { nome: 'A base', tipo: 'capital', regiao: 0, casa: 'casa-que-recebe', texto: '...' },
  { nome: 'O moinho', tipo: 'vila', regiao: 1, artigo: 'o', marco: 'moinho',
    guarnicao: [['ras', 14]], saque: { ouro: 100 }, renda: { ouro: 25 }, texto: '...', depois: '...' }
],
ESTRADAS: [[0, 1], [1, 2]]
```

`GEO` diz onde cada um fica no desenho: `nos: [{ x, y, area: [rx, ry], centro: [x, y], rotulo }]`, em % do mapa. Sem desenho de estrada, ela sai reta, e já dá para jogar. A pintura vai em `MAPA: { imagem, antes, sombra }`.

### 3. As criaturas
Use as comuns pelo código (`ras`, `cus`, `mas`, `car`, `asa`, `sus`, `col`, `mid`, `ogr`, `tro`, `gar`) e crie as suas em `UNIDADES`. O código novo é livre. `ouro` é o valor de ameaça: é por ele que o jogo mede a força.

Um **traço novo** que só multiplica dano não pede código:

```js
TRACOS: { seco: { nome: 'Osso Seco', texto: 'Sofre 40% menos dano de tiros.',
  regra: { lado: 'sofre', modo: 'tiro', mult: 0.6 } } }
```

`lado`: `ataca` ou `sofre`. `modo`: `tiro` ou `perto`. `contra`: `{ voa: true }`, `{ tiro: true }`, `{ chefe: true }`, `{ tribo: true }` ou `{ tipos: ['cav'] }`. `daRodada` e `ateRodada` limitam no tempo. Para o resto, um arquivo do pacote chama `MECANICAS.traco(id, ganchos)`; a lista de ganchos está em `js/mecanicas.js`.

**Chefe que voa** (`gigante: true, voa: true`): chega pelo alto e cai com raio. Para trocar por fogo, `bravo: { efeitos: ['labareda', 'labareda'], som: 'fogo', estrondo: 'explosao' }`.

### 4. Os generais
De um a três, cada um com quatro dos doze poderes, uma passiva e cinco pares de melhoria. A `casa` tem de existir em `CASAS`.

Mudar os números de um poder é só dado (`PODERES`). **Poder de general que não existe ainda pede código** em `js/batalha.js`: o efeito em `usarPoder`, o número em `valorPoder` e a escolha do computador em `decidirPoder`. É a única peça de campanha que não entra pelo pacote.

### 5. A história
- `ATOS`: o ato 1 termina quando cai o `chefe: 1`, e assim por diante. Cada ato pode ter `entrada`, `virada`, `antesChefe` e `saida`. `aoVencer: { segundo: true }` traz o segundo exército.
- `CARTAS`: toda carta precisa de uma opção que não cobre Ouro, Material, Favor nem tropa. `classe` diz quando sai: `imediata` ao tomar um lugar; as outras, pela ordem de `ORDEM_CARTAS`. As classes e o intervalo entre elas são da campanha: `MECANICA.cartas.classes = [['fio', 2], ['encontro', 1]]`.
- `marca` numa opção guarda a escolha. Outra carta, cena ou conquista a lê (`se`, `ecoMarca`, `quando.marca`, `quando.semMarca`).
- `GATILHOS`: quem fala e quando. `{ quando: 'tomado', no: 3, fala: ['pessoa', 'fala'] }`.
- **Fala da tela conforme a escolha:** `se`, `falaSe` e `ecoMarca` trocam o texto. `mais: { marca: 'linha' }` acrescenta uma linha no fim da tela; `maisTodas: { marcas, texto }` entra no lugar delas quando todas existem. `EPILOGOS.ecos: { marca: 'linha' }` faz o mesmo no livro do fim.
- `margem` e `margemAssina`: a nota à mão numa tela, e quem a escreveu.
- `NARRADOR`: quem conta a história na tela de derrota.

**Condições.** `quando` é igual em carta, boato, festa, dia menor, voz e estrofe. Tudo o que estiver escrito tem de valer:

| Chave | Vale quando |
|---|---|
| `ato`, `mes`, `estacao` | é um destes (um só ou lista) |
| `ano` | já é este ano ou depois |
| `depois`, `antes` | o lugar já foi tomado, ou ainda não |
| `marca`, `semMarca` | existe uma delas; não existe nenhuma |
| `cartaAntes`, `mesesDepois: { carta, n }` | a carta já saiu; saiu há `n` meses ou mais |
| `valas`, `baixas`, `unica`, `venceu` | já se cavou tanto; alguém morreu; há criatura única viva; a campanha foi vencida |
| `moral`, `decreto`, `exercitoEm` | a faixa de moral, o decreto em vigor, um exército naquele lugar |

**Efeitos de uma opção.** Em `ef`: `ouro`, `material`, `graca`, `moral`, `tropas`, `xp` e os outros que o validador lista. Fora dele: `marca`, `unidadeUnica: 'id'`, `sorteio` e `guarnicaoInimiga: { no, tropas }` ou `{ no, pct }`, que reforça ou enfraquece um lugar que ainda não é nosso.

**Só para a tela:** na carta, `faixa` (a fita do alto) e `costume` (a linha do pé); na opção, `voz: { quem, texto }` (quem a defende) e `volta` (quando a escolha volta).

**Carta que ninguém pode pagar.** O validador recusa carta sem uma opção livre. Se mesmo assim todas ficarem fechadas numa partida, o motor abre a que falta menos: uma carta nunca trava a campanha.

**Eventos.** Ligue `MECANICA.encontros` e dê `classe: 'encontro'` às cartas:

```js
MECANICA: { encontros: {
  garantidas: ['a'],                          // saem sempre
  comeco: ['b', 'c'],                         // ato I, nesta ordem
  sorteio: { 2: { quantas: 3, de: ['d', 'e', 'f', 'g'] } },
  continuacoes: ['b2'],                       // o fim de uma história começada
  intervalo: { 1: 1, 2: 2 },                  // meses entre cartas, por ato
  maximoUnicas: 5, umPorAto: [['e', 'f']]
} }
```

O sorteio sai da semente, fica no salvamento e não mexe nas batalhas. Carta com `comica: true` nunca sai logo depois de outra. Carta com `quando.mes` passa na frente no mês certo. `PORTAS[n].antes` solta, antes de uma porta, o que ainda faltava contar.

**A faixa do mês.** Uma linha por mês, sem parar o jogo, na ordem festa, dia menor, boato:

```js
CALENDARIO: {
  festas: { midwinter: { anos: { 1481: { texto: 'A frase daquele ano.', quando: { depois: 2 } } }, outros: ['A frase dos outros anos.'] } },
  dias: { feira: { nome: 'Dia de Feira', mes: 6, texto: '...' } }
},
RUMORES: [{ tipo: 'boato', texto: '...', quando: { depois: 1 } }]
```

As sete festas de Faerûn já vêm do comum, com mês, efeito e uma frase neutra. `null` tira uma delas.

**Papéis e cor local**, todos opcionais: `DOCUMENTOS[decreto]` (`formula`, `texto`, `dado` com `{mes}` e `{ano}`, `arauto`, `reacao`, `arte`), `CHANCELARIA` (assinatura e conferência), `VITORIA` (`titulo`, `cartao`, `texto`, e as versões `Atraso` para quem passa de `EPILOGOS.fim`), `COSTUME_DO_LUGAR`, `VIDA_HAWKHAR` (a vida na base: `obras`, `estacoes`, `marcas`), `VOZES` (o que a tropa diz) e `CANCAO` (estrofes que chegam com a história).

### 6. Criaturas únicas
Só chegam por carta, nunca se recrutam e não se dividem. A ficha inteira mora em `UNICAS`, com `n` (quantos chegam), `chegada`, `morte` (a cena da perda), `vivo` e `morto` (as frases do livro no fim). Na carta: `unidadeUnica: 'id'`. O motor cuida do resto:

- **Lugar de honra:** a primeira de cada exército não ocupa vaga; da segunda em diante, ocupa. Sem vaga, fica na guarnição, com aviso.
- **Perda:** de um só exemplar, quem cai não volta. Companhia se recupera enquanto sobrar alguém. A perda tira `REGRAS.moralUnica` de moral.
- **Veterana:** cada chefe de região vencido com ela no exército dá +25% de dano e de resistência.
- **Aviso:** `C.riscoDasUnicas(c, cfg)` diz a chance de cada uma não voltar de uma batalha.

Traço que age fora da batalha também existe: `caiu`, `mes` e `segura`, descritos em `js/mecanicas.js`. Meça a sobrevivência com `UNICAS=1 node testes/medir.js 14 medio veterano`: metade ou mais deve chegar ao fim com quem joga com cuidado.

### 7. Mecânicas opcionais
Ligue escrevendo o nome em `MECANICA`. Sem o nome, ela não existe.

| Nome | O que faz | O que pede |
|---|---|---|
| `ponte` | estradas que só abrem depois de um lugar | `PONTE: { estradas, abreComLugar }` |
| `cidadeLivre` | lugar com `livre: true` rende, mas não conta como nosso | nada |
| `ceu` | comboio pode ser atacado na estrada | `doLugar`, `ateOLugar`, `chance`, `perda`, `protecoes` |
| `cerco` | cavar em vez de assaltar a última fortaleza | `deOnde`, `maximo`, `perda`, `moral`, textos em `CERCO` |
| `captura` | uma cena leva soldados do primeiro exército | `primeiro`, `ficam` |
| `contagem` | alguém conta os de pé depois de cada batalha | `pessoa`, textos em `CONTAGEM` |
| `portas` | datas antes das quais a história não passa | `PORTAS` |
| `encontros` | eventos sorteados entre as cartas da história | as listas da parte 5 |

Uma mecânica que não existe ainda entra num arquivo do pacote, com `MECANICAS.registrar(nome, fábrica)`.

### 8. A arte
Imagem que qualquer campanha pode usar vai em `assets/`. A que é só desta vai em `campanhas/helmlands/arte/`, com as mesmas subpastas (`map`, `art`, `portraits`, `casas`, `units`). Em nome repetido, vale a da campanha. Depois:

```
node tools/gerar-assets.js
```

Ele escreve o `arte.js` do pacote. Registre autor e licença em `assets/CREDITS.md`. Todo texto dentro de uma imagem precisa estar em português correto.

### 9. Conferir
```
node tools/validar-campanha.js campanhas/helmlands
```

O validador lê tudo, joga seis partidas sozinho e explica cada erro em português: onde está, o que houve e, quando dá, o nome que você quis escrever. Aviso não impede de jogar; erro impede.

Depois, na tela: `node testes/telas.js campanhas/helmlands` abre cada tela e procura texto quebrado. E `CAMPANHA=helmlands node testes/campanha.js 8` mede a dificuldade.

**Equilíbrio.** Os números moram em `REGRAS` e `DIFICULDADES`; qualquer regra pode mudar numa dificuldade só. Para testar uma ideia antes de escrevê-la: `AJUSTE='{"DIFICULDADES":{"veterano":{"guarnicao":1.4}}}' node testes/medir.js 14 medio,calmo veterano`. O robô `calmo` imita gente: espera, esquece e recolhe o exército. Olhe os dois: o que aperta o `medio` costuma quebrar o `calmo`.

### 10. Conquistas
`CONQUISTAS: [{ id, nome, texto, icone, escopo: 'helmlands', todos: [{ campo, op, valor }] }]`. Os campos são os de `C.resumoFinal(c)`, mais `campanhas`, `vitoriasPorDif` e `geraisVencedores`, que vêm da conta. `node tools/para-a-conta.js helmlands` escreve os nomes e as frases que a conta precisa conhecer. `op`: `=`, `!=`, `>=`, `<=`, `tem`, `naoTem`.

## Lugares já reservados

| Para | Onde entra | Já funciona |
|---|---|---|
| Conta do jogador (`js/conta.js`) | `JOGO.ouvir('fim' ou 'salvar', f)`, `JOGO.exportar()`, `JOGO.importar(l)` | sim |

## Quando uma campanha publicada muda
Texto e número podem mudar à vontade. Se mudar a quantidade de lugares ou tirar carta, tropa ou marca, suba `versao` no manifesto. Salvamento da versão antiga só abre se o pacote tiver `migrar(c, versaoAntiga)`, que devolve o estado convertido.

## Marca compartilhada

O menu, o carregamento e o mapa de campanhas usam o lírio do [kit oficial](identidade-visual.md). Mantenha os brasões das casas, as patentes e os estandartes militares na arte da campanha. Preserve os dez mestres em `assets/marca/`.

## Nome de tropa abre a ficha
Todo nome de tropa escrito com inicial maiúscula vira um atalho para a ficha, em qualquer tela (`marcarNomes`, em `js/ui-base.js`). Quem escreve não precisa marcar nada. Campos que ajudam em `UNIDADES[id]`: `apelidos: ['Dragões Púrpuras']` (outros nomes), `nomeComum: true` (nome que também é palavra comum, como Cachorro: fica de fora), `vemDe: 'arq'` (a ficha compara com a tropa de origem). Chefes nunca abrem ficha no texto. Teste: `node testes/fichas.js`.
