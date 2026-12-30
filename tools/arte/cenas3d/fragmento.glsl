// O Fragmento: a pedra negra presa por corrente no fundo do covil, flutuando a um palmo do chão.
#define LONGE 26.
#define PASSO .72
#define NLUZ 3
#define NEVOA 7.
#define DENSA .16
#define AMOSTRAS 4
const vec3 CP=vec3(0.,1.52,0.);
mat3 giro(){float a=-.2,b=.1,c=.16;mat3 X=mat3(1,0,0,0,cos(b),-sin(b),0,sin(b),cos(b)),Z=mat3(cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1),Y=mat3(cos(c),0,sin(c),0,1,0,-sin(c),0,cos(c));return Z*X*Y;}
vec3 loc(vec3 p){return giro()*(p-CP);}
vec2 tx(vec3 q){return vec2(q.x/2.05+.5,q.y/2.35+.5);}
float pedra(vec3 q){float d=length(q-vec3(0,.0,-2.3))-3.0;
  d=max(d,dot(q,normalize(vec3(.96,.2,-.12)))-.86);d=max(d,dot(q,normalize(vec3(-.95,.24,-.1)))-.82);d=max(d,dot(q,normalize(vec3(-.82,-.6,.1)))-.92);d=max(d,dot(q,normalize(vec3(.62,.78,.05)))-1.02);d=max(d,dot(q,normalize(vec3(-.5,.86,.1)))-1.1);d=max(d,dot(q,normalize(vec3(.66,-.74,-.1)))-.96);d=max(d,dot(q,normalize(vec3(-.12,-.98,.1)))-1.12);d=max(d,dot(q,vec3(0,0,-1))-.6);d=max(d,dot(q,normalize(vec3(.74,-.1,.66)))-.94);d=max(d,dot(q,normalize(vec3(-.6,-.34,.72)))-.92);d=max(d,dot(q,normalize(vec3(.3,.7,.62)))-1.06);d=max(d,dot(q,normalize(vec3(.34,-.72,.62)))-1.02);
  float liso=smoothstep(.42,.56,q.z)*smoothstep(.95,.62,abs(q.x));d=max(d,.34-length(q-vec3(1.02,.52,.66)));d=max(d,.4-length(q-vec3(-.86,-.82,.72)));
  d+=mix(.06,.004,liso)*(fb(q*2.4+1.)-.5)*1.5+mix(.02,0.,liso)*(abs(fb(q*6.)-.5)-.12);return d*.8;}
float elo(vec3 p,vec3 a,vec3 b,float s){vec3 d=normalize(b-a);vec3 u=normalize(cross(d,vec3(.13,.2,1.))),v=cross(d,u);vec3 q=p-a;float L=length(b-a);float x=dot(q,d);float i=clamp(floor(x/s+.5),0.,floor(L/s));vec2 w=vec2(dot(q,u),dot(q,v));if(mod(i,2.)>.5)w=w.yx;vec3 z=vec3(x-i*s,w);z.x=max(abs(z.x)-s*.34,0.);return length(vec2(length(z.xy)-s*.36,z.z))-s*.135;}
float volta(vec3 q){float a=atan(q.z,q.x);float r=length(q.xz*vec2(1.,1.18));float y=q.y+.62+.1*sin(a*2.+.5)-.22*q.x;float R=1.02;float n=a/(2.*PI)*30.;float i=floor(n+.5);vec3 z=vec3((n-i)*.214,y,r-R);if(mod(i,2.)>.5)z.yz=z.zy;z.x=max(abs(z.x)-.072,0.);return (length(vec2(length(z.xy)-.078,z.z))-.03)*.7;}
float chao(vec2 z){return .32*(fb(vec3(z*.55,1.))-.5)+.05*fb(vec3(z*3.,2.))-.02;}
vec2 mapa(vec3 p){vec2 r=vec2((p.y-chao(p.xz))*.8,1.);vec3 q=loc(p);float l=length(q)-1.65;if(l<.2){r=menor(r,vec2(pedra(q)+.012*textureLod(uTex,tx(q),0.).r*step(0.,q.z),2.));r=menor(r,vec2(volta(q),3.));}else r=menor(r,vec2(l,2.));
  mat3 g=transpose(giro());vec3 a=CP+g*vec3(-.98,-.42,.1),b=CP+g*vec3(1.0,-.84,.1),c=CP+g*vec3(.1,-.74,.85);r=menor(r,vec2(elo(p,a,vec3(-2.25,.1,.75),.2)*.8,3.));r=menor(r,vec2(elo(p,b,vec3(2.3,.1,.55),.2)*.8,3.));r=menor(r,vec2(elo(p,c,vec3(.35,.05,2.1),.2)*.8,3.));
  for(int i=0;i<3;i++){vec3 e=i==0?vec3(-2.3,.08,.78):i==1?vec3(2.36,.08,.56):vec3(.36,.04,2.16);r=menor(r,vec2(min(cone2(p,e-vec3(0,.2,0),e+vec3(0,.14,0),.05,.07),toro((p-e-vec3(0,.12,0)).xzy,.1,.03)),3.));}
  // caverna e vidro azul que o raio deixou no chão
  float w=9.-length((p-vec3(0,1.5,-1.))*vec3(1.,1.25,1.))-1.5*fb(p*.45)-.35*fb(p*1.6);r=menor(r,vec2(w*.55,4.));
  vec2 e=floor(p.xz/1.15);vec2 o=(vec2(h2(e),h2(e+9.))-.5)*.5;vec2 z=(fract(p.xz/1.15)-.5)*1.15-o,cz=p.xz-z;float te=h2(e+4.);if(length(cz)>1.35&&te>.42&&p.z<2.6){vec3 k=vec3(z.x,p.y-chao(cz),z.y);k.xy*=gira((h2(e+2.)-.5)*.8);float H=.25+.75*te*te*smoothstep(1.,4.,length(cz));float c=max(max(abs(k.x),abs(k.x)*.5+abs(k.z)*.87)-.13*(1.-k.y/H*.9),k.y-H);r=menor(r,vec2(c*.6,5.));}else r=menor(r,vec2(max(.2,p.y-1.4),5.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(-.35,1.75,6.4);ta=vec3(0,1.42,0);f=1.62;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-4.2,4.6,3.6);c=vec3(1.,.6,.28)*11.;d=9.;}else if(i==1){p=vec3(3.4,3.8,-3.2);c=vec3(.3,.42,1.)*13.;d=7.;}else{p=CP+vec3(0,-1.32,.7);c=vec3(.3,.4,1.)*1.6;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.035,.05),vec3(.05,.055,.11),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(.02,.02,.06);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=18.;m.tinta=1.;
  if(id<1.5){m.cor=mix(vec3(.24,.18,.15),vec3(.12,.1,.12),fb(p*2.));float v=smoothstep(2.4,.4,length(p.xz)+.8*(fb(p*2.3)-.5));m.cor=mix(m.cor,vec3(.05,.08,.17),v*.8);m.bri=mix(.06,1.,v);m.exp_=40.;}
  else if(id<2.5){vec3 q=loc(p);float liso=smoothstep(.42,.56,q.z)*smoothstep(.95,.62,abs(q.x));m.cor=mix(vec3(.075,.065,.07),vec3(.013,.012,.015),liso)*(.6+.9*fb(q*5.));m.bri=mix(.6,.42,liso);m.exp_=mix(20.,50.,liso);vec2 t=tx(q);float fr=step(0.,q.z)*liso,u=textureLod(uTex,t,0.).r*fr,h3=textureLod(uTex,t,3.6).r*fr,h5=textureLod(uTex,t,5.2).r*fr,vivo=.35+.9*smoothstep(.3,.62,fb(vec3(q.xy*1.3,8.4)));m.emi=vec3(.3,.42,1.)*u*1.5*vivo+vec3(.7,.85,1.)*u*1.3*vivo*vivo+vec3(.16,.2,.95)*(h3*.34+h5*.22)*vivo*vivo;}
  else if(id<3.5){m.cor=vec3(.2,.17,.16)*(.7+.6*fb(p*9.));m.cor=mix(m.cor,vec3(.34,.15,.07),smoothstep(.5,.75,fb(p*6.+3.))*.7);m.bri=1.1;m.exp_=22.;}
  else if(id<4.5){m.cor=mix(vec3(.2,.16,.16),vec3(.11,.1,.13),fb(p*1.3));m.cor*=.7+.5*fb(p*vec3(1.,7.,1.));}
  else{m.cor=vec3(.09,.17,.34)*(.6+.7*fb(p*4.));m.bri=1.5;m.exp_=44.;m.emi=vec3(.03,.06,.2)*(.4+pow(1.-abs(dot(n,rd)),2.));}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec3 e=CP+vec3(0,.05,.9)-ro;float d=dot(e,rd);vec3 z=ro+rd*d-CP-vec3(0,.05,.9);c+=vec3(.12,.15,.6)*.05*exp(-dot(z,z)*.55);
  for(int i=0;i<40;i++){float j=float(i);vec2 s=vec2((h2(vec2(j,1.))-.5)*.95,h2(vec2(j,2.))*.75-.33);float l=length((uv-s)*vec2(1.,.62));c+=vec3(.45,.6,1.3)*smoothstep(.0032*(.6+h2(vec2(j,5.))),.0,l);}
  return c;}
