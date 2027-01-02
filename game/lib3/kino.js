// Киношная картинка крупных планов: размытый фон по глубине, свечение ярких мест, цвет, виньетка.
// Кадр рисуется в текстуру теми же программами, что и на экран (isXRRenderTarget: цвет уже готов к показу), потом три прохода.
// Работает только на радости, повторах и крупных лицах: общий план матча идёт прямо на экран
import * as T from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP = `uniform sampler2D tD;uniform vec2 uN;uniform vec3 uF;
float dist(vec2 u){float d=texture2D(tD,u).x;return uN.x*uN.y/(uN.y-d*(uN.y-uN.x));}
// ноль в резкости, единица далеко за ней, чуть размыто и то, что у самого объектива
float coc(vec2 u){float z=dist(u);return max(smoothstep(0.,1.,(z-uF.x-uF.y)/uF.z),.8*smoothstep(0.,1.,(uF.x*.55-z)/(uF.x*.3)));}
`;
// половинный кадр: цвет и сила размытия
const FS1 = `uniform sampler2D tC;uniform vec2 uP;varying vec2 v;${DEP}
void main(){vec4 c=vec4(0.);float w=0.;
for(int i=0;i<4;i++){vec2 u=v+(vec2(i==0||i==2?-.5:.5,i<2?-.5:.5))*uP;vec3 q=texture2D(tC,u).rgb;float k=coc(u);float b=1.+3.*smoothstep(.72,1.,max(q.r,max(q.g,q.b)))*k;c+=vec4(q,k)*b;w+=b;}
gl_FragColor=c/w;}`;
// круглое размытие: яркие точки трибун превращаются в кружки
const FS2 = `uniform sampler2D tC;uniform vec2 uP;uniform float uR;varying vec2 v;
void main(){vec4 a=texture2D(tC,v);vec3 s=a.rgb;float w=1.;
for(int i=1;i<30;i++){float r=sqrt(float(i)/30.),t=float(i)*2.39996;vec4 q=texture2D(tC,v+vec2(cos(t),sin(t))*r*uR*uP*max(a.a,.15));float k=q.a*(1.+2.5*smoothstep(.7,1.,max(q.r,max(q.g,q.b))));k=max(k,a.a*.02);s+=q.rgb*k;w+=k;}
gl_FragColor=vec4(s/w,a.a);}`;
const FS3 = `uniform sampler2D tC,tB,tG;uniform float uA,uV;uniform vec2 uB;uniform vec3 uLo,uHi;varying vec2 v;${DEP}
void main(){vec3 c=texture2D(tC,v).rgb;vec4 b=texture2D(tB,v)*.28;for(int i=0;i<4;i++)b+=texture2D(tB,v+(vec2(i==0||i==2?-1.:1.,i<2?-.6:.6))*uB)*.18;float k=coc(v);
c=mix(c,b.rgb,smoothstep(.04,.45,max(k,min(b.a,k*3.)))*uA);
vec3 g=texture2D(tG,v).rgb;c+=max(g-.62,0.)*.75*uA;
float l=dot(c,vec3(.3,.59,.11));
// мягкий контраст, тёплый свет и прохладная тень
vec3 d=clamp(c,0.,1.);d=mix(d,d*d*(3.-2.*d),.24);d=mix(vec3(dot(d,vec3(.3,.59,.11))),d,1.05)*1.07;d*=mix(uLo,uHi,smoothstep(.1,.8,l));
vec2 q=v-.5;d*=1.-uV*smoothstep(.18,.78,dot(q,q)*1.9);
gl_FragColor=vec4(mix(c,d,uA),1.);}`;
export class Kino {
  constructor(r) {
    this.r = r;
    this.s = new T.Scene();
    this.c = new T.Camera();
    this.m = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.m.frustumCulled = false;
    this.s.add(this.m);
    const M = (fragmentShader, uniforms) =>
        new T.ShaderMaterial({
          vertexShader: VS,
          fragmentShader,
          uniforms,
          depthTest: false,
          depthWrite: false,
        }),
      N = { value: new T.Vector2(0.5, 420) },
      F = { value: new T.Vector3(6, 1.5, 14) },
      D = { value: null },
      C = { value: null };
    this.u = { N, F, D, C };
    this.a = M(FS1, { tC: C, tD: D, uN: N, uF: F, uP: { value: new T.Vector2() } });
    this.b = M(FS2, { tC: { value: null }, uP: { value: new T.Vector2() }, uR: { value: 13 } });
    this.g = M(FS2, { tC: { value: null }, uP: { value: new T.Vector2() }, uR: { value: 22 } });
    this.f = M(FS3, {
      tC: C,
      tD: D,
      uN: N,
      uF: F,
      tB: { value: null },
      tG: { value: null },
      uA: { value: 1 },
      uB: { value: new T.Vector2() },
      uV: { value: 0.34 },
      uLo: { value: new T.Vector3(0.95, 0.98, 1.05) },
      uHi: { value: new T.Vector3(1.05, 1.01, 0.95) },
    });
  }
  size(w, h) {
    if (this.R && this.w === w && this.h === h) return;
    this.free(1);
    this.w = w;
    this.h = h;
    const d = new T.DepthTexture(w, h, T.UnsignedInt248Type);
    d.format = T.DepthStencilFormat;
    const R = (this.R = new T.WebGLRenderTarget(w, h, {
      samples: 4,
      stencilBuffer: true,
      depthTexture: d,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: false,
    }));
    // те же программы, что для экрана: без этого первый крупный план ждал бы сборки шейдеров
    R.isXRRenderTarget = true;
    R.texture.colorSpace = T.SRGBColorSpace;
    R.texture.internalFormat = 'RGBA8';
    const q = (k, a) =>
      new T.WebGLRenderTarget(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)), {
        depthBuffer: false,
        type: T.UnsignedByteType,
        generateMipmaps: false,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
      });
    this.A = q(2);
    this.B = q(2);
    this.G = q(4);
  }
  pass(m, to) {
    this.m.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.s, this.c);
  }
  // s сцена, c камера, d до кого резкость, a сила 0..1
  draw(s, c, d, a) {
    const r = this.r,
      z = r.getDrawingBufferSize(new T.Vector2()),
      U = this.u;
    this.size(z.x, z.y);
    r.setRenderTarget(this.R);
    r.render(s, c);
    U.N.value.set(c.near, c.far);
    // чем ближе человек, тем сильнее уходит фон
    U.F.value.set(d, 0.9 + d * 0.16, 5 + d * 1.5);
    U.D.value = this.R.depthTexture;
    U.C.value = this.R.texture;
    this.a.uniforms.uP.value.set(1 / this.w, 1 / this.h);
    this.pass(this.a, this.A);
    const k = this.h / 1000;
    this.b.uniforms.tC.value = this.A.texture;
    this.b.uniforms.uP.value.set((1.9 * k) / this.w, (1.9 * k) / this.h);
    this.pass(this.b, this.B);
    this.g.uniforms.tC.value = this.B.texture;
    this.g.uniforms.uP.value.set((2.6 * k) / this.w, (2.6 * k) / this.h);
    this.pass(this.g, this.G);
    this.f.uniforms.tB.value = this.B.texture;
    this.f.uniforms.tG.value = this.G.texture;
    this.f.uniforms.uA.value = a;
    this.f.uniforms.uB.value.set((3.2 * k) / this.w, (3.2 * k) / this.h);
    this.pass(this.f, null);
  }
  free(soft) {
    for (const k of ['R', 'A', 'B', 'G']) {
      if (this[k]) {
        if (this[k].depthTexture) this[k].depthTexture.dispose();
        this[k].dispose();
      }
      this[k] = null;
    }
    if (!soft) {
      for (const m of [this.a, this.b, this.g, this.f]) m.dispose();
      this.m.geometry.dispose();
    }
  }
}
