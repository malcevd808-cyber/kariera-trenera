// Футболка из настоящей ткани: сетка посчитана в Blender (art/mayka.py), рисунок формы кладёт игра, фон прозрачный.
// Плетение, строчки у швов, тени в складках и свет здесь. Файл сетки: game/img/mayka/r.bin
import * as T from 'three';
let GEO = null;
async function geo(u) {
  if (GEO) return GEO;
  const b = await (await fetch(u)).arrayBuffer(),
    [n, m] = new Uint32Array(b, 0, 2),
    [x0, y0, z0, x1, y1, z1] = new Float32Array(b, 8, 6);
  let o = 32;
  const q = new Uint16Array(b, o, n * 3);
  o += n * 6;
  const uv = new Uint16Array(b, o, n * 2);
  o += n * 4;
  const nr = new Int8Array(b, o, n * 3);
  o += n * 3;
  const x = new Uint8Array(b, o, n * 4);
  o += n * 4;
  o += o % 2;
  const ix = new Uint16Array(b, o, m),
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3);
  // в Blender вверх смотрит z, вперёд -y
  for (let i = 0; i < n; i++) {
    const a = x0 + (q[i * 3] / 65535) * (x1 - x0),
      c = y0 + (q[i * 3 + 1] / 65535) * (y1 - y0),
      d = z0 + (q[i * 3 + 2] / 65535) * (z1 - z0);
    P.set([a, d - (z0 + z1) / 2, -c], i * 3);
    N.set([nr[i * 3] / 127, nr[i * 3 + 2] / 127, -nr[i * 3 + 1] / 127], i * 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2, true));
  g.setAttribute('ax', new T.BufferAttribute(x, 4, true));
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeBoundingSphere();
  return (GEO = g);
}
// плетение: шашечки из коротких жгутов, как на игровой ткани
function weave() {
  const n = 128,
    H = new Float32Array(n * n),
    c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d'),
    d = x.createImageData(n, n);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const u = (i / n) * 4,
        v = (j / n) * 4,
        a = ((Math.floor(u) + Math.floor(v)) & 1) === 0,
        fu = u % 1,
        fv = v % 1,
        w = a ? fu : fv,
        s = 0.5 + 0.5 * Math.cos(w * Math.PI * 2 * 3),
        e = Math.sin(fu * Math.PI) ** 0.35 * Math.sin(fv * Math.PI) ** 0.35;
      H[j * n + i] = e * (0.55 + (a ? 0.45 * s : 0.3));
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const h = (a, b) => H[((b + n) % n) * n + ((a + n) % n)],
        dx = (h(i - 1, j) - h(i + 1, j)) * 1.5,
        dy = (h(i, j - 1) - h(i, j + 1)) * 1.5,
        l = Math.hypot(dx, dy, 1),
        k = (j * n + i) * 4;
      d.data[k] = (dx / l) * 127 + 128;
      d.data[k + 1] = (dy / l) * 127 + 128;
      d.data[k + 2] = (1 / l) * 127 + 128;
      d.data[k + 3] = 255;
    }
  x.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function env(g) {
  const s = new T.Scene(),
    p = new T.PMREMGenerator(g),
    box = (w, h, x, y, z, k, c = '#FFFFFF') => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.background = new T.Color(0.3, 0.31, 0.34);
  box(6, 4, 0, 7, 2, 5);
  box(2, 7, -6, 1.5, 2, 6);
  box(1.4, 7, 6, 1, -1.5, 9);
  const e = p.fromScene(s, 0.04);
  p.dispose();
  return e;
}
export class Mayka {
  constructor(cv, o = {}) {
    const g = (this.g = new T.WebGLRenderer({
      canvas: cv,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    }));
    g.setClearColor(0, 0);
    g.toneMapping = T.NeutralToneMapping;
    g.toneMappingExposure = o.ex || 0.92;
    g.shadowMap.enabled = true;
    g.shadowMap.type = T.PCFSoftShadowMap;
    this.s = new T.Scene();
    this.c = new T.PerspectiveCamera(24, 1, 0.1, 20);
    this.e = env(g);
    this.s.environment = this.e.texture;
    this.s.environmentIntensity = 0.62;
    const L = (i, x, y, z, c = '#FFFFFF') => {
      const l = new T.DirectionalLight(c, i);
      l.position.set(x, y, z);
      this.s.add(l);
      return l;
    };
    const k = L(2.5, -1.5, 1.7, 2.1, '#FFF6EC');
    k.castShadow = true;
    k.shadow.mapSize.set(1024, 1024);
    Object.assign(k.shadow.camera, { left: -0.55, right: 0.55, top: 0.55, bottom: -0.55, near: 0.5, far: 6 });
    k.shadow.normalBias = 0.006;
    k.shadow.bias = -0.0006;
    k.shadow.radius = 5;
    L(1.7, 2.4, 0.9, -1.5);
    L(0.8, -2.2, 0.3, -1.8);
    this.r = new T.Group();
    this.s.add(this.r);
    this.a = -0.5;
    this.v = 0;
    this.q = { polo: { value: 0 }, wv: { value: weave() } };
    this.z = 1;
  }
  async load(u) {
    const g = await geo(u),
      U = this.q,
      m = (this.m = new T.MeshPhysicalMaterial({
        roughness: 0.74,
        metalness: 0,
        sheen: 0.22,
        sheenRoughness: 0.5,
        side: T.DoubleSide,
      }));
    m.sheenColor = new T.Color('#FFFFFF');
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uP: U.polo, uW: U.wv });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 ax;varying vec4 vX;varying vec2 vC;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvX=ax;vC=uv*vec2(128.,104.);');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec4 vX;varying vec2 vC;uniform float uP;uniform sampler2D uW;'
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
float kd=floor(vX.w*4.+.5);if(kd>2.5&&uP<.5)discard;if(diffuseColor.a<.5)discard;
float ins=gl_FrontFacing?0.:1.;if(kd>1.5&&kd<2.5)ins=0.;
float sd=vX.z*9.;
// шов: канавка и две строчки
float gr=smoothstep(.22,.0,sd),st=smoothstep(.07,.03,abs(sd-.5))*step(.35,fract((vC.x+vC.y)*2.2));
diffuseColor.rgb*=1.-.38*gr*(1.-ins);diffuseColor.rgb*=1.-.13*st*(1.-ins);
diffuseColor.rgb*=mix(1.,.62,ins);
float aoV=mix(vX.x,vX.y,ins);aoV=mix(1.,aoV,.95);diffuseColor.rgb*=mix(.55,1.,smoothstep(.25,.95,aoV));`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
{vec2 t=(kd>.5&&kd<1.5)||kd>2.5?vec2(vC.x*1.6,vC.y*.02):vC*.62;vec3 w=texture2D(uW,t).xyz*2.-1.;float near=1.-smoothstep(.25,1.1,length(fwidth(t))*9.);
vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);vec2 du=dFdx(vC),dv=dFdy(vC);vec3 tx=normalize(dp*dv.y-dq*du.y+1e-9),ty=normalize(dq*du.x-dp*dv.x+1e-9);
normal=normalize(normal+(tx*w.x+ty*w.y)*(.16+.42*near)*faceDirection);}`
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
reflectedLight.indirectDiffuse*=aoV;reflectedLight.indirectSpecular*=aoV*aoV;reflectedLight.directDiffuse*=mix(1.,aoV,.35);`
        );
    };
    const o = (this.o = new T.Mesh(g, m));
    o.castShadow = o.receiveShadow = true;
    const dm = (o.customDepthMaterial = new T.MeshDepthMaterial({
      depthPacking: T.RGBADepthPacking,
      side: T.DoubleSide,
    }));
    dm.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uP: U.polo });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 ax;varying float vK;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvK=ax.w;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vK;uniform float uP;')
        .replace('#include <map_fragment>', '#include <map_fragment>\nif(vK*4.>2.5&&uP<.5)discard;');
    };
    this.r.add(o);
  }
  // cv: лист рисунка, polo: отложной ворот
  set(cv, polo) {
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = Math.min(8, this.g.capabilities.getMaxAnisotropy());
    if (this.m.map) this.m.map.dispose();
    const first = !this.m.map;
    this.m.map = t;
    if (first) this.m.needsUpdate = true;
    this.q.polo.value = polo ? 1 : 0;
  }
  // w, h: место футболки на странице; холст может быть шире и выше места: x, y его начало, W, H размер
  size(w, h, x = 0, y = 0, W = w, H = h, r = Math.min(devicePixelRatio || 1, 2)) {
    this.w = w;
    this.h = h;
    this.g.setPixelRatio(r);
    this.g.setSize(W, H, false);
    this.c.aspect = w / h;
    this.c.setViewOffset(w, h, x, y, W, H);
    this.c.updateProjectionMatrix();
  }
  step(d) {
    this.a += this.v * d;
  }
  draw() {
    const k = this.c.aspect < 0.95 ? 0.95 / this.c.aspect : 1,
      D = (2.02 * k) / this.z;
    this.c.position.set(0, 0.05 + (this.y || 0), D);
    this.c.lookAt(0, (this.y || 0) * 1, 0);
    this.r.rotation.y = this.a;
    this.g.render(this.s, this.c);
  }
  free() {
    if (this.m) {
      this.m.map && this.m.map.dispose();
      this.m.dispose();
    }
    this.q.wv.value.dispose();
    this.e.dispose();
    this.g.dispose();
    this.g.forceContextLoss();
  }
}
