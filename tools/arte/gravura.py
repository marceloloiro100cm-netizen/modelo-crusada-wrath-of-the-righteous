"""Trata uma ilustração como gravura de livro antigo: hachura que segue a luz, contorno a tinta, cor lavada sobre papel.
Uso: python3 tools/arte/gravura.py cor|viva|tinta entrada.webp saida.webp (viva: guarda o brilho, como na pedra netherese)"""
import sys,numpy as np
from PIL import Image,ImageFilter
def ruido(h,w,p,s):
    r=np.random.default_rng(s);g=Image.fromarray((r.random((h//p+3,w//p+3))*255).astype(np.uint8));return np.asarray(g.resize((w+p,h+p),Image.BICUBIC).crop((0,0,w,h))).astype(np.float32)/255
def bl(a,r):return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
def gravura(im, cor=1.0, esc=2, passo=5.2, alvo=.6, sat=.62):
    """cor=1: gravura colorida e envelhecida; cor=0: só tinta sobre papel"""
    im=im.convert('RGB');W,H=im.size;im=im.resize((W*esc,H*esc),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255;h,w=a.shape[:2]
    l=a@np.array([.3,.59,.11],np.float32);l=np.clip((l-np.percentile(l,1))/(np.percentile(l,99)-np.percentile(l,1)),0,1);m=float(l.mean());l=l**(np.log(alvo)/np.log(max(.05,min(.95,m))));s=bl(l,2*esc)
    gx=np.gradient(bl(l,6*esc),axis=1);gy=np.gradient(bl(l,6*esc),axis=0)
    Y,X=np.mgrid[0:h,0:w].astype(np.float32);ond=(ruido(h,w,140*esc//2,1)-.5)*26*esc+(ruido(h,w,30*esc,2)-.5)*5*esc
    tinta=np.zeros((h,w),np.float32);p=passo*esc
    for ang,lim,f in[(-28,.86,1),(34,.56,.95),(-78,.33,.9),(4,.17,.9)]:
        t=np.deg2rad(ang);u=(-X*np.sin(t)+Y*np.cos(t)+ond)/p;d=np.abs(u-np.round(u))*2
        gros=np.clip((lim-s)/lim,0,1)**.75*.62;tr=np.clip((gros-d)*3.2+.5,0,1)*(gros>.03);q=.72+.5*ruido(h,w,9*esc,int(ang)+99);tinta=np.maximum(tinta,tr*f*np.clip(q,0,1))
    b1,b2=bl(l,1.1*esc),bl(l,2.6*esc);borda=np.clip((b2-b1)*13-.28,0,1);tinta=np.maximum(tinta,borda)
    y=np.array([[.92,.80,.58]],np.float32);pap=np.array([238,222,186],np.float32)/255*(.95+.08*ruido(h,w,70*esc,5)+.03*ruido(h,w,3,6))[...,None]
    cinza=l[...,None];c=cinza+(a-cinza)*sat;c=c*.72+.28;q=min(1,max(0,(sat-.62)*1.6));c=c*(np.array([1.04,.98,.86],np.float32)*(1-q)+q);pap=pap*(1-q*.75)+q*.75;cel=bl_rgb(c,3*esc);fundo=pap*(1-cor)+np.clip(pap*cel*1.16,0,1)*cor
    k=np.array([44,28,34],np.float32)/255;o=fundo*(1-tinta[...,None]*.86)+k*tinta[...,None]*.86
    vy=np.clip(1-((X/w-.5)**2+(Y/h-.5)**2)*.55,0,1)[...,None];return Image.fromarray((np.clip(o*vy,0,1)*255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
def bl_rgb(a,r):return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
if __name__ == '__main__':
    modo, ent, sai = sys.argv[1:4]; gravura(Image.open(ent), 0.0 if modo == 'tinta' else 1.0, sat=1.35 if modo == 'viva' else .62, alvo=.42 if modo == 'viva' else .6).save(sai, quality=80, method=6)
