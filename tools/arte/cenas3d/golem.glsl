// O golem de Edvin Sallow. uQ = 0: parado na estrada de Tilverton, com a testa em branco. uQ = 1: retrato, com DEFENDE gravado.
#define LONGE 60.
#define PASSO .72
#define NLUZ 3
#define NEVOA 22.
#define DENSA .035
#define AMOSTRAS 4
bool RET(){return uQ>.5;}
float reb(vec3 p,vec3 c,float r){return elip(p-c,vec3(r,r,r*.6));}
vec3 gl(vec3 p){p-=vec3(.75,0,0);p.xz*=gira(RET()?.12:-.38);return p;}
vec2 golem(vec3 p){vec3 a=vec3(abs(p.x),p.yz);
  // tronco: barril de placas
  float t=elip(p-vec3(0,2.32,0),vec3(.98,.95,.72));t=su(t,caixa(p-vec3(0,2.62,.05),vec3(.82,.42,.5),.2),.15);t=max(t,1.55-p.y);t+=.022*smoothstep(.03,.0,abs(p.y-2.3+.12*p.x*p.x))+.022*smoothstep(.025,.0,abs(p.x))*step(p.y,2.3);
  float s=1e3;for(int i=0;i<5;i++){float x=.12+.2*float(i);vec3 c=vec3(x,2.4-.12*x*x,0.);c.z=.74*sqrt(max(1.-x*x/1.02,0.));s=min(s,reb(a,c,.05));}
  float bac=elip(p-vec3(0,1.42,0),vec3(.66,.36,.5));t=min(t,bac);vec2 r=vec2(t,1.);
  // cabeça sem pescoço: elmo de chapa com testeira lisa
  vec3 h=p-vec3(0,3.52,.12);h.yz*=gira(-.08);float c=caixa(h,vec3(.43,.46,.42),.17);c=su(c,elip(h-vec3(0,.25,0),vec3(.47,.36,.45)),.08);float te=caixa(h-vec3(0,.2,.4),vec3(.42,.17,.07),.03);float so=caixa(h-vec3(0,-.02,.44),vec3(.45,.05,.08),.02);float qx=caixa(h-vec3(0,-.33,.33),vec3(.33,.16,.16),.05);qx+=.035*smoothstep(.02,.0,abs(abs(fract(h.x*7.)-.5)-.0)*.14)*step(-.42,h.y)*step(h.y,-.25);c=min(c,min(te,min(so,qx)));c=max(c,-caixa(vec3(abs(h.x)-.19,h.y+.12,h.z-.5),vec3(.1,.045,.12),.01));
  if(RET())c+=.009*textureLod(uTex,vec2(h.x/.8+.5,(h.y-.2)/.8+.5),0.).r*step(.4,h.z)*step(abs(h.y-.2),.15);r=menor(r,vec2(c,2.));s=min(s,min(reb(vec3(abs(h.x),h.yz),vec3(.37,.32,.475),.035),reb(vec3(abs(h.x),h.yz),vec3(.37,.08,.475),.035)));
  r=menor(r,vec2(length(vec3(abs(h.x)-.19,h.y+.12,h.z-.42))-.05,4.));
  // ombros, braços e punhos
  float o=length((a-vec3(1.12,2.86,0))*vec3(1.,1.12,1.))-.46;o+=.02*smoothstep(.03,.0,abs(a.y-2.8));o=min(o,cone2(a,vec3(1.2,2.72,0),vec3(1.38,1.95,.08),.2,.17));o=min(o,length(a-vec3(1.38,1.92,.1))-.24);o=min(o,cone2(a,vec3(1.38,1.85,.1),vec3(1.4,1.12,.32),.24,.33));o=min(o,toro((a-vec3(1.4,1.1,.33)).xyz,.27,.07));float pu=caixa(a-vec3(1.4,.78,.4),vec3(.26,.24,.27),.1);pu+=.03*smoothstep(.03,.0,abs(fract((a.z-.4)*4.8)-.5)*.2)*step(a.y,.8);o=min(o,pu);r=menor(r,vec2(o,1.));for(int i=0;i<4;i++){float w=float(i)*.62-.95;s=min(s,reb(a.xzy*vec3(1,1,1),vec3(1.12+.42*sin(w),.0+.40*cos(w)*.95,2.95).xyz,.045));}
  // pernas
  float l=cone2(a,vec3(.4,1.35,0),vec3(.46,.72,.06),.25,.22);l=min(l,length(a-vec3(.46,.72,.08))-.26);l=min(l,cone2(a,vec3(.46,.68,.05),vec3(.5,.16,0),.22,.31));l=min(l,caixa(a-vec3(.5,.13,.12),vec3(.3,.13,.42),.07));r=menor(r,vec2(l,1.));r=menor(r,vec2(s,3.));return r;}
float chao(vec2 z){return .3*(fb(vec3(z*.35,1.))-.5)+.03*fb(vec3(z*3.,2.));}
vec2 carro(vec3 p){vec3 q=p-vec3(-2.75,.95,-1.5);q.xz*=gira(.5);float d=caixa(q,vec3(1.5,.07,.8),.02);d=min(d,caixa(vec3(q.x,q.y-.24,abs(q.z)-.82),vec3(1.55,.2,.04),.01)+.012*smoothstep(.02,.0,abs(fract(q.y*5.)-.5)*.2));vec3 w=vec3(abs(q.x)-.85,q.y+.3,abs(q.z)-1.);float R=length(w.xy);float rd=max(abs(R-.6)-.06,abs(w.z)-.05);rd=min(rd,max(R-.12,abs(w.z)-.12));float an=mod(atan(w.y,w.x)+.3926,.7854)-.3926;rd=min(rd,max(max(abs(R*sin(an))-.032,R-.6),abs(w.z)-.03));d=min(d,rd);d=min(d,capsula(vec3(q.x,q.y,abs(q.z)-.35),vec3(1.5,0,0),vec3(3.2,-.75,.05),.055));vec2 r=vec2(d,6.);float f=elip(q-vec3(-.05,.55,0),vec3(1.5,.8,.86))+.24*(fb(q*vec3(3.,5.,3.))-.5)+.05*sin(q.x*31.+q.y*17.+fb(q*5.)*8.);return menor(r,vec2(f*.6,7.));}
vec2 mapa(vec3 p){vec3 q=gl(p);float l=length(q-vec3(0,2.,0))-2.6;vec2 r=l<.2?golem(q):vec2(l,1.);if(RET())return r;
  r=menor(r,vec2((p.y-chao(p.xz))*.85,5.));float lc=length(p-vec3(-2.6,1.,-1.5))-3.3;r=menor(r,lc<.2?carro(p):vec2(lc,6.));
  // feno preso no golem e no chão
  float f=elip(q-vec3(-.05,4.12,.0),vec3(.5,.16,.42));f=min(f,elip(q-vec3(1.15,3.3,0),vec3(.42,.12,.34)));f+=.12*(fb(q*vec3(5.,8.,5.))-.5)+.03*sin(q.x*47.+q.z*39.);f=min(f,(elip(p-vec3(-1.1,.02,.9),vec3(.75,.14,.5))+.1*(fb(p*7.)-.5)));r=menor(r,vec2(f*.6,7.));
  // escada encostada, com o buril no degrau
  vec3 e=q-vec3(-.55,0,1.15);vec3 u=normalize(vec3(.05,3.05,-.55));float x=dot(e,u);vec3 b=vec3(abs(e.x-.05*e.y*.3)-.24,x,dot(e,normalize(cross(vec3(1,0,0),u))));float es=max(max(abs(b.x)-.04,abs(b.z)-.035),abs(x-1.6)-1.62);float dg=max(length(vec2(fract(x/.4)*.4-.2,b.z))-.03,max(b.x-.02,abs(x-1.6)-1.5));r=menor(r,vec2(min(es,dg)*.9,6.));
  return r;}
void camera(out vec3 ro,out vec3 ta,out float f){if(RET()){ro=vec3(.4,3.5,7.2);ta=vec3(.75,3.24,0);f=3.7;}else{ro=vec3(-.8,2.1,9.2);ta=vec3(-.35,2.05,0);f=1.75;}}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-12.,12.,14.);c=vec3(1.,.7,.42)*150.;d=10.;}else if(i==1){p=vec3(14.,9.,-6.);c=vec3(.5,.5,.85)*92.;d=0.;}else{p=vec3(.2,.5,4.);c=vec3(.9,.6,.4)*1.3;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.13,.09,.08),vec3(.17,.18,.29),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){float y=uv.y;vec3 c=mix(vec3(1.,.68,.4),vec3(.33,.36,.62),smoothstep(-.12,.5,y));float n=fb(vec3(uv*vec2(3.,9.)+vec2(.4,.1),3.));c=mix(c,vec3(1.,.78,.6),smoothstep(.48,.76,n)*.7);float L=.0028;vec3 TI=vec3(.16,.09,.14);float h=.05+.16*(fb(vec3(uv.x*2.3+3.,1.,1.))-.4)+.02*fb(vec3(uv.x*15.,1.,2.));c=mix(vec3(.56,.44,.56),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.45,1.,smoothstep(0.,L,abs(y-h))));h=-.045+.12*(fb(vec3(uv.x*3.1+8.,1.,1.))-.4)+.015*fb(vec3(uv.x*22.,1.,2.));c=mix(mix(vec3(.5,.36,.25),vec3(.38,.27,.24),fb(vec3(uv*vec2(12.,20.),1.))),c,smoothstep(-.002,.002,y-h));c=mix(TI,c,mix(.25,1.,smoothstep(0.,L,abs(y-h))));return c;}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.08;m.exp_=18.;m.tinta=1.;vec3 q=gl(p);
  if(id<3.5){float f=fb(q*3.5),g=fb(q*9.+3.);m.cor=mix(vec3(.05,.054,.07),vec3(.125,.13,.155),f);if(id>1.5&&id<2.5)m.cor*=1.15;float fe=smoothstep(.55,.72,fb(q*2.2+7.)*.7+g*.35)+smoothstep(.62,.8,fb(vec3(q.x*7.,q.y*1.1,q.z*7.)))*.6;m.cor=mix(m.cor,vec3(.4,.17,.07),clamp(fe,0.,1.)*.75);m.bri=mix(1.35,.25,clamp(fe,0.,1.));m.exp_=20.;if(id>2.5){m.cor=vec3(.34,.27,.17);m.bri=1.6;}
    if(id>1.5&&id<2.5){vec3 h=q-vec3(0,3.52,.12);h.yz*=gira(-.08);if(h.z>.42&&abs(h.y-.2)<.16&&abs(h.x)<.4){float u=textureLod(uTex,vec2(h.x/.8+.5,(h.y-.2)/.8+.5),0.).r;if(RET())m.cor=mix(vec3(.15,.155,.175),vec3(1.,.5,.14)*.5,u);else{m.cor=mix(vec3(.16,.165,.185)*(.85+.3*fb(vec3(h.x*4.,h.y*40.,1.))),vec3(.06,.05,.05),u*smoothstep(.5,.62,fb(vec3(h.xy*9.,2.)))*.55);}}}}
  else if(id<4.5){m.cor=vec3(.5,.4,.2);m.bri=1.4;if(RET())m.emi=vec3(1.,.5,.12)*.55;}
  else if(id<5.5){float x=p.x-.35*p.z*.0+.9*sin(p.z*.35)+.25;float e=smoothstep(1.75,1.25,abs(x)+.35*(fb(p*2.)-.5));float su=smoothstep(.13,.05,abs(abs(x)-.75))*.35;m.cor=mix(mix(vec3(.31,.31,.13),vec3(.42,.35,.17),fb(p*.9)),vec3(.5,.38,.26),e)*(.75+.45*fb(p*6.))*(1.-su*e);}
  else if(id<6.5)m.cor=vec3(.38,.24,.13)*(.65+.55*fb(p*vec3(5.,16.,5.)));
  else m.cor=mix(vec3(.62,.44,.16),vec3(.86,.68,.32),ru(p*vec3(26.,38.,26.)));
  return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
