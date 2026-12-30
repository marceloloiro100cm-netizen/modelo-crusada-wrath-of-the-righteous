// Vigília da Torre Negra: a torre queimada de Darkenshield com fogo no alto, a estrada vazia e a cancela.
#define LONGE 60.
#define PASSO .7
#define NLUZ 3
#define NEVOA 26.
#define DENSA .05
#define AMOSTRAS 4
const vec3 T=vec3(.35,.55,-7.);
float chao(vec2 z){float l=length(z-T.xz);return .62*smoothstep(5.2,1.2,l)-.05+.16*(fb(vec3(z*.55,1.))-.5)+1.6*smoothstep(9.,24.,-z.y)*fb(vec3(z*.12,3.));}
float estrada(vec2 z){float x=.9*sin(z.y*.62+.4)*smoothstep(2.5,-4.,z.y)*1.15-.1+z.y*.0;return abs(z.x-x)-(.55+.0*z.y);}
float torre(vec3 p){vec3 q=p-T;float a=atan(q.z,q.x);float r=1.22-.045*q.y+.2*smoothstep(.5,0.,q.y)+.17*smoothstep(4.35,4.6,q.y);vec2 b=blocos(vec2(a*1.2,q.y),vec2(.62,.33));float am=step(.5,fract(a*1.43+.1))*.42;float topo=5.05+am-1.25*smoothstep(.35,1.25,q.x)*(.75+.5*ru(vec3(a*3.,2.,1.)));float d=max(length(q.xz)-r-.035*b.x,q.y-topo);d=max(d,-max(length(q.xz)-r+.3,4.5-q.y));
  vec3 j=q-vec3(-.32,3.05,1.1);d=max(d,-max(max(abs(j.x)-.13,abs(j.z)-.5),length(vec2(j.x,max(j.y,0.)))*step(0.,j.y)-.13+step(j.y,0.)*(max(-j.y-.32,0.)*9.)));j=q-vec3(.38,1.95,1.1);d=max(d,-max(max(abs(j.x)-.11,abs(j.z)-.5),max(j.y-.2,-.26-j.y)));
  j=q-vec3(-.05,.0,1.2);float po=max(max(abs(j.x)-.33,length(vec2(j.x,max(j.y-.55,0.)))-.33),abs(j.z)-.42);d=max(d,-po);return d;}
vec2 mapa(vec3 p){vec2 r=vec2((p.y-chao(p.xz)+.035*smoothstep(.1,-.1,estrada(p.xz)))*.85,1.);float l=length((p-T).xz)-1.75;r=menor(r,vec2(l<.15?torre(p):l,2.));
  vec3 q=p-T;r=menor(r,vec2(max(max(abs(q.x+.05)-.34,abs(q.z-.98)-.04),q.y-.9),3.)); // porta
  // braseiro no alto
  r=menor(r,vec2(max(length(q-vec3(-.15,5.05,.15))-.42,q.y-5.1),4.));
  // cancela com lanterna
  vec3 c=p-vec3(-.1,0,1.1);float h=chao(vec2(-1.1,1.1));float d=capsula(c,vec3(-1.02,h-.1,0),vec3(-1.02,h+1.02,0),.075);d=min(d,capsula(c,vec3(1.05,h-.1,0),vec3(1.08,h+.72,0),.07));d=min(d,capsula(c,vec3(-1.42,h+.76,.09),vec3(1.32,h+.66,.09),.048));r=menor(r,vec2(d,5.));
  vec3 g=c-vec3(-1.02,h+1.02,.2);float lan=caixa(g-vec3(0,-.2,0),vec3(.075,.105,.075),.01);float ar=min(cil(g-vec3(0,-.32,0),.02,.1,.005),cone2(g,vec3(0,-.1,0),vec3(0,-.02,0),.1,.02));ar=min(ar,capsula(g,vec3(0,0,0),vec3(0,.03,-.2),.018));r=menor(r,vec2(lan,6.));r=menor(r,vec2(ar,4.));
  // pedras e tocos
  vec2 e=floor(p.xz/1.3);vec2 o=(vec2(h2(e),h2(e+9.))-.5)*.7;vec2 w=(fract(p.xz/1.3)-.5)*1.3-o;vec2 cz=p.xz-w;float te=h2(e+4.);if(te>.55&&estrada(cz)>.35&&length(cz-T.xz)>1.9&&p.z<1.8){float R=.1+.2*te*te;r=menor(r,vec2((elip(vec3(w.x,p.y-chao(cz),w.y),vec3(R,R*.7,R*.85))+.05*(fb(p*6.)-.5))*.6,7.));}else r=menor(r,vec2(max(.25,p.y-chao(p.xz)-.4)+.05,7.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.35,1.55,6.6);ta=vec3(.1,2.75,-6.);f=1.45;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-14.,17.,6.);c=vec3(.42,.52,.98)*150.;d=9.;}else if(i==1){p=T+vec3(-.15,6.2,.9);c=vec3(1.,.45,.13)*9.;d=0.;}else{p=vec3(-1.1,1.25,1.6);c=vec3(1.,.52,.18)*2.2;d=7.;}}
vec3 ambiente(vec3 n){return mix(vec3(.03,.025,.05),vec3(.05,.055,.12),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){vec3 c=mix(vec3(.2,.12,.24),vec3(.02,.022,.085),smoothstep(-.02,.5,rd.y));float n=fb(vec3(rd.x*5.,rd.y*13.,3.));c=mix(c,c*1.9+.012,smoothstep(.45,.75,n)*.7);c+=vec3(.95,.95,1.)*estrelas(uv)*1.3*smoothstep(.05,.2,rd.y)*smoothstep(.62,.45,n);
  vec2 m=uv-vec2(-.27,.33);float lu=length(m);c+=vec3(.5,.55,.9)*.16*exp(-lu*7.);float cr=smoothstep(.058,.055,lu)*smoothstep(.05,.056,length(m-vec2(.024,.012)));c=mix(c,vec3(1.5,1.45,1.25),cr);
  float mt=.03+.12*fb(vec3(rd.x*3.+1.,1.,8.))+.025*fb(vec3(rd.x*15.,3.,1.));c=mix(vec3(.05,.04,.11),c,smoothstep(mt-.003,mt+.003,rd.y));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.05;m.exp_=16.;m.tinta=1.;
  if(id<1.5){float e=smoothstep(.12,-.12,estrada(p.xz)+.12*(fb(vec3(p.xz*3.,2.))-.5));m.cor=mix(mix(vec3(.17,.17,.1),vec3(.24,.2,.13),fb(p*2.)),vec3(.46,.38,.28)*(.75+.4*fb(p*5.)),e);}
  else if(id<2.5){vec3 q=p-T;vec2 b=blocos(vec2(atan(q.z,q.x)*1.2,q.y),vec2(.62,.33));m.cor=vec3(.21,.2,.225)*(.6+.6*b.y)*mix(.4,1.,b.x);float fu=smoothstep(2.6,5.,q.y+1.6*fb(vec3(q.x*2.4,q.y*.5,1.)));vec2 j1=q.xy-vec2(-.32,3.4),j2=q.xy-vec2(.38,2.2);fu=max(fu,.9*smoothstep(.34,.05,abs(j1.x)+.1*fb(q*6.))*smoothstep(-.1,.1,j1.y)*smoothstep(1.3,.2,j1.y));fu=max(fu,.9*smoothstep(.3,.05,abs(j2.x))*smoothstep(-.1,.1,j2.y)*smoothstep(1.,.1,j2.y));m.cor*=1.-.72*clamp(fu,0.,1.);if(length(q.xz)<1.02-.045*q.y&&q.y<4.4)m.emi=vec3(1.2,.5,.12)*.8;}
  else if(id<3.5)m.cor=vec3(.3,.17,.09)*(.6+.5*step(.12,abs(fract(p.x*6.)-.5)*2.));
  else if(id<4.5){m.cor=vec3(.06,.055,.06);m.bri=.5;}
  else if(id<5.5){m.cor=vec3(.38,.27,.18)*(.7+.5*fb(p*vec3(4.,18.,18.)));if(p.z>1.12&&abs(fract(p.x*1.7)-.5)<.16)m.cor=vec3(.3,.1,.42);}
  else if(id<6.5){m.cor=vec3(.9,.6,.2);m.emi=vec3(2.6,1.35,.35);}
  else m.cor=vec3(.24,.23,.25)*(.6+.6*fb(p*5.));
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec3 f0=T+vec3(-.15,4.95,.2);float k=(f0.z-ro.z)/rd.z;vec3 f=ro+rd*k-f0;if(k<t+.6){float a=chamaF(f.xy,.44,1.7,3.),b=chamaF(f.xy-vec2(.26,0.),.26,1.1,9.),d=chamaF(f.xy-vec2(-.28,0.),.25,.95,5.),i=chamaF(f.xy-vec2(0.,.04),.24,1.,3.);c=mix(c,vec3(2.6,.85,.12),max(a,max(b,d))*.95);c=mix(c,vec3(3.4,2.3,.8),i*.9);}
  vec2 g=f.xy-vec2(0,.5);c+=vec3(1.,.42,.12)*(.42*exp(-dot(g,g)*.9)+.12*exp(-dot(g,g)*.12));
  vec2 fu=f.xy-vec2(.2,1.6);fu.x-=.45*fu.y+.2*sin(fu.y*1.7);float fm=smoothstep(.32+.3*fu.y,0.,abs(fu.x))*smoothstep(0.,.4,fu.y)*smoothstep(3.6,.8,fu.y)*smoothstep(.3,.7,fb(vec3(fu*1.7,2.)));if(k<t+1.)c=mix(c,vec3(.1,.07,.11),fm*.75);
  vec3 lz=vec3(-1.12,1.03,1.3);float kk=dot(lz-ro,rd);vec3 lq=ro+rd*kk-lz;c+=vec3(1.,.55,.2)*.4*exp(-dot(lq,lq)*9.);
  for(int i=0;i<14;i++){float j=float(i);vec2 s=vec2(.012,.27)+vec2((h2(vec2(j,1.))-.45)*.16,h2(vec2(j,2.))*.2);c+=vec3(2.4,1.,.2)*smoothstep(.0045,.0,length(uv-s));}
  return c;}
