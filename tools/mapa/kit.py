import cv2,numpy as np
def poly(shape,pts,s=1): return cv2.fillPoly(np.zeros(shape[:2],np.uint8),[np.int32(np.round(np.array(pts,float)*s))],255)
def take(src,pts,flip=False,scale=1.,feather=1.,sy=None,rot=0,pad=6):
    """recorta poligono -> (rgb float, alpha float, ancora=centro-base)"""
    p=np.array(pts,float); x0,y0=np.floor(p.min(0)).astype(int)-pad; x1,y1=np.ceil(p.max(0)).astype(int)+pad
    H,W=src.shape[:2]; xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x1),min(H,y1)
    c=src[ya:yb,xa:xb].astype(np.float32); m=poly(c.shape,p-[xa,ya]).astype(np.float32)/255
    if feather: m=cv2.GaussianBlur(m,(0,0),feather)
    if flip: c=c[:,::-1].copy(); m=m[:,::-1].copy()
    sy=sy or scale
    if scale!=1 or sy!=1:
        sz=(max(1,round(c.shape[1]*scale)),max(1,round(c.shape[0]*sy))); I=cv2.INTER_AREA if scale<1 else cv2.INTER_CUBIC
        c=cv2.resize(c,sz,interpolation=I).clip(0,255); m=cv2.resize(m,sz,interpolation=cv2.INTER_LINEAR if scale>=1 else cv2.INTER_AREA)
    if rot:
        h,w=m.shape; M=cv2.getRotationMatrix2D((w/2,h/2),rot,1); q=int(max(h,w)*.25); M[:,2]+=q
        c=cv2.warpAffine(c,M,(w+2*q,h+2*q),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255); m=cv2.warpAffine(m,M,(w+2*q,h+2*q))
    return c,m
def put(dst,spr,cx,cy,anchor='c',alpha=1.,poisson=False,mode=cv2.NORMAL_CLONE):
    c,m=spr; h,w=m.shape; x=int(round(cx-w/2)); y=int(round(cy-(h/2 if anchor=='c' else h)))
    H,W=dst.shape[:2]; xa,ya,xb,yb=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if xb<=xa or yb<=ya: return dst
    c=c[ya-y:yb-y,xa-x:xb-x]; m=(m[ya-y:yb-y,xa-x:xb-x]*alpha)[...,None]; d=dst[ya:yb,xa:xb]
    if poisson:
        G=16; ya2,xa2,yb2,xb2=max(0,ya-G),max(0,xa-G),min(H,yb+G),min(W,xb+G)
        dd=np.clip(dst[ya2:yb2,xa2:xb2],0,255).astype(np.uint8).copy(order='C'); bm=np.zeros(dd.shape[:2],np.uint8); cc=np.zeros_like(dd)
        oy,ox=ya-ya2,xa-xa2; bm[oy:oy+yb-ya,ox:ox+xb-xa]=(m[...,0]>.5*alpha).astype(np.uint8)*255; cc[oy:oy+yb-ya,ox:ox+xb-xa]=np.clip(c,0,255).astype(np.uint8)
        bm[:3]=bm[-3:]=0; bm[:,:3]=bm[:,-3:]=0; bx,by,bw,bh=cv2.boundingRect(bm)
        r=cv2.seamlessClone(cc,dd,bm.copy(),(bx+bw//2,by+bh//2),mode).astype(np.float32)
        k=cv2.GaussianBlur(cv2.erode(bm,np.ones((3,3),np.uint8)).astype(np.float32)/255,(0,0),1.5)[...,None]*alpha
        t=dst[ya2:yb2,xa2:xb2]; dst[ya2:yb2,xa2:xb2]=t*(1-k)+r*k
    else: dst[ya:yb,xa:xb]=d*(1-m)+c*m
    return dst
def spline(P,n=24,closed=False):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=Q[i-1:i+3]
        # catmull-rom centripeta simplificada
        o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t**2+(-a+3*b-3*c+d)*t**3))
    o.append(P[-1:]); return np.vstack(o)
def resamp(p,step):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s=np.arange(0,d[-1]+1e-6,step); return np.stack([np.interp(s,d,p[:,i]) for i in(0,1)],1)
def bezier(p):
    """catmull-rom -> path svg cubico"""
    P=np.array(p,float); Q=np.vstack([P[0],P,P[-1]]); s=f"M{P[0][0]:.0f} {P[0][1]:.0f}"
    for i in range(1,len(Q)-2):
        a=Q[i]+(Q[i+1]-Q[i-1])/6; b=Q[i+1]-(Q[i+2]-Q[i])/6; s+=" C"+" ".join(f"{v[0]:.0f} {v[1]:.0f}" for v in(a,b,Q[i+1]))
    return s
def lines(shape,paths,width,S=4):
    m=np.zeros((shape[0]*S,shape[1]*S),np.uint8)
    for p in paths: cv2.polylines(m,[np.int32(np.array(p)*S+S/2)],False,255,max(1,int(round(width*S))),cv2.LINE_AA)
    return cv2.resize(m,(shape[1],shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def mix(d,col,a): return d*(1-a[...,None])+np.array(col,np.float32)*a[...,None]
