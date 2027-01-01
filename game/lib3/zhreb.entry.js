// Жеребьёвка: стеклянная чаша с глянцевыми шарами на прозрачном фоне. Шары крутятся в чаше, один поднимается, выходит вперёд и раскрывается.
// Тяжёлой физики нет: шаров мало, столкновения считаются парами.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z),
  ease = t => t * t * (3 - 2 * t),
  cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  R = 1.18, // чаша
  r = 0.245; // шар
function env(g) {
  const s = new T.Scene(),
    p = new T.PMREMGenerator(g),
    box = (w, h, x, y, z, c, k) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.background = new T.Color(0.42, 0.44, 0.48);
  box(5, 5, 0, 7, 2, '#FFFFFF', 7);
  box(1.6, 6, -5, 1.5, 3, '#FFFFFF', 6);
  box(1.2, 6, 5, 1, 3, '#FFFFFF', 4);
  box(6, 1.2, 0, 1, -6, '#FFFFFF', 3);
  const e = p.fromScene(s, 0.03);
  p.dispose();
  return e;
}
export class Zhreb {
  constructor(cv, o = {}) {
    this.g = new T.WebGLRenderer({
      canvas: cv,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.g.setClearColor(0, 0);
    this.g.toneMapping = T.ACESFilmicToneMapping;
    this.g.toneMappingExposure = 1.05;
    this.s = new T.Scene();
    this.c = new T.PerspectiveCamera(30, 1, 0.1, 40);
    this.e = env(this.g);
    this.s.environment = this.e.texture;
    this.s.add(new T.HemisphereLight('#FFFFFF', '#8A93A8', 0.5));
    const k = new T.DirectionalLight('#FFFFFF', 1.6);
    k.position.set(-2, 5, 4);
    this.s.add(k);
    this.col = o.col || ['#1F4FD6', '#FFFFFF'];
    this.t = 0;
    this.stir = 1;
    this.B = [];
    this.build();
    this.fill(o.n || 9);
    this.cam();
  }
  // шар из двух половин, по шву светлая полоса
  ball() {
    const G = new T.Group(),
      m = (c, x = {}) =>
        new T.MeshPhysicalMaterial({
          color: c,
          roughness: 0.2,
          metalness: 0,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          side: T.DoubleSide,
          ...x,
        }),
      H = [];
    for (const u of [0, 1]) {
      const h = new T.Group(),
        sh = new T.Mesh(this.gH, m(this.col[u])),
        rg = new T.Mesh(this.gR, this.mR);
      sh.rotation.x = u ? Math.PI : 0;
      rg.rotation.x = Math.PI / 2;
      h.add(sh);
      if (!u) h.add(rg);
      G.add(h);
      H.push(h);
    }
    G.userData.H = H;
    return G;
  }
  build() {
    this.gH = new T.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    this.gR = new T.TorusGeometry(r * 0.995, r * 0.045, 10, 48);
    this.mR = new T.MeshStandardMaterial({ color: '#F4F6FA', roughness: 0.25, metalness: 0.2 });
    // чаша: срезанный сверху шар, толстый край
    const P = [],
      a0 = 0.62;
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI - (Math.PI - a0) * (i / 48);
      P.push(new T.Vector2(Math.sin(a) * R, Math.cos(a) * R));
    }
    // стекло: светлее к краю, два мягких окна в отражении, середина прозрачная
    const gl = k =>
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: k ? T.BackSide : T.FrontSide,
          uniforms: { k: { value: k ? 0.45 : 1 } },
          vertexShader:
            'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
          fragmentShader: `uniform float k;varying vec3 n;varying vec3 v;
float win(vec2 p,vec2 c,vec2 s,float e){vec2 d=abs(p-c)-s;return smoothstep(e,0.,max(d.x,d.y));}
void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float f=pow(1.-clamp(dot(N,V),0.,1.),2.6);vec3 r=reflect(-V,N);vec2 q=r.xy/(abs(r.z)+.55);
 float h=win(q,vec2(-.95,.78),vec2(.26,.4),.16)*.75+win(q,vec2(1.25,.35),vec2(.1,.5),.14)*.4+win(q,vec2(.1,-1.25),vec2(.7,.08),.3)*.25;
 float a=(.045+f*.72+h)*k;gl_FragColor=vec4(mix(vec3(.86,.93,1.),vec3(1.),f+h),clamp(a,0.,.92));}`,
        }),
      g = new T.LatheGeometry(P, 96),
      bk = new T.Mesh(g, gl(1)),
      fr = new T.Mesh(g, gl(0)),
      rim = new T.Mesh(
        new T.TorusGeometry(Math.sin(a0) * R, 0.03, 16, 96),
        new T.MeshPhysicalMaterial({
          color: '#FFFFFF',
          roughness: 0.06,
          metalness: 0.1,
          clearcoat: 1,
          transparent: true,
          opacity: 0.8,
        })
      );
    bk.renderOrder = 1;
    fr.renderOrder = 5;
    rim.rotation.x = Math.PI / 2;
    rim.position.y = Math.cos(a0) * R;
    rim.renderOrder = 6;
    this.top = Math.cos(a0) * R;
    const ft = new T.Mesh(
      new T.LatheGeometry(
        [
          [0, 0],
          [0.62, 0],
          [0.64, 0.03],
          [0.6, 0.07],
          [0.3, 0.12],
          [0.2, 0.2],
          [0.24, 0.28],
          [0.34, 0.32],
        ].map(p => new T.Vector2(...p)),
        64
      ),
      new T.MeshPhysicalMaterial({
        color: this.col[0],
        roughness: 0.22,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      })
    );
    ft.position.y = -R - 0.2;
    // мягкая тень под ножкой
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d'),
      q = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    q.addColorStop(0, 'rgba(6,10,26,.55)');
    q.addColorStop(0.5, 'rgba(6,10,26,.22)');
    q.addColorStop(1, 'rgba(6,10,26,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 128, 128);
    const sh = new T.Mesh(
      new T.PlaneGeometry(3.4, 3.4),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = -R - 0.205;
    this.s.add(sh, ft, bk, fr, rim);
  }
  fill(n) {
    for (const b of this.B) this.s.remove(b.m);
    this.B = [];
    for (let i = 0; i < Math.min(n, 14); i++) {
      const m = this.ball(),
        a = i * 2.4,
        q = 0.3 + (i % 3) * 0.16;
      m.rotation.set(i * 1.3, i * 2.1, i * 0.7);
      this.s.add(m);
      this.B.push({
        m,
        p: V(Math.cos(a) * q, -0.75 + Math.floor(i / 5) * 0.45, Math.sin(a) * q),
        v: V(0, 0, 0),
        w: V(Math.sin(i), Math.cos(i * 2), 0.4),
      });
    }
  }
  size(w, h) {
    this.w = w;
    this.h = h;
    this.g.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.g.setSize(w, h, false);
    this.c.aspect = w / h;
    this.cam();
  }
  cam() {
    // чаша с местом сверху для поднятого шара
    const a = this.c.aspect || 1;
    this.c.position.set(0, 0.95, Math.max(8.1, 5.6 / a));
    this.c.lookAt(0, 0.5, 0);
    this.c.updateProjectionMatrix();
  }
  // поднять шар и раскрыть. ms длительность; отдаёт точку экрана, где шар раскрылся (доли ширины и высоты)
  pick(ms = 1500) {
    const L = this.B.filter(b => !b.up);
    if (!L.length) this.fill(5);
    const b = L.sort((x, y) => y.p.y - x.p.y)[0] || this.B[0];
    b.up = 1;
    this.stir = 1.6;
    return new Promise(ok => {
      this.a = { b, t: 0, T: ms / 1000, p0: b.p.clone(), q0: b.m.quaternion.clone(), ok };
    });
  }
  step(dt) {
    dt = Math.min(dt, 0.04);
    this.t += dt;
    const A = this.a;
    this.stir += ((A ? 0.9 : 0.25) - this.stir) * dt * 1.6;
    for (const b of this.B) {
      if (b.up) continue;
      // воздух снизу и круговой ветер
      const k = this.stir;
      b.v.x += (-b.p.z * 2.4 * k + Math.sin(this.t * 3 + b.w.x * 9) * 1.2 * k) * dt;
      b.v.z += (b.p.x * 2.4 * k + Math.cos(this.t * 2.6 + b.w.y * 9) * 1.2 * k) * dt;
      b.v.y += (-6 + Math.max(0, Math.sin(this.t * 2.2 + b.w.x * 7)) * 9 * k) * dt;
      b.v.multiplyScalar(1 - 1.1 * dt);
      b.p.addScaledVector(b.v, dt);
    }
    for (let n = 0; n < 3; n++) {
      for (let i = 0; i < this.B.length; i++)
        for (let j = i + 1; j < this.B.length; j++) {
          const a = this.B[i],
            b = this.B[j];
          if (a.up || b.up) continue;
          const d = b.p.clone().sub(a.p),
            l = d.length() || 1e-3;
          if (l < 2 * r) {
            d.multiplyScalar((2 * r - l) / l / 2);
            a.p.sub(d);
            b.p.add(d);
            const q = a.v.clone().sub(b.v).multiplyScalar(0.18);
            a.v.sub(q);
            b.v.add(q);
          }
        }
      for (const b of this.B) {
        if (b.up) continue;
        const l = b.p.length(),
          M = R - r - 0.03;
        if (l > M) {
          const u = b.p.clone().multiplyScalar(1 / l),
            k = b.v.dot(u);
          b.p.copy(u.multiplyScalar(M));
          if (k > 0) b.v.addScaledVector(u.normalize(), -1.35 * k);
        }
        if (b.p.y > this.top - r * 1.3) {
          b.p.y = this.top - r * 1.3;
          b.v.y = -Math.abs(b.v.y) * 0.4;
        }
      }
    }
    for (const b of this.B) {
      if (b.up) continue;
      b.m.position.copy(b.p);
      b.m.rotation.x += b.v.z * dt * 3;
      b.m.rotation.z -= b.v.x * dt * 3;
    }
    if (A) this.rise(A, dt);
  }
  rise(A, dt) {
    A.t += dt;
    const k = cl(A.t / A.T),
      m = A.b.m,
      a = ease(cl(k / 0.42)),
      b = ease(cl((k - 0.36) / 0.34)),
      o = ease(cl((k - 0.72) / 0.28)),
      up = V(0, this.top + 0.5, 0),
      fw = V(0, 1.12, 2.5),
      p = A.p0.clone().lerp(up, a).lerp(fw, b);
    m.position.copy(p);
    // к зрителю швом поперёк
    const q = new T.Quaternion().setFromEuler(new T.Euler(0.22, A.t * 1.2 * (1 - b), 0));
    m.quaternion.copy(A.q0).slerp(q, cl(a * 0.4 + b));
    const H = m.userData.H;
    H[0].position.y = o * 0.34;
    H[0].rotation.x = -o * 0.9;
    H[1].position.y = -o * 0.2;
    H[1].rotation.x = o * 0.5;
    const s = 1 - ease(cl((k - 0.9) / 0.1)) * 0.25;
    m.scale.setScalar(s);
    if (k >= 0.86 && !A.d) {
      A.d = 1;
      const z = fw.clone().project(this.c);
      A.ok([(z.x + 1) / 2, (1 - z.y) / 2]);
    }
    if (k >= 1) {
      this.s.remove(m);
      this.B = this.B.filter(x => x !== A.b);
      this.a = null;
    }
  }
  draw() {
    this.g.render(this.s, this.c);
  }
  free() {
    this.s.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      for (const m of [].concat(o.material || [])) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
    this.e.dispose();
    this.g.dispose();
    this.g.forceContextLoss();
  }
}
