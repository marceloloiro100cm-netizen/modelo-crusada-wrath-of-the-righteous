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
