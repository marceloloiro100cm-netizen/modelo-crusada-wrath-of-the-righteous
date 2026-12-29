import sys,json; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from marcos import *
OXY=np.array([84,56]); CW,CH=1704,1136; S=2; w,h=CW*S,CH*S      # tela estendida, 2x
C1=json.load(open(W+'work/contorno.json')); T=lambda p:(np.array(p,float)+OXY)*S
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
def pm(pts,soft=0):
    m=cv2.fillPoly(np.zeros((h,w),np.uint8),[np.int32(np.round(np.array(pts)*16))],255,cv2.LINE_AA,4).astype(np.float32)/255; return blur(m,soft) if soft else m
# ---------------- terras vizinhas (mapa de Cormyr do usuario)
V=cv2.imread(W+'work/cormyr_limpo2x.png'); g_=cv2.cvtColor(V,cv2.COLOR_BGR2GRAY)
lab=np.zeros(g_.shape,np.uint8)
for q in([(335,290),(565,285),(565,345),(340,390)],[(640,400),(930,390),(935,460),(650,510)],[(1065,430),(1275,425),(1285,480),(1080,535)],[(1285,290),(1580,285),(1580,355),(1300,380)],[(740,1075),(1165,1070),(1165,1140),(745,1145)]): cv2.fillPoly(lab,[np.int32(q)*2],255)
bh=cv2.morphologyEx(g_,cv2.MORPH_BLACKHAT,np.ones((25,25),np.uint8)); sp_=cv2.dilate(((bh>16)&(lab>0)).astype(np.uint8)*255,np.ones((7,7),np.uint8)); V=cv2.inpaint(V,sp_,5,cv2.INPAINT_TELEA).astype(np.float32)
def patch(rect,dst,flip=False,cor=(1,1,1)):   # rect fonte (1x Cormyr) -> dst (1x tela); espelha so na horizontal
    x0,y0,x1,y1=rect; X0,Y0,X1,Y1=[v*S for v in dst]; u=(xx-X0)/(X1-X0); v=((yy-Y0)/(Y1-Y0)).clip(0,1); u=np.abs((u+1)%2-1); u=1-u if flip else u
    return cv2.remap(V,((x0+u*(x1-x0))*2).astype(np.float32),((y0+v*(y1-y0))*2).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)*np.array(cor,np.float32)
def deserto():
    kx=np.array([0,104,240,380,600,740,900,1080,1290,1420,1704.]); kb=np.array([430,408,336,266,236,208,200,126,122,172,250.])
    an=np.array(json.load(open(W+'work/borders.json'))['reg']['anauroch']); k=int(np.argmax(an[:,0]==max(q[0] for q in an if q[1]<106 and q[0]<1324))); lo=an[:k+1]; X=np.arange(100,1322); sb_=np.full(len(X),9e9)
    for x_,y_ in lo: 
        i_=int(round(x_))-100
        for d in(-1,0,1):
            if 0<=i_+d<len(X): sb_[i_+d]=min(sb_[i_+d],y_)
    bad=sb_>1e8; sb_[bad]=np.interp(X[bad],X[~bad],sb_[~bad]); r_=np.array([sb_[max(0,q-26):q+27].min() for q in range(len(X))]); kk=np.exp(-.5*(np.arange(-40,41)/13.)**2); kk/=kk.sum(); sm=np.convolve(np.pad(r_,40,mode='edge'),kk,'valid')-5
    stk_x=[100,200,320,520,640,705,790,960,1130,1255,1310]; stk=[300,262,232,186,150,140,130,102,84,82,86]
    out=np.broadcast_to(np.array([88,158,214],np.float32),(h,w,3))*(.86+.2*cv2.resize(noise(h//8,w//8,60,91,3),(w,h))[...,None]); K=1.6; A0,A1=340.,1290.; per=A1-A0
    for off,desl,sh in((7,150,.84),(6,-430,.85),(5,700,.86),(4,-300,.88),(3,420,.91),(2,-620,.94),(1,250,.97),(0,-140,1.)):
        t=(xx/S+desl)/K; sx=A0+per-np.abs((t%(2*per))-per); sb=np.interp(sx,X,sm); st=np.interp(sx,stk_x,stk)+6
        B_=np.interp(xx/S,kx,kb)+18-off*66-off*7*np.sin(xx/S/170.+off); sy=sb-(B_-yy/S)/K; al=np.clip((sy-st)/9,0,1)*np.clip((sb+1-sy)/3 if off else 1,0,1)
        c=cv2.remap(V,(sx*2).astype(np.float32),(np.clip(sy,st,sb)*2).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)*sh
        out=out*(1-al[...,None])+c*al[...,None]
    return out
P1=[ # (imagem, poligono de influencia 1x)
 (deserto(),[(-80,-80),(1460,-80),(1420,190),(1080,220),(700,330),(300,430),(120,440),(-80,440)]),
 (patch((800,362,985,545),(1380,-60,1690,262),cor=(1.25,1.02,.78)),[(1430,-80),(1800,-80),(1800,235),(1560,240),(1400,170)]),
 (patch((1310,232,1530,500),(1500,236,1912,860)),[(1500,250),(1800,235),(1800,830),(1500,830)]),
 (patch((1090,338,1262,540),(1320,796,1614,1142)),[(1290,850),(1800,830),(1800,1230),(1190,1230),(1200,960)]),
 (patch((580,425,1000,566),(520,968,1200,1186)),[(420,1000),(1220,1000),(1220,1230),(420,1230)]),
 (patch((178,350,345,468),(-10,852,400,1140)),[(-80,860),(300,860),(420,1000),(420,1230),(-80,1230)]),
 (patch((292,530,383,850),(-20,396,116,880)),[(-80,430),(200,430),(200,860),(-80,860)])]
num=np.zeros((h,w,3),np.float32); den=np.full((h,w,1),1e-4,np.float32)
for im_,pl in P1:
    m=pm(np.array(pl)*S); m=cv2.resize(blur(cv2.resize(m,(w//8,h//8),interpolation=cv2.INTER_AREA),7),(w,h))[...,None]**1.5; num+=im_*m; den+=m
viz=num/den
# mesas do deserto do proprio mapa-modelo, agora na borda de Anauroch
def mesa_orig(pts,s=1.): 
    c,m=take(B,np.array(pts)*2.,feather=7); return c,m
for pts in([(140,178),(150,160),(190,145),(212,146),(232,170),(236,182)],[(246,172),(250,154),(278,152),(282,172)],[(736,102),(742,84),(756,64),(772,66),(812,78),(846,82),(850,96),(800,103)],[(1040,66),(1048,54),(1070,38),(1090,42),(1104,60),(1100,66)]):
    q=np.array(pts,float); c,m=mesa_orig(pts); X0,Y0=(np.floor((q*2).min(0))-6+OXY*2).astype(int); hh,ww=m.shape; ya,xa=max(0,Y0),max(0,X0); t=viz[ya:ya+hh,xa:xa+ww]; k=m[:t.shape[0],:t.shape[1],None]*.9; t[:]=t*(1-k)+c[:t.shape[0],:t.shape[1]]*k
Lz=viz.mean(2,keepdims=True); viz=(Lz+(viz-Lz)*.70)*np.array([1.02,.95,.92],np.float32)
# ---------------- arte do usuario por cima
base=np.zeros((h,w,3),np.float32); ox,oy=OXY*S; base[oy:oy+2048,ox:ox+3072]=B
ST=T(C1['stone']); CO=T(C1['chifres_o']); CL=T(C1['chifres_l'])
mS=pm(ST); mC=np.maximum(pm(CO),pm(CL)); mA=np.maximum(mS,mC); mAe=np.clip(blur(cv2.erode(mA,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))),5)*1.5-.35,0,1)
# fecha o vao do rio
rv=pm([(2*(1030+84),2*(880+56)),(2*(1062+84),2*(890+56)),(2*(1086+84),2*(948+56)),(2*(1082+84),2*(1000+56)),(2*(1068+84),2*(1000+56)),(2*(1050+84),2*(940+56))],3); mAe=np.maximum(mAe,rv*np.clip(((1000+56)*2-yy)/60,0,1))
cena=viz*(1-mAe[...,None])+base*mAe[...,None]
# ---------------- trilhas de terra (novas ligacoes)
NOS=json.load(open(W+'work/rotas.json')) if False else None
R1={ # coordenadas do original 1x ; pintada = segue estrada/trilha do mapa-modelo
 '0-1':[(1160,336),(1132,350),(1102,369),(1068,383),(1050,402),(1036,424),(1012,436),(985,440)],
 '1-2':[(985,443),(1000,452),(985,468),(958,479),(920,477),(884,477),(852,492),(838,518),(806,540),(801,566),(816,592),(840,612),(848,627),(872,622)],
 '1-3':[(985,442),(1024,448),(1050,462),(1062,482),(1098,500),(1112,520),(1150,533),(1163,555),(1150,575),(1138,590),(1140,615),(1165,644),(1210,652),(1262,650)],
 '2-4':[(945,646),(915,674),(890,704),(862,738),(832,770),(808,797),(838,794),(872,806),(910,822),(958,820)],
 '3-4':[(1262,662),(1240,684),(1196,692),(1146,706),(1100,720),(1066,742),(1040,772),(1018,798)],
 '4-5':[(958,820),(910,822),(872,806),(838,794),(806,798),(766,796),(728,784),(706,758),(694,726),(690,704)],
 '5-6':[(612,650),(586,630),(576,606),(588,566),(598,524),(612,504),(650,490),(700,472),(713,446),(716,414),(744,394),(757,374)],
 '5-7':[(662,702),(658,734),(650,764),(638,782),(616,802),(606,820)],
 '6-8':[(730,366),(698,384),(660,396),(624,408),(592,406)],
 '7-8':[(500,826),(470,808),(436,800),(402,784),(430,758),(488,738),(472,706),(480,676),(500,634),(522,588),(514,548),(482,520),(458,494),(462,466),(494,448),(544,440),(580,424),(594,408)],
 '8-9':[(424,436),(406,470),(398,512),(386,556),(366,600),(350,634)],
 '9-10':[(140,596),(108,566),(90,530),(100,498),(120,478)],
 '10-11':[(160,472),(186,494),(216,516),(250,526)],
 '10-12':[(158,440),(182,410),(214,388),(246,372),(276,356)],
 '11-12':[(276,462),(252,438),(256,404),(280,376),(302,356)],
 '12-13':[(352,306),(382,270),(414,238),(448,212),(490,198),(534,198),(566,208),(574,238),(596,262),(626,270)]}
PINT={'0-1':(0,5),'1-2':(1,13),'1-3':(1,9),'5-6':(2,11),'7-8':(0,7)}  # trechos ja pintados
novo=[]
for k,p in R1.items():
    if k in PINT:
        a,b_=PINT[k]; 
        if a>0: novo.append(p[:a+1])
        if b_<len(p)-1: novo.append(p[b_:])
    else: novo.append(p)
novo=[T(spline(p)) for p in novo]; oc=np.ones((h,w),np.float32)
e1=lines((h,w),novo,13,2); e2=lines((h,w),novo,8.5,2); n=noise(h,w,14,77,3); n2=noise(h,w,60,78,3)
k=(blur(e1,2.2)*(.30+.35*n))[...,None]; cena=cena*(1-k)+cena*np.array([.50,.60,.68],np.float32)*k
k=(blur(e2,1.4)*np.clip(.35+.9*(n-.25)+.25*(n2-.5),.12,.86))[...,None]; cena=cena*(1-k)+np.array([146,194,228],np.float32)*k
# ---------------- marcos pintados na base (centro-x, base-y, escala) em 1x original
MK={'black-crater':(948,464,.94),'gnoll-pass':(548,900,.86),'startop-peak':(124,482,.84),'portal-netherese':(296,548,.90),'wyvernwatch':(324,372,.74),'covil-grinnsira':(700,292,.80)}
for q in('startop-peak','wyvernwatch','portal-netherese','black-crater','gnoll-pass','covil-grinnsira'):
    p=cv2.imread(W+f'work/m-{q}.png',-1); X,Y,s=MK[q]; p=p.astype(np.float32); a=p[...,3:]/255; pc=np.dstack([p[...,:3]*a,a]); pc=cv2.resize(pc,(int(p.shape[1]*s),int(p.shape[0]*s)),interpolation=cv2.INTER_AREA); hh,ww=pc.shape[:2]; X0=int((X+84)*2-ww/2); Y0=int((Y+56)*2-hh); t=cena[Y0:Y0+hh,X0:X0+ww]; t[:]=t*(1-pc[...,3:])+pc[...,:3]
for x_,y_,z_,f_ in((508,902,.62,0),(528,908,.52,1),(496,898,.5,1)):
    q_=take(B,RID,scale=z_,flip=bool(f_),feather=1.6); put(cena,q_,(x_+84)*2,(y_+56)*2,anchor='b')
# trilha/estrada que sai do portao de Castle Crag para o sul
r=T(spline([(539,896),(531,903),(520,908),(510,914)])); 
# ---------------- luz: entardecer sutil (oeste dourado, leste mais frio), foco
L=cena.mean(2,keepdims=True); gx=np.clip((xx/w-.12)/.85,0,1)[...,None]; tomO=np.array([.93,1.0,1.05],np.float32); tomL=np.array([1.04,.99,.965],np.float32); cena=cena*(tomO*(1-gx)+tomL*gx)
c1=cena/255; c1=np.clip(c1,0,1); c1=c1+(c1*c1*(3-2*c1)-c1)*.16; cena=c1*255
# clarao do covil e do portal no terreno
def glow(X,Y,rx,ry,col,k):
    global cena
    X,Y=(X+84)*2,(Y+56)*2; x0,x1,y0,y1=[int(v) for v in(max(0,X-3*rx),min(w,X+3*rx),max(0,Y-3*ry),min(h,Y+3*ry))]; g=np.exp(-(((xx[y0:y1,x0:x1]-X)/rx)**2+((yy[y0:y1,x0:x1]-Y)/ry)**2))*k; c=cena[y0:y1,x0:x1]; cena[y0:y1,x0:x1]=255-(255-c)*(1-g[...,None]*np.array(col,np.float32)/255)
glow(700,284,190,60,(16,60,225),.20); glow(296,512,150,95,(255,150,40),.16)
# sombra de nuvens leve dentro da regiao
nv=noise(h//8,w//8,90,5,3); nv=cv2.resize(np.clip((nv-.56)*3,0,1),(w,h)); nv=blur(cv2.resize(nv,(w//4,h//4)),6); nv=cv2.resize(nv,(w,h))[...,None]; cena*=1-nv*np.array([.10,.13,.15],np.float32)
# pingos vermelhos soltos (resto de letra)
sx0,sy0=int((812+84)*2),int((640+56)*2); z=cena[sy0:sy0+50,sx0:sx0+44].clip(0,255).astype(np.uint8); mk=(((z[...,2].astype(int)-z[...,1])>70)&(z[...,1]<150)).astype(np.uint8)*255; mk=cv2.dilate(mk,np.ones((9,9),np.uint8)); cena[sy0:sy0+50,sx0:sx0+44]=cv2.inpaint(z,mk,5,cv2.INPAINT_TELEA)
cena=cena.clip(0,255)
FW,FH=3072,2048; f=FW/w
np.save(W+'work/geo.npy',np.array([84,56,CW,CH],float))
cv2.imwrite(W+'work/base_final.png',cv2.resize(cena,(FW,FH),interpolation=cv2.INTER_AREA).astype(np.uint8))
rec=np.zeros((h,w),np.float32)
for q in('gnoll-pass','covil-grinnsira','wyvernwatch'):
    p=cv2.imread(W+f'work/m-{q}.png',-1)[...,3].astype(np.float32)/255; X,Y,s=MK[q]; p=cv2.resize(p,(int(p.shape[1]*s),int(p.shape[0]*s)),interpolation=cv2.INTER_AREA); hh,ww=p.shape; X0=int((X+84)*2-ww/2); Y0=int((Y+56)*2-hh); rec[Y0:Y0+hh,X0:X0+ww]=np.maximum(rec[Y0:Y0+hh,X0:X0+ww],np.clip((p-.45)/.5,0,1))
cv2.imwrite(W+'work/recorte.png',(cv2.resize(rec,(FW,FH),interpolation=cv2.INTER_AREA)*255).astype(np.uint8))
json.dump({'R1':R1,'PINT':{k:list(v) for k,v in PINT.items()},'MK':MK},open(W+'work/plano.json','w'))
