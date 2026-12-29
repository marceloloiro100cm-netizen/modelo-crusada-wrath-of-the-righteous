import sys,json,os; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
import cv2,numpy as np
from PIL import Image
W='/tmp/claude-0/s/466473674924/scratchpad/mapa/'; OUT='/home/user/cruzada/assets/map/'
blur=lambda m,s:cv2.GaussianBlur(m,(0,0),s)
def noise(h,w,sc,seed=0,oct=5):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); amp=1.;t=0
    for i in range(oct):
        n=max(2,int(np.ceil(max(h,w)/sc))+3); q=cv2.resize(r.random((n,n)).astype(np.float32),(int(n*sc)+1,int(n*sc)+1),interpolation=cv2.INTER_CUBIC); o+=amp*q[:h,:w]; t+=amp; amp*=.52; sc=max(2,sc/2)
    return ((o/t-.5)*1.9+.5).clip(0,1)
def salva(rgba,nome,q=82,aq=90):
    Image.fromarray(rgba).save(OUT+nome+'.tmp','WEBP',quality=q,alpha_quality=aq,method=5); os.replace(OUT+nome+'.tmp',OUT+nome); print(nome,rgba.shape[1::-1],os.path.getsize(OUT+nome)//1024,'KB')
def faz(FW,FH,claro,meio,linhas2,nome,rec=None,rot=None,forte=.74,fraco=.58,k=1.,meia=.34,cl_=.30,halo=1.):
    """claro: poligonos sem sombra; meio: meia-sombra"""
    def pm(ps):
        m=np.zeros((FH,FW),np.uint8)
        for p in ps: cv2.fillPoly(m,[np.int32(np.round(np.array(p)*16))],255,cv2.LINE_AA,4)
        return m
    M=pm(claro); f=M.astype(np.float32)/255; out=(M<128).astype(np.uint8); D=cv2.distanceTransform(out,cv2.DIST_L2,5); Di=cv2.distanceTransform(1-out,cv2.DIST_L2,5)
    hh,ww=FH//2,FW//2; up=lambda a:cv2.resize(a,(FW,FH),interpolation=cv2.INTER_CUBIC)
    n1=up(noise(hh,ww,210*k,11)); n2=up(noise(hh,ww,70*k,12)); n3=up(noise(hh,ww,260*k,13))
    a=fraco+(forte-fraco)*np.clip(D/(230*k),0,1)+.10*(n1-.5); 
    a+=.10*np.exp(-(D/(16*k))**2)                                   # sombra projetada junto a borda
    noite=np.array([34,26,66],np.float32); noite2=np.array([22,24,58],np.float32); col=noite*(1-n3[...,None])+noite2*n3[...,None]
    # nevoa: bancos de nuvem pintados, com luz de cima-esquerda
    dens=np.clip((n1*.62+n2*.38-.47)*3.4,0,1); sh=np.roll(np.roll(dens,int(9*k),0),int(9*k),1); luz=np.clip((dens-sh)*2.4+.45,0,1); fog=np.array([92,88,146],np.float32)*(1-luz[...,None])+np.array([176,168,214],np.float32)*luz[...,None]; fa=dens*cl_*np.clip((D-10*k)/(60*k),.25,1)
    na=a+fa*(1-a); col=(col*a[...,None]*(1-fa[...,None])+fog*fa[...,None])/np.maximum(na,1e-3)[...,None]; a=na
    # hachura de gravura acompanhando a costa
    per=11*k; h1=np.clip(1-np.abs((D%per)-per/2)/(1.15*k),0,1)*np.exp(-D/(30*k))*(D>5*k)*(.45+.75*n2); a=a+h1*.34*(1-a); col=col*(1-h1[...,None]*.7)+np.array([14,10,34],np.float32)*h1[...,None]*.7
    if meio:
        mm=pm(meio).astype(np.float32)/255; mm=blur(mm,5*k)*(1-f); a=a*(1-mm)+(meia+.10*(n1-.5))*mm
    a=np.where(out>0,a,0); a=a*np.clip(D/(1.6*k),0,1)
    vig=np.clip(np.hypot((np.arange(FW)[None]/FW-.5)*1.9,(np.arange(FH)[:,None]/FH-.5)*1.9)-.86,0,.5)*.55; a=np.clip(a+vig*(out>0),0,.93)
    # luz dourada
    G=np.zeros((FH,FW),np.float32)
    def ln(p,wd,closed=True): z=np.zeros((FH,FW),np.uint8); cv2.polylines(z,[np.int32(np.round(np.array(p)*16))],closed,255,max(1,int(round(wd))),cv2.LINE_AA,4); return z.astype(np.float32)/255
    e=sum(ln(p,3.4*k) for p in claro).clip(0,1); dk=sum(ln(p,8*k) for p in claro).clip(0,1); g1=blur(e,5*k)*2.6; g2=blur(e,18*k)*5.2*halo
    def over(c,al):
        nonlocal col,a; n=al+a*(1-al); col=(np.array(c,np.float32)*al[...,None]+col*(a*(1-al))[...,None])/np.maximum(n,1e-3)[...,None]; a=n
    over((255,168,58),(g2*.50).clip(0,.55)*np.where(out>0,1,.55)); over((255,196,92),(g1*.55).clip(0,.7)*np.where(out>0,1,.6)); over((58,28,14),blur(dk,.8)*.72); over((246,196,92),e); hi=np.roll(np.roll(e,-1,0),-1,1)*e; over((255,240,190),hi*.65)
    for p in linhas2: z=ln(p,2.2*k,False); over((255,176,80),(blur(z,5*k)*1.2).clip(0,.35)); over((190,142,74),z*.75)
    if rot is not None: a=a*(1-.30*rot)
    if rec is not None: a=a*(1-rec)
    salva(np.dstack([col.clip(0,255),a.clip(0,1)*255]).round().astype(np.uint8),nome,76,86)
if __name__=='__main__':
    alvo=sys.argv[1:] or ['s','m']
    if 's' in alvo:
        C=json.load(open(W+'work/contorno.json')); k=3072/1704.; F=lambda p:(np.array(p,float)+[84,56])*k
        faz(3072,2048,[F(C['stone'])],[F(C['chifres_o']),F(C['chifres_l'])],[F(C['ext']),F(C['exl'])],'stonelands-sombra.webp',rec=blur(cv2.imread(W+'work/recorte.png',0).astype(np.float32)/255,.8),k=1.5)
        b=cv2.imread(W+'work/base_final.png')[...,::-1]; Image.fromarray(b).save(OUT+'stonelands.webp.tmp','WEBP',quality=88,method=6); os.replace(OUT+'stonelands.webp.tmp',OUT+'stonelands.webp'); print('base',os.path.getsize(OUT+'stonelands.webp')//1024,'KB')
    if 'm' in alvo:
        A=cv2.imread(W+'work/full_anime.png').astype(np.float32); Q=cv2.imread(W+'work/full_photo.png').astype(np.float32); o=cv2.resize((A+Q)/2,(2000,1492),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); cv2.imwrite(W+'work/cormyr2000.png',o); Image.fromarray(o[...,::-1]).save(OUT+'cormyr.webp.tmp','WEBP',quality=80,method=6); os.replace(OUT+'cormyr.webp.tmp',OUT+'cormyr.webp'); print('cormyr',os.path.getsize(OUT+'cormyr.webp')//1024,'KB')
        Bd=json.load(open(W+'work/borders.json'))['reg']; z=np.zeros((1492,2000),np.uint8)
        for q in([(335,335),(560,295),(566,335),(350,388)],[(655,445),(915,405),(925,450),(670,502)],[(1075,468),(1265,430),(1275,480),(1090,532)],[(1290,322),(1565,295),(1572,355),(1305,380)],[(750,1080),(1155,1080),(1160,1130),(755,1140)],[(425,515),(478,510),(548,745),(505,755)],[(125,612),(272,590),(280,635),(135,668)],[(620,702),(890,675),(895,722),(630,755)],[(1105,730),(1365,680),(1368,725),(1115,775)],[(170,970),(450,925),(455,975),(180,1025)],[(170,50),(475,50),(475,170),(170,170)],[(1400,20),(1575,20),(1575,195),(1400,195)],[(755,835),(875,835),(875,872),(755,872)]): cv2.fillPoly(z,[np.int32(np.array(q)*1.25)],255)
        faz(2000,1492,[np.array(Bd['stonelands'])*1.25],[],[],'cormyr-sombra.webp',rot=blur(z.astype(np.float32)/255,16),forte=.60,fraco=.52,k=1.,cl_=.14,halo=1.15)
