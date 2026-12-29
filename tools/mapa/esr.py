import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2,sys,time
D='/tmp/claude-0/s/466473674924/scratchpad/mapa/dl/'
class RDB(nn.Module):
    def __init__(s,nf=64,gc=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(nf+i*gc,gc if i<4 else nf,3,1,1))
    def forward(s,x):
        l=[x]
        for i in range(4): l.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(l,1)),0.2,inplace=True))
        return s.conv5(torch.cat(l,1))*0.2+x
class RRDB(nn.Module):
    def __init__(s):
        super().__init__(); s.rdb1=RDB();s.rdb2=RDB();s.rdb3=RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*0.2+x
class Net(nn.Module):
    def __init__(s,nb):
        super().__init__()
        s.conv_first=nn.Conv2d(3,64,3,1,1); s.body=nn.Sequential(*[RRDB() for _ in range(nb)])
        for n in('conv_body','conv_up1','conv_up2','conv_hr'): setattr(s,n,nn.Conv2d(64,64,3,1,1))
        s.conv_last=nn.Conv2d(64,3,3,1,1)
    def forward(s,x):
        f=s.conv_first(x); f=f+s.conv_body(s.body(f)); r=lambda t:F.leaky_relu(t,0.2,inplace=True)
        f=r(s.conv_up1(F.interpolate(f,scale_factor=2))); f=r(s.conv_up2(F.interpolate(f,scale_factor=2)))
        return s.conv_last(r(s.conv_hr(f)))
def load(kind='photo'):
    fn,nb=('RealESRGAN_x4plus.pth',23) if kind=='photo' else ('RealESRGAN_x4plus_anime_6B.pth',6)
    n=Net(nb); n.load_state_dict(torch.load(D+fn,map_location='cpu',weights_only=True)['params_ema']); return n.eval()
def up(net,img,tile=256,pad=16):
    h,w=img.shape[:2]; out=np.zeros((h*4,w*4,3),np.float32)
    im=cv2.copyMakeBorder(img,pad,pad,pad,pad,cv2.BORDER_REFLECT)
    with torch.inference_mode():
        for y in range(0,h,tile):
            for x in range(0,w,tile):
                th,tw=min(tile,h-y),min(tile,w-x)
                t=im[y:y+th+2*pad,x:x+tw+2*pad].astype(np.float32)/255
                o=net(torch.from_numpy(t.transpose(2,0,1))[None].contiguous())[0].numpy().transpose(1,2,0)
                out[y*4:(y+th)*4,x*4:(x+tw)*4]=o[pad*4:(pad+th)*4,pad*4:(pad+tw)*4]
    return (out.clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    kind,src,dst=sys.argv[1:4]; im=cv2.imread(src)
    if len(sys.argv)>4: x0,y0,x1,y1=map(int,sys.argv[4].split(',')); im=im[y0:y1,x0:x1]
    t=time.time(); o=up(load(kind),im); cv2.imwrite(dst,o); print(kind,im.shape,round(time.time()-t,1),'s')
