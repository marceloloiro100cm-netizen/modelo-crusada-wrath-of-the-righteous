import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from kit import *
W='/tmp/claude-0/s/466473674924/scratchpad/mapa/'; B=cv2.imread(W+'work/base2x.png').astype(np.float32); rng=np.random.default_rng(7)
class Cam:
    def __init__(s,w,h): s.c=np.zeros((h,w,3),np.float32); s.a=np.zeros((h,w),np.float32); s.w,s.h=w,h; s.ox=0
    def over(s,c,m,x=0,y=0):
        h,w=m.shape; xa,ya,xb,yb=max(0,x),max(0,y),min(s.w,x+w),min(s.h,y+h)
        if xb<=xa or yb<=ya: return s
        c=c[ya-y:yb-y,xa-x:xb-x]; m=m[ya-y:yb-y,xa-x:xb-x].clip(0,1); A=s.a[ya:yb,xa:xb]; C=s.c[ya:yb,xa:xb]
        n=m+A*(1-m); k=np.where(n>1e-4,1/np.maximum(n,1e-4),0)[...,None]
        s.c[ya:yb,xa:xb]=(c*m[...,None]+C*(A*(1-m))[...,None])*k; s.a[ya:yb,xa:xb]=n; return s
    def spr(s,sp,cx,cy,anchor='b',a=1.): c,m=sp; h,w=m.shape; return s.over(c,m*a,int(round(cx-w/2)),int(round(cy-(h if anchor=='b' else h/2))))
    def fill(s,col,m): return s.over(np.broadcast_to(np.array(col,np.float32),(s.h,s.w,3)),m)
    def add(s,col,m): # luz aditiva
        g=np.array(col,np.float32)*m[...,None]; s.c=s.c*np.where(s.a>0,1,0)[...,None]+g; s.a=np.maximum(s.a,(m*.9).clip(0,1)); return s
    def png(s): return np.dstack([s.c.clip(0,255),s.a.clip(0,1)*255]).astype(np.uint8)
def noise(h,w,sc,seed=0,oct=4):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); amp=1;t=0
    for i in range(oct):
        n=max(2,int(np.ceil(max(h,w)/sc))+3); q=cv2.resize(r.random((n,n)).astype(np.float32),(int(n*sc),int(n*sc)),interpolation=cv2.INTER_CUBIC); o+=amp*q[:h,:w]; t+=amp; amp*=.5; sc=max(2,sc/2)
    return ((o/t-.5)*1.9+.5).clip(0,1)
def grade(sp,mul=(1,1,1),sat=1.,gam=1.,add=(0,0,0)):
    c,m=sp; L=c.mean(2,keepdims=True); c=L+(c-L)*sat; c=255*(c.clip(0,255)/255)**gam; return (c*np.array(mul,np.float32)+np.array(add,np.float32)).clip(0,255),m
def blur(m,s): return cv2.GaussianBlur(m,(0,0),s)
def shp(cam,pts,S=4,soft=0):
    m=cv2.fillPoly(np.zeros((cam.h*S,cam.w*S),np.uint8),[np.int32(np.array(pts,float)*S)],255); m=cv2.resize(m,(cam.w,cam.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; return blur(m,soft) if soft else m
def sombra(cam,k=.5,dx=16,dy=7,s=7):  # sombra projetada para a direita/baixo
    m=cam.a.copy(); M=np.float32([[1,-.0,dx],[0,1,dy]]); m=blur(cv2.warpAffine(m,M,(cam.w,cam.h)),s)*k
    n=Cam(cam.w,cam.h); n.fill((38,46,78),m); n.over(cam.c,cam.a); cam.c,cam.a=n.c,n.a; return cam
# ---------- pecas
spires=[(2172,955),(2180,935),(2186,902),(2196,898),(2199,875),(2212,868),(2219,876),(2219,920),(2230,918),(2233,896),(2244,898),(2246,926),(2262,930),(2268,960),(2240,962)]
s1=[(2199,950),(2200,878),(2212,868),(2219,876),(2222,945),(2212,952)]; s2=[(2228,948),(2233,896),(2244,898),(2248,948)]
pin=[(1786,318),(1812,290),(1828,232),(1840,200),(1858,198),(1872,202),(1880,222),(1892,218),(1897,250),(1912,246),(1914,262),(1944,246),(1958,250),(1960,280),(1972,284),(1974,304),(1930,312),(1880,318),(1830,322)]
def tenda(poly_,**k): return take(B,poly_,feather=.8,**k)
t_red=[(486,1512),(498,1492),(514,1470),(521,1453),(524,1462),(542,1478),(560,1492),(560,1514),(532,1519),(505,1512)]
t_white=[(580,1484),(598,1472),(610,1452),(614,1460),(624,1472),(638,1484),(642,1490),(640,1510),(612,1515),(588,1508)]
t_w2=[(668,1498),(690,1488),(704,1475),(714,1460),(717,1468),(730,1482),(746,1500),(748,1512),(714,1528),(672,1520)]
def tint(sp,hue,s=None,sel=None):   # troca matiz (0..180) de tons vermelhos
    c,m=sp; h=cv2.cvtColor(c.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); H=h[...,0]; k=(((H<9)|(H>168))&(h[...,1]>95)).astype(np.float32); k=blur(k,.7)[...,None]
    n=h.copy(); n[...,0]=hue; n[...,1]=(h[...,1]*(s or 1)).clip(0,255); n=cv2.cvtColor(n.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32); return c*(1-k)+n*k,m
def fumaca(w,h,seed,sc=46):
    n=noise(h,w,sc,seed,5); return n
RID=[(1736,1904),(1770,1880),(1800,1862),(1840,1846),(1868,1836),(1884,1842),(1900,1856),(1916,1896),(1900,1920),(1800,1924)]
RI2=[(1824,1850),(1876,1828),(1920,1800),(1936,1762),(1950,1782),(1976,1812),(2010,1842),(2020,1868),(1960,1868),(1860,1872)]
# ---------- 1 Black Crater
def black_crater():
    C=Cam(380,290); OX,OY=20,34; cx,cy,a,b=168+OX,118+OY,132,62; hgt=26
    yy,xx=np.mgrid[0:C.h,0:C.w].astype(np.float32); wob=noise(C.h,C.w,40,3)*.16-.08
    t=np.zeros_like(xx)-1; best=np.full_like(xx,9.)
    for q in np.linspace(0,1,60):
        aa=a*(1-.42*q); bb=b*(1-.46*q); r=np.sqrt(((xx-cx)/aa)**2+((yy-cy-hgt*q)/bb)**2)+wob; e=abs(r-1); k=e<best; best[k]=e[k]; t[k]=q
    ro=np.sqrt(((xx-cx)/a)**2+((yy-cy)/b)**2)+wob; ri=np.sqrt(((xx-cx)/(a*.58))**2+((yy-cy-hgt)/(b*.54))**2)+wob
    ang=np.arctan2((yy-cy)/b,(xx-cx)/a)
    tex=B[650:722,742:922]; th,tw=tex.shape[:2]; u=((ang/np.pi+1)*2*tw)%(2*tw-2); u=np.where(u>tw-1,2*tw-2-u,u).astype(np.float32); v=(t*(th-8)+4).astype(np.float32)
    wall=cv2.remap(tex,u,v,cv2.INTER_LINEAR); L=wall.mean(2,keepdims=True); wall=(L*.82+wall*.18)*np.array([1.36,1.20,1.18],np.float32)
    lit=.80+.62*np.clip(np.cos(ang-np.pi*.28),-.6,1); wall=wall*lit[...,None]*(1.12-.5*t)[...,None]
    fl=noise(C.h,C.w,16,5)[...,None]; floor=np.array([34,24,28],np.float32)+fl*np.array([46,34,38],np.float32)
    # rachaduras com brilho violeta frio
    body=np.where((ri<1)[...,None],floor,wall); m=blur((ro<1).astype(np.float32),.9)
    # talude externo de pedra negra
    ta=np.sqrt(((xx-cx)/(a*1.16))**2+((yy-cy-7)/(b*1.27))**2)+wob*1.6+(noise(C.h,C.w,12,8)-.5)*.13
    rk=B[880:1030,2230:2420]; rk=cv2.resize(rk,(C.w,C.h)); LL=rk.mean(2,keepdims=True); tal=(LL*.8+rk*.2)*np.array([.84,.74,.74],np.float32)*(.80+.5*np.clip(-(yy-cy)/b*.4-(xx-cx)/a*.7,-.5,.7))[...,None]
    C.over(tal,blur((ta<1).astype(np.float32),1.6)); C.over(body,m)
    dk=lambda sp,g=.55:grade(sp,(1.22*g/.55,1.08*g/.55,1.06*g/.55),.4,1.22)
    # dentes de rocha: fundo -> frente
    for x,y,s,f in((62,92,.62,0),(100,72,.74,1),(150,66,.8,0),(212,68,.7,1),(258,86,.72,0),(292,112,.6,1),(38,122,.6,1)): C.spr(dk(take(B,spires,flip=bool(f),scale=s,feather=1.)),x+OX,y+4+OY)
    for x,y,s,f in((58,158,.62,0),(98,178,.6,1)): C.spr(dk(take(B,spires,flip=bool(f),scale=s,feather=1.),.62),x+OX,y+8+OY)
    # acampamento dos Dragoes Purpura na borda leste-sul
    tw=take(B,[(1340,1240),(1352,1236),(1356,1226),(1398,1226),(1411,1232),(1411,1244),(1406,1250),(1407,1322),(1348,1322),(1347,1252),(1340,1248)],scale=.62,feather=.9); C.spr(grade(tw,(.92,.9,.92),.8),236+OX,196+OY)
    ban=[(236+OX,150+OY),(236+OX,118+OY)]; C.fill((28,34,52),lines((C.h,C.w),[ban],2.0)); fl=[(x+OX,y+OY) for x,y in[(237,118),(252,121),(266,117),(260,125),(267,133),(251,131),(237,133)]]; C.fill((150,46,104),shp(C,fl)); C.fill((70,205,240),shp(C,[(x+OX,y+OY) for x,y in[(247,122),(253,123),(252,129),(246,128)]]))
    C.spr(tint(tenda(t_white,scale=1.0),140),286+OX,196+OY); C.spr(tint(tenda(t_red,scale=1.0),138,.9),186+OX,212+OY); C.spr(tint(tenda(t_red,scale=.86,flip=True),138,.9),262+OX,222+OY); C.spr(tenda(t_w2,scale=.8),222+OX,226+OY)
    C.spr(take(B,[(522,1545),(526,1536),(534,1537),(536,1552),(540,1555),(532,1572),(522,1572)],scale=.8,feather=.7),150+OX,222+OY); C.spr(take(B,[(696,1564),(700,1535),(710,1534),(712,1564)],scale=.8,feather=.7),306+OX,206+OY)
    return sombra(C,.45,10,6,6)
# ---------- 7 Gnoll Pass / Castle Crag
def gnoll_pass():
    C=Cam(440,340)
    rock=[(2290,1030),(2300,990),(2322,955),(2350,935),(2392,915),(2420,905),(2440,930),(2440,1030)]
    r1=take(B,[(2292,1028),(2302,985),(2326,952),(2362,930),(2400,908),(2432,912),(2440,960),(2436,1024),(2360,1030)],scale=1.15,feather=2.2); g=lambda s,k=.92:grade(s,(k,k*.97,k*.98),.75)
    C.spr(g(r1),96,288); C.spr(g((r1[0][:,::-1],r1[1][:,::-1])),300,290)
    m=take(B,[(560,1945),(610,1905),(640,1880),(668,1856),(690,1880),(712,1908),(748,1945),(660,1950)],feather=2,scale=1.1); C.spr(g(m,1.),205,294)
    # torre de menagem
    keep=take(B,[(1336,1240),(1350,1236),(1354,1226),(1376,1222),(1398,1226),(1411,1230),(1411,1246),(1406,1250),(1407,1326),(1348,1326),(1347,1252),(1337,1247)],scale=1.22,feather=.9); C.spr(g(keep,1.02),214,196)
    # torres traseiras
    gt=[(1722,1147),(1740,1136),(1762,1132),(1770,1140),(1798,1138),(1796,1160),(1794,1250),(1768,1252),(1766,1242),(1724,1242)]
    C.spr(g(take(B,gt,scale=.86,flip=True,feather=.9),.98),300,214); C.spr(g(take(B,gt,scale=.8,feather=.9),.96),122,206)
    wall=[(1794,1182),(1812,1178),(1858,1186),(1858,1230),(1852,1242),(1794,1246)]
    w=take(B,[(2040,1190),(2070,1180),(2100,1172),(2130,1160),(2130,1240),(2100,1250),(2040,1262)],feather=.9)
    tb=[(1950,1164),(1960,1154),(1976,1150),(1984,1140),(1994,1133),(2004,1146),(2030,1150),(2031,1168),(2028,1180),(2028,1286),(1998,1284),(1968,1266),(1953,1240)]
    gate=[(1794,1184),(1858,1178),(1910,1184),(1953,1190),(1953,1236),(1912,1250),(1908,1256),(1862,1262),(1856,1240),(1846,1230),(1828,1230),(1812,1232),(1794,1246)]
    C.spr(g(take(B,gate,scale=1.02,feather=.9),1.),196,268); C.spr(g(take(B,gt,scale=1.0,feather=.9),1.),112,270); C.spr(g(take(B,tb,scale=.98,feather=.9,flip=False),1.),290,284)
    # rochas na base
    for q,x,y,z,f in((RID,78,300,.62,0),(RI2,166,306,.50,1),(RID,254,308,.58,1),(RI2,346,304,.55,0),(RID,210,314,.42,0)): C.spr(g(take(B,q,scale=z,flip=bool(f),feather=1.5),.97),x,y)
    # estandartes purpura
    for x,y0,h,s in((212,88,34,1.25),(108,152,24,.95),(292,136,24,.95)):
        C.fill((28,34,52),lines((C.h,C.w),[[(x,y0),(x,y0-h)]],2.2)); y=y0-h; C.fill((146,42,98),shp(C,[(x+1,y),(x+14*s,y+3*s),(x+30*s,y-1),(x+24*s,y+8*s),(x+31*s,y+16*s),(x+14*s,y+14*s),(x+1,y+17*s)])); C.fill((66,200,240),shp(C,[(x+9*s,y+5*s),(x+16*s,y+6*s),(x+15*s,y+11*s),(x+8*s,y+10*s)]))
    f=np.clip((np.arange(C.h)[:,None]-268)/44,0,1); C.a*=1-blur(np.broadcast_to(f,(C.h,C.w)).astype(np.float32).copy(),2)*.95
    return sombra(C,.42,14,8,8)
# ---------- 10 Startop Peak
def startop():
    C=Cam(380,350)
    def pico(poly_,cx,base,w,h,flip=False,pinch=.55,g=(1,1,1),sat=.8):
        c,m=take(B,poly_,feather=1.2,flip=flip,scale=2.0); H,WW=m.shape; ys=np.where(m.max(1)>.4)[0]; y0=ys[0]; ax=int(np.argmax(m[y0+2]>.3)+ (m[y0+2]>.3).sum()/2)
        yy,xx=np.mgrid[0:h,0:w].astype(np.float32); t=yy/h; f=1/(pinch+(1-pinch)*t**1.0)
        mx=ax+(xx-w/2)*(WW/w)*f*1.0; my=y0+(t)*(H-y0-8); o=cv2.remap(c,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); a=cv2.remap(m,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
        o=cv2.resize(o,(w,h)); return C.spr(grade((o.clip(0,255),a),g,sat),cx,base)
    pg=[(560,1945),(590,1912),(622,1892),(650,1868),(668,1856),(684,1874),(706,1902),(730,1925),(752,1945),(660,1950)]
    po=[(600,1880),(640,1850),(690,1812),(712,1790),(726,1778),(740,1788),(752,1806),(770,1836),(780,1860),(700,1868)]
    pico(po,118,316,210,150,pinch=.8,g=(.98,.96,.98)); pico(po,262,318,210,162,flip=True,pinch=.8,g=(.96,.96,1.)); pico(pg,250,316,150,196,pinch=.62,flip=True,g=(.98,.95,.96),sat=.7)
    pico(pg,186,316,236,276,pinch=.5,g=(1.04,1.,.99),sat=.7); pico(pg,124,318,130,150,pinch=.62,g=(1.,.97,.97),sat=.75)
    for q,x,y,z,f in((RID,96,326,.62,0),(RI2,286,328,.60,1),(RID,196,334,.60,1),(RI2,140,336,.42,0),(RID,250,336,.45,0)): C.spr(grade(take(B,q,scale=z,flip=bool(f),feather=1.5),(1.,.98,1.),.8),x,y)
    # neve/luz na ponta e contorno de tinta
    yy,xx=np.mgrid[0:C.h,0:C.w]; e=cv2.erode(C.a,np.ones((3,3))); ink=np.clip(C.a-e,0,1)*(yy<295); C.fill((34,38,58),ink*.75)
    TX=int(np.argmax(C.a[np.where(C.a.max(1)>.4)[0][0]+1])); TY=int(np.where(C.a.max(1)>.4)[0][0]); n=noise(C.h,C.w,10,4); sn=np.clip((62-(yy-40)-abs(xx-TX)*.9+(n-.5)*60)/16,0,1)*C.a*(C.c.mean(2)>100); C.fill((250,246,240),blur(sn.astype(np.float32),.8)*.85)
    f=np.clip((yy-298)/30,0,1); C.a*=np.clip((176-abs(xx-190)+18*(noise(C.h,C.w,24,6)-.5))/16,0,1).astype(np.float32); C.a*=1-f*(.55+.45*noise(C.h,C.w,20,9))
    C=sombra(C,.4,18,6,9); 
    # estrela no topo
    g=np.zeros((C.h,C.w),np.float32); cv2.circle(g,(TX,TY),2,1,-1); G=blur(g,1.6)*1.6+blur(g,8)*4; C.add((190,235,255),G.clip(0,1)*.9)
    st=lines((C.h,C.w),[[(TX,TY-20),(TX,TY+20)],[(TX-18,TY),(TX+18,TY)]],1.4); dd=np.hypot(xx-TX,yy-TY); C.add((235,250,255),blur(st,.6)*np.clip(1-dd/24,0,1)); return C
# ---------- 11 Portal Netherese
def portal():
    C=Cam(340,262); cx,cy=170,180; yy,xx=np.mgrid[0:C.h,0:C.w].astype(np.float32); rot=np.deg2rad(-7); X=(xx-cx)*np.cos(rot)-(yy-cy)*np.sin(rot); Y=(xx-cx)*np.sin(rot)+(yy-cy)*np.cos(rot)
    RO,RI,E=92,64,1.16; r=np.hypot(X,Y/E); th=np.arctan2(Y/E,X)
    tex=cv2.resize(B[870:955,2198:2222],(120,340)); tex=np.vstack([tex,tex[::-1]]); 
    def ring(ox,oy,ro,ri,k,seed):
        Xx,Yy=X-ox,Y-oy; rr=np.hypot(Xx,Yy/E); tt=np.arctan2(Yy/E,Xx); nb=17; seg=(tt/np.pi+1)*nb; idx=np.floor(seg).astype(int); fr=seg-idx
        rj=np.random.default_rng(seed); ju=rj.uniform(-3.5,3.5,64); ro2=ro+ju[idx%64]; ri2=ri+ju[(idx+9)%64]*.5
        m=((rr<ro2)&(rr>ri2)&(Yy<78)).astype(np.float32); u=((rr-ri)/(ro-ri)*110+4).clip(0,119); v=(fr*150+idx*37)%670
        c=cv2.remap(tex,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR); L=c.mean(2,keepdims=True); c=(L*.9+c*.1)*np.array([.50,.40,.40],np.float32)*k
        joint=np.clip(1-np.minimum(fr,1-fr)*(ro*np.pi/nb)/2.0,0,1); c=c*(1-.78*joint[...,None])
        lite=.8+.75*np.clip(np.cos(tt+np.pi*.72),-.5,1); c=c*lite[...,None]; ed=np.clip(1-(ro2-rr)/3,0,1)*np.clip(np.cos(tt+np.pi*.72)+.2,0,1); c=c+ed[...,None]*np.array([120,104,104],np.float32)*k*.8
        return c,blur(m,.7),idx
    # espessura (lado) + face
    c,m,_=ring(11,5,RO,RI,.55,3); C.over(c,m)
    # membrana de luz
    ang=np.arctan2(Y,X); sw=noise(C.h,C.w,34,11,4); sw2=noise(C.h,C.w,14,12,3); inn=blur((r<RI-1).astype(np.float32),1.2); v=np.clip(r/RI,0,1)
    swl=.5+.5*np.sin(ang*3+v*9+sw*7); lum=np.clip(.25+.75*(1-v)**.8+.35*swl*v+.25*(sw2-.5),0,1.15)[...,None]
    mem=np.array([96,38,12],np.float32)*(1-lum)+np.array([255,196,84],np.float32)*lum; hot=np.clip((lum-.72)/.4,0,1); mem=mem*(1-hot)+np.array([255,250,226],np.float32)*hot; C.over(mem,inn*.96)
    c,m,idx=ring(0,0,RO,RI,.95,3); miss=((th>-1.12)&(th<-.78)); m=m*(1-blur((miss&(r>RI+7+6*noise(C.h,C.w,9,2))).astype(np.float32),.8)); C.over(c,m)
    # luz azul na face interna + runas
    rim=np.clip(1-abs(r-RI-2)/9,0,1)*m; C.c+=np.array([255,170,50],np.float32)*(rim*.6)[...,None]
    for i,a in enumerate(np.linspace(-2.9,-.25,9)):
        if -1.12<a<-.78: continue
        px=cx+ (RI+15)*np.cos(a)*np.cos(-rot)-(RI+15)*E*np.sin(a)*np.sin(-rot); py=cy+(RI+15)*np.cos(a)*np.sin(-rot)+(RI+15)*E*np.sin(a)*np.cos(-rot); q=rng.uniform(-3.5,3.5,(4,2)); g=lines((C.h,C.w),[[(px+q[0,0],py-4),(px+q[1,0],py+q[1,1]*.4),(px+q[2,0],py+4)],[(px-3,py+q[3,1]*.5),(px+3,py+q[3,0]*.5)]],1.5); C.over(np.broadcast_to(np.array([255,214,120],np.float32),C.c.shape),g*.9); C.c+=np.array([255,150,40],np.float32)*(blur(g,2.5)*1.1*C.a)[...,None]
    dk=lambda sp:grade(sp,(.60,.47,.47),.3,1.12)
    C.spr(dk(take(B,s1,scale=1.25,feather=.9,rot=-13)),52,230); C.spr(dk(take(B,s2,scale=1.35,feather=.9,rot=16)),290,232); C.spr(dk(take(B,spires,scale=.62,feather=.9)),256,238); C.spr(dk(take(B,spires,scale=.5,flip=True,feather=.9)),92,238)
    # areia cobrindo a base
    sand=cv2.resize(B[1096:1150,440:640],(C.w,C.h//2)); sand=np.vstack([sand,sand[::-1]]); n=noise(C.h,C.w,40,21); top=214+7*np.sin(xx/34+.8)+8*(n-.5)-8*np.exp(-((xx-140)/46)**2)
    sm=np.clip((yy-top)/3.0,0,1)*np.clip((244-yy+14*(noise(C.h,C.w,18,5)-.3)-abs(xx-170)*.07)/12,0,1)*np.clip((160-abs(xx-170))/40,0,1); shade=np.clip(1.04-.18*np.exp(-(yy-top)/6),0,1.1)
    C.a*=np.clip((top+4-yy)/3,0,1); C.over(sand*shade[...,None]*np.array([.86,.92,.95],np.float32),sm); C.c+=np.array([150,84,20],np.float32)*(np.exp(-(((xx-170)/76)**2+((yy-222)/12)**2))*.28*sm)[...,None]
    C=sombra(C,.45,14,5,7); g=np.exp(-(((xx-cx)/78)**2+((yy-cy+18)/82)**2)*1.5)*.34; n=Cam(C.w,C.h); n.fill((255,168,60),g.astype(np.float32)); n.over(C.c,C.a); C.c,C.a=n.c+np.array([90,46,8],np.float32)*g[...,None],n.a
    return C
# ---------- 12 Wyvernwatch
O1=cv2.imread(W+'stonelands-modelo.png')
def wyvern(scale,flip=False,rot=0):
    z=cv2.resize(O1[238:292,374:468],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).astype(np.float32); L=z.mean(2); z8=cv2.GaussianBlur(L,(0,0),1.2); m=np.clip((112-z8)/26,0,1)
    n,lab,st,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8)); k=1+np.argmax(st[1:,4]); keep=cv2.dilate((lab==k).astype(np.uint8),np.ones((5,5))); m=m*keep; yy=np.linspace(0,1,m.shape[0])[:,None]
    c=np.dstack([58-24*yy+0*m,44-20*yy+0*m,70-30*yy+0*m]).astype(np.float32)+ (z8[...,None]-40)*.55
    if flip: c=c[:,::-1].copy(); m=m[:,::-1].copy()
    sz=(int(m.shape[1]*scale),int(m.shape[0]*scale)); c=cv2.resize(c,sz,interpolation=cv2.INTER_AREA).clip(0,255); m=cv2.resize(m,sz,interpolation=cv2.INTER_AREA)
    if rot:
        h,w=m.shape; q=int(w*.2); M=cv2.getRotationMatrix2D((w/2,h/2),rot,1); M[:,2]+=q; c=cv2.warpAffine(c,M,(w+2*q,h+2*q),borderMode=cv2.BORDER_REPLICATE); m=cv2.warpAffine(m,M,(w+2*q,h+2*q))
    return c,m
def wyvernwatch():
    C=Cam(400,420); OY=44
    mesa=[(520,640),(524,606),(526,560),(530,548),(546,545),(548,533),(566,534),(600,542),(650,549),(690,547),(698,556),(700,600),(698,636),(660,646),(610,648),(560,652)]
    g=lambda s,k=.9:grade(s,(k,k*.96,k),.85)
    C.spr(g(take(B,mesa,scale=1.5,sy=1.62,feather=2)),200,350+OY)
    cas=[(916,622),(930,617),(934,600),(948,592),(964,588),(966,548),(960,538),(974,530),(986,528),(1001,536),(999,560),(999,582),(1006,578),(1034,578),(1036,590),(1034,612),(1052,616),(1052,640),(1048,702),(1000,703),(998,716),(960,718),(955,704),(918,692)]
    ca=lambda s:grade(tint(s,0),(.80,.72,.78),.5,1.08)
    def deo(sp): # tira o laranja vivo
        c,m=sp; h=cv2.cvtColor(c.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); k=((h[...,0]<24)&(h[...,1]>150)&(h[...,2]>120)).astype(np.float32); k=blur(k,.8)[...,None]; L=c.mean(2,keepdims=True); return c*(1-k)+(L*np.array([.62,.60,.78],np.float32))*k,m
    lt=take(B,[(2040,1190),(2070,1180),(2100,1172),(2130,1160),(2130,1236),(2090,1240),(2040,1250)],scale=.95,feather=1)
    C.spr(ca(lt),270,214+OY); C.spr(ca((lt[0][:,::-1],lt[1][:,::-1])),132,214+OY)
    C.spr(ca(deo(take(B,cas,scale=1.2,flip=True,feather=.9))),202,212+OY)
    tw=[(1010,620),(1018,616),(1052,616),(1052,640),(1048,702),(1012,702)]; C.spr(ca(take(B,tw,scale=1.05,feather=.9)),98,216+OY); C.spr(ca(take(B,tw,scale=1.1,flip=True,feather=.9)),304,218+OY)
    for x,y,z,f in((104,236,.5,0),(200,240,.56,1),(296,238,.5,0)): C.spr(g(take(B,pin,scale=z,sy=z*.42,flip=bool(f),feather=1.4),.84),x,y+OY)
    # bandeiras vermelhas rotas
    for x,y,h,s in((212,30,24,1.2),(100,122+OY,26,.95),(304,124+OY,26,.95)):
        C.fill((24,26,38),lines((C.h,C.w),[[(x,y+4),(x,y-h)]],2.2)); t=y-h; C.fill((34,30,150),shp(C,[(x+1,t),(x+12*s,t+3*s),(x+28*s,t),(x+22*s,t+5*s),(x+29*s,t+9*s),(x+20*s,t+11*s),(x+25*s,t+17*s),(x+12*s,t+14*s),(x+1,t+17*s)])); C.fill((20,16,84),shp(C,[(x+1,t+11*s),(x+12*s,t+10*s),(x+22*s,t+13*s),(x+25*s,t+17*s),(x+12*s,t+14*s),(x+1,t+17*s)]))
    yy=np.mgrid[0:C.h,0:C.w][0]; f=np.clip((yy-318-OY)/34,0,1).astype(np.float32); C.a*=1-f
    C=sombra(C,.42,16,8,8)
    C.spr(wyvern(.34,rot=8),322,86,'c'); C.spr(wyvern(.27,flip=True,rot=6),84,92,'c'); C.spr(wyvern(.19,rot=-6),140,48,'c'); return C
# ---------- 13 Covil de Grinnsira
def dragao(h):
    A=cv2.imread(W+'work/full_anime.png')[0:940,0:720].astype(np.float32)*.6+cv2.imread(W+'work/full_photo.png')[0:940,0:720].astype(np.float32)*.4
    P=np.array([(70,17),(88,10),(104,14),(93,4),(94,-1),(120,-1),(132,10),(128,3),(140,8),(147,20),(150,17),(158,32),(166,35),(169,48),(164,58),(157,61),(150,60),(155,66),(152,72),(138,76),(132,72),(131,62),(122,67),(116,61),(104,62),(108,72),(115,84),(114,104),(126,108),(142,115),(152,124),(151,130),(160,138),(159,144),(161,156),(156,166),(150,180),(138,186),(126,186),(108,196),(98,198),(84,190),(70,170),(76,158),(92,158),(96,150),(80,144),(62,146),(48,134),(38,116),(34,92),(33,84),(38,72),(42,68),(39,64),(50,54),(56,46),(58,42),(74,36),(72,32),(92,26),(100,25)],float)
    m=poly(A.shape,P,4)>0; L=cv2.GaussianBlur(A,(0,0),1.6).mean(2)
    # fundo bege: preenche a partir da borda do poligono ate o contorno escuro
    hsv=cv2.cvtColor(A.astype(np.uint8),cv2.COLOR_BGR2HSV); bg=((L>150)&(hsv[...,1]<118)).astype(np.uint8); ff=np.zeros((A.shape[0]+2,A.shape[1]+2),np.uint8); free=(m&(bg>0)).astype(np.uint8)
    edge=cv2.dilate((~m).astype(np.uint8),np.ones((5,5),np.uint8)); n,lab=cv2.connectedComponents(free,connectivity=4); ids=np.unique(lab[(edge>0)&m]); out=np.isin(lab,ids[ids>0])
    n2,_,st,_=cv2.connectedComponentsWithStats(free); a=(m&~out).astype(np.uint8)*255
    # furo entre pescoco e cauda (fundo visivel) 
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(a); a=(lab==1+np.argmax(st[1:,4])).astype(np.float32); a=blur(a,1.4); a=np.clip((a-.35)/.5,0,1)
    v=L/255; v=np.clip((A.max(2)/255-.08)/.86,0,1); ramp=np.array([[16,6,18],[18,10,62],[20,14,112],[24,20,160],[30,38,200],[44,84,232],[110,176,252]],np.float32); q=v**1.18*(len(ramp)-1); i=np.clip(q.astype(int),0,len(ramp)-2); f=(q-i)[...,None]; c=ramp[i]*(1-f)+ramp[i+1]*f
    ax0,ax1,ay1=120,690,790; c,a=c[:ay1,ax0:ax1],a[:ay1,ax0:ax1]; s=h/ay1; sz=(int(c.shape[1]*s),h); return cv2.resize(c,sz,interpolation=cv2.INTER_AREA),cv2.resize(a,sz,interpolation=cv2.INTER_AREA)
def asa(C,ombro,ponta,dedos,tom=1.,S=1):
    """asa membranosa: ombro, punho, pontas dos dedos"""
    ox,oy=ombro; px,py=ponta; pts=[(ox,oy),(px,py)]; out=[(ox,oy),(px,py)]; prev=(px,py)
    ed=[]
    for i,d in enumerate(dedos):
        if i==0: ed.append(np.array([prev,d],float)); prev=d; continue
        a,b=np.array(prev,float),np.array(d,float); mid=(a+b)/2; pull=np.array([ox,oy])*.0+np.array([px,py]); q=mid+(pull-mid)*.30; t=np.linspace(0,1,14)[:,None]; ed.append((1-t)**2*a+2*t*(1-t)*q+t*t*b); prev=d
    a,b=np.array(prev,float),np.array([ox,oy],float); q=(a+b)/2+(np.array([px,py])-(a+b)/2)*.25; t=np.linspace(0,1,14)[:,None]; ed.append((1-t)**2*a+2*t*(1-t)*q+t*t*b)
    P=np.vstack([[ox,oy],[px,py]]+ed); m=shp(C,P); yy,xx=np.mgrid[0:C.h,0:C.w].astype(np.float32); d=np.hypot(xx-px,yy-py)/ (np.hypot(P[:,0]-px,P[:,1]-py).max()+1); n=noise(C.h,C.w,18,3)
    c=np.array([40,34,176],np.float32)*(1-d[...,None])+np.array([22,14,74],np.float32)*d[...,None]; c=c*(.8+.4*n[...,None])*tom
    # luz de fogo por baixo
    C.over(c,m); 
    for k in dedos: # ossos + sombra ao lado
        v=np.array(k,float)-np.array([px,py]); nrm=np.array([-v[1],v[0]])/(np.linalg.norm(v)+1e-6); bow=lambda o:[tuple(np.array([px,py])+v*t+nrm*(np.sin(t*np.pi)*-6+o)) for t in np.linspace(0,1,12)]
        C.fill((14,8,46),blur(lines((C.h,C.w),[bow(3)],4.5),1.2)*m*.8); C.fill((16,10,34),lines((C.h,C.w),[bow(0)],4.4)); C.fill((52,60,206),lines((C.h,C.w),[bow(-.4)],2.0))
    C.fill((16,8,26),lines((C.h,C.w),[np.vstack([P,P[:1]])],2.2)); C.fill((16,8,26),lines((C.h,C.w),[[ombro,ponta]],8.5)); C.fill((44,46,196),lines((C.h,C.w),[[ombro,ponta]],4.6)); C.fill((90,130,240),lines((C.h,C.w),[[(ox-1,oy-1),(px-1,py-1)]],1.4))
def lava(C,paths,w=5):
    core=np.zeros((C.h,C.w),np.float32); 
    for p,k in paths: core=np.maximum(core,lines((C.h,C.w),[spline(p)],w*k))
    n=noise(C.h,C.w,9,31); C.fill((20,14,60),blur(cv2.dilate(core,np.ones((5,5))),1.)*C.a); C.fill((18,70,236),core*np.minimum(1,C.a*2)); C.fill((40,170,255),blur(cv2.erode(core,np.ones((2,2))),.6)*(.55+.6*n).clip(0,1)); C.fill((190,245,255),cv2.erode(core,np.ones((3,3)))*(n>.52)); g=blur(core,7); C.c+=np.array([20,70,210],np.float32)*(g*1.1*C.a)[...,None]
def covil():
    C=Cam(620,440); yy,xx=np.mgrid[0:C.h,0:C.w].astype(np.float32); xx=xx-70; DX=70; dk=lambda s,k=.62,sat=.45:grade(s,(k*.86,k*.82,k*1.02),sat,1.12)
    # chao calcinado
    q_=np.sqrt(((xx-240)/262)**2+((yy-352)/66)**2)+(noise(C.h,C.w,34,61)-.5)*.5; rk=cv2.resize(B[880:1030,2230:2420],(C.w,C.h//3)); rk=np.vstack([rk,rk[::-1],rk]); rk=cv2.resize(rk,(C.w,C.h)); C.over((rk.mean(2,keepdims=True)*.8+rk*.2)*np.array([.40,.38,.50],np.float32),np.clip((1.02-q_)/.34,0,1)*.93)
    # penhascos de tras
    big=[(2292,1028),(2302,985),(2326,952),(2362,930),(2400,908),(2432,912),(2440,960),(2436,1024),(2360,1030)]
    for x,y,s,f in((112,300,1.5,0),(362,300,1.5,1)): C.spr(dk(take(B,pin,scale=s,flip=bool(f),feather=1.3),.55),x+DX,y)
    for x,y,s,f in((58,330,1.05,1),(424,332,1.05,0)): C.spr(dk(take(B,pin,scale=s,flip=bool(f),feather=1.3),.62),x+DX,y)
    # asas atras do dragao
    asa(C,(292,222),(198,60),[(96,82),(74,166),(122,232),(208,262)]); asa(C,(332,222),(440,68),[(536,104),(548,186),(490,244),(402,264)],.84)
    # boca do covil: cratera em brasa
    pit=np.sqrt(((xx-240)/118)**2+((yy-288)/40)**2)+(noise(C.h,C.w,20,6)-.5)*.22; m=blur((pit<1).astype(np.float32),1.2); lum=np.clip(1.15-pit,0,1)[...,None]; n=noise(C.h,C.w,16,14)[...,None]
    fogo=np.array([16,24,120],np.float32)*(1-lum)+np.array([30,150,255],np.float32)*lum; fogo=fogo*(.55+.75*n); fogo+=np.array([110,90,20],np.float32)*np.clip(lum*n*1.7-.62,0,1)*2; 
    base=[(x,y,s,f) for x,y,s,f in((150,372,1.5,0),(330,374,1.5,1),(240,384,1.35,0))]
    C.over(fogo,m)
    c,a=dragao(214); C.spr((c,a),252+DX,304)
    # brilho do fogo subindo no corpo
    g=np.clip((yy-214)/84,0,1)*C.a*np.exp(-((xx-240)/110)**2); C.c+=np.array([10,62,150],np.float32)*(g*.9)[...,None]
    # chamas atras da borda da cratera
    r=np.random.default_rng(4); FL=np.zeros((C.h,C.w),np.float32); FI=FL.copy()
    for i in range(30):
        d=r.uniform(-1,1); x=310+118*d; y=314-14*d*d+r.uniform(-4,4); h=r.uniform(34,74)*(1-.35*abs(d)); w=h*r.uniform(.30,.42); l=r.uniform(-9,9)
        q=spline([(x-w*.45,y),(x-w*.55,y-h*.28),(x-w*.18+l*.3,y-h*.55),(x+l,y-h),(x+w*.12+l*.6,y-h*.62),(x+w*.5,y-h*.30),(x+w*.45,y)],8); FL=np.maximum(FL,shp(C,q)); FI=np.maximum(FI,shp(C,[(x+(a_-x)*.5+l*.1,y+(b_-y)*.58) for a_,b_ in q]))
    C.fill((14,52,214),blur(FL,1.6)*.80); C.fill((30,140,255),blur(FL,1.)*blur(FI,5)*.95); C.fill((120,226,255),blur(FI,1.4)*.9); C.c+=np.array([8,52,150],np.float32)*(blur(FL,16)*.8*C.a)[...,None]
    # garganta de lava entre as rochas da frente
    n1=noise(C.h,C.w,22,51,4); n3=noise(C.h,C.w,10,52,3); cx_=240+10*np.sin(yy/21.)+6*np.sin(yy/9.+1); half=np.interp(yy,[292,310,340,372,404,430],[64,40,27,34,58,84])*(.9+.35*(n1-.5))
    e_=np.clip((half-abs(xx-cx_))/9,0,1)*np.clip((yy-290)/18,0,1); fl_=np.clip(.35+1.1*np.sin((xx-cx_)/5.5+n1*9)*.35+.55*n3+.25*(1-abs(xx-cx_)/half),0,1)[...,None]
    lv=np.array([12,30,150],np.float32)*(1-fl_)+np.array([26,128,250],np.float32)*fl_; hot=np.clip((fl_-.62)/.3,0,1); lv=lv*(1-hot)+np.array([130,232,255],np.float32)*hot; ck=blur(((n3>.585)&(yy>322)).astype(np.float32),1.0)[...,None]; lv=lv*(1-ck)+np.array([26,20,62],np.float32)*ck; C.over(lv,e_)
    # rochas da frente
    for x,y,s,f in((78,382,1.18,0),(404,384,1.18,1)): C.spr(dk(take(B,big,scale=s,sy=s*.78,flip=bool(f),feather=1.6),.60,.45),x+DX,y)
    for x,y,s,f in((40,388,.80,0),(440,390,.80,1),(146,396,.62,1),(336,398,.62,0)): C.spr(dk(take(B,pin,scale=s,sy=s*.8,flip=bool(f),feather=1.3),.62),x+DX,y)
    ed=np.exp(-((abs(xx-cx_)-half)/16)**2)*(yy>286)*(yy<410); C.c+=np.array([10,58,190],np.float32)*(ed*.75*C.a*(abs(xx-cx_)>half-4))[...,None]
    # luz geral de brasa nas rochas
    gl=np.exp(-(((xx-240)/150)**2+((yy-306)/62)**2)); C.c+=np.array([2,18,62],np.float32)*(gl*C.a)[...,None]
    f=np.clip((yy-392)/26+ (noise(C.h,C.w,26,17)-.5)*.6,0,1)*(yy>376); C.a*=1-blur(f.astype(np.float32),2)
    C=sombra(C,.5,14,8,9)
    # fumaca escura e fagulhas
    n=noise(C.h,C.w,60,41,5); sm=np.clip((n-.42)*2.2,0,1)*np.exp(-((xx-330-(230-yy)*.28)/70)**2)*np.clip((250-yy)/120,0,1)*np.clip(yy/60,0,1)*.0
    for i in range(70):
        x=310+r.normal(0,96); y=290-r.gamma(2.,46); 
        if 6<x<C.w-6 and 6<y<C.h: 
            z=np.zeros((C.h,C.w),np.float32); cv2.circle(z,(int(x*8),int(y*8)),int(r.uniform(5,12)),1.,-1,cv2.LINE_AA,3); C.over(np.broadcast_to(np.array([70,190,255],np.float32),C.c.shape),(z*.95+blur(z,2.2)*.8).clip(0,1))
    return C
ALL={'black-crater':black_crater,'gnoll-pass':gnoll_pass,'startop-peak':startop,'portal-netherese':portal,'wyvernwatch':wyvernwatch,'covil-grinnsira':covil}
if __name__=='__main__':
    sel=sys.argv[1:] or list(ALL); sheet=[]
    for k in sel: cv2.imwrite(W+f'work/m-{k}.png',ALL[k]().png())
    bg=cv2.resize(B[380:480,1290:1420],(660,460),interpolation=cv2.INTER_CUBIC)
    for k in ALL:
        try: p=cv2.imread(W+f'work/m-{k}.png',-1).astype(np.float32)
        except Exception: continue
        t=bg.copy(); h,w=p.shape[:2]; y,x=(460-h)//2,(660-w)//2; a=p[...,3:]/255; t[y:y+h,x:x+w]=t[y:y+h,x:x+w]*(1-a)+p[...,:3]*a; sheet.append(t)
    while len(sheet)<6: sheet.append(bg*0)
    cv2.imwrite(W+'work/folha.png',np.vstack([np.hstack(sheet[:3]),np.hstack(sheet[3:6])]).clip(0,255).astype(np.uint8))
