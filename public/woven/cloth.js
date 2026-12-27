/* The cloth. One full-screen shader draws every thread on the site:
   ground silk, section borders, the woven name, and each project image. */
window.Cloth = (() => {
  const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

  const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uPx, uScroll, uTime, uIntro, uCell;
uniform vec3 uLight;               // x, y in css px, strength
uniform sampler2D uSim, uName, uTag, uMotif, uI0, uI1, uI2;
uniform vec4 uNameR, uTagR;        // x, y, w, h on screen
uniform float uTagP;
uniform float uB[3];               // woven borders, screen y
uniform float uF[3];               // where one cloth becomes the next, screen y
uniform float uRoll, uFringe, uCalm;      // beam radius, length of the loose threads
uniform sampler2D uWord; uniform vec4 uWordR;
uniform float uBand;               // border height
uniform vec3 uWarp[4], uWeft[4], uFig[4];
uniform float uAmp[4];
uniform vec4 uR[3];                // image rects
uniform vec4 uS[3];                // progress, flatness, shuttle x (0..1), image aspect
uniform vec3 uThread[3];

float sat(float x){return clamp(x,0.,1.);}

// slope of the standing folds, worked out directly rather than by sampling three times
vec2 fold(vec2 p){
  p/=620.;
  float t=uTime, i=p.y*1.5+t*.13+.6, j=p.x*1.2-t*.11;
  vec2 w=p+.42*vec2(sin(i),sin(j));
  float A=.63*cos(i), B=.504*cos(j);
  float u=w.x*2.7+w.y*1.7, v=w.x*4.9-w.y*1.3+1.9+t*.1, q=w.x*1.4+w.y*4.1+.7-t*.07;
  float a=sin(u), b=sin(v);
  float fa=-62.*a*cos(u)/sqrt(a*a+.035), fb=-26.*b*cos(v)/sqrt(b*b+.06), fc=16.*cos(q);
  return (fa*vec2(2.7+1.7*B,2.7*A+1.7)+fb*vec2(4.9-1.3*B,4.9*A-1.3)+fc*vec2(1.4+4.1*B,1.4*A+4.1))/620.;
}
float sim(vec2 s){return texture(uSim,s/uRes).r;}

vec3 img(int i,vec2 uv,float lod){
  if(i==0)return textureLod(uI0,uv,lod).rgb;
  if(i==1)return textureLod(uI1,uv,lod).rgb;
  return textureLod(uI2,uv,lod).rgb;
}
vec2 cover(vec2 uv,vec4 r,float asp){
  float ra=r.z/r.w;
  if(ra>asp) uv.y*=asp/ra; else uv.x=(uv.x-.5)*ra/asp+.5;
  return uv;
}
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float vn(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float n=i.x+i.y*157.;
  return mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+157.),hash(n+158.),f.x),f.y);
}
// threads left hanging where the cloth has been unpicked: coverage, thread id, profile
vec3 loose(vec2 s){
  float y=s.y-uF[1]; if(y<-2.||uFringe<2.) return vec3(0.);
  float k=y/uFringe;
  float clump=floor(s.x/(uCell*9.));
  float sway=(sin(uTime*.9+clump*.55+y*.007)*13.+sin(uTime*1.7+clump*1.9)*5.)*k*k*1.5;
  float x=(s.x+sway)/uCell, i=floor(x);
  float cl=floor(i/9.), mid=(cl+.5)*9.;
  // each bunch draws together as it hangs
  float pinch=mix(1.,.62,smoothstep(0.,.5,k));
  x=mid+(x-mid)/pinch; i=floor(x);
  if(floor(i/9.)!=cl) return vec3(0.);
  float len=uFringe*(.38+.50*hash(cl+3.)+.12*hash(i));
  float f=abs(fract(x)-.5);
  return vec3((1.-smoothstep(.27,.42,f))*step(y,len),i,1.-f*f*3.2);
}
// wooden boat shuttle, returns coverage in x and shade in y
vec2 shuttle(vec2 d){
  float L=66., H=12.;
  float k=sat(1.-pow(abs(d.x)/L,2.6));
  float e=abs(d.y)-H*k;
  float cov=(1.-smoothstep(-1.,.6,e))*step(abs(d.x),L);
  float eye=1.-smoothstep(-1.,1.,length(d*vec2(.42,1.))-5.);
  return vec2(cov,(.62+.5*sat(.5-d.y/(H*2.)))*(1.-eye*.75));
}

void main(){
  vec2 s=vec2(gl_FragCoord.x,uRes.y*uPx-gl_FragCoord.y)/uPx;   // css px, y down
  vec2 p=vec2(s.x,s.y+uScroll);

  // which length of cloth are we on
  int g=0; for(int i=0;i<3;i++) if(s.y>uF[i]) g=i+1;

  // first change: the silk goes over a beam
  float bd=(s.y-uF[0])/uRoll; bool beam=abs(bd)<1.;
  if(beam){ g=0; p.y=uF[0]-uRoll+uScroll+uRoll*(asin(bd)+1.5708); }

  // third change: dye climbs through the cotton, faster along some threads than others
  float dye=s.y>uF[2]?1.:0.;
  if(g>=2&&!beam&&abs(s.y-uF[2])<330.){
    vec2 ci=floor(p/uCell);
    float d=s.y-uF[2]+(vn(p/190.)-.5)*250.+(vn(vec2(ci.x*.31,p.y/85.))-.5)*120.+(vn(vec2(p.x/80.,ci.y*.27+40.))-.5)*56.+(hash(ci.x)-.5)*22.;
    dye=smoothstep(-26.,120.,d);
    g=dye>.42?3:2;
  }
  float amp=uAmp[0];
  for(int i=0;i<3;i++) amp=mix(amp,uAmp[i+1],smoothstep(uF[i]-260.,uF[i]+260.,s.y));

  // is this pixel on a project
  int k=-1; vec4 r=vec4(0.); vec4 st=vec4(0.);
  for(int i=0;i<3;i++){ vec4 q=uR[i];
    if(q.z>0.&&s.x>=q.x&&s.x<q.x+q.z&&s.y>=q.y&&s.y<q.y+q.w){k=i;r=q;st=uS[i];} }
  float flatn=k>=0?st.y:0.;
  // the silk lies flatter under the opening line, so it always reads
  float cy=(s.y-uCalm+75.)/120.; amp*=1.-.72*exp(-cy*cy);
  float am=amp*(k>=0?mix(.55,.12,flatn):1.);

  // the surface
  vec2 fg=am>.001?fold(p):vec2(0.);
  float m0=sim(s), mx=sim(s+vec2(8.,0.)), my=sim(s+vec2(0.,8.));
  vec2 G=fg*am + vec2(mx-m0,my-m0)/8.*mix(1.,.45,flatn);
  if(beam) G*=.35;
  vec3 N=normalize(vec3(-G,1.));
  if(beam) N=normalize(vec3(-G.x,bd-G.y,sqrt(1.-bd*bd)+.02));

  // thread space, pulled about by the folds
  vec2 q=(p+G*11.)/uCell;
  vec2 id=floor(q), f=fract(q)-.5;

  // figure: borders, name, tag
  float fig=0.; vec3 figc=uFig[g];
  for(int i=0;i<3;i++){
    float yy=(id.y+.5)*uCell-uScroll-uB[i];
    bool on=yy>0.&&yy<uBand*2.&&g==i+1&&!beam;
    if(beam&&i==0){ yy=mod((id.y+.5)*uCell,uBand*2.); on=true; }
    if(on){
      vec2 mu=vec2(id.x*.5+.25, yy/(uCell*2.));
      ivec2 sz=textureSize(uMotif,0);
      ivec2 ip=ivec2(int(mod(floor(mu.x),float(sz.x))),int(floor(mu.y)));
      if(ip.y>=0&&ip.y<sz.y) fig=max(fig,step(.5,texelFetch(uMotif,ip,0).r));
    }
  }
  vec2 cs=(id+.5)*uCell-vec2(0.,uScroll);
  vec2 nu=(cs-uNameR.xy)/uNameR.zw;
  if(nu.x>0.&&nu.x<1.&&nu.y>0.&&nu.y<1.) fig=max(fig,step(.5,texture(uName,nu).r));
  vec2 wu=(cs-uWordR.xy)/uWordR.zw;
  if(uWordR.z>0.&&!beam&&wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.) fig=max(fig,step(.5,texture(uWord,wu).r));
  vec2 tu=(cs-uTagR.xy)/uTagR.zw;
  if(uTagR.z>0.&&tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.)
    fig=max(fig,step(.5,texture(uTag,tu).r)*step(tu.y+.04*sin(id.x*7.),uTagP));

  // five-end satin: warp-faced ground, weft-faced figure. This is how damask works.
  float five=mod(id.x*2.+id.y,5.);
  float warpUp=five>.5?1.:0.;
  if(fig>.5) warpUp=1.-warpUp;
  if(k>=0) warpUp=mod(id.x+id.y,2.);

  // lights
  vec3 L1=normalize(vec3(-.45,-.62,.75));
  vec3 L2=normalize(vec3(uLight.xy-s,300.));
  float fall=exp(-dot(uLight.xy-s,uLight.xy-s)/(520.*520.))*uLight.z;
  vec3 V=vec3(0.,0.,1.);
  vec3 T=warpUp>.5?normalize(vec3(0.,1.,G.y)):normalize(vec3(1.,0.,G.x));
  vec3 H1=normalize(L1+V),H2=normalize(L2+V);
  float d1=sat(dot(N,L1)),d2=sat(dot(N,L2));
  float a1=dot(T,H1),a2=dot(T,H2);
  float s1=pow(sqrt(max(0.,1.-a1*a1)),46.)*d1, s2=pow(sqrt(max(0.,1.-a2*a2)),60.)*d2*fall;
  float round_=warpUp>.5?f.x:f.y;
  float along=warpUp>.5?f.y:f.x;
  float prof=1.-round_*round_*2.1;
  float dip=1.-along*along*.55;

  vec3 wa=uWarp[g],we=uWeft[g];
  if(dye>0.&&dye<1.){
    wa=mix(uWarp[2],uWarp[3],dye); we=mix(uWeft[2],uWeft[3],dye);
    float rim=exp(-pow((dye-.36)/.15,2.)); wa=mix(wa,vec3(.62,.03,.14),rim*.55); we=mix(we,vec3(.40,.01,.08),rim*.6);
  }
  // shot silk: the second colour rises as the cloth turns away
  float turn=sat(1.35*length(G));
  vec3 thread=warpUp>.5?wa:mix(we,wa,.35);
  thread=mix(thread,we,turn*.62);
  if(fig>.5) thread=warpUp>.5?mix(wa,figc,.55):figc;
  vec3 c=thread*(.50+.62*d1+.20*d2*fall)*mix(1.,prof*dip,.52);
  vec3 sheen=mix(thread,vec3(1.,.96,.88),.45);
  c+=sheen*(s1*.30+s2*.42)*prof;

  if(g==0&&fig<.5&&!beam) c=mix(c,uWarp[0],.42*exp(-cy*cy));

  // the beam throws a shadow on the cloth below it
  if(!beam&&s.y>uF[0]) c*=1.-.72*exp(-(s.y-uF[0]-uRoll)/(uRoll*.62))*smoothstep(-uRoll-34.,uRoll*.5,uF[0]);
  if(beam){ c*=mix(1.,.30,smoothstep(.1,1.,bd))*mix(1.,.72,smoothstep(-.72,-1.,bd)); c+=vec3(1.,.86,.55)*exp(-pow((bd+.40)/.17,2.))*.24*prof; }

  // second change: threads hang loose over the cotton
  if(uFringe>2.&&s.y>uF[1]-3.&&s.y<uF[1]+uFringe*1.02){
    vec3 sh=loose(s-vec2(7.,11.)), th=loose(s);
    float dn=(s.y-uF[1])/uFringe;
    c*=1.-.42*sh.x*(1.-.5*dn);
    vec3 tc=mod(th.y,9.)<1.5?uFig[1]:mix(uWarp[1],uWeft[1],.45+.4*hash(th.y))*1.25;
    float gl=.62+.38*sin(s.y*.035+th.y*1.3+uTime*.6);
    c=mix(c,tc*th.z*(.62+.5*gl)+vec3(1.,.9,.75)*pow(gl,9.)*.22,th.x);
    // the pick being drawn out
    float pick=s.y-uF[1]-4.-sin(s.x*.013+uTime*1.4)*4.-sin(s.x*.041-uTime)*2.;
    c=mix(c,uFig[1]*(1.-pick*pick*.05),1.-smoothstep(1.3,2.5,abs(pick)));
  }

  // bare warp, waiting on the loom
  float wf=1.-smoothstep(.16,.34,abs(f.x));
  float barel=.62+.38*sin(p.y*.006+id.x*.9);

  if(k>=0){
    vec2 uv=(s-r.xy)/r.zw;
    float px=uv.y*r.w;
    float fell=st.x*r.w;
    vec2 cuv=((id+.5)*uCell-G*11.-vec2(0.,uScroll)-r.xy)/r.zw;
    vec2 fu=(s+G*4.*(1.-flatn)-r.xy)/r.zw;
    vec3 coarse=img(k,cover(clamp(cuv,0.002,.998),r,st.w),1.);
    vec3 fine=img(k,cover(clamp(fu,0.001,.999),r,st.w),0.);
    vec3 ic=mix(coarse,fine,smoothstep(.0,.8,flatn));
    float tw=mix(prof*dip,1.,.30+.70*smoothstep(.2,1.,flatn));
    float sh=mix(.62+.52*d1,1.,.35+.65*flatn);
    vec3 wv=ic*tw*sh*1.06+vec3(1.,.96,.9)*(s1*.10+s2*.20)*(1.-.8*flatn);
    vec3 dye=img(k,cover(vec2((id.x+.5)*uCell-r.x,uv.y*r.w)/r.zw,r,st.w),5.);
    vec3 bw=mix(uWarp[g]*.22,mix(uFig[g],dye,.62)*barel*(.7+.4*d1),wf);
    float edge=fell+sin(id.x*1.7)*1.2;
    c=px<edge?wv:bw;
    // the last few picks are still loose
    float nr=smoothstep(26.,0.,edge-px)*step(px,edge)*step(st.x,.999);
    c=mix(c,uThread[k],nr*.75*step(.5,mod(floor(px/uCell),2.)));
    if(st.x<.999&&st.x>.001){
      float sx=mix(-80.,r.z+80.,st.z);
      vec2 d=vec2(s.x-r.x-sx,px-fell-12.);
      float yarn=(1.-smoothstep(.6,1.6,abs(d.y+7.)))*step(d.x*(uThread[k].r*0.+1.),0.);
      c=mix(c,uThread[k],yarn);
      float shd=(1.-smoothstep(0.,16.,length(vec2(max(0.,abs(d.x)-52.),d.y-15.))))*.45;
      c*=1.-shd;
      vec2 bo=shuttle(d);
      c=mix(c,vec3(.93,.70,.38)*bo.y,bo.x);
    }
  }

  // opening: the first length comes off the loom
  if(uIntro<1.){
    float fy=uIntro*(uRes.y+40.);
    vec3 bw=mix(uFig[0]*.42,uWarp[0]*barel,wf);
    float lim=fy+sin(id.x*1.3)*3.;
    c=s.y<lim?c:bw;
    c=mix(c,uFig[0],smoothstep(30.,0.,lim-s.y)*step(s.y,lim)*step(.5,mod(id.y,2.))*.8);
  }
  o=vec4(c,1.);
}`;

  const SW = 112, SH = 70;
  let gl, prog, U = {}, canvas, simTex, simA, simB, W = 1, H = 1, px = 1, white;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function tex(filter, wrap) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    return t;
  }

  function init(el) {
    canvas = el;
    gl = el.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog, i).name.replace('[0]', '');
      U[name] = gl.getUniformLocation(prog, name);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uSim', 'uName', 'uTag', 'uMotif', 'uI0', 'uI1', 'uI2', 'uWord'].forEach((u, i) => gl.uniform1i(U[u], i));
    simTex = tex(gl.LINEAR);
    simA = new Float32Array(SW * SH); simB = new Float32Array(SW * SH);
    white = tex(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return true;
  }

  function resize(w, h, ratio) {
    W = w; H = h; px = ratio;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  // The silk's physics run in Rust (native/rust-silk). Until that has loaded,
  // or if it can't, the coarser JavaScript sheet below takes its place.
  let silk = null;
  async function weaveIn(url) {
    try {
      const { instance } = await WebAssembly.instantiate(await (await fetch(url)).arrayBuffer(), {});
      const e = instance.exports, w = e.width(), h = e.height();
      silk = { w, h, push: e.push, step: () => e.step(2), sheet: () => new Float32Array(e.memory.buffer, e.sheet(), w * h) };
      document.documentElement.dataset.silk = 'rust';
    } catch (err) { document.documentElement.dataset.silk = 'js'; }
  }

  // press or pull the cloth at a point, in css px
  function push(x, y, force, radius) {
    if (silk) return silk.push(x / W * silk.w, y / H * silk.h, force * 1.15, radius * 1.7 / W * silk.w, radius * 1.7 / H * silk.h);
    const cx = x / W * SW, cy = y / H * SH, r = radius / W * SW, ry = radius / H * SH;
    for (let j = Math.max(1, cy - ry * 2 | 0); j < Math.min(SH - 1, cy + ry * 2); j++)
      for (let i = Math.max(1, cx - r * 2 | 0); i < Math.min(SW - 1, cx + r * 2); i++) {
        const a = (i - cx) / r, b = (j - cy) / ry;
        simA[j * SW + i] += force * Math.exp(-(a * a + b * b) * 1.6);
      }
  }
  function step() {
    if (silk) return silk.step();
    for (let j = 1; j < SH - 1; j++)
      for (let i = 1; i < SW - 1; i++) {
        const k = j * SW + i;
        const v = (simA[k - 1] + simA[k + 1] + simA[k - SW] + simA[k + SW]) * .5 - simB[k];
        simB[k] = v * .968;
      }
    const t = simA; simA = simB; simB = t;
  }

  function mask(t, source, near) {
    t = t || tex(near ? gl.NEAREST : gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  }
  function picture(source) {
    const t = tex(gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }

  function palette(list) {
    gl.uniform3fv(U.uWarp, list.flatMap(p => hex(p.warp)));
    gl.uniform3fv(U.uWeft, list.flatMap(p => hex(p.weft)));
    gl.uniform3fv(U.uFig, list.flatMap(p => hex(p.fig)));
    gl.uniform1fv(U.uAmp, list.map(p => p.amp));
  }

  function draw(s) {
    const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t || white); };
    bind(0, simTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, silk ? silk.w : SW, silk ? silk.h : SH, 0, gl.RED, gl.FLOAT, silk ? silk.sheet() : simA);
    bind(1, s.name); bind(2, s.tag); bind(3, s.motif); bind(7, s.word);
    const R = [], S = [], C = [];
    for (let i = 0; i < 3; i++) {
      const w = s.slots[i];
      bind(4 + i, w && w.tex);
      R.push(...(w ? w.rect : [0, 0, 0, 0]));
      S.push(...(w ? [w.p, w.flat, w.shuttle, w.aspect] : [0, 0, 0, 1]));
      C.push(...(w ? w.thread : [1, 1, 1]));
    }
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uPx, px);
    gl.uniform1f(U.uScroll, s.scroll); gl.uniform1f(U.uTime, s.time);
    gl.uniform1f(U.uIntro, s.intro); gl.uniform1f(U.uCell, s.cell);
    gl.uniform3f(U.uLight, ...s.light);
    gl.uniform4f(U.uNameR, ...s.nameRect); gl.uniform4f(U.uTagR, ...s.tagRect);
    gl.uniform1f(U.uTagP, s.tagP);
    gl.uniform4f(U.uWordR, ...s.wordRect);
    gl.uniform1fv(U.uF, s.fronts); gl.uniform1f(U.uRoll, s.roll); gl.uniform1f(U.uFringe, s.fringe); gl.uniform1f(U.uCalm, s.calm);
    gl.uniform1fv(U.uB, s.bounds); gl.uniform1f(U.uBand, s.band);
    gl.uniform4fv(U.uR, R); gl.uniform4fv(U.uS, S); gl.uniform3fv(U.uThread, C);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // true when there is no graphics card behind the browser, only the processor
  const software = () => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return /basic render|swiftshader|llvmpipe|software/i.test(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); };
  return { init, software, weaveIn, resize, push, step, mask, picture, palette, draw, hex };
})();
