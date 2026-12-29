import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from marcos import *; from sombra import salva
def recorta(p,pad=4):
    ys,xs=np.where(p[...,3]>6); return p[max(0,ys.min()-pad):ys.max()+pad+1,max(0,xs.min()-pad):xs.max()+pad+1]
def rgba(p): return cv2.cvtColor(p,cv2.COLOR_BGRA2RGBA)
for q in ALL:
    p=recorta(cv2.imread(W+f'work/m-{q}.png',-1)); s=300/max(p.shape[:2]); pr=p.astype(np.float32); al=pr[...,3:]/255; t=np.dstack([pr[...,:3]*al,al]); t=cv2.resize(t,(round(p.shape[1]*s),round(p.shape[0]*s)),interpolation=cv2.INTER_AREA); a=t[...,3:]; p=np.dstack([(t[...,:3]/np.maximum(a,1e-3)).clip(0,255),a*255]).round().astype(np.uint8); salva(rgba(p),f'marco-{q}.webp',86,92)
# ocupado: fumaca, nevoa escura, brasas
def ocupado():
    C=Cam(420,420); yy,xx=np.mgrid[0:420,0:420].astype(np.float32); r=np.random.default_rng(9); n=noise(420,420,80,71,6); n2=noise(420,420,36,72,5)
    g=np.exp(-(((xx-210)/130)**2+((yy-318)/46)**2)); C.fill((24,16,26),(g*(.45+.6*n2)).clip(0,.80)); C.fill((14,48,190),(np.exp(-(((xx-210)/104)**2+((yy-330)/24)**2))*(.15+.75*n2**2)).clip(0,.55))
    for cx,w0,top,seed in((118,22,40,1),(214,30,4,2),(308,21,56,3)):
        base=330.; t=((base-yy)/(base-top)).clip(0,1); m=noise(420,420,54,80+seed,6); m2=noise(420,420,24,90+seed,5); c=cx+38*t**1.3+20*np.sin(t*5+seed)*t; wd=w0*(1.15+2.6*t); d=(xx-c)/wd+(m2-.5)*.9; al=np.exp(-d**2)*np.clip((m*.6+m2*.4-.18)*2.6,0,1)*np.clip((1-t)*1.9,0,1)**1.2*(yy<base+8)*np.clip((base+8-yy)/22,0,1)*np.clip(t*14,0,1)
        l=np.clip(.5+(np.roll(np.roll(m2,7,0),7,1)-m2)*2.6,0,1)[...,None]; col=np.array([44,32,40],np.float32)*(1-l)+np.array([120,104,116],np.float32)*l; hot=np.exp(-t*7)[...,None]; col=col*(1-hot*.75)+np.array([30,86,220],np.float32)*hot*.75; C.over(col,(al*.92).clip(0,.9))
    for i in range(80):
        x=r.normal(212,74); y=336-r.gamma(2.,54)
        if 8<x<412 and 8<y<412: z=np.zeros((420,420),np.float32); cv2.circle(z,(int(x*8),int(y*8)),int(r.uniform(6,16)),1.,-1,cv2.LINE_AA,3); C.over(np.broadcast_to(np.array([66,176,255],np.float32),C.c.shape),(z+blur(z,3)*1.6).clip(0,1)*r.uniform(.5,1))
    e=np.clip(np.minimum(np.minimum(xx,419-xx),np.minimum(yy,419-yy))/36,0,1); C.a*=e; return C
salva(rgba(ocupado().png()),'ocupado.webp',80,88)
# estandartes
def pano(C,pts,cor,esc,seed,dobra=9.):
    m=shp(C,pts); yy,xx=np.mgrid[0:C.h,0:C.w].astype(np.float32); n=noise(C.h,C.w,40,seed); f=.5+.5*np.sin((xx+10*np.sin(yy/34.))/dobra+n*2); t=noise(C.h,C.w,6,seed+1,3); c=np.array(esc,np.float32)*(1-f[...,None])+np.array(cor,np.float32)*f[...,None]; c=c*(.9+.2*t[...,None]); C.over(c,m); return m
def mastro(C,x,y0,y1,cor=((40,66,104),(70,112,168))):
    C.fill((14,18,34),lines((C.h,C.w),[[(x,y0),(x,y1)]],11)); C.fill(cor[0],lines((C.h,C.w),[[(x,y0),(x,y1)]],7.4)); C.fill(cor[1],lines((C.h,C.w),[[(x-1.6,y0),(x-1.6,y1)]],2.4))
def cormyr():
    C=Cam(240,320); mastro(C,34,22,312); C.fill((14,18,34),shp(C,[(34,2),(44,18),(34,32),(24,18)])); C.fill((70,190,240),shp(C,[(34,6),(41,18),(34,28),(27,18)]))
    P=spline([(38,40),(80,34),(130,44),(180,36),(226,42)],10); Q=spline([(226,42),(222,110),(228,180),(222,232)],8); R_=np.array([(222,232),(182,214),(132,246),(88,216),(40,236)],float); pts=np.vstack([P,Q,R_]); C.fill((26,10,24),shp(C,(pts-[130,130])*1.035+[130,130])); m=pano(C,pts,(150,44,104),(78,14,46),5)
    bd=np.clip(m-cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))),0,1)*cv2.erode(m,np.ones((7,7))); C.over(np.array([60,176,232],np.float32)*(.72+.5*noise(C.h,C.w,12,6)[...,None]),blur(bd,.6))
    A=cv2.imread(W+'work/full_anime.png')[0:940,0:720]; c,a=dragao(150); g=c.max(2)/255; ramp=np.array([[10,22,48],[26,74,128],[40,136,206],[80,200,246],[190,244,255]],np.float32); q=(g**.72)*4; i=np.clip(q.astype(int),0,3); f=(q-i)[...,None]; C.spr(((ramp[i]*(1-f)+ramp[i+1]*f),a),134,212); return sombra(C,.35,6,5,5)
def horda():
    C=Cam(240,320); mastro(C,38,16,314,((34,46,66),(58,78,104))); mastro_=lines((C.h,C.w),[[(20,40),(222,30)]],9); C.fill((14,18,30),blur(mastro_,.5)); C.fill((44,60,84),lines((C.h,C.w),[[(20,40),(222,30)]],5.4))
    pts=np.array([(46,40),(130,38),(214,33),(218,90),(210,130),(220,176),(206,196),(212,240),(194,214),(184,262),(166,222),(150,280),(136,226),(116,252),(104,214),(84,270),(72,218),(54,238),(56,170),(46,120)],float); C.fill((10,10,24),shp(C,(pts-[130,140])*1.035+[130,140])); m=pano(C,pts,(38,54,168),(18,20,84),15,12.); n=noise(C.h,C.w,26,16); C.fill((22,40,92),m*np.clip((n-.58)*4,0,1)*.7); C.fill((8,8,20),m*np.clip((noise(C.h,C.w,16,18)-.78)*9,0,1)*.9)
    ink=(16,14,20); f1=lambda q:C.fill(ink,shp(C,q)); 
    # presas e olho: cranio goblinoide simples
    osso=(150,190,214); E=lambda cx,cy,rx,ry,col:C.fill(col,shp(C,[(cx+rx*np.cos(t),cy+ry*np.sin(t)) for t in np.linspace(0,2*np.pi,40)])); E(132,118,46,40,ink); E(132,118,42,36,osso); C.fill(osso,shp(C,[(108,140),(156,140),(150,172),(114,172)])); [f1([(x,150),(x+3,150),(x+3,174),(x,174)]) for x in(120,130,140)]
    f1([(102,108),(126,118),(122,132),(106,128)]); f1([(162,108),(138,118),(142,132),(158,128)]); f1([(132,132),(126,144),(138,144)]); C.fill((40,90,250),blur(shp(C,[(112,116),(121,120),(118,127),(110,124)])+shp(C,[(152,116),(143,120),(146,127),(154,124)]),.8)); 
    for s_ in(-1,1): C.fill(ink,shp(C,[(132+s_*30,150),(132+s_*46,154),(132+s_*50,112),(132+s_*40,134)])); C.fill((190,224,238),shp(C,[(132+s_*33,149),(132+s_*44,151),(132+s_*48,119),(132+s_*40,137)]))
    C.spr(grade(take(B,s2,scale=.5,feather=.8),(.8,.8,.9),.3),38,40); return sombra(C,.35,6,5,5)
for q,f in(('estandarte-cormyr',cormyr),('estandarte-horda',horda)): p=recorta(f().png()); salva(rgba(p),q+'.webp',88,92)

# exercitos: tropa do proprio mapa em volta de um estandarte
fig=[[(520,1550),(524,1536),(534,1536),(538,1552),(541,1557),(534,1573),(521,1573)],[(695,1566),(699,1535),(710,1533),(713,1566)],[(713,1566),(714,1532),(724,1530),(726,1566)]]
cam_=[(544,1564),(550,1545),(556,1530),(566,1528),(574,1538),(584,1540),(588,1530),(596,1527),(607,1531),(606,1536),(596,1540),(594,1552),(584,1560),(590,1575),(580,1580),(572,1562),(560,1564),(562,1578),(552,1576)]
def exercito(aliado):
    C=Cam(300,300); yy,xx=np.mgrid[0:300,0:300].astype(np.float32); r=np.random.default_rng(3)
    e=np.sqrt(((xx-150)/122)**2+((yy-238)/40)**2)+(noise(300,300,30,7)-.5)*.3; g=cv2.resize(B[1500:1530,560:680],(300,300)); C.over(g*(.88 if aliado else .55),np.clip((1-e)/.22,0,1)*.92)
    b=cv2.imread('/home/user/cruzada/assets/map/'+('estandarte-cormyr.webp' if aliado else 'estandarte-horda.webp'),-1).astype(np.float32); s=.66; m=b[...,3]/255; c=cv2.resize(b[...,:3],None,fx=s,fy=s,interpolation=cv2.INTER_AREA); m=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    pos=[(78,206,1),(108,200,2),(196,202,0),(224,208,1),(58,226,0),(96,226,1),(204,228,2),(240,230,0),(80,250,2),(116,254,0),(182,254,1),(218,252,2),(150,262,1)]
    def h(x,y,k):
        sp=take(B,fig[k],scale=1.55,feather=.8,flip=bool(int(x)%2)); c_,m_=sp; L=c_.mean(2,keepdims=True); m_=blur(m_*np.clip((150-cv2.GaussianBlur(L[...,0],(0,0),.8))/34,0,1),.6); m_=(m_*1.25).clip(0,1); t=(np.array([1.25,.62,1.02],np.float32) if aliado else np.array([.42,.46,.98],np.float32)); c_=(L*.75+c_*.25)*t*(1.35 if aliado else 1.15)+(np.array([46,18,34],np.float32) if aliado else np.array([12,12,34],np.float32)); C.fill((12,14,24),lines((300,300),[[(x+11,y+3),(x+13,y-66)]],2.6)); C.fill((190,206,214) if aliado else (96,110,132),shp(C,[(x+13,y-78),(x+17,y-66),(x+13,y-60),(x+9,y-66)])); C.spr((c_.clip(0,255),m_),x,y); C.fill((176,52,122) if aliado else (28,34,132),shp(C,[(x-9,y-34),(x+1,y-36),(x+2,y-24),(x-4,y-16),(x-9,y-24)])); C.fill((90,210,245) if aliado else (120,150,170),shp(C,[(x-6,y-31),(x-1,y-31),(x-2,y-25),(x-5,y-25)]))
    for q in pos[:4]: h(*q)
    C.spr((c,m),152,232)
    for q in pos[4:]: h(*q)
    return sombra(C,.4,9,5,6)
for q,a in(('exercito-aliado',True),('exercito-inimigo',False)): p=recorta(exercito(a).png()); salva(rgba(p),q+'.webp',88,92)
t=np.zeros((430,1720,3),np.uint8); t[:]=(150,190,215); x=10
for q in('ocupado','estandarte-cormyr','estandarte-horda','exercito-aliado','exercito-inimigo'):
    p=cv2.imread(f'/home/user/cruzada/assets/map/{q}.webp',-1).astype(np.float32); a=p[...,3:]/255; hh,ww=p.shape[:2]; t[5:5+hh,x:x+ww]=(t[5:5+hh,x:x+ww]*(1-a)+p[...,:3]*a).astype(np.uint8); x+=ww+20
cv2.imwrite(W+'work/ex.png',t)
