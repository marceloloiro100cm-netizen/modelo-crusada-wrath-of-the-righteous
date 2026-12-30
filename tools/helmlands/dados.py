"""Gera campanhas/guerra-dos-goblins/mapa.js a partir da rede e dos caminhos. Uso: python dados.py <pasta de trabalho>"""
import sys, json
from rede import *
cam = {(c['de'], c['para']): c for c in json.load(open(sys.argv[1] + '/caminhos.json'))}
def d(p):
    s = f'M{p[0][0]:g} {p[0][1]:g}'
    for i in range(1, len(p) - 1): a, b = p[i], p[i + 1]; s += f'Q{a[0]:g} {a[1]:g} {(a[0] + b[0]) / 2:g} {(a[1] + b[1]) / 2:g}'
    return s + f'L{p[-1][0]:g} {p[-1][1]:g}'
CUSTO = {'real': 1, 'trilha': 1.45, 'dificil': 2.1}
l = []
for a, b, t in E:
    c = cam[(a, b)]; l.append(dict(de=a, para=b, tipo=t, custo=max(2, round(c['comprimento'] * CUSTO[t] / 62)), d=d(c['pontos'])))
nos = [dict(id=n[0], nome=n[1], x=n[2], y=n[3], tipo=n[4], grade=n[5], casa=n[6]) for n in N]
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open('../../campanhas/guerra-dos-goblins/mapa.js', 'w').write("/* GERADO por tools/helmlands/dados.py. Não editar à mão: mude tools/helmlands/rede.py.\n   Pontos em 2400 x 1600. custo: pontos de marcha da estrada (um exército anda 4 por dia). */\nCAMPANHAS.parte('guerra-dos-goblins', { FRENTE: { MAPA: {\n  largura: 2400, altura: 1600, imagem: 'map/helmlands-1370', pequena: 'map/helmlands-1370-p',\n  lugares: [\n    " + ',\n    '.join(map(j, nos)) + "\n  ],\n  estradas: [\n    " + ',\n    '.join(map(j, l)) + "\n  ]\n} } });\n")
print(sorted(((e['custo'], e['de'], e['para']) for e in l), reverse=True)[:6], min(e['custo'] for e in l), sum(e['custo'] for e in l) / len(l))
