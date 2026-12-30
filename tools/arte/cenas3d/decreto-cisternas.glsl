// Água de Halfhap: cisterna de pedra, uma fresta de luz e o copo de barro azul na borda.
#define LONGE 16.
#define PASSO .8
#define NLUZ 3
#define NEVOA 9.
#define AMOSTRAS 4
const float AGUA=-.72;
float copo(vec3 p){float r=.27+.1*smoothstep(0.,.75,p.y)+.02*sin(p.y*7.);float d=max(length(p.xz)-r,abs(p.y-.36)-.36);d=max(d,-max(length(p.xz)-r+.045,.08-p.y));d=su(d,toro(p-vec3(0,.72,0),.35,.024),.02);float a=toro((p-vec3(-.4,.38,0)).xzy*vec3(1.,1.,.8),.17,.035);a=max(a,p.x+.3);return min(d*.9,a)+.003*sin(p.y*50.);}
vec2 solido(vec3 p){
  float bor=p.z-1.15+.0;float curva=length(p.xz-vec2(0,-5.4))-5.7;vec2 b=blocos(vec2(atan(p.x,p.z+5.4)*6.2,p.y+.32),vec2(1.15,.62));
  float m=max(p.y+.02*(1.-b.x),max(-curva,curva-1.9));m=max(m,-p.y-6.);m+=.02*(fb(p*4.)-.5);vec2 r=vec2(m*.85,1.);r=menor(r,vec2(copo(p-vec3(.12,0,1.12)),2.));
  // salão: paredes, colunas e abóbada
  float par=8.2+p.z;vec2 b2=blocos(p.xy,vec2(1.3,.62));par-=.05*b2.x;r=menor(r,vec2(par*.8,3.));r=menor(r,vec2(4.2-abs(p.x)-.0,3.));
  vec3 q=p;q.x=abs(q.x)-2.35;for(int i=0;i<2;i++){float z=-3.2-float(i)*3.;vec3 c=q-vec3(0,0,z);float d=max(length(c.xz)-.36,p.y-1.9);d=min(d,caixa(c-vec3(0,1.95,0),vec3(.52,.13,.52),.03));d=min(d,caixa(c-vec3(0,1.72,0),vec3(.43,.08,.43),.03));float ar=abs(length(vec2(q.x+2.35,p.y-2.05))-2.35)-.3;ar=max(ar,max(abs(p.z-z)-.36,2.05-p.y));d=min(d,ar);r=menor(r,vec2(d*.85,4.));}
  float ab=3.9-length(vec2(p.x*.8,p.y-1.));ab=max(ab,-(length((p-vec3(-1.5,4.6,-5.))*vec3(1.,.4,1.))-.75));r=menor(r,vec2(ab*.7,3.));
  return r;}
vec2 mapa(vec3 p){vec2 r=solido(p);float o=.006*sin(p.x*7.+p.z*3.+2.*fb(p*2.))+.005*sin(p.z*13.-p.x*4.)+.012*sin(length(p.xz-vec2(-1.2,-3.6))*15.)*exp(-length(p.xz-vec2(-1.2,-3.6))*1.1);return menor(r,vec2(p.y-AGUA-o,5.));}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.1,1.95,5.5);ta=vec3(0,.62,-.6);f=1.5;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-2.4,6.2,-2.6);c=vec3(.95,.9,.68)*22.;d=0.;}else if(i==1){p=vec3(2.8,3.4,4.2);c=vec3(1.,.62,.32)*4.6;d=7.;}else{p=vec3(-1.2,.6,-3.4);c=vec3(.4,.9,.95)*2.;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.03,.06,.07),vec3(.045,.07,.085),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(.012,.035,.045);}
vec3 pedraCor(vec3 p,vec3 n,float id){vec2 b=id<1.5?blocos(abs(n.y)>.6?vec2(atan(p.x,p.z+5.4)*6.2,1.):vec2(atan(p.x,p.z+5.4)*6.2,p.y+.32),vec2(1.15,.62)):blocos(p.xy,vec2(1.3,.62));vec3 c=(id<1.5?vec3(.4,.35,.29):id<3.5?vec3(.2,.24,.24):vec3(.28,.29,.27))*(.72+.4*b.y)*mix(.45,1.,b.x)*(.75+.5*fb(p*5.));return mix(c,vec3(.1,.17,.12),smoothstep(-.1,-.7,p.y)*.7);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=20.;m.tinta=1.;
  if(id>1.5&&id<2.5){vec3 q=p-vec3(.12,0,1.12);m.cor=vec3(.08,.2,.5)*(.8+.4*fb(p*6.));float f=smoothstep(.02,.012,abs(q.y-.56))+smoothstep(.014,.008,abs(q.y-.5));f+=smoothstep(.02,.01,abs(q.y-.2-.045*sin(atan(q.z,q.x)*12.)));m.cor=mix(m.cor,vec3(.75,.68,.5),clamp(f,0.,1.)*.8);if(length(q.xz)<.3&&q.y>.05&&n.y>.0&&q.y<.6)m.cor=vec3(.08,.2,.24);m.bri=.75;m.exp_=34.;}
  else if(id<4.5){m.cor=pedraCor(p,n,id);float ca=0.;if(p.y<2.5&&id>2.5){float f=fb(vec3(p.xy*1.6,p.z+2.));ca=smoothstep(.035,.0,abs(f-.5))*smoothstep(2.4,-.6,p.y);m.emi=vec3(.25,.6,.55)*ca*.25;}}
  else {vec3 rr=reflect(rd,normalize(n*vec3(2.2,1.,2.2)));float t=.06;vec2 h=vec2(1.,1.);for(int i=0;i<46;i++){h=solido(p+rr*t);if(h.x<.012||t>13.)break;t+=h.x;}vec3 c=vec3(.02,.05,.06);if(t<13.){vec3 w=p+rr*t;c=pedraCor(w,vec3(0,0,1),h.y)*(.15+1.3*exp(-.5*length(w-vec3(-1.4,2.,-4.6))));}
    float F=.12+.8*pow(1.-max(dot(-rd,n),0.),3.);m.cor=vec3(.01,.05,.06);m.emi=c*F*1.5+vec3(.02,.1,.11)*(1.-F);m.emi+=vec3(.8,1.,.85)*.55*exp(-1.3*length((p.xz-vec2(-1.2,-3.6))*vec2(1.,.7)));m.bri=1.2;m.exp_=120.;}
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){vec3 a=vec3(-1.9,4.6,-4.8),d=normalize(vec3(-1.2,AGUA,-3.6)-a);float s=0.;for(int i=0;i<26;i++){float k=2.5+float(i)*.36+h2(gl_FragCoord.xy)*.3;if(k>t)break;vec3 p=ro+rd*k,q=p-a;float l=dot(q,d);vec3 e=q-d*l;s+=pow(smoothstep(.85,.0,length(e)),1.6)*(.6+.6*fb(p*2.3))*step(0.,l);}c+=vec3(.75,.85,.62)*s*.15;
  for(int i=0;i<18;i++){float j=float(i);vec2 g=vec2(-.2+.34*(h2(vec2(j,3.))-.5)+.12*h2(vec2(j,8.)),.42-.8*h2(vec2(j,5.)));c+=vec3(.9,.95,.7)*.5*smoothstep(.004,.0,length(uv-g));}return c;}
