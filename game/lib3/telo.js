// Тело футболиста: сетка гуще там, где видны углы, плечи и икры спортсмена, рукав и шорты свободнее.
// Все тела P_*.glb одной сетки, поэтому готовые тела общие: по одному на сложение и густоту.
import * as T from 'three';
const ss = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
  gs = (x, m, s) => Math.exp(-(((x - m) / s) ** 2)),
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
// место на развёртке тела: 1 футболка, 2 рукав, 3 шорты, 4 бедро, 5 гетра, 6 рука, 7 бутса, 0 изнанка края
const part = (u, v) => {
  u = Math.min(u, 1 - u);
  if (u > 0.355 && v > 0.18) return 1;
  if (u > 0.262 && v > 0.39 && v < 0.698) return 2;
  if (u > 0.285 && v >= 0.698) return 0;
  if (v > 0.793) return 3;
  if (v > 0.694) return 4;
  if (v > 0.46 && u < 0.262) return 5;
  return u > 0.21 && v < 0.29 ? 7 : 6;
};
// сантиметры позы привязки: x вбок, y вверх, z вперёд
export function canon(me, H) {
  const j = me.skeleton.bones.findIndex(b => b.name === 'Bip01_Head'),
    m = H.hb;
  return new T.Matrix4()
    .set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1)
    .invert()
    .multiply(me.skeleton.boneInverses[j])
    .multiply(me.bindMatrix);
}
const PARTS = [/^[LR]_(Upper|Fore)/, /^[LR]_(Hand|Finger)/, /^[LR]_(Thigh|Calf)/, /^[LR]_(Foot|Toe)/],
  joint = (me, C, n) => {
    const j = me.skeleton.bones.findIndex(b => b.name === 'Bip01_' + n),
      M = new T.Matrix4().multiplyMatrices(me.skeleton.boneInverses[j], me.bindMatrix).invert();
    return new T.Vector3().setFromMatrixPosition(M.premultiply(C));
  };
// ---------- тело 6.0: спортивное, форма из посчитанной ткани (art/telo), развёртка прежняя, поэтому все листы формы подходят ----------
export const T3 = { D: null, on: 1, n0: 3288 };
const t3Load = u =>
  (typeof fetch === 'undefined' ? Promise.reject(new Error('fetch')) : fetch(u))
    .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(u))))
    .then(b => {
      const n = new Uint32Array(b, 0, 1)[0],
        h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))),
        o = 4 + n,
        g = {};
      for (const k in h.g) {
        const r = h.g[k],
          a = (A, q) => new A(b, o + r[q][0], r[q][1]);
        g[k] = {
          lo: r.lo,
          hi: r.hi,
          p: a(Uint16Array, 'p'),
          n: a(Int8Array, 'n'),
          u: a(Uint16Array, 'u'),
          a: a(Uint8Array, 'a'),
          i: a(Uint8Array, 'i'),
          w: a(Uint16Array, 'w'),
          t: a(Uint16Array, 't'),
        };
      }
      return { ...h, g };
    });
export const t3Ready = t3Load('img/telo/t3.bin')
  .then(D => (T3.D = D))
  .catch(e => console.info('telo', e && e.message));
// болельщик ближних рядов: та же посадка на кости, одна густота. Номер части лежит там, где у игрока тень складок
let fanP;
export const fanGeo = async (me, H) => {
  const D = await (fanP = fanP || t3Load('img/pole3/fan.bin').catch(() => null));
  return D && telo3(me, H, 1, 0, 0, 0, 0, D);
};
// годится ли это тело: прежняя сетка футболиста, а не костюм
const t3Ok = me => T3.on && T3.D && me.geometry.attributes.position.count === T3.n0;
// из какой сетки собирать: матч берёт три дальности сразу
const T3Q = q => (q > 1 ? ['hi'] : q > 0 ? ['md'] : ['m0', 'm1', 'm2']);
function telo3(me, H, bl, q, top, lo, ft, fan) {
  const D = fan || T3.D,
    m = H.hb,
    C = canon(me, H), // место в сантиметрах из осей этого тела
    HI = new T.Matrix4()
      .set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1)
      .invert(),
    R0 = HI.multiply(new T.Matrix4().fromArray(D.hm).invert()), // из осей файла в сантиметры
    R0n = new T.Matrix3().getNormalMatrix(R0),
    CI = C.clone().invert(),
    CIn = new T.Matrix3().getNormalMatrix(CI),
    B = me.skeleton.bones,
    id = D.bones.map(n =>
      Math.max(
        0,
        B.findIndex(b => b.name === n)
      )
    ),
    kd = D.bones.map(n => 1 + PARTS.findIndex(r => r.test(n.replace(/^Bip01_/, '')))),
    L = (fan ? ['fan'] : T3Q(q)).map(k => D.g[k]),
    N = L.reduce((s, g) => s + g.p.length / 4, 0),
    P = new Float32Array(N * 3),
    Q = new Float32Array(N * 3),
    U = new Float32Array(N * 2),
    O = new Uint8Array(N * 2),
    si = new Uint8Array(N * 4),
    sw = new Float32Array(N * 4),
    J = {},
    I = [],
    v = new T.Vector3(),
    w = new T.Vector3();
  for (const a of ['L', 'R'])
    for (const b of ['UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot'])
      J[a + b] = joint(me, C, a + '_' + b);
  const sL = J.LThigh.x > 0 ? 1 : -1,
    z0 = bl - 1,
    seg = (a, b) => {
      // от оси кости наружу
      w.copy(b).sub(a);
      const t = v.clone().sub(a).dot(w) / w.lengthSq();
      return [t, v.x - a.x - w.x * t, v.y - a.y - w.y * t, v.z - a.z - w.z * t];
    };
  let b = 0;
  for (const g of L) {
    const n = g.p.length / 4,
      s = [0, 1, 2].map(k => (g.hi[k] - g.lo[k]) / 65535),
      T0 = [];
    for (let i = 0; i < n; i++) {
      const j = b + i,
        pc = g.a[i * 4 + 2],
        W = [0, 0, 0, 0, 0];
      v.set(
        g.lo[0] + g.p[i * 4] * s[0],
        g.lo[1] + g.p[i * 4 + 1] * s[1],
        g.lo[2] + g.p[i * 4 + 2] * s[2]
      ).applyMatrix4(R0);
      for (let z = 0; z < 4; z++) {
        const q = g.i[i * 4 + z],
          x = g.w[i * 4 + z] / 65535;
        si[j * 4 + z] = id[q];
        sw[j * 4 + z] = x;
        W[kd[q]] += x;
      }
      // низкие гетры: выше их края сетка гетры ложится на ногу, она там закрашена кожей
      if (lo && pc === 4 && !fan) {
        const t = ss(0.574, 0.59, g.u[i * 2 + 1] / 65535) * (g.a[i * 4 + 3] / 100 + 0.04);
        if (t > 0.01) {
          w.set(g.n[i * 4], g.n[i * 4 + 1], g.n[i * 4 + 2])
            .applyMatrix3(R0n)
            .normalize();
          v.addScaledVector(w, -t);
        }
      }
      // сложение: тоньше или крепче вокруг костей, форма на размер больше висит свободнее
      const S = v.x * sL > 0 ? 'L' : 'R',
        cl = !fan && (pc === 2 || pc === 3);
      let dx = 0,
        dy = 0,
        dz = 0;
      if (W[1] > 0.01) {
        const a = seg(J[S + 'UpperArm'], J[S + 'Forearm']),
          c = a[0] > 1 ? seg(J[S + 'Forearm'], J[S + 'Hand']) : a,
          k =
            ((a[0] > 1 ? 0.045 * (1 - 0.6 * ss(0.5, 1, c[0])) : 0.06 * ss(-0.15, 0.25, a[0])) * z0 +
              (cl ? 0.06 * ft * ss(0.3, 0.8, a[0]) : 0)) *
            W[1];
        dx += c[1] * k;
        dy += c[2] * k;
        dz += c[3] * k;
      }
      if (W[3] > 0.01) {
        const up = v.y > J[S + 'Calf'].y,
          a = up ? seg(J[S + 'Thigh'], J[S + 'Calf']) : seg(J[S + 'Calf'], J[S + 'Foot']),
          k =
            (0.05 * z0 * (up ? ss(0, 0.2, a[0]) : 1 - ss(0.6, 0.95, a[0])) +
              (cl ? 0.07 * ft * ss(0.25, 0.72, a[0]) : 0)) *
            W[3] *
            (up ? ss(0, 4, Math.abs(v.x)) : 1);
        dx += a[1] * k;
        dz += a[3] * k;
      }
      if (W[0] > 0.01) {
        const k =
          (0.04 * z0 * ss(150, 140, v.y) * (1 - 0.35 * ss(118, 135, v.y)) +
            (pc === 2 ? 0.05 * ft * ss(141, 113, v.y) : 0)) *
          W[0];
        dx += v.x * k;
        dz += (v.z + 0.8) * k * 1.1;
      }
      v.x += dx;
      v.y += dy;
      v.z += dz;
      T0.push(v.y);
      v.applyMatrix4(CI).toArray(P, j * 3);
      v.set(g.n[i * 4], g.n[i * 4 + 1], g.n[i * 4 + 2])
        .applyMatrix3(R0n)
        .applyMatrix3(CIn)
        .normalize()
        .toArray(Q, j * 3);
      U[j * 2] = g.u[i * 2] / 65535;
      U[j * 2 + 1] = g.u[i * 2 + 1] / 65535;
      // тень в складках хранится наоборот: без неё ноль, как у прежних тел
      O[j * 2] = fan ? pc : 255 - g.a[i * 4];
      O[j * 2 + 1] = 255 - g.a[i * 4 + 1];
    }
    const F = [];
    for (let i = 0; i < g.t.length; i += 3) {
      const [x, y, z] = [g.t[i], g.t[i + 1], g.t[i + 2]];
      if (top && Math.max(T0[x], T0[y], T0[z]) < 118) continue;
      F.push(x + b, y + b, z + b);
    }
    I.push(F);
    b += n;
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3));
  G.setAttribute('normal', new T.BufferAttribute(Q, 3));
  G.setAttribute('uv', new T.BufferAttribute(U, 2));
  G.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  G.setAttribute('aO', new T.BufferAttribute(O, 2, true));
  G.userData.t3 = 1;
  G.userData.n0 = -1;
  if (I.length > 1) G.userData.I = I;
  G.setIndex(new T.BufferAttribute(new Uint16Array(I[0]), 1));
  return G;
}
// шея прежней головы входит в ворот: ниже его края она уже кольца
export function neck3(P, H, me) {
  const D = T3.D;
  if (!D) return 0;
  const O = H.org,
    m = H.hb,
    v = new T.Vector3(),
    n = 72,
    R = new Float32Array(n),
    Y = new Float32Array(n),
    M = new T.Matrix4()
      .set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1)
      .invert()
      .multiply(new T.Matrix4().fromArray(D.hm).invert()),
    C = [0, 0],
    L = D.ring.map(q => v.fromArray(q).applyMatrix4(M).toArray());
  for (const q of L) {
    C[0] += q[0] / L.length;
    C[1] += q[2] / L.length;
  }
  const A = L.map(q => [
    Math.atan2(q[0] - C[0], q[2] - C[1]),
    Math.hypot(q[0] - C[0], q[2] - C[1]),
    q[1],
  ]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28319 - 3.14159;
    let k = A.findIndex(q => q[0] > a);
    if (k < 0) k = 0;
    const p = A[(k + A.length - 1) % A.length],
      q = A[k],
      d = (q[0] - p[0] + 6.28319) % 6.28319 || 1,
      t = ((a - p[0] + 6.28319) % 6.28319) / d;
    R[i] = p[1] + (q[1] - p[1]) * t;
    Y[i] = p[2] + (q[2] - p[2]) * t;
  }
  for (let i = 0; i < P.length; i += 3) {
    const y = P[i + 1] + O[1];
    if (y > 160) continue;
    const x = P[i] + O[0] - C[0],
      z = P[i + 2] + O[2] - C[1],
      a = ((Math.atan2(x, z) + 3.14159) / 6.28319) * n,
      k = Math.floor(a) % n,
      f = a - Math.floor(a),
      r0 = R[k] * (1 - f) + R[(k + 1) % n] * f,
      y0 = Y[k] * (1 - f) + Y[(k + 1) % n] * f,
      r = Math.hypot(x, z) || 1;
    if (z > 8 && y > 155) continue;
    const e = ss(y0 + 4.5, y0 + 0.2, y),
      g = r0 * (0.9 - 0.16 * ss(y0 - 0.5, y0 - 4, y)),
      q = r + (Math.min(r, g) - r) * e;
    P[i] = (x / r) * q + C[0] - O[0];
    P[i + 2] = (z / r) * q + C[1] - O[2];
  }
  return 1;
}
// bl сложение -2…3, q густота: -1 как была, 0 матч, 1 сцены, 2 портрет, top: только выше пояса
// lo: низкие гетры, резинки под коленом нет. ft: форма на размер больше, 0…2
export function telo(me, H, bl, q, top, lo, ft = 0) {
  if (q >= 0 && t3Ok(me)) return telo3(me, H, bl, q, top, lo, ft);
  const g = me.geometry,
    C = canon(me, H),
    n0 = g.attributes.position.count,
    A = g.attributes,
    B = me.skeleton.bones,
    v = new T.Vector3(),
    P = [],
    U = [],
    S = [], // четыре кости и четыре веса
    N0 = [];
  const R = new T.Matrix3().getNormalMatrix(C);
  for (let i = 0; i < n0; i++) {
    v.fromBufferAttribute(A.position, i).applyMatrix4(C);
    P.push(v.x, v.y, v.z);
    v.fromBufferAttribute(A.normal, i).applyMatrix3(R).normalize();
    N0.push(v.x, v.y, v.z);
    U.push(A.uv.getX(i), A.uv.getY(i));
    for (let z = 0; z < 4; z++) S.push(A.skinIndex.getComponent(i, z), A.skinWeight.getComponent(i, z));
  }
  // w: точки одного места, o: точки одного места и одной гладкой поверхности
  const w = [],
    o = [];
  {
    const a = new Map();
    for (let i = 0; i < n0; i++) {
      const k = `${Math.round(P[i * 3] * 40)}|${Math.round(P[i * 3 + 1] * 40)}|${Math.round(P[i * 3 + 2] * 40)}`,
        L = a.get(k);
      if (!L) {
        a.set(k, [i]);
        w.push(i);
        o.push(i);
        continue;
      }
      w.push(L[0]);
      const s = L.find(
        j =>
          o[j] === j &&
          N0[i * 3] * N0[j * 3] + N0[i * 3 + 1] * N0[j * 3 + 1] + N0[i * 3 + 2] * N0[j * 3 + 2] > 0.35
      );
      o.push(s === undefined ? i : s);
      L.push(i);
    }
  }
  // нормаль гладкой поверхности: средняя, чтобы середина ребра легла на дугу
  const N = N0.slice().fill(0);
  for (let i = 0; i < n0; i++) for (let k = 0; k < 3; k++) N[o[i] * 3 + k] += N0[i * 3 + k];
  for (let i = 0; i < n0; i++) {
    if (o[i] !== i) continue;
    const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1;
    for (let k = 0; k < 3; k++) N[i * 3 + k] /= l;
  }
  let I = Array.from(g.index.array);
  const add = (a, b, p, no, wi, oi) => {
    const i = P.length / 3;
    P.push(...p);
    N.push(...no);
    U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2);
    // веса: четыре самых сильных из двух концов
    const m = new Map();
    for (const e of [a, b])
      for (let z = 0; z < 4; z++)
        m.set(S[e * 8 + z * 2], (m.get(S[e * 8 + z * 2]) || 0) + S[e * 8 + z * 2 + 1] / 2);
    const L = [...m].sort((x, y) => y[1] - x[1]).slice(0, 4),
      s = L.reduce((x, y) => x + y[1], 0) || 1;
    for (let z = 0; z < 4; z++) S.push(L[z] ? L[z][0] : 0, L[z] ? L[z][1] / s : 0);
    w.push(wi < 0 ? i : wi);
    o.push(oi < 0 ? i : oi);
    return i;
  };
  const split = len => {
    const E = new Map(), // ребро по местам: резать ли
      M = new Map(), // середина по точкам
      MW = new Map(),
      MO = new Map(),
      cut = (a, b) => {
        const x = w[a],
          y = w[b],
          k = x < y ? x * 1e6 + y : y * 1e6 + x;
        let r = E.get(k);
        if (r === undefined) {
          const u = (U[a * 2] + U[b * 2]) / 2,
            t = (U[a * 2 + 1] + U[b * 2 + 1]) / 2,
            z = part(u, t);
          r =
            Math.hypot(P[x * 3] - P[y * 3], P[x * 3 + 1] - P[y * 3 + 1], P[x * 3 + 2] - P[y * 3 + 2]) >
            (z === 7 ? 9 : len);
          E.set(k, r);
        }
        return r;
      },
      mid = (a, b) => {
        const k = a < b ? a * 1e6 + b : b * 1e6 + a;
        let r = M.get(k);
        if (r !== undefined) return r;
        const x = w[a],
          y = w[b],
          kw = x < y ? x * 1e6 + y : y * 1e6 + x,
          oa = o[a],
          ob = o[b],
          ko = oa < ob ? oa * 1e6 + ob : ob * 1e6 + oa,
          W = MW.get(kw),
          O = MO.get(ko),
          no = [0, 1, 2].map(i => N[oa * 3 + i] + N[ob * 3 + i]),
          l = Math.hypot(...no) || 1;
        let p;
        if (W !== undefined) p = [P[W * 3], P[W * 3 + 1], P[W * 3 + 2]];
        else {
          // середина приподнята к касательным плоскостям концов: угловатый круг становится круглым
          const c = [0, 1, 2].map(i => (P[a * 3 + i] + P[b * 3 + i]) / 2),
            d = [0, 1, 2].map(i => P[b * 3 + i] - P[a * 3 + i]),
            e = Math.hypot(...d),
            q0 = d[0] * N[oa * 3] + d[1] * N[oa * 3 + 1] + d[2] * N[oa * 3 + 2],
            q1 = -(d[0] * N[ob * 3] + d[1] * N[ob * 3 + 1] + d[2] * N[ob * 3 + 2]),
            f = 0.5 * 0.62;
          p = c.map((z, i) => z - f * 0.5 * (q0 * N[oa * 3 + i] + q1 * N[ob * 3 + i]));
          const h = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]);
          if (h > e * 0.16) p = c.map((z, i) => z + ((p[i] - z) * e * 0.16) / h);
        }
        r = add(
          a,
          b,
          p,
          no.map(z => z / l),
          W === undefined ? -1 : W,
          O === undefined ? -1 : O
        );
        M.set(k, r);
        if (W === undefined) MW.set(kw, r);
        if (O === undefined) MO.set(ko, r);
        return r;
      },
      J = [];
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i],
        b = I[i + 1],
        c = I[i + 2],
        x = cut(a, b),
        y = cut(b, c),
        z = cut(c, a),
        k = x + y + z;
      if (!k) J.push(a, b, c);
      else if (k === 3) {
        const p = mid(a, b),
          q = mid(b, c),
          r = mid(c, a);
        J.push(a, p, r, p, b, q, r, q, c, p, q, r);
      } else {
        // поворачиваем треугольник, чтобы случай был один
        const r = k === 1 ? (x ? 0 : y ? 1 : 2) : !z ? 0 : !x ? 1 : 2,
          [A, D, F] = [
            [a, b, c],
            [b, c, a],
            [c, a, b],
          ][r],
          p = mid(A, D);
        if (k === 1) J.push(A, p, F, p, D, F);
        else {
          const s = mid(D, F);
          J.push(p, D, s, A, p, s, A, s, F);
        }
      }
    }
    I = J;
  };
  if (top) {
    const J = [];
    for (let i = 0; i < I.length; i += 3)
      if (Math.max(P[I[i] * 3 + 1], P[I[i + 1] * 3 + 1], P[I[i + 2] * 3 + 1]) > 118)
        J.push(I[i], I[i + 1], I[i + 2]);
    I = J;
  }
  if (q > 1) {
    split(3.4);
    split(2.2);
    split(1.7);
  } else if (q > 0) {
    split(4);
    split(3);
  } else if (q === 0) split(7.5);
  const n = P.length / 3,
    W = i => w[i];
  // ткань и гетры: точка помнит, на какой детали лежит
  const cl = new Uint8Array(n),
    sk = new Uint8Array(n);
  for (let i = 0; i < I.length; i += 3) {
    const z = part(
      (U[I[i] * 2] + U[I[i + 1] * 2] + U[I[i + 2] * 2]) / 3,
      (U[I[i] * 2 + 1] + U[I[i + 1] * 2 + 1] + U[I[i + 2] * 2 + 1]) / 3
    );
    for (let k = 0; k < 3; k++) {
      if (z >= 1 && z <= 3) cl[W(I[i + k])] = z;
      if (z === 5) sk[W(I[i + k])] |= 1;
      if (z === 4) sk[W(I[i + k])] |= 2;
    }
  }
  const J3 = {};
  for (const a of ['L', 'R'])
    for (const b of ['UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot'])
      J3[a + b] = joint(me, C, a + '_' + b);
  const kind = B.map(b => {
    const z = b.name.replace(/^Bip01_/, '');
    // 1 рука, 2 кисть, 3 нога, 4 стопа, 0 корпус
    return 1 + PARTS.findIndex(r => r.test(z));
  });
  const D = new Float32Array(n * 3),
    seg = (a, b, x, y, z) => {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z,
        l2 = dx * dx + dy * dy + dz * dz,
        t = ((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / l2;
      return [t, x - a.x - dx * t, y - a.y - dy * t, z - a.z - dz * t];
    };
  for (let i = 0; i < n; i++) {
    if (w[i] !== i) continue;
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      X = Math.abs(x),
      sd = x < 0 ? 'R' : 'L',
      kx = J3.LThigh.x > 0 === x > 0 ? 'L' : 'R',
      c = cl[i],
      W4 = [0, 0, 0, 0, 0];
    for (let k = 0; k < 4; k++) W4[kind[S[i * 8 + k * 2]]] += S[i * 8 + k * 2 + 1];
    let dx = 0,
      dy = 0,
      dz = 0;
    const wa = W4[1],
      wl = W4[3],
      wt = W4[0];
    if (wa > 0.01) {
      // рука
      const a = seg(J3[kx + 'UpperArm'], J3[kx + 'Forearm'], x, y, z),
        b = seg(J3[kx + 'Forearm'], J3[kx + 'Hand'], x, y, z),
        up = b[0] < 0.02 && a[0] < 1.02,
        s = up ? a : b,
        r = Math.hypot(s[1], s[2], s[3]) || 1,
        out = (s[1] * Math.sign(x) * 0.62 + s[2] * 0.78) / r;
      let k;
      if (up) {
        // обычный человек: рука тоньше основы, плечо покатое, без шара дельты
        k = (0.075 * bl - 0.1) * ss(-0.15, 0.25, a[0]);
        k -= 0.06 * gs(a[0], 0.14, 0.2) * ss(-0.35, 0.8, out);
        if (c) k += ((0.24 + 0.09 * ft) * ss(0.3, 0.72, a[0]) + 0.05) * (r < 8 ? 1 : 8 / r); // рукав свободный
      } else {
        k = (0.05 * bl - 0.06) * (1 - 0.5 * ss(0.5, 1, b[0]));
        k += 0.02 * gs(b[0], 0.22, 0.17) - 0.03 * ss(0.75, 1, b[0]);
      }
      dx += s[1] * k * wa;
      dy += s[2] * k * wa;
      dz += s[3] * k * wa;
    }
    if (wl > 0.01) {
      const a = seg(J3[kx + 'Thigh'], J3[kx + 'Calf'], x, y, z),
        b = seg(J3[kx + 'Calf'], J3[kx + 'Foot'], x, y, z),
        up = y > J3[kx + 'Calf'].y,
        s = up ? a : b,
        r = Math.hypot(s[1], s[3]) || 1,
        bk = -s[3] / r;
      let k;
      if (up) {
        k = (0.05 * bl - 0.03) * ss(0, 0.2, a[0]);
        if (c) k += (0.13 + 0.09 * ft) * ss(0.25, 0.72, a[0]) + 0.02;
        else k += 0.03 * gs(a[0], 0.6, 0.2) - 0.02 * gs(a[0], 0.95, 0.08);
      } else {
        k = 0.05 * bl * (1 - ss(0.6, 0.95, b[0]));
        k += (0.045 + 0.1 * ss(-0.2, 0.9, bk)) * gs(b[0], 0.3, 0.19) - 0.05 * gs(b[0], 0.78, 0.14);
      }
      if (lo && !up && b[0] > 0.08 && b[0] < 0.42) {
        // низкие гетры: отворот под коленом сходит в ровную икру
        const t = 5.5 + ss(0.06, 0.4, b[0]) * (1.9 * Math.max(0, bk) + (0.3 * Math.abs(s[1])) / r);
        k += (t / r - 1) * ss(0.08, 0.14, b[0]) * (1 - ss(0.3, 0.42, b[0]));
      }
      // резинка гетры
      if (sk[i] === 3 && !lo) k += 0.045;
      // у среднего шва половины шорт не расходятся
      dx += s[1] * k * wl * (up ? ss(0, 4, X) : 1);
      dz += s[3] * k * wl;
      if (!c || a[0] > 0.3) dy += s[2] * k * wl;
    }
    if (wt > 0.01) {
      const zz = z + 0.8,
        r = Math.hypot(x, zz) || 1,
        neck = 1 - ss(5.5, 10, X);
      let kx2 = 0.05 * bl * ss(150, 140, y) * (1 - 0.35 * ss(118, 135, y)),
        kz = kx2 * 1.1;
      // грудь и спина обычные: у основы они были как у штангиста
      kx2 -= 0.09 * ss(112, 126, y) * ss(152, 143, y) + 0.055 * gs(y, 112, 12);
      kz -= 0.075 * gs(y, 132, 11) + 0.05 * gs(y, 111, 9);
      if (c === 1) {
        // футболка навыпуск: край ниже пояса и поверх шорт
        const h = ss(109, 95.5, y);
        kx2 += 0.045 * h + 0.03 * gs(y, 112, 8);
        kz += 0.05 * h + 0.03 * gs(y, 111, 8);
        // самый край не подвёрнут внутрь, а висит прямо
        const e = ss(97, 93.5, y);
        kx2 += 0.09 * e;
        kz += 0.1 * e;
        const w = ft * ss(141, 113, y);
        kx2 += 0.055 * w;
        kz += 0.075 * w;
        dy -= (6.5 + 1.6 * ft) * h * wt;
      }
      if (c === 3) kz += 0.03;
      dx += x * kx2 * wt;
      dz += zz * kz * wt * (1 - neck * ss(143, 150, y));
      // трапеция и ворот выше: шея сидит в плечах, а не торчит
      dy += 1.1 * gs(X, 8.5, 5.2) * ss(139, 146.5, y) * Math.min(1, wt + 0.3);
      dy += 1.9 * neck * ss(146, 150, y) * Math.min(1, wt + 0.3);
    }
    D[i * 3] = dx;
    D[i * 3 + 1] = dy;
    D[i * 3 + 2] = dz;
  }
  const O = new Float32Array(n * 3),
    Q = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) O[i * 3 + k] = P[i * 3 + k] + D[w[i] * 3 + k];
  // нормали заново: по гладким поверхностям
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3,
      b = I[i + 1] * 3,
      c = I[i + 2] * 3,
      ux = O[b] - O[a],
      uy = O[b + 1] - O[a + 1],
      uz = O[b + 2] - O[a + 2],
      vx = O[c] - O[a],
      vy = O[c + 1] - O[a + 1],
      vz = O[c + 2] - O[a + 2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    for (let k = 0; k < 3; k++) {
      const j = o[I[i + k]] * 3;
      Q[j] += nx;
      Q[j + 1] += ny;
      Q[j + 2] += nz;
    }
  }
  // портрет: на груди и животе видна была грань редкой сетки, половина футболки темнела по прямой
  if (q > 1) {
    const l = j => Math.hypot(Q[j], Q[j + 1], Q[j + 2]) || 1,
      F = [];
    for (let i = 0; i < n; i++) {
      if (o[i] !== i) continue;
      const z = l(i * 3);
      for (let k = 0; k < 3; k++) Q[i * 3 + k] /= z;
    }
    for (let i = 0; i < I.length; i += 3)
      if (cl[w[I[i]]] === 1 && cl[w[I[i + 1]]] === 1 && cl[w[I[i + 2]]] === 1)
        F.push(o[I[i]] * 3, o[I[i + 1]] * 3, o[I[i + 2]] * 3);
    for (let t = 0; t < 14; t++) {
      const Z = Q.slice();
      for (let i = 0; i < F.length; i += 3)
        for (let k = 0; k < 3; k++) {
          const s = (Z[F[i] + k] + Z[F[i + 1] + k] + Z[F[i + 2] + k]) * 0.5;
          Q[F[i] + k] += s;
          Q[F[i + 1] + k] += s;
          Q[F[i + 2] + k] += s;
        }
      for (let i = 0; i < n; i++) {
        if (o[i] !== i) continue;
        const z = l(i * 3);
        for (let k = 0; k < 3; k++) Q[i * 3 + k] /= z;
      }
    }
  }
  const CI = C.clone().invert(),
    RI = new T.Matrix3().getNormalMatrix(CI),
    NN = new Float32Array(n * 3),
    G = new T.BufferGeometry(),
    si = new Uint8Array(n * 4),
    sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    v.fromArray(O, i * 3)
      .applyMatrix4(CI)
      .toArray(O, i * 3);
    v.fromArray(Q, o[i] * 3);
    if (!v.lengthSq()) v.set(0, 1, 0);
    v.applyMatrix3(RI)
      .normalize()
      .toArray(NN, i * 3);
    for (let z = 0; z < 4; z++) {
      si[i * 4 + z] = S[i * 8 + z * 2];
      sw[i * 4 + z] = S[i * 8 + z * 2 + 1];
    }
  }
  G.setAttribute('position', new T.BufferAttribute(O, 3));
  G.setAttribute('normal', new T.BufferAttribute(NN, 3));
  G.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2));
  G.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  // прежние точки идут первыми: упрощённые сетки дальнего плана берут их по старым номерам
  G.userData.n0 = n0;
  G.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
  return G;
}

// ---------- складки ----------
// Высота складки считается в позе привязки, сила берётся из позы: рука поднята, корпус согнут, бедро впереди.
const TKV = `varying vec3 vB;uniform mat4 uB,uBi;uniform vec4 uP1;uniform float uWg;attribute vec2 aO;varying vec2 vO;`;
const TKF = `varying vec3 vB;varying vec2 vO;uniform vec4 uP1,uP2;uniform vec3 uP3;uniform float uTw,uLs,uLo,uFo;uniform sampler2D uTf;
float rg(float a){a=.5+.5*sin(a);return a*a*(3.-2.*a);}
float ga(float x,float m,float s){x=(x-m)/s;return exp(-x*x);}
// место на развёртке: 1 футболка, 2 рукав, 3 шорты, 5 гетра, 6 рука
float pt(vec2 u){u.x=min(u.x,1.-u.x);if(u.x>.355)return u.y>.18?1.:0.;if(u.x>.262&&u.y>.39&&u.y<.698)return 2.;if(u.x>.262)return 0.;if(u.y>.793)return 3.;if(u.y>.694)return 4.;if(u.y>.46)return uLo>.5&&u.y>.582?7.:5.;return u.y<.29&&u.x>.21?7.:6.;}
float hF(vec3 p,float k){
 float s=p.x<0.?-1.:1.,X=abs(p.x),sd=uP3.z,fr=smoothstep(-5.,5.,p.z),
  n=sin(p.x*.27+1.4*sin(p.y*.19+sd)+sd*2.)+.7*sin(p.y*.33+p.z*.21+1.1*sin(p.x*.23+sd*1.7)),h=0.;
 float ra=s>0.?uP1.x:uP1.y,el=s>0.?uP1.z:uP1.w,hp=s>0.?uP2.x:uP2.y,kn=s>0.?uP2.z:uP2.w;
 if(k<2.5){
  // подмышка: лучи к груди и лопатке
  vec2 q=vec2(X-18.,p.y-130.);float r=length(q),e=exp(-r*r/170.)*smoothstep(.5,5.,r);
  h+=rg(atan(q.y,q.x)*7.+n*1.1+fr*2.3)*e*(.2+.5*clamp(abs(ra-.15),0.,1.3));
  // пояс: ткань собирается там, где корпус сжат
  float fb=uP3.x,c=max(0.,mix(-fb,fb,fr))*(1.-smoothstep(9.,17.,X)*.4)+max(0.,uP3.y*s)*X*.06;
  h+=rg(p.y*.95+n*1.5+X*.12)*ga(p.y,109.,11.)*(.27+1.3*c);
  // поворот корпуса: косые складки
  float tw=uTw;h+=rg((p.y*.72+sign(tw)*p.x*.5)*.85+n*.8)*ga(p.y,117.,15.)*min(1.,abs(tw)*2.)*.8;
  // край футболки висит свободно
  h+=rg(atan(p.x,p.z+1.)*6.+n*1.3)*smoothstep(116.,95.,p.y)*.42;
  h+=rg(p.x*.34*s+p.y*.3+n*1.2)*ga(p.y,126.,9.)*fr*.16;
  if(k>1.5||X>20.){vec3 a=vec3(21.*s,142.8,-2.5),d=vec3(20.6*s,-19.8,.6)/28.6;float t=dot(p-a,d),w=smoothstep(3.,9.,t);
   h+=rg(t*.72+n*1.4+p.z*.22)*w*(.22+.55*clamp(ra,0.,1.2))+rg(p.z*.62+n+t*.12)*w*.2;}
 }else if(k<3.5){
  vec2 q=vec2(X-4.5,p.y-84.);float r=length(q);
  h+=rg(atan(q.y,q.x)*6.+n*1.2)*exp(-r*r/230.)*smoothstep(2.5,9.,r)*(.15+1.25*clamp(hp,0.,1.2)*fr+.4*clamp(-hp,0.,1.)*(1.-fr));
  h+=rg(atan(p.x-8.8*s,p.z)*4.+n*1.1)*smoothstep(88.,60.,p.y)*.5;
  h+=rg(p.y*.7+n*1.6)*ga(p.y,78.,9.)*clamp(hp,0.,1.2)*.5*(1.-fr);
 }else if(k<5.5&&k>4.5){
  h+=rg(p.y*1.35+n*1.4+p.z*.3)*ga(p.y,14.,5.)*.32+rg(p.y*1.1+n+p.x*.2)*ga(p.y,44.,5.)*clamp(kn,0.,1.)*.3*(1.-fr);
  h+=sin(atan(p.x-11.*s,p.z)*70.)*.012*smoothstep(38.,42.,p.y);
 }else if(k>5.5&&uLs>.5){
  float u=X+(142.8-p.y);
  h+=rg(u*.5+n*1.2+p.z*.25)*ga(p.y,123.,9.)*(.22+.7*clamp(el,0.,1.3))+rg(p.y*.8+n)*.12;
 }
 return h;}`;
// S: откуда брать место на листе, dbl: лист матча шире (тело в левых двух третях)
export function tkan(q, U, sheet) {
  Object.assign(q.uniforms, U);
  q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\n' + TKV).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
vB=(uB*vec4(position,1.)).xyz;vO=aO;
// рука поднята: низ рукава подтягивается к ней, у подмышки не торчит крыло
{float sA=vB.x<0.?-1.:1.,rA=sA>0.?uP1.x:uP1.y,kA=uWg*smoothstep(.55,1.15,rA)*smoothstep(18.5,23.,abs(vB.x))*smoothstep(112.,120.,vB.y);
if(kA>.005){vec3 d=vec3(.72*sA,-.692,.02),q=vB-vec3(21.*sA,142.8,-2.5);float t=dot(q,d);vec3 r=q-d*t;float l=length(r);
 transformed+=(uBi*vec4(r*(min(l,6.2+.04*t)/max(l,.01)-1.)*kA*smoothstep(-8.,0.,t),0.)).xyz;}}`
  );
  const uv = sheet ? 'vec2(vMapUv.x*1.5,vMapUv.y)' : 'vMapUv',
    on = sheet ? 'if(vMapUv.x<.667)' : '';
  q.fragmentShader = q.fragmentShader
    .replace('#include <common>', '#include <common>\n' + TKF + '\nfloat tkA=1.,tkW=1.;')
    .replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
${on}{vec2 tu=${uv};float tk=pt(tu);
 vec3 bx=dFdx(vB),by=dFdy(vB);float fw=length(bx)+length(by),fa=uFo*(1.-smoothstep(.7,2.2,fw));
 // сетка полотна на футболке, рукавах и шортах: 21 см на одну плитку, берётся с той стороны, куда смотрит ткань
 if(tk>.5&&tk<3.5){vec3 gn=abs(cross(bx,by));vec2 a=vB.xy,ax=bx.xy,ay=by.xy;
  if(gn.x>gn.y&&gn.x>gn.z){a=vB.zy;ax=bx.zy;ay=by.zy;}else if(gn.y>gn.z){a=vB.xz;ax=bx.xz;ay=by.xz;}
  tkW=1.+(textureGrad(uTf,a/21.,ax/21.,ay/21.).r-.5)*.26;}
 if(tk>6.5&&uLo>.5&&tu.y>.5)normal=normalize(mix(nonPerturbedNormal,normal,.25));
 if(tk>.5&&tk<6.5&&tk!=4.&&fa>.01){
  float h0=hF(vB,tk),hx=hF(vB+bx,tk)-h0,hy=hF(vB+by,tk)-h0;
  float cl=.0055*fa*(tk>4.5?.7:1.);
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
  float de=dot(sx,r1);vec3 gd=sign(de)*(hx*cl*r1+hy*cl*r2);
  vec3 nn=abs(de)*normal-gd;if(dot(nn,nn)>1e-20)normal=normalize(nn);
  tkA=1.-.3*fa*(1.-smoothstep(0.,.55,h0));
 }}`
    )
    .replace(
      '#include <opaque_fragment>',
      `outgoingLight*=mix(1.,tkA,.6)*tkW;outgoingLight*=1.-.5*smoothstep(.1,.85,gl_FrontFacing?vO.x:vO.y);\n#include <opaque_fragment>`
    );
}
// снимок полотна спортивной футболки, один на все сцены. Пока он не пришёл, вместо него ровный серый цвет
export const TKN = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
TKN.needsUpdate = true;
const tkT = { value: TKN };
export const tkReady = new T.ImageLoader()
  .loadAsync('img/pole3/tkan.webp')
  .then(i => {
    const t = new T.Texture(i);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return (tkT.value = t);
  })
  .catch(() => 0);
export const tkU = (C, seed) => ({
  uTf: tkT,
  uB: { value: C },
  uBi: { value: C.clone().invert() },
  uP1: { value: new T.Vector4() },
  uP2: { value: new T.Vector4() },
  uP3: { value: new T.Vector3(0, 0, (seed % 97) * 0.13) },
  uTw: { value: 0 },
  uLs: { value: 0 },
  uLo: { value: 0 },
  // новое тело: рукав подтягивается к поднятой руке. Костюмов это не касается
  uWg: { value: 0 },
  uFo: { value: 1 },
});
// поза в числа. M: матрицы костей подряд (сцена × привязка), id: номера костей в этом ряду
const X1 = new T.Matrix4(),
  X2 = new T.Matrix4(),
  X3 = new T.Matrix4(),
  R1 = new T.Quaternion(),
  R2 = new T.Quaternion(),
  EU = new T.Euler(),
  V1 = new T.Vector3(),
  BN = ['Pelvis', 'Spine2'].concat(
    ...['UpperArm', 'Forearm', 'Thigh', 'Calf'].map(n => ['L_' + n, 'R_' + n])
  );
export const bones = f => BN.map(n => f('Bip01_' + n));
export function bend(U, M, id) {
  if (id.some(x => x < 0)) return;
  const C = U.uB.value,
    // поворот кости a относительно b в осях тела
    rel = (a, b, o) => {
      X1.fromArray(M, id[a] * 16);
      X2.fromArray(M, id[b] * 16).invert();
      X3.copy(C).multiply(X2).multiply(X1).multiply(X2.copy(C).invert());
      X3.decompose(V1, o, V1.clone());
      return o;
    };
  EU.setFromQuaternion(rel(1, 0, R1), 'YXZ');
  U.uTw.value = EU.y;
  U.uP3.value.x = EU.x * 1.3;
  U.uP3.value.y = -EU.z * 1.3;
  const p = U.uP1.value,
    h = U.uP2.value,
    up = (a, s) => {
      V1.set(0.72 * s, -0.69, 0).applyQuaternion(rel(a, 1, R2));
      return (Math.asin(clamp(V1.y, -1, 1)) + Math.PI / 2) / (Math.PI / 2);
    },
    fw = a => {
      V1.set(0, -1, 0).applyQuaternion(rel(a, 0, R2));
      return Math.atan2(V1.z, -V1.y) / 1.3;
    },
    an = (a, b) => (2 * Math.acos(clamp(Math.abs(rel(a, b, R2).w), 0, 1))) / 1.6;
  p.set(up(2, 1), up(3, -1), an(4, 2), an(5, 3));
  h.set(fw(6), fw(7), an(8, 6), an(9, 7));
}
