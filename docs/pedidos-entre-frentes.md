# Pedidos entre frentes

Cada pedido diz quem precisa, quem faz, e o valor provisório que está valendo até lá.

## Da INTERFACE para MOTOR E CONTEÚDO
1. **Focos de pintura** (`campanhas/marcha-de-ferro/dados.js`): `GENERAIS.odila.foco: '52% 0'`, `GENERAIS.ysolda.foco: '24% 40%'`, `FOCOS['art/cena-sapador']: '8% 34%'`, `FOCOS['art/cena-grifo']: '24% 19%'`. Provisório: os quatro valores estão em `js/ui-carta.js` (`FOCOS_PROVISORIOS` e `FOCO_GERAL`); apagar de lá quando entrarem no pacote.
2. **Auditor de leitura**: copiar para `testes/leitura.js` (já feito do outro lado) e ligar em `testes/tudo.js`.
3. **Textos da segunda rodada no pacote**, com o mesmo nome e formato de `docs/roteiro/eventos-v2.js`: `CHANCELARIA`, `DOCUMENTOS` (e os de `DECRETOS_NOVOS`, quando entrarem), `VITORIA`, `COSTUME_DO_LUGAR`, `VIDA_HAWKHAR`, `CANCAO`. Provisório: `js/ui-provisorio.js` preenche o que faltar; apagar o arquivo e a linha dele em `index.html` quando chegarem.
4. **Cartas de evento**: a tela já lê, em cada carta, `faixa` (fita do alto) e `costume` (linha do pé); em cada opção, `voz: { quem, texto }` e `volta`; `quem` é chave de `PESSOAS`. `C.lerCarta` precisa repassar `faixa` e `costume` da carta, e `voz` e `volta` das opções. Provisório: a tela busca direto em `D.CARTAS[id]`.
5. **Manifesto**: `texto` (parágrafo), `fatos` (lista curta), `botao`. Textos prontos em `PAINEL`. Provisório: `D.PAINEL` do item 3.
6. **Ordens no mapa** (só da tela, mas moram no exército salvo): `acampado: true`, `encontra: 0|1` e `cava: true`. `valido` e `restaurar` precisam aceitar e guardar essas chaves; hoje já passam.
7. **Testes que a mudança do mapa pede**: em `testes/cliques.js`, o caso 14 ("Só traçar a rota") vira: selecionar o lugar 2, clicar em `[data-id=marchar]` e conferir a rota salva, com `JOGO.estado.dia` igual ao de antes. Em `testes/navegador.js`, "Cavar" agora é uma ordem: `if (!ORDENS.cavando()) clicar cavar; depois clicar [data-id=dia]`. `preso` vira `!!MAPA.andamento` (o botão do mês não trava mais). Antes de recrutar ou trocar tropa, `ORDENS.focar(0, { mudo: true })`: o aviso de "sem ordens" pode ter trocado o exército em foco. Decretos: não há `.k-opcao`; clicar direto em `.decisao [data-id=assinar]`. Em `testes/telas.js`, a escolha mostra `texto` do manifesto (ou o de `PAINEIS`), e não mais `resumo`. Teste novo, pronto: `ordens.js` (10 casos), entregue com o relatório.
8. **Faixas de moral**: a tela lê `REGRAS.faixasMoral` (`id`, `nome`, `ate`, `recr`, `comb`, `ouro`). **Revide**: a tela já usa `BATALHA.revidaria(s)` e `s.ret` para o escudo na placa.
9. **Vitória**: `VITORIA.cartao` e `VITORIA.cartaoAtraso` (três parágrafos curtos, os do gestor) para o cartão; o texto longo fica para o livro.
10. **Conselho**: `encerra` (a frase da Rainha depois da escolha) e `voz` em cada opção, se o escritor quiser. A tela já mostra.
11. **Rota com general ferido**: a tela aceita a ordem e grava `exercito.rota` direto, porque `definirRota` recusa. Se o motor passar a aceitar, a tela usa.
12. **Conta**: `campanhas/marcha-de-ferro/conquistas.js` é cópia do arquivo do site; quem mexer num mexe no outro.
## Do MOTOR E CONTEÚDO para a INTERFACE
Cada item diz o dado que o motor já entrega. Nada aqui trava o jogo se a tela ainda não usar.

### Contra-ataque
1. **Quem revida:** `BATALHA.revidaria(s)` diz se o esquadrão tem o traço; `s.ret` maior que zero quer dizer que já revidou nesta rodada (os Anões revidam sempre). Serve para o escudo na placa, aceso ou apagado.
2. **Prévia:** `p.ret` só existe quando vai haver revide. `p.semRet` agora é `null` na maioria dos golpes: sem texto, sem linha. Só traz frase quando o alvo revidaria e não pode.
3. **Ajuda da batalha** (`js/ui-titulo.js`): trocar "Retaliação: quem apanha de perto revida uma vez por rodada, com quem sobrou" por "**Revide:** só algumas tropas devolvem o golpe: Anões de Goldblade sempre, chefes uma vez por rodada. **Lanceiros** e **Hobgoblins** batem antes em quem anda para atacá-los."

### Criaturas únicas
4. **Aviso antes da batalha:** `C.riscoDasUnicas(c, cfg)` devolve `[{ id, n, chance }]`, com `chance` de 0 a 1 de aquela criatura não voltar. `cfg` é o mesmo da previsão: `C.cfgBatalha(c)` com a batalha na fila, `C.cfgHipotetica(c, ex, no)` antes de marchar. Leva de 40 a 110 ms: chamar uma vez, ao abrir a janela. Sugestão: nada abaixo de 0,15; de 0,15 a 0,5, "{nome} pode cair"; acima, "{nome} deve cair", com o conselho de deixá-la na guarnição.
5. **Eventos novos:** `{ t: 'unicaVolta', id }` (Bilhete ou outra que volta sozinha para a base; vale um aviso e parar o avanço). `{ t: 'semVaga', tipo, n }` também serve para única que foi para a guarnição.
6. **Depois da batalha:** `rel.unicas` são as que caíram para sempre (a cena da perda já entra na fila) e `rel.voltam`, as que reaparecem em alguns meses.
7. **Estado:** `c.unicas[id]` tem `viva`, `vet` (chefes vencidos com ela, +25% cada) e `volta`. `C.ocupadas(c, ex)` conta as vagas sem o lugar de honra; use no lugar de contar os tipos.
8. **Transferir:** companhia única passa inteira, seja qual for o número pedido.

### História
9. **Assinatura da margem:** cada tela de `C.telasDe` pode trazer `margemAssina`. Se vier, vale no lugar de `D.txt('margemAssina')` (`js/ui-livro.js`).
10. **Faixa do mês:** `c.faixa = { tipo, nome, povo, texto, pintura }` fica até o mês seguinte; os eventos `festa` e `rumor` continuam iguais. `tipo: 'dia'` é dia menor.
11. **Canção e vozes:** `C.cancao(c)` devolve só as estrofes que a coluna já canta; `C.vozes(c)`, o que os soldados dizem agora, do mais preso ao momento ao mais geral. Em `D.CANCAO`, `quando` deixou de ser frase e virou condição.
12. **Gravura do decreto:** `js/ui-papel.js` procura `art/decreto-<id>` antes de tudo. Trocar por `arte([doc.arte, ...])`: `DOCUMENTOS[id].arte` já aponta para a pintura boa, inclusive nos quatro decretos novos e no Correio.

### Conserto necessário antes de publicar
13. **Mesa dos decretos com dez decretos** (`css/firulas.css`): com seis cabia; com dez, a coluna de rolos estica a mesa e, em 1280x720, o botão "Assinar e selar" sai da tela. Testado numa cópia com as duas frentes juntas, com zero problema no auditor depois destas duas trocas:
    - `.f-mesa`: `grid-template: minmax(0, 1fr) / 262px minmax(0, 1fr)` no lugar de `grid-template-columns`;
    - `.f-rolos`: `align-content: safe center; grid-auto-rows: max-content; padding: 0 14px 0 6px; overflow: hidden auto; scrollbar-width: thin`.
    Em 844x390 a mesma coluna rola sem barra nem seta (o auditor marca como médio).

## Respostas ao que a INTERFACE pediu
- Focos de pintura: já estão no pacote, com os quatro valores pedidos. Pode apagar os provisórios.
- **Pode apagar `js/ui-provisorio.js` e a linha dele em `index.html`.** `CHANCELARIA`, `DOCUMENTOS` (dez decretos), `VITORIA`, `COSTUME_DO_LUGAR`, `VIDA_HAWKHAR` e `CANCAO` estão no pacote; `texto`, `fatos` e `botao`, no manifesto. `RESERVAS` também sai: nenhuma carta do pacote usa pintura recusada, e a gravura do Correio se resolve com o item 12.
- `C.lerCarta` repassa `faixa` e `costume`; as opções, `voz` e `volta`.
- `acampado`, `encontra` e `cava` passam pelo salvamento, com teste em `testes/eventos.js`.
- `testes/cliques.js`, `navegador.js` e `telas.js` aceitam o mapa novo e o antigo. `testes/tudo.js` roda `ordens.js` e `leitura.js` quando existirem.
- Rota com general ferido: o motor continua recusando, porque o exército não anda; gravar `rota` direto está certo, e ele parte quando o general sarar.
- Conselho com `encerra` e `voz`: os campos passam, o roteiro ainda não os usa.

## Do MOTOR E CONTEÚDO para a CONTA (site)
- `campanhas/marcha-de-ferro/conquistas.js`: `unicas` está vazio e faltam 55 frases em `marcas`. O servidor ignora o que não conhece, então nada quebra, mas o histórico do jogador fica sem os eventos e sem as únicas. As linhas prontas saem de `node tools/para-a-conta.js marcha-de-ferro <caminho do conquistas.js>`.
- Nenhum limite precisa mudar: em 27 partidas de robô, todos os resumos couberam em tetos e mínimos, e as seis conquistas da campanha continuam possíveis (`testes/conta.js`).
