APROVO

Li `roteiro.md` e `textos.js` da versão 2 por inteiro. Conferi por script que os textos dos dois arquivos são iguais e cabem nos limites.

**Os dez gestos.** Nenhum se perdeu. Seis ficaram como estavam: a lenha, a captura dos doze, o inverno na borda, o cofre, as famílias e a cerca, a moldura. Quatro melhoraram:
- **A cabo Holt.** A corda de contar entra na primeira cena, volta com onze nós na morte e termina com doze em 1505. É melhor que a minha versão. Não expliquem o décimo segundo nó a ninguém.
- **"Cavem aqui".** O rei agora foge porque "teve a noite inteira de estrada". A causa ficou clara.
- **O segredo de Marco.** Ganhou nota de margem e nota final próprias quando o jogador é ele.
- **As portas.** Ganharam a regra que desfaz incursões na ponte, e o salto final encolheu.

# Nove acertos pequenos

Nenhum é condição para o voto. Os três primeiros valem mais que os outros. Cada texto trocado em `textos.js` precisa mudar também em `roteiro.md`.

**1. Por que a Rainha não paga o resgate.** Ninguém diz, e os doze esperam dois anos. Sem o motivo, Vayle tem razão inteira.
- `ATOS[3].entrada[2]`, acrescentar o campo:
  `texto: 'O resgate não era ouro. Era uma assinatura: o pedágio do rei reconhecido por Cormyr, para sempre.',`
- `CARTAS.carta.texto`, trocar "um regente pagaria o resgate amanhã" por "um regente assinaria o resgate amanhã". Na prosa da parte 1, a mesma troca.

**2. O silêncio em Neidlig.** Ao tomar a cidadela, o jogo faz graça com o vento nos túneis, e duas telas depois Holt morre neles.
- `NOS[13].depois`:
  `'O Pátio do Rei está em silêncio. Encostamos o ouvido na pedra, e lá embaixo ninguém batia.'`

**3. A pintura contra o texto.** Na tela em que a Rainha tira as luvas e cava, a pintura `olivier/neve` a mostra de pé, de luvas e com a mão na espada. O erro veio do meu bloco.
- `ATOS[3].saida[3]` ("Cavem aqui"): `pintura: 'olivier/rosto-ira'`
- `ATOS[3].saida[4]` (a corda): `pintura: null`, com a regra "null é fundo preto, sem arte".
- `ATOS[3].antesChefe[1]` ("Amanhã muita gente vai morrer"): `pintura: 'olivier/mapa'`. É primavera, e ali se decide o assalto.

**4. A batida única.** Com `emenda`, "Está dizendo que falta uma" faz Holt se contar, e a graça dela é nunca fazer isso.
- `ATOS[3].antesChefe[0].falaSe.emenda`:
  `'É ela. Desta vez não está contando. Está chamando.'`

**5. A ficha que estraga a decisão.** Black Crater cai antes de Halfhap, e a ficha dele já conta que "a lenha chega todo mês, desde 1456". A ordem da Rainha perde a surpresa.
- `EPILOGOS.lugares[2]`, acrescentar: `NOVA_MECANICA: { aguarda: 'porta2' }`
- Parte 11.4, acrescentar: "A ficha de 1522 de Black Crater só aparece depois da porta 2."

**6. A ordem depois de Neidlig.** As regras não dizem o que vem depois do último chefe. Se a página de 1522 abrir ali, a fala de Saahir cai entre a morte de Holt e a leitura dos nomes.
- Parte 11.2, item 11: "Depois de Neidlig: resultado, `ATOS[3].saida`, montagem. A página dos Braelbane não abre nessa hora; vai para 'Ler o livro inteiro'."
- `EPILOGOS.montagem[7]`, acrescentar, para não perder o poço de Rashid:
  `geral: { caio: 'No Pátio do Rei há um poço com um nome na borda: Holt. Em casa, Rashid Braelbane só falava dele. Os Misrim não deixam escrever nome em poço nenhum. Naquele, foram eles que escreveram.' }`

**7. Duas lembranças sem sujeito.** As duas vêm logo depois de uma frase sobre a Rainha, e parece que é ela quem age.
- `CARTAS.linha.ecoMarca.bebeu`: `'Mahin deixou um copo azul para a cabo Holt.'`
- `CARTAS.proposta.ecoMarca['cobrador-preso']`: `'O rei pergunta se o velho do livro-caixa está comendo.'`

**8. A recusa da água para todos.** Quem não cava e não tem salto pode nunca ler a recusa de Mahin, que prepara o poço com nome.
- Parte 11.6, item 10, trocar a última frase por: "Sem nenhuma vala, `agua` ou `semAgua` é a primeira tela da cena da porta 6, com ou sem salto."

**9. Neve fora de época.** Quem chega tarde a Halfhap lê "neve pela canela" em pleno verão.
- `ATOS[1].antesChefe[1]`, acrescentar, com a mesma regra da carta `nomes`:
  `textoFora: 'O último regimento chegou coberto de poeira. Ainda eram onze. Descemos.'`

**Fica para os testes:** o Implacável, que o próprio autor achou fácil para o robô, e a sequência da porta 4, que só gente jogando pode julgar.
