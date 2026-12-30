"""Letra de Netheril usada nas pinturas: um alfabeto inventado, feito de arcos, pontos e losangos, para não parecer letra nossa escrita errado.
Cada sinal vale uma letra do português; a inscrição da pedra diz PEDRA QUER SUBIR. Grava as figuras que as cenas gravam na rocha."""
import os
AQUI = os.path.dirname(os.path.abspath(__file__)); p = lambda x, y, r=9: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="none"/>'; t = lambda d: f'<path d="{d}"/>'
SINAIS = {
    'A': t('M14 96 A46 46 0 1 1 86 96') + p(50, 58), 'P': t('M18 8 A48 48 0 0 1 18 98 M52 26 A30 30 0 0 1 52 80') + p(14, 53),
    'E': t('M18 0 Q104 52 18 104 M82 0 Q-4 52 82 104'), 'D': t('M50 4 L96 52 L50 100 L4 52Z') + p(50, 52, 11),
    'R': t('M50 56 A9 9 0 1 1 62 64 A24 24 0 1 1 74 38 A42 42 0 1 1 22 20'), 'Q': t('M50 38 A31 31 0 1 1 49.9 38 M10 34 Q50 -26 90 34') + p(50, 69, 9),
    'U': t('M8 8 H92 L50 52 L92 98 H8 L50 52Z'), 'S': t('M4 40 Q28 4 50 40 T96 40 M4 80 Q28 44 50 80 T96 80'),
    'B': t('M2 52 Q50 -4 98 52 Q50 108 2 52Z') + p(50, 52, 13), 'I': t('M50 0 Q55 47 100 52 Q55 57 50 104 Q45 57 0 52 Q45 47 50 0Z')}
def inscricao(linhas, arq, fundo='#000', escala=1.0, y0=150, passo=190, traco=13):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">' + (f'<rect width="1024" height="1024" fill="{fundo}"/>' if fundo else '') + f'<g fill="none" stroke="#fff" stroke-width="{traco}" stroke-linecap="round" stroke-linejoin="round">'
    for i, l in enumerate(linhas):
        w = (len(l) * 132 - 32) * escala; x = 512 - w / 2
        for c in l: s += f'<g transform="translate({x:.0f} {y0 + i * passo}) scale({escala})">{SINAIS[c]}</g>'; x += 132 * escala
    open(os.path.join(AQUI, arq), 'w').write(s + '</g></svg>\n')
if __name__ == '__main__': inscricao(['PEDRA', 'QUER', 'SUBIR'], 'pedra-netherese.svg', y0=262, passo=200, escala=.88); inscricao(['PEDRA', 'QUER', 'SUBIR'], 'fragmento.svg', y0=235, passo=215, escala=1.15)
