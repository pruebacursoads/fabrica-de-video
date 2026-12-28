// Persona 3D que camina (campo de distancias en un shader): vista real o cámara térmica.
(function () {
  const T3 = THREE;
  const frag = `
precision highp float;
uniform vec3 uCam,uPos,uCol,uSh; uniform mat4 uMat; uniform float uTan,uYaw,uT,uB,uSw,uDir,uHeat,uCool,uSweat,uFuz,uMove,uA,uWind,uSm; uniform vec2 uSun; uniform vec3 J[14];
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.3+ns(p*4.3+7.)*.15;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rc(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float el(vec3 p,vec3 r){float k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z));}
float skin(vec3 p){
  vec3 q=p-vec3(0,uB,0); float d=rc(q*vec3(.72,1,1),vec3(0,1.04,0),vec3(0,1.29,.012),.112,.132);
  d=sm(d,rc(q,vec3(-.15,1.375,0),vec3(.15,1.375,0),.06,.06),.09); d=sm(d,rc(q,vec3(0,1.4,-.005),vec3(0,1.54,.012),.055,.05),.05);
  float hd=sm(el(q-vec3(0,1.675,.012),vec3(.094,.108,.108)),el(q-vec3(0,1.592,.036),vec3(.07,.066,.072)),.06); hd=sm(hd,rc(q,vec3(0,1.655,.112),vec3(0,1.63,.128),.012,.0185),.022);
  vec3 er=vec3(abs(q.x),q.y,q.z)-vec3(.098,1.655,.004); hd=sm(hd,el(er,vec3(.016,.032,.022)),.012); hd=sm(hd,rc(vec3(abs(q.x),q.yz),vec3(.0,1.582,.104),vec3(.022,1.584+.006*uSm,.098),.011,.007),.014); d=sm(d,hd,.03);
  d=sm(d,rc(p,J[0],J[1],.056,.043),.06); d=sm(d,rc(p,J[3],J[4],.056,.043),.06);
  float a=min(rc(p,J[1],J[2],.043,.029),rc(p,J[4],J[5],.043,.029)); vec3 u=normalize(J[2]-J[1]),v=normalize(J[5]-J[4]);
  a=sm(a,min(rc(p,J[2]+u*.035,J[2]+u*.115,.04,.027),rc(p,J[5]+v*.035,J[5]+v*.115,.04,.027)),.03); a=sm(a,min(rc(p,J[2]+u*.03,J[2]+u*.085+vec3(.035,0,.035),.018,.013),rc(p,J[5]+v*.03,J[5]+v*.085+vec3(-.035,0,.035),.018,.013)),.035); d=min(d,a);
  float l=min(min(rc(p,J[6],J[7],.082,.056),rc(p,J[7],J[8],.056,.036)),min(rc(p,J[9],J[10],.082,.056),rc(p,J[10],J[11],.056,.036)));
  return sm(d,l,.05);
}
float shirt(vec3 p){
  vec3 q=p-vec3(0,uB,0); float d=rc(q*vec3(.71,1,1),vec3(0,.88,0),vec3(0,1.29,.012),.142,.143);
  d=sm(d,rc(q,vec3(-.15,1.378,0),vec3(.15,1.378,0),.07,.07),.09);
  vec3 e=mix(J[0],J[1],.78),f=mix(J[3],J[4],.78);
  float s=max(rc(p,J[0],J[1],.068,.074),dot(p-e,normalize(J[1]-J[0]))),r=max(rc(p,J[3],J[4],.068,.074),dot(p-f,normalize(J[4]-J[3])));
  d=sm(d,min(s,r),.055); float w=smoothstep(1.36,.9,q.y); d-=.014+(.006*sin(q.y*17.+5.*sin(q.x*8.+uT*.6)+q.z*9.)+uWind*.012*sin(q.y*13.-uT*9.+q.x*6.))*w;
  d=max(d,-(length((q-vec3(0,1.49,.03))*vec3(1,1.15,1))-.094)); return max(d,.845-q.y);
}
float shorts(vec3 p){
  vec3 q=p-vec3(0,uB,0); float d=rc(q*vec3(.72,1,1),vec3(0,.9,0),vec3(0,.98,0),.128,.12);
  vec3 e=mix(J[6],J[7],.82),f=mix(J[9],J[10],.82);
  d=sm(d,min(max(rc(p,J[6],J[7],.098,.096),dot(p-e,normalize(J[7]-J[6]))),max(rc(p,J[9],J[10],.098,.096),dot(p-f,normalize(J[10]-J[9])))),.05); return max(d,q.y-.868);
}
float shoes(vec3 p){return min(sm(rc(p,J[8]-vec3(0,.02,.03),J[12],.05,.04),length(p-J[8])-.05,.03),sm(rc(p,J[11]-vec3(0,.02,.03),J[13],.05,.04),length(p-J[11])-.05,.03));}
float hair(vec3 p){vec3 q=p-vec3(0,uB,0);float n=.007*(sin(q.x*95.)*sin(q.y*88.+1.)*sin(q.z*92.));float d=el(q-vec3(0,1.715,-.008),vec3(.108,.108,.122))-n;return max(d,dot(q-vec3(0,1.722,.06),normalize(vec3(0,-.72,.7))));}
float glas(vec3 p){vec3 q=p-vec3(0,uB+1.668,.114);q.x=abs(q.x);float d=el(q-vec3(.037,0,0),vec3(.036,.027,.016));return min(d,min(rc(q,vec3(0,.006,.006),vec3(.078,.006,.0),.006,.006),rc(q,vec3(.076,.006,.0),vec3(.108,.004,-.11),.0065,.005)));}
float mp(vec3 p){float d=min(skin(p),shirt(p));d=min(d,shorts(p));d=min(d,shoes(p));return min(d,min(hair(p),glas(p)));}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mp(p+k.xyy*e)+k.yyx*mp(p+k.yyx*e)+k.yxy*mp(p+k.yxy*e)+k.xxx*mp(p+k.xxx*e));}
vec3 iron(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.02,.01,.1),vec3(.13,.07,.5),smoothstep(0.,.2,t));c=mix(c,vec3(.5,.06,.6),smoothstep(.18,.38,t));c=mix(c,vec3(.93,.08,.27),smoothstep(.36,.54,t));c=mix(c,vec3(1.,.42,.06),smoothstep(.52,.7,t));c=mix(c,vec3(1.,.8,.16),smoothstep(.7,.87,t));return mix(c,vec3(1.,.98,.84),smoothstep(.87,1.,t));}
vec3 ice(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.01,.03,.16),vec3(.03,.18,.62),smoothstep(0.,.35,t));c=mix(c,vec3(.05,.56,.96),smoothstep(.3,.65,t));return mix(c,vec3(.6,.97,1.),smoothstep(.62,1.,t));}
void main(){
  vec2 uv=(gl_FragCoord.xy-vec2(540.,960.))/960.; vec3 rd=normalize((uMat*vec4(uv*uTan,-1.,0.)).xyz),ro=uCam-uPos; float cy=cos(uYaw),sy=sin(uYaw); mat3 Ry=mat3(cy,0.,sy,0.,1.,0.,-sy,0.,cy); vec3 o=Ry*ro,r=Ry*rd;
  float edge=uDir>.5?uv.y:-uv.y; edge+=.02*sin(uv.x*7.+uT*3.); float th=step(edge,uSw); float px=uTan/960.;
  // cuerpo
  vec3 ir=1./r,n1=(vec3(-.85,-.05,-.85)-o)*ir,n2=(vec3(.85,2.05,.85)-o)*ir,a1=min(n1,n2),a2=max(n1,n2); float tN=max(max(a1.x,a1.y),a1.z),tF=min(min(a2.x,a2.y),a2.z);
  float t=max(tN,.05),md=9.,mt=0.; bool hit=false; if(tF>tN&&tF>0.){for(int i=0;i<110;i++){float d=mp(o+r*t);if(d/t<md){md=d/t;mt=t;}if(d<px*t*.25){hit=true;break;}t+=d*.82;if(t>tF)break;}}
  float cov=hit?1.:clamp(1.-md/px,0.,1.); vec3 col=vec3(0);float al=0.; float gh=exp(-md*uTan*26.)*smoothstep(.05,1.5,tF-tN);
  // fondo térmico
  if(th>.5){
    vec3 w=vec3(uv*2.2,uT*.35); vec2 sh=vec2(fb(vec3(uv.x*5.,uv.y*7.-uT*1.8,uT*.6)),fb(vec3(uv.x*5.+9.,uv.y*7.-uT*1.8,uT*.5)))-.5; vec2 u2=uv+sh*.035; float T=.2+.13*fb(vec3(u2*2.3,uT*.2));
    float sd=length(u2-uSun); T+=1.05*exp(-sd*sd*22.)*uHeat+.32*exp(-sd*2.2)*uHeat; T+=.12*uHeat*smoothstep(.05,1.,cos(atan(u2.y-uSun.y,u2.x-uSun.x)*14.+uT*1.5))*exp(-sd*1.7);
    vec3 g=ro+rd*(-ro.y-0.+uPos.y*0.)/min(rd.y,-1e-4); if(rd.y<-.002){float z=g.z+uMove,f=exp(-length(g.xz)*.12);float st=smoothstep(.06,.0,abs(fract(z*.55)-.5)-.24)*smoothstep(1.7,1.6,abs(g.x));float GT=.43+.13*fb(vec3(g.x*2.,z*2.,0.))-.2*st; float sw=smoothstep(.55,.0,length((g.xz-vec2(0.,-.15))*vec2(1.,.7)));T=mix(T+.05,GT-.16*sw,f*uHeat);}
    float hz=gh*(.35+.75*fb(vec3(uv.x*7.,uv.y*5.-uT*2.6,uT))); T+=hz*.42*uHeat; vec3 A=iron(T),C=ice(T*.95+.02); col=mix(A,C,uCool); al=1.;
  } else { vec3 g=ro+rd*(-ro.y)/min(rd.y,-1e-4); if(rd.y<-.002){float s=smoothstep(.62,.0,length((g.xz-vec2(.03,-.02))*vec2(1.,1.35)));al=.42*s;col=vec3(.02,.05,.14);} }
  if(cov>0.){
    vec3 p=o+r*(hit?t:mt),q=p-vec3(0,uB,0),n=nrm(p,.0014); float f=max(dot(n,-r),0.); float dS=skin(p),dP=shirt(p),dH=shorts(p),dZ=shoes(p),dA=hair(p),dG=glas(p),m=min(min(min(dS,dP),min(dH,dZ)),min(dA,dG)); vec3 c;
    if(th>.5){
      float T=dP==m?.80:dS==m?.74:dH==m?.6:dZ==m?.42:dA==m?.62:.3; if(dS==m&&q.y>1.45)T=.86; vec3 cc=q-vec3(0,1.24,.1); if(dP==m)T+=.24*exp(-dot(cc,cc)*20.)-.1; T+=(fb(p*9.+vec3(0,-uT*.7,uT*.3))-.5)*.3; T-=.34*pow(1.-f,1.6); T*=mix(.6,1.06,uHeat); float cT=.28+.5*pow(f,1.5)+(fb(p*8.+uT*.3)-.5)*.35; float ck=smoothstep(uCool*2.4-.05-.09,uCool*2.4-.05+.09,2.1-p.y+.12*(ns(p*6.)-.5)); c=mix(ice(cT),iron(T),uCool<=0.?1.:ck); float sc=abs(2.1-p.y-uCool*2.4+.05); if(uCool>0.&&uCool<1.)c+=vec3(.5,1.,1.)*exp(-sc*22.);
    } else {
      vec3 Lw=normalize(vec3(-.5,.85,.75)),L=Ry*Lw,Rm=Ry*normalize(vec3(.8,.35,-.7)); vec3 b=vec3(.80,.53,.39); float gl=.08,sp=22.;
      if(dP==m){b=uCol;gl=.05;float rb=.5+.5*sin(q.x*260.);b*=.965+.035*rb*step(.9,abs(n.z)+.3);float nk=length((q-vec3(0,1.49,.03))*vec3(1,1.15,1))-.094;b*=mix(.8,1.,smoothstep(.012,.017,nk));b*=mix(.86,1.,smoothstep(.862,.867,q.y));
        float s=0.;vec3 q2=q;q2.x=abs(q2.x);vec3 c2=q2-vec3(.2,1.23,.0);s=max(s,exp(-dot(c2,c2)*62.));vec3 c3=(q-vec3(0,1.45,.12))*vec3(1.05,1.,1.);s=max(s,exp(-dot(c3,c3)*34.));vec3 c4=(q-vec3(0,1.16,.14))*vec3(1.05,1.5,1.);s=max(s,.9*exp(-dot(c4,c4)*150.));vec3 qs=vec3(q2.x,q.yz);s=smoothstep(.36,.47,s+(fb(qs*vec3(26.,14.,20.))-.5)*.36)*uSweat;b*=mix(1.,.52,s);gl+=s*.25;}
      else if(dH==m){b=uSh;gl=.06;} else if(dZ==m){b=vec3(.96);gl=.3;} else if(dA==m){b=vec3(.10,.07,.07);gl=.35;} else if(dG==m){b=vec3(.03,.04,.07);gl=1.4;sp=60.;} else {gl=.08+.2*uSweat;sp=22.+30.*uSweat; if(q.y>1.5){b=mix(b,vec3(.86,.40,.30),.38*exp(-dot((vec3(abs(q.x),q.yz)-vec3(.055,1.615,.09))*vec3(1,1.2,1),(vec3(abs(q.x),q.yz)-vec3(.055,1.615,.09)))*900.)); float my=1.583+uSm*q.x*q.x*11.-uSm*.005; float mm=smoothstep(.0055,.0025,abs(q.y-my))*smoothstep(.036,.03,abs(q.x))*step(.05,q.z); b=mix(b,vec3(.30,.09,.08),mm);} }
      float ao=clamp(.35+.65*(mp(p+n*.05)/.05)*.6+.65*(mp(p+n*.12)/.12)*.4,0.,1.); float sh=1.,tt=.03;for(int i=0;i<14;i++){float h=mp(p+n*.004+L*tt);sh=min(sh,9.*h/tt);tt+=clamp(h,.02,.09);if(h<.001||tt>.9)break;}sh=clamp(sh,0.,1.);
      sh=mix(.3,1.,sh); float df=smoothstep(-.18,1.,dot(n,L)),wr=clamp(dot(n,L)*.5+.5,0.,1.),nw=dot(Ry*vec3(0,1,0),n)*.5+.5; vec3 lt=vec3(1.18,1.08,.95)*df*sh*.74+mix(vec3(.50,.42,.44),vec3(.66,.72,.82),nw)*mix(.55,1.,ao)*.78+vec3(.14,.09,.07)*wr*ao; c=b*lt; if(dS==m)c+=vec3(.25,.06,.02)*pow(1.-abs(dot(n,L)),3.)*.35*ao;
      vec3 hv=normalize(L-r); c+=gl*pow(max(dot(n,hv),0.),sp)*sh; c+=mix(b,vec3(1),.45)*pow(1.-f,3.)*max(dot(n,Rm)*.6+.5,0.)*.45*ao;
    }
    c=clamp(c,0.,1.); float na=mix(al,1.,cov); col=(c*cov+col*al*(1.-cov))/max(na,1e-3); al=na;
  }
  // línea de escaneo
  float ln=abs(edge-uSw); float gw=exp(-ln*ln*2200.)+.38*exp(-ln*16.)*step(uSw,1.15)*step(-1.15,uSw); vec3 lc=mix(vec3(1.,.85,.4),vec3(.7,1.,1.),step(uDir,.5)); float g2=clamp(gw,0.,1.); col=mix(col,lc+.15,g2); al=max(al,g2);
  if(th>.5){col*=.955+.045*sin(gl_FragCoord.y*1.57);} al*=uA; gl_FragColor=vec4(col*al,al);
}`;
  const U = { uCam: { value: new T3.Vector3() }, uPos: { value: new T3.Vector3() }, uCol: { value: new T3.Color() }, uSh: { value: new T3.Color() }, uMat: { value: new T3.Matrix4() }, uTan: { value: 1 }, uYaw: { value: 0 }, uT: { value: 0 }, uB: { value: 0 }, uSw: { value: 2 }, uDir: { value: 1 }, uHeat: { value: 1 }, uCool: { value: 0 }, uSweat: { value: 0 }, uFuz: { value: 0 }, uMove: { value: 0 }, uA: { value: 1 }, uWind: { value: 0 }, uSm: { value: 0 }, uSun: { value: new T3.Vector2(0, .5) }, J: { value: [...Array(14)].map(() => new T3.Vector3()) } };
  const m = new T3.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendEquation: T3.AddEquation });
  const q = new T3.Mesh(new T3.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = -50;
  const hex = (u, h) => { const n = parseInt(h.slice(1), 16); u.value.setRGB((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, T3.LinearSRGBColorSpace); };
  // caminata: fase en radianes, k = amplitud
  function walk(ph, k, arm = 1) {
    const J = U.J.value, b = -.022 * k * Math.cos(ph * 2) - .012 * k; U.uB.value = b; const leg = (s, p, h, kn, an, toe) => { const a = .5 * k * Math.sin(p), bend = k * (.12 + 1.0 * Math.max(0, Math.sin(p + 2.0 - Math.PI)) ** 1.6), hx = s * .092, hy = .9 + b; J[h].set(hx, hy, 0); const kx = hx * .98, ky = hy - .42 * Math.cos(a), kz = .42 * Math.sin(a), l = a - bend; J[kn].set(kx, ky, kz); const ax = hx * .92, ay = ky - .40 * Math.cos(l), az = kz + .40 * Math.sin(l); J[an].set(ax, ay, az); const f = l * .75 + .1 * k * Math.max(0, Math.sin(p)); J[toe].set(ax + s * .015, ay - .045 + .15 * Math.sin(f) * .9, az + .14 * Math.cos(f)); };
    leg(-1, ph, 6, 7, 8, 12); leg(1, ph + Math.PI, 9, 10, 11, 13); const lo = Math.min(J[8].y, J[11].y) - .085; J.forEach((v, i) => { if (i >= 6) v.y -= lo; }); U.uB.value = b - lo; const B = b - lo;
    const ar = (s, p, sh, e, w) => { const a = .42 * k * Math.sin(p) * arm, be = .28 + .35 * k * (.5 + .5 * Math.sin(p)), sp = .13; J[sh].set(s * .195, 1.375 + B, 0); const ex = s * (.195 + .27 * Math.sin(sp)), ey = 1.375 + B - .27 * Math.cos(a) * Math.cos(sp), ez = .27 * Math.sin(a); J[e].set(ex, ey, ez); J[w].set(ex + s * .01, ey - .24 * Math.cos(a + be), ez + .24 * Math.sin(a + be)); };
    ar(-1, ph + Math.PI, 0, 1, 2); ar(1, ph, 3, 4, 5); U.uMove.value = ph * .24;
  }
  window.CUERPO = { mesh: q, U, hex, walk, sync(cam) { cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uMat.value.copy(cam.matrixWorld); U.uTan.value = Math.tan(cam.fov * Math.PI / 360); } };
})();
