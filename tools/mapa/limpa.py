import cv2,numpy as np,torch,json,sys
W='/tmp/claude-0/s/466473674924/scratchpad/mapa/'
from torch.jit._serialization import load as _jl
lama=_jl(W+'dl/big-lama.pt',map_location='cpu').eval()
def run(img,mask,box,pad=0):
    x0,y0,x1,y1=box; c=img[y0:y1,x0:x1]; m=mask[y0:y1,x0:x1]
    h,w=c.shape[:2]; H,Wd=(h+7)//8*8,(w+7)//8*8
    c2=cv2.copyMakeBorder(c,0,H-h,0,Wd-w,cv2.BORDER_REFLECT); m2=cv2.copyMakeBorder(m,0,H-h,0,Wd-w,cv2.BORDER_REFLECT)
    a=torch.from_numpy(c2[...,::-1].copy().transpose(2,0,1)).float()[None]/255; b=torch.from_numpy((m2>127).astype(np.float32))[None,None]
    with torch.inference_mode(): o=lama(a,b)[0].permute(1,2,0).numpy()[...,::-1]
    o=(o[:h,:w]*255).clip(0,255); k=cv2.GaussianBlur((m>127).astype(np.float32),(0,0),.8)[...,None]; k=np.maximum(k,(m>127)[...,None])
    out=img.copy(); out[y0:y1,x0:x1]=(c*(1-k)+o*k+.5).astype(np.uint8); return out
if __name__=='__main__':
    im=cv2.imread(W+'stonelands-modelo.png'); H,WW=im.shape[:2]; f=im.astype(int); b,g,r=f[...,0],f[...,1],f[...,2]; L=f.mean(2)
    P=lambda pts:cv2.fillPoly(np.zeros((H,WW),np.uint8),[np.int32(pts)],255)>0
    D=lambda m,k:cv2.dilate(m.astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)))
    M=np.zeros((H,WW),np.uint8)
    dark=L<105; red=(r>120)&(g<95)&(b<95); blue=(b>110)&(r<110)&(g<95)
    lab=[('charnecas',[(80,408),(222,404),(222,466),(112,466),(80,440)],dark,6),
     ('picos',[(1386,362),(1476,362),(1476,442),(1352,446),(1350,392)],L<95,7),
     ('gnolls',[(565,836),(642,824),(646,846),(632,870),(576,872)],dark,6),
     ('chifres',[(388,918),(500,900),(640,896),(856,898),(856,940),(700,950),(540,944),(392,962)],L<75,8),
     ('trilha',[(612,474),(626,456),(692,438),(706,452),(708,468),(618,494)],red,5),
     ('estrada',[(705,752),(786,686),(862,636),(872,650),(716,772)],red|(L<90),5),
     ('immer',[(940,690),(966,670),(1068,642),(1078,658),(1062,672),(975,692),(948,710)],blue|((b>g+25)&(b>r+40)&(L<120)),5),
     ('quedas',[(1408,614),(1478,612),(1486,672),(1412,676)],blue|((b>r+45)&(L<125)),6)]
    for n,p,t,k in lab: M|=D(P(p)&t,k)
    # rio imediatamente ao lado do rotulo nao entra
    ps=np.load(W+'work/pur.npy'); C=json.load(open(W+'work/contorno.json')); cor=np.zeros((H,WW),np.uint8)
    for k in('stone','ext','exl'): cv2.polylines(cor,[np.int32(C[k])],k=='stone',255,13)
    lin=D((ps>.16)&(cor>0),4); road=(r>200)&(g<110)&(b<110)
    # preserva a estrada vermelha no passo e em Tilver
    M|=lin; cv2.imwrite(W+'work/mask1.png',M)
    ban=np.zeros((H,WW),np.uint8)
    B={'rowan':[(1044,93),(1058,93),(1060,96),(1155,94),(1155,178),(1189,178),(1191,184),(1191,204),(1184,211),(1034,211),(1028,204),(1028,184),(1036,177),(1048,177)],
    'helst':[(675,154),(688,152),(690,158),(794,156),(793,243),(806,245),(808,252),(808,270),(803,277),(668,277),(662,270),(662,250),(668,244),(680,244)],
    'sorn':[(358,214),(372,212),(376,219),(473,217),(473,305),(484,307),(486,314),(486,330),(480,338),(350,338),(344,331),(344,314),(350,307),(361,306)],
    'brael':[(204,484),(218,483),(220,488),(329,488),(328,582),(347,583),(351,590),(351,608),(344,617),(209,617),(204,610),(204,594),(208,584)],
    'downs':[(531,518),(545,517),(548,523),(655,523),(655,609),(667,610),(672,617),(672,634),(666,642),(521,642),(515,634),(515,617),(522,609),(533,609)],
    'misr':[(886,410),(900,408),(903,414),(998,415),(999,500),(1006,501),(1011,508),(1011,522),(1004,531),(885,531),(878,524),(878,508),(884,500),(889,498)],
    'hamm':[(1218,429),(1232,427),(1234,432),(1341,432),(1341,517),(1358,519),(1365,526),(1365,543),(1358,553),(1197,553),(1190,545),(1190,528),(1197,519),(1220,517)],
    'indes':[(1034,687),(1048,686),(1050,692),(1157,692),(1157,777),(1163,779),(1169,786),(1169,803),(1162,811),(1043,811),(1037,803),(1037,787),(1040,779)]}
    for p in B.values(): cv2.fillPoly(ban,[np.int32(p)],255)
    ban=cv2.dilate(ban,np.ones((5,5),np.uint8)); cv2.imwrite(W+'work/mask2.png',ban)
    # passe 1: texto e linha (com estandartes tambem mascarados para nao contaminar)
    full=cv2.bitwise_or(M,ban); out=im.copy(); T=512
    step=384; done=np.zeros_like(M)
    for y in range(0,H-1,step):
        for x in range(0,WW-1,step):
            x0,y0=max(0,min(x-64,WW-T)),max(0,min(y-64,H-T)); bx=(x0,y0,x0+T,y0+T)
            core=(slice(y,min(H,y+step)),slice(x,min(WW,x+step)))
            if not full[core].any(): continue
            o=run(im,full,bx); out[core]=o[core]
    cv2.imwrite(W+'work/limpo1.png',out)
