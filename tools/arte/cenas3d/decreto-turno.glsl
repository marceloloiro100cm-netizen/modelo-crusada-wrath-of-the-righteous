// Turno dos Anões: bigorna sob as estrelas, ferro em brasa, martelo, e a bota que alguém atirou.
#define LONGE 16.
#define PASSO .8
#define NLUZ 3
#define NEVOA 12.
#define AMOSTRAS 4
float bigorna(vec3 p){vec3 q=p-vec3(0,1.02,0);float c=caixa(q-vec3(.05,.34,0),vec3(.62,.15,.29),.03);float g=cone2(q,vec3(-.5,.32,0),vec3(-1.22,.42,0),.24,.03);g=max(g,q.y-.485);c=su(c,g,.04);c=su(c,caixa(q-vec3(.02,.06,0),vec3(.27+.24*pow(abs(clamp(q.y*2.2,-1.,1.)),2.),.3,.2),.06),.08);c=su(c,caixa(q-vec3(.02,-.2,0),vec3(.52,.1,.33),.04),.06);c=max(c,-caixa(q-vec3(.52,.5,.02),vec3(.05,.12,.05),.005));return c+.006*(fb(q*8.)-.5);}
float bota(vec3 p){p-=vec3(-1.02,3.06,.35);p.xy*=gira(-.62);p.xz*=gira(.35);float d=cone2(p*vec3(1.,1.,1.15),vec3(0,-.1,0),vec3(-.05,.66,0),.205,.25);d=su(d,elip(p-vec3(.24,-.25,0),vec3(.42,.17,.185)),.13);d=max(d,p.y-.6);d=max(d,-cone2(p,vec3(0,.2,0),vec3(-.05,.8,0),.16,.215));d=min(d,elip(p-vec3(.0,.5,0),vec3(.285,.07,.27)));float s=max(elip(p-vec3(.2,-.4,0),vec3(.5,.2,.22)),abs(p.y+.41)-.04);d=min(d,s);d=min(d,caixa(p-vec3(-.12,-.47,0),vec3(.13,.06,.16),.02));return d*.85;}
float cabo(vec3 p){return cone2(p,vec3(.02,1.6,.12),vec3(1.62,1.86,.62),.05,.062);}
float cabeca(vec3 p){p-=vec3(.02,1.6,.12);p.xz*=gira(.3);p.xy*=gira(-.16);return caixa(p,vec3(.17,.15,.34),.035);}
vec2 mapa(vec3 p){
  float ch=.05*fb(vec3(p.xz*1.7,1.))+.18*smoothstep(2.,5.,length(p.xz));vec2 r=vec2(p.y-ch,1.);
  float t=cil(p-vec3(.02,.36,0),.38,.64+.03*sin(atan(p.z,p.x)*9.),.04);r=menor(r,vec2(t*.8,2.));r=menor(r,vec2(bigorna(p),3.));
  float br=caixa(p-vec3(-.42,1.55,-.02),vec3(.56,.035,.06),.01);r=menor(r,vec2(br,4.));r=menor(r,vec2(cabeca(p-vec3(.24,.05,.05)),5.));r=menor(r,vec2(cabo(p-vec3(.24,.05,.05)),6.));
  float lb=length(p-vec3(-1.02,3.06,.35))-.9;r=menor(r,vec2(lb<.1?bota(p):lb+.05,7.));
  vec3 q=p-vec3(2.5,0,-2.2);vec2 b=blocos(vec2(atan(q.z,q.x)*1.1,q.y),vec2(.5,.3));float f=max(length(q.xz)-1.02-.03*b.x,q.y-1.35);f=max(f,-cil(q-vec3(0,1.4,0),.35,.78,.05));r=menor(r,vec2(f*.85,8.));r=menor(r,vec2(max(length(q.xz)-.8,q.y-1.13-.1*ru(q*7.)),9.));
  float b2=length((p.xz-vec2(-1.75,.75))*1.)-.36;vec2 rb=vec2(length(p.xz-vec2(-1.7,.55)),p.y-.32);float bal=max(abs(rb.x-.36-.05*rb.y)-.025,abs(rb.y)-.3);bal=min(bal,max(rb.x-.34,abs(rb.y-.16)-.01));r=menor(r,vec2(bal*.8,10.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.3,2.05,6.3);ta=vec3(-.02,1.86,0);f=1.5;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(2.3,2.,-1.6);c=vec3(1.,.42,.12)*8.;d=7.;}else if(i==1){p=vec3(-3.2,5.5,3.6);c=vec3(.42,.5,.95)*8.5;d=8.;}else{p=vec3(-.5,1.95,.55);c=vec3(1.,.42,.1)*1.5;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.03,.04),vec3(.055,.06,.12),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){vec3 c=mix(vec3(.16,.09,.2),vec3(.018,.02,.075),smoothstep(-.05,.5,rd.y));vec2 u=uv+vec2(.3,.1);float via=smoothstep(.34,.0,abs(u.y-.25-u.x*.55+.1*fb(vec3(u*3.,2.))));c+=via*vec3(.09,.08,.17)*fb(vec3(u*7.,1.));c+=vec3(.95,.95,1.)*estrelas(uv)*1.4*smoothstep(-.02,.15,rd.y);
  float mt=.0+.1*fb(vec3(rd.x*3.+5.,1.,1.))+.03*fb(vec3(rd.x*14.,3.,1.));c=mix(vec3(.022,.016,.045),c,smoothstep(mt-.003,mt+.003,rd.y+.03));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=16.;m.tinta=1.;float s;
  if(id<1.5)m.cor=mix(vec3(.13,.1,.08),vec3(.22,.17,.12),fb(p*4.));
  else if(id<2.5){m.cor=vec3(.27,.16,.09)*(.7+.4*sin(atan(p.z,p.x)*34.+fb(p*3.)*6.));if(n.y>.7)m.cor=vec3(.4,.26,.15)*(.8+.25*sin(length(p.xz)*46.));}
  else if(id<3.5){m.cor=vec3(.13,.135,.17)*(.7+.6*fb(p*6.));m.bri=1.1;m.exp_=22.;m.cor+=vec3(.12)*smoothstep(.9,1.,n.y);m.emi=vec3(1.,.3,.05)*.22*exp(-4.*length((p-vec3(-.55,1.52,0))*vec3(1.,1.4,1.)));}
  else if(id<4.5){float q=smoothstep(.12,-.75,p.x);m.cor=vec3(.2);m.emi=mix(vec3(.5,.06,.01),vec3(3.2,1.35,.28),q);}
  else if(id<5.5){m.cor=vec3(.2,.2,.24)*(.8+.4*fb(p*9.));m.bri=1.4;m.exp_=26.;}
  else if(id<6.5){m.cor=vec3(.42,.25,.12)*(.8+.3*sin(p.x*3.+fb(p*vec3(3,30,30))*6.));m.bri=.2;}
  else if(id<7.5){m.cor=vec3(.3,.15,.075)*(.75+.5*fb(p*5.));m.bri=.35;m.exp_=22.;}
  else if(id<8.5){vec3 q=p-vec3(2.5,0,-2.2);vec2 b=blocos(vec2(atan(q.z,q.x)*1.1,q.y),vec2(.5,.3));m.cor=vec3(.24,.21,.23)*(.5+.7*b.y)*mix(.4,1.,b.x);}
  else if(id<9.5){m.cor=vec3(.05);m.emi=mix(vec3(.6,.07,.01),vec3(3.,1.1,.2),smoothstep(.35,.75,ru(p*8.)));}
  else {m.cor=vec3(.2,.12,.07)*(.7+.5*sin(atan(p.z-.55,p.x+1.7)*18.));}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){float k=(-2.2-ro.z)/rd.z;vec3 f=ro+rd*k;if(k<t){float a=chamaF(f.xy-vec2(2.3,1.1),.42,1.15,2.),b=chamaF(f.xy-vec2(2.75,1.1),.3,.8,6.);c=mix(c,vec3(2.8,1.2,.25),max(a,b)*.9);}
  for(int i=0;i<34;i++){float j=float(i);vec2 s=vec2(-.12,-.02)+vec2(h2(vec2(j,1.))-.42,h2(vec2(j,2.))*.92-.12)*vec2(.62,.42);float l=length((uv-s)*mat2(.8,.6,-.6,.8)*vec2(1.,3.2));c+=vec3(2.6,1.1,.25)*smoothstep(.0085,.0,l)*(.5+h2(vec2(j,4.)));}
  // riscos do voo da bota
  for(int i=0;i<3;i++){vec2 a=uv-vec2(-.31-.03*float(i),.155-.04*float(i));a*=gira(-.55);float l=.8*smoothstep(.0035,.0,abs(a.y-.35*a.x*a.x))*smoothstep(.0,.03,-a.x)*smoothstep(.12,.05,-a.x);c=mix(c,vec3(.6,.62,.8),l*.55);}
  return c;}
