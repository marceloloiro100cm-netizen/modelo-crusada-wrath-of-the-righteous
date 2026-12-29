import sys; sys.path.insert(0,'/tmp/claude-0/s/466473674924/scratchpad/mapa/py')
from esr import *
class VGG(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__(); b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc): b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b.append(nn.Conv2d(nf,3*up*up,3,1,1)); s.body=nn.ModuleList(b); s.up=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body: o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
def gen(dn):
    a=torch.load(D+'realesr-general-x4v3.pth',map_location='cpu',weights_only=True)['params']; b=torch.load(D+'realesr-general-wdn-x4v3.pth',map_location='cpu',weights_only=True)['params']
    n=VGG(); n.load_state_dict({k:a[k]*dn+b[k]*(1-dn) for k in a}); return n.eval()
class Net2(Net):
    def __init__(s): super().__init__(23); s.conv_first=nn.Conv2d(12,64,3,1,1)
    def forward(s,x): return super().forward(F.pixel_unshuffle(x,2))
def x2():
    n=Net2(); n.load_state_dict(torch.load(D+'RealESRGAN_x2plus.pth',map_location='cpu',weights_only=True)['params_ema']); return n.eval()
def up2(net,img,tile=256,pad=16):
    h,w=img.shape[:2]; out=np.zeros((h*2,w*2,3),np.float32)
    im=cv2.copyMakeBorder(img,pad,pad+8,pad,pad+8,cv2.BORDER_REFLECT)
    with torch.inference_mode():
        for y in range(0,h,tile):
            for x in range(0,w,tile):
                th,tw=min(tile,h-y),min(tile,w-x); H=(th+2*pad+1)//2*2; Wd=(tw+2*pad+1)//2*2
                t=im[y:y+H,x:x+Wd].astype(np.float32)/255
                o=net(torch.from_numpy(t.transpose(2,0,1))[None].contiguous())[0].numpy().transpose(1,2,0)
                out[y*2:(y+th)*2,x*2:(x+tw)*2]=o[pad*2:(pad+th)*2,pad*2:(pad+tw)*2]
    return (out.clip(0,1)*255+.5).astype(np.uint8)
