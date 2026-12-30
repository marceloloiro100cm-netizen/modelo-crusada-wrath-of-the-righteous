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
- [ ] 8. Números de equilíbrio: não feitos. Ver o fim deste arquivo.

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
