// Lavadeiras do Cais: duas pás de lavar roupa cruzadas, o cesto, o sabão e o estandarte novo (só retrato).
#define LONGE 20.
#define PASSO .75
#define NLUZ 3
#define NEVOA 20.
#define AMOSTRAS 4
float pa(vec3 p){float d=cone2(p,vec3(0,-1.9,0),vec3(0,.75,0),.075,.09);float w=.36-.05*(p.y-1.2);float b=caixa(p-vec3(0,1.32,0),vec3(.35+.05*(p.y-1.3),.72,.075),.05);b=max(b,-max(length(p.xy-vec2(0,1.75))-.07,-1.));b+=.018*smoothstep(.02,.0,abs(fract(p.y*5.)-.5)*.2)*step(.0,p.z);d=su(d,b,.08);return min(d,length(p-vec3(0,-1.92,0))-.115);}
vec2 mapa(vec3 p){vec3 a=p-vec3(0,1.75,-.05),b=p-vec3(0,1.75,.16);a.xy*=gira(.56);b.xy*=gira(-.56);vec2 r=vec2(min(pa(a),pa(b))*.85,1.);
  vec3 c=p-vec3(0,.35,.55);float R=.92+.16*c.y;float an=atan(c.z,c.x);float ce=max(abs(length(c.xz)-R)-.05,abs(c.y)-.5);ce+=.035*sin(an*26.+step(.5,fract(c.y*4.))*PI)*(1.);ce=min(ce,length(vec2(length(c.xz)-R,c.y-.5))-.075+.012*sin(an*60.));r=menor(r,vec2(ce*.6,2.));
  float ro=elip(c-vec3(0,.5,0),vec3(.86,.42,.84))+.09*sin(c.x*5.+c.z*3.+fb(c*2.)*7.)+.05*(fb(c*4.)-.5);r=menor(r,vec2(ro*.55,3.));vec3 e=c-vec3(-.45,.02,.98);float es=max(caixa(e,vec3(.34,.62+.0*e.x,.06),.03),-.55-e.y+.22*abs(fract(e.x*3.)-.5));es+=.03*sin(e.x*14.+e.y*3.);r=menor(r,vec2(es*.6,4.));
  vec3 s=p-vec3(1.12,.0,1.15);s.xz*=gira(.5);r=menor(r,vec2(caixa(s,vec3(.3,.15,.2),.07)+.01*sin(s.x*20.),5.));for(int i=0;i<9;i++){float j=float(i);vec3 k=vec3(-1.05+.26*j+.1*sin(j*4.),1.0+.55*h2(vec2(j,2.))+.0,1.0+.3*sin(j*2.));k=vec3(k.x,(i<5?1.35:-.02)+.5*h2(vec2(j,7.)),k.z);r=menor(r,vec2(length(p-k)-.05-.07*h2(vec2(j,3.)),6.));}return r;}
void camera(out vec3 ro,out vec3 ta,out float f){ro=vec3(.3,2.4,8.4);ta=vec3(0,1.52,0);f=1.92;}
void luzes(int i,out vec3 p,out vec3 c,out float d){if(i==0){p=vec3(-5.,8.,7.);c=vec3(1.,.82,.6)*34.;d=8.;}else if(i==1){p=vec3(6.,4.,-2.);c=vec3(.5,.5,.95)*20.;d=0.;}else{p=vec3(1.,1.,6.);c=vec3(.5,.4,.4)*2.4;d=0.;}}
vec3 ambiente(vec3 n){return mix(vec3(.08,.06,.07),vec3(.13,.13,.2),n.y*.5+.5);}
vec3 fundo(vec3 rd,vec2 uv){return vec3(0.);}
Mat materia(vec3 p,vec3 n,vec3 rd,float id){Mat m;m.emi=vec3(0);m.bri=.12;m.exp_=16.;m.tinta=1.;if(id<1.5)m.cor=vec3(.52,.34,.18)*(.7+.5*fb(p*vec3(7.,7.,7.)));else if(id<2.5)m.cor=vec3(.5,.33,.16)*(.75+.4*fb(p*9.));else if(id<3.5){float f=fb(p*1.6+2.);m.cor=f<.47?vec3(.72,.7,.68):f<.56?vec3(.32,.42,.6):vec3(.74,.68,.56);}else if(id<4.5){vec3 e=p-vec3(-.45,.37,1.53);m.cor=vec3(.24,.085,.36);if(abs(abs(e.x)-.27)<.025||abs(e.y-.5)<.025)m.cor=vec3(.7,.5,.18);float es=min(max(abs(e.x)-.028,abs(e.y-.02)-.3),max(abs(e.y-.16)-.025,abs(e.x)-.1));es=min(es,max(abs(e.x)-.2,abs(e.y+.08)-.085));if(es<0.)m.cor=vec3(.8,.6,.24);}else if(id<5.5)m.cor=vec3(.72,.62,.4);else{m.cor=vec3(.55,.6,.72);m.bri=2.6;m.exp_=60.;m.emi=vec3(.25,.25,.4)*pow(1.-abs(dot(n,rd)),1.5);}return m;}
vec3 efeito(vec3 ro,vec3 rd,float t,vec2 uv,vec3 c){return c;}
