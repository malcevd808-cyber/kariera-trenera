'use strict';
// ---------- стандарты: кто где стоит на угловых и штрафных. Настраивается один раз и работает во всех матчах, пока тренер не изменит ----------
// G.u.sd (нет у старых карьер и пока ничего не тронуто, тогда всё как раньше):
//   ck наш угловой, fk наш штрафной сбоку { s: [[u, v, игрок или 0]], t: [u, v] куда подаём, k разучено от 0 до 1 }
//   sh наш штрафной удар { s, m: ov через стенку, un под стенку, pw силой, rz розыгрыш, k }
//   dc их угловой { s, m: z зона, m персонально, k }, dw их штрафной { n человек в стенке, j прыгает, l один лежит, k }
//   tm время на стандарты: 0 мало, 1 обычно, 2 много. d день последнего занятия на поле
// u: метры от линии ворот, v: метры от середины, плюс это сторона, откуда подают (слева всё зеркально). u от 34: не идут в штрафную
// Игрок 0: место занимает самый подходящий из тех, кто на поле. Если выбранного нет на поле, его место тоже займёт подходящий.
const SDB = 34, // с этой глубины игрок остаётся сзади (или впереди на чужом угловом)
  SDV = {
    // готовые расстановки: [название, куда летит мяч, места]
    n: [
      'Ближняя',
      [5, 4.5],
      [
        [4.2, 7],
        [6.5, 3.2],
        [2.6, 0.8],
        [10.5, 6.5],
        [7.5, -3.5],
        [13, 0.5],
        [20, 4],
        [26, -8],
        [38, 0],
      ],
    ],
    c: [
      'Центр',
      [7.5, 0],
      [
        [7, 2.4],
        [9, -2.4],
        [2.6, 0],
        [4.8, 7],
        [5.6, -7.5],
        [13, 4.5],
        [20.5, 0],
        [27, 9],
        [38, 0],
      ],
    ],
    f: [
      'Дальняя',
      [6.5, -6.5],
      [
        [5, -9.5],
        [8.5, -5],
        [2.6, -0.8],
        [5, 4.5],
        [11.5, 1.5],
        [11.5, -11.5],
        [20, 2],
        [27, 9],
        [38, 0],
      ],
    ],
    s: [
      'Коротко',
      [10, 21],
      [
        [10, 21],
        [4.5, 6],
        [2.6, -0.5],
        [6.5, -6],
        [9.5, 2],
        [13, -6],
        [20, 6],
        [27, -6],
        [38, 0],
      ],
    ],
    e: [
      'Под удар',
      [18.5, 2.5],
      [
        [18.5, 2.5],
        [5, 6],
        [2.6, 0],
        [6.5, -6.5],
        [9.5, 8.5],
        [10.5, -2],
        [22, -10],
        [28, 9],
        [38, 0],
      ],
    ],
  },
  SDS = [
    [26, -5],
    [11, 9],
    [11, -9],
    [14, 1],
    [20, 14],
    [20, -14],
    [30, 8],
    [38, 7],
    [38, -8],
  ],
  SDC = {
    z: [
      'Зона',
      [
        [1.2, 4.4],
        [1.2, -4.4],
        [6.5, 9],
        [6.5, 3],
        [6.5, -2],
        [6.5, -8],
        [12.5, 5],
        [12.5, -4],
        [20, 1],
        [38, 0],
      ],
    ],
    m: [
      'Персонально',
      [
        [1.2, 4.4],
        [6.5, 9],
        [5.5, 1.6],
        [6.5, -3.2],
        [6.5, -9.5],
        [12.5, 8],
        [12, 1],
        [12.5, -7],
        [20, 2],
        [38, 0],
      ],
    ],
  },
  SDM = {
    ov: ['Через стенку', 'Точный удар в угол. Лучше всего с 18–24 метров'],
    un: ['Под стенку', 'Хорош, если стенка прыгает'],
    pw: ['Силой', 'Для дальних штрафных и сильного удара'],
    rz: ['Розыгрыш', 'Мяч откатывают второму, он бьёт с хода'],
  },
  SDK = {
    ck: 'Угловой',
    fk: 'Подача со штрафного',
    sh: 'Удар со штрафного',
    dc: 'Их угловой',
    dw: 'Их штрафной',
  };
const sdCp = S => S.map(s => [s[0], s[1], 0]);
// как стоят, пока тренер ничего не менял
function sdDef(k) {
  if (k === 'ck') return { s: sdCp(SDV.c[2]), t: SDV.c[1].slice(), k: 0.3 };
  if (k === 'fk')
    return { s: sdCp(SDV.f[2].map(([u, v]) => [u < 16 ? u + 2.5 : u, v])), t: [7.5, -5], k: 0.3 };
  if (k === 'sh') return { s: sdCp(SDS), m: 'ov', k: 0.3 };
  if (k === 'dc') return { s: sdCp(SDC.z[1]), m: 'z', k: 0.3 };
  return { n: 4, j: 1, l: 0, k: 0.3 };
}
const sdAll = () => (G && G.u && G.u.sd) || null,
  sdOf = k => (sdAll() && sdAll()[k]) || null,
  sdGet = k => sdOf(k) || sdDef(k),
  // тренер что-то меняет: с этого мига расстановка действует
  sdMake = k => {
    const d = (G.u.sd = G.u.sd || { tm: 1 });
    return (d[k] = d[k] || sdDef(k));
  };
// что это за подача: 1 ближняя, 2 дальняя, 3 коротко, 4 под удар, 0 центр (как t.ck в hod.js)
const sdKind = t => (t[0] < 15 && t[1] > 17 ? 3 : t[0] >= 15 ? 4 : t[1] > 2.4 ? 1 : t[1] < -2.4 ? 2 : 0);

// ----- кто на какое место
const sdHd = p => (p.ht - 180) * 1.25 + (p.at[5] - 70) * 0.5 + (p.at[1] - 70) * 0.15, // верховая борьба в атаке
  sdHdD = p => (p.ht - 180) * 1.1 + (p.at[5] - 70) * 0.45 + (p.at[4] - 70) * 0.5,
  sdSh = p => (p.at[1] - 70) * 0.8 + (p.at[3] - 70) * 0.35,
  sdBk = p => (p.at[4] - 70) * 0.5 + (p.at[0] - 70) * 0.5;
function sdNeed(k, s, p) {
  const u = s[0];
  if (k === 'dc')
    return u >= SDB
      ? (p.at[0] - 70) * 0.8 + (p.at[1] - 70) * 0.5
      : u > 14
        ? (p.at[0] - 70) * 0.4 + (p.at[4] - 70) * 0.3
        : sdHdD(p);
  if (u >= SDB) return sdBk(p);
  if (k === 'sh') return u < 22 ? sdHd(p) * 0.5 + sdSh(p) * 0.5 : sdSh(p);
  if (u < 15 && s[1] > 17) return (p.at[2] - 70) * 0.6 + (p.at[3] - 70) * 0.5;
  return u < 15 ? sdHd(p) : sdSh(p);
}
// места и игроки: L [{ id, p }]. Сначала выбранные тренером, потом важные места
function sdWho(k, S, L) {
  const o = S.map(() => null),
    fr = new Map(L.map(x => [x.id, x]));
  S.forEach((s, j) => {
    if (s[2] && fr.has(s[2])) {
      o[j] = fr.get(s[2]);
      fr.delete(s[2]);
    }
  });
  const im = s => (s[0] >= SDB ? 2 : s[0] < 15 ? 0 : 1),
    Q = S.map((s, j) => j)
      .filter(j => !o[j])
      .sort((a, b) => im(S[a]) - im(S[b]) || a - b);
  // последнего сзади не бросаем: одно место у своих ворот занимают раньше остальных
  const bk = Q.find(j => S[j][0] >= SDB);
  if (bk != null) Q.unshift(...Q.splice(Q.indexOf(bk), 1));
  for (const j of Q) {
    let b = null,
      bv = -1e9;
    for (const x of fr.values()) {
      const v = sdNeed(k, S[j], x.p);
      if (v > bv) {
        bv = v;
        b = x;
      }
    }
    if (!b) break;
    o[j] = b;
    fr.delete(b.id);
  }
  return o;
}
// что видно на странице: опасность и сколько людей против быстрой атаки
function sdQ(k, d, W) {
  const at = W.map((x, j) => [x && x.p, d.s ? d.s[j] : null]).filter(x => x[0] && x[1]),
    bk = at.filter(x => x[1][0] >= 23).length,
    safe = [12, 40, 66, 84, 96][Math.min(4, bk)];
  if (k === 'dw') return [clamp(38 + [0, 0, 6, 14, 22, 24, 20][d.n] + (d.l ? 8 : 0) + d.k * 26, 5, 99), safe];
  if (k === 'dc') {
    const z = at.filter(x => x[1][0] < 12).sort((a, b) => sdHdD(b[0]) - sdHdD(a[0])),
      h = z.slice(0, 4).reduce((s, x) => s + sdHdD(x[0]), 0) / 4,
      ps = z.filter(x => x[1][0] < 2.5 && Math.abs(Math.abs(x[1][1]) - 3.6) < 1.5).length;
    return [
      clamp(34 + h * 1.1 + z.length * 2.4 + ps * 4 + d.k * 26, 5, 99),
      [20, 55, 82, 95][Math.min(3, at.filter(x => x[1][0] >= SDB).length)],
    ];
  }
  if (k === 'sh') {
    const r = at.filter(x => x[1][0] < 22).length;
    return [clamp(40 + Math.min(r, 5) * 4 + d.k * 30, 5, 99), safe];
  }
  const z = sdKind(d.t),
    dd = x => Math.hypot(x[1][0] - d.t[0], x[1][1] - d.t[1]);
  let v = 0;
  if (z === 3 || z === 4) {
    const q = at.slice().sort((a, b) => dd(a) - dd(b))[0];
    v = q && dd(q) < 6 ? 24 + sdNeed(k, [d.t[0], d.t[1]], q[0]) * 0.7 : 4;
  } else {
    const q = at.filter(x => dd(x) < 5.6).sort((a, b) => sdHd(b[0]) - sdHd(a[0]));
    v = q.length ? 16 + sdHd(q[0][0]) * 0.9 + (q[1] ? 5 : 0) + (q[2] ? 3 : 0) : 2;
  }
  // кто мешает вратарю и кто ждёт отскок
  v += at.some(x => x[1][0] < 5 && Math.abs(x[1][1]) < 2.6) ? 5 : 0;
  v += at.some(x => x[1][0] > 15 && x[1][0] < 23) ? 5 : 0;
  v += Math.min(7, at.filter(x => x[1][0] < 14).length) * 2;
  return [clamp(20 + v + d.k * 26, 5, 99), safe];
}

// ----- тактика знает о расстановке: те же ключи, что у «Стандартов» в hod.js, их читают расчёт и подсказки
function sdSync(t) {
  const d = sdAll();
  t.sd = d;
  if (!d) return;
  if (d.ck) {
    const n = d.ck.s.filter(s => s[0] < 17 && Math.abs(s[1]) < 20).length;
    t.ck = sdKind(d.ck.t);
    t.cn = n < 5 ? 1 : n > 6 ? 3 : 2;
  }
  if (d.dc) {
    t.cd = d.dc.m === 'm' ? 2 : 1;
    t.cl = Math.min(2, d.dc.s.filter(s => s[0] >= SDB).length);
  }
}
{
  const f = fixTac,
    sp = smPick,
    tj = takeJob,
    ed = endDay,
    ap = applyResult,
    pe = plEdge;
  fixTac = () => {
    f();
    if (G && G.u && G.u.tac) sdSync(G.u.tac);
  };
  // помощник подбирает остальное, а расстановку тренера не трогает
  smPick = (T, O, w) => {
    const R = sp(T, O, w),
      d = T.sd;
    if (d && d.ck) ((R.ck = T.ck), (R.cn = T.cn));
    if (d && d.dc) ((R.cd = T.cd), (R.cl = T.cl));
    return R;
  };
  plEdge = (t, o, en, he) => {
    const r = pe(t, o, en, he),
      d = t.sd;
    if (d && !he) {
      const a = [d.ck, d.fk, d.sh].filter(Boolean),
        b = [d.dc, d.dw].filter(Boolean),
        v = L => (L.length ? (L.reduce((s, x) => s + x.k, 0) / 3) * 0.05 : 0);
      if (v(a) > 0.012) r.L.push(['a', +v(a).toFixed(3), 'Разучены свои стандарты']);
      if (v(b) > 0.012) r.L.push(['d', +v(b).toFixed(3), 'Разучена защита на стандартах']);
      r.a = clamp(r.a + v(a), -0.38, 0.38);
      r.d = clamp(r.d + v(b), -0.38, 0.38);
    }
    return r;
  };
  // новая команда учит всё заново, места остаются
  takeJob = i => {
    tj(i);
    const d = sdAll();
    if (!d) return;
    for (const k in SDK)
      if (d[k]) {
        d[k].k = Math.min(d[k].k, 0.3);
        if (d[k].s) d[k].s.forEach(s => (s[2] = 0));
      }
  };
  // обычная тренировка: в день без матча расстановка запоминается сама
  endDay = () => {
    const g = !!(G && G.u && !G.u.sacked && !G.ch && !userFx());
    ed();
    const d = g && sdAll();
    if (!d) return;
    const r = [0.003, 0.008, 0.016][d.tm ?? 1];
    for (const k in SDK) if (d[k]) d[k].k = Math.min(1, d[k].k + r * (1.25 - d[k].k));
    // много времени на стандарты: ноги чуть тяжелее
    if (d.tm === 2 && G.d % 2)
      for (const i of G.u.tac.xi)
        if (i != null && P(i) && P(i).c === G.u.club) setFit(P(i), fitNow(P(i)) - 1);
  };
  applyResult = (f, r, ...x) => {
    const u = f.h === G.u.club ? 0 : f.a === G.u.club ? 1 : -1;
    if (u >= 0 && !isFr(f.k) && r && r.ev) {
      const q = G.u.sdg && G.u.sdg[0] === G.y ? G.u.sdg : (G.u.sdg = [G.y, 0, 0]),
        k = G.u.sd ? [G.u.sd.ck, G.u.sd.fk, G.u.sd.sh].filter(Boolean).reduce((s, y) => s + y.k, 0) / 3 : 0;
      for (const e of r.ev) {
        if (e.t !== 'g' || e.og || e.pen) continue;
        // быстрый расчёт не показывает, как забили: доля таких голов обычная
        if (!r.sdl && e.sp == null && hash(`${f.id}|${e.m}|${e.p}`) % 100 < (e.i === u ? 18 + k * 12 : 20))
          e.sp = 1;
        if (e.sp) q[e.i === u ? 1 : 2]++;
      }
    }
    return ap(f, r, ...x);
  };
}

// ----- в матче
const STD = {
  // насколько разученное помогает
  k: (d, a, b) => (d ? a + b * d.k : 1),
  // места при остановке. Зовёт match.js из setDead, когда обычная расстановка уже готова
  set(m, D, y) {
    const i = D.i,
      A = m.T[i].sd,
      B = m.T[1 - i].sd,
      k = D.k === 'CK' ? 'ck' : D.cr ? 'fk' : D.sh ? 'sh' : null;
    if (!k || (!A && !B)) return;
    const sg = y < 34 ? -1 : 1,
      jt = () => rf(-0.35, 0.35),
      at = s => [m.wx(i, PL - s[0]) + jt(), clamp(34 + s[1] * sg + jt(), 1, PW - 1)],
      tm = j => m.team(j).filter(a => a.pos !== 'GK' && a !== D.tk),
      wi = a => ({ id: a.id, p: a.p, a });
    D.kd = k;
    D.sg = sg;
    if (A && A[k]) {
      for (const a of [...D.pos.keys()]) if (a.i === i) D.pos.delete(a);
      const S = A[k].s;
      sdWho(k, S, tm(i).map(wi)).forEach((x, j) => {
        if (!x) return;
        const s = S[j];
        D.pos.set(
          x.a,
          s[0] >= SDB ? [m.wx(i, PL / 2 + 2 + (40 - s[0])), clamp(34 + s[1] * sg, 4, PW - 4)] : at(s)
        );
      });
      D.sd = 1;
      D.sp = null;
      if (A[k].t) {
        D.z = sdKind(A[k].t);
        D.tg = [m.wx(i, PL - A[k].t[0]), 34 + A[k].t[1] * sg];
      }
    }
    if (B && B.dc && k !== 'sh') {
      for (const a of [...D.pos.keys()]) if (a.i !== i) D.pos.delete(a);
      const S = B.dc.s,
        mn = B.dc.m === 'm',
        of = [...D.pos].filter(([a, q]) => a.i === i && PL - m.ax(i, q[0]) < 16);
      sdWho('dc', S, tm(1 - i).map(wi)).forEach((x, j) => {
        if (!x) return;
        const s = S[j];
        if (s[0] >= SDB)
          return D.pos.set(x.a, [m.wx(i, PL / 2 - 1 + (s[0] - 38)), clamp(34 + s[1] * sg, 4, PW - 4)]);
        let q = at(s);
        // персонально: каждый берёт ближайшего, у штанги остаётся свой
        if (mn && s[0] > 2.5 && s[0] < 14 && of.length) {
          of.sort(
            (a, b) => Math.hypot(a[1][0] - q[0], a[1][1] - q[1]) - Math.hypot(b[1][0] - q[0], b[1][1] - q[1])
          );
          const o = of.shift()[1];
          q = [o[0] + m.dir[i] * 0.9, o[1] + (34 - o[1]) * 0.05];
        }
        D.pos.set(x.a, q);
      });
      if (!mn) D.zn = 1;
    }
    if (B && B.dw && k === 'sh') {
      const gx = m.wx(i, PL),
        d = Math.hypot(gx - D.x, 34 - D.y) || 1,
        ux = (gx - D.x) / d,
        uy = (34 - D.y) / d,
        L = tm(1 - i).sort((a, c) => c.p.ht - a.p.ht || a.s - c.s);
      for (const a of [...D.pos.keys()]) if (a.i !== i) D.pos.delete(a);
      D.wl = new Set();
      L.slice(0, B.dw.n).forEach((a, n) => {
        const o = (n - (B.dw.n - 1) / 2) * 0.72;
        D.pos.set(a, [D.x + ux * 9.15 - uy * o, D.y + uy * 9.15 + ux * o]);
        D.wl.add(a);
      });
      if (B.dw.l && L[B.dw.n]) D.pos.set(L[B.dw.n], [D.x + ux * 10.1, D.y + uy * 10.1]);
    }
  },
  // как ведёт себя стенка компьютера: зависит от клуба и минуты
  wall: (m, j) => {
    const B = m.T[j].sd && m.T[j].sd.dw,
      h = hash('ст' + m.ci[j] + '|' + Math.round(m.min / 10)) % 10;
    return B || { n: 4, j: h < 7 ? 1 : 0, l: h > 7 ? 1 : 0, k: 0.35 };
  },
  // исполнение. true: сделано здесь, дальше match.js не идёт
  exec(m, d, a) {
    const i = d.i,
      T = m.T[i],
      A = d.sd && T.sd && T.sd[d.kd],
      tm = m.team(i).filter(q => q !== a && q.pos !== 'GK'),
      nr = g =>
        tm.slice().sort((p, q) => Math.hypot(p.x - g[0], p.y - g[1]) - Math.hypot(q.x - g[0], q.y - g[1]))[0];
    if (d.sh) {
      const B = m.T[1 - i].sd && m.T[1 - i].sd.dw;
      if (!A && !B) return false;
      const X = m.ax(i, a.x),
        ds = PL - X,
        W = STD.wall(m, 1 - i),
        h = hash('уд' + a.id + '|' + Math.round(m.min / 7)) % 10,
        st = A ? A.m : h < 6 ? 'ov' : h < 8 ? 'un' : 'pw';
      if (st === 'rz' && tm.length) {
        const q = tm
          .filter(p => m.ax(i, p.x) > 68)
          .sort(
            (p, z) =>
              z.sho - Math.hypot(z.x - a.x, z.y - a.y) * 2 - p.sho + Math.hypot(p.x - a.x, p.y - a.y) * 2
          )[0];
        if (q) {
          m.st.pa[i]++;
          m.fkT = { i, t: m.t, h: m.half };
          m.fly(a, q.x, q.y, 15, { to: q, h: 0, k: 'cut', nocut: 1 });
          return true;
        }
      }
      if (rnd() > (A ? 0.9 : 0.72)) return false;
      const f =
        ((st === 'ov'
          ? [1, 1, 1.25, 1.12, 1, 0.92, 0.9][W.n] * (ds > 26 ? 0.85 : 1.06)
          : st === 'un'
            ? W.l
              ? 0.4
              : W.j
                ? 1.35
                : 0.65
            : (ds > 25 ? 1.35 : 0.85) * (a.sho > 81 ? 1.1 : 1)) *
          STD.k(A, 0.92, 0.3)) /
        STD.k(B, 0.94, 0.26);
      m.fkT = { i, t: m.t, h: m.half };
      m.shoot(a, clamp((0.075 - (ds - 18) * 0.003 + (a.sho - 75) * 0.0012) * f, 0.012, 0.19), {});
      return true;
    }
    if (!A || !d.tg || !tm.length) return false;
    m.ckT = { i, t: m.t, h: m.half, z: d.z, kd: d.kd };
    const k = A.k;
    if (d.z === 3) {
      const q = nr(d.tg);
      m.pass(a, q, q.x, q.y, '');
      return true;
    }
    if (d.z === 4) {
      const q = nr(d.tg);
      m.st.pa[i]++;
      m.fly(a, q.x, q.y, 17, { to: q, h: 0.3, k: 'cut', nocut: 1 });
      return true;
    }
    const bx = tm.filter(q => m.ax(i, q.x) > PL - 17);
    if (!bx.length) return false;
    const g = d.tg,
      q = bx.slice().sort((p, z) => w(z) - w(p))[0],
      er = (1.35 + (80 - a.pas) * 0.045) * (1.25 - k * 0.35);
    function w(p) {
      return sdHd(p.p) * 0.05 - Math.hypot(p.x - g[0], p.y - g[1]) ** 2 / 16;
    }
    m.st.pa[i]++;
    m.fly(a, lerp(g[0], q.x, 0.3) + gauss() * er, clamp(lerp(g[1], q.y, 0.3) + gauss() * er, 20, 48), 19, {
      to: q,
      h: 3.4,
      k: 'cr',
      nocut: 1,
    });
    m.danger = Math.max(m.danger, 0.55);
    PLN.att(m, i, a.y, 1);
    if (rnd() < 0.4) m.say(`${a.nm} подаёт в штрафную.`, '', i);
    return true;
  },
  // гол со стандарта: для счёта на странице
  sp: (m, i) => {
    const on = x => x && x.i === i && x.h === m.half && m.t - x.t < 8;
    return on(m.ckT) || on(m.fkT) ? 1 : 0;
  },
};
{
  const o = HOD.open;
  HOD.open = (m, i) => {
    const c = m.ckT,
      T = m.T[i],
      on = c && c.i === i && HOD.is(m, c, 8);
    if (!on) return o(m, i);
    const ck = T.ck;
    if (c.z != null) T.ck = c.z;
    let r = o(m, i);
    T.ck = ck;
    if (c.z != null && T.sd) r *= STD.k(T.sd[c.kd], 0.8, 0.22);
    const B = m.T[1 - i].sd;
    if (B && B.dc) r /= STD.k(B.dc, 0.92, 0.3);
    return r;
  };
  const g = Match.prototype.goal;
  Match.prototype.goal = function (a, as, pk) {
    const s = !pk && STD.sp(this, a.i),
      n = this.ev.length;
    g.call(this, a, as, pk);
    if (s && this.ev[n]) this.ev[n].sp = 1;
  };
}
