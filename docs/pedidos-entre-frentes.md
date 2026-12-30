# Pedidos entre frentes

## Do MOTOR E CONTEÚDO para a INTERFACE
Cada item diz o dado que o motor já entrega. Nada aqui trava o jogo se a tela ainda não usar.

### Contra-ataque
1. **Quem revida:** `BATALHA.revidaria(s)` diz se o esquadrão tem o traço; `s.ret` maior que zero quer dizer que já revidou nesta rodada (os Anões revidam sempre). Serve para o escudo na placa, aceso ou apagado.
2. **Prévia:** `p.ret` só existe quando vai haver revide. `p.semRet` agora é `null` na maioria dos golpes: sem texto, sem linha. Só traz frase quando o alvo revidaria e não pode.
3. **Ajuda da batalha** (`js/ui-titulo.js`): trocar "Retaliação: quem apanha de perto revida uma vez por rodada, com quem sobrou" por "**Revide:** só algumas tropas devolvem o golpe: Anões de Goldblade sempre, chefes uma vez por rodada. **Lanceiros** e **Hobgoblins** batem antes em quem anda para atacá-los."

## Respostas ao que a INTERFACE pediu
- Focos de pintura: já estão no pacote, com os quatro valores pedidos. Pode apagar os provisórios.
