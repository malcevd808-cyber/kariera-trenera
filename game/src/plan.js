'use strict';
// ---------- the plan of a match: which side to attack, which side to cover, whom to mark, through whom to play, and the plan of the opponent.
// It works in the match (match.js asks PLN) and in the quick result. New fields of a tactic, an old save has none:
// fl the side of the attack and pf the side that is covered: 0 even, 1 left, 2 centre, 3 right, always from our own goal,
// mk the opponent who is marked, vp our man who gets the ball more often.
// Between two clubs of the computer every plan is usual, so the leagues live as before. G.u.plh = the last sides of the coach ----------
const PLS = [
  {
    n: 'Обычный',
    v: [2, 2, 2, 2, 2, 3],
    t: 'Играют ровно, без крайностей',
    w: 'Ищите слабое место в составе',
  },
  { n: 'Владение', v: [2, 2, 1, 3, 1, 3], t: 'Держат мяч коротким пасом', w: 'Не любят высокий прессинг' },
  {
    n: 'Прессинг',
    v: [3, 3, 3, 2, 2, 3],
    t: 'Отбирают мяч высоко',
    w: 'За спиной у них много места: длинный пас и темп',
  },
  { n: 'Фланги', v: [2, 2, 2, 3, 2, 3], t: 'Идут по краям и навешивают', w: 'Закройте их любимый край' },
  {
    n: 'Контратаки',
    v: [1, 2, 3, 2, 3, 3],
    t: 'Ждут ошибку и бегут',
    w: 'Не поднимайте линию обороны высоко',
  },
  { n: 'Оборона', v: [1, 1, 1, 1, 3, 2], t: 'Закрывают свои ворота', w: 'Растяните их: широкая атака' },
];
const PLK = ['prs', 'lin', 'tmp', 'wid', 'pas', 'bm'],
  PLN3 = ['слева', 'через центр', 'справа'],
  PLA = ['левый край', 'центр', 'правый край'],
  // the same strip of the pitch for the other team
  plM = l => (l ? 4 - l : 0);
// how much a place on the pitch belongs to the left, the centre and the right
const plW = y => {
  const l = clamp((0.44 - y) / 0.24, 0, 1),
    r = clamp((y - 0.56) / 0.24, 0, 1);
  return [l, 1 - l - r, r];
};
// strength of the attack and of the defence in every strip. en(id): how fresh he is now
function plLan(t, en) {
  const A = [0, 0, 0],
    a = [0, 0, 0],
    D = [0, 0, 0],
    d = [0, 0, 0];
  FORM[t.f].forEach((s, i) => {
    const p = t.xi[i] == null ? null : P(t.xi[i]);
    if (!p || s[0] === 'GK') return;
    const e = eff(p, s[0]) - (en ? Math.max(0, 80 - en(p.id)) * 0.16 : 0),
      w = plW(s[2]);
    for (let l = 0; l < 3; l++) {
      A[l] += e * w[l] * LWA[s[0]];
      a[l] += w[l] * LWA[s[0]];
      D[l] += e * w[l] * LWD[s[0]];
      d[l] += w[l] * LWD[s[0]];
    }
  });
  // an empty strip is a weak one
  const f = (S, s) => {
    const m = sum(S, x => x) / (sum(s, x => x) || 1);
    return S.map((x, l) => (x + (m - 7) * 0.25) / (s[l] + 0.25));
  };
  return { a: f(A, a), d: f(D, d) };
}
// what our plan t gives against the plan o. a: our chances, d: how much less they have. L: the reasons in words
function plEdge(t, o, en, he) {
  const L = [],
    M = plLan(t, en),
    O = plLan(o, en),
    fl = t.fl || 0,
    pf = t.pf || 0,
    of_ = plM(o.fl || 0),
    op = plM(o.pf || 0),
    // two wordings: when it is our plan and when it is the plan of the opponent
    R = (k, v, s, q) => v && L.push([k, v, he ? q : s]),
    df = [0, 1, 2].map(l => M.a[l] - O.d[2 - l]),
    ev = (df[0] + df[1] + df[2]) / 3;
  if (fl) {
    const v = clamp((df[fl - 1] - ev) * 0.03, -0.16, 0.16),
      w = PLN3[fl - 1];
    if (Math.abs(v) > 0.015)
      R(
        'a',
        v,
        `Атакуем ${w}: ${v > 0 ? 'это их слабое место' : 'в другом месте выгоднее'}`,
        `Они атакуют ${w}: ${v > 0 ? 'это наше слабое место' : 'там мы крепкие'}`
      );
    if (op === fl) R('a', -0.14, `Они закрыли ${PLA[fl - 1]}`, '');
    else if (op) R('a', 0.08, 'Они ждут нас в другом месте', '');
  }
  const p3 = (c, k, v, s, q) => c && R(k, v, s, q);
  p3(
    o.prs === 3 && t.pas === 3,
    'a',
    0.12,
    'Длинный пас перелетает их прессинг',
    'Их длинный пас перелетает наш прессинг'
  );
  p3(
    o.prs === 3 && t.pas === 1,
    'a',
    -0.1,
    'Короткий пас вязнет в их прессинге',
    'Их короткий пас вязнет в нашем прессинге'
  );
  p3(
    o.lin === 3 && t.tmp === 3,
    'a',
    0.1,
    'Быстрый темп: бежим за их высокую линию',
    'Они бегут за нашу высокую линию'
  );
  p3(
    o.lin === 1 && t.wid === 3,
    'a',
    0.12,
    'Широкая атака растягивает их оборону',
    'Их широкая атака растягивает нашу оборону'
  );
  p3(
    o.lin === 1 && t.wid === 1,
    'a',
    -0.1,
    'Узкая атака упирается в их оборону',
    'Их узкая атака упирается в нашу оборону'
  );
  p3(
    o.lin === 1 && t.pas === 3,
    'a',
    -0.06,
    'За их спиной нет места для длинного паса',
    'За нашей спиной нет места для их длинного паса'
  );
  p3(
    o.prs === 1 && t.pas === 1,
    'a',
    0.06,
    'Нас не прессингуют: короткий пас точнее',
    'Мы их не прессингуем: их короткий пас точнее'
  );
  p3(
    o.pas === 1 && t.prs === 3,
    'd',
    0.12,
    'Прессинг ломает их короткий пас',
    'Их прессинг ломает наш короткий пас'
  );
  p3(
    o.pas === 3 && t.lin === 1,
    'd',
    0.1,
    'Глубокая линия снимает их длинные передачи',
    'Их глубокая линия снимает наши длинные передачи'
  );
  p3(
    o.tmp === 3 && t.lin === 3,
    'd',
    -0.12,
    'Они быстрые, а сзади у нас пусто',
    'Мы быстрые, а сзади у них пусто'
  );
  if (pf && !he) {
    if (of_ === pf) R('d', 0.15, `Закрыт их любимый край: ${PLA[pf - 1]}`);
    else if (of_) R('d', -0.09, `Закрыт ${PLA[pf - 1]}, а они идут в другое место`);
    else R('d', 0.01, `Закрыт ${PLA[pf - 1]}`);
  }
  const at = x => (x.xi || []).filter((q, i) => q != null && FORM[x.f][i][0] !== 'GK').map(P);
  const gd = (id, X) => {
    const p = id != null && X.find(q => q && q.id === id);
    return p ? clamp((p.o - sum(X, q => q.o) / X.length) * 0.014 + 0.03, 0, 0.12) : 0;
  };
  const nm = id => (id != null && P(id) ? sn(P(id)) : '');
  R('d', gd(t.mk, at(o)), `${nm(t.mk)} под опекой`, `${nm(t.mk)} под их опекой`);
  const v = gd(t.vp, at(t));
  if (v && o.mk === t.vp) R('a', -v, `Мяч идёт через игрока, которого они держат: ${nm(t.vp)}`, '');
  else R('a', v * 0.7, `Игра идёт через: ${nm(t.vp)}`, '');
  const S = k =>
    clamp(
      sum(
        L.filter(x => x[0] === k),
        x => x[1]
      ),
      -0.35,
      0.35
    );
  return { a: S('a'), d: S('d'), L, my: M, op: O, df };
}
// ---------- the plan of the opponent ----------
// every club has its own way for a season, a weak guest hides more often
function plSt(ci, f) {
  const r = C(ci).r - C(G.u.club).r,
    h = hash('ps' + ci + '|' + G.y + '|' + ((C(ci).mg && C(ci).mg.n) || '')) % 100;
  let k = h < 14 ? 0 : h < 34 ? 1 : h < 54 ? 2 : h < 72 ? 3 : h < 88 ? 4 : 5;
  if (r < -4 && (k === 1 || k === 2) && hash('pw' + f.id) % 100 < 55) k = f.a === ci ? 5 : 4;
  if (r > 3 && k > 3) k = 1 + (h % 3);
  return k;
}
function plAi(ci, f, t) {
  const k = plSt(ci, f),
    o = {},
    u = G.u.tac,
    h = hash('pf' + f.id);
  PLK.forEach((x, i) => (o[x] = PLS[k].v[i]));
  if (u && u.xi) {
    const A = plLan({ ...t }),
      B = plLan(u),
      d = [0, 1, 2].map(l => A.a[l] - B.d[2 - l]),
      q = k === 3 ? [0, 2] : [0, 1, 2];
    // they look for our weak place
    if (k === 3 || h % 100 < 55) o.fl = q.sort((x, y) => d[y] - d[x])[0] + 1;
    // and they have watched the last matches: the same side again and again is not a secret
    const H = G.u.plh || [];
    if (H.length > 1 && H[0] && H[0] === H[1] && h % 10 < 8) {
      o.pf = plM(H[0]);
      o.seen = H[0];
    }
    const bs = u.xi
      .filter((id, i) => id != null && FORM[u.f][i][0] !== 'GK')
      .map(P)
      .sort((x, y) => y.at[1] + y.at[3] - x.at[1] - x.at[3])[0];
    if (bs && (h >> 7) % 100 < 35) o.mk = bs.id;
  }
  o.st = k;
  return o;
}
{
  const t0 = tacOf;
  tacOf = ci => {
    const t = t0(ci);
    if (ci === G.u.club) return t;
    const f = userFx();
    return f && (f.h === ci || f.a === ci) ? { ...t, ...plAi(ci, f, t) } : t;
  };
  // the quick result of our match: the same plans, the same edges
  const q = tacMod;
  let K = null;
  tacMod = t => {
    const m = q(t);
    if (!K || !K.has(t)) return m;
    const e = K.get(t);
    return { a: m.a * (1 + e.a), d: m.d * (1 - e.d) };
  };
  const s = quickSim;
  quickSim = f => {
    if (f.h !== G.u.club && f.a !== G.u.club) return s(f);
    const T = [tacOf(f.h), tacOf(f.a)],
      t1 = tacOf;
    K = new Map([
      [T[0], plEdge(T[0], T[1])],
      [T[1], plEdge(T[1], T[0])],
    ]);
    tacOf = ci => (ci === f.h ? T[0] : ci === f.a ? T[1] : t1(ci));
    try {
      return s(f);
    } finally {
      tacOf = t1;
      K = null;
    }
  };
  // what the coach has done lately
  const ap = applyResult;
  applyResult = function (f, r, ...x) {
    const me = f.h === G.u.club || f.a === G.u.club;
    if (me && f.k !== 'FR') {
      const H = (G.u.plh = G.u.plh || []);
      H.unshift((r.pl && r.pl.fl) ?? (G.u.tac.fl || 0));
      if (H.length > 4) H.pop();
    }
    if (me) G.u.tac.mk = null; // the next opponent has other people
    return ap(f, r, ...x);
  };
}
// ---------- the match itself: match.js calls these ----------
const PLN = {
  // once a match second: the edges, the attacks by strips and what the coach of the computer does about them
  tick(m) {
    const T = m.T;
    if (!m.pl) {
      m.pl = {
        z: [
          [0, 0, 0],
          [0, 0, 0],
        ],
        w: [
          [0, 0, 0],
          [0, 0, 0],
        ],
        e: [0, 0],
        t: 0,
        ch: 0,
        cf: 0,
        mm: 0,
        fl: [0, 0, 0, 0],
        L: [],
      };
      this.edge(m);
    }
    const q = m.pl;
    if (++q.t % 3 === 0) this.edge(m);
    const mm = Math.floor(m.min);
    if (mm !== q.mm) {
      q.mm = mm;
      if (m.usr >= 0) q.fl[T[m.usr].fl || 0]++;
      for (const w of q.w) for (let l = 0; l < 3; l++) w[l] *= 0.93;
      for (let i = 0; i < 2; i++) if (i !== m.usr && T[i].bm) this.mind(m, i, mm);
    }
    // who marks the key man
    for (let i = 0; i < 2; i++) {
      const id = T[i].mk,
        g = id != null && m.ag.find(a => a.id === id && a.on && a.i !== i);
      if (!g) m['mk' + i] = null;
      else if (!m['mk' + i] || !m['mk' + i].a.on || m['mk' + i].g !== g) {
        const a = m
          .team(i)
          .filter(a => a.pos !== 'GK' && PG[a.pos] < 3)
          .sort((x, y) => y.def + (PG[y.pos] === 2 ? 6 : 0) - x.def - (PG[x.pos] === 2 ? 6 : 0))[0];
        m['mk' + i] = a ? { a, g } : null;
      }
    }
  },
  edge(m) {
    const en = id => {
      const a = m.ag.find(x => x.id === id);
      return a ? a.en : 90;
    };
    const E = [plEdge(m.T[0], m.T[1], en), plEdge(m.T[1], m.T[0], en)];
    // one side makes the play easier to read; on the pitch it costs shots, found by tests/plan.py. A plan must not be worse than no plan
    const c = i => [0, 0.12, 0.17, 0.12][m.T[i].fl || 0];
    m.pl.e = [E[0].a - E[1].d + c(0), E[1].a - E[0].d + c(1)];
    m.pl.E = E;
  },
  // 0 left, 1 centre, 2 right for the team i
  lane: (m, i, y) => {
    const v = m.ay(i, y) / PW;
    return v < 0.37 ? 0 : v > 0.63 ? 2 : 1;
  },
  // an attack has come to the last third by this strip
  att(m, i, y, k) {
    if (!m.pl) return;
    const l = this.lane(m, i, y);
    m.pl.z[i][l] += k;
    m.pl.w[i][l] += k;
  },
  // the other coach looks at the match and answers
  mind(m, i, mm) {
    const q = m.pl,
      t = m.T[i],
      u = m.T[1 - i],
      W = q.w[1 - i],
      s = W[0] + W[1] + W[2],
      nm = cn(m.ci[i]);
    if (mm < 14 || mm > 88 || m.usr < 0) return;
    if (mm - q.ch > 13 && s > 3) {
      const b = W.indexOf(Math.max(...W)),
        c = t.pf ? plM(t.pf) - 1 : -1;
      if (W[b] / s > 0.47 && c !== b && rnd() < 0.5) {
        t.pf = plM(b + 1);
        q.ch = mm;
        this.say(m, i, `${nm}: соперник закрывает ${PLA[b]}. Там теперь тесно.`, 'pf', b);
      } else if (c >= 0 && W[c] / s < 0.22 && mm - q.ch > 16) {
        t.pf = 0;
        q.ch = mm;
        this.say(m, i, `${nm}: соперник больше не держит ${PLA[c]}.`, 'op', c);
      }
    }
    // our cover has closed their favourite side: they go another way
    if (t.fl && u.pf && plM(u.pf) === t.fl && mm - q.cf > 15 && mm > 25 && rnd() < 0.3) {
      const E = q.E[i].df,
        o = [0, 1, 2].filter(l => l !== t.fl - 1).sort((x, y) => E[y] - E[x])[0];
      t.fl = o + 1;
      q.cf = mm;
      this.say(m, i, `${nm}: соперник пошёл в атаку ${PLN3[o]}.`, 'fl', 2 - o);
    } else if (!t.fl && mm > 30 && m.s[i] < m.s[1 - i] && mm - q.cf > 15 && rnd() < 0.2) {
      const E = q.E[i].df;
      t.fl = E.indexOf(Math.max(...E)) + 1;
      q.cf = mm;
      this.say(m, i, `${nm}: соперник нашёл слабое место и идёт ${PLN3[t.fl - 1]}.`, 'fl', 3 - t.fl);
    }
  },
  say(m, i, t, k, l) {
    m.say(t, 'w', i);
    m.pl.nw = { t, k, l, id: (m.pl.nw ? m.pl.nw.id : 0) + 1 };
    this.edge(m);
  },
};
