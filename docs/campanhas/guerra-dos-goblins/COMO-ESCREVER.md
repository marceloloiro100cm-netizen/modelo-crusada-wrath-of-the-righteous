# Como escrever acontecimentos

O motor (`js/frente.js`) não conhece a história. Tudo entra por dados em `campanhas/guerra-dos-goblins/`: `dados.js` (números, lugares, generais, obras, leis), `ato1.js` a `ato5.js` (acontecimentos) e `finais.js`.

```js
pontes: {
  titulo: 'A Ponte de Yeoman', arte: 'art/cena-portao', quem: 'Myrmeen Lhal',
  quando: { ato: 2, diaAto: 5 },      // quando aparece
  em: 'yeoman', prazo: 12,            // onde (sem "em", chega por mensageiro) e por quantos dias espera
  texto: [{ se: { caido: 'bospir' }, texto: 'Bospir já caiu...' }, 'Texto comum.'],   // o primeiro que valer; o último é o de reserva
  fala: 'Uma linha entre aspas.',
  opcoes: [
    { id: 'segurar', rotulo: 'Segurar a ponte', nota: 'Batalha.', se: {}, exige: { homens: 40 }, porque: 'Faltam homens.',
      ef: { batalha: { valor: 700, tema: 'grodd', nome: 'A Ponte', sim: { casa: { stonetower: 15 }, marca: 'ponte-salva' }, nao: { marca: 'ponte-perdida' } } }, texto: 'O que acontece em seguida.' },
    { id: 'derrubar', rotulo: 'Derrubar', ef: { ponte: { 'bospir|yeoman': true } }, texto: '...' }
  ],
  vencida: { ef: { dono: { yeoman: 1 } }, texto: 'O que acontece se ninguém for.' }
}
```

- `acaso: 70`: só existe em 70% das partidas; é sorteado no começo.
- `so: true`: só sai quando outra carta a agenda (`ef.agenda: { carta, em: dias }`). `ja: true`: não espera o intervalo entre cartas. `passa: true`: vale também para quem só atravessa o lugar. `chega`: condição de quem chega.
- Toda escolha deixa a marca `carta:id-da-opção`. Carta que venceu deixa `tarde:carta`. Obra pronta deixa `obra:id`. Lei deixa `lei:id`. Lugar deixa `caiu:x`, `retomou:x`, `esteve:x`.
- Sempre deixe uma opção sem custo. Se todas ficarem fechadas, o motor abre a última.

## Condições
`ato, dia, diaAto, ateDia, marca, todas, semMarca, depois: [marca, dias], nosso, caido, algumCaido, cerco, pistas: { ato1: 2 }, casa: { emmarask: 60 }, casaMenor, lei, semLei, obra: 'taverna' ou 'taverna@arabel', general, comanda, semGeneral, primeiro, exercitoEm, exercitos, vaga, homens, forca, sobrevive, sobreviveMenos, aliadas, vitorias, nossos, vista, rota` (só no fim), `esperanca, insatisf, legit, ouro, material, comida, remedio, arcano` (número = mínimo; `[a, b]` = faixa), `algum: [...]`, `nao: {...}`.

## Efeitos
`ouro, material, comida, remedio, arcano, esperanca, insatisf, legit, casa, marca, tira, pista, tropas, guarn, baixas (%), manda (deixa n homens no lugar), moral, moralTodos, fadiga, xp, preso (dias), prov, gere (libera obras), dono, perdeCivis, evacua, muro, pressao, frente, coluna, some, enfraquece, general, ponte, agenda, fecha, promessa: { id, dias, cumpre, sim, nao }, lei, semLei, obra: 'taverna@arabel', vagaExtra, batalha, ato, fim, diario`. Sorte: `sorteio: [{ chance: 60, ef, texto }, ...]`.

Nome errado de condição, efeito, casa ou pista derruba o teste: `node testes/frente.js`.

## Companhias, fontes, níveis e doutrinas (`companhias.js`)
- **Companhia única:** ponha a ficha em `UNIDADES` com `companhia: 12` (quantos são), `unica: true` e `adeus` (a frase do dia em que acaba). Entra com `ef: { companhia: 'id' }`. Não se recruta; com três ou menos, quem cai não volta. Marcas: `tem:id`, `perdeu:id`, `partiu:id`. Condição: `viva: 'id'`. `chefia: 'aldren'` manda para o exército daquele general. `ef.sai` tira a companhia sem luto. Registre o nome em `conquistas.js`, em `unicas`, para o Hall contar.
- **Fonte:** `ef: { fonte: { id, nome, em, tropa, n, cada } }` manda `n` a cada `cada` dias; com `renda: { comida: 5 }`, rende por dia. Para enquanto o lugar estiver tomado, cercado ou com inimigo na porta. O mesmo `id` substitui a anterior. `ef.tiraFonte` encerra. Condição: `fonte: 'id'`.
- **Níveis de obra:** toda obra vai até o 3 (1; 1,5; 2 vezes), menos as de `simples: true`. `doutrina: { tipo, carta }` faz o nível 2 abrir a carta em que os generais discutem.
- **Doutrina:** `ef: { vira: { arq: 'bes' } }` troca toda a tropa daquele tipo, a de hoje e a que ainda vai chegar. Continue escrevendo `arq` nas cartas: o motor converte.
- **Laço com o general:** `ef: { laco: { ulisses: 2, helena: -1 } }`, condição `laco: { ulisses: 2 }`. Mexe também na moral do exército dele.
- **Batalha com ajuda:** `batalha: { valor, alivio: [{ se: {...}, pct: 12 }] }` diminui a força do inimigo.
- `rara: true` avisa o teste de história que a carta depende de escolhas raras. Regras cobertas em `node testes/companhias.js`.
