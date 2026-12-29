import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from kit import *; import limpa
W=limpa.W; O=cv2.imread(W+'stonelands-modelo.png').astype(np.float32); im=cv2.imread(W+'work/limpo1b.png')
# --- LaMa extra: roxo nas margens do rio, pontos soltos
f=im.astype(int); b,g,r=f[...,0],f[...,1],f[...,2]; H,WW=im.shape[:2]
m=np.zeros((H,WW),np.uint8)
for x0,y0,x1,y1 in((585,862,616,882),(784,855,812,880)):
    m[y0:y1,x0:x1]=(((r>g+60)|((b>g+20)&(r>150)))[y0:y1,x0:x1]*255).astype(np.uint8)
m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
cv2.polylines(m,[np.int32([(1024,896),(1034,905),(1044,917),(1053,932),(1060,947)])],False,255,11); cv2.polylines(m,[np.int32([(1057,907),(1066,922),(1075,937),(1081,950)])],False,255,10)
wm=np.zeros_like(m); cv2.polylines(wm,[np.int32([(1030,892),(1044,903),(1054,918),(1063,933),(1068,950)])],False,255,8); m[wm>0]=0
im=limpa.run(im,m,(840,640,1224,1024)); im=limpa.run(im,m,(500,640,884,1024))
d=im.astype(np.float32); S=limpa.lama and d.copy()
P=lambda *a,**k:put(d,*a,**k)
# --- Teerac: chao atras da borda da cratera, ombro do castelo
P(take(O,[(548,262),(600,256),(638,262),(640,300),(604,316),(560,318),(544,300)],flip=True,feather=4),425,283,poisson=True)
P(take(O,[(80,505),(150,490),(200,500),(196,545),(150,556),(90,548)],feather=4),398,246,poisson=True)
P(take(O,[(505,305),(506,300),(530,300),(530,306),(528,310),(528,352),(507,352)],flip=True,scale=.86,feather=.8),466,323)
# --- Griffon Hill: lado esquerdo do templo (torre esguia + arvores)
P(take(O,[(868,228),(884,250),(884,292),(862,290),(866,250)],flip=True,feather=2.5),784,258,poisson=True)
P(take(O,[(838,262),(846,262),(847,287),(838,287)],scale=1.05,sy=1.55,feather=.7),801,254)
P(take(O,[(868,285),(874,283),(906,287),(908,312),(880,312)],flip=True,feather=2),783,297,poisson=True)
P(take(O,[(880,290),(893,286),(906,296),(904,306),(896,311),(882,304)],feather=1),772,292)
P(take(d.copy(),[(738,226),(764,226),(764,284),(738,284)],feather=2.6),783,254)
# --- Downshield: chao, rocha e arvore (a trilha volta depois)
P(take(O,[(700,505),(750,500),(792,505),(790,530),(770,540),(724,540),(700,528)],flip=True,scale=.85,feather=3),620,560,poisson=True)
P(take(O,[(664,502),(684,498),(706,506),(704,532),(690,540),(668,530)],feather=2.5),645,600,poisson=True)
P(take(O,[(80,505),(150,490),(200,500),(196,545),(150,556),(90,548)],flip=True,scale=.8,feather=4),556,585,poisson=True)
# --- Rowanmantle: rochas
P(take(O,[(892,108),(925,98),(948,110),(975,140),(986,158),(930,164),(890,158),(872,140)],flip=True,scale=.62,feather=2.5),1096,150,poisson=True)
P(take(O,[(958,205),(990,198),(1034,206),(1038,226),(1000,232),(955,224)],flip=True,feather=3),1066,192,poisson=True)
# --- Helstallion/Braelbane: rochas soltas
P(take(O,[(800,145),(830,137),(852,148),(850,166),(812,169),(797,160)],feather=3),1092,112,poisson=True)
P(take(O,[(378,562),(396,556),(412,572),(408,586),(376,584),(364,574)],flip=True,feather=3),300,560,poisson=True)
P(take(O,[(415,480),(432,474),(450,484),(448,500),(424,506),(412,496)],feather=2.5),238,565,poisson=True)
# --- Hammerfalling: encosta rochosa
A=[(1120,500),(1140,480),(1180,455),(1205,449),(1206,498),(1188,506),(1176,512),(1146,506)]
P(take(O,A,feather=6),1262,500); P(take(O,A,scale=.9,feather=6),1318,466)
P(take(O,A,flip=False,scale=.75,feather=5),1230,460)
# --- Picos: encosta
P(take(O,[(1300,400),(1330,360),(1370,330),(1400,318),(1392,350),(1352,392),(1320,420)],feather=5),1418,408,poisson=True)
P(take(O,[(1300,400),(1330,360),(1370,330),(1400,318),(1392,350),(1352,392),(1320,420)],feather=5,scale=.8),1440,388,poisson=True)
# --- Chifres da Tempestade: montanhas sobre a faixa de nevoa
mA=[(300,948),(322,905),(352,890),(364,886),(376,896),(384,914),(385,936),(372,954),(330,956)]
mB=[(912,925),(938,900),(968,880),(984,893),(1004,912),(1010,934),(985,934),(930,936)]
mC=[(868,952),(900,930),(934,918),(950,926),(958,948),(950,960),(900,962)]
mD=[(382,888),(410,862),(441,850),(454,862),(480,886),(486,900),(440,900)]
def mont(p,x,y,s,fl,a=.95):
    c,m=take(O,p,flip=fl,scale=s,feather=2.2); h=m.shape[0]; yy=np.linspace(0,1,h)[:,None]
    m=m*np.clip((1.02-yy)/.42,0,1)**.8; put(d,(c,m),x,y,alpha=a)
for q in((mD,756,912,.8,True),(mA,430,922,.95,False),(mB,520,918,1.0,False),(mD,610,918,.92,True),(mC,562,936,.85,False),(mB,690,918,.9,True),(mA,785,922,.8,False),(mC,655,938,.8,True),(mD,836,920,.7,False),(mC,745,940,.8,False),(mA,470,940,.7,True)): mont(*q)
# --- Indesm: casario e pomar
blk=[(1138,802),(1168,796),(1195,797),(1222,800),(1226,824),(1200,833),(1160,836),(1140,826)]
tr=[(866,712),(882,702),(914,704),(926,718),(926,748),(900,756),(872,752)]
P(take(O,[(1176,742),(1196,738),(1240,745),(1246,776),(1210,784),(1180,776)],flip=True,feather=4),1096,765,poisson=True)
P(take(O,tr,feather=4),1086,742,poisson=True)
P(take(O,blk,flip=True,feather=2.5),1090,792)
P(take(O,[(1130,776),(1138,772),(1152,776),(1153,810),(1140,812),(1130,806)] if False else [(1183,776),(1188,772),(1193,776),(1195,806),(1182,806)],feather=1),1049,790)
P(take(O,[(1230,780),(1248,778),(1262,790),(1258,812),(1240,820),(1228,806)],feather=1.6),1128,790)
# --- Everflow: estrada atras da cidade + arvores e casas
prof=lambda p:(lines(d.shape,[p],10.5),lines(d.shape,[p],8.6),lines(d.shape,[p],2.7))
e=spline([(872,481),(884,476.5),(897,475.6),(918,476.5),(942,480),(964,478),(982,470),(995,462),(1006,455),(1016,452)])
a1,a2,a3=prof(e); full=[mix(d,(70,140,225),a1*.8)]; full=mix(mix(full[0],(238,243,253),a2),(4,8,252),a3)
k=np.zeros(d.shape[:2],np.float32); k[440:500,879:1003]=1; k=cv2.GaussianBlur(k,(0,0),2)[...,None]
P(take(O,[(1000,560) if False else (690,470),(740,462),(790,470),(790,492),(740,498),(694,492)],feather=4),950,476,poisson=True)
P(take(O,[(1000,430),(1040,420),(1080,430),(1080,440),(1040,446),(1004,446)] if False else [(80,505),(150,490),(200,500),(196,545),(150,556),(90,548)],scale=.8,feather=4),950,468,poisson=True)
a1,a2,a3=prof(e); full=mix(mix(mix(d,(70,140,225),a1*.8),(238,243,253),a2),(4,8,252),a3); d[:]=d*(1-k)+full*k
P(take(O,[(1018,482),(1034,474),(1056,478),(1058,494),(1040,503),(1022,498)],flip=True,feather=2),944,500,poisson=True)
P(take(O,[(1018,482),(1034,474),(1056,478),(1058,494),(1040,503),(1022,498)],scale=.8,feather=2),900,500,poisson=True)
P(take(O,[(1040,516),(1047,510),(1062,512),(1074,522),(1072,536),(1042,536)],feather=1.2),975,519)
P(take(O,[(1040,516),(1047,510),(1062,512),(1074,522),(1072,536),(1042,536)],flip=True,feather=1.2,scale=.9),893,520)
hs=[(760,570),(778,562),(800,568),(802,584),(782,590),(762,586)]
P(take(O,hs,feather=1.2,scale=.9),928,521); P(take(O,hs,feather=1.2,scale=.8,flip=True),952,526); P(take(O,hs,feather=1.2,scale=.8),1000,518)
P(take(O,[(1064,520),(1084,522),(1106,526),(1106,542),(1082,540),(1064,536)],feather=1.5),915,531) if False else None
# --- trilha de Darkenshield
t=spline([(604,510),(598,524),(594,544),(588,566),(580,590),(568,614),(552,632),(538,642),(524,653)])
k=np.zeros(d.shape[:2],np.float32); k[519:645,515:615]=1; k=cv2.GaussianBlur(k,(0,0),1.5)[...,None]
# limpa resto vermelho
P(take(O,[(80,505),(150,490),(200,500),(196,545),(150,556),(90,548)],scale=.55,feather=4),548,628,poisson=True)
P(take(O,[(80,505),(150,490),(200,500),(196,545),(150,556),(90,548)],scale=.5,flip=True,feather=4),598,540,poisson=True)
R=resamp(t,1.); seg=[R[i:i+4] for i in range(1,len(R)-4,7)]
full=mix(mix(d,(225,238,250),lines(d.shape,[t],5.6)*.95),(20,24,244),lines(d.shape,seg,2.3)); d[:]=d*(1-k)+full*k
# restos de roxo junto ao rio -> tom de areia
z=np.zeros(d.shape[:2],np.uint8); cv2.polylines(z,[np.int32([(1020,892),(1034,904),(1044,917),(1053,932),(1061,948)])],False,255,16); cv2.polylines(z,[np.int32([(1056,905),(1066,922),(1075,937),(1082,951)])],False,255,14)
bb,gg,rr=d[...,0],d[...,1],d[...,2]; pk=np.clip((np.minimum(bb,rr)-gg-4)/22,0,1)*(z>0)*(gg<205); pk=cv2.GaussianBlur(cv2.dilate(pk.astype(np.float32),np.ones((3,3))),(0,0),.8)[...,None]
lum=d.mean(2,keepdims=True); d[:]=d*(1-pk)+(np.array([118,160,205],np.float32)*(lum.clip(90,190)/165))*pk
cv2.imwrite(W+'work/limpo2.png',d.clip(0,255).astype(np.uint8))
