"""Unidades únicas dos eventos: folhas de quadros no mesmo formato de assets/units/units.json, a partir de figuras do Battle for Wesnoth (licenças em assets/CREDITS.md).
Uso: python3 tools/arte/unidades.py [ids...]      Com WESNOTH=<pasta data do Wesnoth> lê de lá; sem isso, baixa. Com XBRZ=<programa que lê RGBA e amplia> usa xBRZ; sem isso, amplia com EPX."""
import json, os, re, struct, subprocess, sys
import numpy as np
from PIL import Image
from cenas import RAIZ, baixar
LOCAL = os.environ.get('WESNOTH'); XB = os.environ.get('XBRZ'); FONTES = {}
def abre(cam):
    return (Image.open(os.path.join(LOCAL, cam)) if LOCAL else baixar(cam)).convert('RGBA')
ROSA = [(0xF4,0x9A,0xC1),(0x3F,0,0x16),(0x55,0,0x2A),(0x69,0,0x39),(0x7B,0,0x45),(0x8C,0,0x51),(0x9E,0,0x5D),(0xB1,0,0x69),(0xC3,0,0x74),(0xD6,0,0x7F),(0xEC,0,0x8C),(0xEE,0x3D,0x96),(0xEF,0x5B,0xA1),(0xF1,0x72,0xAC),(0xF2,0x87,0xB6),(0xF4,0xAD,0xCD),(0xF6,0xAD,0xCD),(0xF6,0xC1,0xD9),(0xF8,0xC1,0xD9),(0xF8,0xD5,0xE5),(0xFA,0xD5,0xE5),(0xFA,0xEA,0xF1),(0xFD,0xE9,0xF1)]
def equipe(im, meio=(160, 72, 240), claro=(238, 222, 255), escuro=(14, 3, 24)):
    """Troca o rosa de equipe do Wesnoth pelas nossas cores"""
    a = np.array(im); ref = sum(ROSA[0]) // 3
    for p in ROSA:
        v = sum(p) // 3; r = v / ref if v <= ref else (255 - v) / (255 - ref); f = escuro if v <= ref else claro; m = (a[..., :3] == p).all(-1) & (a[..., 3] > 0); a[m, :3] = [round(r * meio[i] + (1 - r) * f[i]) for i in range(3)]
    return Image.fromarray(a)
def rampa(a, cores): l = (a[..., :3] @ np.array([.36, .46, .18], np.float32)) / 255; t = np.clip(l, 0, 1) * (len(cores) - 1); i = np.clip(t.astype(int), 0, len(cores) - 2); f = (t - i)[..., None]; c = np.array(cores, np.float32); return c[i] * (1 - f) + c[i + 1] * f
def ferro(im):
    """Pedra vira ferro batido: aço frio, ferrugem no lugar do musgo, brasa nos olhos"""
    a = np.array(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; vivo = a[..., 3] > 200; risco = (b > r + 16) & (r + g + b > 380); musgo = vivo & (g > r + 6) & (g > b + 14); olho = vivo & (r > g + 60) & (b > g + 20); sombra = vivo & (b > g + 8) & (r + g + b < 170) & ~olho
    n = rampa(np.clip((a - 118) * 1.02 + 92, 0, 255), [(8, 8, 14), (27, 28, 40), (52, 55, 72), (86, 92, 112), (132, 140, 160), (192, 202, 216), (248, 250, 255)]); fe = rampa(a * 1.25, [(20, 8, 6), (74, 30, 16), (140, 62, 26), (204, 110, 48), (246, 180, 104)]); m = vivo & ~risco & ~sombra
    a[m, :3] = n[m]; a[musgo, :3] = fe[musgo]; a[olho, :3] = np.array([255, 150, 40]); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def vazia(im):
    """Armadura sem ninguém dentro: aço azulado, luz fria na viseira"""
    a = np.array(equipe(im, (112, 60, 190))).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); m = (a[..., 3] > 200) & (mx - mn < 40); l = a[..., :3].mean(-1); a[m, 0] = (l * .84)[m]; a[m, 1] = (l * .95)[m]; a[m, 2] = (l * 1.14 + 6)[m]
    al = a[..., 3] > 200; y = int(np.argmax(al.any(1))); cx = np.nonzero(al[y:y + 5])[1].mean(); Y, X = np.mgrid[0:al.shape[0], 0:al.shape[1]]; fenda = al & (a[..., :3].mean(-1) < 34) & (np.abs(X - cx) <= 4.5) & (Y >= y + 11) & (Y <= y + 17); a[fenda, :3] = [96, 206, 255]; a[fenda & (Y <= y + 13), :3] = [214, 246, 255]; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
# ---------- retoques das unidades da segunda rodada ----------
def caixa_de(a): al = a[..., 3] > 200; al &= ~((a[..., 2] > a[..., 0] + 8) & (a[..., :3].sum(-1) < 200)); ys, xs = np.nonzero(al); return xs.min(), ys.min(), xs.max(), ys.max()
def poe(a, pts, cor):
    for x, y in pts:
        x, y = int(round(x)), int(round(y))
        if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]: a[y, x] = (*cor, 255)
def linha(x0, y0, x1, y1): n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1; return [(x0 + (x1 - x0) * i / max(1, n - 1), y0 + (y1 - y0) * i / max(1, n - 1)) for i in range(n)]
CINZA = [(14, 13, 18), (44, 42, 50), (80, 77, 86), (120, 116, 124), (162, 158, 162), (206, 202, 202), (240, 238, 234)]
def estrela(a, x, y, cor=(236, 240, 255)): poe(a, [(x, y - 2), (x, y - 1), (x - 2, y), (x - 1, y), (x, y), (x + 1, y), (x + 2, y), (x, y + 1), (x, y + 2), (x - 1, y + 1), (x + 1, y + 1)], cor)
def mula(im):
    """Cavalo vira mula: pelo cinza, orelhas compridas, franja queimada, carga no lombo"""
    a = np.array(im).astype(np.float32); m = (a[..., 3] > 200) & ~((a[..., 2] > a[..., 0] + 8) & (a[..., :3].sum(-1) < 240)); g = rampa(a * 1.42, CINZA); a[m, :3] = g[m]; b = a.astype(np.uint8); x0, y0, x1, y1 = caixa_de(b); al = m
    cab = al[:, x1 - 9:x1 + 1]; ty = int(np.argmax(cab.any(1))); tx = x1 - 9 + int(np.nonzero(cab[ty])[0].mean())
    crina = al & (np.arange(b.shape[1])[None, :] > x1 - 17) & (np.arange(b.shape[0])[:, None] < ty + 9) & (a[..., :3].mean(-1) > 118) & (np.arange(b.shape[1])[None, :] < x1 - 5); b[crina, :3] = [40, 30, 32]
    for dx, k in ((-5, 0), (-1, 1)):
        forma = {0: (0, 3), 1: (0, 3), 2: (-1, 3), 3: (-1, 3), 4: (-1, 2), 5: (-1, 2), 6: (0, 1), 7: (0, 1)}
        for h_, (e0, e1) in forma.items():
            for i in range(e0, e1 + 1): poe(b, [(tx + dx + i, ty + 1 - h_)], (26, 23, 30) if i in (e0, e1) or h_ == 7 else (188, 150, 146) if k and i == e0 + 1 else (150, 146, 152))
    mx = x0 + int((x1 - x0) * .42); col = np.nonzero(al[:, mx])[0]
    if len(col):
        t = int(col.min())
        for j, larg in enumerate([5, 7, 8, 8, 8, 8, 7]):
            y = t - 5 + j; poe(b, [(mx + i, y) for i in range(-larg, larg + 1)], (26, 16, 14)); poe(b, [(mx + i, y) for i in range(-larg + 1, larg)], [(150, 104, 62), (134, 90, 52), (116, 76, 44), (112, 62, 150), (92, 46, 130), (100, 64, 38), (72, 46, 30)][j])
        for y in range(t + 2, min(t + 11, b.shape[0])): poe(b, [(mx - 5, y), (mx + 5, y)], (60, 40, 28))
    return Image.fromarray(b)
def fita(im):
    """Worg com fita azul no pescoço"""
    b = np.array(im); x0, y0, x1, y1 = caixa_de(b); al = b[..., 3] > 200; somb = (b[..., 2] > b[..., 0] + 10) & (b[..., :3].sum(-1) < 200); cx = x1 - 25; ys = np.nonzero(al[:, cx])[0]; ys = ys[ys <= ys.min() + 17]; b2 = b
    for i in range(-1, 3):
        for y in ys: x = cx + i + int((y - ys.min()) * .35); ok = 0 <= x < b.shape[1] and al[y, x]; b2[y, x] = (*[(36, 74, 170), (78, 136, 236), (120, 176, 255), (36, 74, 170)][i + 1], 255) if ok else b2[y, x]
    if len(ys): y = ys.min(); poe(b2, [(cx - 1 + i, y - 1 - j) for i, j in ((-4, 0), (-3, 1), (-2, 1), (-3, 0), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (3, 0), (2, 1), (3, 1), (4, 0), (-4, 1), (4, 1), (-4, 2), (-3, 2), (3, 2), (4, 2))], (78, 136, 236)); poe(b2, [(cx - 5, y - 2), (cx - 4, y - 4), (cx - 2, y - 4), (cx + 1, y - 4), (cx + 3, y - 4), (cx + 4, y - 2), (cx - 1, y - 2)], (28, 54, 120))
    return Image.fromarray(b2)
def castanho(im):
    """Grifo vira hipogrifo castanho; quem monta é o padeiro, de avental claro"""
    a = np.array(equipe(im, (222, 214, 200), (255, 252, 244), (92, 78, 70))).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); m = (a[..., 3] > 200) & (mx - mn < 46) & (r >= g) & (r + 6 >= b) & (a[..., :3].mean(-1) < 158); n = rampa(a * 1.1, [(18, 9, 6), (62, 32, 18), (108, 62, 34), (150, 92, 52), (190, 128, 78), (226, 176, 122), (250, 224, 184)]); a[m, :3] = n[m]; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def avental(im):
    """Ogro cozinheiro: avental branco da barriga aos joelhos"""
    a = np.array(equipe(im, (226, 220, 208), (255, 254, 248), (84, 76, 74))); x0, y0, x1, y1 = caixa_de(a); H = y1 - y0; f = a.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]; Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; faixa = (Y > y0 + H * .4) & (Y < y0 + H * .72); pele = (a[..., 3] > 200) & (r > g + 12) & (g > b + 8) & faixa; q = np.nonzero(pele)[1]
    if len(q): cx = np.median(q); m = pele & (np.abs(X - cx) < 9 + (Y - y0 - H * .4) * .15); n = rampa(f * 1.12, [(58, 50, 52), (110, 100, 98), (166, 156, 148), (212, 204, 192), (238, 232, 220), (255, 252, 244)]); a[m, :3] = n[m]
    return Image.fromarray(a)
def pena_trol(im):
    a = np.array(equipe(im)); x0, y0, x1, y1 = caixa_de(a); r = a[..., 0].astype(int); m = (a[..., 3] > 200) & (np.arange(a.shape[0])[:, None] < y0 + 24) & (np.arange(a.shape[0])[:, None] > y0 + 10); q = np.nonzero(m)[1]; estrela(a, int(np.median(q)) if len(q) else (x0 + x1) // 2, y0 + 18, (255, 226, 130)); return Image.fromarray(a)
def fantasma(im):
    """Sargento de 1352: luz fria, meio transparente, estrela branca no peito"""
    a = np.array(equipe(im, (120, 150, 210), (240, 246, 255), (30, 40, 80))).astype(np.float32); al = a[..., 3] > 200; somb = al & (a[..., 2] > a[..., 0] + 8) & (a[..., :3].sum(-1) < 200); n = rampa(a * 1.12, [(20, 34, 74), (52, 84, 146), (98, 142, 206), (156, 196, 240), (206, 230, 255), (250, 253, 255)]); m = al & ~somb; a[m, :3] = n[m]; a[m, 3] = 205; a[somb, 3] = 90
    b = a.astype(np.uint8); x0, y0, x1, y1 = caixa_de(np.where(m[..., None], np.array([200, 200, 200, 255], np.uint8), 0).astype(np.uint8)); q = np.nonzero(m & (np.arange(b.shape[0])[:, None] > y0 + 18) & (np.arange(b.shape[0])[:, None] < y0 + 26))[1]; estrela(b, int(np.median(q)) if len(q) else (x0 + x1) // 2, y0 + 23, (255, 255, 255)); return Image.fromarray(b)
def prata(im):
    """Cavaleiro sem brasão: o ouro vira aço polido e o pano fica sem cor de casa"""
    a = np.array(equipe(im, (104, 108, 122), (226, 228, 236), (20, 20, 28))).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (a[..., 3] > 200) & (r > b + 26) & (np.arange(a.shape[0])[:, None] < a.shape[0] * .72); n = rampa(a * 1.12, [(12, 13, 20), (44, 48, 62), (92, 98, 118), (146, 154, 174), (202, 210, 224), (250, 252, 255)]); a[m, :3] = n[m]; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def lampiao(im):
    """Gárgula com o lampião aceso pendurado no pescoço"""
    a = np.array(equipe(im, (120, 104, 96), (214, 200, 188), (30, 24, 26))); x0, y0, x1, y1 = caixa_de(a); q = np.nonzero((a[y0 + 14:y0 + 24, :, 3] > 200))[1]; cx = int(np.median(q)); y = y0 + 20; f = a.astype(np.float32); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; d = np.sqrt((X - cx) ** 2 + (Y - y - 3) ** 2); g = np.exp(-(d / 9) ** 2)[..., None] * (a[..., 3:] > 200); f[..., :3] = f[..., :3] * (1 + .12 * g) + np.array([255, 160, 50]) * .3 * g; a = np.clip(f, 0, 255).astype(np.uint8)
    poe(a, linha(cx - 4, y - 5, cx, y - 1) + linha(cx + 4, y - 5, cx, y - 1), (60, 44, 30)); poe(a, [(cx + i, y) for i in (-1, 0, 1)] + [(cx + i, y + 7) for i in (-2, -1, 0, 1, 2)] + [(cx - 2, y + k) for k in range(1, 7)] + [(cx + 2, y + k) for k in range(1, 7)], (50, 34, 22)); poe(a, [(cx + i, y + k) for i in (-1, 0, 1) for k in range(1, 7)], (255, 206, 96)); poe(a, [(cx, y + k) for k in (2, 3, 4)], (255, 250, 214)); return Image.fromarray(a)
def lavadeira(passo):
    """Lavadeira do Cais, com pá de lavar roupa; os golpes são desenhados aqui"""
    im = abre('campaigns/Eastern_Invasion/images/units/townsfolk/madame.png'); a = np.array(equipe(im, (112, 60, 176))); x0, y0, x1, y1 = caixa_de(a); r, g, b = [a[..., i].astype(int) for i in range(3)]; saia = (a[..., 3] > 200) & (b > r + 6) & (b > g) & (np.arange(a.shape[0])[:, None] > y0 + 22); X = np.arange(a.shape[1])[None, :]; cx = (x0 + x1) // 2; m = saia & (np.abs(X - cx - 1) < 7) & (b + r + g > 200); n = rampa(a.astype(np.float32) * 1.25, [(96, 88, 92), (150, 142, 140), (204, 196, 186), (240, 234, 222), (255, 252, 244)]); a[m, :3] = n[m]
    ang, dx, dy = {0: (-70, 0, 0), 1: (-112, -2, 0), 2: (-150, -3, 0), 3: (-30, 4, 1), 4: (22, 6, 2), 5: (-20, 3, 0), 6: (-96, -3, 1), 7: (-100, -4, 1)}[passo]; W, H = im.width + 24, im.height + 16; o = np.zeros((H, W, 4), np.uint8); o[8 + dy:8 + dy + im.height, 12 + dx:12 + dx + im.width] = a; t = np.radians(ang); hx, hy = 12 + dx + x1 - 6, 8 + dy + y0 + 21; ux, uy = np.cos(t), np.sin(t); px, py = -uy, ux
    for k, c in ((1, (44, 26, 16)), (-1, (44, 26, 16)), (0, (158, 108, 62))): poe(o, linha(hx - ux * 5 + px * k, hy - uy * 5 + py * k, hx + ux * 15 + px * k, hy + uy * 15 + py * k), c)
    for k in range(-4, 5): c = (44, 26, 16) if abs(k) == 4 else [(186, 134, 82), (204, 152, 96), (172, 120, 70)][k % 3]; poe(o, linha(hx + ux * 14 + px * k, hy + uy * 14 + py * k, hx + ux * 25 + px * k, hy + uy * 25 + py * k), c)
    poe(o, linha(hx + ux * 26 - px * 4, hy + uy * 26 - py * 4, hx + ux * 26 + px * 4, hy + uy * 26 + py * 4), (44, 26, 16)); poe(o, [(hx, hy), (hx + 1, hy), (hx, hy + 1), (hx + 1, hy + 1)], (150, 100, 74)); return Image.fromarray(o)
def catapulta(q):
    """Quadros da catapulta Opinião, pintados por cena3d.js (figura-opiniao) e reduzidos ao tamanho das outras figuras"""
    t = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trabalho'); c = Image.open(os.path.join(t, f'figura-opiniao-{q}-cor.png')).convert('RGB'); m = np.asarray(Image.open(os.path.join(t, f'figura-opiniao-{q}-traco.png')).convert('RGB'))[..., 2] > 3; e = 5; w, h = c.width // e, c.height // e; a = np.asarray(c).astype(np.float32); k = m[..., None].astype(np.float32); f = lambda v: v[:h * e, :w * e].reshape(h, e, w, e, -1).mean((1, 3)); al = f(k); cor = f(a * k) / np.maximum(al, .01); cor = np.round(np.clip((cor - 128) * 1.16 + 132, 0, 255) / 12) * 12; o = np.zeros((h, w, 4), np.uint8); s = al[..., 0] > .42; o[s, :3] = np.clip(cor, 0, 255)[s]; o[s, 3] = 255
    v = np.zeros_like(s); v[1:] |= s[:-1]; v[:-1] |= s[1:]; v[:, 1:] |= s[:, :-1]; v[:, :-1] |= s[:, 1:]; b = v & ~s; o[b] = (22, 14, 16, 255); return Image.fromarray(o)
def epx(im):
    a = np.array(im); a[a[..., 3] == 0] = 0; p = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge'); c, u, d, l, r = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]; ig = lambda x, y: (x == y).all(-1)[..., None]; o = np.repeat(np.repeat(a, 2, 0), 2, 1)
    o[::2, ::2] = np.where(ig(l, u) & ~ig(l, d) & ~ig(u, r), u, c); o[::2, 1::2] = np.where(ig(u, r) & ~ig(u, l) & ~ig(r, d), r, c); o[1::2, ::2] = np.where(ig(d, l) & ~ig(d, r) & ~ig(l, u), l, c); o[1::2, 1::2] = np.where(ig(r, d) & ~ig(r, u) & ~ig(d, l), d, c); return Image.fromarray(o)
def dobra(im):
    if not XB: return epx(im)
    w, h = im.size; return Image.frombytes('RGBA', (w * 2, h * 2), subprocess.run([XB, '2'], input=struct.pack('<II', w, h) + im.tobytes('raw', 'BGRA'), stdout=subprocess.PIPE, check=True).stdout, 'raw', 'BGRA')
def lista(s):
    r = []
    for p in s.split():
        m = re.match(r'(.*)\[(\d+)~(\d+)\](.*)$', p); r += [f'{m[1]}{i}{m[4]}' for i in range(int(m[2]), int(m[3]) + 1)] if m else [p]
    return r
N = 'core/images/units/'; HT = 'campaigns/Heir_To_The_Throne/images/units/'
# id: (nome, pasta, tratamento, {animação: (quadros, ms, quadro do golpe)})
UNIDADES = {
    'colher': ('Mestre Colher', N + 'ogres/ogre', avental, {'idle': ('.png', 1000, None), 'attack': ('-attack[1~5]', 110, 3), 'defend': ('-defend', 150, None)}),
    'condessa': ('Condessa, a Mula', N + 'monsters/horse/horse', mula, {'idle': ('.png', 1000, None), 'attack': ('-attack[1~7]', 85, 4), 'defend': ('-defend-[1~2]', 120, None)}),
    'bilhete': ('Bilhete, o Hipogrifo', N + 'dwarves/gryphon-rider-flying-', castanho, {'idle': ('1 2 3 4 5 6 7 8', 100, None), 'move': ('1 2 3 4 5 6 7 8', 70, None), 'attack': ('6 7 8 1 2 3 4 5', 65, 5), 'defend': ('4 5', 120, None)}),
    'credores': ('Credor de Drusk', N + 'orcs/warrior', equipe, {'idle': ('.png -breeze-[1~5]', 200, None), 'attack': ('-attack-[1~7]', 85, 5), 'defend': ('-defend-[1~2]', 120, None)}),
    'tum': ('Tum, o Condenado', N + 'trolls/troll-hero', pena_trol, {'idle': ('.png', 1000, None), 'attack': ('-attack-se-[1~6]', 100, 4), 'defend': ('-defend-[1~2]', 120, None)}),
    'cachorro': ('Cachorro', N + 'monsters/direwolf', fita, {'idle': ('.png -idle-[1~4]', 200, None), 'move': ('-moving .png', 120, None), 'attack': ('-moving -attack .png', 140, 1), 'defend': ('-defend-[1~2]', 120, None)}),
    'penn': ('Sargento Penn', N + 'human-loyalists/sergeant', fantasma, {'idle': ('.png', 1000, None), 'attack': ('-attack-sword-[1~4]', 110, 2), 'defend': ('-defend-[1~2]', 120, None)}),
    'ninguem': ('Sor Ninguém', 'campaigns/Eastern_Invasion/images/units/terraent/terraent', prata, {'idle': ('.png 1 2 3 4 5', 170, None), 'attack': ('5 -se-attack -se-attack 1', 130, 1), 'defend': ('-se-defend[1~2]', 120, None)}),
    'lampiao': ('Gárgula do Lampião', N + 'undead/soulless-drake', lampiao, {'idle': ('.png', 1000, None), 'attack': ('.png -attack .png', 140, 1), 'defend': ('-defend', 150, None), 'death': ('-die-[1~4]', 130, None)}),
    'lavadeiras': ('Lavadeira do Cais', None, lavadeira, {'idle': ('0', 1000, None), 'attack': ('1 2 3 4 5', 95, 3), 'defend': ('6 7', 120, None)}),
    'opiniao': ('Opinião', None, catapulta, {'idle': ('0', 1000, None), 'ranged': ('0 1 2 3 3 2 1', 110, 2), 'attack': ('0 1 2 3', 110, 2), 'defend': ('0', 160, None)}),
    'golem-ferro': ('Golem de Ferro', HT + 'mechanical/granite-golem', ferro, {'idle': ('.png', 1000, None), 'attack': ('-attack[1~5]', 120, 3), 'defend': ('-attack1', 160, None)}),
    'armadura-animada': ('Armadura Animada', N + 'human-loyalists/siegetrooper', vazia, {'idle': ('.png', 1000, None), 'attack': ('-attack-[1~6]', 95, 3), 'defend': ('-defend-[1~2]', 120, None)}),
    'ente': ('Ente Ancião', N + 'woses/wose-ancient', equipe, {'idle': ('.png', 1000, None), 'attack': ('-attack-[1~2]', 200, 1), 'defend': ('-defend', 160, None), 'death': ('-die-fall-[1~15]', 80, None)}),
    'urso': ('Urso-das-cavernas', N + 'monsters/bear/bear', equipe, {'idle': ('.png', 1000, None), 'attack': ('-claws[1~6]', 95, 3), 'bite': ('-bite[1~6]', 90, 3), 'defend': ('-defend[1~2]', 120, None)}),
    'genio': ('Gênio do Deserto', N + 'monsters/jinn/jinn', equipe, {'idle': ('.png', 1000, None), 'attack': ('-attack-[1~4]', 110, 2), 'ranged': ('-lightning-[1~5]', 100, 3), 'defend': ('-defend[1~2]', 120, None)}),
    'elemental-fogo': ('Elemental do Fogo', N + 'monsters/fireghost/fireghost', equipe, {'idle': ('-s1 -s4 -s7 -s10 -s13 -s16 -s19 -s22 -s25 -s28', 90, None), 'attack': ('-attack1 -attack2 -attack1', 130, 1), 'ranged': ('-attack1 -ranged2', 160, 1), 'defend': ('-defend', 140, None), 'death': ('-death[1~6]', 100, None)}),
    'roca': ('Roca dos Picos', N + 'monsters/roc', equipe, {'idle': ('-soar[1~6]', 130, None), 'attack': ('-attack -attack-recover', 180, 0), 'defend': ('-defend[1~2]', 120, None)}),
    'alquimista': ('Alquimista', HT + 'alchemist/alchemist', equipe, {'idle': ('.png', 1000, None), 'ranged': ('-throw[1~4]', 120, 2), 'attack': ('-throw[1~2]', 140, 1), 'defend': ('-defend[1~2]', 120, None)}),
    'granadeiro-anao': ('Granadeiro Anão', 'campaigns/The_Hammer_of_Thursagan/images/units/grenadier', equipe, {'idle': ('.png', 1000, None), 'attack': ('-blade[1~9]', 80, 5), 'ranged': ('-throw[1~4]', 130, 2), 'defend': ('-defend[1~2]', 120, None)}),
    'cavaleiro-dourado': ('Cavaleiro da Lança de Ouro', 'campaigns/Eastern_Invasion/images/units/terraent/terraent', equipe, {'idle': ('.png 1 2 3 4 5', 170, None), 'attack': ('5 -se-attack -se-attack 1', 130, 1), 'defend': ('-se-defend[1~2]', 120, None)}),
}
def faz(uid):
    nome, base, trata, an = UNIDADES[uid]; ordem, anims = [], {}
    def idx(q):
        q = int(q) if base is None else base + ('' if q == '.png' else q)
        if q not in ordem: ordem.append(q)
        return ordem.index(q)
    for k, (q, ms, golpe) in an.items():
        anims[k] = {'frames': [idx(x) for x in lista(q)], 'ms': ms}
        if golpe is not None: anims[k]['hit'] = golpe
    ims = [trata(q) if base is None else trata(abre(q + '.png')) for q in ordem]; W = max(i.width for i in ims); H = max(i.height for i in ims); W += W % 2; H += H % 2; cel = []
    for i in ims: c = Image.new('RGBA', (W, H)); c.paste(i, ((W - i.width) // 2, (H - i.height) // 2)); cel.append(c)
    bb = [c.getbbox() for c in cel]; m = max(0, min(min(b[0] for b in bb), W - max(b[2] for b in bb)) - 1); t = max(0, min(b[1] for b in bb) - 1); b = min(H, max(b[3] for b in bb) + 1); cel = [c.crop((m, t, W - m, b)) for c in cel]; w, h = cel[0].size; cols = min(8, len(cel)); f = Image.new('RGBA', (cols * w * 2, -(-len(cel) // cols) * h * 2))
    for n, c in enumerate(cel): f.paste(dobra(c), (n % cols * w * 2, n // cols * h * 2))
    alvo = os.path.join(RAIZ, 'assets', 'units', uid + '.webp'); f.save(alvo, quality=88, alpha_quality=100, method=6); corpo = cel[0].getchannel('A').point(lambda v: 255 if v > 200 else 0).getbbox(); print(uid, w * 2, h * 2, len(cel), os.path.getsize(alvo) // 1024, 'KB')
    return {'name': nome, 'faction': 'cruzada', 'unica': True, 'sheet': f'units/{uid}.webp', 'frameW': w * 2, 'frameH': h * 2, 'cols': cols, 'count': len(cel), 'facing': 'right', 'body': [v * 2 for v in corpo], 'anims': anims}, [] if base is None else [q + '.png' for q in ordem]
if __name__ == '__main__':
    p = os.path.join(RAIZ, 'assets', 'units', 'units.json'); J = json.load(open(p, encoding='utf8')); F = {}
    for u in sys.argv[1:] or UNIDADES: J[u], F[u] = faz(u)
    json.dump(J, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(p, 'a').write('\n')
    os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trabalho'), exist_ok=True); q = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trabalho', 'fontes-unidades.json'); json.dump(F, open(q, 'w'), indent=1)
