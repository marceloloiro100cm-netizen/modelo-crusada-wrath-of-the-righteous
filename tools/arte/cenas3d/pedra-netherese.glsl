// Lasca de pedra netherese: uma face curva e polida, com letras gravadas; o resto é quebra. Meio embrulhada em linho cru, sobre a mesa.
#define LONGE 14.
#define PASSO .72
#define NLUZ 3
#define NEVOA 6.5
#define AMOSTRAS 4
const vec3 CP=vec3(.12,.74,0.); // centro da pedra
mat3 giro(){float a=.34,b=-.5,c=.28;mat3 X=mat3(1,0,0,0,cos(b),-sin(b),0,sin(b),cos(b)),Z=mat3(cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1),Y=mat3(cos(c),0,sin(c),0,1,0,-sin(c),0,cos(c));return Z*X*Y;}
vec3 loc(vec3 p){return giro()*(p-CP);}
float runa(vec3 q){vec2 t=vec2(q.x/1.5+.5,q.y/2.05+.5);if(t.x<0.||t.x>1.||t.y<0.||t.y>1.||q.z<0.)return 0.;return textureLod(uTex,t,0.).r;}
float pedra(vec3 q){
  float d=length(q-vec3(0,0,-2.35))-2.78; // face curva: pedaço de uma esfera grande
  d=max(d,dot(q,normalize(vec3(.95,.24,-.1)))-.56); d=max(d,dot(q,normalize(vec3(-.93,.33,-.06)))-.52); d=max(d,dot(q,normalize(vec3(-.8,-.62,.12)))-.66); d=max(d,dot(q,normalize(vec3(.52,.86,0.)))-.88);
  d=max(d,dot(q,normalize(vec3(-.42,.9,.12)))-.98); d=max(d,dot(q,normalize(vec3(.5,-.86,-.1)))-.8); d=max(d,dot(q,normalize(vec3(-.12,-.98,.1)))-.92); d=max(d,dot(q,vec3(0,0,-1))-.34); d=max(d,dot(q,normalize(vec3(.72,-.1,.68)))-.6); d=max(d,dot(q,normalize(vec3(-.2,.78,.6)))-.86); d=max(d,dot(q,normalize(vec3(.62,.52,.6)))-.74); d=max(d,dot(q,normalize(vec3(-.55,-.35,.76)))-.63);
  d=max(d,dot(q,normalize(vec3(.34,-.62,.72)))-.72); d=max(d,dot(q,normalize(vec3(-.62,.42,.66)))-.7); d=max(d,dot(q,normalize(vec3(.9,-.5,.35)))-.66);
  float liso=smoothstep(.36,.44,q.z)*smoothstep(.62,.4,abs(q.x));
  float c=length(q-vec3(.78,.42,.5))-.3; d=max(d,-su(c,-c*.0+9.,.01)); c=length(q-vec3(-.62,-.78,.52))-.34; d=max(d,-c); // lascas em concha
  d+=mix(.05,.003,liso)*(fb(q*3.1+1.)-.5)*1.5+mix(.02,0.,liso)*(abs(fb(q*8.)-.5)-.12)+mix(.0035,0.,liso)*sin(length(q-vec3(.9,.5,.6))*38.+fb(q*3.)*5.); return d*.8; }
float pregas(vec2 z){return fb(vec3(z*1.35,2.))*.24+.085*pow(abs(sin(z.x*2.6+z.y*1.5+fb(vec3(z*1.1,5.))*7.)),2.2)+.05*pow(abs(sin(z.y*4.2-z.x*2.1+fb(vec3(z*1.7,9.))*6.)),2.5);}
float borda(vec2 z){z=gira(.42)*(z-vec2(-.1,.05));vec2 b=abs(z)-vec2(1.75,1.42)+.12*sin(z.yx*3.1+1.);return max(b.x,b.y);}
float panoD(vec3 p,float ds,vec3 q){
  float r=length((p.xz-CP.xz)*vec2(.92,1.05)); float ninho=.27*smoothstep(1.4,.6,r)*(.62+.6*smoothstep(.5,-.9,p.z+p.x*.55)); float h=.02+pregas(p.xz)*smoothstep(0.,.5,-borda(p.xz)+.1)+ninho; float d=(p.y-h)*.62; d=max(d,borda(p.xz)*.7); d=max(d,-(p.y-h+.05)*.62);
  float o=(fb(vec3(q*2.1+4.))-.5)*.2+.035*sin(q.x*13.+q.y*9.+fb(q*3.)*8.); float veste=abs(ds-.05-max(o,-.02)*.6)-.014; veste=max(veste,q.y+.6+q.x*.5+.16*sin(q.x*4.+q.z*3.)+(fb(q*3.3)-.5)*.3); return su(d,veste*.7,.11);}
float vela(vec3 p){p-=vec3(-2.05,0,-1.62);float d=cil(p-vec3(0,.42,0),.42,.2-.012*sin(p.y*23.+atan(p.z,p.x)*5.),.03);d=su(d,capsula(p,vec3(.19,.3,.07),vec3(.17,.72,.05),.035),.05);d=su(d,capsula(p,vec3(-.1,.42,.17),vec3(-.08,.76,.14),.03),.05);return d;}
float castical(vec3 p){p-=vec3(-2.05,0,-1.62);float d=cil(p-vec3(0,.05,0),.03,.5,.02);d=min(d,toro(p-vec3(0,.09,0),.49,.035));return min(d,toro((p-vec3(.62,.14,.06)).xzy,.13,.03));}
float cordao(vec3 p){float d=9.;vec3 a=vec3(1.35,.04,.98);for(int i=1;i<11;i++){float t=float(i)/10.;vec3 b=vec3(1.35+1.15*t+.1*sin(t*9.),.04,.98-.55*sin(t*5.2)-.2*t);d=min(d,capsula(p,a,b,.034));a=b;}return d;}
vec2 mapa(vec3 p){
  vec2 r=vec2(p.y+.004*0.,1.); vec3 q=loc(p); float lim=length(p-CP)-1.75; if(lim<.3){float ds=pedra(q);r=menor(r,vec2(ds+.007*runa(q),2.));r=menor(r,vec2(panoD(p,ds,q),3.));}else r=menor(r,vec2(max(lim-.1,.1),3.));
  float z=length(p.xz-vec2(-2.05,-1.62)); if(z<1.2){r=menor(r,vec2(vela(p),4.));r=menor(r,vec2(castical(p),5.));}else r=menor(r,vec2(z-1.,4.));
  r=menor(r,vec2(cordao(p),6.)); return r; }
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.42,2.9,4.1);ta=vec3(-.18,.68,-.1);f=1.86;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-2.05,1.42,-1.3);c=vec3(1.,.56,.22)*7.2;d=9.;}else if(i==1){p=vec3(2.6,4.6,3.2);c=vec3(.5,.55,.72)*3.1;d=5.;}else{p=CP+vec3(.12,.2,1.5);c=vec3(.3,.38,1.)*1.1;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.05,.035,.045),vec3(.075,.085,.13),n.y*.5+.5)*1.25;}
vec3 fundo(vec3 rd,vec2 uv){return vec3(.012,.008,.014);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){
  Mat m;m.emi=vec3(0);m.bri=.1;m.exp_=20.;m.tinta=1.;
  if(id<1.5){float s;m.cor=madeira(p.xz*vec2(1.,1.)+vec2(0,.2),.62,s);float mancha=smoothstep(.55,.75,fb(vec3(p.xz*1.7,3.)));m.cor*=1.-.3*mancha;m.bri=.12*s;m.exp_=26.;}
  else if(id<2.5){vec3 q=loc(p);vec3 R=giro()*rd;float liso=smoothstep(.38,.46,q.z)*smoothstep(.66,.45,abs(q.x));m.cor=mix(vec3(.07,.06,.066),vec3(.011,.01,.0125),liso)*(.6+.9*fb(q*7.));m.bri=mix(.7,.5,liso);m.exp_=mix(22.,60.,liso);
    // luz de dentro: veios vistos através do vidro escuro, com paralaxe
    float v=0.;for(int k=1;k<5;k++){vec3 s=q+R*.07*float(k);float f=abs(fb(s*2.3+vec3(3.,1.,7.))-.5);v+=smoothstep(.045,.0,f)*exp(-float(k)*.45);}
    vec2 tx=vec2(q.x/1.5+.5,q.y/2.05+.5);float fr=step(0.,q.z)*liso,u=runa(q)*liso,h3=textureLod(uTex,tx,3.6).r*fr,h5=textureLod(uTex,tx,5.2).r*fr;float vivo=smoothstep(.3,.62,fb(vec3(q.xy*1.5,8.4)))*(1.-.55*smoothstep(.1,.95,length(q.xy-vec2(.02,-.1))));
    m.emi=vec3(.3,.42,1.)*u*(.1+3.2*vivo)+vec3(.7,.85,1.)*u*2.6*vivo*vivo+vec3(.16,.2,.95)*(h3*.42+h5*.3)*vivo*vivo+vec3(.2,.13,.75)*v*(.012+.12*vivo);
    float quina=smoothstep(.6,.78,fb(q*9.+2.))*(1.-liso);m.cor+=quina*vec3(.05,.045,.05);}
  else if(id<3.5){float tr=.5+.5*sin(p.x*330.+sin(p.z*30.)*.6),ur=.5+.5*sin(p.z*330.+sin(p.x*28.)*.6);m.cor=vec3(.56,.47,.35)*(.84+.08*tr*ur+.22*fb(p*5.));m.cor*=1.-.35*smoothstep(.58,.72,fb(p*2.3+3.));m.bri=.02;float b=borda(p.xz);if(abs(b+.1)<.012&&p.y<.5)m.cor*=.55;}
  else if(id<4.5){m.cor=vec3(.78,.62,.4);m.bri=.25;float y=p.y;m.emi=vec3(1.,.5,.16)*.9*smoothstep(.35,.86,y);}
  else if(id<5.5){m.cor=vec3(.34,.2,.07);m.bri=1.1;m.exp_=28.;}
  else{m.cor=vec3(.4,.29,.17)*(.7+.4*sin((p.x+p.z)*120.));m.bri=.03;}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){ // chama
  vec3 f=vec3(-2.05,1.02,-1.62);vec3 k=f-ro;float d=dot(k,rd);vec3 q=ro+rd*d-f;if(d<t+.3){float y=clamp((q.y+.12)/.44,0.,1.);float l=length(vec2(q.x+.02*sin(y*6.),max(abs(q.y-.08)-.16,0.)*.8));float w=.085*sin(pow(1.-y,.62)*PI*.92+.1);float a=smoothstep(w,w*.35,l)*step(-.12,q.y)*step(q.y,.33);c=mix(c,vec3(3.4,2.1,.78),a);c+=vec3(1.,.48,.15)*.5*exp(-dot(q,q)*3.6)+vec3(1.,.6,.25)*.7*exp(-dot(q,q)*26.);}
  vec3 g=CP+giro()[2]*0.+vec3(0.,.15,.5);vec3 e=g-ro;float de=dot(e,rd);vec3 z=ro+rd*de-g;c+=vec3(.12,.13,.55)*.018*exp(-dot(z,z)*2.4);return c;}
