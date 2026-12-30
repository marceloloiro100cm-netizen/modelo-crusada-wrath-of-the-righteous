"""Pinta o mapa das Helmlands de 1370 com recortes dos mapas regionais do autor, costurados por corte de grafo (PyMaxflow).
Uso: python pinta.py <pasta dos mapas> <helmlands 1522 png> <pasta de saída>. Sai em 2400 x 1600; ampliar depois."""
import sys, json, heapq, numpy as np, cv2, maxflow
from scipy import ndimage as nd
from rede import *
P, H1522, OUT = sys.argv[1] + '/', sys.argv[2], sys.argv[3] + '/'
rnd = np.random.default_rng(1370)
F = {k: cv2.imread(v).astype(np.float32) for k, v in dict(C=P+'crownlands.webp', S=P+'swordmark.png', M=P+'shieldmark.webp', V=P+'volkumburgh.webp', H=H1522).items()}
def ruim(a):  # letreiro, estrada, limite, bandeira
    b, g, r = a[..., 0], a[..., 1], a[..., 2]
    rosa = (r > 165) & (r - g > 62) & (r - b > 40) & (np.abs(g - b) < 48); roxo = (r > 90) & (b > 105) & (r - g > 28) & (b - g > 38)
    creme = (r > 236) & (g > 210) & (b > 170) & (r - b > 12); azul = (b > 165) & (b - r > 70)
    m = rosa | roxo | azul; m |= nd.binary_opening(creme, iterations=1); return nd.binary_dilation(m, iterations=2)
T = {
 'campo': [('V',672,900,1090,985),('V',832,255,968,350),('V',910,440,1040,500),('H',560,548,830,602),('H',580,398,640,430),('C',1196,312,1290,372),('C',1222,372,1290,420),('C',905,592,1000,610),('H',1232,522,1334,575),('V',620,880,700,905),('V',1230,205,1500,235)],
 'mata': [('H',560,592,700,660),('H',384,575,486,663),('H',62,655,200,752),('H',347,727,438,828),('H',777,602,822,690),('C',692,118,828,188),('C',1140,692,1248,772),('H',705,582,858,623),('H',560,592,700,660),('H',62,655,200,752)],
 'pinho': [('V',24,215,90,415),('V',24,32,130,110),('V',24,215,90,415)],
 'monte': [('V',1215,222,1478,383),('V',1190,790,1470,985),('V',1190,610,1380,780),('V',865,790,1175,895),('V',705,594,895,662)],
 'neve': [('V',795,36,1095,113),('V',250,24,555,118),('V',525,140,855,203)],
 'morro': [('V',485,550,655,596),('V',384,268,478,328),('V',195,202,298,258),('V',604,238,698,288),('V',685,775,855,885),('V',395,810,560,860),('V',312,443,478,478)],
 'sequoia': [('H',500,205,626,290),('H',560,150,626,230),('H',748,118,858,163),('H',500,205,626,290)],
}
ALVO = {'campo': 'H0', 'mata': 'H1'}
def lab(a): return cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
def delab(a): return cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
REF = {'campo': lab(F['H'][548:602, 560:830]).reshape(-1, 3), 'mata': lab(F['H'][655:752, 62:200]).reshape(-1, 3)}
def acerta(p, t, f):
    q = lab(p); r = REF[t]; m, s = q.reshape(-1, 3).mean(0), q.reshape(-1, 3).std(0); alvo = (q - m) * (1 + f * (r.std(0) / (s + 1e-3) - 1)) + m + f * (r.mean(0) - m); return delab(alvo)
PEC = {}
for t, l in T.items():
    PEC[t] = []
    for m, a, b, c, d in l:
        p = F[m][b:d, a:c]; bad = ruim(p)
        if t == 'campo': p = acerta(p, 'campo', .75); p = delab(lab(p) + np.float32([0, -5, -7]))
        if t in ('monte', 'neve', 'morro'): q = lab(p); verde = (q[..., 1] < 126) & (q[..., 2] > 138); q2 = lab(acerta(p, 'campo', .5)); w = cv2.GaussianBlur(verde.astype(np.float32), (0, 0), 2)[..., None]; p = delab(q * (1 - w) + q2 * w)
        if t == 'pinho': p = acerta(p, 'mata', .35)
        PEC[t].append((p, bad))
        PEC[t].append((p[:, ::-1].copy(), bad[:, ::-1].copy()))
# ---------- rótulos do terreno ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def ruido(e, a, s): g = np.random.default_rng(s).standard_normal((int(H / e) + 3, int(W / e) + 3)).astype(np.float32); return a * cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)
n1, n2 = ruido(130, 34, 1) + ruido(50, 14, 2), ruido(160, 40, 3) + ruido(45, 16, 4)
def elipse(cx, cy, rx, ry): return 1 - np.sqrt(((xx - cx + n1) / rx) ** 2 + ((yy - cy + n2) / ry) ** 2)
def curva(pts): return np.interp(xx[0], *zip(*pts))[None, :]
L = np.zeros((H, W), np.uint8); C = ['campo', 'mata', 'monte', 'neve', 'morro', 'sequoia', 'pinho']
L[yy + n2 > curva([(0, 850), (250, 860), (560, 900), (900, 930), (1200, 960), (1330, 1000), (1520, 1130), (1700, 1330), (1760, 1500), (2400, 1560)])] = 1
for e in [(1640, 1120, 90, 60), (1130, 700, 110, 45), (930, 700, 90, 40), (2340, 1010, 150, 130), (540, 640, 70, 60), (1600, 690, 90, 45), (1980, 1110, 100, 50), (2230, 1130, 170, 70)]: L[elipse(*e) > 0] = 1
for e in [(760, 380, 110, 60), (1290, 330, 90, 70), (1580, 400, 80, 50), (2020, 690, 120, 50), (120, 620, 110, 60), (2330, 830, 90, 70), (540, 330, 100, 40), (1960, 420, 80, 45)]: L[elipse(*e) > 0] = 6
for e in [(780, 960, 110, 55), (1000, 860, 60, 30), (1660, 560, 70, 45), (1960, 800, 95, 45), (2080, 600, 150, 60), (130, 830, 80, 40), (1700, 700, 70, 35), (1560, 1420, 110, 60), (1290, 720, 45, 25), (2160, 1010, 80, 35), (620, 1240, 90, 50), (1840, 860, 60, 28), (420, 440, 60, 30)]: L[elipse(*e) > 0] = 4
for e in [(1960, 560, 170, 70), (2320, 420, 130, 150), (1830, 480, 90, 60), (90, 420, 170, 200), (2090, 420, 120, 70), (2340, 640, 110, 90), (2040, 520, 110, 60)]: L[elipse(*e) > 0] = 2
L[yy + n1 < curva([(0, 330), (330, 300), (560, 290), (800, 250), (1000, 210), (1300, 230), (1560, 270), (1800, 250), (2100, 200), (2400, 260)])] = 2
L[yy + n2 < curva([(0, 170), (400, 190), (900, 130), (1300, 150), (1700, 160), (2100, 110), (2400, 150)])] = 3
L[(elipse(1100, 350, 250, 150) > 0) & (yy > 170)] = 5
for i, n in enumerate(N):  # clareira em volta de cada lugar
    r = 78 if n[4] in ('cidade', 'cidadela') else 46
    serra = n[0] in ('crag', 'lastrest', 'wyvernwatch', 'quedas', 'porta')
    d = np.hypot((xx - n[2] + n1 * .5) / 1.25, yy - n[3] + n2 * .5); L[d < r] = 4 if serra else 0
lago = elipse(2250, 1370, 330, 150) > 0; lago |= (xx > 2300) & (yy + n1 > 1290) & (yy + n1 < 1500); lago = nd.binary_opening(lago, iterations=6)
# ---------- costura ----------
tela = np.zeros((H, W, 3), np.float32); feito = np.zeros((H, W), bool)
def costura(p, bad, x, y, quer, forca=None):
    """põe p em (x, y); quer: onde a peça deve ficar; bad: onde não pode"""
    h, w = p.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 - x0 < 12 or y1 - y0 < 12: return
    s = np.s_[y0 - y:y1 - y, x0 - x:x1 - x]; p, bad = p[s], bad[s]; c = np.s_[y0:y1, x0:x1]; velho, tem = tela[c], feito[c]; q = quer[c]; h, w = q.shape
    borda = np.zeros((h, w), bool); borda[:1] = y0 > 0; borda[-1:] = y1 < H; borda[:, :1] = x0 > 0; borda[:, -1:] = x1 < W
    dif = np.abs(p - velho).sum(2) + 6
    fica = ((borda | ~nd.binary_dilation(q, iterations=14)) & tem) | bad; miolo = nd.binary_erosion(q & ~bad, iterations=9) & ~nd.binary_dilation(borda, iterations=16)
    if forca is not None: miolo |= forca[s]
    entra = ((~tem) | miolo) & ~bad
    if entra.sum() < 40: return
    g = maxflow.Graph[float](h * w, h * w * 2); ids = g.add_grid_nodes((h, w))
    d = np.where(tem, dif, 900.)
    g.add_grid_edges(ids, weights=d, structure=np.array([[0, 0, 0], [0, 0, 1], [0, 1, 0]]), symmetric=True)
    g.add_grid_tedges(ids, np.where(entra, 1e7, 0), np.where(fica & ~entra, 1e7, 0)); g.maxflow()
    novo = ~g.get_grid_segments(ids); novo &= ~(bad); a = cv2.GaussianBlur(novo.astype(np.float32), (0, 0), .8)[..., None]; a[~tem & novo] = 1
    tela[c] = velho * (1 - a) + p * a; feito[c] |= novo
for t in ('campo', 'morro', 'pinho', 'mata', 'sequoia', 'neve', 'monte'):
    k = C.index(t); quer = np.ones((H, W), bool) if t == 'campo' else L == k; falta = quer.copy(); ult = -1; tent = 0
    while falta.any() and tent < (4000 if t == 'campo' else 900):
        tent += 1; ys = np.flatnonzero(falta.any(1)); y0 = ys[0]; xs = np.flatnonzero(falta[y0]); px = rnd.choice(xs) if t != 'campo' else xs[0]
        i = rnd.integers(len(PEC[t])); 
        if i // 2 == ult // 2: i = rnd.integers(len(PEC[t]))
        ult = i; p, bad = PEC[t][i]; h, w = p.shape[:2]; mx, my = int(w * (.5 if t != 'campo' else .16)), int(h * .16)
        costura(p, bad, int(px) - mx, int(y0) - my, quer)
        falta[max(0, y0 - my + int(h * .1)):max(0, y0 - my + int(h * .72)), max(0, px - mx + int(w * .1)):max(0, px - mx + int(w * .9))] = False; falta[y0, px] = False
    
# buracos que sobraram
for _ in range(60):
    b = ~feito
    if not b.any(): break
    y0, x0 = np.argwhere(b)[0]; p, bad = PEC['campo'][rnd.integers(len(PEC['campo']))]; costura(p, bad, int(x0 - p.shape[1] * .4), int(y0 - p.shape[0] * .4), b)
b = (~feito).astype(np.uint8); tela = cv2.inpaint(np.clip(tela, 0, 255).astype(np.uint8), b, 4, cv2.INPAINT_TELEA).astype(np.float32)
# ---------- lago ----------
dl = cv2.distanceTransform(lago.astype(np.uint8), cv2.DIST_L2, 5); ag = F['M'][897:950, 528:634]; ag = np.concatenate([ag, ag[:, ::-1]], 1); ag = np.concatenate([ag, ag[::-1]], 0); agua = np.tile(ag, (H // ag.shape[0] + 1, W // ag.shape[1] + 1, 1))[:H, :W]
def poe(m, cor, s=1.): global tela; a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)[..., None]; tela = tela * (1 - a) + np.asarray(cor, np.float32) * a
poe(nd.binary_dilation(lago, iterations=7), (96, 150, 176), 2); poe(nd.binary_dilation(lago, iterations=2), (40, 70, 80), 1)
claro = np.exp(-dl / 13)[..., None]; poe(lago, agua * (1 - .55 * claro) + np.float32([236, 196, 96]) * .55 * claro, .8)
# ---------- rios ----------
def liso(p, n=14):
    p = np.asarray(p, np.float32); o = [p[0]]
    q = np.vstack([p[0] * 2 - p[1], p, p[-1] * 2 - p[-2]])
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n + 1)[1:]: a, b, c, d = q[i - 1:i + 3]; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
rio = np.zeros((H, W), np.uint8)
for nome, pts in RIOS.items():
    q = liso(pts, 24); s = np.cumsum(np.r_[0, np.hypot(*np.diff(q, axis=0).T)]); f = rnd.uniform(0, 6, 3); d = np.gradient(q, axis=0); d /= np.hypot(*d.T)[:, None] + 1e-6
    q = q + np.stack([-d[:, 1], d[:, 0]], 1) * (np.sin(s / 19 + f[0]) * 9 + np.sin(s / 47 + f[1]) * 10 + np.sin(s / 8.5 + f[2]) * 2.2)[:, None]; RIOS[nome] = q
    lar = 5 + 9 * np.clip(s / s[-1], 0, 1); camada = lambda k, m=0: [cv2.circle(M_, (int(a * 8), int(b * 8)), int(max(1, (l * k + m) * 8 / 2)), 1, -1, cv2.LINE_AA, 3) for (a, b), l in zip(np.stack([np.interp(np.arange(0, s[-1], 1.5), s, q[:, j]) for j in (0, 1)], 1), np.interp(np.arange(0, s[-1], 1.5), s, lar))]
    for k, m, cor, b in ((1, 8, (74, 118, 120), 2.2), (1, 2.4, (84, 58, 34), .9), (1, 0, (196, 124, 40), .8), (.4, 0, (226, 172, 92), 1.6)): M_ = np.zeros((H, W), np.uint8); camada(k, m); poe(M_ & ~lago, cor, b)
    M_ = np.zeros((H, W), np.uint8); camada(1, 2); rio |= M_
    for a in range(0, int(s[-1]), 5):  # brilhos da corrente
        i = np.searchsorted(s, a); 
        if i < len(q) - 3 and not lago[int(np.clip(q[i][1], 0, H - 1)), int(np.clip(q[i][0], 0, W - 1))]: o = rnd.uniform(-.4, .4) * lar[i]; v = np.array([-d[i][1], d[i][0]]) * o; e = q[i] + v; z = e + d[i] * rnd.uniform(2, 5); cv2.line(tela, tuple(int(k * 8) for k in e), tuple(int(k * 8) for k in z), ((250, 226, 176) if rnd.random() < .6 else (150, 88, 24)), 1, cv2.LINE_AA, 3)
# ---------- estradas: o caminho mais barato pelo terreno ----------
Q = 8; h, w = H // Q, W // Q; cst = np.float32([1, 1.7, 5, 14, 2.6, 2.1, 1.7])[cv2.resize(L, (w, h), interpolation=cv2.INTER_NEAREST)]
cst += 60 * cv2.resize(nd.binary_dilation(lago, iterations=12).astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA); cst += 9 * (cv2.resize(rio.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) > .15); cst *= np.clip(cv2.resize(np.exp(ruido(75, .75, 21) + ruido(34, .45, 22)), (w, h), interpolation=cv2.INTER_AREA), .3, 5); cst = cv2.GaussianBlur(cst, (0, 0), 1.)
def rota(a, b):
    c = cst.copy(); gy, gx = np.mgrid[0:h, 0:w]
    for n in N:
        if n[0] not in (a, b): c += 25 * (np.hypot((gx - n[2] / Q) / 1.3, gy - (n[3] + 6) / Q) < (9 if n[4] == 'cidade' else 7))
    A, B = [(int((N[I[k]][3] + (34 if N[I[k]][4] in ('cidade', 'cidadela') else 16)) / Q), int(N[I[k]][2] / Q)) for k in (a, b)]; D = np.full((h, w), 1e9); D[A] = 0; pai = {}; f = [(0, A)]
    while f:
        d, u = heapq.heappop(f)
        if u == B: break
        if d > D[u]: continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                v = (u[0] + dy, u[1] + dx)
                if (dy or dx) and 0 <= v[0] < h and 0 <= v[1] < w:
                    e = d + c[v] * (1.414 if dy and dx else 1)
                    if e < D[v]: D[v] = e; pai[v] = u; heapq.heappush(f, (e, v))
    r = [B]
    while r[-1] != A: r.append(pai[r[-1]])
    r = np.float32([(x * Q + Q / 2, y * Q + Q / 2) for y, x in r[::-1]]); m = len(r); s = min(2.6, m / 8); z = np.stack([nd.gaussian_filter1d(r[:, j], s, mode='nearest') for j in (0, 1)], 1); z[0], z[-1] = r[0], r[-1]
    for u, v in zip(z, z[1:]): cst[int(v[1] / Q), int(v[0] / Q)] = min(cst[int(v[1] / Q), int(v[0] / Q)], .8)  # estrada feita chama estrada
    return z, float(D[B])
CAM = []
for a, b, t in sorted(E, key=lambda e: ('real', 'trilha', 'dificil').index(e[2])):
    z, cu = rota(a, b); s = np.cumsum(np.r_[0, np.hypot(*np.diff(z, axis=0).T)]); CAM.append(dict(de=a, para=b, tipo=t, comprimento=round(float(s[-1])), custo=round(cu, 1), pontos=[[round(float(k), 1) for k in p] for p in z[::2]] + [[round(float(k), 1) for k in z[-1]]]))
    u = np.arange(0, s[-1], 1.); q = np.stack([np.interp(u, s, z[:, j]) for j in (0, 1)], 1); pt = (q * 8).astype(np.int32)
    M1, M2 = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    if t == 'real': cv2.polylines(M1, [pt], False, 1, 8, cv2.LINE_AA, 3); cv2.polylines(M2, [pt], False, 1, 4, cv2.LINE_AA, 3)
    else:
        p1, p2 = (9, 6) if t == 'trilha' else (4, 7)
        for k in range(0, len(q) - p1, p1 + p2): cv2.polylines(M1, [pt[k:k + p1]], False, 1, 6 if t == 'trilha' else 5, cv2.LINE_AA, 3); cv2.polylines(M2, [pt[k:k + p1]], False, 1, 3 if t == 'trilha' else 2, cv2.LINE_AA, 3)
    poe(M1, (214, 236, 250), .7); poe(M2, (44, 40, 206) if t == 'real' else (40, 48, 176), .6)
for q in RIOS.values(): pass
# ---------- cidades e fortalezas ----------
Z = {  # recorte: mapa, retângulo, estandarte a evitar, escala
 'grande': ('V',632,300,866,426,(752,282,828,368),1.3), 'muralha': ('V',878,664,1054,772,None,1.12), 'ponte-alta': ('V',925,138,1088,240,(1012,100,1076,176),1.05), 'castelo': ('V',586,36,718,128,(660,30,718,100),1.1), 'leste': ('V',1050,496,1220,606,(1138,466,1198,534),1.1),
 'oeste': ('V',395,163,516,240,(448,116,516,190),1.), 'verde': ('V',252,282,364,364,(303,248,366,322),1.), 'baixo': ('V',113,463,240,548,(170,430,238,504),1.05), 'azul': ('V',363,533,482,604,(418,488,480,560),1.05), 'sul': ('V',606,648,744,732,(666,610,738,692),1.), 'torres': ('V',838,416,942,500,None,.95), 'torre': ('V',598,416,680,500,None,.9), 'posto': ('V',116,131,168,184,None,1.1), 'vila': ('V',150,606,240,644,None,1.05),
 'gruta': ('H',100,215,186,340,None,1.15), 'porta-serra': ('H',1176,328,1238,402,None,1.05), 'halfling': ('H',148,572,232,642,None,1.05), 'salao': ('H',344,868,438,934,None,1.05), 'salao2': ('H',170,712,240,772,None,1.05), 'forja': ('H',466,720,544,802,None,1.05), 'ponte': ('H',1152,694,1230,784,None,1.15), 'moinho': ('H',1328,532,1424,618,None,1.05), 'staghunt': ('H',404,328,484,394,None,1.1), 'torre-t': ('S',1092,218,1148,280,None,1.05), 'aunk': ('H',952,806,1044,892,None,1.15)}
POR = dict(arabel='grande', flores='sul', eveningstar='muralha', tyrluk='leste', torrinville='oeste', quedas='gruta', solar='staghunt', redspring='baixo', bridlehold='vila', slingdyke='posto', crag='castelo', lastrest='verde', wyvernwatch='azul', wingaxe='porta-serra', border='torre-t', bospir='moinho', yeoman='ponte', cais='vila', blisterfoot='vila', aunkspear='aunk', knightswood='forja', dhedluk='salao2', collinwood='halfling', stag='salao', campo='vila', vale='vila')
def carimbo(nome, x, y, vira=False):
    m, a, b, c, d, ban, e = Z[nome]; p = F[m][b:d, a:c]; bad = np.zeros(p.shape[:2], bool)
    r = p; rosa = (r[..., 2] > 170) & (r[..., 2] - r[..., 1] > 70) & (np.abs(r[..., 1] - r[..., 0]) < 40) & (r[..., 1] > 95); bad |= nd.binary_dilation(rosa, iterations=1) & (np.mgrid[0:p.shape[0], 0:p.shape[1]][0] > p.shape[0] * .8)
    if nome == 'grande': bad[:74, :58] = True; bad[60:, :22] = True
    if ban: bad[max(0, ban[1] - b):max(0, ban[3] - b), max(0, ban[0] - a):max(0, ban[2] - a)] = True
    if m == 'V':  # chão no tom do campo; nada de água solta
        if nome not in ('torres', 'torre'): bad |= nd.binary_dilation((p[..., 0] > 150) & (p[..., 0] - p[..., 2] > 60), iterations=2)
        q = lab(p); solo = (q[..., 2] > 146) & (q[..., 1] < 134) & (q[..., 0] > 105); z = delab(lab(acerta(p, 'campo', .75)) + np.float32([0, -5, -7])); k = cv2.GaussianBlur(nd.binary_opening(solo).astype(np.float32), (0, 0), 1.5)[..., None]; p = p * (1 - k) + z * k
    p = cv2.resize(p, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC); bad = cv2.resize(bad.astype(np.uint8), (p.shape[1], p.shape[0])) > 0
    if vira: p, bad = p[:, ::-1], bad[:, ::-1]
    h, w = p.shape[:2]; gy, gx = np.mgrid[0:h, 0:w]; f = ((gx - w / 2) / (w * .44)) ** 2 + ((gy - h * .55) / (h * .43)) ** 2 < 1; f &= ~bad; X, Y = int(x - w / 2), int(y - h * .72); q = np.zeros((H, W), bool); q[max(0, Y):Y + h, max(0, X):X + w] = True; costura(p.copy(), bad.copy(), X, Y, q, f)
for i, n in sorted(enumerate(N), key=lambda k: k[1][3]):
    if n[0] == 'arabel': carimbo('oeste', n[2] - 95, n[3] - 28); carimbo('torres', n[2] + 105, n[3] - 26); carimbo('grande', n[2], n[3]); carimbo('vila', n[2] + 70, n[3] + 52); carimbo('vila', n[2] - 95, n[3] + 48, True)
    elif n[0] == 'eveningstar': carimbo('torre', n[2] + 78, n[3] - 38); carimbo('muralha', n[2], n[3])
    elif n[0] in POR: carimbo(POR[n[0]], n[2], n[3], n[0] in ('lastrest', 'cais', 'campo', 'torrinville'))
json.dump(CAM, open(OUT + 'caminhos.json', 'w')); json.dump({k: [[round(float(c), 1) for c in p] for p in v[::4]] for k, v in RIOS.items()}, open(OUT + 'rios.json', 'w'))
np.save(OUT + 'terreno.npy', tela.astype(np.uint8)); np.save(OUT + 'rotulos.npy', L); np.save(OUT + 'lago.npy', lago); cv2.imwrite(OUT + 'terreno.png', np.clip(tela, 0, 255).astype(np.uint8))
