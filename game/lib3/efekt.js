// Мелочи, из-за которых матч живой: брызги и клочья газона, пламя и искры после гола, конфетти.
// Одна сетка на всё: видеокарта сама ведёт частицу по времени рождения, процессор трогает её один раз
import * as T from 'three';
const N = 900;
const VS = `attribute vec4 aP;attribute vec4 aV;attribute vec4 aC;attribute vec4 aK;uniform float uT;varying vec2 q;varying vec4 c;varying float k;
// aP место и время рождения, aV скорость и срок, aC цвет и вид, aK размер, тяжесть, сопротивление, зерно
void main(){float s=uT-aP.w,u=s/aV.w;k=aC.w;q=position.xy*2.;
 if(s<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float d=aK.z,e=(1.-exp(-d*s))/d;vec3 o=aP.xyz+aV.xyz*e;o.y-=aK.y*(s-e)/d;
 float al=1.;vec2 r=position.xy*aK.x;
 if(k<.5){al=1.-u;}                                   // капля
 else if(k<1.5){al=1.-smoothstep(.7,1.,u);o.y=max(o.y,.02);float a=aK.w*6.28+s*9.*(aK.w-.5);r=mat2(cos(a),-sin(a),sin(a),cos(a))*r*vec2(1.,.55);} // клочок газона
 else if(k<2.5){al=(1.-u)*(1.-u)*smoothstep(0.,.06,u);r*=.5+2.2*sqrt(u);} // пламя
 else if(k<3.5){al=1.-u*u;}                            // искра
 else{o.x+=sin(s*2.1+aK.w*40.)*.5;o.z+=cos(s*1.7+aK.w*31.)*.4;float a=aK.w*6.28+s*2.;r=mat2(cos(a),-sin(a),sin(a),cos(a))*r;r.x*=.25+.75*abs(cos(s*7.+aK.w*20.));al=(1.-smoothstep(.85,1.,u))*(.7+.5*abs(sin(s*7.+aK.w*20.)));o.y=max(o.y,.03);} // бумажка
 vec4 p=viewMatrix*vec4(o,1.);
 // капля и искра вытянуты вдоль полёта
 if(k<.5||(k>2.5&&k<3.5)){vec3 v=aV.xyz*exp(-d*s);v.y-=aK.y*(1.-exp(-d*s))/d;vec3 w=(viewMatrix*vec4(v,0.)).xyz;float l=length(w.xy);vec2 t=l>.01?w.xy/l:vec2(0.,1.);r=t*position.y*(aK.x+l*.03)+vec2(-t.y,t.x)*position.x*aK.x;}
 p.xy+=r;c=vec4(aC.rgb,al);gl_Position=projectionMatrix*p;}`;
// цвет уже умножен на прозрачность: светящееся складывается с кадром, остальное его закрывает
const FS = `precision highp float;uniform vec3 uA;varying vec2 q;varying vec4 c;varying float k;
void main(){float d=length(q),a,g=0.;vec3 o=c.rgb;
 if(k<.5){a=(1.-smoothstep(.3,1.,d))*.55;o*=uA;}
 else if(k<1.5){a=step(max(abs(q.x),abs(q.y)),.9);o*=uA;}
 else if(k<2.5){a=pow(max(0.,1.-d),1.6);g=1.;o=mix(o,vec3(1.,.85,.5),a*a*.6);a*=.5;}
 else if(k<3.5){a=pow(max(0.,1.-d),1.3)*1.6;g=1.;}
 else{a=step(max(abs(q.x),abs(q.y)),.95);o*=uA+.25;}
 a*=c.a;if(a<.01)discard;gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-g));}`;
export class Fx {
  constructor(s, amb) {
    const g = new T.InstancedBufferGeometry(),
      q = new T.PlaneGeometry(1, 1);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    this.A = {};
    for (const k of ['aP', 'aV', 'aC', 'aK']) {
      const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      a.setUsage(T.DynamicDrawUsage);
      g.setAttribute(k, (this.A[k] = a));
    }
    for (let i = 0; i < N; i++) this.A.aP.array[i * 4 + 3] = -99;
    g.instanceCount = N;
    this.u = { uT: { value: 0 }, uA: { value: new T.Vector3(...amb) } };
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      })
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 6;
    this.m.visible = false;
    this.i = 0;
    this.end = 0; // когда погаснет последняя
    this.Q = []; // что зажечь позже: [время, дело]
    s.add(this.m);
  }
  put(x, y, z, vx, vy, vz, life, col, kind, size, gr, dr) {
    const i = (this.i = (this.i + 1) % N) * 4,
      A = this.A,
      t = this.u.uT.value;
    A.aP.array.set([x, y, z, t], i);
    A.aV.array.set([vx, vy, vz, life], i);
    A.aC.array.set([col[0], col[1], col[2], kind], i);
    A.aK.array.set([size, gr, dr, Math.random()], i);
    this.dirty = 1;
    this.end = Math.max(this.end, t + life);
  }
  // dt по часам показа: на паузе и в повторе частицы стоят вместе с матчем
  step(dt) {
    const t = (this.u.uT.value += dt);
    if (this.Q.length) {
      const q = this.Q.filter(e => e[0] <= t);
      if (q.length) {
        this.Q = this.Q.filter(e => e[0] > t);
        for (const e of q) e[1]();
      }
    }
    if (this.dirty) {
      for (const k in this.A) this.A[k].needsUpdate = true;
      this.dirty = 0;
    }
    this.m.visible = t < this.end;
  }
  // удар или подкат: d куда летит, w сила 0..1, wet дождь
  turf(x, z, dx, dz, w, wet, snow) {
    const r = (a = 1) => (Math.random() - 0.5) * 2 * a,
      n = Math.round((wet ? 9 : 5) * w) + 2;
    for (let i = 0; i < n; i++) {
      const s = 1.5 + Math.random() * 4.5 * w,
        c = Math.random();
      this.put(
        x + r(0.12),
        0.05,
        z + r(0.12),
        dx * s + r(0.9),
        1.1 + Math.random() * 2.2 * w,
        dz * s + r(0.9),
        0.55 + Math.random() * 0.5,
        snow ? [0.8, 0.85, 0.9] : c < 0.45 ? [0.16, 0.11, 0.06] : [0.15 + c * 0.1, 0.34, 0.07],
        1,
        0.025 + Math.random() * 0.045,
        9.8,
        0.9
      );
    }
    if (wet)
      for (let i = 0; i < 12 * w + 4; i++) {
        const s = 1 + Math.random() * 5 * w;
        this.put(
          x + r(0.15),
          0.06,
          z + r(0.15),
          dx * s + r(1.3),
          0.9 + Math.random() * 2.6 * w,
          dz * s + r(1.3),
          0.35 + Math.random() * 0.35,
          [0.85, 0.92, 1],
          0,
          0.02 + Math.random() * 0.02,
          9.8,
          1.2
        );
      }
  }
  // столб пламени с искрами
  jet(x, z, col) {
    const t = this.u.uT.value;
    for (let k = 0; k < 16; k++)
      this.Q.push([
        t + k * 0.05,
        () => {
          for (let i = 0; i < 3; i++) {
            const a = (Math.random() - 0.5) * 1.1,
              b = (Math.random() - 0.5) * 1.1;
            this.put(
              x + a * 0.15,
              0.5 + Math.random() * 0.5,
              z + b * 0.15,
              a,
              12 + Math.random() * 6,
              b,
              0.55 + Math.random() * 0.25,
              i ? [1, 0.42, 0.08] : [1, 0.6, 0.2],
              2,
              1.5 + Math.random() * 0.8,
              1,
              1.9
            );
          }
          this.put(
            x,
            1,
            z,
            (Math.random() - 0.5) * 7,
            13 + Math.random() * 7,
            (Math.random() - 0.5) * 7,
            1 + Math.random() * 0.7,
            col,
            3,
            0.09,
            9.8,
            0.8
          );
        },
      ]);
  }
  // бумажный дождь: R радиус, n сколько
  paper(x, y, z, R, n, cols) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        r = Math.sqrt(Math.random()) * R;
      this.put(
        x + Math.cos(a) * r,
        y + Math.random() * 3,
        z + Math.sin(a) * r * 0.7,
        (Math.random() - 0.5) * 2,
        1 + Math.random() * 3,
        (Math.random() - 0.5) * 2,
        6 + Math.random() * 4,
        cols[i % cols.length],
        4,
        0.1 + Math.random() * 0.08,
        2.2,
        1.9
      );
    }
  }
  free() {
    this.m.geometry.dispose();
    this.m.material.dispose();
  }
}
