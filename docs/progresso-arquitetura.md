# Progresso da arquitetura modular

Objetivo: núcleo comum separado das campanhas. A Marcha de Ferro vira um pacote em `campanhas/marcha-de-ferro/`; Helmlands entra depois sem mexer no núcleo.

## Regra de segurança
`testes/referencia-marcha.json` guarda o rastro de 99 campanhas de robô (3 perfis, 3 generais, 3 dificuldades), gravado com o código de antes da reforma. `node testes/igual.js` joga de novo e compara lance por lance. Nenhum passo vale se isso falhar.

## Passos
- [x] 0. Gravar a referência.
- [x] 1. `js/registro.js` (junta comum e campanha), `js/comum.js`, `js/comum-textos.js`, pacote da Marcha. Feito: 3.174 valores conferidos, iguais; saíram só `INTERFACE` e `mundoAno`, que ninguém mais lê.
- [x] 2. Motores viram fábricas: `batalha.js` e `campanha.js` recebem os dados e servem a qualquer campanha.
- [x] 3. Mecânicas da história viram módulos em `js/mecanicas.js`, ligados pelo pacote. Feito: 99 de 99 campanhas idênticas (86.305 lances) depois dos passos 1 a 3.
- [x] 4. Carregador no navegador (`js/carregador.js`), telas de título e de mundo pelos manifestos, salvamento com campanha e versão. Jogado por clique até o mês 9 sem erro de console. Junto: capa só com o nome do jogo; `[object ...]` do livro inteiro corrigido.
- [x] 5. Validador (`tools/validar-campanha.js`), campanha de exemplo (`testes/campanhas/helmlands-exemplo`), `C.resumoFinal(c)`, `C.conquistas(c, conta)`, criatura única, festa, boato, traço por dados e por código. `testes/pacotes.js`: 42 de 42. Salvamento real feito pelo código antigo abre e segue igual lance por lance.
- [x] 6. `docs/COMO-CRIAR-CAMPANHA.md`. `node testes/tudo.js`: 12 de 12. `node testes/igual.js tudo`: 99 de 99 (conferir de novo no fim).
- [x] 7. Etapa separada, muda comportamento. Defeitos do testador 1, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15 e 17, e aviso de tropa sem vaga que vai para a base. `testes/defeitos.js` (14 casos, 12 falhavam antes) e `testes/cliques.js` (16 casos no navegador).
- [x] 8. Números de equilíbrio: feitos na rodada seguinte, abaixo.

## As duas provas de que a estrutura não mudou o jogo
1. Dados: 3.174 valores montados iguais aos antigos, na mesma ordem. Saíram `INTERFACE` e `mundoAno`, que ninguém lê.
2. Partidas: 99 de 99 campanhas idênticas ao código antigo, 86.305 lances (estado inteiro, eventos de cada golpe, resultado de cada batalha), depois da etapa 6 e antes da 7. Um salvamento real feito pelo código antigo abriu e seguiu igual até o fim.

## Por que a referência foi regravada na etapa 7
As correções 1, 4 e 5 mudam o que acontece quando uma incursão nasce no lugar que está sendo tomado e quando o lugar de trás caiu. Das 99 campanhas, 40 continuaram idênticas à antiga; as outras divergem a partir do primeiro caso desses. O equilíbrio não se mexeu (robô médio, 36 campanhas por dificuldade): Recruta 100% e 100%, Veterano 92% e 94%, Implacável 75% e 75%, antes e depois.

## Para quem integra: onde foi parar cada coisa
| Antes | Agora |
|---|---|
| `js/dados.js`: tropas comuns, poderes, obras, dificuldades, regras | `js/comum.js` |
| `js/dados.js`: dragão, rei, generais, regiões, pessoas, falas na carta, marcos, arte da campanha | `campanhas/marcha-de-ferro/dados.js` |
| `js/dados.js`: a junção | `js/registro.js`, `montar` |
| `js/dados-marcha.js` | `campanhas/marcha-de-ferro/textos.js`, por `node tools/gerar-marcha.js` |
| `js/dados-mapa.js` | `campanhas/marcha-de-ferro/mapa.js` e `js/mundo.js`, por `node tools/gerar-mapa.js` |
| `FOCOS` de `js/ui-carta.js` | `FOCOS` no pacote; os de quadros comuns, em `js/comum.js` |
| `SONS` e `PEDRAS` de `js/ui-batalha.js` | `som: [golpe, voz]` na tropa, `SONS` e `PEDRAS` em `js/comum.js` |
| falas escritas no motor (`falar(c, 'olivier', ...)`) | `GATILHOS` no pacote |
| ponte, comboio, cerco, captura, contagem e portas em `js/campanha.js` | `js/mecanicas.js` |
| `require('../js/dados.js')` nos testes | `const { D, B, C } = require('./apoio.js')`; robô: `require('./robo.js')(J)` |

Depois de juntar arte ou texto: `node tools/gerar-marcha.js && node tools/gerar-assets.js && node tools/validar-campanha.js`.

- **Eventos novos** (`docs/roteiro/eventos-v2.js`): as cartas entram em `CARTAS` com classe `encontro`; ligar com `MECANICA.cartas.classes = [['porta', 1], ['fio', 2], ['encontro', 1], ['solta', 4]]` e a ordem em `ORDEM_CARTAS.encontro`. O motor já entende `quando.mes`, `mesesDepois`, `semMarca` e `unidadeUnica`. `UNICAS` entra como está. Faltam `guarnicaoInimiga` e os traços das únicas: quem só multiplica vai em `regra`, o resto em `MECANICAS.traco`.
- **Ensaio feito:** os 34 eventos e as 15 únicas do rascunho entraram no motor como estão, em 12 campanhas de robô: 11 vitórias, nenhum erro, 35 cartas por campanha. Achado: de 51 únicas recebidas, 50 morreram antes do fim. Sem enfermaria e sem o traço próprio, elas não aguentam; precisa de ajuste antes de publicar.
- **Pessoas e conta:** `PESSOAS_NOVAS` soma em `PESSOAS`. `js/conta.js` escuta `JOGO.ouvir('fim' | 'salvar' | 'novo' | 'apagar' | 'campanha', f)`; em `'fim'` chegam `resumo` e `conquistas`.
- **Mudou uma regra de propósito?** `node testes/igual.js gravar` e o motivo aqui.

## O que ainda está preso à Marcha
- `CONTAGEM.semHolt` é nome de chave, porque também está dentro dos salvamentos.
- As classes de CSS `c1522` e `p1522` são só nome de estilo.
- As imagens da Marcha continuam em `assets/`, junto com as comuns. Mudar é mecânico (mover para `campanhas/marcha-de-ferro/arte/` e gerar), mas a equipe de arte está mexendo nelas agora.
- A IA de batalha conhece os doze poderes pelo nome: poder novo ainda pede código em `js/batalha.js`.
- O cerco vale só para a última fortaleza.

## O que falta (etapa 8)
Itens 1, 3, 4, 5 e 14 de decisões do coordenador (revide só com traço, rampa de incursões, moral com peso, renda no ato III) e o ritmo lento da campanha do dono. Todos cabem em `js/comum.js` (`REGRAS`, `DIFICULDADES`, `tracos`) ou no pacote, menos o revide, que mora em `revida()` e `golpear()` de `js/batalha.js`.

# Rodada de motor e conteúdo
Medidor: `node testes/medir.js 14 medio,calmo` (14 por general, 42 por dificuldade). O robô `calmo` imita quem joga devagar: espera vantagem grande, perde um mês em cada três sem dar ordem, esquece decretos. No Veterano ele matava o dragão em Marpenoth de 1459, perto do que aconteceu com o autor do pedido (1460). Medidas em `docs/medidas-equilibrio.md`.

- [x] A. Contra-ataque só com traço. `inabalavel` (Anões) revida sempre; `revide` (dragão e rei) uma vez por rodada; Parede de Lanças continua golpeando antes de quem anda. Bote do Worg perdeu metade do sentido e ganhou +25% de dano nas duas primeiras rodadas. O fogo dos magos passa por Couro Grosso e Escudos Altos, como a ajuda já dizia. Guarnições 1,35 e 1,4, exaustão da 7ª rodada.
- [x] B. Equilíbrio e ritmo (os números finais saem depois de C e D, porque os eventos também pesam).
  - Moral em `REGRAS.faixasMoral` (39, 69), Ouro -15% e +10%, volta para 45. Renda nova nos atos I, II e III. Ordem de Ferro a 8, Neidlig +20%, rei com 1.400 de vida. Três cartas com opção dominada corrigidas.
  - Decretos: Mesa Posta +3; Turno -30% e um mês a menos; Feira +40%; Água de Halfhap +15% e ferido só 1 mês; Vigília +2 de Defesa; Correio dá 300 de Ouro em recrutas na hora. Efeitos novos no comum: `obraMeses`, `ferido`, `comboio`, `incursao`, `perdaMoral` e `ef` (na hora).
  - **O ritmo lento era falta de recruta, não de Ouro.** O jogador calmo chegava ao mês 43 com 10 mil de Ouro parado, esperando a leva de seis em seis meses. Agora chegam voluntários todo mês (`REGRAS.voluntariosMes`, 12% da leva). O dragão do calmo caiu de 6/1459 para 12/1457.
  - Qualquer número lido por `regra(c, nome)` pode mudar por dificuldade.
  - `AJUSTE='{...}' node testes/medir.js` mede uma ideia antes de escrevê-la nos dados.
- Junção com arte e textos: mudaram só frases (assinaturas por extenso). Provado com 27 campanhas idênticas antes e depois dela, sem olhar o texto. O rastro agora ignora texto, e a referência foi regravada depois da etapa A, antes do equilíbrio.
- [x] C. Eventos. Tudo o que eles trouxeram de novo está no comum e no guia; o pacote só tem dados, em `campanhas/marcha-de-ferro/eventos.js`, gerado por `node tools/gerar-eventos.js` a partir de `docs/roteiro/eventos-v2.js`.
  - Mecânica `encontros` (sorteio pela semente, garantidas, continuações, intervalo por ato, um do trio por ato). Regra de tom: carta `comica` nunca sai depois de outra, e as cômicas antigas (`cobrador`, `piada`, `brinde`) contam.
  - Condições iguais para carta, boato, festa, dia, voz e estrofe (`serve`, em `js/campanha.js`). Efeito `guarnicaoInimiga`. Linhas a mais em telas e no livro. Faixa do mês.
  - Rede de segurança: se nenhuma opção de uma carta cabe no bolso, abre a que falta menos. Caso em `testes/regras.js`.
  - Três garantidas tinham de sair mesmo para quem corre: o golem sai antes da porta do dragão e a pedra antes da de Startop (`PORTAS[n].antes`).
  - Pintura refeita e aprovada: escrever a chave da carta em `APROVADAS`, em `tools/gerar-eventos.js`, e gerar de novo.
- [x] D. As quinze únicas: traços por código em `js/mecanicas.js`, lugar de honra, companhia que se recupera, veterana (+25% por chefe), moral -5 na perda, Bilhete e Tum com regra própria, aviso de perigo (`C.riscoDasUnicas`). Golem com 440 de vida em vez de 360 (`dados.js`), para passar da metade.
- [x] E. Vitória, Fragmento, notas de margem e painel no pacote; `testes/conta.js` confere o contrato com a conta; `tools/para-a-conta.js` escreve o que falta nela.

## Por que a referência foi regravada no fim desta rodada
As 99 campanhas mudaram, de propósito: contra-ataque só com traço, recrutas todo mês, moral com peso, rendas, incursões, 34 eventos, 15 únicas e festas. O salvamento feito pelo código antigo (`testes/salvamento-antigo.json`) continua o mesmo e continua abrindo; só o desfecho esperado dele foi regravado, porque daí em diante valem as regras novas.

## Prova das duas frentes juntas
Numa cópia com a interface nova, este motor e sem `js/ui-provisorio.js`: 187 telas da Marcha e 55 do exemplo sem problema, 16 de 16 cliques, e duas campanhas inteiras no Recruta jogadas até a vitória (por clique em 1280x720, por toque em 390x844; 14 lugares, 0 erros de console). Achado: a mesa dos decretos não comporta dez decretos em 1280x720 (`docs/pedidos-entre-frentes.md`, item 13).

## O que continua aberto
- Pinturas refeitas: todas ligadas (`APROVADAS` em `tools/gerar-eventos.js`, que agora confere se o arquivo existe e vale também para decreto).
- A conta do site ainda não tem os nomes das únicas nem as frases dos eventos: `node tools/para-a-conta.js`.
- Implacável é quase impossível para quem joga como o robô calmo (0 de 42), antes e depois desta rodada.

- **Implacável suavizado (voto do designer):** `incursaoMede` 1,65 para 1,5 e `milicia` 0,15 para 0,3. Médio de cerca de 55% para 80% de vitórias, calmo de 0% para cerca de 10%. Referência regravada: só as campanhas do Implacável mudaram (16 de 25 idênticas antes de gravar).
- **Guia do tutorial, segunda parte:** incursão, segundo exército, decreto e pedido, uma dica na primeira vez de cada um (`TARDIAS` em `js/ui-guia.js`). A dificuldade que vem marcada mora no manifesto (`dificuldade`).

## A Marcha de Ferro • 30/12/2026

A patrulha de Holt é independente dos esquadrões. A captura preserva a moral prevista e deixa de retirar até doze combatentes. A emenda traz os onze guardas ao posto sem recrutar lanceiros. A opção `captura.patrulha` só vale para a Marcha. Partidas antigas mantêm os efetivos gravados, pois o formato antigo não registrava quais unidades saíram. A montagem identifica o total do memorial e a escolha de isca tem três marcas com leitura padrão para partidas anteriores.

Essas alterações afetam o estado de referência de 95 das 99 campanhas de `testes/igual.js gravar`. Sete desfechos mudaram e as vitórias passaram de 76 para 78. A referência e a continuação do salvamento antigo foram recalculadas. O estado de entrada foi preservado.

## Parede de Lanças • 31/12/2026

Regra pedida pelo autor, a partir da sugestão de um jogador, e válida para todas as campanhas. Tropa montada (velocidade 6 ou mais, no chão) que encosta num esquadrão com o traço `parede` para ali, e dali só golpeia lanças. Quem voa ou anda devagar não é barrado. As lanças causam +50% contra montados (`REGRAS.lancaMontada`). Funções: `montada`, `zonaDe`, `protegidos` em `js/batalha.js`; as casas barradas aparecem hachuradas no campo.

Medido com 543 batalhas reais de robô: vitórias de 96,0% para 95,0% no tutorial e 75,7% nos dois casos na Guerra dos Goblins, sem batalha travada. A regra muda o andamento das batalhas, por isso a referência de `testes/igual.js` foi regravada.

Estudado e deixado para depois: voadores com 20% menos dano de corpo a corpo e 50% mais de tiros. A versão rígida (só tiro e voador acertam) derruba a vitória contra Ghondalaath de 100% para 9%.

## Ataque de Oportunidade (31/12/2026)
Pedido do autor, válido para todas as campanhas: tropa inimiga passava na frente da linha, ou saía do lado dela, sem custo.
- Quem anda no chão e sai de uma casa encostada num inimigo leva um golpe dele antes de sair, com `REGRAS.oportunidade` (0,5) do dano. Vale para fugir e para passar na frente.
- Um por esquadrão por rodada (`s.op`), à parte do revide e da Parede de Lanças. Atirador e estátua não fazem; quem voa não sofre. Dar a volta no mesmo inimigo sem sair do lado dele não custa.
- Entre caminhos do mesmo tamanho, o motor escolhe o que provoca menos golpes. A inteligência desconta o custo de cada ataque. A prévia mostra quem golpeia e quanto custa, também ao só mover.
- Medido com 48 campanhas do robô calmo no Veterano: 75% de vitórias antes, 79% depois. Goblins, 40 partidas por nível: Recruta 33, Veterano 35, Implacável 19.
- `testes/referencia-marcha.json` regravada por causa desta regra. Provas em `testes/motor.js`.

## Estacas e fossos em dois eixos (31/12/2026)
Pedido do autor, válido para todas as campanhas: linha vertical ou horizontal, sem perder as armadilhas antigas; a nova que não couber vai para a casa vizinha. `testes/referencia-marcha.json` regravada: só mudaram campanhas de Rashid, que usa o poder.
