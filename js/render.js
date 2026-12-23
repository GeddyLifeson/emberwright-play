'use strict';
let gl, cv;
const G = {
  quality: { dist: 9, shadow: true, bloom: true, scale: 1 }, time: .32, sun: [0, 1, 0], day: 1, fov: 1.25, flash: 0, underwater: 0, hurt: 0, snowK: 0, dusk: 1,
  cubes: new Float32Array(18 * 9000), nc: 0, vm: new Float32Array(18 * 200), nv: 0, toVM: false, stats: {}
};
const SKY = `
uniform vec3 uSun; uniform float uDay, uTime, uAur;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+9.)*.15+vn(p*8.7)*.08;}
vec3 skyBase(vec3 d){
  float y=max(d.y,0.);float g=pow(1.-y,3.2);
  vec3 day=mix(vec3(.13,.29,.52),vec3(.60,.72,.79),g);
  vec3 nig=mix(vec3(.008,.016,.042),vec3(.035,.062,.105),g);
  vec3 c=mix(nig,day,uDay);
  float low=smoothstep(.42,.0,abs(uSun.y-.04));
  float tw=pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(uSun.x,0.,uSun.z)+1e-4))*.5+.5,0.),2.5);
  c=mix(c,vec3(1.05,.46,.20)*mix(.45,1.,uDay),low*tw*pow(1.-y,4.)*.85);
  c+=vec3(.22,.10,.16)*low*pow(1.-y,2.)*.35;
  return c;
}`;
const LIT = `
uniform highp sampler2DShadow uSh; uniform mat4 uShM; uniform vec3 uSunC, uAmb, uCam; uniform float uShOn, uFogD, uUnder; uniform vec4 uPL[12]; uniform vec3 uPC[12]; uniform int uNP;
float shadow(vec3 rel, float nl){
  if(uShOn<.5)return 1.;
  vec4 s=uShM*vec4(rel,1.);vec3 p=s.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
  float e=max(abs(p.x-.5),abs(p.y-.5))*2.;float b=.0006+.0011*(1.-nl);float r=0.;
  const vec2 o[5]=vec2[5](vec2(0),vec2(.9,.4),vec2(-.4,.9),vec2(-.9,-.4),vec2(.4,-.9));
  for(int i=0;i<5;i++)r+=texture(uSh,vec3(p.xy+o[i]*1.3/2048.,p.z-b));
  return mix(r/5.,1.,smoothstep(.85,1.,e));
}
vec3 points(vec3 rel, vec3 n){vec3 c=vec3(0);for(int i=0;i<uNP;i++){vec3 d=uPL[i].xyz-rel;float l=length(d);float a=clamp(1.-l/uPL[i].w,0.,1.);c+=uPC[i]*a*a*(.45+.55*max(dot(n,d/max(l,.01)),0.));}return c;}
vec3 light(vec3 rel, vec3 n, float sky, float blk, float ao){
  float nl=max(dot(n,uSun.y>-.05?uSun:-uSun),0.);
  float s2=sky*sky;
  float sh=nl>0.?shadow(rel+n*.04,nl)*smoothstep(.35,.8,sky):0.;
  float hemi=.72+.28*n.y+.08*abs(n.x);
  vec3 c=uAmb*s2*hemi+uSunC*nl*sh;
  float b=blk*blk*(1.1+.5*blk);float fl=.96+.04*sin(uTime*9.+rel.x*.7);
  c+=vec3(1.55,.80,.34)*b*fl*(.8+.2*n.y);
  c+=vec3(.022,.026,.034)*hemi;
  c+=points(rel,n);
  return c*ao;
}
vec3 fog(vec3 c, vec3 rel){
  float d=length(rel);vec3 v=rel/max(d,.001);
  if(uUnder>.5)return mix(vec3(.02,.09,.11)*(uDay*.8+.2),c,exp(-d*.09));
  float f=1.-exp(-pow(d*uFogD,1.7));
  float hf=clamp((34.-uCam.y-rel.y)*.03+.25,0.,.6)*(1.-exp(-d*.006));
  vec3 fc=skyBase(vec3(v.x,max(v.y,0.)*.6,v.z));
  return mix(c,fc,clamp(max(f,hf),0.,1.));
}`;
const V = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n';
const SH = {
  terV: V + `layout(location=0) in uvec3 a; uniform mat4 uVP; uniform vec3 uOff; uniform float uTime; out vec3 vR,vUV; flat out vec3 vN; out vec3 vL; flat out int vF; uniform float uWat;
  const vec3 N[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,.94,.33));
  uniform vec3 uCamW;
  void main(){vec3 p=vec3(a.x&511u,(a.x>>18)&2047u,(a.x>>9)&511u)/16.;uint n=a.x>>29;vN=N[n];vF=int(n);uint lay=a.y&255u;
  vUV=vec3(float((a.y>>8)&31u)/16.,float((a.y>>13)&31u)/16.,float(lay));
  vL=vec3(float(a.z&63u)/60.,float((a.z>>6)&63u)/60.,float((a.z>>12)&3u)/3.);
  vec3 r=p+uOff;vec3 w=r+uCamW;
  if(n==6u&&vUV.y<.5){r.x+=sin(uTime*1.7+w.x*.6+w.z*.4)*.09;r.z+=cos(uTime*1.3+w.z*.7)*.06;}
  if(uWat>.5&&n==2u)r.y+=sin(uTime*1.1+w.x*.7+w.z*.35)*.035+cos(uTime*.8+w.z*.8)*.03-.03;
  vR=r;gl_Position=uVP*vec4(r,1.);}`,
  terF: V + SKY + LIT + `in vec3 vR,vUV; flat in vec3 vN; in vec3 vL; flat in int vF; uniform sampler2DArray uT; uniform float uGlow[96]; uniform float uWat; uniform vec3 uCamW; out vec4 o;
  void main(){vec3 n=vN;
  if(uWat>.5){
    vec3 w=vR+uCamW;vec2 q=floor(w.xz*8.)/8.;
    if(vF==2){float e=.25;float a=vn(q*1.1+uTime*.35)+vn(q*2.3-uTime*.5)*.5;float bx=vn((q+vec2(e,0))*1.1+uTime*.35)+vn((q+vec2(e,0))*2.3-uTime*.5)*.5;float bz=vn((q+vec2(0,e))*1.1+uTime*.35)+vn((q+vec2(0,e))*2.3-uTime*.5)*.5;n=normalize(vec3((a-bx)*.5,1.,(a-bz)*.5));}
    vec3 v=normalize(vR);float fr=pow(1.-max(dot(-v,n),0.),4.)*.85+.06;vec3 r=reflect(v,n);r.y=abs(r.y);
    vec3 lt=light(vR,n,vL.x,vL.y,1.);vec3 c=vec3(.035,.13,.15)*lt*1.3;
    c=mix(c,skyBase(r)*max(vL.x,.05),fr);vec3 sd=uSun.y>-.05?uSun:-uSun;c+=uSunC*pow(max(dot(r,sd),0.),220.)*3.*vL.x*shadow(vR,1.);
    o=vec4(fog(c,vR),mix(.68,.97,fr));if(uUnder>.5)o.a=.5;return;}
  vec4 t=texture(uT,vUV);if(t.a<.45)discard;
  vec3 al=pow(t.rgb,vec3(2.2));float ao=mix(.36,1.,vL.z*vL.z*.5+vL.z*.5);
  float g=uGlow[int(vUV.z+.5)];
  vec3 c=al*light(vR,n,vL.x,vL.y,ao);c+=al*al*g*(2.4+.25*sin(uTime*5.+vR.x));
  o=vec4(fog(c,vR),1.);}`,
  depF: V + `in vec3 vR,vUV; flat in vec3 vN; in vec3 vL; flat in int vF; uniform sampler2DArray uT; void main(){if(texture(uT,vUV).a<.45)discard;}`,
  cubV: V + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 m0; layout(location=3) in vec4 m1; layout(location=4) in vec4 m2; layout(location=5) in vec4 col; layout(location=6) in vec2 lt;
  uniform mat4 uVP; uniform vec3 uCamR; out vec3 vR,vP,vN,vS; flat out vec4 vC; flat out vec2 vL; 
  void main(){vec4 q=vec4(p,1.);vec3 w=vec3(dot(m0,q),dot(m1,q),dot(m2,q))-uCamR;vR=w;vP=p;vC=col;vL=lt;
  vec3 c0=vec3(m0.x,m1.x,m2.x),c1=vec3(m0.y,m1.y,m2.y),c2=vec3(m0.z,m1.z,m2.z);vS=vec3(length(c0),length(c1),length(c2));
  vN=normalize(c0/max(vS.x,1e-4)*n.x+c1/max(vS.y,1e-4)*n.y+c2/max(vS.z,1e-4)*n.z);gl_Position=uVP*vec4(w,1.);}`,
  cubF: V + SKY + LIT + `in vec3 vR,vP,vN,vS; flat in vec4 vC; flat in vec2 vL; out vec4 o; uniform float uVM;
  void main(){vec3 q=floor((vP+.5)*vS*16.+.01);float h=h21(q.xy+q.z*7.3+vC.rg*31.);vec3 al=pow(vC.rgb,vec3(2.2))*(.80+.38*h);
  vec3 c=vC.a>.01?al*vC.a*3.:al*light(vR,normalize(vN),vL.x,vL.y,1.);
  if(uVM<.5&&vC.a<3.)c=fog(c,vR);o=vec4(c,1.);}`,
  cubD: V + `in vec3 vR,vP,vN,vS; flat in vec4 vC; flat in vec2 vL; void main(){if(vC.a>.01)discard;}`,
  lodV: V + `layout(location=0) in vec3 p; layout(location=1) in vec3 c; uniform mat4 uVP; uniform vec3 uCamR; out vec3 vR,vC; void main(){vR=p-uCamR;vC=c;gl_Position=uVP*vec4(vR,1.);}`,
  lodF: V + SKY + LIT + `in vec3 vR,vC; uniform float uNear; uniform vec3 uCamW; out vec4 o; void main(){if(max(abs(vR.x),abs(vR.z))<uNear)discard;vec3 n=normalize(cross(dFdx(vR),dFdy(vR)));if(n.y<0.)n=-n;
  vec3 w=vR+uCamW;vec3 al=vC;if(w.y<28.6){al=vec3(.03,.09,.11);n=vec3(0,1,0);}else al*=.8+.35*h21(floor(w.xz*.5))+0.;
  float nl=max(dot(n,uSun.y>-.05?uSun:-uSun),0.);vec3 c=al*(uAmb*(.75+.25*n.y)+uSunC*nl*.9);
  if(w.y<28.6)c=mix(c,skyBase(reflect(normalize(vR),n)),.35);o=vec4(fog(c,vR),1.);}`,
  quadV: V + `out vec2 v; void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,1.,1.);}`,
  skyF: V + SKY + `in vec2 v; uniform mat4 uIVP; uniform float uCloud; out vec4 o;
  void main(){vec4 q=uIVP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w);vec3 c=skyBase(d);float up=smoothstep(-.02,.2,d.y);
    float nt=1.-uDay;
    vec3 sd=normalize(uSun);vec3 m=normalize(vec3(.3,.5,.81));
    vec3 ad=abs(d);vec2 fp=ad.y>ad.x&&ad.y>ad.z?d.xz/ad.y:ad.x>ad.z?d.zy/ad.x+7.:d.xy/ad.z+13.;vec2 sp=fp*62.;vec2 sc=floor(sp);float sh=h21(sc+.37);vec2 sf=abs(fract(sp)-.5);float st=step(.978,sh)*step(max(sf.x,sf.y),.10+.16*fract(sh*977.));c+=st*nt*up*(.5+.5*sin(uTime*2.+h21(sc+3.)*40.))*vec3(.8,.9,1.)*1.2;
    vec3 rn=normalize(vec3(.42,.62,-.66));float rd=dot(d,rn);float band=abs(rd+.16);float seg=.55+.45*vn(vec2(rd*260.,1.));float gap=smoothstep(.0,.006,abs(rd+.175));float chip=.75+.25*vn(vec2(atan(d.x,d.z)*50.,rd*90.));
    float ring=smoothstep(.055,.045,band)*seg*gap*chip*up;c+=ring*mix(vec3(.42,.45,.52)*.55,vec3(.55,.62,.75)*.42,nt);
    float sdt=dot(d,sd);c+=vec3(1.,.72,.42)*(pow(max(sdt,0.),24.)*.28+pow(max(sdt,0.),350.)*.8)*smoothstep(-.12,.05,sd.y);
    vec3 sx=normalize(cross(sd,vec3(0,1,0))),sy=cross(sx,sd);vec2 sq=abs(vec2(dot(d,sx),dot(d,sy)));if(sdt>0.&&max(sq.x,sq.y)<.034&&max(sq.x+sq.y,0.)<.055)c+=vec3(9.,6.4,3.6)*smoothstep(-.1,0.,sd.y);
    if(d.y>.01){
      vec2 cp=d.xz/(d.y+.12)*1.6;vec2 cq=(floor((cp+uTime*.006)*22.)+.5)/22.+.00713;float cl=smoothstep(.50-uCloud*.25,.74,fb(cq*1.1+4.));float ed=fb(cq*1.1+4.+sd.xz*.12);
      vec3 cc=mix(vec3(.03,.045,.07),mix(vec3(.62,.68,.74),vec3(1.12,1.06,.98),clamp((cl-ed)*2.+.55,0.,1.)),uDay);cc=mix(cc,vec3(1.1,.52,.3),smoothstep(.35,.0,abs(sd.y-.03))*.55*uDay);
      c=mix(c,cc,cl*.8*smoothstep(.02,.22,d.y));
      if(uAur*nt>.01){vec3 a=vec3(0);for(int i=0;i<14;i++){float f=float(i);vec2 p=d.xz/(d.y+.15)*(1.+f*.035);float w=vn(vec2(p.x*1.3+uTime*.03,p.y*.45+3.));float l=smoothstep(.09,.0,abs(p.y*.35+sin(p.x*1.1+uTime*.07)*.45+w*.9-.45));l*=.55+.45*vn(vec2(p.x*9.+uTime*.25,2.));a+=l*mix(vec3(.10,.85,.55),vec3(.55,.22,.80),f/14.)*(1.-f/15.);}c+=a*.085*uAur*nt*smoothstep(.03,.3,d.y);}
    }
    o=vec4(max(c,0.),1.);}`,
  brF: V + `in vec2 v; uniform sampler2D uA; uniform vec2 uPx; uniform float uThr; out vec4 o; void main(){vec3 c=vec3(0);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture(uA,v+vec2(x,y)*uPx).rgb,vec3(12.));c*=.25;if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uThr,uThr*2.2,l);}o=vec4(c,1.);}`,
  upF: V + `in vec2 v; uniform sampler2D uA; uniform vec2 uPx; out vec4 o; void main(){vec3 c=texture(uA,v).rgb*4.;for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=texture(uA,v+vec2(x,y)*uPx).rgb*2.;c+=(texture(uA,v+vec2(2,0)*uPx).rgb+texture(uA,v-vec2(2,0)*uPx).rgb+texture(uA,v+vec2(0,2)*uPx).rgb+texture(uA,v-vec2(0,2)*uPx).rgb);o=vec4(c/16.,1.);}`,
  outF: V + `in vec2 v; uniform sampler2D uA,uB,uC; uniform vec2 uSP; uniform float uRay,uHurt,uUnder,uFlash,uBl,uTime,uSat; out vec4 o;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 u=v;if(uUnder>.5)u+=vec2(sin(v.y*22.+uTime*2.),cos(v.x*18.+uTime*1.7))*.003;
  vec3 c=texture(uA,u).rgb;if(uBl>.5)c+=texture(uB,u).rgb*.11;
  if(uRay>.001){vec2 d=(uSP-v)/22.;vec2 p=v;vec3 r=vec3(0);float w=1.;for(int i=0;i<22;i++){p+=d;r+=min(texture(uC,p).rgb,vec3(2.5))*w;w*=.94;}c+=r*.018*uRay*vec3(1.,.8,.55);}
  c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);
  c=mix(c,c*vec3(1.03,1.,.95)+vec3(-.004,.002,.012),.8);
  float vg=length((v-.5)*vec2(1.,.85));c*=1.-smoothstep(.42,.95,vg)*.55;
  c=mix(c,vec3(.45,.03,.02),clamp(uHurt,0.,1.)*smoothstep(.2,.75,vg)*.8);c+=uFlash*vec3(1.,.75,.4);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;o=vec4(c,1.);}`
};
function prog(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h) + s.slice(0, 200)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
const PR = {}; let FB = {}, ibo, cubeVao, cubeBuf, emptyVao, texArr, shTex, shFb, lod;
function initGL(canvas) {
  cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw Error('This browser has no WebGL 2.');
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('This graphics card has no float render targets.');
  gl.getExtension('OES_texture_float_linear');
  Object.assign(PR, { ter: prog(SH.terV, SH.terF), terD: prog(SH.terV, SH.depF), cub: prog(SH.cubV, SH.cubF), cubD: prog(SH.cubV, SH.cubD), lod: prog(SH.lodV, SH.lodF), sky: prog(SH.quadV, SH.skyF), br: prog(SH.quadV, SH.brF), up: prog(SH.quadV, SH.upF), out: prog(SH.quadV, SH.outF) });
  TEXDATA = makeTextures();
  texArr = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 5, gl.RGBA8, 16, 16, TEX.length);
  TEXDATA.forEach((d, i) => { let m = d, s = 16; for (let lv = 0; lv < 5; lv++) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, lv, 0, 0, i, s, s, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(m.buffer)); if (s === 1) break; const h = s / 2, n = new Uint8ClampedArray(h * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) { let a = 0, c = [0, 0, 0]; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((y * 2 + q) * s + x * 2 + p) * 4, w = m[k + 3]; a += w; for (let e = 0; e < 3; e++) c[e] += m[k + e] * w; } const k = (y * h + x) * 4; for (let e = 0; e < 3; e++) n[k + e] = a ? c[e] / a : 0; n[k + 3] = Math.min(255, a / 4 * 1.25); } m = n; s = h; } });
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 1);
  const glow = new Float32Array(96); for (const b of BLOCKS) if (b.glow) for (const t of b.tex) glow[t] = b.glow; glow[TEXI.kilnS] = 0; glow[TEXI.kilnT] = 0;
  gl.useProgram(PR.ter.p); gl.uniform1fv(PR.ter.u.uGlow, glow);
  const N = 1 << 18, ix = new Uint32Array(N * 6); for (let i = 0; i < N; i++) { const k = i * 4; ix.set([k, k + 1, k + 2, k, k + 2, k + 3], i * 6); }
  ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const cd = []; for (const f of FACES) for (const k of [0, 1, 2, 0, 2, 3]) cd.push(f.c[k][0] - .5, f.c[k][1] - .5, f.c[k][2] - .5, ...f.n);
  cubeVao = gl.createVertexArray(); gl.bindVertexArray(cubeVao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cd), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferData(gl.ARRAY_BUFFER, G.cubes.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, i < 4 ? 4 : 2, gl.FLOAT, false, 72, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
  gl.bindVertexArray(null); emptyVao = gl.createVertexArray();
  shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  shFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]);
}
function buildLod() {
  const st = 6, n = Math.ceil(MAPR * 2 / st), v = [], col = { heath: [.115, .165, .055], moor: [.36, .19, .045], pine: [.045, .105, .06], tundra: [.66, .74, .80] };
  const H = new Float32Array((n + 1) * (n + 1)), C = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i * st - MAPR, z = j * st - MAPR, h = heightF(x, z), b = biomeAt(x, z, h); H[j * (n + 1) + i] = Math.max(h, 28) + (b === 'pine' && h > 30 && h < 60 ? 4 * hash2(i, j) : 0) - 1.2; C.push(h > 56 && b !== 'tundra' ? [.2, .22, .25] : col[b]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i, P = [q, q + n + 1, q + n + 2, q, q + n + 2, q + 1]; for (const k of P) { const a = k % (n + 1), b = k / (n + 1) | 0; v.push(a * st - MAPR, H[k], b * st - MAPR, ...C[q]); } }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindVertexArray(null); lod = { vao, n: v.length / 6 };
}
function mkTex(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5) * G.quality.scale, w = Math.max(320, innerWidth * dpr | 0), h = Math.max(200, innerHeight * dpr | 0); if (FB.w === w && FB.h === h) return;
  cv.width = w; cv.height = h;
  if (FB.w) { gl.deleteRenderbuffer(FB.rc); gl.deleteRenderbuffer(FB.rd); gl.deleteFramebuffer(FB.ms); for (const t of [FB.hdr, ...FB.bl]) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } }
  const s = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0);
  FB = { w, h, ms: gl.createFramebuffer(), rc: gl.createRenderbuffer(), rd: gl.createRenderbuffer() };
  gl.bindFramebuffer(gl.FRAMEBUFFER, FB.ms);
  gl.bindRenderbuffer(gl.RENDERBUFFER, FB.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA16F, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, FB.rc);
  gl.bindRenderbuffer(gl.RENDERBUFFER, FB.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, FB.rd);
  FB.hdr = mkTex(w, h); FB.bl = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); FB.bl.push(mkTex(a, b)); }
}
function uploadChunk(c) {
  const [v, w] = meshChunk(c), mk = (old, d) => {
    if (!d.length) { if (old) { gl.deleteBuffer(old.b); gl.deleteVertexArray(old.a); } return null; }
    const m = old || { a: gl.createVertexArray(), b: gl.createBuffer() };
    gl.bindVertexArray(m.a); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    if (!old) { gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 3, gl.UNSIGNED_INT, 12, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); }
    gl.bindVertexArray(null); m.n = d.length / 12 * 6; return m;
  };
  c.mesh = { s: mk(c.mesh && c.mesh.s, v), w: mk(c.mesh && c.mesh.w, w) };
}
function freeChunk(c) { if (c.mesh) for (const m of [c.mesh.s, c.mesh.w]) if (m) { gl.deleteBuffer(m.b); gl.deleteVertexArray(m.a); } c.mesh = null; }

function cube(m, r, g, b, em = 0, sk = 1, bl = 0) {
  const vm = G.toVM, A = vm ? G.vm : G.cubes; let i = (vm ? G.nv : G.nc) * 18; if (i + 18 > A.length) return;
  A[i] = m[0]; A[i + 1] = m[4]; A[i + 2] = m[8]; A[i + 3] = m[12]; A[i + 4] = m[1]; A[i + 5] = m[5]; A[i + 6] = m[9]; A[i + 7] = m[13]; A[i + 8] = m[2]; A[i + 9] = m[6]; A[i + 10] = m[10]; A[i + 11] = m[14];
  A[i + 12] = r; A[i + 13] = g; A[i + 14] = b; A[i + 15] = em; A[i + 16] = sk; A[i + 17] = bl; if (vm) G.nv++; else G.nc++;
}
const RGB = {}; const rgb = h => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]);
function box(m, x, y, z, w, h, d, c, em = 0, sk = 1, bl = 0, tint = 0) { const o = new Float32Array(16), q = rgb(c); for (let r = 0; r < 3; r++) { o[r] = m[r] * w; o[4 + r] = m[4 + r] * h; o[8 + r] = m[8 + r] * d; o[12 + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]; } cube(o, q[0] + tint * (1 - q[0]), q[1] * (1 - tint * .6), q[2] * (1 - tint * .6), em, sk, bl); }
const lightAt = (x, y, z) => { const l = getL(Math.floor(x), Math.floor(y), Math.floor(z)); return [(l >> 4) / 15, (l & 15) / 15]; };

function frame(cam, pts) {
  resize();
  const a = (G.time - .25) * TAU, sy = Math.sin(a), sx = Math.cos(a), l = Math.hypot(sx, sy, .72); const S = [sx / l, sy / l, .72 / l];
  const day = smooth(-.14, .16, S[1]); G.day = day; G.sun = S;
  const L = S[1] > -.05 ? S : S.map(v => -v), low = smooth(.4, .02, Math.abs(S[1]));
  const k = S[1] > -.05 ? smooth(-.04, .14, S[1]) : smooth(-.05, -.2, S[1]) * .085;
  const sunC = S[1] > -.05 ? [2.35 * k, lerp(1.98, 1.1, low) * k, lerp(1.58, .52, low) * k] : [1.4 * k, 2 * k, 3 * k];
  const amb = [lerp(.085, .33, day), lerp(.12, .42, day), lerp(.19, .55, day)];
  const asp = FB.w / FB.h, P = M4.persp(G.fov, asp, .06, 1100), VW = M4.view(0, 0, 0, cam.yaw, cam.pitch, cam.roll || 0), VP = M4.mul(P, VW);
  const R = G.quality.dist * 16, fogD = G.underwater ? .1 : lerp(1 / 520, 1 / 200, G.snowK);
  let ShM = M4.id();
  if (G.quality.shadow) {
    const HS = 62, tx = HS * 2 / 2048; let v = M4.look([-L[0], -L[1], -L[2]], 0, 0, 0);
    const cx = v[0] * cam.x + v[4] * cam.y + v[8] * cam.z, cy = v[1] * cam.x + v[5] * cam.y + v[9] * cam.z; v[12] = cx - Math.round(cx / tx) * tx; v[13] = cy - Math.round(cy / tx) * tx; v[12] *= 1; v[13] *= 1;
    ShM = M4.mul(M4.ortho(HS, HS, -110, 110), v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFb); gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    const D = PR.terD; gl.useProgram(D.p); gl.uniformMatrix4fv(D.u.uVP, false, ShM); gl.uniform1f(D.u.uTime, G.t); gl.uniform1f(D.u.uWat, 0); gl.uniform3f(D.u.uCamW, cam.x, cam.y, cam.z); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr); gl.uniform1i(D.u.uT, 0);
    for (const c of chunks.values()) { if (!c.mesh || !c.mesh.s) continue; const ox = c.cx * 16 - cam.x, oz = c.cz * 16 - cam.z; if (Math.hypot(ox + 8, oz + 8) > 92) continue; gl.uniform3f(D.u.uOff, ox, -cam.y, oz); gl.bindVertexArray(c.mesh.s.a); gl.drawElements(gl.TRIANGLES, c.mesh.s.n, gl.UNSIGNED_INT, 0); }
    if (G.nc) { gl.useProgram(PR.cubD.p); gl.uniformMatrix4fv(PR.cubD.u.uVP, false, ShM); gl.uniform3f(PR.cubD.u.uCamR, cam.x, cam.y, cam.z); gl.bindVertexArray(cubeVao); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.cubes, 0, G.nc * 18); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, G.nc); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, FB.ms); gl.viewport(0, 0, FB.w, FB.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  const common = q => {
    const u = q.u; gl.useProgram(q.p); gl.uniform3fv(u.uSun, S); gl.uniform1f(u.uDay, day); gl.uniform1f(u.uTime, G.t); if (u.uAur) gl.uniform1f(u.uAur, G.aurora || .8);
    if (u.uSunC) { gl.uniform3fv(u.uSunC, sunC); gl.uniform3fv(u.uAmb, amb); }
    gl.uniform3f(u.uCam, cam.x, cam.y, cam.z); gl.uniform1f(u.uFogD, fogD); gl.uniform1f(u.uUnder, G.underwater); if (u.uCamW) gl.uniform3f(u.uCamW, cam.x, cam.y, cam.z); if (u.uCamR) gl.uniform3f(u.uCamR, cam.x, cam.y, cam.z);
    if (u.uSh) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(u.uSh, 1); gl.uniformMatrix4fv(u.uShM, false, ShM); gl.uniform1f(u.uShOn, G.quality.shadow ? 1 : 0); }
    if (u.uPL) { const n = Math.min(12, pts.length), a = new Float32Array(48), b = new Float32Array(36); for (let i = 0; i < n; i++) { const p = pts[i]; a.set([p.x - cam.x, p.y - cam.y, p.z - cam.z, p.r], i * 4); b.set(p.c, i * 3); } gl.uniform4fv(u.uPL, a); gl.uniform3fv(u.uPC, b); gl.uniform1i(u.uNP, n); }
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP);
  };
  const pl = []; for (const [r, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) pl.push([VP[3] + s * VP[r], VP[7] + s * VP[4 + r], VP[11] + s * VP[8 + r], VP[15] + s * VP[12 + r]]);
  const vis = []; let cnt = 0;
  for (const c of chunks.values()) {
    if (!c.mesh) continue; const x = c.cx * 16 - cam.x, z = c.cz * 16 - cam.z, y0 = -cam.y, y1 = c.maxY + 1 - cam.y; if (Math.max(Math.abs(x + 8), Math.abs(z + 8)) > R + 16) continue; let ok = true;
    for (const p of pl) if (p[0] * (p[0] > 0 ? x + 16 : x) + p[1] * (p[1] > 0 ? y1 : y0) + p[2] * (p[2] > 0 ? z + 16 : z) + p[3] < 0) { ok = false; break; }
    if (ok) vis.push([c, x, z, Math.hypot(x + 8, z + 8)]);
  }
  vis.sort((a, b) => a[3] - b[3]);
  const T = PR.ter; common(T); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr); gl.uniform1i(T.u.uT, 0); gl.uniform1f(T.u.uWat, 0); gl.enable(gl.CULL_FACE);
  for (const [c, x, z] of vis) if (c.mesh.s) { gl.uniform3f(T.u.uOff, x, -cam.y, z); gl.bindVertexArray(c.mesh.s.a); gl.drawElements(gl.TRIANGLES, c.mesh.s.n, gl.UNSIGNED_INT, 0); cnt += c.mesh.s.n / 3; }
  common(PR.cub); gl.uniform1f(PR.cub.u.uVM, 0); gl.bindVertexArray(cubeVao); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  if (G.nc) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.cubes, 0, G.nc * 18); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, G.nc); }
  common(PR.lod); gl.uniform1f(PR.lod.u.uNear, G.lodNear || 0); gl.disable(gl.CULL_FACE); gl.bindVertexArray(lod.vao); if (!G.underwater) gl.drawArrays(gl.TRIANGLES, 0, lod.n);
  gl.depthFunc(gl.LEQUAL); gl.depthMask(false); common(PR.sky); gl.uniformMatrix4fv(PR.sky.u.uIVP, false, M4.inv(VP)); gl.uniform1f(PR.sky.u.uCloud, .25 + G.snowK * .75); gl.bindVertexArray(emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
  common(T); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr); gl.uniform1i(T.u.uT, 0); gl.uniform1f(T.u.uWat, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  for (let i = vis.length - 1; i >= 0; i--) { const [c, x, z] = vis[i]; if (c.mesh.w) { gl.uniform3f(T.u.uOff, x, -cam.y, z); gl.bindVertexArray(c.mesh.w.a); gl.drawElements(gl.TRIANGLES, c.mesh.w.n, gl.UNSIGNED_INT, 0); } }
  gl.disable(gl.BLEND);
  if (G.nv) {
    gl.enable(gl.CULL_FACE); common(PR.cub); gl.uniform1f(PR.cub.u.uVM, 1); gl.uniform1f(PR.cub.u.uShOn, 0); gl.uniformMatrix4fv(PR.cub.u.uVP, false, M4.persp(1.05, asp, .02, 20)); gl.uniform3f(PR.cub.u.uCamR, 0, 0, 0);
    const vs = [VW[0] * S[0] + VW[4] * S[1] + VW[8] * S[2], VW[1] * S[0] + VW[5] * S[1] + VW[9] * S[2], VW[2] * S[0] + VW[6] * S[1] + VW[10] * S[2]]; if (S[1] > 0) gl.uniform3fv(PR.cub.u.uSun, vs); gl.uniform1i(PR.cub.u.uNP, 0);
    gl.bindVertexArray(cubeVao); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.vm, 0, G.nv * 18); gl.clear(gl.DEPTH_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, G.nv);
  }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, FB.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, FB.hdr.f); gl.blitFramebuffer(0, 0, FB.w, FB.h, 0, 0, FB.w, FB.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(emptyVao); gl.activeTexture(gl.TEXTURE0);
  if (G.quality.bloom) {
    gl.useProgram(PR.br.p); gl.uniform1i(PR.br.u.uA, 0); let src = FB.hdr;
    FB.bl.forEach((t, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.w, t.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(PR.br.u.uPx, .5 / src.w, .5 / src.h); gl.uniform1f(PR.br.u.uThr, i === 0 ? .85 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); src = t; });
    gl.useProgram(PR.up.p); gl.uniform1i(PR.up.u.uA, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = FB.bl.length - 1; i > 0; i--) { const s = FB.bl[i], d = FB.bl[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.viewport(0, 0, d.w, d.h); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform2f(PR.up.u.uPx, 1 / s.w, 1 / s.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.BLEND);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, FB.w, FB.h); const O = PR.out; gl.useProgram(O.p);
  gl.uniform1i(O.u.uA, 0); gl.uniform1i(O.u.uB, 1); gl.uniform1i(O.u.uC, 2); gl.bindTexture(gl.TEXTURE_2D, FB.hdr.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, FB.bl[0].t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, FB.bl[1].t);
  const cw = VP[3] * S[0] + VP[7] * S[1] + VP[11] * S[2], sp = [(VP[0] * S[0] + VP[4] * S[1] + VP[8] * S[2]) / cw * .5 + .5, (VP[1] * S[0] + VP[5] * S[1] + VP[9] * S[2]) / cw * .5 + .5];
  const ray = cw > 0 && S[1] > -.05 && G.quality.bloom ? smooth(1.3, .4, Math.max(Math.abs(sp[0] - .5), Math.abs(sp[1] - .5))) * smooth(-.05, .05, S[1]) * (G.underwater ? .3 : 1) : 0;
  gl.uniform2f(O.u.uSP, sp[0], sp[1]); gl.uniform1f(O.u.uRay, ray); gl.uniform1f(O.u.uHurt, G.hurt); gl.uniform1f(O.u.uUnder, G.underwater); gl.uniform1f(O.u.uFlash, G.flash); gl.uniform1f(O.u.uBl, G.quality.bloom ? 1 : 0); gl.uniform1f(O.u.uTime, G.t); gl.uniform1f(O.u.uSat, G.sat || .93);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  G.stats = { tris: cnt, vis: vis.length, cubes: G.nc }; G.vp = VP;
}
