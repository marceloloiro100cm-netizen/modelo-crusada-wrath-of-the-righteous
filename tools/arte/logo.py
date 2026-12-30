"""Monta a marca de Guerras Cormyrianas: junta o emblema (tools/arte/logo/*.svg) ao nome, com as letras da fonte Cinzel (OFL) já viradas em traço.
Uso: python3 tools/arte/logo.py && node tools/arte/logo-exporta.js      Precisa de fontTools e brotli. Escreve assets/marca/*.svg."""
import os, re
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..')); SAIDA = os.path.join(RAIZ, 'assets', 'marca')
le = lambda n: open(os.path.join(AQUI, 'logo', n), encoding='utf8').read()
FONTES = {}
def fonte(peso):
    if peso not in FONTES: FONTES[peso] = instancer.instantiateVariableFont(TTFont(os.path.join(RAIZ, 'assets', 'fonts', 'cinzel-var.woff2')), {'wght': peso})
    return FONTES[peso]
PARES = {'MY': -34, 'YR': -14, 'RI': 14, 'IA': 6, 'AN': -8, 'NA': -8, 'AS': -10, 'RA': -46, 'GU': 6, 'OR': -4, 'CO': -14, 'RR': -2, 'RM': 0, 'UE': 4}
def texto(t, peso, caixa, x=0, y=0, larg=None, passo=0):
    """Devolve (caminhos por letra, largura, posição de cada letra). caixa = altura das maiúsculas; larg estica o espaço entre as letras até caber certo."""
    f = fonte(peso); g = f.getGlyphSet(); m = f.getBestCmap(); cap = 700; e = caixa / cap; pos = []; X = 0
    def lim(c): b = BoundsPen(g); g[m[ord(c)]].draw(b); return b.bounds
    ini = lim(t[0])[0]
    for i, c in enumerate(t):
        if i: X += PARES.get(t[i - 1] + c, 0) + passo
        pos.append(X); X += g[m[ord(c)]].width
    fim = pos[-1] + lim(t[-1])[2]
    if larg: extra = (larg / e - (fim - ini)) / (len(t) - 1); pos = [p + extra * i for i, p in enumerate(pos)]; fim += extra * (len(t) - 1)
    out = []
    for c, p in zip(t, pos):
        s = SVGPathPen(g, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')); g[m[ord(c)]].draw(TransformPen(s, (e, 0, 0, -e, x + (p - ini) * e, y))); b = lim(c); out.append((c, s.getCommands(), x + (p - ini + b[0]) * e, x + (p - ini + b[2]) * e))
    return out, (fim - ini) * e
def espada(x, topo, base, h, k):
    """O I de Cormyrianas: uma espada de ponta para baixo. k = cores"""
    w = h * .085; q = h * .2; c = topo - h * .015
    return (f'<path fill="{k["lam"]}" d="M{x-w:.1f} {topo:.1f} L{x-w*.8:.1f} {base+h*.1:.1f} L{x:.1f} {base+h*.32:.1f} L{x+w*.8:.1f} {base+h*.1:.1f} L{x+w:.1f} {topo:.1f}Z"/>'
            f'<path fill="{k["fio"]}" d="M{x-w*.16:.1f} {topo+h*.1:.1f} H{x+w*.16:.1f} L{x+w*.1:.1f} {base-h*.05:.1f} L{x:.1f} {base+h*.04:.1f} L{x-w*.1:.1f} {base-h*.05:.1f}Z"/>'
            f'<path fill="{k["cabo"]}" d="M{x-q:.1f} {c+h*.075:.1f} C{x-q*1.12:.1f} {c-h*.01:.1f} {x-q*.8:.1f} {c-h*.05:.1f} {x-q*.55:.1f} {c-h*.03:.1f} L{x-w*.62:.1f} {c-h*.015:.1f} L{x-w*.5:.1f} {c-h*.2:.1f} C{x-w*1.25:.1f} {c-h*.24:.1f} {x-w*1.1:.1f} {c-h*.345:.1f} {x:.1f} {c-h*.35:.1f} C{x+w*1.1:.1f} {c-h*.345:.1f} {x+w*1.25:.1f} {c-h*.24:.1f} {x+w*.5:.1f} {c-h*.2:.1f} L{x+w*.62:.1f} {c-h*.015:.1f} L{x+q*.55:.1f} {c-h*.03:.1f} C{x+q*.8:.1f} {c-h*.05:.1f} {x+q*1.12:.1f} {c-h*.01:.1f} {x+q:.1f} {c+h*.075:.1f} C{x+q*.8:.1f} {c+h*.035:.1f} {x+q*.5:.1f} {c+h*.05:.1f} {x:.1f} {c+h*.085:.1f} C{x-q*.5:.1f} {c+h*.05:.1f} {x-q*.8:.1f} {c+h*.035:.1f} {x-q:.1f} {c+h*.075:.1f}Z"/>')
CORES = {
    'claro': dict(g='#8a5a16', c='#3a1470', lam='#8a5a16', fio='#f0cd7c', cabo='#8a5a16'),
    'escuro': dict(g='#e9c064', c='#fbf1d3', lam='#e9c064', fio='#8f5a14', cabo='#e9c064'),
    'ouro': dict(g='url(#mOuro1)', c='url(#mOuro)', lam='url(#mOuro)', fio='#6b3f0c', cabo='url(#mOuro)'),
    'unica': dict(g='currentColor', c='currentColor', lam='currentColor', fio='none', cabo='currentColor')}
def nome(modo, W, x=0, y=0):
    """Bloco do nome com largura W; devolve (svg, altura). A linha de cima é justificada à de baixo e o cabo da espada cai no vão entre os dois R."""
    k = CORES[modo]; _, l1 = texto('CORMYRIANAS', 780, 100); H = 100 * W / l1; h1 = H * .86; vao = H * .4; b1 = y + h1; b2 = b1 + vao + H; L, _ = texto('CORMYRIANAS', 780, H, x, b2, W); T, _ = texto('GUERRAS', 700, h1, x + W * .004, b1, W * .992)
    i = next(q for q in L if q[0] == 'I'); cx = (i[2] + i[3]) / 2; s = f'<g fill="{k["g"]}">' + ''.join(f'<path d="{q[1]}"/>' for q in T) + f'</g><g fill="{k["c"]}">' + ''.join(f'<path d="{q[1]}"/>' for q in L if q[0] != 'I') + '</g>' + espada(cx, b2 - H, b2, H, k)
    return s, h1 + vao + H * 1.32, (y, b1, b2 - H, b2)
OURO = '<linearGradient id="{2}" gradientUnits="userSpaceOnUse" x1="0" y1="{0}" x2="0" y2="{1}"><stop offset="0" stop-color="#fff3c8"/><stop offset=".42" stop-color="#ecc566"/><stop offset=".55" stop-color="#b87b22"/><stop offset="1" stop-color="#f6d98c"/></linearGradient>'
def partes(arq):
    s = le(arq); d = re.search(r'<defs>(.*?)</defs>', s, re.S); return (d.group(1) if d else ''), re.sub(r'<defs>.*?</defs>', '', re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1), flags=re.S)
def svg(arq, w, h, corpo, defs='', titulo='Guerras Cormyrianas', x=0, y=0):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:g} {y:g} {w:g} {h:g}" role="img" aria-label="{titulo}"><title>{titulo}</title>{"<defs>" + defs + "</defs>" if defs else ""}{corpo}</svg>\n'
    s = re.sub(r'>\s+<', '><', s); open(os.path.join(SAIDA, arq), 'w', encoding='utf8').write(s); print(arq, len(s) // 1024, 'KB')
def principal():
    os.makedirs(SAIDA, exist_ok=True); D, E = partes('emblema.svg'); _, S = partes('simples.svg'); _, M = partes('mini.svg'); _, U = partes('unica.svg')
    svg('emblema.svg', 960, 960, E, D, x=20, y=20); svg('emblema-simples.svg', 1000, 1000, S); svg('emblema-mini.svg', 16, 16, M); svg('emblema-uma-cor.svg', 960, 960, U, x=20, y=20)
    for modo in ('claro', 'escuro', 'ouro'):
        ou = lambda v: OURO.format(v[0], v[1], 'mOuro1') + OURO.format(v[2], v[3], 'mOuro') if modo == 'ouro' else ''
        n, h, v = nome(modo, 1500, 10, 10); svg(f'nome-{modo}.svg', 1520, round(h + 20), n, ou(v))
        _, h, _ = nome(modo, 1400); n, h, v = nome(modo, 1400, 690, 330 - h / 2); svg(f'logo-horizontal-{modo}.svg', 2120, 660, f'<g transform="translate(0 0) scale(.66)">{E}</g>' + n, D + ou(v))
        n, h, v = nome(modo, 1300, 40, 1010); svg(f'logo-empilhado-{modo}.svg', 1380, round(1040 + h), f'<g transform="translate(190 10)">{E}</g>' + n, D + ou(v))
    _, h, _ = nome('unica', 1400); n, h, v = nome('unica', 1400, 690, 330 - h / 2); svg('logo-horizontal-uma-cor.svg', 2120, 660, f'<g transform="scale(.66)">{U}</g>' + n)
if __name__ == '__main__': principal()
