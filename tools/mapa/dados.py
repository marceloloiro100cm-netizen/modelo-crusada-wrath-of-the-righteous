# gera docs/mapa-stonelands.json
import json,numpy as np,cv2,os,sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from kit import bezier,spline
W='/tmp/claude-0/s/466473674924/scratchpad/mapa/'; FW,FH=3072,2048; k=FW/1704.
F=lambda p:(np.array(p,float)+[84,56])*k
pc=lambda x,y:(round((x+84)/1704*100,2),round((y+56)/1136*100,2))
C=json.load(open(W+'work/contorno.json')); PL=json.load(open(W+'work/plano.json'))
def simp(p,e=1.6): p=np.float32(p).reshape(-1,1,2); return cv2.approxPolyDP(p,e,True)[:,0]
def d(p,z=True): return "M"+" L".join(f"{x:.0f} {y:.0f}" for x,y in p)+("Z" if z else "")
# id, slug, nome, no(x,y) 1x, elipse (cx,cy,rx,ry) 1x, rotuloDy (px do mapa), casa, pintado, chefe, sub
N=[(0,'tilverton','Tilverton',(1200,262),(1190,262,172,112),'Rowanmantle',1,0,0,'original'),
(1,'black-crater','Black Crater',(948,404),(948,404,84,56),None,1,0,1,'pintado por nos'),
(2,'everflow','Everflow',(972,575),(972,572,146,76),'Misrim',1,0,1,'original'),
(3,'bottomstone','Bottomstone',(1318,588),(1318,582,150,106),'Hammerfalling',1,0,1,'original'),
(4,'hawkhar','Hawkhar',(985,788),(985,790,132,74),'Indesm',1,1,1,'original'),
(5,'darkenshield','Darkenshield',(655,652),(642,656,108,58),'Downshield',1,0,2,'original'),
(6,'griffon-hill','Griffon Hill',(828,292),(822,300,112,84),'Helstallion',1,0,2,'original'),
(7,'gnoll-pass','Gnoll Pass',(548,838),(548,838,84,64),None,1,0,2,'pintado por nos'),
(8,'teerac','Teerac Citadel',(486,350),(480,355,140,98),'Sorndrake',1,0,2,'original'),
(9,'neidling','Cidadela de Neidling',(225,650),(212,664,168,108),'Braelbane',1,1,2,'original'),
(10,'startop-peak','Startop Peak',(124,424),(124,416,74,66),None,1,0,3,'pintado por nos'),
(11,'portal-netherese','Portal Netherese',(296,492),(296,490,70,60),None,1,0,3,'pintado por nos'),
(12,'wyvernwatch','Wyvernwatch',(324,292),(324,292,74,82),None,1,0,3,'pintado por nos'),
(13,'covil-grinnsira','Covil de Grinnsira',(700,212),(700,212,104,80),None,1,1,3,'pintado por nos')]
nos=[]
for i,sl,no,(x,y),(cx,cy,rx,ry),casa,pint,chefe,sub,ori in N:
    X,Y=pc(x,y); A=pc(cx,cy); nos.append(dict(id=i,slug=sl,nome=no,x=X,y=Y,casa=casa,chefe=bool(chefe),sub=sub,pintado=bool(pint),origem=ori,area=dict(cx=A[0],cy=A[1],rx=round(rx/1704*100,2),ry=round(ry/1136*100,2)),rotuloDy=round((cy+ry-y)*k) if i!=13 else round((88-y)*k),**({'marco':f'assets/map/marco-{sl}.webp'} if casa is None else {})))
est=[]
for q,p in PL['R1'].items():
    a,b=map(int,q.split('-')); pt=PL['PINT'].get(q); L=np.hypot(*np.diff(F(p),axis=0).T).sum(); est.append(dict(de=a,para=b,pintada='toda' if pt==[0,len(p)-1] else 'parte' if pt else 'trilha de terra',comprimento=round(float(L)),d=bezier(F(p))))
st=np.array(C['stone']); co=np.array(C['chifres_o']); cl=np.array(C['chifres_l'])
# sub-regioes: corta o contorno por mascara (escala 1x)
m=np.zeros((1024,1536),np.uint8); cv2.fillPoly(m,[np.int32(st)],255)
c3=spline([(-5,560),(70,560),(150,560),(240,566),(350,560),(385,500),(392,440),(345,398),(338,340),(372,304),(430,272),(470,240),(575,246),(610,300),(690,300),(770,262),(800,200),(828,150),(836,120)],16); s3=np.zeros_like(m); cv2.fillPoly(s3,[np.int32(np.vstack([c3,[(836,-10),(-10,-10),(-10,560)]]))],255)
c1=spline([(912,100),(905,200),(910,300),(878,350),(840,420),(800,500),(775,580),(790,650),(760,720),(752,800),(760,880)],16); s1=np.zeros_like(m); cv2.fillPoly(s1,[np.int32(np.vstack([c1,[(760,1030),(1540,1030),(1540,-5),(912,-5)]]))],255)
def cont(z): c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); return F(simp(max(c,key=cv2.contourArea)[:,0],1.0))
S3=cv2.bitwise_and(m,s3); S1=cv2.bitwise_and(cv2.bitwise_and(m,s1),cv2.bitwise_not(S3)); S2=m-S3-S1
sub=[dict(id=1,nome='Moonsea Ride',nos=[1,2,3,4],d=d(cont(S1))),dict(id=2,nome='Stonebolt Trail',nos=[5,6,7,8,9],d=d(cont(S2))),dict(id=3,nome='Boca do Deserto',nos=[10,11,12,13],d=d(cont(S3)))]
R=lambda t,x,y,a,tam,tipo:dict(texto=t,x=pc(x,y)[0],y=pc(x,y)[1],angulo=a,tamanho=tam,tipo=tipo)
rot=[R('Anauroch',430,50,-9,54,'sombra'),R('Borda do Deserto',470,146,-9,26,'sombra'),R('Marchas dos Goblins',95,215,0,30,'sombra'),R('Mistledale',1330,40,-3,34,'sombra'),R('Charnecas Altas',176,522,0,24,'terra'),R('Chifres da Tempestade',790,952,-2,44,'terra'),R('Rio Immerflow',992,708,-15,22,'agua'),R('Quedas das Estrelas',1448,640,0,20,'agua'),R('Picos Gêmeos de Urlspur',1416,404,-3,24,'terra'),R('Passo de Tilver',1424,160,0,20,'terra'),R('Estrada do Mar da Lua',790,706,-37,22,'estrada'),R('Trilha do Raio de Pedra',668,462,-17,20,'estrada')]
bl=[dict(id='veilstone',nome='Veilstone',x=pc(28,905)[0],y=pc(28,905)[1],angulo=-4,d=d(F([(-84,780),(28,776),(110,808),(118,835),(168,868),(150,905),(60,952),(32,990),(60,1040),(60,1080),(-84,1080)]))),
 dict(id='anauroch',nome='Anauroch',x=pc(430,50)[0],y=pc(430,50)[1],angulo=-9,d=d(F([(-84,-56),(1060,-56),(1060,70),(1012,56),(920,85),(880,108),(805,138),(690,118),(630,167),(515,184),(300,200),(280,245),(180,270),(100,320),(35,350),(-84,380)]))),
 dict(id='elfhold',nome='Elfhold',x=pc(1450,850)[0],y=pc(1450,850)[1],angulo=-8,d=d(F([(1512,685),(1400,730),(1350,762),(1310,808),(1205,850),(1178,885),(1210,935),(1250,1000),(1250,1080),(1620,1080),(1620,685)]))),
 dict(id='volkumburgh',nome='Volkumburgh',x=pc(1560,440)[0],y=pc(1560,440)[1],angulo=-82,d=d(F([(1620,180),(1515,190),(1502,238),(1468,246),(1470,300),(1482,430),(1480,480),(1517,512),(1510,600),(1512,680),(1620,680)]))),
 dict(id='helmlands',nome='Helmlands',x=pc(640,1046)[0],y=pc(640,1046)[1],angulo=0,d=d(F([(70,1002),(300,998),(560,980),(700,992),(1000,980),(1060,950),(1200,942),(1250,1000),(1250,1080),(60,1080)])))]
Bd=json.load(open(W+'work/borders.json'))['reg']; MW,MH=2000,1492; kk=MW/1600.; nm={'stonelands':('Stonelands',1078,238,-14),'veilstone':('Veilstone',450,340,-13),'helmlands':('Helmlands',788,450,-10),'elfhold':('Elfhold',1175,478,-13),'volkumburgh':('Volkumburgh',1430,335,-7),'swordmark':('Swordmark',485,632,76),'ferlin':('Ferlin',203,628,-12),'crownlands':('Crownlands',757,716,-5),'shieldmark':('Shieldmark',1235,728,-11),'horselands':('Horselands',312,975,-11),'costa-do-dragao':('Costa do Dragão',955,1108,-3),'dragonmere':('Dragonmere',1040,958,0),'anauroch':('Anauroch',560,175,-10)}
reg=[]
for q,(no,x,y,a) in nm.items(): reg.append(dict(id=q,nome=no,x=round(x/16,2),y=round(y/11.94,2),angulo=a,cenario=q in('dragonmere','anauroch'),jogavel=q=='stonelands',d=d(simp(np.array(Bd[q])*kk,1.1))))
J=dict(versao=2,obs='d em pixels do mapa (base.w x base.h); x,y,area,rotulos em % do mapa. sombra = overlay do mesmo tamanho.',base=dict(src='assets/map/stonelands.webp',w=FW,h=FH,sombra='assets/map/stonelands-sombra.webp'),capital=0,nos=nos,estradas=est,contorno=d(F(simp(st,.7))),chifres=[d(F(simp(co,.8))),d(F(simp(cl,.8)))],sub=sub,bloqueadas=bl,rotulos=rot,ocupado='assets/map/ocupado.webp',estandartes=dict(aliado='assets/map/estandarte-cormyr.webp',horda='assets/map/estandarte-horda.webp'),mundo=dict(src='assets/map/cormyr.webp',sombra='assets/map/cormyr-sombra.webp',w=MW,h=MH,regioes=reg))
o='/home/user/cruzada/docs/mapa-stonelands.json'; open(o+'.tmp','w').write(json.dumps(J,ensure_ascii=False,indent=1)); os.replace(o+'.tmp',o); print('json',os.path.getsize(o))
