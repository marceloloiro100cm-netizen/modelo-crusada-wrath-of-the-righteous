"""Pinturas inteiras feitas por código: a cena é modelada e iluminada em 3D (Blender como módulo Python) e depois passada a pincel, tinta e hachura.
Nenhuma imagem de terceiros entra aqui, a não ser no caderno (mesa, pena, tinteiro e chifre de mathbrush, CC BY-SA 4.0).
Preparo:  uv venv -p python3.13 .v && uv pip install -p .v/bin/python bpy==5.2.6 numpy scipy opencv-python-headless pillow scikit-image OpenEXR fonttools brotli
Uso:      python tools/arte/pinturas.py <obra> [render|acaba]      Obras: ver OBRAS, no fim.   ESCALA=.5 faz um rascunho.
Pastas:   TRABALHO (padrão tools/arte/trabalho) guarda os passes; SAIDA (padrão assets/art) recebe o .webp."""
import math, os, sys, io, time
import numpy as np
import cv2
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
TRAB = os.environ.get('TRABALHO') or os.path.join(AQUI, 'trabalho'); SAIDA = os.environ.get('SAIDA') or os.path.join(RAIZ, 'assets', 'art')
ESC = float(os.environ.get('ESCALA', 1)); AMO = int(os.environ.get('AMOSTRAS', 96)); L, A = 1200, 1000
F = np.float32
os.makedirs(TRAB, exist_ok=True); os.makedirs(SAIDA, exist_ok=True)

# ------------------------------------------------------------------ contas
def sorte(s): return np.random.default_rng(abs(int(s)) if np.isscalar(s) else s)
_G = {}
def ruido(P, passo, sem=0, oit=4, ganho=.5):
    """Ruído suave em 3D (ou 2D) nos pontos P (..., k); devolve 0 a 1, com média .5"""
    P = np.asarray(P, F); k = P.shape[-1]; ch = (k, sem)
    if ch not in _G: _G[ch] = sorte(sem * 7 + k).random((64,) * k if k == 2 else (32,) * k).astype(F)
    G = _G[ch]; s = 0; a = 1; t = 0; f = 1 / passo
    for o in range(oit):
        c = P * f + 7.31 * o + .37 * sem; i = np.floor(c); u = c - i; u = u * u * (3 - 2 * u); c = i + u
        s = s + a * nd.map_coordinates(G, np.moveaxis(c, -1, 0), order=1, mode='grid-wrap'); t += a; a *= ganho; f *= 2.03
    return s / t
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def norma(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def cor(h): h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def fonte(nome, tam, peso=None):
    from fontTools.ttLib import TTFont
    t = os.path.join(TRAB, nome + '.ttf')
    if not os.path.exists(t): f = TTFont(os.path.join(RAIZ, 'assets', 'fonts', nome + '.woff2')); f.flavor = None; f.save(t)
    f = ImageFont.truetype(t, tam)
    if peso: f.set_variation_by_axes([peso])
    return f

MAOS = {'la-belle-aurore': '6.0.0', 'cedarville-cursive': '6.0.0'}
def mao(nome):
    """Letra de mão (Kimberly Geswein, SIL OFL 1.1), baixada do pacote @fontsource e aberta em TTF"""
    t = os.path.join(TRAB, nome + '.ttf')
    if not os.path.exists(t):
        import tarfile, urllib.request; from fontTools.ttLib import TTFont
        z = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(f'https://registry.npmjs.org/@fontsource/{nome}/-/{nome}-{MAOS[nome]}.tgz').read())); f = TTFont(io.BytesIO(z.extractfile(f'package/files/{nome}-latin-400-normal.woff2').read())); f.flavor = None; f.save(t)
    return t

# ------------------------------------------------------------------ Blender
bpy = None
def palco(cam, alvo, angulo, ceu=None, amostras=None, exposicao=1.0):
    """Cena vazia com câmera; ângulo é o campo de visão vertical em graus"""
    global bpy
    import bpy as b; from mathutils import Vector; bpy = b
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = amostras or AMO; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.max_bounces = 6; c.sample_clamp_indirect = 4
    s.render.threads_mode = 'FIXED'; s.render.threads = 4; s.render.resolution_x = int(L * 1.5 * ESC); s.render.resolution_y = int(A * 1.5 * ESC); s.render.film_transparent = False
    d = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', d); s.collection.objects.link(o); s.camera = o; o.location = cam; o.rotation_euler = (Vector(alvo) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); d.sensor_fit = 'VERTICAL'; d.angle = math.radians(angulo); d.clip_end = 5000; d.clip_start = .01
    w = bpy.data.worlds.new('ceu'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    if ceu is not None: bg.inputs[0].default_value = (*ceu[:3], 1); bg.inputs[1].default_value = ceu[3]
    return s
def malha(nome, V, Q, mat=None, idx=1, attrs=None, liso=True, local=None):
    """Cria um objeto a partir de vértices e faces (3 ou 4 lados); attrs são números por vértice, lidos no material"""
    V = np.asarray(V, F); Q = np.asarray(Q, np.int32); m = bpy.data.meshes.new(nome); k = Q.shape[1]
    m.vertices.add(len(V)); m.vertices.foreach_set('co', V.ravel()); m.loops.add(Q.size); m.loops.foreach_set('vertex_index', Q.ravel()); m.polygons.add(len(Q)); m.polygons.foreach_set('loop_start', np.arange(0, Q.size, k, dtype=np.int32)); m.update(calc_edges=True)
    if liso: m.shade_smooth()
    for n, v in (attrs or {}).items():
        v = np.asarray(v, F)
        if v.ndim == 1: m.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', v)
        else: m.attributes.new(n, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.ravel())
    o = bpy.data.objects.new(nome, m); bpy.context.scene.collection.objects.link(o); o.pass_index = idx
    if mat: m.materials.append(getattr(mat, 'm', mat))
    if local: o.location = local
    return o
def grelha(nu, nv, fecha_u=False):
    """Faces de uma malha em grade nu x nv"""
    i = np.arange(nu if fecha_u else nu - 1); j = np.arange(nv - 1); I, J = np.meshgrid(i, j, indexing='ij'); a = I * nv + J; b = ((I + 1) % nu) * nv + J
    return np.stack([a, b, b + 1, a + 1], -1).reshape(-1, 4)
def bolha(sdf, x, y, z):
    """Superfície de um campo de distância avaliado na grade x, y, z"""
    from skimage.measure import marching_cubes
    X = np.stack(np.meshgrid(x, y, z, indexing='ij'), -1).astype(F); d = sdf(X); v, f, _, _ = marching_cubes(d, 0.0, spacing=(x[1] - x[0], y[1] - y[0], z[1] - z[0])); return (v + [x[0], y[0], z[0]]).astype(F), f[:, ::-1].astype(np.int32)
def tubo(pts, r, n=12):
    """Tubo ao longo de pontos, raio r (número ou lista)"""
    P = np.asarray(pts, F); r = np.broadcast_to(np.asarray(r, F), len(P)); T = norma(np.gradient(P, axis=0)); u = np.cross(T[0], [0, 0, 1.0]); u = u if np.linalg.norm(u) > .1 else np.cross(T[0], [0, 1.0, 0]); U = []
    for t in T: u = u - t * (u @ t); u = u / np.linalg.norm(u); U.append(u)
    U = np.array(U); W = np.cross(T, U); a = np.arange(n) * 2 * math.pi / n; V = P[:, None] + r[:, None, None] * (U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None])
    i, j = np.meshgrid(np.arange(len(P) - 1), np.arange(n), indexing='ij'); q = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1).reshape(-1, 4); return V.reshape(-1, 3), q
class No:
    """Pequena gramática para escrever materiais: cada chamada cria um nó e devolve a saída"""
    def __init__(s, nome):
        s.m = bpy.data.materials.new(nome); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.b = s.t.nodes.new('ShaderNodeBsdfPrincipled'); s.o = s.t.nodes.new('ShaderNodeOutputMaterial'); s.t.links.new(s.b.outputs[0], s.o.inputs[0])
    def liga(s, v, e):
        if hasattr(v, 'is_output'): s.t.links.new(v, e)
        elif v is not None:
            if hasattr(v, '__len__'): v = tuple(float(x) for x in v); v = v + (1.0,) if e.type == 'RGBA' and len(v) == 3 else v
            e.default_value = v
    def no(s, tipo, ent={}, saida=0, **k):
        n = s.t.nodes.new('ShaderNode' + tipo)
        for a, v in k.items(): setattr(n, a, v)
        for a, v in ent.items(): s.liga(v, n.inputs[a])
        return n.outputs[saida]
    def pos(s): return s.no('NewGeometry', saida='Position')
    def attr(s, n, vec=False): return s.no('Attribute', saida='Vector' if vec else 'Fac', attribute_name=n)
    def ruido(s, esc, det=5, rug=.6, v=None, dist=0): return s.no('TexNoise', {'Vector': v or s.pos(), 'Scale': esc, 'Detail': det, 'Roughness': rug, 'Distortion': dist})
    def conta(s, op, a, b=0, c=None): e = {0: a, 1: b}; (e.update({2: c}) if c is not None else 0); return s.no('Math', e, operation=op)
    def faixa(s, v, a, b, c=0, d=1): return s.no('MapRange', {'Value': v, 'From Min': a, 'From Max': b, 'To Min': c, 'To Max': d}, interpolation_type='SMOOTHSTEP')
    def mist(s, f, a, b, modo='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = modo; s.liga(f, n.inputs[0]); s.liga(a, n.inputs[6]); s.liga(b, n.inputs[7]); return n.outputs[2]
    def rampa(s, v, pts):
        n = s.t.nodes.new('ShaderNodeValToRGB'); s.liga(v, n.inputs[0]); e = n.color_ramp.elements
        while len(e) < len(pts): e.new(.5)
        for x, (p, c) in zip(e, pts): x.position = p; x.color = (*[float(q) for q in c], 1)
        return n.outputs[0]
    def relevo(s, h, dist=.01, f=1.0, n=None): return s.no('Bump', {'Height': h, 'Distance': dist, 'Strength': f, **({'Normal': n} if n else {})})
    def usa(s, cor=None, rug=.8, normal=None, **k):
        for n, v in {'Base Color': cor, 'Roughness': rug, 'Normal': normal, **k}.items(): s.liga(v, s.b.inputs[n]) if v is not None else 0
        return s.m
def sol(dir_, c, f, ang=1.5):
    from mathutils import Vector
    d = bpy.data.lights.new('sol', 'SUN'); d.color = c; d.energy = f; d.angle = math.radians(ang); o = bpy.data.objects.new('sol', d); o.rotation_euler = Vector(dir_).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def painel(pos, alvo, c, f, tam=1.0):
    from mathutils import Vector
    d = bpy.data.lights.new('area', 'AREA'); d.color = c; d.energy = f; d.size = tam; o = bpy.data.objects.new('area', d); o.location = pos; o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def fotografa(nome):
    """Renderiza e guarda os passes que o acabamento usa"""
    s = bpy.context.scene; v = s.view_layers[0]; bpy.context.view_layer.update(); np.save(os.path.join(TRAB, nome + '-cam.npy'), np.array(s.camera.matrix_world)[:3, :3].astype(F)); v.use_pass_z = v.use_pass_normal = v.use_pass_object_index = v.use_pass_diffuse_color = True
    r = s.render; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.filepath = os.path.join(TRAB, nome + '.exr'); t = time.time(); bpy.ops.render.render(write_still=True)
    d = s.camera.data.dof
    if d.use_dof: d.use_dof = False; s.cycles.samples = 4; s.cycles.use_denoising = False; r.filepath = os.path.join(TRAB, nome + '-traco.exr'); bpy.ops.render.render(write_still=True) # o traço nasce de uma foto sem desfoque
    print(nome, 'render', round(time.time() - t), 's', flush=True)
def passes(nome):
    import OpenEXR
    def le(arq):
        c = {}
        with OpenEXR.File(arq, separate_channels=True) as f:
            for p in f.parts:
                for k, v in p.channels.items(): c[k] = np.asarray(v.pixels, F)
        g = lambda n, cs: np.stack([next(v for k, v in c.items() if k.endswith(n + '.' + q)) for q in cs], -1); nz = lambda ns: next(v for n in ns for k, v in c.items() if k.lower().endswith(n.lower()))
        return dict(a=next(v for k, v in c.items() if k.endswith('Combined.A')), cor=g('Combined', 'RGB'), nor=g('Normal', 'XYZ'), z=nz(['Depth.Z', 'Depth.V', 'Z.V']), id=nz(['IndexOB.X', 'Object Index.X', 'IndexOB.V', 'Object Index.V']))
    p = le(os.path.join(TRAB, nome + '.exr')); t = os.path.join(TRAB, nome + '-traco.exr'); p['cam'] = np.load(os.path.join(TRAB, nome + '-cam.npy'))
    if os.path.exists(t): q = le(t); p.update({k: q[k] for k in ('nor', 'z', 'id')})
    for k in ('nor', 'z', 'id'): p[k] = np.nan_to_num(p[k], nan=0.0, posinf=1e10, neginf=0.0)
    return p

# ------------------------------------------------------------------ pincel e tinta (imagens em 0 a 1, já em cor de tela)
lum = lambda a: a @ np.array([.299, .587, .114], F)
def tela(a, expo=1.0):
    """Luz linear para cor de tela, com ombro suave"""
    a = np.maximum(a * expo, 0); a = a * (2.51 * a + .03) / (a * (2.43 * a + .59) + .14); return np.clip(a, 0, 1) ** (1 / 2.2)
def borra(a, r): return cv2.GaussianBlur(np.asarray(a, F), (0, 0), r) if r > 0 else a
def pincel(a, r=4, q=8.0, setores=8):
    """Pincelada orientada: Kuwahara anisotrópico simplificado, setores pesados pela uniformidade"""
    a = a.astype(F); l = lum(a); gx = cv2.Sobel(l, cv2.CV_32F, 1, 0); gy = cv2.Sobel(l, cv2.CV_32F, 0, 1); E, G_, H = borra(gx * gx, 3), borra(gy * gy, 3), borra(gx * gy, 3); ang = .5 * np.arctan2(2 * H, E - G_) + math.pi / 2
    raiz = np.sqrt((E - G_) ** 2 + 4 * H * H); ani = raiz / (E + G_ + 1e-6); h, w = l.shape; Y, X = np.mgrid[0:h, 0:w].astype(F); ca, sa = np.cos(ang), np.sin(ang); alonga = 1 + ani; num = 0; den = 0
    for k in range(setores):
        t = 2 * math.pi * k / setores; m = 0; m2 = 0; pw = 0
        for rr in (.35, .7, 1.0):
            for dt in (-.3, 0, .3) if rr > .5 else (0,):
                u = math.cos(t + dt) * r * rr * alonga; v = math.sin(t + dt) * r * rr / alonga; c = cv2.remap(a, X + u * ca - v * sa, Y + u * sa + v * ca, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); m = m + c; m2 = m2 + c * c; pw += 1
        m = m / pw; s = np.clip(m2 / pw - m * m, 0, None).sum(-1); g = (1 / (1 + (255 * np.sqrt(s)) ** (q / 2)))[..., None] + 1e-9; num = num + m * g; den = den + g
    return num / den
def fluxo(ang, passo=1.0, n=14, sem=0, grao=1.0):
    """Risco de pena: ruído arrastado ao longo de um campo de direções (LIC). Devolve média 0, desvio 1"""
    h, w = ang.shape; b = borra(sorte(sem).standard_normal((h, w)).astype(F), grao); Y, X = np.mgrid[0:h, 0:w].astype(F); ca, sa = np.cos(ang).astype(F), np.sin(ang).astype(F); s = b.copy()
    for d in (1, -1):
        x, y = X.copy(), Y.copy()
        for i in range(n): c = cv2.remap(ca, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); q = cv2.remap(sa, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); x = x + d * passo * c; y = y + d * passo * q; s += cv2.remap(b, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return (s - s.mean()) / s.std()
def contorno(p, zf=.02, nf=.5, esc=1.0):
    """Mapa de contorno: silhueta (profundidade e objeto) e vinco (direção da superfície). Devolve os dois, de 0 a 1"""
    z = cv2.medianBlur(np.minimum(p['z'], 1e4), 5); lz = np.log(np.maximum(z, 1e-3)); n = borra(p['nor'], .8); i = cv2.medianBlur(p['id'], 5); sil = np.zeros_like(z); vin = np.zeros_like(z); d = max(1, round(esc))
    for ax in (0, 1):
        a, b = np.roll(lz, d, ax), np.roll(lz, -d, ax); sil = np.maximum(sil, suave(zf, zf * 3, np.abs(a + b - 2 * lz))); sil = np.maximum(sil, (np.roll(i, d, ax) != np.roll(i, -d, ax)).astype(F)); na, nb = np.roll(n, d, ax), np.roll(n, -d, ax); vin = np.maximum(vin, suave(nf, nf * 2.6, np.linalg.norm(na - nb, axis=-1)))
    for m in (sil, vin): m[:3] = m[-3:] = 0; m[:, :3] = m[:, -3:] = 0
    return sil, vin
def angulo(p, base=-.9, f=1.0):
    """Direção da pena em cada ponto: contorna a forma; onde a superfície é chata, usa a direção base (radianos)"""
    n = borra(p['nor'], 3); M = p.get('cam'); n = n @ M if M is not None else n; nx, ny = n[..., 0], -n[..., 1]; m = np.hypot(nx, ny); a = np.arctan2(ny, nx) + math.pi / 2; w = suave(.25, .75, m) * f; c = borra(np.cos(2 * a) * w + np.cos(2 * base) * (1 - w), 5); s_ = borra(np.sin(2 * a) * w + np.sin(2 * base) * (1 - w), 5); return .5 * np.arctan2(s_, c)
def riscado(l, r=1.2, k=1.6, corte=.0, dur=26):
    """Traço de nanquim tirado do próprio claro-escuro (diferença de borrões)"""
    d = borra(l, r) - borra(l, r * k); return np.clip(-(d - corte) * dur, 0, 1)
TINTA = np.array([.085, .062, .085], F)
def gravura(a, p, foco=None, ang=None, r=3.2, detalhe=.3, traco=.85, vinco=.55, risco=.5, hachura=.42, luz_=.10, tinta=TINTA, base=-.9, grao=.011, zf=.02, sem=3):
    """O acabamento comum: pincel por baixo, sombra riscada a pena, contorno de peso variado, grão de papel. foco (0 a 1) solta o traço ao longe"""
    h, w = a.shape[:2]; e = w / 1800; foco = np.ones((h, w), F) if foco is None else foco.astype(F); P = np.stack(np.mgrid[0:h, 0:w], -1).astype(F) / e; b = pincel(a, max(1.5, r * e)); b2 = pincel(b, max(1.5, r * 1.6 * e)); f = foco[..., None]; b = (b * (1 - detalhe) + a * detalhe) * f + b2 * (1 - f); b = b * (.97 + .06 * ruido(P, 9, 2, 3)[..., None])
    ang = angulo(p, base) if ang is None else ang; l = borra(lum(b), 2 * e); esc = 1 - l
    li = fluxo(ang, max(.8, 1.1 * e), 13, sem, max(.55, .8 * e)); li2 = fluxo(ang + 1.05, max(.8, 1.1 * e), 11, sem + 1, max(.55, .8 * e)); pena = suave(.15, 1.25, li); pena2 = suave(.35, 1.4, li2)
    h1 = np.clip(suave(.28, .85, esc) * pena * .8 + suave(.62, .95, esc) * pena2 * .6, 0, 1) * hachura * (.25 + .75 * foco); b = b * (1 - h1[..., None]) + b * tinta * 1.8 * h1[..., None]
    b = 1 - (1 - np.clip(b, 0, 1)) * (1 - (suave(.45, .9, l) * suave(.5, 1.5, -li) * luz_ * (.3 + .7 * foco))[..., None] * np.array([1, .95, .85], F))
    peso = .55 + .75 * ruido(P, 90, 6, 3); sil, vin = contorno(p, zf, .42, max(1, 1.3 * e)); g1 = np.clip(borra(sil, 1.15 * e) * 1.7 * peso, 0, 1) * traco; g2 = np.clip(borra(vin, .9 * e) * 1.3 * peso, 0, 1) * vinco; g3 = riscado(lum(a), 1.5 * e, 1.7, .004, 22) * risco + riscado(lum(a), 4 * e, 1.6, .012, 16) * risco * .8
    g = 1 - (1 - g1 * foco) * (1 - g2 * foco) * (1 - np.clip(g3, 0, 1) * foco); g = np.clip(g, 0, 1)[..., None]; b = b * (1 - g) + tinta * g
    n = borra(sorte(9).standard_normal((h, w)).astype(F), .8 * e); return np.clip(b + (n / n.std() * grao)[..., None] * (.4 + 1.2 * lum(b) * (1 - lum(b)) * 2)[..., None], 0, 1)
def vinheta(a, f=.4, cx=.5, cy=.5): h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x / w - cx) / .75, (y / h - cy) / .75); return a * (1 - f * np.clip(d - .35, 0, 1) ** 1.5)[..., None]
def satura(a, s): l = lum(a)[..., None]; return l + (a - l) * s
def grava(a, nome, q=88, tam=None):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    tam = tam or (L, A); im = im if im.size == tam else im.resize(tam, Image.LANCZOS)
    f = os.path.join(SAIDA, nome + '.webp'); im.save(f, quality=q, method=6); im.save(os.path.join(TRAB, nome + '-final.png')); print(f, im.size, os.path.getsize(f) // 1024, 'KB', flush=True); return im

# ------------------------------------------------------------------ peças comuns aos poços
def letras(txt, alt, passo, peso=720, espaco=.16, fnt='cinzel-var'):
    """Profundidade de um entalhe em V para um texto; devolve a imagem (linhas = altura) e as medidas em metros"""
    e = 4; f = fonte(fnt, int(alt / passo * e / .7), peso); xs = 0; ps = []
    for c in txt: ps.append(xs); xs += f.getlength(c) + espaco * alt / passo * e
    w = int(xs + 80 * e); h = int(alt / passo * e * 1.7); im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); b = f.getbbox('H')
    for c, x in zip(txt, ps): d.text((40 * e + x, h / 2 - (b[1] + b[3]) / 2), c, 255, font=f)
    m = np.asarray(im, F) / 255; Y, X = np.mgrid[0:h, 0:w].astype(F); P = np.stack([X, Y], -1) * passo / e
    m = (borra(m, .002 / passo * e) > .36).astype(F); m = cv2.remap(m, X + (ruido(P, .03, 5, 2) - .5) * .004 / passo * e, Y + (ruido(P, .03, 6, 2) - .5) * .004 / passo * e, cv2.INTER_LINEAR) # mão de pedreiro
    dd = nd.distance_transform_edt(m > .5) * passo / e; dd = cv2.resize(borra(dd, 1.5), (w // e, h // e), interpolation=cv2.INTER_AREA); return dd
def guarda(f):
    """Memória em disco para formas demoradas"""
    import hashlib, inspect
    def g(*a, **k):
        h = hashlib.md5(repr((inspect.getsource(f), a, sorted((x, y.tobytes() if hasattr(y, 'tobytes') else y) for x, y in k.items()))).encode()).hexdigest()[:16]; c = os.path.join(TRAB, f'forma-{f.__name__}-{h}.npz')
        if os.path.exists(c): z = np.load(c); return tuple(z[x] for x in sorted(z.files))
        r = f(*a, **k); np.savez(c, **{f'a{i:02d}': x for i, x in enumerate(r)}); return r
    return g
@guarda
def bloco(meio, r0, r1, alt, sem, passo=.004, dd=None, quina=.02, bruto=1.0, sulcos=(), plano=None):
    """Pedra de anel em coordenadas (arco, raio, altura), gasta e lascada. Devolve vértices, faces e curvatura (quina > 0, fresta < 0)"""
    g = sorte(sem); m = .035; x = np.arange(-meio - m, meio + m, passo, F); y = np.arange(r0 - m, r1 + m, passo, F); z = np.arange(-m, alt + m, passo, F); X = np.stack(np.meshgrid(x, y, z, indexing='ij'), -1); O = X + sem * 1.713
    c = np.array([0, (r0 + r1) / 2, alt / 2], F); b = np.array([meio, (r1 - r0) / 2, alt / 2], F); rr = quina * (.5 + 1.4 * ruido(O, .14, sem, 2)); q = np.abs(X - c) - b + rr[..., None]
    d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - rr
    onda = (ruido(O, .16, sem + 1, 3) - .5) * .03 * bruto; topo = suave(alt - .05, alt, X[..., 2]); onda = onda * (1 - .55 * topo)
    risco = (ruido(np.stack([O[..., 0] * 1.0 + O[..., 2] * .8, O[..., 2] * .14 - O[..., 0] * .1, O[..., 1] * .3], -1), .011, sem + 2, 2) - .5) * .0045 * bruto
    d = d + onda + risco + (ruido(O, .035, sem + 3, 3) - .5) * .009 * bruto + (ruido(O, .009, sem + 4, 2) - .5) * .0028 * bruto
    for k in range(int(9 * bruto)): # lascas nas quinas
        s = g.choice([-1, 1], 3); p = c + s * b; e = g.integers(0, 3); p[e] = c[e] + (g.random() * 2 - 1) * b[e]; R = g.uniform(.02, .06); n = norma(np.where(np.arange(3) == e, 0, s) + g.normal(0, .3, 3)); d = smax(d, R - np.linalg.norm((X - (p + n * R * .72)) * [1, 1, 1.15], axis=-1) + (ruido(O, .02, sem + 9, 2) - .5) * .008, .004)
    for (ax, px, inc, larg) in sulcos: d = smax(d, larg - np.hypot(X[..., 0] - px - inc * (X[..., 1] - r0), X[..., 2] - alt - larg * .62 + .1 * np.maximum(X[..., 1] - r0 - .05, 0)), .008) # sulco gasto pela corda
    if dd is not None:
        h, w = dd.shape; u = (X[..., 0] / passo + w / 2); v = (h / 2 - (X[..., 2] - alt * .5) / passo); t = cv2.remap(dd, u.reshape(len(x), -1).astype(F), v.reshape(len(x), -1).astype(F), cv2.INTER_LINEAR).reshape(u.shape)
        t = .023 * (1 - np.exp(-t / .0065)) * (.8 + .4 * ruido(O, .06, 77, 2)); fundo = r1 - onda - X[..., 1]; d = np.where(t > 0, np.maximum(d, (t - fundo) * .7), d)
    if plano: p = np.hypot(X[..., 0] - plano[0], X[..., 1] - plano[1]); d = d + (-(onda + (ruido(O, .035, sem + 3, 3) - .5) * .009 * bruto)) * suave(.085, .045, p) * topo
    from skimage.measure import marching_cubes
    v, f, _, _ = marching_cubes(d, 0.0); cur = nd.map_coordinates(nd.gaussian_filter(d, .012 / passo), v.T, order=1); fino = nd.map_coordinates(nd.gaussian_filter(d, .004 / passo), v.T, order=1); return (v * passo + [x[0], y[0], z[0]]).astype(F), f[:, ::-1].astype(np.int32), cur / .012, fino / .004
def curva(V, ang, z0, rm): a = ang + V[:, 0] / rm; return np.stack([V[:, 1] * np.sin(a), -V[:, 1] * np.cos(a), V[:, 2] + z0], -1)
def pedra(nome, base='#857f72', claro='#b3ab98', escuro='#48443f', musgo=1.0, molhado=False, liquen=.5, frio='#7a7a80'):
    """Cantaria: cor que varia por pedra, líquen, musgo nas frestas e nos topos, pátina de poeira"""
    n = No(nome); P = n.pos(); cv = n.attr('cur'); fi = n.attr('fino'); tom = n.attr('tom'); a = n.ruido(5, 6, .62); b = n.ruido(26, 5, .7); c = n.ruido(110, 3, .7)
    k = n.mist(n.faixa(a, .36, .66), cor(escuro) * .75 + cor(base) * .25, cor(base)); k = n.mist(n.faixa(b, .5, .74), k, cor(claro)); k = n.mist(n.faixa(n.ruido(1.7, 3), .5, .7), k, n.mist(.5, k, cor(frio))); k = n.mist(1, k, n.rampa(tom, [(0, (.72, .72, .74)), (1, (1.16, 1.1, 1.02))]), 'MULTIPLY')
    k = n.mist(n.faixa(c, .62, .72, 0, .55), k, cor(escuro) * .5) # poros
    if liquen: li = n.conta('MULTIPLY', n.faixa(n.no('TexNoise', {'Vector': P, 'Scale': 13, 'Detail': 6, 'Roughness': .75, 'Distortion': .6}), .61, .65), n.faixa(n.ruido(3.1, 2), .48, .6)); k = n.mist(n.conta('MULTIPLY', li, liquen), k, n.mist(b, cor('#c3bd9b'), cor('#a8a075')))
    k = n.mist(n.faixa(cv, .02, .3, 0, .45), k, cor(claro)) # quina gasta e clara
    k = n.mist(n.faixa(fi, -.05, -.42, 0, .85), k, cor(escuro) * .32) # fresta suja
    rug = n.faixa(b, .3, .7, .78, .95)
    if musgo:
        mm = n.faixa(n.conta('ADD', n.attr('mus'), n.conta('MULTIPLY', n.conta('SUBTRACT', n.ruido(60, 4, .7), .5), .9)), .38, .6, 0, musgo); k = n.mist(mm, k, n.rampa(n.ruido(170, 3), [(.3, cor('#262b14')), (.52, cor('#565c26')), (.75, cor('#8f8c42'))]))
    if molhado: mo = n.attr('mol'); k = n.mist(mo, k, n.mist(1, k, (.34, .32, .33), 'MULTIPLY')); rug = n.mist(mo, n.no('CombineXYZ', {0: rug, 1: rug, 2: rug}), (.12, .12, .12))
    h = n.conta('ADD', n.conta('MULTIPLY', b, .6), n.conta('MULTIPLY', c, .3)); return n.usa(k, rug, n.relevo(h, .004, .55))
def barro_azul(nome='barro'):
    """Barro azul esmaltado à mão: o esmalte afina na borda e nos anéis do torno, e deixa ver o barro"""
    n = No(nome); q = n.no('SeparateXYZ', {0: n.no('TexCoord', saida='Object')}, saida=2); P = n.no('TexCoord', saida='Object'); a = n.ruido(26, 5, .6, P); fi = n.attr('fino'); k = n.rampa(a, [(.25, cor('#10323f')), (.5, cor('#1f5a70')), (.72, cor('#3d8596'))])
    k = n.mist(n.faixa(n.ruido(120, 2, .5, P), .64, .72, 0, .5), k, cor('#0c2028')); k = n.mist(n.faixa(n.conta('ADD', fi, n.conta('MULTIPLY', a, .35)), .42, .62), k, cor('#a5714a')); cru = n.faixa(n.conta('ADD', q, n.conta('MULTIPLY', a, .02)), .026, .022); k = n.mist(cru, k, n.mist(a, cor('#7c4f34'), cor('#b07a50')))
    return n.usa(k, n.faixa(cru, 0, 1, .2, .85), n.relevo(a, .0015, .35), **{'Coat Weight': n.faixa(cru, 0, 1, .5, 0), 'Coat Roughness': .12})
def copo(pos, esc=1.0, giro=0.0, idx=9, agua_=True):
    """Copo de barro torneado, sem asa, um pouco torto"""
    z = np.array([0, 0, .004, .012, .024, .045, .07, .092, .108, .1135, .114, .1115, .104, .07, .03, .012, .0105]); r = np.array([.0005, .031, .0345, .035, .0365, .0415, .0465, .0495, .051, .0512, .0495, .0478, .0468, .042, .033, .025, .0005])
    s = np.r_[0, np.cumsum(np.hypot(np.diff(z), np.diff(r)))]; t = np.linspace(0, s[-1], 240); z, r = np.interp(t, s, z), np.interp(t, s, r); z, r = nd.gaussian_filter1d(z, 1.6, mode='nearest'), nd.gaussian_filter1d(r, 1.6, mode='nearest'); n = 160; a = np.arange(n) * 2 * math.pi / n; A_, Z = np.meshgrid(a, z, indexing='ij'); R = np.broadcast_to(r, A_.shape); fora = (t < s[9])[None]
    anel = .00042 * np.sin(Z * 560 + A_ * .4 + 2.5 * np.sin(Z * 90)) * (.4 + 1.1 * ruido(np.stack([Z, Z * 0], -1), .02, 9, 2)) * fora + .0009 * (ruido(np.stack([np.cos(A_) * .05, np.sin(A_) * .05, Z], -1), .03, 4, 2) - .5) * 2; R = R + anel * (R > .01); R = R * (1 + .018 * np.cos(2 * A_ + .6) * (Z / .11)); lasca = .0045 * np.exp(-((A_ - 4.5) / .09) ** 2) * suave(.1085, .113, Z); V = np.stack([R * np.cos(A_), R * np.sin(A_) * .985, Z + .0016 * np.sin(A_ + 1) * (Z / .11) - lasca], -1).reshape(-1, 3) * esc
    fi = np.broadcast_to(np.clip((anel / .0008) * .22 + suave(.108, .1125, Z) * .75 + (lasca > .0008) * 1.0, -1, 1.4), A_.shape).ravel(); c, q = math.cos(giro), math.sin(giro); V = V @ np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]]); o = malha('copo', V, grelha(n, 240, True), barro_azul(), idx, {'fino': fi}, local=pos)
    if agua_: m = No('agua'); mat = m.usa((.02, .05, .06), .03, None, **{'Specular IOR Level': .9}); a = np.arange(64) * 2 * math.pi / 64; Va = np.concatenate([[[0, 0, 0]], np.stack([np.cos(a), np.sin(a), 0 * a], -1)]) * .0472 * esc; malha('agua', Va, [[0, 1 + i, 1 + (i + 1) % 64] for i in range(64)], mat, idx, local=(pos[0], pos[1], pos[2] + .098 * esc))
    return o
def corda(pts, r, mat, idx=8, passo_torcao=7.0, n=10, ponta=0):
    """Corda de três pernas torcidas"""
    P = np.asarray(pts, F); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; N = int(s[-1] / (r * .35)) + 2; t = np.linspace(0, s[-1], N); P = np.stack([np.interp(t, s, P[:, k]) for k in range(3)], -1); P = nd.gaussian_filter1d(P, 3, axis=0, mode='nearest'); T = norma(np.gradient(P, axis=0)); u = np.cross(T[0], [.3, .2, .9]); U = []
    for q in T: u = u - q * (u @ q); u = u / np.linalg.norm(u); U.append(u)
    U = np.array(U); W = np.cross(T, U)
    for k in range(3): a = t / (r * passo_torcao) * 2 * math.pi + k * 2 * math.pi / 3; C = P + r * .54 * (U * np.cos(a)[:, None] + W * np.sin(a)[:, None]); V, q = tubo(C, r * .56, n); malha('corda', V, q, mat, idx, {'fio': np.repeat(t, n), 'ang': np.tile(np.arange(n) / n, N)})
def canhamo(nome='canhamo', claro='#c9a872', escuro='#6d5232'):
    n = No(nome); v = n.no('CombineXYZ', {0: n.conta('MULTIPLY', n.attr('fio'), 60), 1: n.conta('ADD', n.conta('MULTIPLY', n.attr('ang'), 26), n.conta('MULTIPLY', n.attr('fio'), 260))}); f = n.ruido(1.0, 3, .6, v); k = n.mist(n.faixa(f, .3, .7), cor(escuro), cor(claro)); return n.usa(k, .9, n.relevo(f, .003, .7))

def normais(V, f):
    a, b, c = V[f[:, 0]], V[f[:, 1]], V[f[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, f[:, k], n)
    return norma(N)
def folhinhas(nome, P, N, comp, larg, mat, sem=0, idx=5, por=5, abre=.8, dobra=.35):
    """Tufos de lâminas finas (musgo, capim) plantados nos pontos P, com normal N"""
    g = sorte(sem); P = np.repeat(P, por, 0); N = np.repeat(N, por, 0); m = len(P); d = norma(N + g.normal(0, abre, (m, 3))); c = comp * g.uniform(.5, 1.25, m)[:, None]; l = norma(np.cross(d, g.normal(0, 1, (m, 3)))) * larg * g.uniform(.6, 1.2, m)[:, None]; cai = np.array([0, 0, -1.0]) * c * dobra; P = P + g.normal(0, comp * .35, (m, 3)) * [1, 1, .1]
    a, b, e, f_, t = P - l, P + l, P + d * c * .55 - l * .75 + cai * .2, P + d * c * .55 + l * .75 + cai * .2, P + d * c + cai; V = np.stack([a, b, f_, e, t], 1).reshape(-1, 3); k = np.arange(m) * 5; Q = np.concatenate([np.stack([k, k + 1, k + 2], -1), np.stack([k, k + 2, k + 3], -1), np.stack([k + 3, k + 2, k + 4], -1)]); tom = np.repeat(g.random(m), 5); alto = np.tile([0, 0, .55, .55, 1], m); return malha(nome, V, Q, mat, idx, {'tom': tom, 'alto': alto}, liso=False)
def folha_mat(nome, base, meio, ponta):
    n = No(nome); t = n.rampa(n.attr('alto'), [(0, cor(base)), (.5, cor(meio)), (1, cor(ponta))]); return n.usa(n.mist(1, t, n.rampa(n.attr('tom'), [(0, (.7, .75, .7)), (1, (1.25, 1.15, 1))]), 'MULTIPLY'), .8, None, **{'Subsurface Weight': 0.0})

def flores(onde, sem=5, alt=.034):
    """Florzinhas brancas nascidas nas juntas: (ângulo em graus, altura, raio)"""
    g = sorte(sem); ha = No('haste'); ha.usa(cor('#5c6a30'), .8); pe = No('petala'); pe.usa(cor('#e9e2cf'), .6); mi = No('miolo'); mi.usa(cor('#d9a02c'), .7)
    for an, z, r in onde:
        for k in range(g.integers(3, 6)):
            t = math.radians(an + g.normal(0, 1.3)); fora = np.array([math.sin(t), -math.cos(t), 0]); b = fora * (r - .012) + [0, 0, z]; d = norma(fora * g.uniform(.4, .9) + [g.normal(0, .35), 0, g.uniform(.6, 1.1)]); h = alt * g.uniform(.7, 1.25); c = b + d * h; V, q = tubo([b, b + d * h * .5 + [0, 0, -.003], c], .0009, 6); malha('haste', V, q, ha.m, 6); n = norma(d + fora * .9); u = norma(np.cross(n, [0, 0, 1.0])); w = np.cross(n, u); V = [c + n * .001]; Q = []; np_ = 6
            for i in range(np_):
                for e, l in ((-.32, .62), (0, 1), (.32, .62)): q_ = (i + e) * 2 * math.pi / np_; V.append(c + (u * math.cos(q_) + w * math.sin(q_)) * .0082 * l + n * .002 * l)
                k0 = 1 + i * 3; Q += [[0, k0, k0 + 1], [0, k0 + 1, k0 + 2]]
            malha('flor', V, Q, pe.m, 6, liso=False); a = np.arange(8) * math.pi / 4; malha('miolo', np.concatenate([[c + n * .004], c + n * .0015 + (u * np.cos(a)[:, None] + w * np.sin(a)[:, None]) * .0025]), [[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)], mi.m, 6)

# ------------------------------------------------------------------ 1522: o poço com nome, no Pátio do Rei
def ceu_tarde(quente='#f2a05e', meio='#c4808c', alto='#6a5f92', forca=1.0, az=-1.0, esc=1.0, nuvem=(.5, .66, .75), sombra=('#8e5a5e', '#7a5670', '#4c4766'), brilho=(.47, .52, .35)):
    w = bpy.context.scene.world.node_tree; o = type('N', (No,), {'__init__': lambda s: None})(); o.t = w; bg = w.nodes['Background']; g = o.no('TexCoord', saida='Generated'); x = o.no('SeparateXYZ', {0: g}, saida=0); z = o.no('SeparateXYZ', {0: g}, saida=2)
    lado = o.conta('MULTIPLY', x, az * .12); h = o.conta('SUBTRACT', z, lado); c = o.rampa(h, [(0, cor(quente) * 1.25), (.09 * esc, cor(quente)), (.17 * esc, cor(meio)), (.34 * esc, cor(alto))]); e = o.no('Mapping', {'Vector': g, 'Scale': (1.6, 1.6, 11)}); nu = o.no('TexNoise', {'Vector': e, 'Scale': 3.1, 'Detail': 7, 'Roughness': .62, 'Distortion': .5}); c = o.mist(o.faixa(nu, nuvem[0], nuvem[1], 0, nuvem[2]), c, (o.rampa(h, [(0, cor(sombra[0])), (.12, cor(sombra[1])), (.4, cor(sombra[2]))]) if esc == 1 else tuple(cor('#e9e4dc')))); c = o.mist(o.faixa(nu, brilho[0], brilho[1], 0, brilho[2]), c, cor('#ffd9a0')); o.liga(c, bg.inputs[0]); bg.inputs[1].default_value = forca
def muralha(x0, x1, y, alt, esp, mat, am=1.1, idx=12):
    """Muro com ameias; devolve nada, põe na cena"""
    caixa((x0 + x1) / 2, y, alt / 2, abs(x1 - x0) / 2, esp / 2, alt / 2, mat, idx); n = max(2, int(abs(x1 - x0) / (am * 1.9)))
    for i in range(n): caixa(x0 + (i + .5) * (x1 - x0) / n, y - esp / 2 + .25, alt + am * .45, abs(x1 - x0) / n * .29, .3, am * .45, mat, idx)
def caixa(x, y, z, a, b, c, mat, idx=12):
    V = np.array([[i, j, k] for i in (-a, a) for j in (-b, b) for k in (-c, c)]) + [x, y, z]; Q = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]; return malha('caixa', V, Q, mat, idx, liso=False)
def torre(x, y, r, alt, mat, teto=None, janelas=(), luz_=None, n=28, idx=12):
    a = np.arange(n) * 2 * math.pi / n; perfil = [(0, r * 1.06), (alt * .1, r), (alt * .86, r * .97), (alt * .89, r * 1.12), (alt, r * 1.12), (alt, r * .9), (alt - .4, 0.01)]; V = np.array([[x + q * math.cos(t), y + q * math.sin(t), z] for t in a for z, q in perfil]); malha('torre', V, grelha(n, len(perfil), True), mat, idx, liso=False); m = 10
    for i in range(m): t = i * 2 * math.pi / m; caixa(x + r * 1.03 * math.cos(t), y + r * 1.03 * math.sin(t), alt + r * .16, r * .17, r * .17, r * .16, mat, idx)
    if teto: V = np.array([[x + q * math.cos(t), y + q * math.sin(t), z] for t in a for z, q in [(alt + .1, r * .95), (alt + r * 2.1, .02)]]); malha('teto', V, grelha(n, 2, True), teto, idx, liso=False)
    for (t, z) in janelas: caixa(x + r * .985 * math.sin(t), y - r * .985 * math.cos(t), z, r * .085, r * .09, r * .2, luz_, idx)
def anel(blocos, z0, rm, mat, idx, musgo=0.0, sem=0, passo=.004, tufo=None):
    """Monta uma fiada: lista de (ângulo, dicionário do bloco)"""
    for k, (ang, kw) in enumerate(blocos):
        kw = dict(kw); um = kw.pop('umido', 0); V, f, cu, fi = bloco(passo=kw.pop('passo', passo), **kw); W = curva(V, ang, z0, rm); N = normais(W, f); m = musgo * (.55 * ruido(W, .16, 31, 4) + .35 * suave(.1, -.3, cu) + .22 * suave(.0, .9, N[:, 2]) - .16 * suave(-.1, .3, cu) + um) if musgo else 0 * cu
        yield W, f, N, cu, fi, m, mat, idx + k, k
def poe(gerador, tufo=None, molha=None, dens=2600, comp=.007):
    for W, f, N, cu, fi, m, mat, idx, k in gerador:
        at = {'cur': cu, 'fino': fi, 'mus': m, 'tom': np.full(len(W), sorte(idx * 13 + 5).random())}
        if molha: at['mol'] = molha(W, N, cu)
        malha(f'pedra{idx}', W, f, mat, idx, at)
        if tufo: g = sorte(idx); w = np.clip((m + (ruido(W, .02, 8, 2) - .5) * .5 - .5) * 4, 0, 1); q = np.flatnonzero(g.random(len(W)) < w * .035 * dens / 2600); folhinhas('musgo', W[q] - N[q] * .001, N[q], comp, comp * .16, tufo, idx, idx, 4) if len(q) else 0

def holt():
    s = palco((.02, -2.1, 1.15), (.0, -.74, .944), 32, amostras=AMO); s.camera.data.dof.use_dof = True; s.camera.data.dof.focus_distance = 1.42; s.camera.data.dof.aperture_fstop = 2.9
    ceu_tarde(forca=.62); sol((.80, .42, -.42), (1.0, .69, .41), 5.0, 1.2); painel((2.5, -3.5, 3.2), (0, 0, .8), (.52, .52, 1.0), 42, 3)
    p = 0.0024 if ESC > .6 else .004; m1 = pedra('cimalha', molhado=True); m2 = pedra('fiada', '#77726a', '#9d9585', '#3e3a38'); tufo = folha_mat('musgo', '#1c2110', '#4f5826', '#9a9a4e'); g = sorte(11); G = math.radians
    fr = [(0, dict(meio=.45, r0=.45, r1=.74, alt=.27, sem=3, dd=letras('HOLT', .118, p, espaco=.10), passo=p, quina=.017, bruto=.8, sulcos=[(0, -.275, .1, .034)], plano=(.135, .60)))]
    cantos = [35.9, 92, 151, 212, 268, 324.1]; ou = [(G((a + b) / 2), dict(meio=G(b - a) / 2 * .74 - .007, r0=.45, r1=.74 + g.uniform(-.012, .012), alt=.27 + g.uniform(-.012, .01), sem=20 + i, bruto=1.1, umido=.06)) for i, (a, b) in enumerate(zip(cantos, cantos[1:]))]
    def molha(W, N, cu): # a água que alguém derramou ao pousar o copo, e o anel de um copo anterior
        d = np.hypot(W[:, 0] - .09, (W[:, 1] + .635) * 1.15) + (ruido(W, .05, 3, 3) - .5) * .11; poca = suave(.115, .085, d) * (W[:, 2] > .87); x = W[:, 0] - .055 - (ruido(W[:, 2:] * [1.0], .07, 5, 2) - .5) * .03 if False else W[:, 0] - .055 - (ruido(np.stack([W[:, 2], W[:, 2] * 0], -1), .06, 5, 2) - .5) * .035; fio = suave(.013, .006, np.abs(x)) * suave(.80, .9, W[:, 2]) * (W[:, 1] < -.6); dentro = .45 * suave(.52, .47, np.hypot(W[:, 0], W[:, 1])); return np.clip(np.maximum(np.maximum(poca, fio), dentro) , 0, 1)
    poe(anel(fr, .62, .74, m1, 1, .80, passo=p), tufo, molha); poe(anel(ou, .62, .74, m1, 2, 1.0), tufo, molha)
    for c, z in enumerate((.405, .19, -.03)): n = 9; off = [.31, .02, .4][c]; poe(anel([(i * 2 * math.pi / n + off, dict(meio=math.pi / n * .7 - .008, r0=.5, r1=.70 + g.uniform(-.014, .012), alt=.205, sem=40 + c * 10 + i, bruto=1.35, quina=.026, umido=.1 + .05 * c)) for i in range(n)], z, .70, m2, 14 + c * 10, 1.0), tufo)
    for x, y, a_, h_ in ((-13, 7.5, 1.1, 8.5), (-15, 13, 1.6, 10), (-17, 21, 1.3, 12), (-20, 30, 2.2, 13)): b = caixa(x, y, h_ / 2, a_, a_, h_ / 2, m2, 31); b.visible_camera = False # sombras compridas no pátio
    argila = No('fundo'); am = argila.usa((.012, .011, .012), 1); a = np.arange(64) * 2 * math.pi / 64; malha('dentro', np.array([[.52 * math.cos(t), .52 * math.sin(t), z] for t in a for z in (-2, .86)]), grelha(64, 2, True), am, 3)
    topo = max(v.co.z for v in bpy.data.objects['pedra1'].data.vertices if math.hypot(v.co.x - .135, v.co.y + .60) < .035); copo((.135, -.585, topo - .0015), 1.12, .7)
    t = np.linspace(0, 1, 60); corda(np.stack([-.215 + .012 * np.sin(t * 3), .06 + t * 0, 3.2 - 3.4 * t], -1), .0135, canhamo('corda-velha', '#a98d63', '#4c3b28'))
    # o pátio e a cidadela, longe e fora de foco
    ch = No('chao'); v = ch.no('TexVoronoi', {'Vector': ch.pos(), 'Scale': 1.25, 'Randomness': .8}, feature='DISTANCE_TO_EDGE'); k = ch.mist(ch.ruido(.9, 5), cor('#8a7560'), cor('#b59a78')); ch.usa(ch.mist(ch.faixa(v, .0, .05), cor('#3b322c'), k), .95); malha('chao', [[-300, -20, 0], [300, -20, 0], [300, 400, 0], [-300, 400, 0]], [[0, 1, 2, 3]], ch.m, 11)
    pa = No('parede'); bl = pa.no('TexBrick', {'Vector': pa.no('Mapping', {'Vector': pa.pos(), 'Rotation': (math.pi / 2, 0, 0)}), 'Scale': .8, 'Color1': (*cor('#a08a70'), 1), 'Color2': (*cor('#8a745e'), 1), 'Mortar': (*cor('#54463c'), 1), 'Mortar Size': .02}); pa.usa(pa.mist(pa.faixa(pa.ruido(.35, 5), .35, .7), bl, pa.mist(1, bl, (.62, .58, .6), 'MULTIPLY')), .95); te = No('telha'); te.usa(cor('#6d3f35'), .9); lu = No('luz'); lu.usa((.02, .01, .0), .9, None, **{'Emission Color': (1.0, .52, .16), 'Emission Strength': 2.6})
    P = pa.m # torre quadrada alta sobre a rocha, muro que desce, portal aceso
    ro = No('rocha'); ro.usa(ro.mist(ro.ruido(.4, 6), cor('#4d4238'), cor('#97836a')), .95); x = np.linspace(-46, 46, 150); y = np.linspace(38, 74, 60); X, Y = np.meshgrid(x, y, indexing='ij'); Z = 3.4 * np.exp(-((X + 9) / 13) ** 2) * suave(46, 60, Y) + 2.2 * suave(16, 34, X) * suave(48, 58, Y); Z = Z * (.6 + .8 * ruido(np.stack([X, Y], -1), 7, 3, 5)); malha('rocha', np.stack([X, Y, Z - .05], -1).reshape(-1, 3), grelha(150, 60), ro.m, 12)
    caixa(-10.5, 60, 4.4, 3.4, 3.4, 4.2, P)
    for i in range(6): caixa(-13.6 + i * 1.24, 56.8, 8.95, .36, .3, .38, P)
    caixa(-5.6, 59, 3.0, 2.0, 2.6, 2.9, P); caixa(-5.0, 57.5, 2.0, 3.4, 1.2, 1.9, P); muralha(-2.4, 13, 56, 2.9, 1.2, P, .8); torre(13.4, 56, 1.25, 4.6, P); torre(3.4, 55.5, 1.0, 3.9, P); torre(6.8, 55.5, 1.0, 3.9, P); muralha(-44, -13, 57, 3.6, 1.2, P, .9); torre(-22, 57, 1.5, 5.8, P); caixa(19.5, 60, 2.6, 5, 2, 2.6, P); torre(27, 60, 1.7, 7.0, P)
    a = np.linspace(0, math.pi, 14); arco = np.array([[5.1 + .75 * x, 54.7, z] for x, z in [(-1, 0), (1, 0)] + [(math.cos(t), 1.3 + .75 * math.sin(t)) for t in a]]); malha('porta', arco, [[0, i + 1, i + 2] for i in range(len(arco) - 2)], lu.m, 12, liso=False)
    for x, z in [(-11.6, 6.9), (-9.6, 5.4), (-9.6, 7.2), (-6.2, 4.3), (-4.4, 2.8), (13.2, 3.6), (18, 3.6), (20.6, 3.6)]: caixa(x, 55.9, z, .16, .15, .36, lu.m)
    from mathutils import Vector
    d = Vector((.80, .42, -.42)).normalized(); c = Vector((0, -.72, .39)) - d * 5.5; lado = Vector((-.42, .80, 0)).normalized(); V = [c + lado * q + Vector((0, 0, h)) for q, h in ((-9, 0), (9, .2), (9, -9), (-9, -9))]; b = malha('beiral', V, [[0, 1, 2, 3]], P, 30, liso=False); b.visible_camera = False # a sombra do muro sobe pela pedra e para no nome
    flores([(35.7, .80, .735), (37.0, .74, .75), (34.9, .70, .75), (36.2, .655, .75), (-24, .612, .752), (-20.5, .606, .752)])
    fotografa('holt')
def holt_acaba():
    p = passes('holt'); z = np.minimum(p['z'], 400); k = 1 - np.exp(-np.maximum(z - 5, 0) / 120); k = np.where(z >= 399, 0, k)[..., None]; h, w = z.shape; x = np.linspace(0, 1, w)[None, :, None]; bruma = cor('#e8a878') * (1.1 - x * .6) + cor('#7a6a9a') * x * .5
    a = p['cor'] * (1 - k) + bruma * k * .8; a = a + cor('#ffb060') * (.10 * np.exp(-((x + .1) / .45) ** 2) * (.35 + .65 * suave(1.2, 3.5, z))[..., None]); gx, gy = 783 / 1200, 292 / 1000; y = np.linspace(0, 1, h)[:, None, None]; a = a + cor('#ff9c48') * .16 * np.exp(-((x - gx) / .07) ** 2 - ((y - gy) / .035) ** 2); a = tela(a, 1.12); l = lum(a)[..., None]; a = a * (1 + np.clip(1 - l, 0, 1) ** 1.6 * .22 * np.array([-.25, -.5, .55], F)) * (1 + suave(.45, .9, l) * np.array([.07, .025, -.05], F)); foco = suave(9, 3.2, z); planta = 1 - .75 * borra((p['id'] == 6).astype(F), 1.5)
    b = gravura(satura(a, .96), p, foco * planta); grava(vinheta(b, .35, .5, .55), 'cena-poco-holt')

# ------------------------------------------------------------------ o poço que não está no mapa
def seixo(r, sem, passo=None, ach=(1, .8, .7)):
    """Pedra solta: bola amassada por planos e ruído"""
    g = sorte(sem); n = 40; a = np.arange(2 * n) * math.pi / n; b = np.linspace(0, math.pi, n); A_, B = np.meshgrid(a, b, indexing='ij'); D = np.stack([np.sin(B) * np.cos(A_), np.sin(B) * np.sin(A_), np.cos(B)], -1); R = np.ones(A_.shape)
    for k in range(11): d = norma(g.normal(0, 1, 3)); R = np.minimum(R, g.uniform(.62, .92) / np.maximum(D @ d, .05))
    R = R * (1 + (ruido(D + sem, .5, sem, 4) - .5) * .16 + (ruido(D + sem, .09, sem, 3) - .5) * .05); V = (D * R[..., None] * np.array(ach) * r).reshape(-1, 3); return V, grelha(2 * n, n, True), np.clip((R.ravel() - .85) * 1.6, -.4, .4)
def vale(x, y):
    """Vale seco: fundo de areia batida, encostas de pedra em degraus"""
    P = np.stack([x, y], -1); eixo = .9 * np.sin(y * .10) + y * .05; d = np.abs(x - eixo + (ruido(P, 9, 3, 4) - .5) * 5); lado = suave(4.2 + y * .06, 17 + y * .10, d); fundo = suave(20, 52, y + (ruido(P, 11, 18, 3) - .5) * 16) * 15 * (.45 + ruido(P, 18, 8, 4)); alt = np.maximum(lado * (9 + 7 * ruido(P, 16, 5, 3)) * suave(1, 9, y), fundo); lado = np.maximum(lado, suave(18, 30, y)); q = alt / 1.25 + ruido(P, 4, 6, 3) * .9 + ruido(P, .9, 16, 3) * .22; deg = np.floor(q) + suave(.45, 1, q - np.floor(q)); alt = alt * .35 + (deg * 1.25) * .65 * (lado > .01); return alt + (ruido(P, 1.6, 9, 4) - .5) * .10 + (ruido(P, 5, 10, 2) - .5) * .3 * suave(2, 6, np.hypot(x, y)) + (ruido(P, .8, 11, 4) - .5) * .55 * lado
def pegadas():
    """Lugar de cada pisada: (x, y, direção, pé). Vêm da frente e param na pedra"""
    P = curva3([(-3.9, 2.3, 0), (-3.0, .55, 0), (-1.95, -.75, 0), (-.80, -.98, 0)], 240); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; r = []
    for i, q in enumerate(np.arange(.0, s[-1] - .02, .33)): p = np.array([np.interp(q, s, P[:, k]) for k in (0, 1)]); t = np.array([np.interp(q + .05, s, P[:, k]) - np.interp(q - .05 if q > .05 else q, s, P[:, k]) for k in (0, 1)]); t = t / np.linalg.norm(t); l = np.array([-t[1], t[0]]); p = p + l * (.085 if i % 2 else -.085); r.append((p[0], p[1], math.atan2(t[1], t[0]), i % 2))
    return r + [(-.52, -.90, 1.02, 0), (-.36, -.985, 1.10, 1)]
def chao_poco(x, y):
    z = vale(x, y)
    for px, py, a, pe in pegadas():
        dx, dy = x - px, y - py; m = (np.abs(dx) < .3) & (np.abs(dy) < .3)
        if not m.any(): continue
        u = dx[m] * math.cos(a) + dy[m] * math.sin(a); v = (-dx[m] * math.sin(a) + dy[m] * math.cos(a)) * (1 if pe else -1); d1 = np.hypot((u - .045) / .088, (v - .008) / .050); d2 = np.hypot((u + .088) / .046, v / .036); f = np.minimum(d1, d2); fundo = -.040 * suave(1.08, .80, f) + .014 * np.exp(-((f - 1.22) / .16) ** 2) - .004 * np.sin(u * 260) * suave(1, .7, f); z[m] += fundo
    r = np.hypot(x, y); return z * suave(.6, 1.4, r) + .05 * np.exp(-((r - .86) / .10) ** 2) * ruido(np.stack([x, y], -1), .12, 13, 3)
def poco():
    s = palco((1.30, -4.35, 2.25), (.02, 0, .86), 37.5, amostras=AMO); s.camera.data.dof.use_dof = True; s.camera.data.dof.focus_distance = 4.2; s.camera.data.dof.aperture_fstop = 5.0
    ceu_tarde(quente='#efe3cc', meio='#aebcd0', alto='#6d84ad', forca=1.0, az=-.05, esc=.34); sol((.62, .50, -.62), (1.0, .86, .66), 4.6, 1.0); painel((3, -5, 4), (0, 0, .6), (.6, .65, 1.0), 60, 3); g = sorte(21)
    # chão: perto, malha fina para as pegadas; longe, malha larga
    ar = No('areia'); a = ar.ruido(1.3, 6, .6); b = ar.ruido(14, 5, .7); c = ar.ruido(120, 3, .7); nz = ar.no('SeparateXYZ', {0: ar.no('NewGeometry', saida='Normal')}, saida=2); k = ar.mist(ar.faixa(a, .3, .7), cor('#a68e6d'), cor('#bfa782')); k = ar.mist(ar.faixa(b, .55, .72, 0, .3), k, cor('#7d6a55')); k = ar.mist(ar.faixa(ar.ruido(.16, 4), .4, .65, 0, .5), k, cor('#cdb48c')); est = ar.no('SeparateXYZ', {0: ar.pos()}, saida=2); veio = ar.no('TexNoise', {'Vector': ar.no('CombineXYZ', {0: ar.conta('MULTIPLY', a, .8), 1: 0, 2: ar.conta('MULTIPLY', est, 3.2)}), 'Scale': 1.0, 'Detail': 5}); roc = ar.mist(ar.faixa(veio, .35, .65), cor('#6e6259'), cor('#a3917a')); roc = ar.mist(ar.faixa(b, .5, .7, 0, .5), roc, cor('#4e4744')); k = ar.mist(ar.faixa(nz, .93, .74), k, roc); ar.usa(k, .95, ar.relevo(ar.conta('ADD', ar.conta('MULTIPLY', b, .7), ar.conta('MULTIPLY', c, .25)), .02, .6))
    n = 700 if ESC > .6 else 420; x, y = np.meshgrid(np.linspace(-4.6, 4.6, n), np.linspace(-3.9, 2.6, n), indexing='ij'); malha('perto', np.stack([x, y, chao_poco(x, y)], -1).reshape(-1, 3), grelha(n, n), ar.m, 40)
    x, y = np.meshgrid(np.linspace(-1, 1, 760), np.linspace(0, 1, 900), indexing='ij'); y = 1.2 + 74 * y ** 2.1; x = x * (4 + y * .95); z = vale(x, y); malha('longe', np.stack([x, y, z - .10 * suave(2.6, 1.6, y)], -1).reshape(-1, 3), grelha(760, 900), ar.m, 40)
    # poço de pedra seca: três fiadas irregulares e uma borda gasta, sem nome
    m1 = pedra('borda', '#8c857a', '#b9b1a1', '#4c4744', liquen=.4); m2 = pedra('seca', '#7b736a', '#a39a8b', '#403b39', liquen=.6); tufo = folha_mat('musgo', '#23280f', '#5a6129', '#a0a052'); p = .004 if ESC > .6 else .006; cortes = np.cumsum(g.uniform(.8, 1.25, 8)); cortes = np.r_[0, cortes / cortes[-1] * 2 * math.pi] - .62
    poe(anel([((u + v) / 2, dict(meio=(v - u) / 2 * .72 - .008, r0=.44, r1=.72 + g.uniform(-.02, .02), alt=.17 + g.uniform(-.01, .012), sem=100 + i, bruto=1.3, quina=.028, umido=-.02, plano=(0.0, .58))) for i, (u, v) in enumerate(zip(cortes, cortes[1:]))], .56, .72, m1, 1, .92, passo=p), tufo, dens=1500)
    for c_, zz in enumerate((.375, .185, -.02)): q = 10 + c_; o = g.random(); poe(anel([((i + o) * 2 * math.pi / q, dict(meio=math.pi / q * .69 - .010, r0=.48, r1=.68 + g.uniform(-.03, .035), alt=.18 + g.uniform(-.012, .008), sem=130 + c_ * 14 + i, bruto=1.8, quina=.036, umido=.03 * c_)) for i in range(q)], zz, .69, m2, 10 + c_ * 12, .92, passo=p + .001), tufo, dens=1500)
    es = No('escuro'); es.usa((.010, .010, .012), 1); a = np.arange(64) * 2 * math.pi / 64; malha('dentro', np.array([[.5 * math.cos(t), .5 * math.sin(t), z_] for t in a for z_ in (-2, .70)]), grelha(64, 2, True), es.m, 3)
    # travessa de madeira velha, corda nova
    md = No('madeira'); pm = md.no('Mapping', {'Vector': md.pos(), 'Scale': (14, 14, 1.2)}); f = md.no('TexNoise', {'Vector': pm, 'Scale': 1.6, 'Detail': 6, 'Roughness': .65}); md.usa(md.mist(md.faixa(f, .32, .7), cor('#3d342e'), cor('#92836f')), .9, md.relevo(f, .012, .8)); mh = No('madeirah'); pm = mh.no('Mapping', {'Vector': mh.pos(), 'Scale': (1.2, 14, 14)}); f = mh.no('TexNoise', {'Vector': pm, 'Scale': 1.6, 'Detail': 6, 'Roughness': .65}); mh.usa(mh.mist(mh.faixa(f, .32, .7), cor('#3a312b'), cor('#8d7d69')), .9, mh.relevo(f, .012, .8))
    for sx, top, inc in ((-.80, 1.92, .03), (.82, 1.86, -.045)): t = np.linspace(0, 1, 50); P = np.stack([sx + inc * t + .012 * np.sin(t * 6 + sx), .02 + .01 * np.sin(t * 5), -.2 + (top + .2) * t], -1); V, q = tubo(P, .062 * (1.08 - .16 * t) * (1 + .05 * np.sin(t * 17 + sx)), 14); V = V + (ruido(V * [1, 1, .25], .05, 4, 3)[:, None] - .5) * .022; malha('poste', V, q, md.m, 60)
    t = np.linspace(0, 1, 60); P = np.stack([-1.02 + 2.08 * t, .02 + .008 * np.sin(t * 9), 1.80 - .035 * t + .012 * np.sin(t * 5)], -1); V, q = tubo(P, .05 * (1 + .06 * np.sin(t * 13)), 14); V = V + (ruido(V * [.25, 1, 1], .05, 5, 3)[:, None] - .5) * .02; malha('travessa', V, q, mh.m, 61)
    co = canhamo('corda-nova', '#ecd29a', '#a8834c'); cx = -.05; h = 1.785
    for i in range(5): a = np.linspace(0, 2 * math.pi, 40); corda(np.stack([cx + .034 * (i - 2) + .034 * a / (2 * math.pi) - .017, .02 + .068 * np.cos(a), h + .068 * np.sin(a)], -1), .0145, co, 8)
    t = np.linspace(0, 1, 60); corda(np.stack([cx + .07 + 0 * t, -.047 + .02 * t, h - t * 2.6], -1), .0145, co, 8); corda(np.stack([cx - .09 - .02 * np.sin(t * 3), -.05 - .02 * t, h - .02 - t * .26], -1), .0145, co, 8)
    for sx, z0 in ((-.782, 1.80), (.80, 1.755)):
        for i in range(4): a = np.linspace(0, 2 * math.pi, 40); corda(np.stack([sx + .078 * np.cos(a) * (.9 if i % 2 else 1), .02 + .078 * np.sin(a), z0 + (.05 if i % 2 else -.05) * np.cos(a) + (i - 1.5) * .02], -1), .0115, co, 8)
    pe = [o for o in bpy.data.objects if o.name.startswith('pedra')]; ax, ay = .36, -.45; topo = max((v.co.z for o in pe for v in o.data.vertices if (v.co.x - ax) ** 2 + (v.co.y - ay) ** 2 < .0011), default=.73); copo((ax, ay, topo - .002), 1.45, 2.2, 9)
    # pedras soltas e capim seco, longe do rastro
    ps = pedra('solta', '#857b70', '#a89c8a', '#4a4442', musgo=0, liquen=.5); rast = np.array([(q[0], q[1]) for q in pegadas()]); lug = []
    for i in range(120):
        x = g.uniform(-3.1, 4.3); y = g.uniform(-3.4, 2.4); r = .016 + .17 * g.random() ** 4.5
        if math.hypot(x, y) < .84 + r or np.hypot(rast[:, 0] - x, rast[:, 1] - y).min() < .22 + r: continue
        V, q, cu = seixo(r, 300 + i, ach=(1, g.uniform(.7, 1), g.uniform(.5, .8))); a = g.uniform(0, 6.3); R = np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]); z = float(chao_poco(np.array([x]), np.array([y]))[0]); malha('solta', V @ R + [x, y, z + r * .22], q, ps, 45 + i % 5, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    for i in range(260): # pedras pousadas no vale, só onde o chão é quase plano
        y = 3 + 30 * g.random() ** 1.6; x = g.uniform(-1, 1) * (3 + y * .55); r = (.05 + .22 * g.random() ** 2 + .6 * g.random() ** 9) * (1 + y * .02); q0 = lambda u, v: float(vale(np.array([u]), np.array([v]))[0]); z0 = q0(x, y); inc = math.hypot(q0(x + .3, y) - z0, q0(x, y + .3) - z0) / .3
        if inc > .38 or (r > .3 and abs(x + .15 * y) < 1.6): continue
        V, q, cu = seixo(r, 500 + i, ach=(1, .8, g.uniform(.5, .75))); V = V + ((ruido(V + i, .5 * r, i, 4) - .5) * r * .35)[:, None] * norma(V); malha('penedo', V + [x, y, z0 + r * .08], q, ps, 50 + i % 7, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    cap = folha_mat('capim', '#6b5a34', '#b59a5c', '#e2cd92'); pts = []
    for i in range(52):
        a = g.uniform(0, 6.3); r = g.uniform(.80, 1.0) if i < 13 else g.uniform(1.6, 3.4); x, y = r * math.cos(a), r * math.sin(a)
        if i > 22: x, y = g.uniform(-2.4, 4.2), g.uniform(3, 9) # tufos ao longe
        if np.hypot(rast[:, 0] - x, rast[:, 1] - y).min() < .3 or y < -3: continue
        k = g.integers(14, 34); q = np.stack([x + g.normal(0, .035, k), y + g.normal(0, .035, k)], -1); pts.append(np.column_stack([q, chao_poco(q[:, 0], q[:, 1])]))
    pts = np.vstack(pts); folhinhas('capim', pts, np.tile([0, 0, 1.0], (len(pts), 1)), .17, .0022, cap, 3, 6, 2, .42, .3); fotografa('poco')
def poco_acaba():
    p = passes('poco'); z = np.minimum(p['z'], 400); ce = z >= 399; k = np.where(ce, 0, 1 - np.exp(-np.maximum(z - 6, 0) / 105))[..., None]; a = p['cor'] * (1 - k) + (cor('#b9b3c8') * .80) * k; a = tela(a, 1.05); l = lum(a)[..., None]; a = a * (1 + np.clip(1 - l, 0, 1) ** 1.6 * .20 * np.array([-.2, -.42, .5], F)) * (1 + suave(.5, .95, l) * np.array([.05, .02, -.04], F)); foco = np.where(ce, .25, suave(34, 6, z)); planta = 1 - .7 * borra((p['id'] == 6).astype(F), 1.2)
    b = gravura(satura(a, .92), p, foco * planta); grava(vinheta(b, .36, .5, .55), 'cena-poco')

# ------------------------------------------------------------------ Ghondalaath, o dragão azul: um chifre só no focinho, orelhas em leque, pescoço grosso, corpo pesado
class Campo:
    """Campo de distância esculpido aos poucos; cada peça só mexe na vizinhança dela"""
    def __init__(s, lo, hi, passo): s.e = [np.arange(a, b, passo, F) for a, b in zip(lo, hi)]; s.p = passo; s.lo = np.array(lo, F); s.d = np.full([len(q) for q in s.e], 1.0, F)
    def peca(s, f, lo, hi, k=.05, tira=False, folga=.25):
        ix = [slice(max(0, int((a - folga - q[0]) / s.p)), max(0, int((b + folga - q[0]) / s.p) + 1)) for a, b, q in zip(lo, hi, s.e)]; X = np.stack(np.meshgrid(*[q[i] for q, i in zip(s.e, ix)], indexing='ij'), -1)
        if X.size: v = f(X); u = s.d[tuple(ix)]; s.d[tuple(ix)] = smax(u, -v, k) if tira else smin(u, v, k)
    def cone(s, a, b, ra, rb, k=.05, esc=(1, 1, 1), tira=False):
        a, b, e = np.array(a, F), np.array(b, F), np.array(esc, F); R = max(ra, rb) / min(esc)
        def f(X): A, B = a * e, b * e; pa = X * e - A; ba = B - A; t = np.clip(pa @ ba / max(ba @ ba, 1e-9), 0, 1); return (np.linalg.norm(pa - t[..., None] * ba, axis=-1) - (ra + (rb - ra) * t)) / max(esc)
        s.peca(f, np.minimum(a, b) - R, np.maximum(a, b) + R, k, tira)
    def elip(s, c, r, k=.05, tira=False, R=None):
        c, r = np.array(c, F), np.array(r, F); R = np.eye(3, dtype=F) if R is None else R
        def f(X): q = (X - c) @ R; k0 = np.linalg.norm(q / r, axis=-1); return k0 * (k0 - 1) / np.maximum(np.linalg.norm(q / r ** 2, axis=-1), 1e-6)
        s.peca(f, c - r.max(), c + r.max(), k, tira)
    def malha(s):
        from skimage.measure import marching_cubes
        v, f, _, _ = marching_cubes(s.d, 0.0); b = nd.gaussian_filter(s.d, 2.2); cur = nd.map_coordinates(b, v.T, order=1) / (2.2 * s.p); return (v * s.p + s.lo).astype(F), f[:, ::-1].astype(np.int32), cur
def curva3(pts, n=80):
    """Curva suave (Catmull-Rom) por pontos de qualquer dimensão, com passo uniforme"""
    from scipy.interpolate import CubicSpline
    P = np.asarray(pts, F); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1) ** .6)]; return CubicSpline(t, P, bc_type='natural')(np.linspace(0, t[-1], n)).astype(F)
def chifre(base, pontos, r0, aneis=14, n=20, ponta=.02, sulco=.05):
    P = curva3(np.vstack([base, pontos]), 90); t = np.linspace(0, 1, 90); return tubo(P, r0 * ((1 - t) ** .85 * (1 - ponta) + ponta) * (1 + sulco * np.sin(t ** .8 * aneis * 2 * math.pi) * (1 - t)), n)
def placas(v, tam, sem=0):
    """Escamas irregulares: cada ponto da pele pertence à semente mais próxima. Devolve altura da placa (0 na junta, 1 no meio) e um tom por placa"""
    from scipy.spatial import cKDTree
    g = sorte(sem); q = v[g.permutation(len(v))[:60000]]; t = tam(q) if callable(tam) else np.full(len(q), tam); ok = []; cel = {}; tm = float(t.min())
    for p, r in zip(q, t): # amostragem com distância mínima variável
        k = tuple((p // .25).astype(int)) if tm < .1 else tuple((p // 1.0).astype(int)); viz = [w for dx in (-1, 0, 1) for dy in (-1, 0, 1) for dz in (-1, 0, 1) for w in cel.get((k[0] + dx, k[1] + dy, k[2] + dz), ())]
        if not viz or ((np.array(viz) - p) ** 2).sum(-1).min() > r * r: cel.setdefault(k, []).append(p); ok.append(p)
    ok = np.array(ok, F); d, i = cKDTree(ok).query(v, k=2, workers=4); return suave(0, .55, (d[:, 1] - d[:, 0]) / np.maximum(d[:, 0] + d[:, 1], 1e-6) * 1.6).astype(F), g.random(len(ok)).astype(F)[i[:, 0]]
@guarda
def cabeca_dragao(boca, passo=.009):
    """Cabeça em espaço próprio: x para o focinho (comprimento 1), z para cima. Devolve malha do crânio e da mandíbula numa só"""
    c = Campo((-.62, -.52, -.95), (1.12, .52, .52), passo); L_ = lambda v: v
    c.elip((-.12, 0, .02), (.34, .27, .25), .1); c.cone((-.5, 0, -.06), (-.1, 0, 0), .25, .25, .12)
    c.cone((.1, 0, .0), (.62, 0, -.045), .21, .168, .1, (1, .95, 1.0)); c.cone((.55, 0, -.05), (.86, 0, -.075), .165, .14, .08, (1, .88, 1.0)); c.elip((.88, 0, -.075), (.12, .13, .125), .07) # focinho grosso e rombudo
    c.elip((.66, 0, .06), (.17, .10, .10), .08) # calo onde nasce o chifre
    for y in (-1, 1):
        c.cone((.42, y * .12, .105), (.12, y * .195, .175), .036, .062, .045); c.cone((.12, y * .195, .175), (-.24, y * .25, .24), .062, .045, .05) # arcada
        c.elip((-.14, y * .2, -.13), (.2, .11, .15), .07); c.cone((.02, y * .185, -.1), (.8, y * .108, -.135), .042, .034, .035) # bochecha e lábio
        c.elip((.2, y * .205, .085), (.085, .06, .055), .03, True) # órbita
        c.elip((.90, y * .085, -.035), (.035, .035, .022), .02, True); c.cone((.88, y * .075, .0), (.80, y * .095, .02), .03, .02, .03)
    for i in range(5): x = .18 + i * .085; c.cone((x, 0, .185 - i * .022), (x - .05, 0, .235 - i * .024), .03, .008, .025)
    ca, sa = math.cos(boca), math.sin(boca); gx, gz = -.16, -.13; M = lambda x, y, z: ((x - gx) * ca + (z - gz) * sa + gx, y, -(x - gx) * sa + (z - gz) * ca + gz)
    c.cone((-.05, 0, -.245), (.74, 0, -.245), .001, .001, .001, tira=False) if boca < .05 else None
    c.cone((-.6, 0, -.29), (.95, 0, -.29), .1, .1, .02, (1, .45, 1.0), tira=True) # vão da boca
    for y in (-1, 1): c.cone(M(-.14, y * .19, -.2), M(.34, y * .15, -.27), .085, .065, .06); c.cone(M(.34, y * .15, -.27), M(.76, y * .065, -.27), .065, .055, .05); c.cone(M(-.12, y * .2, -.24), M(-.26, y * .25, -.31), .06, .012, .05)
    c.cone(M(.1, 0, -.315), M(.72, 0, -.3), .085, .06, .07, (1, .7, 1)); c.elip(M(.77, 0, -.275), (.085, .1, .065), .06); c.cone(M(.72, 0, -.33), M(.68, 0, -.45), .045, .008, .04); c.cone(M(.5, 0, -.35), M(.44, 0, -.45), .04, .008, .04)
    v, f, cur = c.malha(); pl, tom = placas(v, lambda q: .03 + .035 * suave(.75, -.3, q[:, 0]) - .012 * suave(.0, -.3, q[:, 2]), 4); N = normais(v, f); return (v + N * ((pl - .6) * .012)[:, None]).astype(F), f, cur, np.array([gx, gz, boca], F), pl, tom
def base_de(frente, cima=(0, 0, 1)): x = norma(np.array(frente, F)); y = norma(np.cross(np.array(cima, F), x)); return np.stack([x, y, np.cross(x, y)]) # linhas = eixos
def asa(S, E, W, pontas, quadril, arco=.10, onda=.55, corte=.16, sem=0):
    """Uma asa: ossos como tubos e couro esticado entre os dedos. Devolve listas de (V, Q, attrs, tipo)"""
    S, E, W, H = (np.array(q, F) for q in (S, E, W, quadril)); out = []; g = sorte(sem); dedos = []
    nrm = norma(np.cross(np.array(pontas[-1]) - W, np.array(pontas[0]) - W)); nrm = nrm if nrm[0] * 0 + 1 else nrm
    for i, T in enumerate(pontas): T = np.array(T, F); m = (W + T) / 2 + norma(np.cross(T - W, nrm)) * np.linalg.norm(T - W) * arco * (.6 + .3 * i); dedos.append(curva3([W, m, T], 60))
    braco = curva3([S, (S + E) / 2, E, (E + W) / 2 + nrm * 0, W], 60); tam = np.linalg.norm(E - S) + np.linalg.norm(W - E); t = np.linspace(0, 1, 60)
    out.append((*tubo(braco, tam * (.030 + .062 * (1 - t) ** 1.6 + .030 * np.exp(-((t - .30) / .13) ** 2) + .012 * np.exp(-((t - .5) / .04) ** 2) + .022 * np.exp(-((t - .68) / .10) ** 2) + .014 * np.exp(-((t - .985) / .035) ** 2)) * np.where(t > .985, .55, 1), 22), None, 'osso'))
    for d in dedos: out.append((*tubo(d, tam * (.026 * (1 - t) ** .8 + .004 + .006 * np.exp(-((t - .33) / .03) ** 2) + .005 * np.exp(-((t - .64) / .03) ** 2)), 10), None, 'osso'))
    q = W + norma(W - E) * tam * .02; out.append((*chifre(q, [q + norma(W - E) * tam * .12 + (0, 0, tam * .05), q + norma(W - E) * tam * .2 - (0, 0, tam * .02)], tam * .028, 0), None, 'garra'))
    lim = [(dedos[i], dedos[i + 1]) for i in range(len(dedos) - 1)]; nt, ns = 70, 44; T_, S_ = np.meshgrid(np.linspace(0, 1, nt), np.linspace(0, 1, ns), indexing='ij')
    corpo = curva3([S, S * .55 + H * .45 + (0, 0, .0), H], 60); lim.append((dedos[-1], None))
    for i, (a, b) in enumerate(lim):
        rasgo = corte * 4 * S_ * (1 - S_) * (1 + .3 * np.sin(S_ * 9 + i * 2)) + .05 * suave(.62, .8, ruido(np.stack([S_ * 3, S_ * 0 + i * 5], -1), .35, sem + i, 3)); tt = T_ * (1 - rasgo); pega = lambda c, u: np.stack([np.interp(u.ravel(), np.linspace(0, 1, len(c)), c[:, k]) for k in range(3)], -1).reshape(*u.shape, 3)
        if b is not None: P = pega(a, tt) * (1 - S_[..., None]) + pega(b, tt) * S_[..., None]; comp = np.linalg.norm(a[-1] - a[0])
        else: P = pega(a, tt) * (1 - S_[..., None]) + pega(corpo, tt) * S_[..., None]; r0 = pega(a, tt * 0) * (1 - S_[..., None]) + pega(corpo, tt * 0) * S_[..., None]; P = P + (pega(braco, 1 - S_) - r0) * ((1 - tt) ** 1.6)[..., None]; comp = np.linalg.norm(a[-1] - a[0])
        inch = onda * comp * .16 * np.sin(math.pi * S_) * (tt ** .7) * (1.15 - .5 * tt); P = P + nrm * inch[..., None] + nrm * (comp * .010 * np.sin(tt * 26 + 5 * S_ + i) * np.sin(math.pi * S_) * tt)[..., None]
        out.append((P.reshape(-1, 3), grelha(nt, ns), {'ds': S_.ravel(), 'dt': tt.ravel(), 'painel': np.full(S_.size, float(i))}, 'couro'))
    return out
@guarda
def corpo_dragao(espinha, membros, passo=.035):
    """Tronco, pescoço, cauda e patas numa pele só, com escamas em losango que acompanham a espinha e placas no ventre"""
    from scipy.spatial import cKDTree
    E = curva3(np.array(espinha, F), 260); todos = [E[:, :3]] + [np.array(m, F)[:, :3] for m in membros]; al = np.vstack(todos); c = Campo(al.min(0) - 1.6, al.max(0) + 1.6, passo)
    for a, b in zip(E[::2], E[2::2]): c.cone(a[:3], b[:3], a[3], b[3], .10)
    for m in membros:
        m = curva3(np.array(m, F), 26)
        for a, b in zip(m, m[1:]): c.cone(a[:3], b[:3], abs(a[3]), abs(b[3]), .14)
    v, f, cur = c.malha(); arv = cKDTree(E[:, :3]); d, i = arv.query(v, workers=4); T = norma(np.gradient(E[:, :3], axis=0)); cima = np.array([0, 0, 1.0]); lado = norma(np.cross(cima, T)); lado = nd.gaussian_filter1d(lado, 5, axis=0); lado = norma(lado); alto = np.cross(T, lado); q = v - E[i, :3]; th = np.arctan2((q * lado[i]).sum(-1), (q * alto[i]).sum(-1)) # 0 no dorso, pi no ventre
    ds = np.linalg.norm(np.diff(E[:, :3], axis=0), axis=1); fase = np.r_[0, np.cumsum(ds / np.maximum(.21 * E[1:, 3] ** .75 , .035))]; U = np.interp(np.arange(len(v)) * 0 + i + np.clip((q * T[i]).sum(-1) / np.maximum(ds[np.minimum(i, len(ds) - 1)], 1e-4), -1, 1), np.arange(len(E)), fase); K = 13
    a, b = U * .5 + th / (2 * math.pi) * K, U * .5 - th / (2 * math.pi) * K; fa, fb = a % 1, b % 1; esc = 1 - (fa + fb) / 2; esc = esc - .5 * np.exp(-np.minimum(np.minimum(fa, 1 - fa), np.minimum(fb, 1 - fb)) / .06); ven = suave(2.25, 2.4, np.abs(th)); pl = 1 - (U * .42) % 1; pl = pl - .6 * np.exp(-np.minimum(1 - pl, pl) / .05)
    dentro = suave(1.25, 1.02, d / np.maximum(E[i, 3], .02)); R = E[i, 3]; N = normais(v, f); pl2, tom2 = placas(v, lambda q: .16 + 0 * q[:, 0], 7); esc = esc * (.8 + .3 * tom2); h = (pl2 - .5) * .035 * (1 - dentro) + (esc * (1 - ven) * .055 + pl * ven * .075) * np.minimum(R, .8) ** .8 * dentro; v = v + N * h[:, None]; return v.astype(F), f, cur, ((esc * (1 - ven) + pl * ven) * dentro + (pl2 * .75 + .2 * tom2 - .05) * (1 - dentro)).astype(F), (ven * dentro).astype(F), th.astype(F), E

def couro_dragao():
    n = No('escama'); e, v, cv = n.attr('esc'), n.attr('ven'), n.attr('cur'); a = n.ruido(1.1, 5, .6); b = n.ruido(9, 4, .6); k = n.rampa(e, [(.0, cor('#070b1c')), (.35, cor('#16243f')), (.75, cor('#2f4d78')), (1, cor('#6a8fb4'))]); k = n.mist(n.faixa(a, .4, .68), k, n.mist(1, k, (.62, .5, .85), 'MULTIPLY')); bar = n.rampa(e, [(0, cor('#1a1c2b')), (.5, cor('#5f6b80')), (1, cor('#a3a9ad'))]); k = n.mist(v, k, bar)
    k = n.mist(n.faixa(cv, .1, .5, 0, .4), k, cor('#86a3c0')); return n.usa(k, n.faixa(b, .3, .7, .42, .66), n.relevo(b, .02, .35), **{'Specular IOR Level': .5})
def couro_asa():
    """Membrana que deixa passar a luz do raio, com veias escuras"""
    n = No('membrana'); s_, t_ = n.attr('ds'), n.attr('dt'); v = n.no('CombineXYZ', {0: n.conta('MULTIPLY', s_, 5), 1: n.conta('MULTIPLY', t_, 2.2), 2: n.conta('MULTIPLY', n.attr('painel'), 3.7)}); vei = n.no('TexVoronoi', {'Vector': n.mist(.12, v, n.no('TexNoise', {'Vector': v, 'Scale': 2.5, 'Detail': 4}, saida=1)), 'Scale': 2.2}, feature='DISTANCE_TO_EDGE'); a = n.ruido(1.5, 5, .6)
    borda = n.faixa(n.conta('ABSOLUTE', n.conta('SUBTRACT', s_, .5)), .36, .5); k = n.mist(n.faixa(a, .3, .7), cor('#1d2342'), cor('#434f7e')); k = n.mist(n.faixa(vei, .05, .0, 0, .75), k, cor('#0c0f26')); k = n.mist(n.conta('MULTIPLY', borda, .6), k, cor('#0b1026')); n.usa(k, .6, n.relevo(vei, .02, .3))
    tr = n.t.nodes.new('ShaderNodeBsdfTranslucent'); n.liga(n.mist(1, k, (2.6, 2.3, 3.2), 'MULTIPLY'), tr.inputs[0]); mx = n.t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .62; n.t.links.new(n.b.outputs[0], mx.inputs[1]); n.t.links.new(tr.outputs[0], mx.inputs[2]); n.t.links.new(mx.outputs[0], n.o.inputs[0]); return n.m
def osso_mat(nome='chifre', a='#2a2b33', b='#8d8a80', c='#d6cfba'):
    n = No(nome); g = n.no('TexCoord', saida='Object'); r = n.ruido(6, 4, .6, g); return n.usa(n.rampa(r, [(.3, cor(a)), (.55, cor(b)), (.75, cor(c))]), .38, n.relevo(r, .02, .4))
def dragao(P, esc=1.0, onde=(0, 0, 0), giro=None, idx=1):
    """Monta o dragão inteiro numa pose e o põe na cena. P: espinha, membros, cabeca (posição, direção, cima, tamanho), boca, asas"""
    R = np.eye(3) if giro is None else np.asarray(giro); W = lambda V: (np.asarray(V) * esc) @ R.T + onde; mc, ma, mo = couro_dragao(), couro_asa(), osso_mat(); men = osso_mat('dente', '#8f8671', '#cfc7ae', '#efe8d2')
    v, f, cur, e, ven, th, E = corpo_dragao(P['espinha'], P['membros'], passo=P.get('passo', .035)); malha('corpo', W(v), f, mc, idx, {'cur': cur, 'esc': e, 'ven': ven})
    T = norma(np.gradient(E[:, :3], axis=0)); lado = norma(np.cross([0, 0, 1.0], T)); alto = np.cross(T, lado); k = 6
    while k < len(E) - 4: # crista de espinhos no dorso
        r = E[k, 3]; h = .34 * r ** .6 + .05; b = E[k, :3] + alto[k] * r * .93; V, q = chifre(b, [b + alto[k] * h * .6 - T[k] * h * .35, b + alto[k] * h - T[k] * h * .95], max(.03, r * .13), 0, 10); malha('espinho', W(V), q, mo, idx + 1); k += max(3, int(r * 9))
    for m in P['membros']: # garras
        m = np.array(m, F); p, d = m[-1, :3], norma(m[-1, :3] - m[-2, :3]); l = norma(np.cross(d, [0, 0, 1.0]) + 1e-4); r = abs(m[-1, 3])
        for a in (-.75, 0, .75): q0 = p + l * a * r * 1.1; dd = norma(d + l * a * .55); V, q = tubo(curva3([q0, q0 + dd * r * 1.5, q0 + dd * r * 2.6 - np.array([0, 0, r * .5])], 14), r * np.linspace(.62, .4, 14), 10); malha('dedo', W(V), q, mc, idx, {'esc': np.full(len(V), .5)}); g0 = q0 + dd * r * 2.5 - np.array([0, 0, r * .45]); V, q = chifre(g0, [g0 + dd * r * .8 - np.array([0, 0, r * .3]), g0 + dd * r * 1.1 - np.array([0, 0, r * 1.2])], r * .36, 0, 10); malha('garra', W(V), q, men, idx + 1)
    cp, cd, cu, ct = P['cabeca']; B = base_de(cd, cu); Hc = lambda V: W((np.asarray(V) * ct) @ B + np.array(cp)); v, f, cur, info, pl, tom = cabeca_dragao(P['boca'], passo=P.get('passo_cabeca', .009)); gx, gz, bo = info; ca, sa = math.cos(bo), math.sin(bo); M = lambda x, y, z: np.array([(x - gx) * ca + (z - gz) * sa + gx, y, -(x - gx) * sa + (z - gz) * ca + gz])
    malha('cabeca', Hc(v), f, mc, idx, {'cur': cur * .6, 'esc': np.clip(pl * .72 + (tom - .5) * .3 + np.clip(cur, -1, 1) * .15, 0, 1), 'ven': suave(-.2, -.33, v[:, 2]) * .35 + suave(-.09, -.15, v[:, 2]) * (v[:, 0] > .1) * .2})
    V, q = chifre((.64, 0, .06), [(.74, 0, .38), (.93, 0, .72), (1.2, 0, .98)], .135, 13, 24); malha('chifre', Hc(V), q, mo, idx + 1) # o chifre do azul
    for y in (-1, 1):
        V, q = chifre((-.24, y * .22, .2), [(-.44, y * .3, .3), (-.68, y * .36, .33), (-.86, y * .36, .26)], .062, 8, 16); malha('chifre', Hc(V), q, mo, idx + 1)
        raios = [(.52, .62), (.72, .44), (.82, .17), (.74, -.12), (.52, -.34)]; o = np.array([-.24, y * .25, .0]); pts = [o + np.array([-x * .95, y * .36 * (1 - abs(z - .1) * .6), z]) for x, z in raios]; cur_ = [curva3([o + (p - o) * .02, o + (p - o) * .55 + np.array([0, y * .05, .03]), p], 30) for p in pts]
        for c in cur_: V, q = tubo(c, np.linspace(.026, .005, 30), 8); malha('raio', Hc(V), q, mo, idx + 1)
        for i in range(4): a, b = cur_[i], cur_[i + 1]; tt, ss = np.meshgrid(np.linspace(0, 1, 30), np.linspace(0, 1, 16), indexing='ij'); u = tt * (1 - .22 * 4 * ss * (1 - ss)); g = lambda c: np.stack([np.interp(u.ravel(), np.linspace(0, 1, 30), c[:, j]) for j in range(3)], -1).reshape(30, 16, 3); X = g(a) * (1 - ss[..., None]) + g(b) * ss[..., None] - np.array([0, y * .05, 0]) * np.sin(math.pi * ss)[..., None] * tt[..., None]; malha('orelha', Hc(X.reshape(-1, 3)), grelha(30, 16), ma, idx + 2, {'ds': ss.ravel(), 'dt': tt.ravel(), 'painel': np.full(ss.size, float(i))})
        for i in range(10): x = .08 + i * .083; h = (.105 if i % 3 else .145) * (1.3 if i in (7, 8) else 1); yy = y * (.165 - .062 * x) * (1 if x < .75 else .85); V, q = chifre((x, yy, -.155), [(x - .012, yy * 1.03, -.155 - h * .6), (x - .035, yy * 1.05, -.155 - h)], .024, 0, 8); malha('dente', Hc(V), q, men, idx + 3)
        for i in range(9):
            x = .1 + i * .078; h = (.085 if i % 2 else .115) * (1.45 if i == 7 else 1); yy = y * (.165 - .115 * x); b = M(x, yy, -.235); V, q = chifre(b, [M(x - .006, yy, -.235 + h * .6), M(x - .03, yy * 1.1, -.235 + h)], .022, 0, 8); malha('dente', Hc(V), q, men, idx + 3)
        ol = No('olho'); ol.usa((.0, .0, .0), .2, None, **{'Emission Color': (.45, .85, 1.0), 'Emission Strength': P.get('olho', 6.0)}); a = np.linspace(0, math.pi, 12); b = np.arange(20) * 2 * math.pi / 20; V = np.array([[math.sin(i) * math.cos(j), math.sin(i) * math.sin(j), math.cos(i)] for j in b for i in a]) * [.046, .03, .026] + [.215, y * .168, .076]; malha('olho', Hc(V), grelha(20, 12, True), ol.m, idx + 4)
    lin = curva3([M(-.02, 0, -.22), M(.25, 0, -.17), M(.5, 0, -.19), M(.66, 0, -.12)], 30); lm = No('lingua'); lm.usa(cor('#4c2a48'), .35); V, q = tubo(lin, np.linspace(.075, .012, 30), 12); malha('lingua', Hc(V), q, lm.m, idx + 5)
    for a in P['asas']:
        for V, Q, at, tipo in asa(**a): malha('asa', W(V), Q, {'osso': mc, 'garra': men, 'couro': ma}[tipo], idx + {'osso': 0, 'garra': 1, 'couro': 6}[tipo], at if at else {'esc': np.full(len(V), .35)})
    return Hc(np.array([M(.5, 0, -.12)]))[0] # centro da boca, de onde sai o raio
def espelha(a): f = lambda p: (p[0], -p[1], p[2]); return {k: ([f(q) for q in v] if k == 'pontas' else f(v) if k in ('S', 'E', 'W', 'quadril') else v) for k, v in a.items()}
def pose_voo(pesc=(4.3, 0, 1.5), alvo=(1, 0, -.35), boca=.62):
    """Voo com as asas erguidas, pescoço em S, cauda solta"""
    c = np.array(pesc); d = norma(np.array(alvo, F)); n = c - d * .42 * 1.25
    esp = [(-8.6, .9, .9, .05), (-7.2, .55, .35, .13), (-5.6, -.25, .15, .24), (-4.0, -.3, .3, .40), (-2.6, 0, .35, .66), (-1.2, 0, .2, .98), (.2, 0, .15, 1.08), (1.2, 0, .45, .86), (2.0, 0, .95, .60), (2.8, 0, 1.5, .47), tuple(n * .5 + np.array([3.15, 0, 1.85]) * .5) + (.40,), tuple(n) + (.34,)]
    per = [[(-1.6, y * .55, -.1, .55), (-2.2, y * .95, -.75, .42), (-3.1, y * .95, -.95, .24), (-3.7, y * .85, -1.35, .17), (-4.05, y * .8, -1.45, .15)] for y in (-1, 1)]; bra = [[(.95, y * .6, -.1, .42), (.75, y * 1.0, -.85, .30), (1.3, y * 1.0, -1.35, .19), (1.75, y * .95, -1.65, .14), (1.95, y * .95, -1.8, .13)] for y in (-1, 1)]
    a = dict(S=(.7, .62, .75), E=(.25, 2.3, 2.35), W=(1.5, 4.2, 3.5), pontas=[(-.2, 8.6, 4.6), (-2.3, 8.0, 2.7), (-3.5, 6.3, 1.1), (-3.7, 4.2, .15)], quadril=(-2.3, .55, .5), sem=1); return dict(espinha=esp, membros=per + bra, cabeca=(pesc, alvo, (0, 0, 1), 1.25), boca=boca, asas=[a, espelha(a)])
def gomos(P, passo, sem):
    """Cúpulas encostadas umas nas outras (o relevo de couve-flor das nuvens de tempestade), de 0 a 1"""
    from scipy.spatial import cKDTree
    lo, hi = P.reshape(-1, 2).min(0) - passo * 2, P.reshape(-1, 2).max(0) + passo * 2; g = sorte(sem); nx, ny = ((hi - lo) / passo).astype(int) + 1; I, J = np.meshgrid(np.arange(nx), np.arange(ny), indexing='ij'); C = lo + (np.stack([I, J], -1).reshape(-1, 2) + g.random((nx * ny, 2)) * .95) * passo; d, _ = cKDTree(C).query(P.reshape(-1, 2), k=1, workers=4); return np.sqrt(np.clip(1 - (d / (passo * 1.05)) ** 2, 0, 1)).reshape(P.shape[:-1]).astype(F)
def tempestade(h, w, luzes, sem=2, camadas=5, abertura=None, escuro='#0f1122', medio='#34365a', claro='#6f7299'):
    """Bancos de nuvem em camadas, acesos por dentro. luzes: (x, y, raio, força, cor) em frações da altura. Devolve imagem linear e os véus que passam na frente"""
    hh, ww = max(300, h // 2), max(360, w // 2); Y, X = np.mgrid[0:hh, 0:ww].astype(F) / hh; ax, ay, ar = abertura or (luzes[0][0], luzes[0][1], .3); im = np.zeros((hh, ww, 3), F) + cor(escuro) * .8; res = []
    for x, y, r, f, c in luzes: im += cor(c) * (f * np.exp(-((X - x) ** 2 + ((Y - y) * 1.2) ** 2) / (2 * (r * .75) ** 2)))[..., None]
    im += (ruido(np.stack([X, Y * 1.6], -1), .3, sem + 90, 5)[..., None] - .5) * im * .9
    for k in range(camadas):
        q = k / max(1, camadas - 1); P = np.stack([X * .72 + k * 3.1, Y * 1.1 + k * 1.7], -1); W_ = P + np.stack([ruido(P, .22, sem + k, 4) - .5, ruido(P + 9, .22, sem + k, 4) - .5], -1) * .16; e = .34 - .05 * q; alt = 0; am = 1
        for o in range(5): alt = alt + am * gomos(W_ + o * 1.3, e, sem * 10 + k * 7 + o) * e; am *= .72; e *= .52
        alt = alt / .62; g = ruido(P, .5, sem + k * 3 + 1, 4); dist = np.hypot(X - ax, (Y - ay) * 1.25) / ar; cob = g - .5 + .85 * suave(.35 + .3 * q, 1.9 + .6 * q, dist) - .30 + (alt - .45) * .55; fiapo = ruido(P * [1, 1.3], .06, sem + k + 40, 4) - .5; alfa = suave(-.02, .13, cob + fiapo * .16); A_ = borra(alt + np.clip(cob, 0, .3) * .5, 1.6) * hh * .42 + borra(alt, 9) * hh * .5; gy, gx = np.gradient(A_); nn = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nn, -gy * nn
        c0 = cor(medio) * (1 - q) + cor(escuro) * 1.4 * q; c = c0 * (.28 + .75 * np.clip(-ny * .75 + nn * .35, 0, 1))[..., None] + cor(claro) * .10 * (1 - q) * np.clip(-ny, 0, 1)[..., None]; fino = 1 - suave(0, .26, cob + fiapo * .1)
        for x, y, r, f, cl in luzes: lx, ly = x - X, y - Y; d = np.sqrt(lx * lx + ly * ly + .012); dif = np.clip((nx * lx / d + ny * ly / d) * .55 + .42 + nn * .06, 0, 1) ** 1.9; qd = f * np.exp(-(d / (r * 1.05)) ** 1.25); c = c + cor(cl) * (qd * (dif * (.95 - .45 * q) + .8 * fino * (1 - .45 * q)))[..., None]
        if k < camadas - 2: im = im * (1 - alfa[..., None]) + c * alfa[..., None]
        else: res.append((c, alfa))
    G = lambda a: cv2.resize(a.astype(F), (w, h), interpolation=cv2.INTER_CUBIC); return np.maximum(G(im), 0), [(np.maximum(G(c), 0), np.clip(G(a), 0, 1)) for c, a in res]
def raio_pts(a, b, sem=1, tor=.16, niv=8):
    g = sorte(sem); P = np.array([a, b], F)
    for k in range(niv): m = (P[1:] + P[:-1]) / 2; d = P[1:] - P[:-1]; n = np.stack([-d[:, 1], d[:, 0]], -1); m = m + n * g.normal(0, tor * (.92 ** k), len(m))[:, None]; Q = np.empty((len(P) + len(m), 2), F); Q[::2] = P; Q[1::2] = m; P = Q
    return P
def risca_raio(h, w, tracos, borrao=(2.2, 9, 30, 90)):
    """Desenha os raios (pontos, largura, força) e devolve o miolo e o clarão, somados em luz linear"""
    s = 2; m = np.zeros((h * s, w * s), F)
    for P, larg, f in tracos:
        n = len(P) - 1; t = np.zeros_like(m)
        for i in range(0, n): u = i / n; cv2.line(t, tuple(int(v * s * 16) for v in P[i]), tuple(int(v * s * 16) for v in P[i + 1]), float(f), max(1, int(round(larg * s * (1 - .55 * u)))), cv2.LINE_AA, 4)
        m = np.maximum(m, t)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA); e = w / 1800; g = m[..., None] * np.array([3.2, 3.6, 4.4], F)
    for r, f in zip(borrao, (1.2, .9, .75, .55)): g = g + (borra(m, r * e) * f * (r ** .55))[..., None] * np.array([.42, .48, 1.0], F)
    return g
def projeta(nome_ou_cam, P):
    """Ponto do mundo para a tela (x, y em pixels, profundidade)"""
    from bpy_extras.object_utils import world_to_camera_view as wv; from mathutils import Vector
    s = bpy.context.scene; bpy.context.view_layer.update(); r = s.render; q = [wv(s, s.camera, Vector([float(x) for x in p])) for p in P]; return np.array([[v.x * r.resolution_x, (1 - v.y) * r.resolution_y, v.z] for v in q], F)
def junta(partes):
    """Soma malhas (V, Q de 4 lados) numa só"""
    V = []; Q = []; n = 0
    for v, q in partes: V.append(v); Q.append(q + n); n += len(v)
    return np.vstack(V), np.vstack(Q)
def torno(perfil, n=12, ach=1.0): a = np.arange(n) * 2 * math.pi / n; return np.array([[r * math.cos(t), r * ach * math.sin(t), z] for t in a for z, r in perfil], F), grelha(n, len(perfil), True)
def soldado(sem=0, arma='lanca', pose=0.0):
    """Soldado de costas ou de lado, 1,8 m: chapéu de ferro, cota, tabardo, arma. Devolve malhas por material"""
    g = sorte(sem); T = lambda p, r, n=8: tubo(curva3(p, 10) if len(p) > 2 else np.linspace(p[0], p[1], 6), r, n); ab = g.uniform(.04, .15); inc = pose
    ferro = [torno([(1.86, .005), (1.85, .05), (1.80, .11), (1.735, .135), (1.72, .2), (1.705, .205), (1.71, .13), (1.62, .10), (1.5, .11), (1.45, .19), (1.42, .2)], 14)]; pano = [torno([(1.46, .10), (1.42, .215), (1.28, .22), (1.08, .175), (1.02, .175), (.85, .235), (.62, .29), (.60, .25)], 14, .72)]; couro = [torno([(1.075, .182), (1.03, .184)], 14, .74)]
    for y in (-1, 1): couro.append(T([(ab * y * .2, y * .1, .7), (ab * y * .8, y * .13, .42), (ab * y * .6, y * .14, .04)], np.linspace(.085, .055, 10))); couro.append(T([(ab * y * .6 - .05, y * .14, .05), (ab * y * .6 + .17, y * .15, .04)], .055))
    m = np.array([.34, -.24, 1.18]) if arma == 'lanca' else np.array([.42, -.2, 1.3]); ferro.append(T([(0, -.22, 1.40), (.10, -.33, 1.18), m], np.linspace(.07, .05, 10))); ferro.append(T([(0, .22, 1.40), (.06, .33, 1.17), (.24, .24, 1.05)], np.linspace(.07, .05, 10))); haste = []
    if arma == 'lanca': a = np.array([.10 + inc, .02, 1.0]); a = a / np.linalg.norm(a); haste.append(tubo(np.linspace(m - a * 1.1, m + a * 1.75, 6), .017, 6)); ferro.append(tubo(np.array([m + a * 1.72, m + a * 1.80, m + a * 2.05]), [.018, .045, .002], 4))
    else: a = np.array([.8, .1, .62]); a = a / np.linalg.norm(a); haste.append(tubo(np.linspace(m - a * .05, m + a * .12, 4), .02, 6)); ferro.append(tubo(np.array([m + a * .1, m + a * .85, m + a * .95]), [.028, .022, .002], 4))
    cp_ = torno([(1.47, .09), (1.42, .20), (1.2, .25), (.8, .30), (.42, .34 + .05 * g.random()), (.40, .30)], 16, .62); V = cp_[0].copy(); V[:, 0] = V[:, 0] * .8 - .10 - .10 * np.clip(1.4 - V[:, 2], 0, 1) * g.random(); V[:, 0] += .02 * np.sin(V[:, 1] * 38 + sem); (pano if sem % 3 else couro).append((V.astype(F), cp_[1])); esc = torno([(.36, .002), (.35, .2), (.0, .235), (-.25, .16), (-.42, .002)], 14, .16); V = esc[0][:, [1, 0, 2]] + [.30, .28, 1.05]; pano.append((V.astype(F), esc[1])); return {k: junta(v) for k, v in dict(ferro=ferro, pano=pano, couro=couro, haste=haste).items()}
def coluna(lugares, mats, idx=20):
    """Planta soldados: (x, y, z, direção em radianos, semente, arma, inclinação, escala)"""
    ac = {k: [] for k in mats}
    for x, y, z, d, sem, arma, inc, es in lugares:
        c, q = math.cos(d), math.sin(d); R = np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]])
        for k, (V, Q) in soldado(sem, arma, inc).items(): ac[k].append(((V * es) @ R + [x, y, z], Q))
    for i, k in enumerate(ac): V, Q = junta(ac[k]); malha('tropa-' + k, V, Q, mats[k], idx + i)
def mastro(p, alt, cobre, madeira, idx=16):
    """Mastro de cobre com bobina no alto, calçado de pedras"""
    p = np.array(p, F); z = lambda h: p + [0, 0, h]; pe = []; pe.append(tubo(np.linspace(z(-.3), z(alt), 12), np.linspace(.075, .045, 12), 10)); pe.append(tubo([z(alt), z(alt + .5), z(alt + .95)], [.05, .035, .004], 8)); t = np.linspace(0, 9, 170); pe.append(tubo(np.stack([p[0] + .17 * np.cos(t * 2 * math.pi), p[1] + .17 * np.sin(t * 2 * math.pi), p[2] + alt - 1.15 + t * .1], -1), .034, 6)); V, Q = torno([(0, .0), (.02, .16), (.14, .21), (.26, .16), (.28, .0)], 14); pe.append((V + z(alt + .0), Q)); V, Q = junta(pe); malha('mastro', V, Q, cobre, idx)
    for a in (0, 2.1, 4.2): V, Q = tubo([p + [math.cos(a) * .95, math.sin(a) * .95, -.1], z(alt * .38)], .04, 7); malha('escora', V, Q, madeira, idx + 1)
    return z(alt + .95)
POSES = { # três composições experimentadas; a escolhida é 'dragao'
    'dragao': dict(pos=(-3, 66, 25), frente=(.40, -1, -.16), cima=(.34, 0, 1), esc=4.0, cabeca=((4.85, .55, 1.95), (1, .80, -.36)), boca=.66, fov=46, tilt=16),
    'mastros': dict(pos=(22, 150, 50), fov=46, tilt=11, nuvem=7, bandeira=(-8.6, 21), frente_luz=3200, claridade=70000, mastros=[(6.4 - k * 2.35 + .06 * k * k, 13.5 + k * 5.2 + .30 * k * k) for k in range(10)],
        tropa=[(-5.9, 13.6, 1.35), (-4.9, 14.6, 1.7), (-1.9, 13.0, 1.5), (-.7, 14.4, 1.8), (1.9, 12.4, 1.65), (3.0, 14.8, 1.3), (4.6, 17.5, 1.6), (8.2, 16.2, 1.8), (9.5, 18.0, 1.6)] + [(-17 + (k * 7.3) % 36, 20 + (k * 5.1) % 26, 1.57 + math.sin(k) * .4) for k in range(54)]),
    'dragao-b': dict(pos=(10, 52, 26), frente=(-.92, -.62, -.16), cima=(-.10, -.30, 1), esc=4.0, cabeca=((4.7, .5, 1.0), (1, .18, -.42)), boca=.66, fov=46, tilt=16),
    'dragao-c': dict(pos=(9, 92, 50), frente=(-1, -.16, -.06), cima=(0, -.50, 1), esc=5.0, cabeca=((4.8, .2, 1.0), (1, .15, -.42)), boca=.5, fov=46, tilt=16)}
def terreno(x, y): P = np.stack([x, y], -1); lon = np.hypot(x * .6, y); return (ruido(P, 14, 5, 5) - .5) * 1.5 * suave(3, 24, lon) + (ruido(P, 2.6, 6, 4) - .5) * .42 + suave(70, 190, y) * (ruido(P * [1, .5], 60, 8, 5) * 26 - 6 + 9 * np.round(ruido(P * [1, .4], 38, 9, 3) * 5) / 5 + 7 * (ruido(P, 9, 10, 4) - .5))
def cena_dragao(nome):
    c = POSES[nome]; s = palco((0, 0, 2.6), (0, 10, 2.6 + 10 * math.tan(math.radians(c['tilt']))), c['fov'], (.11, .12, .25, .55)); s.render.film_transparent = True
    boca = None
    if 'cabeca' in c: pose = pose_voo(c['cabeca'][0], c['cabeca'][1], c['boca']); g3 = base_de(c['frente'], c['cima']).T; boca = dragao(pose, c['esc'], np.array(c['pos'], F), g3)
    x = np.linspace(-1, 1, 420); y = np.linspace(0, 1, 420); X, Y = np.meshgrid(x, y, indexing='ij'); Y = 3 + 200 * Y ** 2.2; X = X * (9 + Y * .85); Z = terreno(X, Y); n = No('chao'); q = n.no('SeparateXYZ', {0: n.no('NewGeometry', saida='Normal')}, saida=2); a = n.ruido(.5, 7, .62); b = n.ruido(3.5, 5, .7); k = n.mist(n.faixa(a, .35, .65), cor('#2b2529'), cor('#5b5048')); k = n.mist(n.faixa(q, .95, .7), k, cor('#1a1820')); k = n.mist(n.faixa(b, .55, .7, 0, .5), k, cor('#75695c')); n.usa(k, n.faixa(a, .40, .47, .42, .92), n.relevo(b, .12, .7)); malha('chao', np.stack([X, Y, Z], -1).reshape(-1, 3), grelha(420, 420), n.m, 40)
    g = sorte(12); cb = No('cobre'); cb.usa(cb.mist(cb.ruido(4, 4), cor('#8a4524'), cor('#d98a55')), .32, None, Metallic=.85); md = No('madeira'); md.usa(cor('#3a2c22'), .9); fe = No('ferro'); fe.usa(cor('#5c5f69'), .45, None, Metallic=.6); ro = No('roxo'); ro.usa(cor('#6a3a9c'), .8); co = No('couro'); co.usa(cor('#2d2320'), .85)
    topos = []
    for i, (mx, my) in enumerate(c.get('mastros') or [(-19, 41), (-13, 37), (-6.6, 34), (.4, 33), (7.4, 34), (14, 37), (20, 41), (26, 46), (-25, 46)]): topos.append(mastro((mx, my, float(terreno(np.array([mx]), np.array([my]))[0])), 7.2 + g.uniform(-.4, .4), cb.m, md.m))
    lug = []
    for (sx, sy, d_) in c.get('tropa', []): lug.append((sx, sy, float(terreno(np.array([sx]), np.array([sy]))[0]) - .04, d_, int(sx * 7 + sy * 3) % 97, 'lanca', .05, 1.0))
    for i in range(0 if 'tropa' in c else 104): sx = -25 + 50 * ((i * .618034) % 1) + g.normal(0, .25); sy = 25 + abs(sx) * .2 + 7.5 * ((i * .7548777) % 1); lug.append((sx, sy, float(terreno(np.array([sx]), np.array([sy]))[0]) - .04, math.pi / 2 + g.normal(0, .3), i, 'lanca' if g.random() < .7 else 'espada', g.normal(.12, .1), g.uniform(.95, 1.06)))
    coluna(lug, dict(ferro=fe.m, pano=ro.m, couro=co.m, haste=md.m)); bx, by = c.get('bandeira', (-9.5, 28)); bz = float(terreno(np.array([bx]), np.array([by]))[0]); V, q = tubo([(bx, by, bz), (bx + .25, by, bz + 5.0)], .04, 8); malha('haste', V, q, md.m, 23); u, v = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 24), indexing='ij'); ba = No('bandeira'); bu, bv = ba.attr('ds'), ba.attr('dt'); bo = ba.conta('MINIMUM', ba.conta('MULTIPLY', ba.conta('MINIMUM', bu, ba.conta('SUBTRACT', 1, bu)), 2), ba.conta('MINIMUM', bv, ba.conta('SUBTRACT', 1, bv))); ba.usa(ba.mist(ba.faixa(bo, .085, .075), cor('#5f3192'), cor('#c79a3c')), .75); malha('estandarte', np.stack([bx + .24 + u * 2.7, by + .30 * np.sin(u * 7 + v * 1.4) * u, bz + 4.9 - v * 1.35 * (1 - .25 * u) + .14 * np.sin(u * 5) - u * .25], -1).reshape(-1, 3), grelha(40, 24), ba.m, 24, {'ds': u.ravel(), 'dt': v.ravel()}) # tropa e o estandarte roxo
    luz_ponto(np.array(c['pos']) + [4, 26, 15], (.62, .72, 1.0), c.get('claridade', 240000), 6); luz_ponto(np.array(c['pos']) + [-30, 14, 2], (.55, .45, 1.0), 95000, 5); (luz_ponto(boca, (.6, .75, 1.0), 1700, .5), luz_ponto(np.array(boca) + [1.0, -8.5, -6.5], (.66, .78, 1.0), 6500, .8)) if boca is not None else None; alvo = [topos[3], topos[2], topos[4]] if nome != 'dragao-c' else [topos[2], topos[1], topos[3]]
    for t, f in zip(alvo, (9000, 3500, 3500) if boca is not None else ()): luz_ponto(np.array(t) + [0, -.2, .3], (.65, .78, 1.0), f, .25); luz_ponto(np.array(t) + [0, -.45, -1.6], (1, .45, .12), 260, .12)
    painel((-16, -2, 12), (0, 30, 3), (.62, .55, .85), c.get('frente_luz', 1100), 8); np.savez(os.path.join(TRAB, nome + '-pontos.npz'), boca=projeta('', [boca if boca is not None else c['pos']]), topos=projeta('', alvo), luz=projeta('', [np.array(c['pos']) + [4, 26, 15], np.array(c['pos']) + [-30, 14, 2]]), corpo=projeta('', [c['pos']])); fotografa(nome)
def luz_ponto(p, c, f, r=.5): d = bpy.data.lights.new('ponto', 'POINT'); d.color = c; d.energy = f; d.shadow_soft_size = r; o = bpy.data.objects.new('ponto', d); o.location = [float(q) for q in p]; bpy.context.scene.collection.objects.link(o); o.visible_camera = False; return o
def fluxo_de(l, r=6):
    """Direção que acompanha as bordas da própria imagem (para hachurar nuvem)"""
    gx = cv2.Sobel(borra(l, 2), cv2.CV_32F, 1, 0); gy = cv2.Sobel(borra(l, 2), cv2.CV_32F, 0, 1); E, G_, H = borra(gx * gx, r), borra(gy * gy, r), borra(gx * gy, r); return .5 * np.arctan2(2 * H, E - G_) + math.pi / 2
def acaba_dragao(nome, saida):
    p = passes(nome); q = np.load(os.path.join(TRAB, nome + '-pontos.npz')); a = p['a'][..., None]; h, w = p['a'].shape; e = w / 1800; Y, X = np.mgrid[0:h, 0:w].astype(F) / h; lz = [(q['luz'][0, 0] / h, q['luz'][0, 1] / h, .34, 1.9, '#a9bcff'), (q['luz'][1, 0] / h, q['luz'][1, 1] / h, .2, .7, '#9a7cf0'), (1.14, .08, .14, .4, '#7f9cff')]
    if 'cabeca' not in POSES[nome]: lz = [(.80, .56, .25, 1.0, '#b4c0ff'), (.80, .22, .16, .38, '#a9b4f5'), (.18, .42, .20, .30, '#8f78e0')] # só um clarão atrás da serra
    ceu, frente = tempestade(h, w, lz, sem=POSES[nome].get('nuvem', 2)); fundo = ceu; sol_ = p['z'] ; no_chao = (p['id'] >= 16) & (p['id'] <= 45)
    veu = np.zeros((h, w), F); im = p['cor'] + fundo * (1 - a); cx, cy = q['corpo'][0, 0] / h, q['corpo'][0, 1] / h; longe = suave(.26, .52, np.hypot(X - cx, (Y - cy) * 1.2)) * (1 - no_chao)
    for c, al in frente: v = (al * (longe * .34 + (1 - a[..., 0]) * .9 * (1 - longe) * .6))[..., None]; im = im * (1 - v) + c * v; veu = 1 - (1 - veu) * (1 - v[..., 0])
    nev = (suave(34, 120, np.minimum(p['z'], 400)) * no_chao * (.62 + .33 * suave(.70, .84, Y)))[..., None]; im = im * (1 - nev) + nev * (cor('#4a4a74') * .5); bx = np.exp(-((Y - .80) / .045) ** 2) * ruido(np.stack([X, Y * 3], -1), .22, 4, 4) * .5; bx = bx * np.where(no_chao & (p['z'] < 34), .15, 1); im = im * (1 - bx[..., None]) + cor('#5a5a88') * .5 * bx[..., None]
    b0 = q['boca'][0, :2]; T = q['topos'][:, :2]; sem_d = 'cabeca' not in POSES[nome]; tr = [(raio_pts(b0, T[0], 5, .11), 9 * e, 1.0)]; g = sorte(3)
    for i, t in enumerate(T[1:]): P0 = tr[0][0]; k = len(P0) * (2 + 2 * i) // 9; tr.append((raio_pts(P0[k], t, 21 + i, .10), 5 * e, .8))
    for i in range(9): B = tr[g.integers(0, 3)][0]; k = g.integers(len(B) // 8, len(B) * 3 // 4); v = B[min(k + 30, len(B) - 1)] - B[k]; an = g.choice([-1, 1]) * g.uniform(.4, 1.0); v = np.array([v[0] * math.cos(an) - v[1] * math.sin(an), v[0] * math.sin(an) + v[1] * math.cos(an)]); v = v / (np.linalg.norm(v) + 1e-6) * g.uniform(60, 190) * e; tr.append((raio_pts(B[k], B[k] + v, 30 + i, .2, 6), 2.4 * e, .5))
    if sem_d: T = T[:0]; P0 = raio_pts((.80 * h, .16 * h), (.775 * h, .66 * h), 14, .10); tr = [(P0, 4.0 * e, .9), (raio_pts(P0[90], P0[90] + np.array([.09, .15]) * h, 6, .13), 2.0 * e, .55), (raio_pts(P0[130], P0[130] + np.array([-.08, .10]) * h, 9, .14), 1.7 * e, .45)] # a nuvem ainda vem longe, atrás da serra
    r = risca_raio(h, w, tr) * ((1 - a) if sem_d else 1); bras = np.zeros((h, w, 1), F)
    for t_ in T: bras = bras + np.exp(-(((X * h - t_[0]) / (9 * e)) ** 2 + ((Y * h - t_[1] - 46 * e) / (24 * e)) ** 2))[..., None] * np.array([1.5, .55, .12], F)
    im = im * 1.0 + bras * .55; limpo = tela(im, 1.0); im = tela(im + r * .55, 1.0); l_ = lum(im)[..., None]; im = np.clip(im + (im - .42) * .16 * (1 - np.abs(l_ * 2 - 1)), 0, 1); ang = np.where(p['a'] > .5, angulo(p), fluxo_de(lum(limpo), 9 * e)); ang = .5 * np.arctan2(borra(np.sin(2 * ang), 2), borra(np.cos(2 * ang), 2)); foco = np.where(p['a'] > .5, 1.0, .62) * (1 - .5 * suave(40, 90, np.minimum(p['z'], 400)) * no_chao) * np.where(p['a'] > .5, 1 - veu, 1)
    b = gravura(satura(im, .78), p, foco, ang, hachura=.38, luz_=.12, zf=.05, risco=.45); r2 = risca_raio(h, w, tr, (1.5, 5)); m = np.clip(r2 * .5, 0, 1) * ((1 - a) if sem_d else 1); b = 1 - (1 - b) * (1 - m); ch = fluxo(np.full((h, w), 1.32, F), 1.6 * e, 16, 7, .8 * e); b = b + (suave(1.5, 2.6, ch) * .10 * (1 - p['a'] * .5))[..., None] * np.array([.8, .85, 1]) # chuva
    return grava(vinheta(b, .45, .5, .48), saida)
# ------------------------------------------------------------------ os três ovos e a corda de contar
def ovo(alt, sem, giro):
    """Ovo de dragão azul: casca de placas, mais miúdas no bico"""
    n = 340; b = np.linspace(.004, math.pi - .004, n); a = np.arange(2 * n) * math.pi / n; A_, B = np.meshgrid(a, b, indexing='ij'); r = np.sin(B) * (1 - .20 * np.cos(B)); V = np.stack([r * np.cos(A_) * .74, r * np.sin(A_) * .74, np.cos(B)], -1).reshape(-1, 3) * alt / 2; f = grelha(2 * n, n, True); pl, tom = placas(V, lambda q: alt * (.055 + .045 * suave(.4, -.4, q[:, 2] / alt)), sem); N = norma(V / np.array([.74, .74, 1.0]) ** 2); V = V + N * ((pl - .5) * alt * .022)[:, None]; gx, gz = giro; R1 = np.array([[math.cos(gx), 0, math.sin(gx)], [0, 1, 0], [-math.sin(gx), 0, math.cos(gx)]]); R2 = np.array([[1, 0, 0], [0, math.cos(gz), -math.sin(gz)], [0, math.sin(gz), math.cos(gz)]]); return V @ R1.T @ R2.T, f, pl, tom
def ovos():
    s = palco((.15, -3.1, 1.35), (.02, 0, .44), 35, (.05, .055, .10, .5)); s.camera.data.dof.use_dof = True; s.camera.data.dof.focus_distance = 3.05; s.camera.data.dof.aperture_fstop = 6.0; g = sorte(4)
    def z_(x, y): P = np.stack([x, y], -1); r = np.hypot(x, y * 1.1); return -.10 * np.exp(-(r / .75) ** 2) + .16 * np.exp(-((r - 1.12) / .34) ** 2) * (.6 + .8 * ruido(P, .7, 3, 3)) + (ruido(P, .5, 4, 4) - .5) * .10 + (ruido(P, .05, 5, 3) - .5) * .012 + .010 * np.sin(y * 34 + 5 * ruido(P, .6, 6, 2) * 3) * suave(1.0, 1.5, r) + suave(1.7, 4, y) * 1.2 * ruido(P, 1.1, 7, 4)
    ar = No('areia'); a = ar.ruido(2.2, 6, .62); b = ar.ruido(60, 4, .7); ar.usa(ar.mist(ar.faixa(b, .5, .75, 0, .5), ar.mist(a, cor('#4a4038'), cor('#a58c6a')), cor('#2c2622')), .92, ar.relevo(b, .008, .6)); n = 620 if ESC > .6 else 380; x, y = np.meshgrid(np.linspace(-3, 3, n), np.linspace(-2.2, 4.6, n), indexing='ij'); malha('areia', np.stack([x, y, z_(x, y)], -1).reshape(-1, 3), grelha(n, n), ar.m, 40)
    m = No('casca'); e = m.attr('esc'); t = m.attr('tom'); P = m.no('TexCoord', saida='Object'); a = m.ruido(5, 5, .6, P); k = m.rampa(e, [(0, cor('#0a1226')), (.35, cor('#15336b')), (.8, cor('#2a63a6')), (1, cor('#6fa8d4'))]); k = m.mist(m.faixa(a, .42, .68), k, m.mist(1, k, (.60, .52, .95), 'MULTIPLY')); k = m.mist(1, k, m.rampa(t, [(0, (.72, .75, .8)), (1, (1.2, 1.15, 1.1))]), 'MULTIPLY'); k = m.mist(m.faixa(m.no('SeparateXYZ', {0: m.pos()}, saida=2), .16, .02, 0, .7), k, cor('#6d5b46')); m.usa(k, m.faixa(a, .3, .7, .22, .42), None, **{'Coat Weight': .35, 'Coat Roughness': .15, 'Emission Color': (.10, .35, 1.0), 'Emission Strength': m.conta('MULTIPLY', m.faixa(e, .16, .0, 0, .22), m.faixa(a, .42, .62))})
    for (ex, ey, h_, gi, sm) in ((-.52, .10, .92, (-.20, -.06), 1), (.50, .20, .88, (.24, -.10), 2), (.03, -.34, .96, (.04, .13), 3)): V, f, pl, tom = ovo(h_, sm, gi); malha('ovo', V, f, m.m, sm, {'esc': pl, 'tom': tom}, local=(ex, ey, h_ * .30))
    vi = No('vidro'); q = vi.ruido(20, 4); vi.usa(vi.mist(q, cor('#6f7f86'), cor('#d8d9c8')), .16, vi.relevo(q, .01, .8), **{'Coat Weight': .6}) # areia que virou vidro onde caiu raio
    for i in range(9):
        a = g.uniform(-.4, 3.6) if i % 3 else g.uniform(3.4, 6.0); r = g.uniform(1.0, 1.6); bx, by = r * math.cos(a), r * math.sin(a)
        if by < -.75: continue
        h_ = g.uniform(.16, .5); T_ = [np.array([bx, by, float(z_(np.array([bx]), np.array([by]))[0]) - .05])]; d = norma(np.array([g.normal(0, .3), g.normal(0, .3), 1.0]))
        for j in range(5): d = norma(d + g.normal(0, .38, 3) * [1, 1, .3]); T_.append(T_[-1] + d * h_ / 5)
        V, f = tubo(curva3(T_, 40), np.linspace(.040, .008, 40) * (1 + .25 * np.sin(np.arange(40) * 1.3)), 10); V = V + (ruido(V, .02, i, 2)[:, None] - .5) * .014; malha('fulgurito', V, f, vi.m, 8)
    pd = pedra('solta', '#5f5a5c', '#8b8580', '#2c2a2e', musgo=0, liquen=0)
    for i in range(46):
        a = g.uniform(0, 6.3); r = g.uniform(.95, 2.8); x, y = r * math.cos(a), r * math.sin(a); t = .02 + .22 * g.random() ** 4 * (1 if y > 0 else .4)
        if y < -1.5: continue
        V, f, cu = seixo(t, 700 + i); malha('solta', V + [x, y, float(z_(np.array([x]), np.array([y]))[0]) + t * .2], f, pd, 45 + i % 5, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    for i in range(16): x = -3.4 + i * .46 + g.normal(0, .1); y = 2.6 + g.uniform(0, 1.2) + .12 * (x * x) * -.3; t = g.uniform(.7, 1.3); V, f, cu = seixo(t, 760 + i, ach=(.8, .7, 1.5)); V = V + ((ruido(V + i, .4, i, 4) - .5) * .4)[:, None] * norma(V); malha('parede', V + [x, y, .7 + g.uniform(-.2, .5)], f, pd, 50 + i % 4, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    md = No('madeira'); q = md.ruido(9, 5); md.usa(md.mist(q, cor('#2e2119'), cor('#77593c')), .85, md.relevo(q, .01, .8)); c0 = np.array([1.38, 1.35, .34]); u, v = norma(np.array([.92, .28, .28])), None; v = norma(np.cross([-.2, 1, .25], u)); a = np.linspace(0, 2 * math.pi, 80); V, f = tubo(c0 + .52 * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v), .045, 10); malha('roda', V, f, md.m, 60) # o que sobrou de um comboio
    for i in range(7): b_ = i * 2 * math.pi / 8 + .2; V, f = tubo([c0, c0 + .5 * (math.cos(b_) * u + math.sin(b_) * v)], .024, 8); malha('raio', V, f, md.m, 60)
    luz_ponto((-1.9, -1.5, 1.75), (1.0, .58, .26), 105, .10); luz_ponto((.4, 2.0, 2.3), (.42, .55, 1.0), 120, .5); luz_ponto((2.4, -.8, 1.2), (.45, .40, .9), 22, .5); fotografa('ovos')
def ovos_acaba():
    p = passes('ovos'); z = np.minimum(p['z'], 100); a = tela(p['cor'], 1.5); l = lum(a)[..., None]; a = a * (1 + np.clip(1 - l, 0, 1) ** 1.6 * .2 * np.array([-.15, -.35, .5], F)); foco = suave(6.0, 3.4, z); grava(vinheta(gravura(satura(a, .92), p, foco, hachura=.36), .45, .5, .55), 'cena-ovos')
def caminho_com_nos(P, nos, raio, tam):
    """Caminho de corda com nós simples (trevo aberto) nas posições dadas"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; pts = []; ult = 0; pega = lambda q: np.array([np.interp(q, s, P[:, k]) for k in range(3)]); t = np.linspace(-2.05, 2.05, 90); N = np.stack([t ** 3 - 3 * t, t ** 4 - 4 * t * t + 1.0, t ** 5 / 5 - 2 * t], -1); eix = norma(N[-1] - N[0]); meia = np.linalg.norm(N[-1] - N[0]) / 2 * tam
    for k, q in enumerate(nos):
        pts += [pega(x) for x in np.arange(ult, q * s[-1] - meia, raio * 1.2)]; c = pega(q * s[-1]); d = norma(pega(q * s[-1] + meia) - pega(q * s[-1] - meia)); l = norma(np.cross([0, 0, 1.0], d)); up = np.cross(d, l); an = k * 2.1; e2 = norma(np.cross(eix, [0, 1.0, 0])); e3 = np.cross(eix, e2); M = N * tam; y_ = M @ e2; w_ = M @ e3; ca, sa = math.cos(an), math.sin(an); b0 = np.linspace(y_[0], y_[-1], 90); b1 = np.linspace(w_[0], w_[-1], 90); y_, w_ = y_ - b0, w_ - b1; pts += list(c + np.outer(M @ eix, d) + np.outer(y_ * ca - w_ * sa, l) + np.outer((y_ * sa + w_ * ca), up) + [0, 0, raio * .9]); ult = q * s[-1] + meia
    pts += [pega(x) for x in np.arange(ult, s[-1], raio * 1.2)]; return np.array(pts)
def corda_nos(nos=11):
    s = palco((.10, -1.05, 1.28), (.0, .02, 0), 38); s.camera.data.dof.use_dof = True; s.camera.data.dof.focus_distance = 1.58; s.camera.data.dof.aperture_fstop = 7.0; g = sorte(8); ceu_tarde(quente='#d8b48c', meio='#8d86a8', alto='#4e5578', forca=.42); sol((.86, .22, -.36), (1.0, .72, .46), 5.2, 1.2)
    def z_(x, y): P = np.stack([x, y], -1); return (ruido(P, .46, 3, 4) - .5) * .10 + (ruido(P, .09, 4, 4) - .5) * .016 + (ruido(P, .014, 5, 3) - .5) * .0035
    te = No('terra'); a = te.ruido(5, 6, .65); b = te.ruido(90, 4, .7); te.usa(te.mist(te.faixa(b, .5, .75, 0, .45), te.mist(te.faixa(a, .35, .68), cor('#4a3c33'), cor('#7a654f')), cor('#31282a')), .95, te.relevo(b, .003, .6)); n = 760 if ESC > .6 else 420; x, y = np.meshgrid(np.linspace(-1.1, 1.1, n), np.linspace(-.75, 1.2, n), indexing='ij'); malha('terra', np.stack([x, y, z_(x, y)], -1).reshape(-1, 3), grelha(n, n), te.m, 40); r = .0125
    P = curva3([(-.50, .36, 0), (-.30, .40, 0), (-.02, .33, 0), (.24, .38, 0), (.40, .25, 0), (.28, .10, 0), (.02, .10, 0), (-.24, .11, 0), (-.36, -.03, 0), (-.22, -.17, 0), (.04, -.15, 0), (.26, -.19, 0), (.42, -.12, 0)], 500); P[:, 2] = nd.gaussian_filter1d(z_(P[:, 0], P[:, 1]), 14, mode='nearest') + r * 1.25; q = caminho_com_nos(P, np.linspace(.055, .945, nos), r, .0098); q[:, 2] = np.maximum(q[:, 2], z_(q[:, 0], q[:, 1]) + r * .8); corda(q, r, canhamo('corda-de-contar', '#bf9f6c', '#5a4330'), 8)
    fi = []; 
    for e, d in ((q[0], q[0] - q[6]), (q[-1], q[-1] - q[-7])): # pontas desfiadas
        d = norma(d)
        for i in range(26): k = d + g.normal(0, .42, 3) * [1, 1, .4]; t = np.linspace(0, 1, 8)[:, None]; T = e + t * k * g.uniform(.022, .05) + [0, 0, -.012] * t ** 2; fi.append(tubo(T, .0011, 5))
    V, f = junta(fi); malha('fiapos', V, f, bpy.data.materials['corda-de-contar'], 8, {'fio': V[:, 0], 'ang': V[:, 1]})
    pd = pedra('solta', '#6b645f', '#978d80', '#36322f', musgo=0, liquen=.3); lon = q[::6]
    for i in range(90):
        x, y = g.uniform(-1.0, 1.0), g.uniform(-.65, 1.1); t = .005 + .055 * g.random() ** 4
        if np.hypot(lon[:, 0] - x, lon[:, 1] - y).min() < t + .03: continue
        V, f, cu = seixo(t, 800 + i); malha('solta', V + [x, y, float(z_(np.array([x]), np.array([y]))[0]) + t * .25], f, pd, 45 + i % 5, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    fe = No('ferro'); q_ = fe.ruido(14, 5, .7); fe.usa(fe.mist(fe.faixa(q_, .42, .66), cor('#7c7f86'), cor('#5a3d2c')), .42, fe.relevo(q_, .004, .5), Metallic=.8); mm = No('cabo'); q_ = mm.no('TexNoise', {'Vector': mm.no('Mapping', {'Vector': mm.pos(), 'Rotation': (0, 0, .9), 'Scale': (4, 60, 60)}), 'Scale': 1, 'Detail': 5}); mm.usa(mm.mist(q_, cor('#4d3826'), cor('#a4825a')), .7, mm.relevo(q_, .003, .6))
    u = norma(np.array([.72, .69, .05])); v = norma(np.cross([0, 0, 1.0], u)); o = np.array([.50, .60, .055]); a, b = np.meshgrid(np.linspace(0, 1, 40), np.linspace(-1, 1, 30), indexing='ij'); W_ = .135 * (1 - .45 * suave(.72, 0, 1 - a) * 0 - .85 * np.clip(.35 - a, 0, 1) ** 1.2); V = o + (a[..., None] * -.34 + .02) * u + (b * W_)[..., None] * v + (.028 * b ** 2 + .012)[..., None] * np.array([0, 0, 1.0]); malha('pa', V.reshape(-1, 3), grelha(40, 30), fe.m, 60); V, f = tubo(np.linspace(o - u * .05 + [0, 0, .03], o + u * .9 + [0, 0, .06], 20), .021, 14); malha('cabo', V, f, mm.m, 61); fotografa('corda')
def corda_acaba():
    p = passes('corda'); z = np.minimum(p['z'], 100); a = tela(p['cor'], 1.75); l = lum(a)[..., None]; a = a * (1 + np.clip(1 - l, 0, 1) ** 1.6 * .22 * np.array([-.2, -.4, .55], F)) * (1 + suave(.5, .95, l) * np.array([.06, .02, -.05], F)); grava(vinheta(gravura(satura(a, .92), p, suave(3.2, 1.9, z), hachura=.38), .42, .5, .52), 'cena-corda')

# ------------------------------------------------------------------ o caderno de Marco Sorndrake
def penadas(sombra, ang, esp=9, comp=(16, 46), larg=1.3, sem=1, cruza=False):
    """Hachura de pena feita risco por risco: mais riscos onde há mais sombra, cada um seguindo a forma"""
    h, w = sombra.shape; g = sorte(sem); s = 2; t = np.zeros((h * s, w * s), np.uint8); n = int(h * w / (esp * 2.6)); xs, ys = g.uniform(0, w - 1, n), g.uniform(0, h - 1, n); v = sombra[ys.astype(int), xs.astype(int)]; ok = g.random(n) < np.clip(v, 0, 1) ** 1.3; ocup = np.zeros((h // esp + 2, w // esp + 2), np.uint8); ca, sa = np.cos(ang + (1.0 if cruza else 0)), np.sin(ang + (1.0 if cruza else 0))
    for x, y in zip(xs[ok], ys[ok]):
        k = (int(y) // esp, int(x) // esp)
        if ocup[k] >= 1 + int(sombra[int(y), int(x)] > .75): continue
        ocup[k] += 1; L_ = g.uniform(*comp) * (.6 + .6 * sombra[int(y), int(x)]); P = [(x, y)]; px, py = x, y; d0 = None
        for i in range(int(L_ / 3)):
            iy, ix = int(np.clip(py, 0, h - 1)), int(np.clip(px, 0, w - 1)); d = np.array([ca[iy, ix], sa[iy, ix]]); d = d if d0 is None or d @ d0 > 0 else -d; d0 = d; px += d[0] * 3; py += d[1] * 3
            if not (0 <= px < w and 0 <= py < h) or sombra[int(py), int(px)] < .10: break
            P.append((px, py))
        if len(P) < 4: continue
        P = np.array(P); f = g.uniform(.55, 1)
        for i in range(len(P) - 1): u = i / (len(P) - 1); cv2.line(t, tuple(int(q * s * 8) for q in P[i]), tuple(int(q * s * 8) for q in P[i + 1]), int(235 * f * (1 - .5 * u)), max(1, int(round(larg * s * (1.05 - .6 * u)))), cv2.LINE_AA, 3)
    return cv2.resize(t, (w, h), interpolation=cv2.INTER_AREA).astype(F) / 255
def tremido(m, amp, passo, sem): h, w = m.shape; Y, X = np.mgrid[0:h, 0:w].astype(F); P = np.stack([X, Y], -1); return cv2.remap(m, X + (ruido(P, passo, sem, 2) - .5) * 2 * amp, Y + (ruido(P, passo, sem + 1, 2) - .5) * 2 * amp, cv2.INTER_LINEAR, borderValue=0)
def esboco(nome, esp=9, larg=1.3):
    """Estudo a bico de pena a partir do modelo: contorno riscado duas vezes, vincos e hachura"""
    p = passes(nome); a = p['a']; sil, vin = contorno(p, .012, .5, 1); g = np.pad(a > .5, 1); g = (g[1:-1, 1:-1] != g[:-2, 1:-1]) | (g[1:-1, 1:-1] != g[1:-1, :-2]); sil = np.maximum(sil, g.astype(F)); P = np.stack(np.mgrid[0:a.shape[0], 0:a.shape[1]], -1).astype(F); peso = .55 + .8 * ruido(P, 70, 2, 3); l1 = np.clip(borra(sil, 1.1) * 2.0 * peso, 0, 1); l2 = np.clip(borra(vin, .8) * 1.1 * (ruido(P, 40, 5, 3) + .15), 0, 1) * .75; l = lum(tela(p['cor'], 1.0)); so = np.clip((.62 - borra(l, 3)) * 1.7, 0, 1) * (borra(a, 1) > .9); an = angulo(p, -.8)
    t = 1 - (1 - tremido(l1, 1.6, 60, 3)) * (1 - tremido(l1, 3.2, 80, 9) * .45) * (1 - l2) * (1 - penadas(so, an, esp, larg=larg, sem=4) * .85) * (1 - penadas(np.clip(so * 1.5 - .75, 0, 1), an, esp, larg=larg, sem=6, cruza=True) * .7); return np.clip(t, 0, 1), a
def mesa():
    import urllib.request
    o = os.path.join(TRAB, 'core__images__story__drake.webp')
    if not os.path.exists(o): urllib.request.urlretrieve('https://raw.githubusercontent.com/wesnoth/wesnoth/6616e04fc0f25351c44fe3c43ac23dae18d5d753/data/core/images/story/drake.webp', o)
    return o
def estudo_caderno():
    s = palco((4.7, 9.0, 2.3), (4.35, 0, 1.55), 27, (.5, .5, .5, .55), amostras=10); s.render.film_transparent = True; p = pose_voo((4.9, 0, 2.1), (1, .16, -.20), .30); p['olho'] = 0; p['asas'] = []; dragao(p); sol((.5, -.8, -.75), (1, 1, 1), 3.4, 4); fotografa('caderno-cabeca')
    s = palco((-3, 17, -13), (-1.6, 0, 1.9), 56, (.5, .5, .5, .8), amostras=6); s.render.film_transparent = True; p = pose_voo((4.6, 0, 1.3), (1, 0, -.2), .1); p['olho'] = 0; p['passo'] = .05; dragao(p); sol((.3, -.6, .8), (1, 1, 1), 2.0, 4); fotografa('caderno-voo')
def escrita(d, txt, x, y, tam, fnt, sem=0, ang=0.0, larg=1.0):
    """Escreve letra a letra, com a mão tremendo um pouco. d: folha (matriz de tinta 0 a 1). Devolve onde parou"""
    g = sorte(sem + len(txt)); f = ImageFont.truetype(fnt, int(tam * 3)); x0 = x; pts = 0
    for i, c in enumerate(txt):
        av = f.getlength(txt[:i + 1]) / 3 - f.getlength(txt[:i]) / 3
        if c != ' ':
            q = Image.new('L', (int(tam * 9), int(tam * 9))); ImageDraw.Draw(q).text((tam * 3, tam * 3), c, 255, font=f, stroke_width=max(0, int(round(tam * .012 * larg * g.uniform(.6, 1.7))))); q = q.rotate(g.normal(0, 1.1), Image.BICUBIC, center=(tam * 3.5, tam * 5)); e = g.normal(1, .035); m = np.asarray(q.resize((int(tam * 3 * e), int(tam * 3 * e)), Image.LANCZOS), F) / 255; by = y + g.normal(0, tam * .018) + math.sin(x / 90 + sem) * tam * .03 + (x - x0) * math.tan(ang); X0, Y0 = int(x - tam * e), int(by - tam * e); h, w = m.shape; H, W = d.shape; a, b = max(0, -Y0), max(0, -X0); h, w = min(h, H - Y0), min(w, W - X0)
            if h > a and w > b: d[Y0 + a:Y0 + h, X0 + b:X0 + w] = np.maximum(d[Y0 + a:Y0 + h, X0 + b:X0 + w], m[a:h, b:w] * g.uniform(.78, 1.0))
        x += av
    return x
def risco(d, pts, larg=3, f=.9, sem=0, solto=2.0):
    """Um traço de pena por pontos, com peso que varia"""
    g = sorte(sem); P = curva3(np.array(pts, F) + g.normal(0, solto * .35, (len(pts), 2)), 60) if len(pts) > 2 else np.linspace(pts[0], pts[1], 24) + np.cumsum(g.normal(0, solto * .12, (24, 2)), 0); t = np.zeros(d.shape, np.uint8)
    for i in range(len(P) - 1): u = i / len(P); cv2.line(t, tuple(int(q * 8) for q in P[i]), tuple(int(q * 8) for q in P[i + 1]), int(255 * f), max(1, int(round(larg * (.65 + .55 * math.sin(math.pi * min(1, u * 1.2 + .1)) + g.normal(0, .06))))), cv2.LINE_AA, 3)
    np.maximum(d, borra(t.astype(F) / 255, .7), out=d)
def caderno():
    """A mesa, a pena, o tinteiro e o chifre são de mathbrush (Wesnoth, CC BY-SA 4.0); a folha é nova"""
    o = mesa()
    base = np.asarray(Image.open(o).convert('RGB'), F) / 255; e = 1.5; base = cv2.resize(base, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC); h, w = base.shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype(F)
    # recorta o chifre: ele e a sombra dele continuam por cima da folha nova
    b8 = (cv2.resize(base, None, fx=1 / e, fy=1 / e, interpolation=cv2.INTER_AREA) * 255).clip(0, 255).astype(np.uint8); gc = np.full(b8.shape[:2], cv2.GC_BGD, np.uint8); fora = np.array([(900, 105), (985, 108), (1100, 150), (1175, 215), (1205, 300), (1196, 400), (1165, 470), (1110, 545), (1092, 566), (1040, 500), (972, 410), (985, 380), (1015, 372), (1060, 320), (1050, 240), (1000, 175)]); cv2.fillPoly(gc, [fora], cv2.GC_PR_BGD); dentro = np.array([(930, 121), (1010, 128), (1090, 165), (1150, 225), (1180, 300), (1172, 380), (1140, 450), (1095, 500), (1092, 548), (1050, 490), (990, 410), (995, 394), (1030, 392), (1075, 340), (1082, 280), (1070, 220), (1010, 155)]); cv2.fillPoly(gc, [dentro], cv2.GC_PR_FGD); mi = np.array([(1010, 133), (1090, 180), (1140, 240), (1160, 310), (1150, 380), (1110, 450), (1085, 500), (1080, 530), (1050, 470), (1005, 408), (1040, 400), (1090, 340), (1095, 270), (1075, 205)]); cv2.fillPoly(gc, [mi], cv2.GC_FGD)
    cv2.grabCut(b8[..., ::-1].copy(), gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = ((gc == 1) | (gc == 3)).astype(np.uint8); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))), cv2.MORPH_OPEN, np.ones((3, 3))); chif = suave(.35, .75, borra(cv2.resize(m.astype(F), (w, h), interpolation=cv2.INTER_LINEAR), 1.3)); Image.fromarray((chif * 255).astype(np.uint8)).save(os.path.join(TRAB, 'caderno-chifre.png'))
    # a folha, vista de cima, em unidades de 1000 x 800
    k = 2; W_, H_ = 1000 * k, 800 * k; t = np.zeros((H_, W_), F); yy, xx = np.mgrid[0:H_, 0:W_].astype(F) / k; P = np.stack([xx, yy], -1); fnt = mao('la-belle-aurore'); D = lambda *a, **q: escrita(t, a[0], a[1] * k, a[2] * k, a[3] * k, fnt, **q); R = lambda pts, larg=2.0, **q: risco(t, np.array(pts, F) * k, larg * k * .75, **q)
    cab, al = esboco('caderno-cabeca'); x = np.linspace(0, 1, cab.shape[1])[::-1] if CADERNO['cabeca'][3] else np.linspace(0, 1, cab.shape[1]); q = np.stack(np.mgrid[0:cab.shape[0], 0:cab.shape[1]], -1).astype(F); solta = suave(.03, .27, x[None] + (fluxo(np.full(cab.shape, .5, F), 2, 20, 3, 2.5) * .035) + (ruido(q, 90, 3, 3) - .5) * .12); cab = cab * solta; voo, al2 = esboco('caderno-voo', 7, 1.0)
    def poe_(d, a_, x, y, larg, esp_=False):
        q = cv2.resize(d, None, fx=larg * k / d.shape[1], fy=larg * k / d.shape[1], interpolation=cv2.INTER_AREA); q = q[:, ::-1] if esp_ else q; X0, Y0 = int(x * k), int(y * k); a0, b0 = max(0, -Y0), max(0, -X0); hh, ww = min(q.shape[0], H_ - Y0), min(q.shape[1], W_ - X0); t[Y0 + a0:Y0 + hh, X0 + b0:X0 + ww] = np.maximum(t[Y0 + a0:Y0 + hh, X0 + b0:X0 + ww], q[a0:hh, b0:ww])
    poe_(cab, al, *CADERNO['cabeca'])
    poe_(voo, al2, *CADERNO['voo'])
    for a_ in CADERNO['texto']: D(*a_[:4], **a_[4])
    for a_ in CADERNO['riscos']: R(a_[0], **a_[1])
    papel = np.array([.905, .815, .645], F) * (.93 + .12 * ruido(P, 260, 3, 5))[..., None]; fib = fluxo(np.full((H_, W_), -.55, F), 2.2, 22, 5, 1.6); papel = papel * (1 + .012 * fib)[..., None]; faixa_ = suave(.60, .80, ruido(np.stack([(xx + yy * 1.25) / 90, (xx - yy) / 900], -1), 1.0, 7, 2)); papel = papel + faixa_[..., None] * np.array([.045, .045, .04], F); man = suave(.60, .74, ruido(P, 120, 12, 5)); papel = papel * (1 - man[..., None] * np.array([.05, .09, .15], F))
    for x, y, r in ((872, 640, 70), (930, 330, 14)): d = np.hypot(xx - x, (yy - y) * 1.05) + (ruido(P, 30, 4, 4) - .5) * 26; an_ = np.exp(-((d - r) / 5) ** 2) * .75 + suave(r, r - 14, d) * .35; papel = papel * (1 - an_[..., None] * np.array([.13, .20, .30], F)) # mancha de copo
    furos = np.minimum.reduce([np.hypot(xx - 13, yy - q) for q in (70, 86, 250, 266, 430, 446, 610, 626)]); papel = papel * (1 - .72 * suave(3.6, 1.8, furos))[..., None]; borda = np.minimum.reduce([xx, yy, 1000 - xx]) + (ruido(P, 22, 15, 4) - .5) * 9; papel = papel * (1 - .22 * np.exp(-np.maximum(borda, 0) / 16))[..., None]; alfa_ = suave(-.8, 1.2, borda)
    tn = np.array([.13, .10, .24], F) * (1 - .0) + 0; tin = np.clip(t * (.80 + .30 * ruido(P, 34, 8, 4)), 0, 1)[..., None]; vaza = borra(t, 3.2 * k)[..., None] * .10; folha = papel * (1 - vaza * np.array([.5, .55, .35], F)); folha = folha * (1 - tin * .93) + tn * tin * .93
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [W_, 0], [W_, H_], [0, H_]], F), np.array([[616, 417], [1244, 483], [1244, 1010], [384, 1000]], F) * e); f_ = cv2.warpPerspective(folha, M, (w, h), flags=cv2.INTER_AREA); ma = cv2.warpPerspective(alfa_, M, (w, h), flags=cv2.INTER_AREA)
    s_ = X / w * .5 + Y / h * .9; f_ = f_ * (1.03 - .17 * suave(.75, 1.4, s_))[..., None] # luz vinda da esquerda, como na mesa
    somb = np.zeros((h, w), F); cv2.fillPoly(somb, [(np.array([(1130, 180), (1210, 250), (1243, 340), (1236, 430), (1205, 520), (1160, 556), (1112, 552), (1090, 500), (1120, 400)]) * e).astype(int)], 1.0); somb = borra(somb, 2.2 * e) * .56; sf = np.clip(cv2.warpAffine(ma, np.float32([[1, 0, 9 * e], [0, 1, 7 * e]]), (w, h)) - ma, 0, 1); im = base * (1 - .62 * borra(sf, 3 * e) * (1 - ma))[..., None]
    f_ = f_ * (1 - somb)[..., None] + somb[..., None] * f_ * np.array([.28, .20, .22], F) * 1.0; lado = np.exp(-((X - (1244 * e)) / (3 * e)) ** 2) * 0; im = im * (1 - ma[..., None]) + f_ * ma[..., None]; im = im * (1 - chif[..., None]) + base * chif[..., None]
    x0, x1, y0, y1 = CADERNO['corte']; im = im[int(y0 * e):int(y1 * e), int(x0 * e):int(x1 * e)]; im = cv2.resize(im, (1800, 1500), interpolation=cv2.INTER_CUBIC); n = borra(sorte(3).standard_normal(im.shape[:2]).astype(F), .9); return grava(vinheta(np.clip(satura(im, .97) + n[..., None] / n.std() * .008, 0, 1), .30, .52, .5), 'cena-caderno', 90)
def listas():
    """A quem se deve: a mesma mesa, com a lista escrita à mão. Quatro versões do mesmo papel"""
    o = mesa(); a = np.asarray(Image.open(o).convert('RGB'), F) / 255; h, w = a.shape[:2]
    for x0, y0, x1, y1, dx, dy in [(890, 98, 1040, 186, -64, 226), (960, 372, 1040, 470, -118, -40)]: m = np.zeros((h, w), F); m[y0 + 8:y1 - 8, x0 + 8:x1] = 1; m = borra(m, 7)[..., None]; a = a * (1 - m) + np.roll(a, (-dy, -dx), (0, 1)) * m # tira a ponta do chifre
    e = 1.5; base = cv2.resize(a, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC); h, w = base.shape[:2]; k = 2; W_, H_ = 1000 * k, 800 * k; yy, xx = np.mgrid[0:H_, 0:W_].astype(F) / k; P = np.stack([xx, yy], -1); fnt = mao('cedarville-cursive')
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [W_, 0], [W_, H_], [0, H_]], F), np.array([[640, 417], [1300, 487], [1300, 1010], [420, 1000]], F) * e)
    for nome, agua_, raspa, ring in (('linha', '', 0, 0), ('copo', '', 0, 1), ('copo-chuva', 'chuva', 0, 1), ('copo-raspada', 'Debor Misrim', 1, 1)):
        t = np.zeros((H_, W_), F); y = 40
        for i, (q, tam) in enumerate([('A quem se deve', 54), ('Pão: Harun Indesm', 41), ('Machados: R. Warblade', 41), ('Ponte: sargento Garrick', 41), ('Água: ', 41), ('Cobre: Marco Sorndrake', 41), ('Cães: Erina Huntingdown', 41)]):
            if q == 'Água: ':
                x = escrita(t, q, 38 * k, y * k, tam * k, fnt, sem=i, larg=1.2); ag = np.zeros_like(t); escrita(ag, agua_, x + 8 * k, y * k, tam * k, fnt, sem=31, larg=1.2) if agua_ else None; t = np.maximum(t, ag * (.16 + .30 * suave(.55, .75, ruido(P, 11, 3, 3)) if raspa else 1)); ya, xa = y, x / k
            else: escrita(t, q, (44 if i == 0 else 38) * k, y * k, tam * k, fnt, sem=i, larg=1.5 if i == 0 else 1.2)
            y += 98 if i == 0 else 74
        risco(t, np.array([(46, 118), (190, 114), (372, 119)], F) * k, 2.2 * k * .75, sem=1)
        papel = np.array([.905, .815, .645], F) * (.93 + .12 * ruido(P, 260, 13, 5))[..., None]; papel = papel * (1 + .012 * fluxo(np.full((H_, W_), -.55, F), 2.2, 22, 15, 1.6))[..., None]; papel = papel + suave(.60, .80, ruido(np.stack([(xx + yy * 1.25) / 90, (xx - yy) / 900], -1), 1.0, 17, 2))[..., None] * np.array([.045, .045, .04], F); papel = papel * (1 - suave(.62, .76, ruido(P, 120, 18, 5))[..., None] * np.array([.05, .09, .15], F))
        if raspa: r = suave(1, .55, np.hypot((xx - xa - 138) / 160, (yy - ya - 36) / 28) + (ruido(P, 14, 5, 4) - .5) * .9); fib = suave(.2, 1.6, fluxo(np.full((H_, W_), .12, F), 2, 14, 9, 1.4)); papel = papel * (1 - r[..., None] * .10) + (r * (.05 + .16 * fib))[..., None] * np.array([1, .97, .9], F) # a Rainha raspou com a faca
        if ring: d = np.hypot(xx - 370, (yy - ya - 46) * 1.05) + (ruido(P, 30, 4, 4) - .5) * 9; an = np.exp(-((d - 68) / 4.5) ** 2) * (.45 + .6 * ruido(P, 60, 6, 2)) + suave(68, 56, d) * .16; papel = papel * (1 - an[..., None] * np.array([.17, .27, .40], F)) # a marca do copo
        borda = np.minimum(xx, yy) + (ruido(P, 22, 25, 4) - .5) * 7; papel = papel * (1 - .22 * np.exp(-np.maximum(borda, 0) / 16))[..., None]; tin = np.clip(t * (.82 + .28 * ruido(P, 34, 8, 4)), 0, 1)[..., None]; f = papel * (1 - borra(t, 3.2 * k)[..., None] * .10 * np.array([.5, .55, .35], F)); f = f * (1 - tin * .93) + np.array([.13, .10, .24], F) * tin * .93
        f = cv2.warpPerspective(f, M, (w, h), flags=cv2.INTER_AREA); ma = cv2.warpPerspective(suave(-.8, 1.2, borda), M, (w, h), flags=cv2.INTER_AREA); sf = np.clip(cv2.warpAffine(ma, np.float32([[1, 0, -5 * e], [0, 1, 7 * e]]), (w, h)) - ma, 0, 1); im = base * (1 - .5 * borra(sf, 3 * e) * (1 - ma))[..., None]; Y, X = np.mgrid[0:h, 0:w].astype(F); f = f * (1.03 - .17 * suave(.75, 1.4, X / w * .5 + Y / h * .9))[..., None]; im = im * (1 - ma[..., None]) + f * ma[..., None]
        im = im[:, :int(1010 * e)]; im = cv2.resize(im, (1800, 1710), interpolation=cv2.INTER_CUBIC); n = borra(sorte(3).standard_normal(im.shape[:2]).astype(F), .9); grava(vinheta(np.clip(satura(im, .97) + n[..., None] / n.std() * .008, 0, 1), .30, .5, .55), 'cena-' + nome, 88, (1200, 1140))
CADERNO = dict(corte=(164, 1280, 30, 960), cabeca=(322, 118, 735, False), voo=(420, 492, 350), texto=[
    ('Ghondalaath.', 62, 50, 66, dict(sem=1, larg=1.7)), ('Azul, ancião.', 66, 142, 43, dict(sem=2, larg=1.2)),
    ('Vem com a nuvem.', 36, 214, 37, dict(sem=3, larg=1.35)), ('Pega sempre a', 36, 262, 37, dict(sem=4, larg=1.35)), ('primeira carroça.', 36, 296, 37, dict(sem=5, larg=1.35)), ('O raio procura o', 36, 346, 37, dict(sem=6, larg=1.35)), ('ponto mais alto.', 36, 380, 37, dict(sem=7, larg=1.35)), ('Cobre?', 40, 424, 56, dict(sem=8, larg=1.9)),
    ('Trinta anos,', 36, 566, 37, dict(sem=9, larg=1.35)), ('onze avistamentos.', 36, 602, 37, dict(sem=10, larg=1.35)), ('Um chifre só.', 440, 132, 36, dict(sem=12, larg=1.3))],
    riscos=[([(42, 500), (110, 497), (184, 501)], dict(larg=2.8, sem=1)), ([(58, 510), (120, 507), (172, 511)], dict(larg=1.8, sem=2))]
    + [([(x + 24, y + 16) for x, y in p], q) for p, q in [([(268, 560), (269, 500), (268, 432), (270, 398)], dict(larg=2.6, sem=3)), ([(275, 560), (276, 500), (275, 432), (271, 396)], dict(larg=1.6, sem=4)), ([(236, 566), (256, 520), (270, 478)], dict(larg=1.8, sem=5)), ([(308, 566), (290, 522), (274, 478)], dict(larg=1.8, sem=6)), ([(224, 569), (262, 563), (290, 570), (322, 565)], dict(larg=1.6, sem=7))]
        + [([(258, 412 + i * 7), (262, 417 + i * 7), (272, 418 + i * 7), (283, 414 + i * 7), (284, 410 + i * 7)], dict(larg=1.8, sem=10 + i, solto=.8)) for i in range(6)]
        + [(p, dict(larg=2.0, sem=20 + i, solto=.6)) for i, p in enumerate([[(300, 338), (284, 362)], [(284, 362), (297, 361)], [(297, 361), (274, 393)]])]]
    + [([(44 + i * 11 + (i // 5) * 9, 652 + (i % 3)), (42 + i * 11 + (i // 5) * 9, 682 - (i % 2) * 3)], dict(larg=2.2, sem=40 + i)) for i in range(11) if i % 5 != 4] + [([(38 + k * 64, 676), (88 + k * 64, 655)], dict(larg=2.2, sem=60 + k)) for k in range(2)])

def estudo(nome='estudo', cam=(9, -9, 2), alvo=(0, 0, 1), ang=40, pose=None):
    s = palco(cam, alvo, ang, (.25, .3, .45, .6), amostras=AMO); boca = dragao(pose or pose_voo()); print('boca', boca); sol((-.5, .7, -.6), (1, .95, .9), 3.5, 3); sol((.3, -1, .4), (.5, .6, 1.0), 1.0, 10); fotografa(nome)
def estudo2(): estudo('estudo2', (5.5, -2.4, .9), (3.6, 0, 1.0), 26)
def estudo3(): estudo('estudo3', (15, 0, -4.5), (0, 0, 1.2), 42)
def _est(n): p = passes(n); b = gravura(tela(p['cor'], 1.0), p); grava(b, n)
def estudo_acaba(): _est('estudo')
def estudo2_acaba(): _est('estudo2')
def estudo3_acaba(): _est('estudo3')

# ------------------------------------------------------------------ os que saíram do túnel
@guarda
def goblin(sem, passo=.013):
    """Goblin magro e curvado, de orelhas largas, andando. Uns protegem os olhos do sol, outros levam trouxa"""
    g = sorte(sem); c = Campo((-.75, -.72, -.06), (.72, .72, 1.42), passo); f = g.uniform(-1, 1); cv = g.uniform(.05, .16); alt = g.uniform(.94, 1.06); gesto = sem % 4
    c.cone((0, 0, .44), (cv * .5, 0, .60), .105, .115, .06); c.cone((cv * .5, 0, .60), (cv, 0, .77), .115, .135, .06); c.cone((cv, 0, .80), (cv + .07, 0, .91), .06, .055, .05)
    hx = cv + .10; hz = .985; c.elip((hx, 0, hz), (.135, .118, .118), .04); c.elip((hx + .055, 0, hz - .055), (.10, .088, .07), .04); c.cone((hx + .11, 0, hz - .005), (hx + .225, 0, hz - .05), .030, .014, .02); c.cone((hx + .02, 0, hz + .10), (hx - .12, 0, hz + .12), .03, .012, .03)
    for y in (-1, 1): c.cone((hx - .02, y * .10, hz + .01), (hx - .10, y * .25, hz + .055), .042, .034, .02, (2.0, 1, 1)); c.cone((hx - .10, y * .25, hz + .055), (hx - .17, y * .39, hz + .09 + .03 * g.random()), .034, .006, .02, (2.0, 1, 1))
    for y in (-1, 1): # pernas em passada
        d = f * y * .5; k = (.09 + d * .12, y * .095, .245); t = (d * .26 - .02, y * .10, .055); c.cone((0, y * .075, .43), k, .072, .050, .04); c.cone(k, t, .050, .034, .03); c.cone(t, (t[0] + .13, y * .115, .025), .036, .026, .02); [c.cone((t[0] + .12, y * .115 + q, .026), (t[0] + .185, y * .115 + q * 1.8, .016), .018, .008, .01) for q in (-.022, .0, .022)]
    for y in (-1, 1):
        o = (cv, y * .145, .775); alto = gesto == 0 and y > 0
        e, m = ((cv + .10, y * .27, .86), (hx + .11, y * .085, hz + .085)) if alto else (((cv + .02, y * .22, .57), (cv + .20, y * .13, .60)) if gesto == 1 else ((cv - .02 - .05 * f * y, y * .215, .56), (cv + .07 - .16 * f * y, y * .20, .36)))
        c.cone(o, e, .048, .036, .04); c.cone(e, m, .036, .026, .03); c.elip(m, (.045, .032, .032), .02)
    v, q, cur = c.malha(); return (v * alt).astype(F), q, cur, np.array([f, cv, hx, hz, gesto, alt], F)
def tunel():
    s = palco((-.50, -8.6, 2.0), (.10, 0, 1.22), 35, (.02, .02, .035, .6)); g = sorte(17)
    w = bpy.context.scene.world.node_tree; ceu_tarde(quente='#f4e6c8', meio='#d9d6cf', alto='#9fb4cc', forca=1.5, az=0, esc=.7); sol((-.26, -.90, -.36), (1.0, .80, .54), 7.0, 1.0); painel((.1, 3.6, 1.9), (0, -4, .5), (1.0, .90, .72), 420, 2.6)
    a, y = np.meshgrid(np.linspace(0, 2 * math.pi, 620), np.linspace(-9.6, 3.4, 640), indexing='ij'); D = np.stack([np.cos(a), y * .42, np.sin(a)], -1); r = 2.35 * (1 + .34 * (ruido(D, .8, 3, 4) - .5) + .30 * (ruido(D, .26, 5, 4) - .5)) - .16 * np.abs(ruido(D * [1, .5, 1], .10, 6, 3) - .5) * 2 - .55 * suave(1.6, 3.4, y) * ruido(D, .5, 9, 3); x = np.cos(a) * r * 1.06; z = np.sin(a) * r * .98 + 1.15; piso = (ruido(np.stack([x, y], -1), .9, 7, 4) - .5) * .22 + (ruido(np.stack([x, y], -1), .13, 8, 3) - .5) * .05 + .10 * (np.abs(x) / 1.7) ** 3; z = np.maximum(z, piso); xz = np.stack([x, y, z], -1).reshape(-1, 3)
    ro = No('rocha'); q = ro.ruido(1.6, 6, .65); b = ro.ruido(18, 5, .7); nz = ro.no('SeparateXYZ', {0: ro.no('NewGeometry', saida='Normal')}, saida=2); k = ro.mist(ro.faixa(q, .35, .68), cor('#463d3a'), cor('#8d7e6d')); k = ro.mist(ro.faixa(b, .5, .72, 0, .5), k, cor('#2a2526')); ro.usa(k, .92, ro.relevo(b, .04, .7)); malha('tunel', xz, grelha(620, 640), ro.m, 40)
    chao_ = lambda u, v: float((ruido(np.array([[u, v]]), .9, 7, 4)[0] - .5) * .22 + (ruido(np.array([[u, v]]), .13, 8, 3)[0] - .5) * .05 + .10 * (abs(u) / 1.7) ** 3)
    md = No('madeira'); f = md.no('TexNoise', {'Vector': md.no('Mapping', {'Vector': md.pos(), 'Scale': (9, 9, 1.6)}), 'Scale': 1.6, 'Detail': 6, 'Roughness': .65}); md.usa(md.mist(md.faixa(f, .32, .7), cor('#2e231c'), cor('#7a5f45')), .9, md.relevo(f, .015, .8)) # escoras
    for ye, inc in ((-4.6, .06), (-1.2, -.05), (2.0, .03)):
        for x0 in (-1.72, 1.74): t = np.linspace(0, 1, 40); V, Q = tubo(np.stack([x0 - inc * t * np.sign(x0), ye + .02 * np.sin(t * 5), -.2 + 2.95 * t], -1), .105 * (1 + .06 * np.sin(t * 15 + ye)), 12); V = V + (ruido(V * [1, 1, .25], .09, 4, 3)[:, None] - .5) * .04; malha('escora', V, Q, md.m, 60)
        t = np.linspace(-1, 1, 40); V, Q = tubo(np.stack([t * 2.05, ye + 0 * t - .02, 2.72 + inc * t + .03 * np.sin(t * 4)], -1), .12, 12); V = V + (ruido(V * [.25, 1, 1], .09, 5, 3)[:, None] - .5) * .04; malha('travessa', V, Q, md.m, 61)
    # lá fora: praia, lago e a outra margem
    x, y = np.meshgrid(np.linspace(-1, 1, 260), np.linspace(0, 1, 200), indexing='ij'); y = 3.1 + 9 * y; x = x * (3 + y * .9); z = (ruido(np.stack([x, y], -1), 1.2, 12, 4) - .5) * .25 - .55 * suave(6.5, 10.5, y) - .02; ar = No('areia'); q = ar.ruido(3, 6); ar.usa(ar.mist(q, cor('#8c7a5e'), cor('#cdb98f')), .9); malha('praia', np.stack([x, y, z], -1).reshape(-1, 3), grelha(260, 200), ar.m, 41)
    ag = No('lago'); q = ag.no('TexNoise', {'Vector': ag.no('Mapping', {'Vector': ag.pos(), 'Scale': (.8, 3.5, 1)}), 'Scale': 1.2, 'Detail': 4}); ag.usa(cor('#3c5a6c'), .10, ag.relevo(q, .05, .5), **{'Specular IOR Level': .9}); malha('lago', [[-300, 8.4, -.26], [300, 8.4, -.26], [300, 420, -.26], [-300, 420, -.26]], [[0, 1, 2, 3]], ag.m, 42); x = np.linspace(-160, 160, 300); y = np.linspace(230, 300, 20); X, Y = np.meshgrid(x, y, indexing='ij'); mo = No('margem'); mo.usa(cor('#8d93a0'), 1); malha('margem', np.stack([X, Y, suave(230, 262, Y) * (1.5 + 15 * np.clip(ruido(np.stack([X, Y * .3], -1), 26, 13, 5) - .28, 0, 1)) - .5], -1).reshape(-1, 3), grelha(300, 20), mo.m, 43)
    # a fila
    pl = [No('pele' + str(i)) for i in range(3)]; [n.usa(n.mist(n.ruido(9, 4), cor(c0), cor(c1)), .65) for n, (c0, c1) in zip(pl, (('#4b5236', '#7b8454'), ('#55503a', '#8a8059'), ('#46503f', '#6f7d5c')))]; tr = [No('trapo' + str(i)) for i in range(3)]; [n.usa(cor(c), .95) for n, c in zip(tr, ('#5b4632', '#6d5a48', '#4a3a4c'))]; fe = No('ferro'); fe.usa(cor('#6a5e58'), .5, None, Metallic=.8)
    lug = [(-.74, -3.75, 1.45), (.62, -3.3, 1.75), (-.22, -2.4, 1.5), (1.05, -1.7, 1.7), (-1.05, -1.4, 1.4), (.22, -.8, 1.6), (-.45, -.1, 1.5), (.95, .3, 1.75), (.15, 1.2, 1.5), (-.85, 1.5, 1.4), (.70, 2.3, 1.6), (-.25, 2.9, 1.55), (.35, 3.8, 1.6), (-1.0, 4.2, 1.3), (1.15, 4.6, 1.9), (-.15, 5.2, 1.6), (.75, 5.9, 1.4), (-1.5, 5.8, 1.7), (1.9, 6.4, 2.1), (-.6, 6.6, 1.5)]
    for i, (x, y, d) in enumerate(lug):
        V, Q, cur, info = goblin(i); ph, cv, hx, hz, gesto, alt = [float(u) for u in info]; e = .92; ca, sa = math.cos(d), math.sin(d); R = np.array([[ca, sa, 0], [-sa, ca, 0], [0, 0, 1]]) * e; z0 = chao_(x, y) if y < 3.1 else -.02 - .55 * float(suave(6.5, 10.5, y)); poe_ = lambda W_: np.asarray(W_, F) @ R + [x, y, z0 + .02]; malha('goblin', poe_(V), Q, pl[i % 3].m, 10 + i, {'cur': cur})
        P, Qp = torno([(.50, .125), (.44, .15), (.34, .165), (.27 + .04 * (i % 2), .17), (.27, .15)], 18, .9); P = P + [cv * .3, 0, 0]; P[:, 2] += .02 * np.sin(P[:, 1] * 60 + i); malha('trapo', poe_(P * alt), Qp, tr[i % 3].m, 34)
        if i % 3 != 1: P, Qp = torno([(.86, .07), (.80, .165), (.66, .16), (.60, .15)], 18, .85); P = P + [cv * .85, 0, 0]; malha('colete', poe_(P * alt), Qp, tr[(i + 1) % 3].m, 35)
        for l in (-1, 1): # argola no tornozelo, corrente partida
            t = np.array([ph * l * .5 * .26 - .02, l * .10, .085]) * alt; b = np.linspace(0, 2 * math.pi, 26); W_, Qa = tubo(t + np.stack([np.cos(b) * .052, np.sin(b) * .052, 0 * b], -1), .011, 7); malha('argola', poe_(W_), Qa, fe.m, 36)
            if (i + l) % 2:
                for j in range(5): o = t + np.array([-.06 - j * .034, l * .012 * j, -.035 - .012 * min(j, 3)]); b = np.linspace(0, 2 * math.pi, 14); W_ = o + (np.stack([np.cos(b) * .024, np.sin(b) * .013, 0 * b], -1) if j % 2 else np.stack([np.cos(b) * .024, 0 * b, np.sin(b) * .013], -1)); W_, Qa = tubo(W_, .0055, 6); malha('elo', poe_(W_), Qa, fe.m, 36)
        if gesto == 1: V, Q, cu = seixo(.15, 60 + i, ach=(1, .9, .8)); malha('trouxa', poe_(V + np.array([cv + .22, 0, .66])), Q, tr[(i + 2) % 3].m, 37)
    ps = pedra('solta', '#5f5650', '#8f8474', '#322d2c', musgo=0, liquen=0)
    for i in range(70):
        x = g.uniform(-1.9, 1.9); y = g.uniform(-7.2, 3.0); r = .02 + .16 * g.random() ** 4
        if min(math.hypot(x - u, y - v) for u, v, _ in lug) < r + .28 or (abs(x) < .7 and r > .08): continue
        V, Q, cu = seixo(r, 900 + i); malha('solta', V + [x, y, chao_(x, y) + r * .3], Q, ps, 45 + i % 5, {'cur': cu, 'fino': cu, 'mus': 0 * cu, 'tom': np.full(len(V), g.random())})
    painel((-1.0, -8.9, 2.8), (.2, -2, .8), (.58, .52, .9), 90, 2.0); np.save(os.path.join(TRAB, 'tunel-luz.npy'), projeta('', [(.25, 4, 1.9)])); fotografa('tunel')
def tunel_acaba():
    p = passes('tunel'); z = np.minimum(p['z'], 400); h, w = z.shape; Y, X = np.mgrid[0:h, 0:w].astype(F) / h; lx, ly = np.load(os.path.join(TRAB, 'tunel-luz.npy'))[0, :2] / h; a = p['cor'] * 1.0; fora = suave(3.5, 9, z)[..., None]; claro = np.minimum(borra(np.where(z[..., None] > 11, np.minimum(a, 2.5), 0), 5), 2.5); som = 0; n = 26 # fachos: a luz da boca do túnel puxada para dentro
    for i in range(n): f = 1 - .72 * i / n; som = som + cv2.remap(claro, ((X - lx) * f + lx) * h, ((Y - ly) * f + ly) * h, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * (1 - i / n) ** 1.2
    som = som / n; a = a + som * np.array([1, .90, .72], F) * .60 * (1 - .8 * fora); a = tela(a, 1.3); l = lum(a)[..., None]; a = a * (1 + np.clip(1 - l, 0, 1) ** 1.6 * .22 * np.array([-.15, -.38, .5], F)) * (1 + suave(.5, .95, l) * np.array([.05, .01, -.06], F)); foco = 1 - .72 * suave(12.5, 40, z); grava(vinheta(gravura(satura(a, .9), p, foco, zf=.03, hachura=.36), .42, .5, .5), 'cena-tunel')

# ------------------------------------------------------------------ retratos do Wesnoth e o cenário deles, refeitos como um quadro só
def wes(cam):
    import urllib.request
    o = os.path.join(TRAB, cam.replace('/', '__'))
    if not os.path.exists(o): urllib.request.urlretrieve('https://raw.githubusercontent.com/wesnoth/wesnoth/6616e04fc0f25351c44fe3c43ac23dae18d5d753/data/' + cam, o)
    return Image.open(o)
QUADROS = { # fundo, recorte do fundo, figura, centro, pé, largura, cor do ar, força do ar, luz (x, y, raio, cor, força), altura
    'grifo': ('core/images/story/landscape-mountains-04.webp', (.1, 0, 1, .9), 'core/images/portraits/monsters/gryphon.webp', .385, 1.03, .77, '#a9bcc9', .20, (.95, .05, .8, '#ffe2b0', .22), 1000),
    'rei': ('core/images/story/landscape-mountains-05.webp', (.08, 0, .92, .98), 'local:assets/portraits/vilao-senhor-orc.webp', .5, 1.06, .84, '#8c5a5e', .30, (.95, .25, .6, '#ff9a55', .42), 1049),
    'cobrador': ('core/images/story/landscape-plain.webp', (.08, .04, .9, .94), 'core/images/portraits/goblins/rouser.webp', .40, 1.03, .80, '#c9ab86', .22, (.9, .1, .8, '#ffdfae', .25), 983),
    'piada': ('core/images/story/landscape-plain.webp', (.08, .04, .9, .94), 'core/images/portraits/goblins/rouser-2.webp', .5, 1.03, .78, '#5a3f56', .55, (.10, .92, .65, '#ff8a3a', .75), 983)}
def quadros():
    for nome, (fu, rc, fi, x, y, larg, ar, far, (lx, ly, lr, lc, lf), alt) in QUADROS.items():
        w, h = 1800, int(alt * 1.5); im = wes(fu).convert('RGB'); W_, H_ = im.size; im = im.crop((int(W_ * rc[0]), int(H_ * rc[1]), int(W_ * rc[2]), int(H_ * rc[3]))); e = max(w / im.size[0], h / im.size[1]); im = im.resize((round(im.size[0] * e), round(im.size[1] * e)), Image.LANCZOS); o = (im.size[0] - w) // 2; bg = np.asarray(im.crop((o, 0, o + w, h)), F) / 255
        Y, X = np.mgrid[0:h, 0:w].astype(F); X /= w; Y /= h; ac = np.array([int(ar[i:i + 2], 16) / 255 for i in (1, 3, 5)], F); lcor = np.array([int(lc[i:i + 2], 16) / 255 for i in (1, 3, 5)], F); g = np.exp(-(((X - lx) / lr) ** 2 + ((Y - ly) / lr) ** 2) * 1.6)[..., None]; bg = pincel(borra(bg, 2.2), 6); l = lum(bg)[..., None]; bg = satura(bg, .62) * (1 - far) + ac * (.35 + .9 * l) * far; bg = 1 - (1 - np.clip(bg, 0, 1)) * (1 - g * lcor * lf)
        p = (Image.open(os.path.join(RAIZ, fi[6:])) if fi.startswith('local:') else wes(fi)).convert('RGBA'); L_ = int(w * larg); p = p.resize((L_, round(p.size[1] * L_ / p.size[0])), Image.LANCZOS); t = Image.new('RGBA', (w, h)); t.paste(p, (int(x * w - L_ / 2), int(y * h - p.size[1]))); q = np.asarray(t, F) / 255; al = q[..., 3]; al = suave(.25, .85, borra(al, 1.0)); c = q[..., :3]; c = satura(c, .86); meio = borra(bg, 60); lf_ = lum(c)[..., None]
        c = c * (1 - .20) + (lf_ * meio / np.maximum(lum(meio)[..., None], .1)) * .20; c = c * (1 - .30 * far * suave(.55, 1.05, Y))[..., None]; gy, gx = np.gradient(borra(al, 9)); vx, vy = (lx - X) * w, (ly - Y) * h; vv = np.hypot(vx, vy) + 1; beira = np.clip(-(gx * vx + gy * vy) / vv * 42, 0, 1)[..., None] * al[..., None]; volta = (borra(1 - al, 12) * al)[..., None]; c = 1 - (1 - np.clip(c, 0, 1)) * (1 - np.clip(volta * meio * .55 + beira * lcor * (.30 + .5 * lf) + g * lcor * lf * .22, 0, 1)) # a luz do fundo dobra na beira da figura
        a = bg * (1 - al[..., None]) + c * al[..., None]; ps = dict(z=np.ones((h, w), F), id=(al > .5).astype(F), nor=np.zeros((h, w, 3), F) + [0, 0, 1]); ang = fluxo_de(lum(a), 7); foco = .55 + .45 * al
        b = gravura(a, ps, foco, ang, r=2.4, detalhe=.45, traco=.45, risco=.35, hachura=.34, luz_=.08, sem=5); grava(vinheta(b, .38, .5, .5), 'cena-' + nome, 86, (1200, alt))
# ------------------------------------------------------------------ retoque: as manchas no pescoço do hipogrifo pareciam letras
def penas_do_hipogrifo():
    f = os.path.join(RAIZ, 'assets', 'art', 'decreto-mensageiros.webp'); im = Image.open(f).convert('RGB'); e = 4; a = np.asarray(im.resize((im.size[0] * e, im.size[1] * e), Image.LANCZOS), F) / 255; o = np.array([310, 150]); P = (o + np.array([(196, 640), (300, 500), (470, 330), (585, 300), (612, 335), (586, 440), (478, 672), (372, 812), (250, 838), (208, 760)]) / 6) * e; m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [P.astype(int)], 255); m = cv2.erode(m, np.ones((5, 5), np.uint8)); esc = ((lum(a) < .74) & (m > 0)).astype(np.uint8); esc = cv2.dilate(esc, np.ones((9, 9), np.uint8)) & (m > 0)
    b = cv2.inpaint((a * 255).astype(np.uint8), esc.astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(F) / 255; g = sorte(2); t = np.zeros(m.shape, F); m2 = cv2.erode(m, np.ones((21, 21), np.uint8)); d = np.array([-.60, .80]); n = np.array([.80, .60]) # do bico para o peito
    for i in range(13):
        for j in range(-4, 5):
            c = (o + np.array([560, 350]) / 6) * e + d * i * 24 + n * (j * 26 + (i % 2) * 13) + g.normal(0, 2.2, 2); x, y = c.astype(int)
            if not (0 <= y < m.shape[0] and 0 <= x < m.shape[1]) or not m2[y, x] or g.random() < .22: continue
            l = g.uniform(6, 9); risco(t, [c - n * l, c + d * l * .95, c + n * l], 3.0, .85, sem=i * 20 + j, solto=.6) # uma pena: um arco curto, deitado para o peito
    b = b * (1 - t[..., None] * .85) + np.array([44, 28, 34], F) / 255 * t[..., None] * .85; Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype(np.uint8)).resize(im.size, Image.LANCZOS).save(os.path.join(SAIDA, 'decreto-mensageiros.webp'), quality=88, method=6)
for _n in POSES: globals()[_n + '_acaba'] = lambda n=_n: acaba_dragao(n, 'cena-' + n)
OBRAS = {'penas': penas_do_hipogrifo, 'tunel': tunel, 'quadros': quadros, 'listas': listas, 'poco': poco, 'ovos': ovos, 'corda': corda_nos, 'caderno': caderno, 'estudo_caderno': estudo_caderno, **{n: (lambda n=n: cena_dragao(n)) for n in POSES}, 'estudo': estudo, 'estudo2': estudo2, 'estudo3': estudo3, 'holt': holt}
if __name__ == '__main__':
    n = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else ''
    if q != 'acaba': OBRAS[n]()
    if q != 'render' and n + '_acaba' in globals(): globals()[n + '_acaba']()
