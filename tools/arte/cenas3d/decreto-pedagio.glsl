// Feira dos Currais: a balança na frente, as cercas do curral e a muralha de Tilverton atrás.
#define LONGE 60.
#define PASSO .82
#define NLUZ 2
#define NEVOA 24.
#define AMOSTRAS 4
#define DENSA .05
const float INC=.085;
float prato(vec3 p){float d=elip(p,vec3(.5,.16,.5));d=max(d,p.y);d=max(d,-elip(p-vec3(0,.03,0),vec3(.47,.14,.47)));return min(d,toro(p,.49,.018));}
float correntes(vec3 p,vec3 t){float d=9.;for(int i=0;i<3;i++){float a=float(i)*2.094+.5;vec3 b=vec3(cos(a)*.47,0,sin(a)*.47);d=min(d,capsula(p,b,t,.012+.006*step(.5,fract(length(p-b)*13.))));}return d;}
float moedas(vec3 p){float d=9.;for(int i=0;i<9;i++){float j=float(i);vec2 o=(vec2(h2(vec2(j,1.)),h2(vec2(j,2.)))-.5)*.5;float n=floor(1.+4.*h2(vec2(j,3.))*(1.-length(o)*1.6));vec3 q=p-vec3(o.x,-.09+.026*n,o.y);q.xz+=.008*sin(floor(p.y*38.)*2.);d=min(d,max(cil(q,.026*n,.085,.008),-1.)+.004*smoothstep(.35,.5,abs(fract(p.y*19.)-.5)));}return d;}
float saco(vec3 p){float d=elip(p-vec3(0,.14,0),vec3(.31,.27,.28));d=su(d,cone2(p,vec3(0,.34,0),vec3(.02,.58,0),.09,.17),.09);d=max(d,p.y-.56-.03*sin(atan(p.z,p.x)*7.));d+=.014*sin(atan(p.z,p.x)*11.+p.y*4.)*smoothstep(.05,.4,p.y);return min(d,toro(p-vec3(0,.385,0),.11,.022));}
vec2 mapa(vec3 p){
  vec2 r=vec2(max(p.y,max(p.z-1.35,-p.z-1.)),1.);
  if(p.z>-1.6){float c=cil(p-vec3(0,.06,0),.06,.52,.03);c=min(c,cil(p-vec3(0,.15,0),.05,.34,.03));float cl=cone2(p,vec3(0,.15,0),vec3(0,1.98,0),.085,.055);cl=su(cl,elip(p-vec3(0,.86,0),vec3(.13,.09,.13)),.05);cl=su(cl,elip(p-vec3(0,.42,0),vec3(.12,.12,.12)),.05);c=min(c,cl);c=min(c,elip(p-vec3(0,2.14,0),vec3(.1,.13,.1)));
    vec3 q=p-vec3(0,1.94,0);q.xy*=gira(-INC);float v=caixa(q-vec3(0,.03*cos(q.x*2.6),0),vec3(1.06,.045-.018*abs(q.x),.028),.01);v=min(v,toro((q-vec3(1.07,-.01,0)).xzy,.045,.016));v=min(v,toro((q-vec3(-1.07,-.01,0)).xzy,.045,.016));c=min(c,v);r=menor(r,vec2(c,2.));
    vec3 a=vec3(-1.07*cos(INC),1.94-1.07*sin(INC)-.05,0),b=vec3(1.07*cos(INC),1.94+1.07*sin(INC)-.05,0);vec3 pa=p-vec3(a.x,a.y-1.02,0),pb=p-vec3(b.x,b.y-1.02,0);
    r=menor(r,vec2(min(prato(pa),prato(pb)),2.));r=menor(r,vec2(min(correntes(pa,vec3(0,1.,0)),correntes(pb,vec3(0,1.,0))),3.));if(length(pa)<.8)r=menor(r,vec2(moedas(pa),4.));if(length(pb-vec3(0,.2,0))<.8)r=menor(r,vec2(saco(pb+vec3(0,.1,0)),5.));}
  else {float ch=p.y+1.6-.12*fb(vec3(p.xz*.7,1.));r=menor(r,vec2(ch,6.));
    for(int k=0;k<2;k++){float z=-4.2-float(k)*3.4;vec3 q=p-vec3(0,-1.55,z+.5*sin(p.x*.4+float(k)));float px=mod(q.x+float(k)*.7,1.5)-.75;float f=capsula(vec3(px,q.y,q.z),vec3(0,0,0),vec3(.03,1.25+.08*sin(floor(q.x/1.5)*5.),0),.075);for(int i=0;i<2;i++)f=min(f,length(vec2(q.y-.48-.45*float(i)-.05*sin(q.x*2.+float(i)*2.),q.z-.09))-.05);r=menor(r,vec2(f*.8,7.));}
    float mz=p.z+22.;vec3 m=vec3(p.x,p.y+1.5,mz);float am=step(.5,fract(m.x*.55))*.62;float w=caixa(m-vec3(0,1.5+am*.5,0),vec3(40.,2.1+am*.5,.7),.02);vec3 t=m-vec3(-4.4,0,0);float at=step(.5,fract(atan(t.z,t.x)*3.2))*.6;float tw=max(length(t.xz)-1.75-.25*smoothstep(4.9,5.2,t.y),t.y-6.-at);w=min(w,tw);t=m-vec3(5.6,0,-.3);at=step(.5,fract(atan(t.z,t.x)*3.2))*.5;tw=max(length(t.xz)-1.4,t.y-4.7-at);w=min(w,tw);tw=max(length((m-vec3(5.6,0,-.3)).xz)-1.55*(1.-(t.y-4.7)/2.6),max(4.7-t.y,t.y-7.3));r=menor(r,vec2(w*.6,8.));r=menor(r,vec2(tw*.5,9.));
    vec3 g=m-vec3(.7,0,1.);float casa=caixa(g-vec3(0,.5,2.),vec3(1.2,1.,1.),.02);float tel=max(dot(vec2(abs(g.x),g.y),normalize(vec2(1.,1.3)))-1.95,abs(g.z-2.)-1.15);tel=max(tel,1.4-g.y);r=menor(r,vec2(casa*.7,10.));r=menor(r,vec2(tel*.7,9.));}
  if(p.z<-1.)r=menor(r,vec2(max(-1.-p.z,.03),1.)); return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.2,1.7,5.9);ta=vec3(0,1.2,0);f=1.52;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-26.,22.,20.);c=vec3(1.,.74,.44)*820.;d=14.;}else{p=vec3(20.,20.,14.);c=vec3(.4,.46,.72)*90.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.13,.1,.09),vec3(.2,.21,.3),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){float y=clamp(rd.y*2.+.12,0.,1.);vec3 c=mix(vec3(1.,.66,.36),vec3(.36,.44,.68),smoothstep(0.,.75,y));float n=fb(vec3(rd.xy*vec2(5.,16.)+vec2(0,2.),3.));c=mix(c,vec3(1.,.82,.62),smoothstep(.5,.78,n)*.65);float mt=.02+.13*fb(vec3(rd.x*2.6+2.,1.,4.))+.02*fb(vec3(rd.x*13.,3.,1.));c=mix(vec3(.46,.38,.46),c,smoothstep(mt-.004,mt+.004,rd.y+.02));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=18.;m.tinta=1.;float s;
  if(id<1.5){m.cor=madeira(p.xz+vec2(0,.15),.46,s)*1.1;m.bri=.1;}
  else if(id<2.5){m.cor=mix(vec3(.5,.31,.1),vec3(.7,.48,.18),fb(p*5.));m.bri=1.5;m.exp_=30.;}
  else if(id<3.5){m.cor=vec3(.35,.25,.12);m.bri=.6;}
  else if(id<4.5){m.cor=vec3(.85,.56,.16);m.bri=1.4;m.exp_=26.;}
  else if(id<5.5){float w=.5+.5*sin(p.x*170.)*sin(p.y*170.);m.cor=vec3(.6,.47,.3)*(.8+.15*w+.2*fb(p*5.));if(abs(n.y)<2.&&length(vec2(p.y-1.18-.0,0.))<0.)m.cor=vec3(.3);}
  else if(id<6.5){m.cor=mix(vec3(.4,.31,.15),vec3(.33,.36,.14),fb(p*.6));m.cor*=.8+.4*fb(p*vec3(6.,1.,6.));}
  else if(id<7.5){m.cor=vec3(.36,.25,.16)*(.7+.5*fb(p*vec3(3.,14.,14.)));}
  else if(id<8.5){vec2 b=blocos(vec2(p.x+atan(p.z+22.,1.)*0.,p.y),vec2(1.,.45));m.cor=vec3(.62,.53,.44)*(.72+.35*b.y)*mix(.72,1.,b.x);}
  else if(id<9.5){m.cor=vec3(.45,.2,.14)*(.8+.3*step(.5,fract(p.y*3.)));}
  else m.cor=vec3(.72,.62,.48);
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
