# Como criar uma campanha

O jogo tem duas partes. O **núcleo** (pasta `js/`) tem as regras, as telas, o exército de Cormyr e um bestiário comum. Cada **campanha** é uma pasta em `campanhas/`, só com dados: lugares, criaturas, generais, cartas, cenas e arte. Para fazer Helmlands, ninguém mexe em `js/`.

Há dois modelos para copiar:

- `testes/campanhas/helmlands-exemplo/`: o menor pacote que se joga do começo ao fim. Comece por ele.
- `campanhas/marcha-de-ferro/`: uma campanha completa, com todas as mecânicas ligadas.

## O que é comum e o que é local

| Assunto | Comum (vale para todas) | Local (só da campanha) |
|---|---|---|
| Exército de Cormyr | 9 tropas, com números, figura e som | mudar nome, texto ou número; tirar uma tropa |
| Inimigos | Goblins, Arqueiros Orcs, Cavaleiros de Worg, Saqueadores Orcs, Wyverns, Magos Zhentarim, Gigantes, Hobgoblins, Ogros, Trolls, Gárgulas | criaturas novas e chefes |
| Traços de combate | os 21 que o motor conhece | traços novos, por dados ou por código |
| Generais | níveis, vagas e 12 poderes | quem são, quais 4 poderes usam, melhorias |
| Obras, dificuldades, regras | tudo | qualquer valor, um por um |
| Mapa | o do reino, com as regiões | o da campanha: pintura, lugares, estradas |
| História | a fila de cenas, cartas, atos, falas | todos os textos |
| Mecânicas opcionais | o código das sete | quais ligar, e com que números |
| Calendário | os 12 meses de Harptos | mês e ano do começo, festas |
| Conquistas | as de todo jogador | as da campanha |
| Frases da interface | uma versão neutra de cada uma | a versão com o sabor da história |
| Salvamentos | 4 vagas por campanha, resumo na lista | converter salvamento antigo, se preciso |

**Quem manda.** Os dados se juntam em camadas, e a de cima vence:

1. o comum: `js/comum.js` (números e arte) e `js/comum-textos.js` (frases);
2. os arquivos do pacote, na ordem de `arquivos` no manifesto: o último manda;
3. a função `ajustar(D)` do pacote, para o que não cabe em dados.

**Como se juntam.** Objeto junta chave por chave: só escreva o que muda. Lista de objetos junta item a item, na mesma ordem. Lista simples e número são trocados. `null` tira uma peça comum (`EDIFICIOS: { grifos: null }`). `GATILHOS`, `RUMORES`, `CONQUISTAS` e `CREDITOS` somam: os da campanha entram depois dos comuns.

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
  situacao: 'disponivel',         // ou 'em-breve', que mostra só o convite
  convite: 'Frase da região enquanto ela está fechada.',
  arquivos: ['mapa.js', 'textos.js', 'dados.js', 'arte.js']
});
```

Depois, uma linha em `campanhas/indice.js`: `'campanhas/helmlands'`. O nome da campanha aparece só na tela de escolha, nunca na capa.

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

### 5. A história
- `ATOS`: o ato 1 termina quando cai o `chefe: 1`, e assim por diante. Cada ato pode ter `entrada`, `virada`, `antesChefe` e `saida`. `aoVencer: { segundo: true }` traz o segundo exército.
- `CARTAS`: toda carta precisa de uma opção que não cobre Ouro, Material, Favor nem tropa. `classe` diz quando sai: `imediata` ao tomar um lugar; as outras, pela ordem de `ORDEM_CARTAS`. As classes e o intervalo entre elas são da campanha: `MECANICA.cartas.classes = [['fio', 2], ['encontro', 1]]`.
- `marca` numa opção guarda a escolha. Outra carta, cena ou conquista a lê (`se`, `ecoMarca`, `quando.marca`, `quando.semMarca`).
- `GATILHOS`: quem fala e quando. `{ quando: 'tomado', no: 3, fala: ['pessoa', 'fala'] }`.
- `RUMORES`: um por mês, sem repetir. `CALENDARIO.festas`: `{ mes, nome, texto, ef }`.
- `NARRADOR`: quem conta a história na tela de derrota.

### 6. Criaturas únicas
Só chegam por carta, nunca se recrutam, não ocupam vaga e não voltam depois de cair. A ficha inteira mora em `UNICAS`, com `n` (quantos chegam), `chegada`, `morte` (a cena da perda), `vivo` e `morto` (as frases do livro no fim). Na carta: `unidadeUnica: 'id'`.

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

### 10. Conquistas
`CONQUISTAS: [{ id, nome, texto, icone, escopo: 'helmlands', todos: [{ campo, op, valor }] }]`. Os campos são os de `C.resumoFinal(c)`, mais `campanhas`, `vitoriasPorDif` e `geraisVencedores`, que vêm da conta. `op`: `=`, `!=`, `>=`, `<=`, `tem`, `naoTem`.

## Lugares já reservados

| Para | Onde entra | Já funciona |
|---|---|---|
| Decreto como documento | `DECRETOS[id]`: `arte`, `documento`, `assina` (pessoa) | os campos passam; a tela ainda não os mostra |
| Voz de quem defende a opção, costume, faixa | `CARTAS`: `faixa`, `costume`; opção: `voz`, `volta` | chegam à tela por `C.lerCarta`; falta desenhar |
| Conta do jogador (`js/conta.js`) | `JOGO.ouvir('fim' ou 'salvar', f)`, `JOGO.exportar()`, `JOGO.importar(l)` | sim |

## Quando uma campanha publicada muda
Texto e número podem mudar à vontade. Se mudar a quantidade de lugares ou tirar carta, tropa ou marca, suba `versao` no manifesto. Salvamento da versão antiga só abre se o pacote tiver `migrar(c, versaoAntiga)`, que devolve o estado convertido.
