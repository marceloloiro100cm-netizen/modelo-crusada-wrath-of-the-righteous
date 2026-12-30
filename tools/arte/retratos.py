"""Retratos das unidades únicas adaptados de pinturas do Battle for Wesnoth (licenças em assets/CREDITS.md). Os do golem, da mula, da armadura vazia e da catapulta são nossos: cena3d.js e oficio.py.
Uso: python3 tools/arte/retratos.py [ids...]"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from cenas import RAIZ, baixar, lum, ruido
from oficio import desfoca, pincel, rampa
LOCAL = os.environ.get('WESNOTH'); P = 'core/images/portraits/'
def abre(c): return np.asarray((Image.open(os.path.join(LOCAL, P + c)) if LOCAL else baixar(P + c)).convert('RGBA').resize((900, 900), Image.LANCZOS)).astype(np.float32) / 255
def cor(a, m, pontos, forca=.92, ganho=1.0): n = rampa(np.clip(lum(a[..., :3]) * ganho, 0, 1), pontos); m = np.clip(m, 0, 1)[..., None] * forca; b = a.copy(); b[..., :3] = a[..., :3] * (1 - m) + n * m; return b
def hsv(a): mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); return mx, (mx - mn) / np.maximum(mx, .02)
def bilhete():
    a = abre('monsters/gryphon.webp'); mx, s = hsv(a); y, x = np.mgrid[0:900, 0:900] / 900; branco = desfoca(((mx > .5) & (s < .22) & (y < .56)).astype(np.float32), 7); bico = desfoca(((s > .5) & (a[..., 0] > .5) & (y < .4) & (x > .5)).astype(np.float32), 4); m = 1 - np.clip(branco * 1.5 + bico * 1.8, 0, 1); a = cor(a, m, [(0, (16, 8, 6)), (.25, (70, 36, 20)), (.5, (142, 82, 44)), (.75, (206, 146, 88)), (1, (250, 220, 170))], .85, 1.5); return a, (.0, .0, .86)
def colher(): return abre('monsters/young-ogre.webp'), (.07, .0, .66)
def carvalho(): a = abre('woses/ancient-wose.png'); v = desfoca(((a[..., 1] > a[..., 0] * 1.08)).astype(np.float32), 3); o = ruido(900, 900, 160, 4); a = cor(a, v * np.clip(o * 1.7 - .1, 0, 1), [(0, (22, 14, 8)), (.3, (104, 62, 18)), (.6, (196, 128, 40)), (1, (250, 216, 120))], .85, 1.5); return a, (0, .0, 1)
def oleg(): return abre('monsters/bear-alt.webp'), (.04, .0, .92)
def penn():
    a = abre('humans/sergeant.webp'); a = cor(a, np.ones((900, 900)), [(0, (14, 24, 56)), (.25, (44, 76, 138)), (.5, (104, 150, 214)), (.75, (178, 214, 250)), (1, (250, 253, 255))], .94, 1.45); y, x = np.mgrid[0:900, 0:900].astype(np.float32); al = a[..., 3] * (1 - .55 * np.clip((y / 900 - .55) * 2.2, 0, 1) * (.6 + .6 * ruido(900, 900, 120, 7))); cx, cy = 392, 560 # estrela branca dos Purple Dragons de 1352
    t = np.arctan2(x - cx, cy - y); r = np.hypot(x - cx, y - cy); q = np.abs((t / (2 * math.pi / 5) + .5) % 1 - .5) * 2; R = 46 * (1 - .56 * q ** .8); e = desfoca((r < R).astype(np.float32), 1.6); g = np.exp(-(r / 80) ** 2) * .35; a[..., :3] = a[..., :3] * (1 - e[..., None]) + e[..., None] * np.array([1, 1, 1]) ; a[..., :3] = 1 - (1 - a[..., :3]) * (1 - (g * a[..., 3])[..., None] * np.array([.8, .9, 1])); halo = np.clip(desfoca(a[..., 3], 16) - a[..., 3], 0, 1) * .5; a[..., :3] = np.where((a[..., 3] < .02)[..., None], np.array([.55, .75, 1]), a[..., :3]); a[..., 3] = np.clip(al + halo, 0, 1); return a, (.06, .02, .74)
def ninguem():
    a = abre('humans/cavalier.webp'); mx, s = hsv(a); a = cor(a, desfoca((s > .16).astype(np.float32), 4), [(0, (10, 10, 16)), (.3, (64, 68, 84)), (.6, (140, 148, 168)), (1, (240, 244, 250))], .93, 1.05); return a, (.02, .0, .8)
def desenha(a, poli, tom, claro, escuro, sem=1):
    """Pano pintado por cima, com sombra própria e o mesmo contorno escuro da pintura"""
    m = Image.new('L', (900, 900)); ImageDraw.Draw(m).polygon(poli, fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255; d = desfoca(m, 9); gy, gx = np.gradient(d); luz_ = np.clip(.55 - (gx * .7 + gy) * 9 + (ruido(900, 900, 26, sem) - .5) * .5, 0, 1); c = rampa(luz_, [(0, escuro), (.55, tom), (1, claro)]); borda = np.clip(desfoca(m, 3.2) * 2.2, 0, 1) - m * np.clip(desfoca(m, 3) * 1.9 - .9, 0, 1); a[..., :3] = a[..., :3] * (1 - m[..., None]) + c * m[..., None]; a[..., :3] *= 1 - np.clip(borda, 0, 1)[..., None] * .82 * (a[..., 3:] > .1); a[..., 3] = np.maximum(a[..., 3], m); return a
def cachorro():
    a = abre('wolves/wolf-dark.webp'); a[..., :3] = np.clip(a[..., :3] * 1.25 + .02, 0, 1); cl, t, e = (164, 208, 255), (52, 104, 206), (14, 30, 84); X, Y = 452, 590
    for q in ([(X - 6, Y + 6), (X - 58, Y + 118), (X - 92, Y + 108), (X - 74, Y + 66), (X - 36, Y - 2)], [(X + 4, Y + 6), (X + 44, Y + 132), (X + 72, Y + 106), (X + 92, Y + 116), (X + 40, Y - 2)], [(X - 8, Y), (X - 62, Y - 44), (X - 122, Y - 52), (X - 132, Y - 8), (X - 112, Y + 34), (X - 56, Y + 28)], [(X + 8, Y), (X + 60, Y - 46), (X + 118, Y - 50), (X + 130, Y - 6), (X + 110, Y + 36), (X + 54, Y + 28)], [(X - 24, Y - 24), (X + 22, Y - 26), (X + 27, Y + 22), (X - 22, Y + 25)]): a = desenha(a, q, t, cl, e, q[1][0])
    return a, (.06, .02, .82)
def tum():
    a = abre('trolls/troll.png'); cx, cy = 322, 372; q = [(cx + (46 if i % 2 == 0 else 19) * math.sin(i * math.pi / 5 + .12), cy - (46 if i % 2 == 0 else 19) * math.cos(i * math.pi / 5 + .12)) for i in range(10)]; a = desenha(a, q, (206, 160, 70), (255, 240, 180), (84, 50, 14), 3); return a, (.03, .05, .8)
R = dict(bilhete=bilhete, colher=colher, carvalho=carvalho, oleg=oleg, penn=penn, ninguem=ninguem, cachorro=cachorro, tum=tum)
if __name__ == '__main__':
    for n in sys.argv[1:] or R:
        a, (x, y, l) = R[n](); b = a.copy(); b[..., :3] = pincel(a[..., :3], 2) * .7 + a[..., :3] * .3; im = Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').crop((int(x * 900), int(y * 900), int((x + l) * 900), int((y + l) * 900))).resize((448, 448), Image.LANCZOS); f = os.path.join(RAIZ, 'assets', 'portraits', f'u-{n}.webp'); im.save(f, quality=86, method=6); print(n, os.path.getsize(f) // 1024, 'KB')
