"""Refaz, a partir do mapa pintado de 1522, a carta que o jogador vê em 1455, o covil depois da batalha e os estandartes da Marcha.
Uso: python3 tools/arte/mapa-1455.py    (precisa de Pillow e numpy; lê a geometria da Marcha com node)
Escreve em assets/map: stonelands-1455, covil-vidro, estandarte-phelles, estandarte-livre."""
import json, os, re, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); MAPA = os.path.join(RAIZ, 'assets', 'map')
js = "const D=require(%s).abrir('marcha-de-ferro').D;console.log(JSON.stringify({n:D.NOS.map(n=>[n.centro,n.area]),t:D.MAPA.terra,w:D.MAPA.largura,h:D.MAPA.altura}))" % json.dumps(os.path.join(RAIZ, 'js', 'jogo.js'))
G = json.loads(subprocess.check_output(['node', '-e', js])); base = Image.open(os.path.join(MAPA, 'stonelands.webp')).convert('RGB'); W, H = base.size; K = W / G['w']
rnd = np.random.default_rng(1455)
arr = lambda im: np.asarray(im).astype(np.float32) / 255
img = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def nuvem(w, h, passo=220, oitavas=5):
    """Ruído suave de 0 a 1"""
    s = np.zeros((h, w), np.float32); t = 0
    for o in range(oitavas):
        p = max(2, passo // 2 ** o); g = Image.fromarray((rnd.random((h // p + 3, w // p + 3)) * 255).astype(np.uint8)); a = .55 ** o
        s += a * np.asarray(g.resize((w + p, h + p), Image.BICUBIC).crop((0, 0, w, h))) / 255; t += a
    s /= t; return np.clip((s - s.min()) / (s.max() - s.min()), 0, 1)

def elipse(cx, cy, rx, ry, dentro=.62, ondas=None):
    """Máscara oval macia, com a borda irregular"""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    if ondas is not None: d = d + (ondas - .5) * .5
    m = np.clip((1 - d) / (1 - dentro), 0, 1); return m * m * (3 - 2 * m)

terra = Image.new('L', (W, H)); d = ImageDraw.Draw(terra)
for p in G['t']: d.polygon([(float(a) * K, float(b) * K) for a, b in re.findall(r'(-?[\d.]+)[ ,]+(-?[\d.]+)', p)], fill=255)
terra = arr(terra.filter(ImageFilter.GaussianBlur(9)))[..., None]; grao = nuvem(W, H)

DRAGAO = [(40, 212), (80, 92), (235, 58), (318, 196), (400, 108), (480, 108), (530, 186), (595, 68), (745, 128), (768, 262), (672, 348), (536, 378), (520, 424), (300, 424), (250, 372), (118, 334)]; FOGO = [(272, 345), (542, 360), (486, 596), (336, 596)]
def recorte(pts, x0, y0, w, h, macio): # pontos medidos numa ampliação de 2,0625 vezes, a partir de (1220, 320)
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(x / 2.0625 + 1220 - x0, y / 2.0625 + 320 - y0) for x, y in pts], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(macio))).astype(np.float32) / 255

def azular(im):
    """O dragão que era azul: tinta azul por cima do vermelho, e o fogo vira raio"""
    x0, y0, x1, y1 = 1220, 320, 1620, 640; w, h = x1 - x0, y1 - y0; r = im.crop((x0, y0, x1, y1)); ha, sa, va = [np.asarray(c).astype(np.float32) for c in r.convert('HSV').split()]
    corpo = ((ha < 17) | (ha > 232)) & (sa > 96); fogo = recorte(FOGO, x0, y0, w, h, 3); m = np.asarray(Image.fromarray((corpo * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255 * recorte(DRAGAO, x0, y0, w, h, 2)
    az = arr(Image.merge('HSV', [Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)) for c in (np.full((h, w), 152.), sa * .9, va * 1.16)]).convert('RGB')); raio = arr(Image.merge('HSV', [Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)) for c in (np.full((h, w), 138.), sa * .5 * (va > 90), va * 1.1)]).convert('RGB'))
    a = arr(r); quente = (((ha < 48) | (ha > 232)) & (sa > 70)).astype(np.float32); mf = (np.asarray(Image.fromarray((quente * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255 * fogo)[..., None]; m = m[..., None]
    a = a * (1 - mf) + raio * mf; a = a * (1 - m) + az * m; o = im.copy(); o.paste(img(a), (x0, y0)); return o

def quebrar(im):
    """A ponte de Hawkhar sem o vão do meio: água copiada de cima e de baixo, e as duas pontas partidas"""
    o = im.copy(); vao = [(1688, 1524), (1712, 1537), (1706, 1556), (1696, 1577), (1660, 1580), (1654, 1566), (1661, 1546), (1674, 1531)]; m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(vao, fill=255); m = m.filter(ImageFilter.GaussianBlur(1.4))
    baixo = ImageChops.offset(im, 14, -36); cima = ImageChops.offset(im, -28, 34); g = Image.new('L', (1, H)); [g.putpixel((0, y), int(255 * min(1, max(0, (y - 1540) / 18)))) for y in range(H)]
    o.paste(Image.composite(baixo, cima, g.resize((W, H))), (0, 0), m); q = 4; x0, y0, w, h = 1630, 1510, 110, 90; r = o.crop((x0, y0, x0 + w, y0 + h)).resize((w * q, h * q), Image.LANCZOS); d = ImageDraw.Draw(r); P = lambda *l: [((x - x0) * q, (y - y0) * q) for x, y in l]
    for pts, cor in ((((1649, 1533), (1659, 1532), (1656, 1537), (1662, 1541), (1655, 1545), (1657, 1551), (1650, 1552)), (168, 156, 138)), (((1724, 1548), (1715, 1541), (1711, 1545), (1714, 1550), (1708, 1553), (1713, 1558), (1723, 1561)), (156, 145, 128))):
        d.polygon(P(*pts), fill=cor); d.line(P(*pts), fill=(66, 54, 48), width=4, joint='curve')
    for px, py, t in ((1664, 1573, 5), (1677, 1577, 4), (1692, 1570, 5), (1699, 1561, 3)): d.polygon(P((px - t, py + t * .5), (px - t * .4, py - t * .8), (px + t * .7, py - t * .5), (px + t, py + t * .7)), fill=(142, 131, 114)); d.line(P((px - t, py + t * .5), (px - t * .4, py - t * .8), (px + t * .7, py - t * .5), (px + t, py + t * .7), (px - t, py + t * .5)), fill=(60, 50, 46), width=3); d.line(P((px - t * 1.4, py + t * .8), (px + t * 1.4, py + t * .8)), fill=(196, 232, 250), width=3)
    o.paste(r.resize((w, h), Image.LANCZOS), (x0, y0)); return o

def carta():
    im = quebrar(azular(base)); a = arr(im); L = (a @ np.array([.3, .59, .11], np.float32))[..., None]
    # a região inteira mais seca e fria que em 1522
    seco = L * np.array([1.02, .95, .84], np.float32) * .5 + a * .5; r = arr(im.convert('HSV')); verm = (((r[..., 0] < .045) | (r[..., 0] > .94)) & (r[..., 1] > .42))[..., None]; seco = np.where(verm, L * np.array([1.0, .9, .78], np.float32), seco)
    out = a * (1 - terra) + (seco * (.80 + .2 * grao[..., None])) * terra
    # o que ainda não foi construído: desenho a tinta, no papel do cartógrafo
    cinza = Image.fromarray((L[..., 0] * 255).astype(np.uint8)); inv = ImageChops.invert(cinza).filter(ImageFilter.GaussianBlur(5)); g = arr(cinza)
    traco = np.clip(g / np.clip(1 - arr(inv), .06, 1), 0, 1) ** 2.1; papel = np.array([.83, .73, .55], np.float32) * (.82 + .26 * nuvem(W, H, 90, 4)[..., None]); tinta = np.array([.27, .17, .13], np.float32); esboco = papel * traco[..., None] + tinta * (1 - traco[..., None]); esboco = esboco * .86 + (L * np.array([1, .9, .74], np.float32)) * .14
    ruina = np.clip((L - .5) * 1.12 + .40, 0, 1) * np.array([.98, .92, .88], np.float32) * .8 + a * .2
    for i, (c, ar) in enumerate(G['n']):
        cx, cy, rx, ry = c[0] / 100 * W, c[1] / 100 * H, ar[0] / 100 * W * 1.2, ar[1] / 100 * H * 1.22
        if i in (1, 4, 5, 6, 8): m = elipse(cx, cy, rx, ry, .55, grao)[..., None]; out = out * (1 - m) + esboco * m
        elif i in (3, 10, 13): m = elipse(cx, cy, rx, ry, .5, grao)[..., None] * (.55 if i == 3 else .85); out = out * (1 - m) + ruina * m
        elif i == 0: m = elipse(cx, cy, rx * 1.15, ry * 1.2, .5, grao)[..., None] * .8; out = out * (1 - m) + a * m
        elif i == 9: m = elipse(cx, cy, rx * 1.2, ry * 1.2, .7)[..., None]; out = out * (1 - m) + a * m * .94
    img(out).save(os.path.join(MAPA, 'stonelands-1455.webp'), quality=80, method=6)

def covil():
    """O covil depois: sem dragão pintado, só pedra, e a areia que virou vidro onde caía o raio"""
    x0, y0, w, h = 1170, 290, 490, 390; a = arr(azular(base).crop((x0, y0, x0 + w, y0 + h))); morro = arr(base.crop((1810, 275, 1810 + w, 275 + h))); m = np.clip(recorte(DRAGAO, x0, y0, w, h, 9) * 4, 0, 1)[..., None]
    a = a * (1 - m) + morro * m; f = recorte(FOGO, x0, y0, w, h, 5)[..., None]; a = a * (1 - f * .45) + np.array([.62, .84, .86], np.float32) * f * .45; img(a).save(os.path.join(MAPA, 'covil-vidro.webp'), quality=86)

def estandartes():
    e = Image.open(os.path.join(MAPA, 'estandarte-cormyr.webp')).convert('RGBA'); a = np.asarray(e).copy(); w, h = e.size
    r, g, b, al = [a[..., k].astype(np.float32) for k in range(4)]; ouro = (r > b * 1.02) & (al > 200); yy, xx = np.mgrid[0:h, 0:w]; miolo = (xx > 42) & (xx < 172) & (yy > 52) & (yy < 222) & (al > 200)
    dr = np.asarray(Image.fromarray(((ouro & miolo) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0; tom = np.array([a[..., k][miolo & ~dr].mean() for k in range(3)]); onda = nuvem(w, h, 60, 3)[..., None]; limpo = a.copy(); pano = np.clip(tom * (.78 + .5 * onda), 0, 255)
    mm = np.asarray(Image.fromarray(((miolo & dr) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)[..., None] / 255; limpo[..., :3] = (a[..., :3] * (1 - mm) + pano * mm).astype(np.uint8)
    em = Image.open(os.path.join(RAIZ, 'assets', 'casas', 'phelles-emblema.webp')).convert('RGB').resize((158, 126), Image.LANCZOS); q = np.asarray(em).astype(np.float32); key = np.clip((q[..., 0] - q[..., 2] * 1.05) / 34, 0, 1); p = Image.fromarray(limpo); p.paste(Image.fromarray(np.clip(q * 1.12 + 6, 0, 255).astype(np.uint8)), (31, 74), Image.fromarray((key * 255).astype(np.uint8)))
    p.save(os.path.join(MAPA, 'estandarte-phelles.webp'), quality=92)
    # cidade livre: pano cru, borda de ouro, uma torre de portas abertas
    l = limpo.astype(np.float32); roxo = (l[..., 0] < l[..., 2] * 1.25) & (xx > 29) & (l[..., 3] > 0); v = l[..., :3].max(-1) / 255; cru = np.array([232, 220, 190], np.float32) * np.clip(.2 + 1.7 * v, 0, 1.1)[..., None]; l[..., :3] = np.where(roxo[..., None], np.clip(cru, 0, 255), l[..., :3])
    f = Image.fromarray(l.astype(np.uint8)); s = Image.new('RGBA', (w * 4, h * 4)); d = ImageDraw.Draw(s); t = lambda *pts: [(x * 4, y * 4) for x, y in pts]; cor = (72, 48, 92, 255)
    d.polygon(t((78, 96), (88, 96), (88, 106), (98, 106), (98, 96), (112, 96), (112, 106), (122, 106), (122, 96), (132, 96), (132, 120), (126, 126), (126, 186), (84, 186), (84, 126), (78, 120)), fill=cor); d.pieslice([94 * 4, 140 * 4, 116 * 4, 166 * 4], 180, 360, fill=(232, 220, 190, 255)); d.rectangle([94 * 4, 152 * 4, 116 * 4, 186 * 4], fill=(232, 220, 190, 255)); s = s.resize((w, h), Image.LANCZOS); f.alpha_composite(s); f.save(os.path.join(MAPA, 'estandarte-livre.webp'), quality=92)

carta(); covil(); estandartes()
for n in ('stonelands-1455', 'covil-vidro', 'estandarte-phelles', 'estandarte-livre'): print(n, os.path.getsize(os.path.join(MAPA, n + '.webp')) // 1024, 'KB')
