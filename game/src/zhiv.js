'use strict';
// ---------- living figures of the look «Цвет» (the owner, 01.01.2027): the ball turns, light runs round the roof of the stadium, the other figures sway a little,
// the loading screen puts the ball together panel by panel. One canvas under the pages, WebGL 2. The layers are drawn in Blender by art/figury.py.
// Slow on purpose: 30 frames a second at most, stops when nobody touches the screen, switched off in the settings (SET.zf). Without WebGL the old pictures stay ----------
// the box of a figure in points of the picture 2048 x 1280; the ball: centre and radius
const ZVF = {
  main: [1611, 637, 353],
  team: [1231, 235, 703, 774],
  tr: [1194, 173, 761, 866],
  sea: [1278, 228, 664, 878],
  klu: [1122, 319, 926, 656],
  off: [1129, 222, 840, 754],
};
const ZVI = { team: 1, tr: 2, sea: 3, klu: 4, off: 5 };
// the inner edge of the roof, 24 points: the glow of the running light stands there
// prettier-ignore
const ZVR = [1950, 467, 1906, 422, 1842, 388, 1757, 371, 1663, 367, 1573, 370, 1492, 376, 1415, 382, 1348, 391, 1302, 407, 1287, 435, 1300, 477, 1330, 528, 1369, 585, 1425, 648, 1501, 710, 1590, 752, 1680, 767, 1765, 761, 1845, 743, 1919, 706, 1973, 648, 1995, 580, 1983, 518];
const ZV = {
  c: null,
  gl: null,
  bad: 0,
  k: '',
  T: {},
  on: 0,
  t: 0,
  w: 9,
  in: 0,
  sp: 0.2,
  ld: null,
  p: 0,
  last: 0,
  tch: 0,
  slow: 0,
  q: 1,
};
const zvOn = () =>
  cvOn() && SET.zf !== 0 && !ZV.bad && !matchMedia('(prefers-reduced-motion: reduce)').matches;

const ZVV = `#version 300 es
in vec2 a;out vec2 v;uniform vec4 M;void main(){v=vec2(M.x+(a.x*.5+.5)*M.z,M.y+(.5-a.y*.5)*M.w);gl_Position=vec4(a,0.,1.);}`;
// common: shadow of the figure and the wave of light over the nested shapes
const ZVC = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D F,D,E,S,R;uniform float t,A,W,Q,px,G;uniform vec3 L;uniform vec4 V;
vec4 under(float bob){vec2 u=v/vec2(2048.,1280.);vec4 c=vec4(0.);
if(Q>0.){vec2 e=min(v-V.xy,V.xy+V.zw-v);c.a=texture(S,u-vec2(0.,bob/1280.)).r*Q*smoothstep(0.,130.,min(e.x,v.x>V.x+V.z*.5?999.:e.x))*smoothstep(0.,130.,e.y);}
float i=texture(R,u).r*7.,d=i-W;if(G>0.)c.rgb+=L*(.15*smoothstep(-.35,.35,-d-.6)+.3*exp(-(d+.6)*(d+.6)*3.));
else if(W<8.)c.rgb+=L*(exp(-d*d*1.6)*.2);
return c;}
`;
const ZVFS =
  ZVC +
  `uniform vec4 B;uniform int K;uniform vec2 H[6];uniform float hp[6];
float band(float x,float w){return exp(-x*x/(w*w));}
void main(){
float bob=sin(t*.8)*9.;vec4 c=under(bob*.6);vec2 q=v;q.y+=bob+(1.-A)*46.;
vec2 m=B.xy+B.zw*.5;q=m+(q-m)/(.94+.06*A);
vec2 u=(q-B.xy)/B.zw;vec2 sw=vec2(sin(t*.52)*.05,cos(t*.41)*.022);
if(K==4)sw*=.45;
vec2 w=u;for(int i=0;i<4;i++)w=u-sw*(texture(D,w).b-.5);
vec4 f=vec4(0.);vec3 add=vec3(0.);
if(w.x>.001&&w.y>.001&&w.x<.999&&w.y<.999){
f=texture(F,w);vec3 d=texture(D,w).rgb;vec2 n=d.rg*2.-1.;float nz=sqrt(max(0.,1.-dot(n,n)));vec3 r=vec3(2.*nz*n,2.*nz*nz-1.);float lu=dot(f.rgb,vec3(.3,.55,.15));
if(K==4){vec3 e=texture(E,w).rgb;float a=atan(e.g-.5,e.r-.5)/6.28318;float s=0.;
for(int i=0;i<2;i++){float h=fract(t/15.+float(i)*.5);float x=fract(h-a);s+=max(exp(-x*8.),exp(-(1.-x)*55.));}
float rib=smoothstep(.5,.88,lu),ro=smoothstep(.4,.7,e.b);s=min(s,1.);add+=vec3(1.,.96,.78)*s*(rib*.7+.2)*ro;
f.rgb*=mix(.93,mix(.7,1.,min(1.,s*1.8)),ro);
}else if(K==3){float az=atan(r.x,r.z+.35);float s=0.;s+=pow(max(0.,cos(az-t*.55)),26.)*.55;s+=pow(max(0.,cos(az-t*.55-2.2)),60.)*.4;s+=pow(max(0.,cos(az-t*.55-3.6)),40.)*.35;
add+=vec3(1.,.93,.66)*s*(.35+.65*lu)*(.55+.45*r.y);
}else if(K==2){vec3 e=texture(E,w).rgb;float i=step(.5,e.g);float h=fract(t/5.2+i*.5)*1.9-.45;
float g=band(e.r-h,.14);add+=vec3(.5,.8,1.)*g*.42*(1.-i);f.rgb*=mix(vec3(1.),vec3(.5,.74,1.),g*i*.75);
}else if(K==5){vec3 e=texture(E,w).rgb;float h=fract(t/6.)*1.7-.35;float g=band(e.r-h,.1);
add+=vec3(1.,.9,.95)*g*mix(.34*smoothstep(.1,.95,e.g),.5,step(.5,e.b));}
if(K==1||K==2||K==5){float h=fract(t/8.5)*5.2-1.9;add+=vec3(1.)*band(dot(r.xy,vec2(.86,.5))-h,.16)*.34;}
add*=f.a;f.rgb=clamp(f.rgb+add,0.,1.)*1.;}
// the glow round the running light
vec3 g=vec3(0.);if(K==4)for(int i=0;i<6;i++){vec2 x=(v-H[i])/150.;g+=vec3(.62,1.,1.)*hp[i]*exp(-dot(x,x));}
f*=A;
o=vec4(f.rgb+c.rgb*(1.-f.a)+g*A,f.a+c.a*A*(1.-f.a));}`;
// the ball: 12 pentagons and 20 hexagons turned on the processor (C), the light on a smooth ball is drawn beforehand (F: red half, white half)
const ZVBS =
  ZVC +
  `uniform vec3 B;uniform vec3 C[32];uniform float P[32];uniform vec4 X;uniform int n3;uniform ivec4 Y;uniform vec4 Z;uniform vec3 T;
vec3 tone(vec3 c){if(T.z<=0.)return c;float M=max(c.r,max(c.g,c.b)),q=M-min(c.r,min(c.g,c.b));if(q<.002)return c;
float s=q/M;M*=1.-(1.-T.z)*s;float h=T.x+(c.r>=max(c.g,c.b)?(c.g-c.b)/q:0.);float S=min(1.,s*T.y*1.06);
vec3 k=clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return M*mix(vec3(1.),k,S);}
// colour of the panel at the point n of the ball; who: the panel; gap: how far the seam is
int near(vec3 n,out float gap,out int b2){float a=-2.,b=-2.;int i1=0;b2=0;for(int i=0;i<32;i++){float d=dot(C[i],n)/(i<12?.93923:.91496);if(d>a){b=a;b2=i1;a=d;i1=i;}else if(d>b){b=d;b2=i;}}gap=a-b;return i1;}
vec3 skin(vec3 n,int i,int j,float gap,float fw){
float e=clamp(gap/.05,0.,1.);vec3 g=C[j]-C[i];g-=n*dot(g,n);float sl=2.5*pow(1.-e,1.6);vec3 m=normalize(n+g*sl);
vec2 u=clamp(m.xy*vec2(1.,-1.),-.985,.985)*.5+.5;vec3 c=texture(F,vec2((i<12?.5:0.)+clamp(u.x,.004,.996)*.5,u.y)).rgb;
c*=1.-.34*pow(1.-e,3.);float s=1.-smoothstep(.0095-fw,.0095+fw,gap);return mix(c,vec3(1.,.97,.95),s*.96);}
void main(){vec4 c=under(0.);float bob=sin(t*.8)*5.;vec2 p=(v-B.xy-vec2(0.,bob))/B.z*vec2(1.,-1.);float ed=px/B.z;vec4 f=vec4(0.);float r2=dot(p,p);
if(r2<1.1){float r=sqrt(r2);vec2 q=p/max(1.,r/.9995);vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));float gap;int j;int i=near(n,gap,j);float fw=clamp(fwidth(gap),.002,.03);float al=1.-smoothstep(1.-ed*1.5,1.+ed*.5,r);
if(P[i]>=1.)f=vec4(tone(skin(n,i,j,gap,fw)),1.)*al;
else{
// through the hole the inside of the ball is seen
vec3 m=vec3(n.xy,-n.z);float g2;int j2;int k=near(m,g2,j2);if(P[k]>=1.){vec3 x=tone(vec3(.62,.03,.06));f=vec4(x*(.35+.5*smoothstep(0.,.05,g2)),1.)*al;}
float s=1.-smoothstep(.006,.006+fw*1.5,gap);f=mix(f,vec4(1.),s*G*al*.8);}}
// the panels in flight
for(int a=0;a<4;a++){int i=Y[a];if(i<0)continue;float s=Z[a];vec3 T0=C[i]*(1.-s)*(1.-s)*1.5;vec2 q=p-T0.xy;float d=dot(q,q);if(d>=1.)continue;vec3 n=vec3(q,sqrt(1.-d));float gap;int j;int k=near(n,gap,j);
if(k!=i){n.z=-n.z;k=near(n,gap,j);}if(k==i){vec3 x=tone(skin(vec3(n.xy,abs(n.z)),i,j,gap,.004));float al=smoothstep(0.,.25,s);f=mix(f,vec4(x,1.),al);}}
o=vec4(f.rgb*A+c.rgb*(1.-f.a*A),f.a*A+c.a*A*(1.-f.a*A));}`;

function zvProg(gl, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, ZVV],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h) || 'shader');
    gl.attachShader(p, h);
  }
  gl.bindAttribLocation(p, 0, 'a');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'program');
  const u = {},
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const k = gl.getActiveUniform(p, i).name.replace('[0]', '');
    u[k] = gl.getUniformLocation(p, k);
  }
  return { p, u };
}
// the canvas and the programs. Any trouble: the still pictures stay for ever
function zvInit() {
  if (ZV.gl) return true;
  if (ZV.bad) return false;
  try {
    const c = document.createElement('canvas'),
      gl = c.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: 'low-power',
      });
    if (!gl) throw new Error('webgl2');
    c.id = 'zv';
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ZV.f = zvProg(gl, ZVFS);
    ZV.b = zvProg(gl, ZVBS);
    c.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      zvFail();
    });
    ZV.c = c;
    ZV.gl = gl;
    return true;
  } catch (e) {
    console.warn('живые фигуры: ' + e.message);
    zvFail();
    return false;
  }
}
function zvFail() {
  ZV.bad = 1;
  ZV.on = 0;
  ZV.gl = null;
  if (ZV.c) ZV.c.remove();
  ZV.c = null;
  ZV.T = {};
  CVB.k = '';
  if (cvOn() && NAV.length && cur().s !== 'match') cvSync();
}
// a picture as a texture: { t, ok }
function zvTex(n) {
  const gl = ZV.gl,
    o = ZV.T[n] || (ZV.T[n] = { t: gl.createTexture(), ok: 0 });
  if (!o.q)
    o.q = cvImg(`img/cv/${n}.webp`)
      .then(async i => {
        // decoded beside the page, so that it does not stop for it
        const b = window.createImageBitmap
          ? await createImageBitmap(i, { premultiplyAlpha: 'premultiply' })
          : i;
        if (gl !== ZV.gl) return;
        gl.bindTexture(gl.TEXTURE_2D, o.t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, b === i);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        o.ok = 1;
      })
      .catch(() => (o.ok = -1));
  return o;
}
const zvNeed = (k, fig) =>
  !fig
    ? [k + '-r']
    : k === 'main'
      ? ['main-m', 'main-s', 'main-r']
      : ['f', 'd', 's', 'r', ...(k === 'klu' || k === 'tr' || k === 'off' ? ['e'] : [])].map(
          x => k + '-' + x
        );

// ---------- the ball: its panels and how it is turned ----------
const ZVP = (() => {
  const p = (1 + 5 ** 0.5) / 2,
    I = [],
    H = [],
    nr = v => {
      const l = Math.hypot(...v);
      return v.map(x => x / l);
    },
    dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const a of [-1, 1])
    for (const b of [-1, 1]) I.push(nr([0, a, b * p]), nr([a, b * p, 0]), nr([b * p, 0, a]));
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++)
      for (let c = b + 1; c < 12; c++)
        if (dt(I[a], I[b]) > 0.44 && dt(I[a], I[c]) > 0.44 && dt(I[b], I[c]) > 0.44)
          H.push(nr([0, 1, 2].map(i => I[a][i] + I[b][i] + I[c][i])));
  return [...I, ...H];
})();
// turning by an angle round an axis, m is 3 x 3 by rows
function zvRot(m, x, y, z, a) {
  const c = Math.cos(a),
    s = Math.sin(a),
    k = 1 - c,
    r = [
      c + x * x * k,
      x * y * k - z * s,
      x * z * k + y * s,
      y * x * k + z * s,
      c + y * y * k,
      y * z * k - x * s,
      z * x * k - y * s,
      z * y * k + x * s,
      c + z * z * k,
    ],
    o = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) o.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]);
  return o;
}
ZV.m = zvRot(zvRot([1, 0, 0, 0, 1, 0, 0, 0, 1], 1, 0, 0, 0.5), 0, 1, 0, 0.4);
ZV.v = [0, 0];
// the order in which the panels come: from below and behind to the front
const ZVO = ZVP.map((v, i) => [v[1] + v[2] * 0.7 + (((i * 37) % 11) / 11) * 0.5, i])
  .sort((a, b) => a[0] - b[0])
  .map(a => a[1]);

// ---------- a frame ----------
function zvMap(W, H) {
  // the same as background-size: cover; background-position: 100% 50%
  const s = Math.max(W / 2048, H / 1280);
  return [2048 - W / s, 640 - H / s / 2, W / s, H / s];
}
function zvDraw(dt) {
  const gl = ZV.gl,
    c = ZV.c,
    k = ZV.ld ? 'main' : ZV.k,
    fig = ZV.ld || ZV.fig,
    N = zvNeed(k, fig).map(zvTex);
  if (N.some(x => !x.ok)) return false;
  if (fig && N.slice(0, 2).some(x => x.ok < 0)) {
    zvFail();
    return false;
  }
  const W = innerWidth,
    H = innerHeight,
    r = Math.min(devicePixelRatio || 1, 1.5) * ZV.q,
    w = Math.round(W * r),
    h = Math.round(H * r);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const M = zvMap(W, H),
    ball = k === 'main',
    g = ball || !fig ? ZV.b : ZV.f,
    u = g.u,
    [d3, , l3] = cvPal(k),
    px = M[2] / w;
  gl.viewport(0, 0, w, h);
  gl.disable(gl.SCISSOR_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const wave = ZV.w < 8 || !!ZV.ld;
  if (!fig && !wave) return true;
  const b = fig ? ZVF[k] : [0, 0, 1, 1],
    e = ball
      ? [b[0] - b[2] * 1.6, b[1] - b[2] * 1.4, b[2] * 3.2, b[2] * 3.2]
      : [b[0] - 190, b[1] - 170, b[2] + 380, b[3] + 420];
  // when the wave has gone only the place of the figure is drawn
  if (!wave) {
    const x = Math.max(0, Math.floor((e[0] - M[0]) / px)),
      y = Math.max(0, Math.floor((e[1] - M[1]) / px)),
      x1 = Math.min(w, Math.ceil((e[0] + e[2] - M[0]) / px)),
      y1 = Math.min(h, Math.ceil((e[1] + e[3] - M[1]) / px));
    if (x1 <= x || y1 <= y) return true;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, h - y1, x1 - x, y1 - y);
  }
  gl.useProgram(g.p);
  const bind = (i, n, q) => {
    if (!u[n]) return;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, q.t);
    gl.uniform1i(u[n], i);
  };
  if (g === ZV.f) {
    bind(0, 'F', N[0]);
    bind(1, 'D', N[1]);
    bind(2, 'S', N[2]);
    bind(3, 'R', N[3]);
    bind(4, 'E', N[4] || N[1]);
  } else if (ball && fig) {
    bind(0, 'F', N[0]);
    bind(2, 'S', N[1]);
    bind(3, 'R', N[2]);
  } else {
    // a page without a figure: only the wave
    bind(0, 'F', N[0]);
    bind(0, 'S', N[0]);
    bind(0, 'R', N[0]);
  }
  gl.uniform4fv(u.M, M);
  gl.uniform1f(u.t, ZV.t);
  gl.uniform1f(u.W, ZV.w);
  gl.uniform1f(u.Q, fig ? 1 : 0);
  gl.uniform4fv(u.V, e);
  if (u.px) gl.uniform1f(u.px, px);
  gl.uniform1f(u.G, ZV.ld ? 1 : 0);
  gl.uniform3fv(
    u.L,
    hx(l3).map(x => x / 255)
  );
  const a = fig ? 1 - (1 - Math.min(1, ZV.in)) ** 3 : 0;
  gl.uniform1f(u.A, a);
  if (g === ZV.f) {
    gl.uniform4fv(u.B, ZVF[k]);
    gl.uniform1i(u.K, ZVI[k]);
    if (k === 'klu') {
      const P = [],
        q = [];
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          const x = (((ZV.t / 15 + i * 0.5 - j * 0.028 + 9) % 1) * 24 + 24) % 24,
            n = x | 0,
            f = x - n,
            m = (n + 1) % 24;
          P.push(
            ZVR[n * 2] * (1 - f) + ZVR[m * 2] * f,
            ZVR[n * 2 + 1] * (1 - f) + ZVR[m * 2 + 1] * f - Math.sin(ZV.t * 0.8) * 9
          );
          q.push([0.2, 0.13, 0.08][j]);
        }
      gl.uniform2fv(u.H, P);
      gl.uniform1fv(u.hp, q);
    }
  } else {
    const b = ZVF.main,
      ld = ZV.ld,
      z = ld ? 1 + 0.5 * ZV.out ** 2 : 0.94 + 0.06 * a,
      m = ZV.m,
      C = new Float32Array(96),
      P = new Float32Array(32),
      Y = [-1, -1, -1, -1],
      Z = [0, 0, 0, 0],
      t = cvTone();
    ZVP.forEach((v, i) => {
      for (let j = 0; j < 3; j++) C[i * 3 + j] = m[j * 3] * v[0] + m[j * 3 + 1] * v[1] + m[j * 3 + 2] * v[2];
    });
    if (!ld) P.fill(1);
    else {
      // four panels are on the way at the same time
      const p = ZV.p * 35;
      let n = 0;
      ZVO.forEach((i, j) => {
        const s = clamp((p - j) / 3.6, 0, 1);
        P[i] = s;
        if (s > 0 && s < 1 && n < 4) {
          Y[n] = i;
          Z[n++] = 1 - (1 - s) ** 2;
        }
      });
    }
    gl.uniform3f(u.B, b[0], b[1], fig ? b[2] * z : 1);
    gl.uniform3fv(u.C, C);
    gl.uniform1fv(u.P, P);
    gl.uniform4iv(u.Y, Y);
    gl.uniform4fv(u.Z, Z);
    if (u.T)
      gl.uniform3f(u.T, t ? t[0] / 60 : 0, t ? t[1] : 0, t ? Math.min(1, cvLim(t[0], t[1]) / 0.72) : 0);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return true;
}

// trouble in a frame must not touch the game: the still pictures come back
function zvTry(dt) {
  try {
    return zvDraw(dt);
  } catch (e) {
    console.error('живые фигуры: ' + e.message);
    zvFail();
    return false;
  }
}

// ---------- the clock ----------
function zvTick(now) {
  ZV.r = 0;
  if (!ZV.on || !ZV.gl || document.hidden) {
    ZV.on = 0;
    return;
  }
  ZV.r = requestAnimationFrame(zvTick);
  const gap = now - ZV.last;
  if (gap < 31) return;
  ZV.last = now;
  const dt = Math.min(gap, 60) / 1000,
    ld = ZV.ld;
  if (ld && !ld.isConnected) return zvLdEnd();
  if (!ZV.ready) {
    // the first frame of a figure waits for its pictures
    if (!zvTry(0)) return;
    ZV.ready = 1;
    ZV.c.classList.add('on');
    if (ZV.cb) {
      ZV.cb();
      ZV.cb = null;
    }
  }
  ZV.t += dt;
  ZV.in += dt / 0.8;
  // on a slow device the wave takes the same time, only with fewer frames
  if (ZV.w < 8) ZV.w += (Math.min(gap, 400) / 1000) * 6.5;
  // the ball starts quickly and calms down, a push of a finger dies away too
  const calm = ld ? 0.9 : 0.16;
  ZV.sp += (calm - ZV.sp) * Math.min(1, dt * 1.7);
  ZV.m = zvRot(ZV.m, 0.27, 0.957, 0.1, ZV.sp * dt);
  const v = Math.hypot(...ZV.v);
  if (v > 0.02) {
    ZV.m = zvRot(ZV.m, ZV.v[1] / v, ZV.v[0] / v, 0, v * dt);
    ZV.v = ZV.v.map(x => x * Math.exp(-dt * 1.5));
  }
  if (ld) zvLdStep(dt);
  zvTry(dt);
  if (ld) return;
  // a weak device: fewer points, then a still picture
  ZV.slow = ZV.slow * 0.96 + (gap > 75 ? 1 : 0) * 0.04;
  if (ZV.slow > 0.6 && !ZV.keep) {
    ZV.slow = 0;
    if (ZV.q > 0.8) ZV.q = 0.66;
    else ZV.on = 0;
  }
  // a page without a figure: the wave has gone. Nobody touches the screen for two minutes: the figure rests
  if ((!ZV.fig && ZV.w >= 8) || performance.now() - ZV.tch > 12e4) ZV.on = 0;
}
function zvGo() {
  if (!ZV.gl || (ZV.on && ZV.r)) return;
  ZV.on = 1;
  ZV.last = 0;
  ZV.slow = 0;
  if (!ZV.r) ZV.r = requestAnimationFrame(zvTick);
}
// k: the section, fig: with its figure. Returns true when the figure is drawn here and not in the picture behind
function zvShow(k, fig) {
  if (!zvOn() || !zvInit()) return false;
  if (!ZVF[k] && k !== 'tac') return false;
  const b = $('#cvb'),
    n = k + (fig ? 1 : 0);
  if (!ZV.ld && ZV.c.parentNode !== b) b.appendChild(ZV.c);
  if (ZV.n !== n) {
    const sec = ZV.k !== k;
    ZV.n = n;
    ZV.k = k;
    ZV.fig = fig ? 1 : 0;
    ZV.ready = 0;
    ZV.in = 0;
    ZV.sp = 3.2;
    if (sec) ZV.w = -1;
    if (!fig && !sec) ZV.w = 9;
  }
  if (fig || ZV.w < 8) zvGo();
  else if (!ZV.on) {
    ZV.c.classList.remove('on');
  }
  return true;
}
function zvHide() {
  ZV.n = ZV.k = '';
  if (ZV.ld) return;
  ZV.on = 0;
  if (ZV.c) ZV.c.classList.remove('on');
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ZV.c && (ZV.fig || ZV.ld)) zvGo();
});
{
  // a finger turns the ball, if there is no button under it
  let a = null;
  const wake = () => {
    ZV.tch = performance.now();
    if (!ZV.on && ZV.fig && ZV.n && ZV.c && !document.hidden) zvGo();
  };
  document.addEventListener(
    'pointerdown',
    e => {
      wake();
      a = null;
      if (ZV.k !== 'main' || !ZV.fig || ZV.ld || e.target.closest('button,input,.modal,.sheet,[data-a]'))
        return;
      const M = zvMap(innerWidth, innerHeight),
        s = innerWidth / M[2],
        b = ZVF.main,
        x = (b[0] - M[0]) * s,
        y = (b[1] - M[1]) * s;
      if (Math.hypot(e.clientX - x, e.clientY - y) < b[2] * s)
        a = [e.clientX, e.clientY, b[2] * s, performance.now()];
    },
    { passive: true }
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!a) return;
      const n = performance.now(),
        d = Math.max(8, n - a[3]) / 1000,
        v = [(e.clientX - a[0]) / a[2] / d, (e.clientY - a[1]) / a[2] / d].map(x => clamp(x, -9, 9));
      ZV.v = ZV.v.map((x, i) => x * 0.5 + v[i] * 0.5);
      a = [e.clientX, e.clientY, a[2], n];
    },
    { passive: true }
  );
  for (const n of ['pointerup', 'pointercancel'])
    document.addEventListener(n, () => (a = null), { passive: true });
}

// ---------- loading: the ball comes together, the nested shapes light up one after another ----------
const zvLd = () => {
  const e = [...document.querySelectorAll('.ld')].pop();
  if (!e || !e.querySelector('.ld-c') || !zvOn() || !zvInit()) return;
  ZV.ld = e;
  ZV.p = 0;
  ZV.out = 0;
  ZV.l0 = performance.now();
  ZV.in = 1;
  ZV.w = 9;
  ZV.ready = 0;
  ZV.sp = 1.6;
  ZV.c.classList.remove('on');
  const c = e.querySelector('.ld-c'),
    M = zvMap(innerWidth, innerHeight),
    s = innerWidth / M[2];
  c.style.setProperty('--zx', (ZVF.main[0] - M[0]) * s + 'px');
  c.style.setProperty('--zy', (ZVF.main[1] - M[1]) * s + 'px');
  c.style.setProperty('--zr', ZVF.main[2] * s + 'px');
  c.appendChild(ZV.c);
  e.classList.add('zl');
  zvGo();
};
function zvLdStep(dt) {
  const e = ZV.ld,
    b = e.querySelector('.br i'),
    end = e.classList.contains('off') || e.style.opacity === '0',
    s = (performance.now() - ZV.l0) / 1000,
    to = end
      ? 1
      : e.classList.contains('go')
        ? 0.9 * (1 - Math.exp(-s / 1.5))
        : Math.max((parseFloat(b && b.style.width) || 4) / 100 - 0.04, 0.9 * (1 - Math.exp(-s / 3)));
  ZV.p += (to - ZV.p) * Math.min(1, dt * (end ? 16 : 5));
  if (end) ZV.out = Math.min(1, ZV.out + dt / 0.4);
  ZV.w = ZV.p * 9;
}
function zvLdEnd() {
  ZV.ld = null;
  ZV.n = '';
  ZV.w = 9;
  ZV.c.classList.remove('on');
  ZV.c.remove();
  ZV.on = 0;
  CVB.k = '';
  if (cvOn() && NAV.length && cur().s !== 'match') cvSync();
}
{
  const o = ldPic;
  ldPic = i => {
    if (!zvOn() || !zvInit()) return o(i);
    // the element is put into the page right after this
    Promise.resolve().then(() => requestAnimationFrame(zvLd));
    const t = cvTone(),
      q = CVPX['main-b'],
      p = cvPal('main'),
      u = !t ? 'img/cv/main-b.webp' : q && q[0] === t.join() ? q[1] : '';
    return `<div class="ld-c" style="--d3:${hx(p[0]).join(' ')};--m3:${hx(p[1]).join(' ')};--l3:${hx(p[2]).join(' ')};${u ? `background-image:url('${u}')` : ''}"><u></u><u></u></div>`;
  };
}
ACT.stZf = () => {
  SET.zf = SET.zf === 0 ? 1 : 0;
  zvHide();
  if (ZV.c) ZV.c.remove();
  CVB.k = '';
  saveSet();
  render();
};
{
  const o = uSt.v;
  uSt.v = () => {
    const L = o();
    if (cvOn())
      L.splice(1, 0, uTg('stZf', 'Живые фигуры', SET.zf !== 0, 'Мяч крутится, по крыше стадиона бежит свет'));
    return L;
  };
}
