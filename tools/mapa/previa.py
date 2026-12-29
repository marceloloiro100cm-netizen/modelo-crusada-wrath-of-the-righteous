import json,cv2,numpy as np,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
W='/tmp/claude-0/s/466473674924/scratchpad/mapa/'; A='/home/user/cruzada/'
def font(n):
    f=TTFont(A+f'assets/fonts/{n}.woff2'); f.flavor=None; f.save(W+f'work/{n}.ttf'); return W+f'work/{n}.ttf'
CZ=font('cinzel-var'); AL=font('alegreya-italic-var')
def F(p,s,w=700):
    f=ImageFont.truetype(p,s); 
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f
J=json.load(open(A+'docs/mapa-stonelands.json')); w,h=J['base']['w'],J['base']['h']
b=Image.open(A+J['base']['src']).convert('RGBA'); s=Image.open(A+J['base']['sombra']).convert('RGBA'); im=Image.alpha_composite(b,s)
def bez(d):
    n=[float(v) for v in re.findall(r'-?\d+\.?\d*',d)]; P=np.array(n).reshape(-1,2); o=[P[0]]; i=1
    while i+2<len(P)+0:
        a,b_,c,e=o[-1],P[i],P[i+1],P[i+2]; t=np.linspace(0,1,24)[1:,None]; o+=list((1-t)**3*a+3*t*(1-t)**2*b_+3*t*t*(1-t)*c+t**3*e); i+=3
    return np.array(o)
ov=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(ov)
for e in J['estradas']:
    p=bez(e['d']); D=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; q=np.arange(0,D[-1],1.); p=np.stack([np.interp(q,D,p[:,0]),np.interp(q,D,p[:,1])],1)
    for i in range(0,len(p),34):
        z=[tuple(v) for v in p[i:i+20]]
        if len(z)>2: d.line(z,fill=(40,18,8,190),width=13,joint='curve'); d.line(z,fill=(255,226,150,255),width=7,joint='curve')
def tx(t,x,y,f,fill,st=(24,12,20,235),sw=5,ang=0,sp=0):
    W_=sum(f.getlength(c)+sp for c in t)-sp if sp else f.getlength(t); H_=f.size*2; L=Image.new('RGBA',(int(W_+60),int(H_))); k=ImageDraw.Draw(L)
    if sp:
        cx=30
        for c in t: k.text((cx,H_/2),c,font=f,fill=fill,anchor='lm',stroke_width=sw,stroke_fill=st); cx+=f.getlength(c)+sp
    else: k.text(((W_+60)/2,H_/2),t,font=f,fill=fill,anchor='mm',stroke_width=sw,stroke_fill=st)
    L=L.rotate(-ang,expand=True,resample=Image.BICUBIC); ov.alpha_composite(L,(max(0,int(x-L.width/2)),max(0,int(y-L.height/2))))
for r in J['rotulos']:
    c={'agua':(170,215,255,235),'estrada':(255,214,190,235),'terra':(255,240,210,225),'sombra':(206,196,232,215)}[r['tipo']]; tx(r['texto'],r['x']*w/100,r['y']*h/100,F(AL,int(r['tamanho']*1.55),600),c,sw=3,ang=r['angulo'],sp=r['tamanho']*.12 if r['tamanho']>30 else 0,st=(20,12,30,190))
for r in J['bloqueadas']:
    if r['id']!='anauroch': tx(r['nome'],r['x']*w/100,r['y']*h/100,F(AL,66,600),(206,196,232,215),sw=3,ang=r['angulo'],sp=7,st=(16,10,36,190))
for n in J['nos']:
    x=n['x']*w/100; y=n['y']*h/100; a=n['area']; Y=y+n['rotuloDy']+22; c=(255,196,120,255) if n['chefe'] else (255,240,206,255); tx(n['nome'],x,Y,F(CZ,40 if not n['chefe'] else 44,800),c,sw=6)
im=Image.alpha_composite(im,ov).convert('RGB'); im.save(W+'previa-stonelands.png'); im.resize((1280,853),Image.LANCZOS).save(W+'previa-1280.jpg',quality=92); im.resize((1920,1280),Image.LANCZOS).save(W+'work/p1920.jpg',quality=92)
m=Image.alpha_composite(Image.open(A+'assets/map/cormyr.webp').convert('RGBA'),Image.open(A+'assets/map/cormyr-sombra.webp').convert('RGBA')).convert('RGB'); m.save(W+'previa-cormyr.png'); m.resize((1280,955),Image.LANCZOS).save(W+'work/pm.jpg',quality=92)
