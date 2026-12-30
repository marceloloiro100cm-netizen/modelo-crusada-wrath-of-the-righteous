# Medidas de equilíbrio

42 campanhas por linha (14 por general), sementes fixas, `node testes/medir.js 14 <perfil>`. Datas são medianas, no calendário do jogo. "Dragão" e "Halfhap" são o mês em que o lugar caiu.

| Etapa | Robô | Dificuldade | Vitórias | Meses | Halfhap | Dragão | Fim | Derrotas |
|---|---|---|---|---|---|---|---|---|
| Antes | médio | Recruta | 100% | 27 | 3/1456 | 9/1457 | 4/1460 | 0 |
| Antes | médio | Veterano | 100% | 57 | 2/1457 | 9/1458 | 4/1460 | 2,5 |
| Antes | médio | Implacável | 81% | 82 | 9/1456 | 6/1459 | 12/1461 | 4,0 |
| Antes | calmo | Recruta | 100% | 34 | 3/1456 | 9/1457 | 4/1460 | 0 |
| Antes | calmo | Veterano | 31% | 95 | 12/1456 | 10/1459 | 1/1463 | 9,4 |
| Antes | calmo | Implacável | 0% | - | 4/1457 | 4/1461 | - | 9,8 |
| A. Contra-ataque | médio | Recruta | 100% | 27 | 3/1456 | 9/1457 | 4/1460 | 0 |
| A. Contra-ataque | médio | Veterano | 100% | 55 | 6/1456 | 7/1458 | 4/1460 | 1,7 |
| A. Contra-ataque | médio | Implacável | 93% | 76 | 8/1456 | 3/1459 | 6/1461 | 3,6 |
| Final | médio | Recruta | 100% | 21 | 3/1456 | 9/1457 | 4/1460 | 0 |
| Final | médio | Veterano | 100% | 41 | 3/1456 | 9/1457 | 4/1460 | 0,3 |
| Final | médio | Implacável | 57% | 76 | 6/1456 | 3/1459 | 10/1461 | 4,8 |
| Final | calmo | Recruta | 100% | 31 | 3/1456 | 9/1457 | 4/1460 | 0 |
| Final | calmo | Veterano | 90% | 63 | 6/1456 | 12/1457 | 10/1460 | 1,0 |
| Final | calmo | Implacável | 0% | - | 1/1457 | 2/1460 | - | 4,9 |
| Final | descuidado | Veterano | 88% | 96 | 6/1456 | 11/1458 | 3/1463 | 4,2 |

As linhas "Antes" do robô calmo são do robô sem o hábito de recolher o exército. Com esse hábito, que o robô final tem, as regras antigas davam: Recruta 100% em 34 meses; Veterano 31% em 109 meses, dragão em 6/1459 e fim em 3/1464.

## Por que o Veterano mira no robô calmo
O pedido era 80% a 90% para o robô médio no Veterano. Ele quase não perde: enxerga a previsão exata de cada batalha e nunca esquece uma ordem. Todo ajuste que o levou para essa faixa derrubou o calmo, que joga como gente, para menos de 40%. A faixa pedida ficou então para o calmo (90%), e o Implacável é a dificuldade do robô médio (57%).

## Criaturas únicas que chegam vivas ao fim
| Robô | Recruta | Veterano | Implacável |
|---|---|---|---|
| médio | 89% | 81% | 28% |
| calmo | 95% | 75% | 11% |
| descuidado | - | 19% | - |

No ensaio, antes dos traços e das regras novas, 50 de 51 morriam. O Golem é o que mais luta e o que mais cai: 23 de 38 chegam ao fim com o médio no Veterano.
