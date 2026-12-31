// A rua da orla: calçadão de pedra portuguesa, ciclovia, meio-fio, asfalto e objetos. Tudo desenhado por código, sem arquivo de imagem.
// x e z são sempre as coordenadas da costa (ver dobra em cena.js), em metros.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { PI, sin, cos } = Math;
export const FAIXAS_PEDESTRE = [70, -52, -190, -345, -520], QUIOSQUES = [40, -150, -310, -480, -700], PONTOS = [22, -120, -262, -420, -610];

// ---------- texturas assadas na placa de vídeo, uma vez, na carga ----------
const RUIDO = /* glsl */`
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float vn(vec2 p, float n){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); // ruído que emenda a cada n
  return mix(mix(h3(mod(i,n)).x,h3(mod(i+vec2(1,0),n)).x,f.x),mix(h3(mod(i+vec2(0,1),n)).x,h3(mod(i+vec2(1,1),n)).x,f.x),f.y); }
float fb(vec2 p, float n){ float s=0., a=.5; for(int k=0;k<4;k++){ s+=a*vn(p,n); p*=2.; n*=2.; a*=.5; } return s/.9375; }
// células irregulares: x = distância até a borda, yz = centro da célula, w = sorteio
vec4 cel(vec2 g, float n, float solto){ vec2 b=floor(g), mr, mc; float md=9.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 c=b+vec2(i,j), r=c+.5+solto*(h3(mod(c,n)).xy*2.-1.)-g; float d=dot(r,r); if(d<md){ md=d; mr=r; mc=c; } }
  float e=9.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 c=mc+vec2(i,j), r=c+.5+solto*(h3(mod(c,n)).xy*2.-1.)-g; if(dot(mr-r,mr-r)>1e-5) e=min(e,dot(.5*(mr+r),normalize(r-mr))); }
  return vec4(e, g+mr, h3(mod(mc,n)+71.).x); }`;
const PEDRA = /* glsl */`
vec4 sup(vec2 u, out float alt){ const float N=46.; vec2 g=u*N;
  vec2 q=g+(vec2(vn(g*3.,N*3.),vn(g*3.+57.,N*3.))-.5)*.16+(vec2(vn(g*9.,N*9.),vn(g*9.+31.,N*9.))-.5)*.05;
  vec4 c=cel(q,N,.25); vec2 k=q-c.yz; float lasca=fb(g*5.,N*5.), grao=vn(g*17.,N*17.);
  float pedra=smoothstep(.024,.066,c.x+(lasca-.5)*.05); vec2 inc=h3(mod(floor(c.yz),N)+13.).xy-.5;
  alt=pedra*(.0026*(1.-exp(-c.x*16.))+.0016*dot(inc,k)+.0015*lasca+.00025*grao)+(1.-pedra)*.0005*grao;
  return vec4((c.yz-g)/2.4+.5, pedra, .55*c.w+.45*(lasca*.7+grao*.3)); }`;
const BRITA = /* glsl */`
vec4 sup(vec2 u, out float alt){ const float N=150.; vec2 g=u*N, q=g+(vec2(vn(g*2.,N*2.),vn(g*2.+9.,N*2.))-.5)*.5;
  vec4 c=cel(q,N,.45); float fino=fb(g*2.,N*2.), some=step(.30,h3(mod(floor(c.yz),N)+5.).y), p=smoothstep(.02,.2,c.x)*some, gr=fb(u*12.,12.);
  alt=.0022*p*(.5+.5*c.w)+.0008*fino+.0010*gr; return vec4(c.w*p+(1.-p)*.18, p, fino, gr); }`;
const TRINCA = /* glsl */`
vec4 sup(vec2 u, out float alt){ alt=0.; vec2 w=vec2(fb(u*7.,7.),fb(u*7.+3.,7.))-.5, v=vec2(vn(u*60.,60.),vn(u*60.+7.,60.))-.5;
  vec2 a=u*4.+(vec2(vn(u*7.+2.,7.),vn(u*7.+5.,7.))-.5)*.5+(vec2(vn(u*19.,19.),vn(u*19.+4.,19.))-.5)*.13+v*.03, b=u*44.+w*1.4+v*.30; return vec4(min(cel(a,4.,.45).x*2.6*2.,1.), min(cel(b,44.,.42).x*2.,1.), fb(u*5.+1.,5.), fb(u*22.,22.)); }`;
function assar(r, sup, n, lado) { // devolve [dados, relevo]; lado em metros dá a inclinação certa
  const cena = new THREE.Scene(), cam = new THREE.Camera(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; cena.add(q);
  const passe = fim => {
    const t = new THREE.WebGLRenderTarget(n, n, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: r.capabilities.getMaxAnisotropy(), depthBuffer: false });
    q.material = new THREE.ShaderMaterial({ depthTest: false, blending: THREE.NoBlending, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u;' + RUIDO + sup + 'void main(){ float a,b,c; ' + fim + ' }' });
    r.setRenderTarget(t); r.render(cena, cam); r.setRenderTarget(null); q.material.dispose(); return t.texture;
  };
  const e = (1 / n).toFixed(9);
  return [passe('gl_FragColor=sup(u,a);'), lado && passe(`sup(u,a); sup(u+vec2(${e},0.),b); sup(u+vec2(0.,${e}),c); gl_FragColor=vec4(clamp(vec2(b-a,c-a)*${(n / lado).toFixed(3)}*.5+.5,0.,1.),0.,1.);`)];
}

// ---------- materiais do chão ----------
const COMUM = /* glsl */`
varying vec2 vC; varying float vY; uniform sampler2D tA, tN, tT, tR, tS;
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float traco(float d, float m, float a){ return (1.-smoothstep(m-a,m+a,abs(d)))*min(1.,m/a); }  // risco de meia largura m, sem serrilhado
float per(float z, float p){ return mod(z+p*.5,p)-p*.5; }
float gasta(float t, float falta){ return t*smoothstep(falta-.16,falta+.16,texture2D(tA,vC/1.6).b*.35+texture2D(tR,vC/3.1).r*.45+texture2D(tT,vC/2.3).a*.35); }`;
// relevo e brilho entram na luz do próprio three; cada material só calcula cor, rug (aspereza) e inc (inclinação)
const chao = (s, u, conta, fim = '') => {
  Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vC; varying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=uv; vY=position.y;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMUM)
    .replace('#include <color_fragment>', `vec3 cor; float rug, oc=1.; vec2 inc=vec2(0.), pdx=dFdx(vC), pdy=dFdy(vC), aa=max(abs(pdx)+abs(pdy),1e-5)*.6; float px=max(length(pdx),length(pdy));\n{ vec2 p=vC; ${conta} }\ndiffuseColor.rgb=cor;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rug,.05,1.);')
    .replace('#include <normal_fragment_maps>', 'float dC=vC.y<0. ? -.00042*vC.y : 0.; normal=normalize(normal-(viewMatrix*vec4(inc.x+inc.y*dC,0.,inc.y-inc.x*dC,0.)).xyz);')
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular*=oc;')
    .replace('#include <fog_fragment>', fim + '\n#include <fog_fragment>');
};
const CALCADAO = /* glsl */`
  const float N=46., L=2.4; const mat2 G=mat2(.7431,-.6691,.6691,.7431); // as fiadas correm em diagonal
  vec2 q=p*G/L; vec4 a=texture2D(tA,q); vec2 centro=q*N+(a.rg-.5)*2.4, id=floor(centro); vec3 h=mix(vec3(.5),h3(id),1.-smoothstep(.02,.05,px));
  // ondas do jogo, medidas no centro de cada pedra: a pedra é inteira branca ou preta
  vec2 c=G*(centro*L/N); float som[2]; vec2 pt[2]; pt[0]=c; pt[1]=p;
  float d0, d1; for(int i=0;i<2;i++){ float f=pt[i].x*.785398, y=mod(-pt[i].y*64.,170.)-60., v=-1e3; for(int k=-1;k<=1;k++){ float yk=y+float(k)*170.; v=max(v,min(yk-46.*sin(f),75.+30.*sin(f+.5)-yk)); } if(i==0) d0=v/64.; else d1=v/64.; }
  float l=max(fwidth(d1),.002), preta=mix(smoothstep(-l,l,d0),.44,smoothstep(.5,1.6,l));
  float g1=texture2D(tR,p/31.).r, g2=texture2D(tR,p/6.7).r, g3=texture2D(tR,p/1.9).b, tom=mix(a.a,h.x,.45);
  vec3 clara=mix(vec3(.44,.40,.33),vec3(.66,.63,.57),tom); clara=mix(clara,vec3(.50,.40,.29),step(.90,h.y)*.7); clara=mix(clara,vec3(.40,.40,.40),step(h.y,.10)*.7);
  vec3 escura=mix(vec3(.022,.023,.026),vec3(.075,.074,.074),tom*tom); escura=mix(escura,vec3(.11,.10,.095),step(.94,h.y)*.6);
  float areia=smoothstep(46.2,44.6,p.x+(g2-.5)*1.6+(g3-.5)*.7), furo=step(.9975,h.z)*(1.-smoothstep(.01,.03,px));
  float pedra=a.b*(1.-furo)*(1.-areia*smoothstep(.35,.75,g3+areia*.5)*.92);
  vec3 junta=mix(vec3(.20,.17,.13),vec3(.42,.35,.26),clamp(g2*.7+areia*.6,0.,1.))*(furo>.5?.6:1.);
  cor=mix(clara,escura,preta)*(.88+.24*a.a); 
  cor*=mix(.70,1.08,smoothstep(.25,.65,g1*.6+g2*.4)); cor=mix(cor,vec3(.30,.26,.20)*(1.-.45*preta),.12+.10*g3); // encardido de rua
  float chiclete=smoothstep(.022,.016,length(fract(p/1.3+.13)-.5-(h3(floor(p/1.3+.13)).xy-.5)*.8)*1.3-.004*g3)*step(.55,h3(floor(p/1.3+.13)).z); cor=mix(cor,vec3(.06),chiclete*.6*a.b);
  cor=mix(junta,cor,pedra); oc=mix(.55,1.,a.b);
  float polida=.42+.22*h.z+.12*a.a+.10*(1.-preta); rug=mix(.97,polida,pedra); rug=mix(rug,.72,smoothstep(.006,.05,px)*.7);
  inc=G*((texture2D(tN,q).rg-.5)*2.*mix(1.,.35,1.-pedra*step(.01,a.b)))*.95+(h3(id+7.).xy-.5)*.10*pedra*(1.-smoothstep(.008,.03,px));`;
const ASFALTO = /* glsl */`
  vec4 a=texture2D(tA,p/1.6), a2=texture2D(tA,p.yx/1.27+.37), t=texture2D(tT,p/11.); float g1=texture2D(tR,p/43.).r, g2=texture2D(tR,p/7.9+.3).r, g3=texture2D(tR,p/2.3).b, gl=texture2D(tR,vec2(p.x/1.7,p.y/60.)).r;
  float lado=p.x<67.?57.6:70.2, k=clamp(floor((p.x-lado)/3.15+.5),0.,2.), u=p.x-lado-k*3.15, trilho=exp(-pow((abs(u)-.78)/.24,2.)), beira=min(abs(p.x-(p.x<67.?56.15:69.05)),abs(p.x-(p.x<67.?64.95:77.55)));
  vec2 cel=vec2(k+(p.x<67.?0.:5.),floor(p.y/19.)); vec3 h=h3(cel+3.), hh=h3(cel+91.);
  cor=vec3(.128,.125,.120)*mix(.55,1.55,a.r)*mix(.76,1.16,g1)*mix(.86,1.12,g2); rug=.88; float rel=1.;
  cor*=1.+.13*trilho*(.6+gl); rug-=.13*trilho; rel-=.35*trilho;                                     // pneu alisa e clareia
  cor*=1.-.42*exp(-u*u/.10)*smoothstep(.25,.75,gl*.6+g2*.5);                                        // pingos de óleo no meio da pista
  // remendos: asfalto mais novo, com piche na emenda
  vec2 tam=vec2(.55+.75*h.y,.7+3.2*h.z), o=abs(vec2(u-(hh.x-.5)*.7,mod(p.y,19.)-5.-9.*hh.y))-tam+(g3-.5)*.07; float rd=max(o.x,o.y);
  o=vec2(abs(p.x-61.95)-.33,abs(per(p.y-30.,210.))-46.)+(g3-.5)*.05; rd=h.x<.36?min(rd,max(o.x,o.y)):max(o.x,o.y); // vala comprida da rede de água
  float s=max(aa.x,.012), rem=1.-smoothstep(-s,s,rd), piche=traco(rd,.035+.02*g3,s);
  cor=mix(cor,vec3(.062,.062,.064)*mix(.6,1.6,a2.r)*mix(.85,1.25,hh.z),rem*.9); rug=mix(rug,.84,rem);
  // trincas abertas, trincas em malha onde a roda castiga e trincas seladas com piche
  float ft=1.-smoothstep(.01,.06,px), vale=smoothstep(.44,.56,texture2D(tR,p/53.+.6).r), tr=(1.-smoothstep(.010+aa.x*.5,.024+aa.x,t.r))*vale*(1.-rem), ma=(1.-smoothstep(.02,.075+aa.x*2.,t.g))*smoothstep(.555,.66,texture2D(tR,p/17.+.2).r+.10*trilho)*(1.-rem)*ft;
  cor*=1.-.80*tr-.55*ma; oc-=.5*tr+.3*ma;
  float sel=max(piche,(1.-smoothstep(.017,.028+aa.x,t.r))*(1.-vale)*step(.5,texture2D(tR,p/90.).r)); sel=max(sel,traco(p.x-(p.x<67.?60.75:73.35)+(g3-.5)*.09+(gl-.5)*.1,.028,aa.x)*step(.42,texture2D(tR,vec2(.3,p.y/140.)).r));
  cor=mix(cor,vec3(.020),sel*.85); rug=mix(rug,.46,sel); rel*=1.-.7*sel;
  // manchas de óleo e marcas de freada
  vec2 mo=vec2(u-(hh.y-.5)*1.1,mod(p.y,19.)-3.-12.*h.x); float ol=smoothstep(.55,.0,length(mo)-.25*hh.z+(g3-.5)*.5+(t.a-.5)*.4)*step(.5,hh.x); cor*=1.-.55*ol; rug-=.22*ol;
  float fr=0.; for(int i=0;i<2;i++){ float dx=u-(i==0?-.72:.72)-.25*(h.z-.5)-.012*(mod(p.y,19.)-9.)*(h.y-.5); fr+=traco(dx,.095,max(aa.x,.03)); } fr*=step(.80,h3(cel+17.).x)*smoothstep(0.,7.,mod(p.y,19.))*smoothstep(17.,14.,mod(p.y,19.))*(.5+.5*a.b); cor*=1.-.62*fr; rug-=.12*fr;
  // pintura: tracejado das pistas, bordas, faixa de pedestre e linha de parada
  float tz=traco(per(p.y-320.,9.),1.8,aa.y), pin=0.; pin=max(pin,tz*max(max(traco(p.x-59.2,.075,aa.x),traco(p.x-62.4,.075,aa.x)),max(traco(p.x-71.8,.075,aa.x),traco(p.x-75.,.075,aa.x))));
  pin=max(pin,max(max(traco(p.x-56.32,.06,aa.x),traco(p.x-64.8,.06,aa.x)),max(traco(p.x-69.2,.06,aa.x),traco(p.x-77.4,.06,aa.x))));
  float perto=1e3, sz=0.; for(int i=0;i<5;i++){ float f=i==0?70.:i==1?-52.:i==2?-190.:i==3?-345.:-520.; if(abs(p.y-f)<perto){ perto=abs(p.y-f); sz=p.y-f; } }
  if(perto<6.){ pin*=step(4.6,perto); float dir=p.x<67.?1.:-1.; pin=max(pin,traco(sz,2.1,aa.y)*traco(per(p.x-56.95,.95),.22,aa.x)); pin=max(pin,traco(sz-dir*3.9,.2,aa.y)); }
  float falta=.45+.16*trilho+.20*(g1-.5); pin=gasta(pin,falta)*(1.-.75*tr)*(1.-.85*sel)*(1.-.8*rem*step(perto,6.)*step(.5,hh.x));
  cor=mix(cor,vec3(.52,.505,.46)*(.80+.25*a.b)*(1.-.35*fr)*mix(.78,1.05,g2),pin*.93); rug=mix(rug,.62,pin); rel*=1.-.45*pin;
  float suj=smoothstep(.75,.0,beira+(g3-.5)*.5); cor=mix(cor,vec3(.17,.14,.10)*(.6+.6*a.b),suj*.55); rug=mix(rug,.95,suj);
  inc=(texture2D(tN,p/1.6).rg-.5)*2.*.62*rel; rug=mix(rug,min(rug,.80),smoothstep(.01,.08,px));`;
// reflexo alongado da lâmpada no asfalto liso (o clareado geral dos postes já vem da névoa, em cena.js)
const REFLEXO = /* glsl */`if(uNoite>.01){ vec3 V=vNev*mat3(viewMatrix), w=cameraPosition+V, n=normal*mat3(viewMatrix); V=-normalize(V); float d=vC.y<0.?-.00042*vC.y:0., l=sqrt(1.+d*d);
  V=vec3((V.x-V.z*d)/l,V.y,(V.x*d+V.z)/l); vec3 N=normalize(vec3((n.x-n.z*d)/l,n.y,(n.x*d+n.z)/l)); vec3 e=vec3(0.); float al=rug*rug*.62, a2=al*al;
  for(int i=0;i<4;i++) for(int j=-1;j<=1;j++){ float X=i==0?64.6:i==1?69.4:i==2?49.9:53.3, hh=i<2?10.8:8.2, f=i<2?310.:324.; vec3 L=vec3(X-vC.x,hh-w.y,-(mod(vC.y-f+16.,32.)-16.)+float(j)*32.); float r=length(L); L/=r; vec3 Hh=normalize(L+V); float nh=max(dot(N,Hh),0.), q=nh*nh*(a2-1.)+1.;
    e+=(i<2?vec3(1.,.70,.40):vec3(1.,.80,.56))*a2/(q*q)*(.04+.96*pow(1.-max(dot(V,Hh),0.),5.))*L.y*(i<2?20.:8.)/(r*r+22.); }
  gl_FragColor.rgb+=e*uNoite; }`;
const CICLOVIA = /* glsl */`
  vec4 a=texture2D(tA,p/1.1), t=texture2D(tT,p/11.+.31); float g1=texture2D(tR,p/29.).r, g2=texture2D(tR,p/5.1).r, g3=texture2D(tR,p/1.7).b, gl=texture2D(tR,vec2(p.x/1.3,p.y/44.)).r, m=p.x-53.7, uso=exp(-pow((abs(m)-.8)/.34,2.));
  vec3 piso=vec3(.135,.130,.122)*mix(.6,1.5,a.r)*mix(.8,1.15,g1);
  float falta=.30+.17*uso*(.4+gl)+.55*smoothstep(.52,.74,g1)*smoothstep(.40,.60,g2)+.10*smoothstep(.45,.9,abs(m)/1.7); float tinta=smoothstep(falta-.13,falta+.13,a.b*.30+(1.-a.g)*.10+g2*.35+g3*.32+.03);
  vec3 verm=mix(vec3(.20,.036,.025),vec3(.285,.095,.068),smoothstep(.25,.75,g1*.5+g2*.5+uso*.12))*mix(.78,1.18,a.r*.5+a.b*.5);
  cor=mix(piso,verm,tinta*.96); rug=mix(.9,.70,tinta);
  float fresta=traco(per(p.y,6.),.006,max(aa.y,.004))*(1.-smoothstep(.01,.05,px)), tr=(1.-smoothstep(.009+aa.x*.5,.020+aa.x,t.r))*smoothstep(.46,.58,g1); 
  float pin=max(traco(m,.05,aa.x)*traco(per(p.y,3.),.75,aa.y),traco(abs(m)-1.52,.05,aa.x));
  // bicicleta e seta, uma para cada mão
  vec2 b=vec2(m>0.?.8:-.8,m>0.?-1.:1.); float zs=per(p.y-(m>0.?48.:54.),24.); vec2 uvb=vec2((m-b.x)*b.y/1.05+.5,zs*-b.y/2.5+.5); 
  uvb.y=1.-uvb.y; if(abs(uvb.x-.5)<.5&&abs(uvb.y-.5)<.5) pin=max(pin,textureGrad(tS,uvb,pdx/vec2(1.05,2.5),pdy/vec2(1.05,2.5)).r);
  for(int i=0;i<5;i++){ float f=i==0?70.:i==1?-52.:i==2?-190.:i==3?-345.:-520.; if(abs(p.y-f)<2.6) pin=max(traco(p.y-f,2.1,aa.y)*traco(per(m,.95),.22,aa.x),traco(abs(m)-1.52,.05,aa.x)); }
  pin=gasta(pin,.34+.14*uso+.12*(g1-.5)); cor=mix(cor,vec3(.53,.51,.465)*(.82+.25*a.b)*mix(.8,1.05,g2),pin*.94); rug=mix(rug,.62,pin);
  cor*=1.-.7*max(fresta,tr); oc=1.-.4*max(fresta,tr); float risco=traco(m-.55*sin(p.y*.05)-.2*sin(p.y*.31),.016,max(aa.x,.012))*step(.5,texture2D(tR,vec2(.7,p.y/70.)).r); cor*=1.-.35*risco;
  float suj=smoothstep(1.35,1.75,abs(m)+(g3-.5)*.5); cor=mix(cor,vec3(.24,.20,.145)*(.6+.6*a.b),suj*.6);
  inc=(texture2D(tN,p/1.1).rg-.5)*2.*mix(.5,.30,tinta); rug=mix(rug,.85,suj);`;
const CONCRETO = /* glsl */`
  vec2 q=vec2(p.x+vY*1.3,p.y); vec4 a=texture2D(tA,q/1.35), t=texture2D(tT,q/7.); float g1=texture2D(tR,p.yx/19.).r, g2=texture2D(tR,vec2(p.y/3.3,vY*.9+p.x*.4)).r, g3=texture2D(tR,q/1.1).b, mur=step(p.x,46.), sarj=step(vY,1.94)*(1.-mur);
  float passo=mur>.5?2.4:sarj>.5?3.:1.; vec3 h=h3(vec2(floor(p.y/passo+.5),floor(p.x/4.)));
  cor=mix(vec3(.30,.285,.26),vec3(.43,.415,.385),g2)*(.86+.24*h.x)*(.80+.32*a.b)*mix(.82,1.1,g1); rug=.9;
  if(p.x>51.&&p.x<53.) cor*=vec3(.62,.63,.66)*mix(.8,1.25,a.r); // guia de granito entre o calçadão e a ciclovia
  float jn=traco(per(p.y,passo),.006,max(aa.y,.004))*(1.-smoothstep(.015,.07,px));
  float baixo=smoothstep(2.03,1.90,vY)*(1.-mur); cor=mix(cor,vec3(.10,.09,.075)*(.7+.6*g3),baixo*(.35+.45*g2));                // água e poeira
  float pneu=smoothstep(.56,.66,texture2D(tR,vec2(p.y/4.7,vY*3.+p.x)).r)*smoothstep(1.93,1.97,vY)*smoothstep(2.05,2.02,vY)*(1.-mur); cor=mix(cor,vec3(.045),pneu*.6); // raspão de pneu
  float lasca=smoothstep(.70,.76,g3*.6+t.a*.5)*(1.-sarj); cor=mix(cor,vec3(.34,.30,.25)*(.6+.8*a.r),lasca*.7);
  float limo=smoothstep(.48,.62,g1*.6+g3*.45)*(mur>.5?smoothstep(2.3,2.0,vY):sarj); cor=mix(cor,vec3(.075,.085,.045),limo*.45);
  float tr=(1.-smoothstep(.010+aa.y*.5,.022+aa.y,t.r))*step(.45,g1); cor*=1.-.72*max(jn,tr); oc=1.-.5*max(jn,tr);
  if(p.x>77.){ float am=0.; for(int i=0;i<5;i++){ float f=i==0?22.:i==1?-120.:i==2?-262.:i==3?-420.:-610.; am=max(am,traco(p.y-f,8.,aa.y)); } cor=mix(cor,vec3(.50,.31,.03)*(.75+.35*a.b),gasta(am*step(1.96,vY),.40)*.92); } // guia amarela no ponto
  inc=(texture2D(tN,q/1.35).rg-.5)*.7;`;

// ---------- desenhos ----------
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
function bicicleta(g, x, y, s) { // símbolo de lado, centro das rodas na linha y
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const c of [-46, 46]) { g.moveTo(c + 32, 0); g.arc(c, 0, 32, 0, 7); }
  g.moveTo(-46, 0); g.lineTo(-22, -50); g.lineTo(30, -50); g.lineTo(-6, 0); g.lineTo(-46, 0); g.moveTo(-6, 0); g.lineTo(-28, -64); g.moveTo(-42, -64); g.lineTo(-16, -64); g.moveTo(46, 0); g.lineTo(26, -70); g.lineTo(44, -74); g.stroke(); g.restore();
}
const simbolo = () => tela(256, 612, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.save(); g.scale(1, 1.5); bicicleta(g, 128, 330, 1.42); g.restore(); g.beginPath(); for (const [x, y] of [[128, 20], [200, 130], [148, 130], [148, 290], [108, 290], [108, 130], [56, 130]]) g.lineTo(x, y); g.fill(); });
// folha de adesivos dos objetos: 4 x 4 casas de 256 px; a casa 0,0 é branca (peça sem desenho)
const folha = () => tela(1024, 1024, g => {
  const casa = (c, l, f, w = 256, h = 256) => { g.save(); g.beginPath(); g.translate(c * 256, l * 256); g.rect(0, 0, w, h); g.clip(); f(w, h); g.restore(); }, txt = (t, x, y, n, c, al = 'center') => { g.fillStyle = c; g.font = `700 ${n}px Arial,Helvetica,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); }, disco = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024);
  const gente = (x, y, s) => { g.beginPath(); g.arc(x, y - 62 * s, 13 * s, 0, 7); g.fill(); g.lineWidth = 15 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 38 * s); g.lineTo(x - 3 * s, y); g.lineTo(x - 26 * s, y + 46 * s); g.moveTo(x - 3 * s, y); g.lineTo(x + 24 * s, y + 44 * s); g.stroke(); g.lineWidth = 10 * s; g.beginPath(); g.moveTo(x - 28 * s, y - 6 * s); g.lineTo(x, y - 34 * s); g.lineTo(x + 28 * s, y - 8 * s); g.stroke(); };
  casa(1, 0, () => { disco(128, '#b3151b'); disco(98, '#f3f2ee'); txt('60', 128, 124, 104, '#111'); txt('km/h', 128, 186, 26, '#111'); });
  casa(2, 0, () => { g.fillStyle = '#e2a40c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#111'; g.lineWidth = 7; g.strokeRect(12, 12, 232, 232); g.translate(128, 128); g.rotate(PI / 4); g.fillStyle = '#111'; g.strokeStyle = '#111'; gente(0, 6, 1); });
  casa(3, 0, () => { g.fillStyle = '#12498f'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f4f4f0'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236); bicicleta(g, 128, 160, 1.25); });
  casa(0, 1, () => { g.fillStyle = '#12498f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4f4f0'; g.fillRect(44, 44, 168, 128); g.fillRect(62, 172, 26, 22); g.fillRect(168, 172, 26, 22); g.fillStyle = '#12498f'; g.fillRect(58, 62, 140, 58); g.fillRect(60, 142, 22, 14); g.fillRect(174, 142, 22, 14); txt('ÔNIBUS', 128, 224, 34, '#f4f4f0'); });
  casa(1, 1, () => { g.fillStyle = '#39352f'; g.fillRect(0, 0, 256, 256); disco(126, '#4b463f'); disco(116, '#2c2925'); disco(111, '#4a453e'); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (Math.hypot(i, j) < 6.2 && Math.hypot(i, j) > 2) { g.fillStyle = '#26231f'; g.fillRect(121 + i * 16, 121 + j * 16, 14, 14); g.fillStyle = '#6a6358'; g.fillRect(121 + i * 16, 121 + j * 16, 12, 11); } disco(30, '#5a5349'); txt('ÁGUAS', 128, 122, 15, '#221f1b'); txt('PLUVIAIS', 128, 138, 10, '#221f1b'); g.fillStyle = '#0c0b0a'; g.fillRect(40, 122, 18, 9); g.fillRect(198, 122, 18, 9); });
  casa(2, 1, () => { for (let k = 0; k < 4; k++) { g.fillStyle = ['#c08a5a', '#b07c4e', '#cb9665', '#b58154'][k]; g.fillRect(0, k * 64, 256, 64); } for (let i = 0; i < 900; i++) { const y = i * 97.3 % 256; g.fillStyle = `rgba(${i % 3 ? '40,20,8' : '210,160,110'},${.05 + i % 7 * .02})`; g.fillRect(i * 53.7 % 256 - 60, y, 60 + i % 90, 1 + i % 2); } });
  casa(3, 1, () => { g.fillStyle = '#20302b'; g.fillRect(0, 0, 256, 256); txt('CARDÁPIO', 128, 26, 27, '#f0dca4'); [['Água de coco', '10'], ['Suco natural', '12'], ['Açaí na tigela', '22'], ['Milho cozido', '9'], ['Pastel', '11'], ['Queijo na brasa', '14'], ['Água mineral', '5']].forEach(([a, b], i) => { txt(a, 18, 64 + i * 27, 18, '#eee8d8', 'left'); txt(b, 238, 64 + i * 27, 18, '#f0dca4', 'right'); }); });
  casa(0, 2, () => { g.fillStyle = '#0f6a63'; g.fillRect(0, 0, 512, 128); txt('QUIOSQUE DA ORLA', 256, 50, 44, '#fbf3dc'); txt('coco gelado  ·  sucos  ·  petiscos', 256, 97, 23, '#f2c96a'); }, 512, 128);
  casa(2, 2, () => { const c = g.createLinearGradient(0, 0, 0, 256); c.addColorStop(0, '#f6b25c'); c.addColorStop(.55, '#ee7d56'); c.addColorStop(.56, '#17647a'); c.addColorStop(1, '#0d3a4c'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fbe6b4'; g.beginPath(); g.arc(150, 118, 34, 0, 7); g.fill(); txt('CUIDE DA', 128, 190, 32, '#fff'); txt('SUA PRAIA', 128, 224, 32, '#fff'); });
  casa(3, 2, () => { g.fillStyle = '#f1f0ea'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#12498f'; g.fillRect(0, 0, 256, 44); txt('LINHAS', 128, 24, 26, '#fff'); [['101', 'Orla'], ['214', 'Centro'], ['330', 'Mirante'], ['457', 'Rodoviária'], ['512', 'Porto']].forEach(([a, b], i) => { g.fillStyle = ['#c8432e', '#2f7f4f', '#d99a1b', '#5a4a98', '#1f7ea8'][i]; g.fillRect(16, 60 + i * 38, 64, 28); txt(a, 48, 75 + i * 38, 20, '#fff'); txt(b, 94, 75 + i * 38, 20, '#222', 'left'); }); });
});

// ---------- objetos: um só material e um só desenho para todos (BatchedMesh), com distância máxima por tipo ----------
const CX = (a, b, c) => new THREE.BoxGeometry(a, b, c), CIL = (a, b, h, n = 12, aberto = false) => new THREE.CylinderGeometry(a, b, h, n, 1, aberto), cano = (pts, r, n = 10, l = 6, fecha = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), fecha, 'catmullrom', .3), n, r, l, fecha);
const barra = (a, b, r, l = 6) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), h = d.length(), g = CIL(r, r, h, l, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate(A.x + d.x * h / 2, A.y + d.y * h / 2, A.z + d.z * h / 2); };
const ACO = [0x8d9294, .34, .9], GRAFITE = [0x2b3032, .5, .55], PRETO = [0x141516, .6, .1], MAD = [0xffffff, .62, 0, 0, [2, 1, 1, 1]], CONC = [0xa09a8e, .9, 0], FERRO = [0x5a544b, .55, .6];
function peca(g, [cor, rug, met, luz = 0, casa]) { // pinta a peça: cor, aspereza, metal, luz à noite e casa da folha
  const n = g.attributes.position.count, c = new THREE.Color(cor), u = g.attributes.uv, [cx, cy, cw, ch] = casa || [0, 0, 0, 0]; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); g.setAttribute('mr', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [rug, met, luz][i % 3]), 3));
  for (let i = 0; i < n; i++) casa ? u.setXY(i, (cx + .012 + u.getX(i) * (cw - .024)) / 4, 1 - (cy + .012 + (1 - u.getY(i)) * (ch - .024)) / 4) : u.setXY(i, .125, .875); return g;
}
const junta = l => mergeGeometries(l.map(([g, m]) => peca(g, m)));
function poste(h, b, seg) { // luminária dupla: braço curvo e cabeça de LED; a luz fica em ±b, na altura h
  const l = [[CIL(.055, .115, h + .35, seg).translate(0, (h + .35) / 2, 0), GRAFITE]];
  for (const s of [-1, 1]) l.push([seg > 6 ? cano([[0, h - 1.05, 0], [s * b * .22, h - .28, 0], [s * b * .6, h + .06, 0], [s * (b - .3), h + .08, 0]], .034, 9, 7) : barra([0, h - .6, 0], [s * (b - .3), h + .08, 0], .04, 3), GRAFITE], [CX(.86, .07, .30).translate(s * b, h + .07, 0), GRAFITE], [CX(.70, .03, .24).translate(s * b, h + .02, 0), [0xb9b7ae, .35, 0, 9]]);
  if (seg > 6) { l.push([CIL(.23, .25, .05, 16).translate(0, .025, 0), GRAFITE], [CIL(.14, .19, .34, 14).translate(0, .22, 0), GRAFITE], [CIL(.135, .135, .05, 14).translate(0, 1.55, 0), GRAFITE], [CX(.10, .42, .02).translate(0, .85, .105), [0x23282a, .6, .4]], [new THREE.SphereGeometry(.075, 10, 6).translate(0, h + .36, 0), GRAFITE]); for (const s of [-1, 1]) { l.push([CX(.34, .05, .20).translate(s * b, h + .13, 0), GRAFITE]); for (const z of [-1, 1]) l.push([CIL(.018, .018, .05, 6).translate(s * .17, .07, z * .17), ACO]); } }
  return junta(l);
}
function quiosque() { // 3,4 x 6,6 m; balcão para o mar (-x) e janela para a rua (+x)
  const l = [[CX(4.6, .16, 8.4).translate(0, .08, 0), CONC]], teto = 2.95, escuro = [0x24211d, .8, 0], creme = [0xd9cfba, .8, 0], W = 1.55, D = 3.2;
  const p = (a, b, c, x, y, z, m) => l.push([CX(a, b, c).translate(x, y, z), m]);
  for (const s of [-1, 1]) { // ripado nas quatro faces, com vãos dos dois lados
    p(2 * W, 2.7, .1, 0, 1.5, s * D, escuro); for (let i = 0; i < 17; i++) p(.12, 2.62, .05, -W + .1 + i * (2 * W - .2) / 16, 1.5, s * (D + .07), MAD); l.push([new THREE.PlaneGeometry(1.5, 1.5).rotateY(s > 0 ? 0 : PI).translate(0, 1.75, s * (D + .105)), [0xffffff, .5, 0, .2, [2, 2, 1, 1]]]); p(1.62, 1.62, .03, 0, 1.75, s * (D + .085), GRAFITE);
    p(.1, 1.02, 2 * D, s * W, .67, 0, escuro); for (let i = 0; i < 9; i++) p(.05, .095, 2 * D + .1, s * (W + .07), .24 + i * .112, 0, MAD); p(.1, .42, 2 * D, s * W, 2.65, 0, creme);
    for (const z of [-D, -1.15, 1.15, D]) p(.13, 1.35, .13, s * W, 1.8, z * .985, GRAFITE);
    p(.62, .06, 2 * D + .2, s * (W + .2), 1.22, 0, [0xb9b4aa, .28, .1]);                                                        // balcão de pedra
    l.push([new THREE.PlaneGeometry(4.6, .52).rotateY(s * PI / 2).translate(s * (W + .10), 2.66, 0), [0xffffff, .5, 0, .5, [0, 2, 2, .5]]]);
    l.push([new THREE.PlaneGeometry(1.0, 1.0).rotateY(s * PI / 2).translate(s * (W + .075), 1.83, -2.17), [0xffffff, .6, 0, .3, [3, 1, 1, 1]]]);
    for (let i = 0; i < 4; i++) { const z = -2.6 + i * 1.55; l.push([CIL(.17, .17, .05, 14).translate(s * (W + .78), .92, z), MAD], [CIL(.024, .024, .74, 7).translate(s * (W + .78), .53, z), ACO], [CIL(.19, .20, .025, 14).translate(s * (W + .78), .175, z), ACO], [new THREE.TorusGeometry(.13, .011, 5, 14).rotateX(PI / 2).translate(s * (W + .78), .42, z), ACO]); }
  }
  p(2 * W, .05, 2 * D, 0, .19, 0, [0x6b655c, .7, 0, .5]); p(.12, 1.9, 2.4, .1, 1.15, 1.4, [0xcfcac0, .7, 0, .9]); // miolo: divisória, prateleiras e geladeira
  p(.5, 1.75, .7, .45, 1.05, -.2, [0xc9ccd0, .3, .3, .5]); p(.02, 1.2, .56, .72, 1.2, -.2, [0x9fc6d2, .15, 0, 1.4]);
  for (const y of [1.45, 1.8]) { p(.24, .03, 2.2, .3, y, 1.4, [0xc08a5a, .6, 0, .7]); for (let i = 0; i < 9; i++) l.push([CIL(.034, .04, .22, 6).translate(.3, y + .125, .45 + i * .23), [[0x2f6b3a, 0xa9641c, 0xd8d4c4, 0x8a1f1a][i % 4], .2, 0, .8]]); }
  p(1.6, .03, 4.6, 0, teto - .12, 0, [0xd8d3c6, .5, 0, 3]);
  // teto: laje fina, beiral de madeira, forro ripado e colunas
  p(5.7, .15, 9.4, 0, teto + .1, 0, [0xd5d0c5, .85, 0]); for (const s of [-1, 1]) { p(.07, .30, 9.5, s * 2.86, teto + .08, 0, MAD); p(5.7, .30, .07, 0, teto + .08, s * 4.72, MAD); for (const z of [-4.3, 4.3]) l.push([CIL(.055, .055, teto, 10).translate(s * 2.5, teto / 2, z), GRAFITE]); }
  for (let i = 0; i < 24; i++) p(5.6, .035, .13, 0, teto + .005, -4.5 + i * .391, MAD);
  p(1.1, .55, 1.3, .4, teto + .45, -2.4, [0xb5b7b6, .5, .4]); l.push([CIL(.42, .42, .62, 16).translate(-.6, teto + .48, 2.3), [0x3f6d94, .5, 0]]);
  for (const s of [-1, 1]) p(.06, .03, 8.6, s * 2.3, teto - .03, 0, [0xe8dfc8, .5, 0, 6]); // fita de luz no beiral
  // cocos empilhados no balcão e caixa térmica
  for (const s of [-1, 1]) for (const [i, j, k] of [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [.5, 0, 1], [1.5, 0, 1], [2.5, 0, 1], [1, 0, 2]]) l.push([new THREE.SphereGeometry(.105, 9, 7).scale(1, 1.12, 1).translate(s * (W + .2) + j, 1.36 + k * .17, 1.5 + i * .2), [k % 2 ? 0x4d7a2a : 0x5f8a34, .5, 0]]);
  p(.45, .42, .75, -W - .75, .37, 3.55, [0xd9dcdc, .4, 0]); p(.48, .07, .78, -W - .75, .6, 3.55, [0x2c5f9a, .4, 0]);
  return junta(l);
}
function banco() { // pés de ferro fundido e ripas; olha para -x
  const l = []; for (let i = 0; i < 5; i++) l.push([CX(.078, .036, 1.8).translate(-.2 + i * .092, .44 - i * .006, 0), MAD]); for (let i = 0; i < 4; i++) l.push([CX(.034, .082, 1.8).rotateZ(-.2).translate(.225 + i * .021, .54 + i * .1, 0), MAD]);
  for (const z of [-.72, .72]) l.push([cano([[-.24, 0, z], [-.2, .2, z], [-.22, .41, z], [.17, .39, z], [.25, .62, z], [.32, .9, z]], .021, 14, 6), FERRO], [cano([[.02, .4, z], [.14, .2, z], [.27, 0, z]], .021, 6, 6), FERRO], [cano([[-.22, .42, z], [-.24, .62, z], [-.08, .67, z], [.25, .64, z]], .016, 9, 5), FERRO], [CX(.62, .015, .07).translate(.015, .008, z), FERRO]);
  return junta(l);
}
const lixeira = () => junta([[CIL(.03, .03, 1.15, 8).translate(.2, .575, 0), GRAFITE], [CX(.16, .015, .16).translate(.2, .01, 0), GRAFITE], [CIL(.205, .165, .62, 18, true).translate(0, .68, 0), [0x1f5b3c, .48, 0]], [CIL(.165, .165, .02, 18).translate(0, .375, 0), PRETO], [CIL(.215, .215, .035, 18, true).translate(0, .985, 0), [0x184a31, .45, 0]], [CIL(.19, .19, .01, 18).translate(0, .93, 0), [0x0a0b0a, 1, 0]], [CIL(.10, .225, .11, 18).translate(0, 1.16, 0), [0x184a31, .45, 0]], ...[0, 1, 2].map(k => [CX(.02, .16, .035).translate(.2, 1.06, 0).rotateY(k * 2.094), [0x184a31, .45, 0]]), [new THREE.PlaneGeometry(.17, .17).rotateY(-PI / 2).translate(-.198, .72, 0), [0xffffff, .5, 0, 0, [2, 2, 1, 1]]]]);
function bici(quadro) { // encostada no paraciclo, rodas no eixo x
  const l = [], Q = [quadro, .3, .2], B = [0, .28, 0], S = [-.17, .82, 0], C = [.34, .80, 0]; for (const x of [-.52, .52]) { l.push([new THREE.TorusGeometry(.325, .019, 6, 26).translate(x, .345, 0), PRETO], [new THREE.TorusGeometry(.30, .010, 4, 26).translate(x, .345, 0), ACO], [CIL(.022, .022, .10, 8).rotateX(PI / 2).translate(x, .345, 0), ACO]); for (let k = 0; k < 9; k++) l.push([barra([x, .345, 0], [x + .3 * cos(k * .698), .345 + .3 * sin(k * .698), 0], .0025, 3), ACO]); }
  for (const [a, b, r] of [[B, S, .017], [B, C, .02], [[-.15, .76, 0], C, .016], [B, [-.52, .345, .03], .01], [[-.52, .345, 0], [-.155, .75, 0], .009], [C, [.52, .345, 0], .014]]) l.push([barra(a, b, r), Q]); l.push([barra(C, [.31, .93, 0], .013), ACO], [barra(S, [-.19, .9, 0], .012), ACO], [cano([[.27, .95, -.29], [.33, .95, -.12], [.31, .93, 0], [.33, .95, .12], [.27, .95, .29]], .011, 8, 5), PRETO], [new THREE.SphereGeometry(.14, 9, 6).scale(1, .24, .52).translate(-.2, .93, 0), PRETO], [CIL(.085, .085, .012, 16).rotateX(PI / 2).translate(0, .28, .045), ACO], [barra([0, .28, .06], [.12, .16, .06], .009), ACO], [barra([0, .28, -.06], [-.12, .40, -.06], .009), ACO], [barra([-.52, .37, .045], [0, .365, .045], .004, 3), PRETO], [barra([-.52, .32, .045], [0, .195, .045], .004, 3), PRETO]);
  return junta(l);
}
const paraciclo = () => junta([-2, -1, 0, 1, 2].flatMap(k => [[cano([[-.36, 0, k * .8], [-.36, .7, k * .8], [-.24, .84, k * .8], [.24, .84, k * .8], [.36, .7, k * .8], [.36, 0, k * .8]], .024, 20, 8), ACO], ...[-.36, .36].map(x => [CIL(.06, .06, .012, 10).translate(x, .006, k * .8), ACO])]));
function placa(casa, redonda, giro45) { const f = (s, m) => { const g = redonda ? new THREE.CircleGeometry(.3, 28) : new THREE.PlaneGeometry(.52, .52); if (giro45) g.rotateZ(PI / 4); return g.rotateY(s > 0 ? 0 : PI).translate(0, 2.55, s * .036), [g.rotateY(0), m]; }; return junta([[CIL(.027, .027, 2.9, 9).translate(0, 1.45, 0), ACO], [CIL(.05, .06, .05, 10).translate(0, .025, 0), CONC], f(1, [0xffffff, .42, 0, .12, [...casa, 1, 1]]), f(-1, [0x9a9d9e, .5, .6]), [CX(.12, .03, .05).translate(0, 2.7, .008), ACO], [CX(.12, .03, .05).translate(0, 2.4, .008), ACO]]); }
function ponto() { // abrigo aberto para a rua (-x); os vidros são do lote "guarda" de cena.js
  const l = []; for (const z of [-2, 0, 2]) l.push([CX(.09, 2.45, .09).translate(.62, 1.225, z), GRAFITE], [CX(1.75, .10, .07).translate(-.12, 2.45, z), GRAFITE], [CX(.2, .02, .2).translate(.62, .01, z), GRAFITE]);
  l.push([CX(1.95, .07, 4.7).translate(-.12, 2.54, 0), [0xc9ccca, .45, .4]], [CX(.05, .17, 4.74).translate(-1.1, 2.52, 0), [0x12498f, .45, 0]], [CX(.12, .03, 4.2).translate(-.35, 2.485, 0), [0xe0ddd2, .5, 0, 5]], [CX(.05, .05, 4).translate(.62, .35, 0), GRAFITE], [CX(.05, .05, 4).translate(.62, 2.2, 0), GRAFITE]);
  for (let i = 0; i < 4; i++) l.push([CX(.085, .035, 2.7).translate(.17 + i * .1, .46, -.4), MAD]); for (const z of [-1.5, .7]) l.push([CX(.36, .05, .05).translate(.36, .42, z), GRAFITE], [CX(.05, .42, .05).translate(.3, .21, z), GRAFITE]);
  l.push([CX(1.2, 1.9, .12).translate(-.02, 1.2, 2.05), GRAFITE], [new THREE.PlaneGeometry(1.08, 1.7).translate(-.02, 1.2, 2.115), [0xffffff, .25, 0, 1.6, [2, 2, 1, 1]]], [new THREE.PlaneGeometry(1.08, 1.7).rotateY(PI).translate(-.02, 1.2, 1.985), [0xffffff, .25, 0, 1.6, [2, 2, 1, 1]]], [new THREE.PlaneGeometry(.62, .72).rotateY(-PI / 2).translate(.565, 1.55, -.9), [0xffffff, .4, 0, .5, [3, 2, 1, 1]]]);
  l.push([CIL(.03, .03, 2.9, 9).translate(-1.05, 1.45, -3.1), ACO], [new THREE.PlaneGeometry(.55, .55).translate(-1.05, 2.6, -3.065), [0xffffff, .4, 0, .3, [0, 1, 1, 1]]], [new THREE.PlaneGeometry(.55, .55).rotateY(PI).translate(-1.05, 2.6, -3.135), [0xffffff, .4, 0, .3, [0, 1, 1, 1]]]);
  return junta(l);
}
function bueiro() { // boca de lobo: bloco no lugar da guia, garganta escura e grelha na sarjeta; +x é a pista
  const l = [[CX(.30, .055, 1.3).translate(.005, .1525, 0), CONC], [CX(.02, .13, .98).translate(.150, .068, 0), [0x050505, 1, 0]], [CX(.34, .012, .86).translate(.36, .012, 0), [0x0b0b0a, 1, 0]]]; for (const s of [-1, 1]) l.push([CX(.31, .17, .16).translate(.01, .07, s * .57), CONC], [CX(.38, .022, .04).translate(.36, .018, s * .44), FERRO], [CX(.03, .022, .9).translate(.36 + s * .18, .018, 0), FERRO]); for (let i = 0; i < 11; i++) l.push([CX(.33, .02, .032).translate(.36, .019, -.37 + i * .074), FERRO]); return junta(l);
}
const tampa = () => junta([[CIL(.36, .37, .012, 28).translate(0, .002, 0), [0x4a4640, .75, .1]], [new THREE.CircleGeometry(.315, 28).rotateX(-PI / 2).translate(0, .011, 0), [0xffffff, .5, .55, 0, [1, 1, 1, 1]]]]);

export function criarRua({ T, r, faixa, std, add, dobra, solto, Z0, Z1 }) {
  const q0 = performance.now(), U = t => ({ value: t }), [pA, pN] = assar(r, PEDRA, 2048, 2.4), [bA, bN] = assar(r, BRITA, 1024, 1.6), [tT] = assar(r, TRINCA, 2048), tR = U(T.ruido), tS = U(simbolo());
  const pedra = { tA: U(pA), tN: U(pN), tT: U(tT), tR }, brita = { tA: U(bA), tN: U(bN), tT: U(tT), tR, tS };
  const mat = f => { const m = std({}); m.onBeforeCompile = f; return m; };
  // o cena.js separa os programas pelo texto desta função: cada material precisa da sua
  faixa([[44.6, 2.05], [51.95, 2.05]], Z0, Z1, 12, 1, mat(s => chao(s, pedra, CALCADAO)));
  faixa([[52.05, 2], [55.42, 2]], Z0, Z1, 12, 1, mat(s => chao(s, brita, CICLOVIA)));
  faixa([[56.1, 1.925], [56.7, 1.952], [64.4, 1.952], [65, 1.925], [65.01, 1.6], [68.99, 1.6], [69, 1.925], [69.6, 1.952], [77, 1.952], [77.6, 1.925]], Z0, Z1, 12, 1, mat(s => chao(s, brita, ASFALTO, REFLEXO)));
  const guia = (x, s) => [[x, 1.5], [x, 2.05], [x + s * .02, 2.062], [x + s * .24, 2.062], [x + s * .275, 2.045], [x + s * .29, 2], [x + s * .30, 1.905], [x + s * .5, 1.912], [x + s * .72, 1.93], [x + s * .73, 1.5]], D = l => l.reverse(); // guia com canto gasto e sarjeta
  const alta = l => l.map(([x, y]) => [x, y > 1.94 ? y + .06 : y]);
  faixa([[44, .9], [44, 2.30], [44.03, 2.35], [44.57, 2.35], [44.6, 2.32], [44.62, 1.9], [51.93, 1.9], [51.94, 2.055], [52.055, 2.055], [52.07, 1.9], ...guia(55.4, 1), ...D(alta(guia(65.71, -1))), ...alta(guia(68.29, 1)), ...D(alta(guia(78.3, -1)))], Z0, Z1, 12, 1, mat(s => chao(s, brita, CONCRETO)));

  // ---------- objetos ----------
  const geos = { posteA: poste(8.8, 2.4, 14), posteAl: poste(8.8, 2.4, 5), posteB: poste(6.2, 1.68, 14), posteBl: poste(6.2, 1.68, 5), quiosque: quiosque(), banco: banco(), lixeira: lixeira(), paraciclo: paraciclo(), biciA: bici(0x8f1f1c), biciB: bici(0x1d5c86), p60: placa([1, 0], true), pPed: placa([2, 0], false, true), pBici: placa([3, 0]), ponto: ponto(), bueiro: bueiro(), tampa: tampa() };
  const LONGE = { posteA: 1e4, posteB: 1e4, quiosque: 700, ponto: 260, p60: 150, pPed: 150, pBici: 150, banco: 120, lixeira: 120, tampa: 70 }, lista = [];
  const poe = (n, x, y, z, giro = 0, inclina = 0) => { const b = dobra(x, z); lista.push({ n, x: b.x, z: b.z, d: (LONGE[n] || 90) ** 2, m: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(inclina, b.a + giro, 0, 'YXZ')).setPosition(b.x, y, b.z) }); };
  const livre = z => QUIOSQUES.every(q => Math.abs(z - q) > 7);
  for (let z = 950, k = 1; z > 320; z -= 32) { poe('posteA', 67, 2, z); poe('posteB', 51.6, 2.05, z + 14); }
  for (let z = 310, k = 0; z > -1300; z -= 32, k++) {
    poe('posteA', 67, 2, z); poe('posteB', 51.6, 2.05, z + 14); if (z < -900) continue;
    poe('lixeira', 51.45, 2.05, z + 15.6, PI); poe('bueiro', 55.4, 1.9, z - 7); poe('bueiro', 78.3, 1.9, z + 5, PI); poe('tampa', k % 2 ? 58.5 : 61.3, 1.953, z + 9 - k % 3 * 5, k); if (k % 2) poe('tampa', 72.7, 1.953, z - 3, k); if (k % 3 === 1) poe('tampa', 48.9, 2.052, z + 3, k);
    for (const o of [2, 18]) if (livre(z + o)) poe('banco', 46.1, 2.05, z + o);
    if (k % 3 === 2 && livre(z + 5)) { poe('paraciclo', 50.3, 2.05, z + 5); poe('biciA', 50.3, 2.05, z + 3.47, .04, .06); poe('biciB', 50.22, 2.05, z + 5.08, PI + .05, -.06); }
    if (k % 4 === 1) { poe('p60', 55.54, 2.05, z - 2); poe('p60', 78.18, 2.1, z + 11, PI); } if (k % 3 === 0) poe('pBici', 51.78, 2.05, z + 22);
  }
  for (const f of FAIXAS_PEDESTRE) { poe('pPed', 55.54, 2.05, f + 5); poe('pPed', 78.18, 2.1, f - 5, PI); }
  for (const q of QUIOSQUES) poe('quiosque', 48.2, 2.03, q);
  for (const z of PONTOS) { poe('ponto', 79.75, 2.1, z); for (const s of [-1, 1]) solto('guarda', 80.37, 3.37, z + s, [.012, 1.75, 1.86], 0); }

  const mo = std({ vertexColors: true, map: folha() }); mo.map.colorSpace = THREE.SRGBColorSpace;
  mo.onBeforeCompile = s => {
    s.uniforms.tR = tR; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mr; varying vec3 vMR, vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMR=mr; vL=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMR, vL; uniform sampler2D tR;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat uz=texture2D(tR,vec2(vL.x+vL.y*.6,vL.z+vL.y)*.7).r, uf=texture2D(tR,vec2(vL.x+vL.y*.6,vL.z+vL.y)*2.3).b; diffuseColor.rgb*=mix(.72,1.08,smoothstep(.25,.7,uz*.6+uf*.4)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.13,.095),.45*smoothstep(.45,.0,vL.y)*uf); vec3 cl=diffuseColor.rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMR.x+(uf-.5)*.12,.08,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vMR.z*uNoite*cl*vec3(1.5,1.05,.62);');
  };
  const L = Object.values(geos), lote = new THREE.BatchedMesh(lista.length, L.reduce((s, g) => s + g.attributes.position.count, 0), L.reduce((s, g) => s + g.index.count, 0), mo), id = {};
  for (const n in geos) id[n] = lote.addGeometry(geos[n]); lista.forEach((o, i) => { lote.addInstance(id[o.n]); lote.setMatrixAt(i, o.m); });
  lote.frustumCulled = false; lote.sortObjects = false; add(lote, 3);
  // de longe o poste troca pelo leve e o que é miúdo some; na sombra entra tudo
  const base = lote.onBeforeRender; let ox = 1e9, oz = 1e9;
  lote.onBeforeRender = function (rr, cn, cam, ...a) {
    const p = cam.matrixWorld.elements, luz = !cam.isPerspectiveCamera, x = luz ? 1e9 : p[12], z = luz ? 1e9 : p[14];
    if (luz !== (ox === 1e9) || Math.hypot(x - ox, z - oz) > 3) { ox = x; oz = z; lista.forEach((o, i) => { const d = (o.x - x) ** 2 + (o.z - z) ** 2 + (luz ? 0 : p[13] ** 2); lote.setVisibleAt(i, luz || d < o.d); if (id[o.n + 'l'] !== undefined) lote.setGeometryIdAt(i, id[o.n + (d > 4900 ? 'l' : '')]); }); }
    base.call(this, rr, cn, cam, ...a);
  };
  if (location.hash === '#teste') console.info('rua', Math.round(performance.now() - q0), 'ms');
}
