// Mesa Posta: panela de cobre, pão, tigelas e a lareira da cozinha de Hawkhar.
#define LONGE 12.
#define PASSO .8
#define NLUZ 3
#define NEVOA 7.
#define AMOSTRAS 4
float panela(vec3 p,out float sopa){vec3 q=p-vec3(0.,.62,0.);float c=elip(q,vec3(.86,.66,.86));c=su(c,cil(q-vec3(0,.3,0),.3,.74,.05),.12);c=max(c,q.y-.56);float o=elip(q-vec3(0,.06,0),vec3(.8,.62,.8));o=min(o,cil(q-vec3(0,.6,0),.4,.68,.02));c=max(c,-o);c=min(c,toro(q-vec3(0,.56,0),.75,.05));for(float s=-1.;s<2.;s+=2.)c=min(c,toro((q-vec3(.86*s,.36,0)).yxz,.15,.035));sopa=max(q.y-.36-.012*sin(q.x*17.+q.z*9.),length(q.xz)-.72);sopa=max(sopa,.2-q.y);return c+.004*(ru(q*14.)-.5);}
float pao(vec3 p,float a){p.xz*=gira(a);float d=elip(p-vec3(0,.2,0),vec3(.52,.27,.3));float c=0.;for(int i=-2;i<3;i++)c=max(c,smoothstep(.045,.0,abs(p.x-float(i)*.17-p.z*.35))*smoothstep(.1,.3,p.y));return d+.03*c+.012*(fb(p*9.)-.5);}
float tigela(vec3 p,float r){float d=elip(p-vec3(0,r*.62,0),vec3(r,r*.62,r));d=max(d,p.y-r*.62);d=max(d,-elip(p-vec3(0,r*.68,0),vec3(r*.86,r*.56,r*.86)));return min(d,cil(p-vec3(0,.03,0),.03,r*.4,.01));}
vec2 mapa(vec3 p){
  float m=p.y;m=max(m,p.z-1.75);vec2 r=vec2(m,1.);float s;float l=length(p.xz)-1.25;if(l<.2){float c=panela(p,s);r=menor(r,vec2(c,2.));r=menor(r,vec2(s,3.));}else r=menor(r,vec2(l,2.));
  r=menor(r,vec2(pao(p-vec3(-1.02,0,1.08),.5),4.));r=menor(r,vec2(pao(p-vec3(-1.42,0,.38),-.35),4.));
  vec3 t=p-vec3(1.22,0,.86);r=menor(r,vec2(tigela(t,.36),5.));r=menor(r,vec2(tigela(t-vec3(.02,.13,.01),.355),5.));r=menor(r,vec2(tigela(t-vec3(-.01,.26,0.),.35),5.));r=menor(r,vec2(tigela(p-vec3(.42,0,1.36),.3),5.));r=menor(r,vec2(max(length((p-vec3(.42,.1,1.36))*vec3(1,1.6,1))-.25,p.y-.17),3.));
  float c=min(capsula(p,vec3(.3,.95,.12),vec3(.98,1.92,-.1),.035),elip(p-vec3(.98,1.95,-.1),vec3(.06,.05,.05)));r=menor(r,vec2(c,5.));
  float par=p.z+2.3;vec2 b=blocos(p.xy+vec2(0,.1),vec2(.86,.46));float arco=max(length(vec2(p.x,max(p.y-1.1,0.)*.95))-1.55,-(p.z+3.6));par=max(par-.05*b.x,-arco);par=max(par,-(p.z+4.));r=menor(r,vec2(par*.8,6.)); r=menor(r,vec2(p.z+3.55,7.));
  float a=abs(length(vec2(p.x,max(p.y-1.1,0.)))-1.68)-.14;float an=atan(p.x,max(p.y-1.1,0.)+.0001);a=max(a,abs(p.z+2.24)-.13);a+=.03*smoothstep(.06,.0,abs(fract(an*3.2)-.5)*.31);r=menor(r,vec2(a*.8,6.));
  for(int i=0;i<3;i++){float x=-.7+.7*float(i);r=menor(r,vec2(capsula(p,vec3(x-.5,-.3+.1*float(i),-2.9),vec3(x+.45,-.12,-2.75),.13),8.));}
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.15,2.35,4.9);ta=vec3(0,.78,-.3);f=1.42;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-.3,1.,-2.2);c=vec3(1.,.42,.12)*6.;d=6.;}else if(i==1){p=vec3(-2.6,2.9,2.6);c=vec3(1.,.66,.34)*5.6;d=8.;}else{p=vec3(3.,3.6,3.);c=vec3(.42,.36,.72)*2.4;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.06,.035,.03),vec3(.07,.06,.09),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(.03,.012,.01);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=18.;m.tinta=1.;float s;
  if(id<1.5){m.cor=madeira(p.xz+vec2(.3,.1),.5,s)*1.1;m.bri=.12;m.exp_=30.;}
  else if(id<2.5){float v=fb(p*3.);m.cor=mix(vec3(.55,.2,.08),vec3(.72,.34,.15),v);m.cor=mix(m.cor,vec3(.12,.07,.05),smoothstep(.5,.0,p.y)*.8);m.bri=1.5;m.exp_=34.;}
  else if(id<3.5){m.cor=mix(vec3(.5,.22,.06),vec3(.72,.42,.14),fb(p*7.));m.cor=mix(m.cor,vec3(.12,.28,.06),smoothstep(.76,.8,ru(p*31.)));m.bri=.5;m.exp_=40.;}
  else if(id<4.5){float c=0.;m.cor=mix(vec3(.62,.32,.11),vec3(.36,.15,.05),smoothstep(.25,.75,fb(p*5.)+n.y*.25-.1));m.cor=mix(m.cor,vec3(.88,.7,.44),smoothstep(.75,.4,n.y)*.25);}
  else if(id<5.5){float v=sin(p.y*60.+fb(p*4.)*14.);m.cor=vec3(.34,.19,.09)*(.85+.2*v);m.bri=.16;}
  else if(id<6.5){vec2 b=blocos(p.xy+vec2(0,.1),vec2(.86,.46));m.cor=vec3(.25,.22,.24)*(.6+.6*b.y)*mix(.4,1.,b.x)*(.75+.5*fb(p*6.));}
  else if(id<7.5){m.cor=vec3(.1,.05,.03);float y=p.y;m.emi=vec3(1.2,.42,.08)*exp(-y*1.1)*(.5+.8*fb(vec3(p.x*2.,p.y*1.2,3.)));}
  else {m.cor=vec3(.1,.05,.03);m.emi=vec3(1.6,.4,.05)*smoothstep(.45,.7,fb(p*6.));}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){float k=(-2.7-ro.z)/rd.z;vec3 f=ro+rd*k;if(k<t){for(int i=0;i<5;i++){float x=-.95+.48*float(i);float a=chamaF(f.xy-vec2(x,-.1),.34,1.15+.5*sin(float(i)*2.4+1.),float(i)*3.1);c=mix(c,mix(vec3(2.4,.7,.1),vec3(3.2,2.,.6),a*smoothstep(1.,.1,f.y)),a*.85);}}
  k=(.1-ro.z)/rd.z;vec3 v=ro+rd*k;if(k<t){vec2 q=v.xy-vec2(-.05,1.2);float w=.34+.22*q.y;q.x+=.2*sin(q.y*2.6+.6);float a=smoothstep(w,0.,abs(q.x))*smoothstep(0.,.25,q.y)*smoothstep(1.9,.3,q.y)*smoothstep(.36,.72,fb(vec3(q*vec2(2.6,1.3),4.)));c=mix(c,vec3(.62,.5,.46),a*.5);}
  return c;}
