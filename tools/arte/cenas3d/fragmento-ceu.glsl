// A Pedra Quer Subir: a pedra leva a carroça, dois barris e um ganso para cima do acampamento.
#define LONGE 60.
#define PASSO .72
#define NLUZ 3
#define NEVOA 26.
#define DENSA .04
#define AMOSTRAS 4
const vec3 CP=vec3(.25,5.1,0.);
mat3 giro(){float a=.26,b=-.32,c=.2;mat3 X=mat3(1,0,0,0,cos(b),-sin(b),0,sin(b),cos(b)),Z=mat3(cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1),Y=mat3(cos(c),0,sin(c),0,1,0,-sin(c),0,cos(c));return Z*X*Y;}
vec3 loc(vec3 p){return giro()*(p-CP);}
vec2 tx(vec3 q){return vec2(q.x/2.05+.5,q.y/2.35+.5);}
float pedra(vec3 q){float d=length(q-vec3(0,.0,-2.3))-3.0;
  d=max(d,dot(q,normalize(vec3(.96,.2,-.12)))-.86);d=max(d,dot(q,normalize(vec3(-.95,.24,-.1)))-.82);d=max(d,dot(q,normalize(vec3(-.82,-.6,.1)))-.92);d=max(d,dot(q,normalize(vec3(.62,.78,.05)))-1.02);d=max(d,dot(q,normalize(vec3(-.5,.86,.1)))-1.1);d=max(d,dot(q,normalize(vec3(.66,-.74,-.1)))-.96);d=max(d,dot(q,normalize(vec3(-.12,-.98,.1)))-1.12);d=max(d,dot(q,vec3(0,0,-1))-.6);d=max(d,dot(q,normalize(vec3(.74,-.1,.66)))-.94);d=max(d,dot(q,normalize(vec3(-.6,-.34,.72)))-.92);d=max(d,dot(q,normalize(vec3(.3,.7,.62)))-1.06);d=max(d,dot(q,normalize(vec3(.34,-.72,.62)))-1.02);
  float liso=smoothstep(.42,.56,q.z)*smoothstep(.95,.62,abs(q.x));d=max(d,.34-length(q-vec3(1.02,.52,.66)));d=max(d,.4-length(q-vec3(-.86,-.82,.72)));
  d+=mix(.06,.004,liso)*(fb(q*2.4+1.)-.5)*1.5+mix(.02,0.,liso)*(abs(fb(q*6.)-.5)-.12);return d*.8;}
float elo(vec3 p,vec3 a,vec3 b,float s){vec3 d=normalize(b-a);vec3 u=normalize(cross(d,vec3(.13,.2,1.))),v=cross(d,u);vec3 q=p-a;float L=length(b-a);float x=dot(q,d);float i=clamp(floor(x/s+.5),0.,floor(L/s));vec2 w=vec2(dot(q,u),dot(q,v));if(mod(i,2.)>.5)w=w.yx;vec3 z=vec3(x-i*s,w);z.x=max(abs(z.x)-s*.34,0.);return length(vec2(length(z.xy)-s*.36,z.z))-s*.135;}
float volta(vec3 q){float a=atan(q.z,q.x);float r=length(q.xz*vec2(1.,1.18));float y=q.y+.62+.1*sin(a*2.+.5)-.22*q.x;float R=1.02;float n=a/(2.*PI)*30.;float i=floor(n+.5);vec3 z=vec3((n-i)*.214,y,r-R);if(mod(i,2.)>.5)z.yz=z.zy;z.x=max(abs(z.x)-.072,0.);return (length(vec2(length(z.xy)-.078,z.z))-.03)*.7;}

const vec3 CA=vec3(.05,2.55,.1);
vec3 lc(vec3 p){p-=CA;p.xy*=gira(-.3);p.xz*=gira(.42);return p;}
vec2 carroca(vec3 q){float d=caixa(q,vec3(1.25,.06,.62),.02);float l=caixa(vec3(q.x,q.y-.28,abs(q.z)-.64),vec3(1.28,.24,.035),.01);l+=.012*smoothstep(.02,.0,abs(fract(q.y*4.2)-.5)*.24);d=min(d,l);d=min(d,caixa(vec3(abs(q.x)-1.24,q.y-.28,q.z),vec3(.035,.24,.62),.01));d=min(d,capsula(vec3(q.x,q.y,abs(q.z)-.2),vec3(1.2,-.05,0),vec3(2.35,.12,.05),.04));
  vec3 w=vec3(abs(q.x)-.78,q.y+.2,abs(q.z)-.8);float r=length(w.xy);float rd=max(abs(r-.46)-.05,abs(w.z)-.045);rd=min(rd,max(r-.1,abs(w.z)-.09));float a=atan(w.y,w.x);a=mod(a+.3926,.7854)-.3926;rd=min(rd,max(max(abs(r*sin(a))-.026,r-.46),abs(w.z)-.026));rd=min(rd,length(vec2(length(w.xy)*1.,0.))*0.+max(length(w.xy)-.045,abs(q.z)-.8));return vec2(min(d,rd),6.);}
float barril(vec3 p,vec3 c,float a,float b){p-=c;p.xy*=gira(a);p.yz*=gira(b);float r=.3+.06*cos(p.y*2.6);float d=max(length(p.xz)-r,abs(p.y)-.42);d=max(d,-max(length(p.xz)-r+.05,abs(abs(p.y)-.45)-.06));return d;}
vec3 lg(vec3 p){p-=vec3(-2.15,4.35,.55);p.xy*=gira(-.25);p.xz*=gira(-.3);return p*1.25;}
vec2 ganso(vec3 p){vec3 q=lg(p);float d=elip(q,vec3(.46,.27,.26));d=su(d,cone2(q,vec3(-.36,.05,0),vec3(-.68,.17,0),.13,.03),.1);d=su(d,cone2(q,vec3(.34,.08,0),vec3(.62,.58,0),.12,.07),.1);d=su(d,elip(q-vec3(.68,.64,0),vec3(.13,.1,.09)),.04);for(float s=-1.;s<2.;s+=2.){vec3 w=vec3(q.x,q.y,q.z*s);vec3 u=w-vec3(.02,.12,.2);u.yz*=gira(.75);float as=elip(u-vec3(-.06,0,.42),vec3(.3,.045,.5));as+=.02*sin(u.x*26.)*smoothstep(.2,.7,u.z);d=min(d,as*.8);}vec2 r=vec2(d*.75,8.);float b=cone2(q,vec3(.76,.635,0),vec3(.96,.6,0),.055,.018);b=min(b,cone2(q,vec3(.75,.6,0),vec3(.9,.53,0),.035,.014));for(float s=-1.;s<2.;s+=2.){b=min(b,capsula(q,vec3(-.1,-.22,.09*s),vec3(-.24,-.48,.1*s),.018));b=min(b,elip(q-vec3(-.2,-.5,.1*s),vec3(.09,.018,.06)));}return menor(r,vec2(b*.75,9.));}
float chao(vec2 z){return .25*(fb(vec3(z*.4,1.))-.5);}
float tenda(vec3 p,vec3 c,float s){p=(p-c)/s;float a=atan(p.z,p.x);float r=length(p.xz);float h=1.75;float par=.98-.0*p.y;float d=max(r-1.05-.025*sin(a*9.),p.y-.7);float te=(r-(1.55-p.y*.74)-.03*sin(a*9.))*.78;te=max(te,-(p.y-.66));d=min(d,te);d=max(d,p.y-2.02);d=min(d,capsula(p,vec3(0,1.7,0),vec3(0,2.4,0),.03));float porta=max(abs(p.x+.0)-.26*(1.-p.y*.7),-p.z);d=max(d,-max(porta,p.y-.95));return d*.75*s;}
vec2 mapa(vec3 p){vec2 r=vec2((p.y-chao(p.xz))*.85,1.);
  vec3 q=loc(p);float l=length(q)-1.65;if(l<.2){r=menor(r,vec2(pedra(q)+.012*textureLod(uTex,tx(q),0.).r*step(0.,q.z),2.));r=menor(r,vec2(volta(q),3.));}else r=menor(r,vec2(l,2.));
  vec3 k=lc(p);float lk=length(k)-2.6;if(lk<.2)r=menor(r,carroca(k));else r=menor(r,vec2(lk,6.));
  if(length(p.xz-vec2(0,0))<3.5&&p.y>1.){mat3 g=transpose(giro());vec3 a=CP+g*vec3(-.9,-.5,.2),b=CP+g*vec3(.95,-.86,.2);vec3 e0=CA+vec3(-1.15,.95,.6),e1=CA+vec3(1.35,.35,.35);r=menor(r,vec2(elo(p,a,e0,.17)*.8,3.));r=menor(r,vec2(elo(p,b,e1,.17)*.8,3.));vec3 s=CA+vec3(1.9,-.1,.3);r=menor(r,vec2(elo(p,s,s+vec3(.12,-1.35,.05),.17)*.8,3.));}
  r=menor(r,vec2(min(barril(p,vec3(2.45,3.95,.2),.6,.4),barril(p,vec3(-1.75,1.75,.9),-1.1,.3))*.85,7.));
  float lz=length(p-vec3(-2.15,4.35,.55))-1.;if(lz<.2)r=menor(r,ganso(p));else r=menor(r,vec2(lz,8.));
  r=menor(r,vec2(tenda(p,vec3(-3.6,0,-3.2),1.05),10.));r=menor(r,vec2(tenda(p,vec3(3.9,0,-2.6),1.15),10.));r=menor(r,vec2(tenda(p,vec3(1.2,0,-6.5),1.),10.));r=menor(r,vec2(tenda(p,vec3(-1.6,0,-8.5),1.),10.));r=menor(r,vec2(tenda(p,vec3(-7.2,0,-7.),1.1),10.));r=menor(r,vec2(tenda(p,vec3(6.4,0,-8.),1.1),10.));
  for(int i=0;i<4;i++){float a=float(i)*.8+.2;vec3 v=vec3(cos(a),0,sin(a))*.34;r=menor(r,vec2(capsula(p,vec3(-.2,.08,1.1)-v,vec3(-.2,.12,1.1)+v,.06),7.));}
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.5,1.25,9.4);ta=vec3(.05,3.25,0);f=1.42;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-.2,.75,1.2);c=vec3(1.,.5,.18)*10.;d=7.;}else if(i==1){p=vec3(-13.,17.,12.);c=vec3(.5,.6,1.)*210.;d=9.;}else{p=CP+vec3(-.1,-1.9,1.5);c=vec3(.3,.4,1.)*2.6;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.035,.05),vec3(.055,.06,.125),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){vec3 c=mix(vec3(.17,.11,.25),vec3(.02,.024,.09),smoothstep(-.02,.6,rd.y));float n=fb(vec3(rd.x*4.,rd.y*10.,3.));c=mix(c,c*2.+.012,smoothstep(.45,.78,n)*.6);c+=vec3(.95,.95,1.)*estrelas(uv)*1.3*smoothstep(.04,.2,rd.y)*smoothstep(.64,.45,n);float mt=.02+.11*fb(vec3(rd.x*3.+1.,1.,8.))+.02*fb(vec3(rd.x*15.,3.,1.));c=mix(vec3(.045,.035,.095),c,smoothstep(mt-.003,mt+.003,rd.y));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.06;m.exp_=18.;m.tinta=1.;
  if(id<1.5)m.cor=mix(vec3(.22,.18,.11),vec3(.3,.23,.15),fb(p*2.))*(.7+.4*fb(p*7.));
  else if(id<2.5){vec3 q=loc(p);float liso=smoothstep(.42,.56,q.z)*smoothstep(.95,.62,abs(q.x));m.cor=mix(vec3(.075,.065,.07),vec3(.014,.013,.016),liso)*(.6+.9*fb(q*5.));m.bri=mix(.6,.42,liso);m.exp_=24.;vec2 t=tx(q);float fr=step(0.,q.z)*liso,u=textureLod(uTex,t,0.).r*fr,h3=textureLod(uTex,t,3.6).r*fr,h5=textureLod(uTex,t,5.2).r*fr;m.emi=vec3(.3,.42,1.)*u*2.1+vec3(.7,.85,1.)*u*1.9+vec3(.16,.2,.95)*(h3*.5+h5*.35);}
  else if(id<3.5){m.cor=mix(vec3(.2,.17,.16),vec3(.34,.15,.07),smoothstep(.5,.75,fb(p*6.+3.))*.7);m.bri=1.;m.exp_=22.;}
  else if(id<6.5){vec3 q=lc(p);m.cor=vec3(.42,.26,.13)*(.65+.55*fb(q*vec3(2.,14.,14.)));}
  else if(id<7.5){m.cor=vec3(.36,.2,.1)*(.7+.5*fb(p*vec3(9.,3.,9.)));if(p.y>1.){vec3 a=p-vec3(2.45,3.95,.2),b=p-vec3(-1.75,1.75,.9);a.xy*=gira(.6);a.yz*=gira(.4);b.xy*=gira(-1.1);b.yz*=gira(.3);float y=length(a)<.8?a.y:b.y;float s=smoothstep(.05,.035,abs(abs(y)-.27));m.cor=mix(m.cor,vec3(.2,.18,.18),s);m.bri=.08+s*.8;}else m.emi=vec3(1.2,.35,.05)*smoothstep(.4,.7,fb(p*9.));}
  else if(id<8.5){vec3 q=lg(p);m.cor=vec3(.86,.85,.82)*(.82+.25*fb(q*vec3(7.,18.,7.)));m.cor=mix(m.cor,vec3(.36,.33,.34),smoothstep(.75,.95,abs(q.z))*.8);if(length(q-vec3(.72,.665,.075))<.028||length(q-vec3(.72,.665,-.075))<.028)m.cor=vec3(.01);}
  else if(id<9.5)m.cor=vec3(.95,.48,.1);
  else{float a=atan(p.z,p.x);m.cor=vec3(.62,.54,.42)*(.8+.3*fb(p*3.));float y=p.y;m.cor=mix(m.cor,vec3(.33,.14,.44),step(.5,fract((y-.05)*.9))*step(.62,y)*.85);if(n.y<-.2||(n.z>.0&&abs(n.y)<.05&&fb(p)>2.))m.cor*=.4;m.emi=vec3(1.,.52,.18)*.1*smoothstep(1.6,.2,y);}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec3 f0=vec3(-.2,.12,1.1);float k=(f0.z-ro.z)/rd.z;vec3 f=ro+rd*k-f0;if(k<t+.4){float a=chamaF(f.xy,.27,.8,3.),b=chamaF(f.xy-vec2(.17,0.),.16,.5,9.),d=chamaF(f.xy-vec2(-.17,0.),.15,.46,5.),i=chamaF(f.xy-vec2(0.,.03),.14,.46,3.);c=mix(c,vec3(2.6,.85,.12),max(a,max(b,d))*.95);c=mix(c,vec3(3.4,2.3,.8),i*.9);}
  c+=vec3(1.,.42,.12)*.22*exp(-dot(f.xy,f.xy)*.8);vec3 e=CP+vec3(0,0,.9)-ro;float d=dot(e,rd);vec3 z=ro+rd*d-CP-vec3(0,0,.9);c+=vec3(.14,.18,.7)*.06*exp(-dot(z,z)*.4);
  // penas soltas e riscos de subida
  for(int i=0;i<7;i++){float j=float(i);vec2 a=uv-vec2(-.32+.16*(h2(vec2(j,1.))-.5),.05+.24*h2(vec2(j,2.)));a*=gira(h2(vec2(j,3.))*3.);float l=smoothstep(1.,.7,length(a*vec2(62.,210.)));c=mix(c,vec3(.8,.8,.88),l*.9);}
  for(int i=0;i<9;i++){float j=float(i);vec2 a=uv-vec2((h2(vec2(j,6.))-.5)*.75,-.28+.3*h2(vec2(j,7.)));float l=smoothstep(.0022,.0,abs(a.x))*smoothstep(.055,.0,abs(a.y));c+=vec3(.35,.42,.8)*l*.35;}
  return c;}
