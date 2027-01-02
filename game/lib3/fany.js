// Болельщики ближних рядов: объёмные люди с настоящими движениями. Видны на крупных планах, пенальти и повторах,
// издали их место занимают плоские фигуры общей ленты (CROWD_FS, uNr)
import * as T from 'three';
import { skinFrame } from './pole3.entry.js';
import { pt } from './stad.plan.js';
const W = 0.56, // ширина места, та же, что в ленте
  FR = 16, // кадров на движение
  CALM = ['stand', 'idle2', 'talk', 'clap2'],
  JOY = ['cheer1', 'joy1', 'arms', 'cheer4'],
  MAX = 220;
const VS = `precision highp sampler2D;uniform sampler2D tV,tN;uniform float uT,uJ;uniform float uSp[8];
attribute float aI,aP;attribute vec3 aB;attribute vec4 iP,iS;varying vec3 n,b,w;varying vec4 s;varying float p;
vec4 row(float c,float t){float f=mod(t,${2 * (FR - 1)}.);f=f>${FR - 1}.?${2 * (FR - 1)}.-f:f;float i=min(floor(f),${FR - 2}.);return vec4(c*${FR}.+i,f-i,0.,0.);}
vec3 get(sampler2D t,vec4 r){int x=int(aI),y=int(r.x);return mix(texelFetch(t,ivec2(x,y),0).xyz,texelFetch(t,ivec2(x,y+1),0).xyz,r.y);}
void main(){p=aP;b=aB;s=iS;
 float j=smoothstep(0.,.3,uJ*1.25-fract(iS.x*7.3)*.9),tm=uT+iS.x*40.;
 int a=int(iS.y),c=int(iS.z);
 vec4 ra=row(iS.y,tm*uSp[a]),rc=row(iS.z+4.,tm*uSp[c+4]);
 vec3 q=mix(get(tV,ra),get(tV,rc),j),m=mix(get(tN,ra),get(tN,rc),j)*2.-1.;
 // шарф держат над головой только те, у кого он есть
 if(aP>4.5&&(iS.z!=2.||fract(iS.x*3.1)>.6||j<.5))q=vec3(0.,-9.,0.);
 q*=.92+.1*fract(iS.x*5.7);q.y+=abs(sin(uT*(5.+2.*fract(iS.x*9.1))+iS.x*6.28))*.13*j;
 float y=iP.w,cs=cos(y),sn=sin(y);
 vec3 o=vec3(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs)+iP.xyz;n=vec3(m.x*cs+m.z*sn,m.y,-m.x*sn+m.z*cs);w=o;
 gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`;
const FS = `precision highp float;uniform vec3 uA,uHz,c1,c2,c3,uL;uniform float uDk;varying vec3 n,b,w;varying vec4 s;varying float p;
float f(float a){return fract(s.x*a);}
void main(){
 float a=f(11.3),h=f(23.9),k=f(37.1),z=f(51.7);
 vec3 sk=a<.55?vec3(.62,.40,.28):a<.72?vec3(.46,.27,.17):a<.86?vec3(.25,.13,.075):vec3(.68,.47,.35),o;
 vec3 hr=h<.45?vec3(.035,.025,.02):h<.7?vec3(.11,.065,.035):h<.85?vec3(.3,.2,.1):h<.93?vec3(.35,.34,.33):c1;
 vec3 cl=s.w<1.5?(z<.8?c1:mix(c2,vec3(.8),.15)):s.w<2.5?c3:k<.3?vec3(.03,.035,.05):k<.5?vec3(.35,.36,.38):k<.65?vec3(.05,.08,.18):k<.8?vec3(.12,.14,.1):vec3(.2,.1,.07);
 // кожа у ворота, что просвечивает сквозь футболку, красится под неё
 if(p<.5&&b.y<NECK&&abs(b.x)<17.){o=cl;}
 else if(p<.5){o=sk;
  // глаза, брови, рот
  if(b.z>4.&&b.y>152.){vec2 e=vec2(abs(b.x)-3.1,b.y-EYE);float d=1.-smoothstep(.7,1.15,length(e*vec2(.62,1.35)));o=mix(o,vec3(.05,.04,.035),d*.85);
   o=mix(o,hr*.7+sk*.15,(1.-smoothstep(.35,.7,abs(b.y-EYE-2.1)))*(1.-smoothstep(1.9,2.5,abs(abs(b.x)-3.3)))*.75);
   o=mix(o,vec3(.3,.09,.08),(1.-smoothstep(.35,.8,abs(b.y-EYE+6.6)))*(1.-smoothstep(1.8,2.5,abs(b.x))));}
 }else if(p<1.5)o=hr;
 else if(p<2.5){o=cl;if(s.w<2.5){float t=b.y;o=mix(o,s.w<1.5?c2:vec3(.75),step(abs(t-126.),1.4)*step(.5,z)*.8);}}
 else if(p<3.5)o=k<.55?vec3(.04,.055,.11):k<.8?vec3(.03,.03,.035):vec3(.19,.16,.12);
 else if(p<4.5)o=h<.5?vec3(.55):vec3(.05);
 else{float t=mod(b.x+200.,16.);o=t<8.?c1:mix(c2,vec3(.85),.2);}
 vec3 N=normalize(gl_FrontFacing||p<4.5?n:-n);
 float li=(p<.5&&b.y>146.?.66+.14*N.y:.62+.32*N.y)+.75*max(0.,dot(N,uL));
 o*=li*uA*uDk*1.75*(.74+.44*f(67.1));o=mix(vec3(dot(o,vec3(.3,.59,.11))),o,.88);
 {float hz=1.-exp(-length(w-cameraPosition)*.0035);o=mix(o,uHz,hz);}
 gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;
export class Fans {
  constructor(S, G, C) {
    this.S = S;
    const K = S.K,
      n = G.at.position.count,
      cl = CALM.concat(JOY).map(k => K.c[k] || K.c.idle2),
      H = cl.length * FR + 1,
      P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      a = new Uint16Array(n * H * 4),
      b = new Uint8Array(n * H * 4),
      hf = T.DataUtils.toHalfFloat;
    cl.forEach((c, k) => {
      for (let f = 0; f < FR; f++) {
        skinFrame(K, G, c, (f / (FR - 1)) * (c.o[1] - 1), P, N);
        for (let i = 0; i < n; i++) {
          const o = ((k * FR + f) * n + i) * 4;
          for (let z = 0; z < 3; z++) {
            a[o + z] = hf(P[i * 3 + z]);
            b[o + z] = Math.round((N[i * 3 + z] * 0.5 + 0.5) * 255);
          }
        }
      }
    });
    const tx = (d, t) => {
      const q = new T.DataTexture(d, n, H, T.RGBAFormat, t);
      q.needsUpdate = true;
      return q;
    };
    this.tV = tx(a, T.HalfFloatType);
    this.tN = tx(b, T.UnsignedByteType);
    const g = (this.g = new T.InstancedBufferGeometry()),
      v = new T.Vector3(),
      B = new Float32Array(n * 3),
      I = new Float32Array(n),
      A = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(G.at.position, i)
        .applyMatrix4(C)
        .toArray(B, i * 3);
      I[i] = i;
      A[i] = G.at.aO.array[i * 2];
    }
    g.setAttribute('position', new T.BufferAttribute(B, 3));
    g.setAttribute('aB', new T.BufferAttribute(B, 3));
    g.setAttribute('aI', new T.BufferAttribute(I, 1));
    g.setAttribute('aP', new T.BufferAttribute(A, 1));
    g.setIndex(new T.BufferAttribute(new Uint16Array(G.ix.array.subarray(0, G.L[0][1])), 1));
    this.iP = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    this.iS = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    g.setAttribute('iP', this.iP);
    g.setAttribute('iS', this.iS);
    g.instanceCount = 0;
    const U = S.cU,
      L = S.L.dir;
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        defines: { EYE: '164.2', NECK: '144.5' },
        side: T.DoubleSide,
        uniforms: {
          tV: { value: this.tV },
          tN: { value: this.tN },
          uSp: { value: cl.map(c => (FR - 1) / Math.max(0.6, (c.o[1] - 1) / c.f)) },
          uT: U.uT,
          uJ: U.uJ,
          uA: U.uA,
          uHz: U.uHz,
          c1: U.c1,
          c2: U.c2,
          c3: U.c3,
          uDk: U.uDk,
          uL: { value: new T.Vector3(L[0], L[1], L[2]).normalize() },
        },
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = -4.5;
    S.s.add(this.m);
    this.seats();
    this.k = 0;
  }
  // места ближних рядов: те же клетки, что у плоской ленты
  seats() {
    const A = this.S.arena,
      U = this.S.cU,
      o = [],
      h = x => {
        const s = Math.sin(x * 127.1) * 43758.5453;
        return s - Math.floor(s);
      },
      at = (q, d, y) => (q.length > 5 ? pt(q, d, y) : [q[0] + q[2] * d, y, q[1] + q[3] * d]);
    let id = 0;
    for (const [P, rows, wide = 1] of A.men)
      rows.forEach((R, k) => {
        const r = R[4] || 0,
          rail = r >= 90;
        if (!(r < 5 || rail)) return;
        const m = wide ? 1 + R[0] / 90 : 1,
          sh = k * 0.37;
        for (let i = 0; i < P.length - 1; i++) {
          const a = P[i],
            b = P[i + 1],
            u0 = a[4] * m,
            u1 = b[4] * m;
          for (let c = Math.ceil(u0 / W + sh - 0.5); (c + 0.5 - sh) * W < u1; c++) {
            const u = (c + 0.5 - sh) * W;
            id++;
            if (u < u0) continue;
            const e = h(id),
              g = ((u % 21) + 21) % 21;
            if (e > 1 - U.uE.value - (rail ? 0.34 : 0)) continue;
            if (!rail && g < 1.5) continue;
            if (!rail && A.S.o.std && k > 3 && Math.abs(g - 0.65) < 2) continue;
            const t = (u - u0) / (u1 - u0 || 1),
              p = at(a, R[0] + 0.28, R[1] + 0.02),
              q = at(b, R[0] + 0.28, R[1] + 0.02),
              x = p[0] + (q[0] - p[0]) * t,
              y = p[1] + (q[1] - p[1]) * t,
              z = p[2] + (q[2] - p[2]) * t,
              nx = a[2] + (b[2] - a[2]) * t,
              nz = a[3] + (b[3] - a[3]) * t,
              aw = x > U.uAw.value.x && z < U.uAw.value.y,
              s = h(id + 0.37),
              f = h(id + 0.71) < (aw ? 0.86 : 0.66) ? (aw ? 2 : 1) : 3;
            o.push(
              x,
              y,
              z,
              Math.atan2(-nx, -nz) + (h(id + 0.13) - 0.5) * 0.5,
              s,
              Math.floor(h(id + 0.19) * 4),
              f === 3 ? 0 : Math.floor(h(id + 0.29) * 4),
              f
            );
          }
        }
      });
    this.o = new Float32Array(o);
  }
  free() {
    this.tV.dispose();
    this.tN.dispose();
    this.g.dispose();
    this.m.material.dispose();
  }
  // n сколько показать, M матрица камеры
  step(n, M) {
    const U = this.S.cU.uNr.value,
      c = this.S.c.position;
    if (!n || !this.o.length) {
      U.w = 0;
      this.m.visible = false;
      this.k = 0;
      return;
    }
    this.m.visible = true;
    // места пересчитываются при смене кадра и раз в несколько кадров
    if (this.k && this.k++ % 8 && c.distanceTo(this.c) < 1.2) return;
    (this.c = this.c || new T.Vector3()).copy(c);
    this.k = this.k || 1;
    const o = this.o,
      e = M.elements,
      L = [];
    for (let i = 0; i < o.length; i += 8) {
      const x = o[i],
        y = o[i + 1] + 0.9,
        z = o[i + 2],
        w = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (w < 1) continue;
      const d = Math.hypot(x - c.x, y - c.y, z - c.z);
      if (d > 62) continue;
      const X = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w,
        Y = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w,
        r = 2.2 / w;
      if (Math.abs(X) > 1 + r || Math.abs(Y) > 1.05 + r * 2) continue;
      L.push([d, i]);
    }
    let R = 62;
    if (L.length > n) {
      L.sort((a, b) => a[0] - b[0]);
      R = L[n][0];
      L.length = n;
    }
    U.set(c.x, c.y, c.z, L.length ? R : 0);
    L.forEach(([, i], k) => {
      this.iP.array.set(o.subarray(i, i + 4), k * 4);
      this.iS.array.set(o.subarray(i + 4, i + 8), k * 4);
    });
    this.iP.needsUpdate = this.iS.needsUpdate = true;
    this.g.instanceCount = L.length;
  }
}
