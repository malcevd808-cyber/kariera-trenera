'use strict';
// ---------- decisions of the coach that work in the match: what to do right after the ball is won or lost, how the keeper starts,
// corners of both sides, the last training before the match, orders from the touchline, answers prepared beforehand.
// The screens are in hodui.js. New fields of a tactic, an old save has none and 0 is «as before»:
// tr after winning the ball: 1 forward at once, 2 keep it. ls after losing it: 1 press at once, 2 back behind the ball
// gk the keeper: 1 short, 2 long. tp 1 the offside trap. ck our corner: 1 near post, 2 far post, 3 short, 4 low to the edge
// cn how many go to the box: 1 few, 2 as always, 3 all. cd their corner: 1 zone, 2 man to man. cl how many stay in front: 1, 2
// pr the last training, only for the next match. ru what to do by itself: { w when we lead late, l when we lose, r when we are ten } ----------
const HDN = {
  tr: ['После отбора', ['По игре', 'Сразу вперёд', 'Придержать мяч']],
  ls: ['После потери', ['По игре', 'Отбирать сразу', 'Назад, за мяч']],
  gk: ['Вратарь начинает', ['По игре', 'Коротко', 'Длинно']],
  tp: ['Ловушка офсайда', ['Нет', 'Да']],
  ck: ['Наш угловой: куда подаём', ['По игре', 'Ближняя', 'Дальняя', 'Розыгрыш', 'Под удар']],
  cn: ['Идут в штрафную', ['По игре', 'Мало', 'Обычно', 'Все']],
  cd: ['Их угловой', ['По игре', 'Зона', 'Персонально']],
  cl: ['Остаются впереди', ['Никто', 'Один', 'Двое']],
};
// how the clubs of the computer play it, by their way of playing (PLS in plan.js)
const HDA = [
  {},
  { tr: 2, ls: 1, gk: 1, ck: 3 },
  { tr: 1, ls: 1, gk: 1, ck: 1, tp: 1 },
  { ls: 2, ck: 2, cn: 3 },
  { tr: 1, ls: 2, gk: 2, cl: 2, cn: 1 },
  { ls: 2, gk: 2, ck: 2, cn: 1, cl: 1 },
];
const HDP = {
  set: ['Угловые и штрафные', 'Наши угловые опаснее на треть', '<path d="M4 20V5l9 3.500L4 12M4 20h16"/>'],
  dst: [
    'Защита от угловых',
    'Их угловые слабее на треть',
    '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
  ],
  prs: [
    'Выход из-под прессинга',
    'Помогает всегда, а против высокого прессинга вдвое больше',
    '<path d="M4 18 10 12l3 3 7-8M15 7h5v5"/>',
  ],
  ctr: [
    'Быстрые атаки',
    'Помогает всегда, а против высокой линии вдвое больше',
    '<path d="M4 7l5 5-5 5M12 7l5 5-5 5"/>',
  ],
  def: [
    'Слаженность обороны',
    'Соперник создаёт меньше моментов',
    '<path d="M4 6h16M4 12h16M4 18h16M8 6v6M16 6v6M12 12v6"/>',
  ],
  vid: [
    'Разбор соперника',
    'На вкладках тактики видно, что против них выгодно',
    '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500M11 8v3l2 1.500"/>',
  ],
  rst: [
    'Отдых',
    'Основа выйдет свежее',
    '<path d="M7 4h10M7 20h10M8 4c0 5 8 6 8 8s-8 3-8 8M16 4c0 5-8 6-8 8s8 3 8 8"/>',
  ],
};
// answers prepared before the match and the same words from the touchline
const HDX = {
  shut: ['Закрыться', { mnt: 1, lin: 1, tmp: 1, ls: 2 }],
  cnt: ['Контратаки', { mnt: 2, lin: 1, tr: 1, pas: 3, ls: 2 }],
  hold: ['Держать мяч', { mnt: 2, tmp: 1, pas: 1, tr: 2 }],
  prs: ['Прессинг', { prs: 3, ls: 1, lin: 3 }],
  lng: ['Длинные пасы', { pas: 3, gk: 2, tmp: 3 }],
  all: ['Все вперёд', { mnt: 5, tmp: 3, prs: 3, lin: 3 }],
};
const HDW = {
  w: ['Ведём после 75-й минуты', (m, u) => m.min >= 75 && m.s[u] > m.s[1 - u]],
  l: ['Проигрываем после 65-й минуты', (m, u) => m.min >= 65 && m.s[u] < m.s[1 - u]],
  r: ['Остались в меньшинстве', (m, u) => m.team(u).length < m.team(1 - u).length],
};
// orders: a and d are the edge while it lasts, min minutes. After it the team needs ten minutes before the next one
const HDO = {
  dav: {
    n: 'Давить',
    s: 'Больше атак, но силы уходят быстро',
    p: { prs: 3, tmp: 3, ls: 1 },
    a: 0.13,
    d: 0.03,
    en: 0.16,
    min: 7,
  },
  der: {
    n: 'Держать мяч',
    s: 'Успокоить игру и отдышаться',
    p: { tmp: 1, pas: 1, tr: 2 },
    a: -0.1,
    d: 0.13,
    en: -0.08,
    min: 8,
  },
  fol: {
    n: 'Рвать игру',
    s: 'Мелкие фолы ломают их атаки, можно получить жёлтую',
    p: {},
    a: -0.04,
    d: 0.1,
    en: 0,
    min: 7,
  },
  vse: {
    n: 'Все вперёд',
    s: 'Последний штурм: сзади почти никого',
    p: { mnt: 5, lin: 3, tmp: 3, wid: 3 },
    a: 0.2,
    d: -0.24,
    en: 0.1,
    min: 30,
    ok: m => m.min > 72 && m.s[m.usr] <= m.s[1 - m.usr],
  },
  vre: {
    n: 'Тянуть время',
    s: 'Игра стоит, счёт держится, судья злится',
    p: { mnt: 2, tmp: 1 },
    a: -0.18,
    d: 0.16,
    en: -0.1,
    min: 30,
    ok: m => m.min > 72 && m.s[m.usr] > m.s[1 - m.usr],
  },
};
// ---------- what it gives before the match and all the time: more lines for plEdge ----------
{
  const e0 = plEdge,
    pace = (t, d) => {
      const L = t.xi
        .map((id, i) => [id == null ? null : P(id), PG[FORM[t.f][i][0]]])
        .filter(x => x[0] && (d ? x[1] === 1 : x[1] === 3));
      return L.length ? sum(L, x => x[0].at[0]) / L.length : 72;
    };
  plEdge = (t, o, en, he) => {
    const r = e0(t, o, en, he),
      R = (c, k, v, s, q) => c && r.L.push([k, v, he ? q : s]);
    R(
      t.tr === 1 && o.lin === 3,
      'a',
      0.07,
      'После отбора бежим за их высокую линию',
      'После отбора они бегут за нашу высокую линию'
    );
    R(
      t.tr === 1 && o.ls === 2,
      'a',
      -0.06,
      'Они быстро возвращаются: рывки после отбора вязнут',
      'Мы быстро возвращаемся: их рывки вязнут'
    );
    R(
      t.tr === 2 && o.ls === 1,
      'a',
      -0.07,
      'Придерживаем мяч, а они отбирают его сразу',
      'Они придерживают мяч, а мы отбираем его сразу'
    );
    R(
      t.tr === 2 && o.ls === 2,
      'a',
      0.05,
      'Они отходят: есть время спокойно начать атаку',
      'Мы отходим: у них есть время начать атаку'
    );
    R(
      t.ls === 1 && o.tr === 2,
      'd',
      0.07,
      'Отбираем сразу после потери, пока они придерживают мяч',
      'Они отбирают сразу, пока мы придерживаем мяч'
    );
    R(
      t.ls === 1 && o.tr === 1,
      'd',
      -0.08,
      'Бросаемся отбирать, а они проходят первым пасом',
      'Они бросаются отбирать, а мы проходим первым пасом'
    );
    R(
      t.ls === 2 && o.tr === 1,
      'd',
      0.08,
      'После потери сразу назад: их рывкам нет места',
      'После потери они сразу назад: нашим рывкам нет места'
    );
    R(
      t.gk === 1 && o.prs === 3,
      'a',
      -0.08,
      'Вратарь начинает коротко под их прессингом',
      'Их вратарь начинает коротко под нашим прессингом'
    );
    R(
      t.gk === 1 && o.prs === 1,
      'a',
      0.05,
      'Их прессинг слабый: вратарь спокойно начинает коротко',
      'Наш прессинг слабый: их вратарь спокойно начинает'
    );
    R(
      t.gk === 2 && o.prs === 3,
      'a',
      0.06,
      'Вратарь бьёт длинно через их прессинг',
      'Их вратарь бьёт длинно через наш прессинг'
    );
    R(
      t.gk === 2 && o.lin === 1,
      'a',
      -0.05,
      'Они стоят глубоко и забирают длинные мячи',
      'Мы стоим глубоко и забираем их длинные мячи'
    );
    if (t.tp) {
      if (t.lin < 3)
        R(1, 'd', -0.05, 'Ловушка без высокой линии не работает', 'Их ловушка без высокой линии не работает');
      else {
        const v = clamp((pace(t, 1) - pace(o, 0)) * 0.008 + 0.05, -0.1, 0.1);
        R(
          1,
          'd',
          v,
          v > 0
            ? 'Ловушка офсайда: наши защитники успевают'
            : 'Ловушка офсайда: их нападающие быстрее наших защитников',
          v > 0 ? 'Их ловушка офсайда работает' : 'Наши нападающие быстрее их ловушки'
        );
      }
    }
    if (t.pr && !he) {
      R(t.pr === 'prs', 'a', o.prs === 3 ? 0.08 : 0.04, 'Готовили выход из-под прессинга');
      R(t.pr === 'ctr', 'a', o.lin === 3 ? 0.08 : 0.04, 'Готовили быстрые атаки');
      R(t.pr === 'def', 'd', 0.06, 'Готовили слаженность обороны');
      R(t.pr === 'set', 'a', 0.02, 'Готовили угловые и штрафные');
      R(t.pr === 'dst', 'd', 0.02, 'Готовили защиту от угловых');
    }
    const S = k =>
      clamp(
        sum(
          r.L.filter(x => x[0] === k),
          x => x[1]
        ),
        -0.38,
        0.38
      );
    r.a = S('a');
    r.d = S('d');
    return r;
  };
  const a0 = plAi;
  plAi = (ci, f, t) => {
    const o = a0(ci, f, t);
    return Object.assign(o, { tr: 0, ls: 0, gk: 0, tp: 0, ck: 0, cn: 0, cl: 0 }, HDA[o.st], {
      cd: 1 + (hash('cd' + ci + '|' + G.y) % 2),
    });
  };
  // the last training is for one match
  const ap = applyResult;
  applyResult = function (f, ...x) {
    const r = ap(f, ...x);
    if ((f.h === G.u.club || f.a === G.u.club) && G.u.tac.pr) {
      G.u.tac.lp = G.u.tac.pr;
      G.u.tac.pr = null;
    }
    return r;
  };
}
// corners: how good the way ck is against the way cd
const HDZ = [
  [1, 1, 1],
  [1.05, 1.34, 0.84],
  [1, 0.86, 1.2],
  [1, 1.06, 1.2],
  [0.95, 0.82, 1.36],
];
// ---------- in the match: match.js asks here. Everything lives in m, without functions, the shadow of the match copies it ----------
const HOD = {
  // the ball has changed hands
  turn(m, pi) {
    if (m.hp === pi) return;
    if (m.hp !== undefined && !m.dead) m.tw = { i: pi, t: m.t, h: m.half };
    m.hp = pi;
  },
  is: (m, x, s) => !!x && x.h === m.half && m.t - x.t < s,
  more: (m, i) => (HOD.is(m, m.tw, 5) && m.tw.i !== i ? (m.T[i].ls === 1 ? 1 : m.T[i].ls === 2 ? -1 : 0) : 0),
  fwd: (m, i) =>
    HOD.is(m, m.tw, 6) && m.tw.i === i ? (m.T[i].tr === 1 ? 0.05 : m.T[i].tr === 2 ? -0.04 : 0) : 0,
  // more or less strength goes in a second
  en(m, a) {
    const t = m.T[a.i],
      o = m.hd && m.hd.or;
    return (t.ls === 1 ? 0.02 : 0) + (a.eco ? -0.12 : 0) + (o && a.i === m.usr ? HDO[o.k].en : 0);
  },
  // a shot after a corner, and a shot after their corner when all of them have gone forward
  open(m, i) {
    const c = m.ckT,
      T = m.T[i],
      O = m.T[1 - i];
    if (c && c.i === i && HOD.is(m, c, 8))
      return (
        HDZ[T.ck || 0][O.cd || 0] *
        [1, 0.82, 1, 1.16][T.cn || 0] *
        [1, 1.08, 1.2][O.cl || 0] *
        (T.pr === 'set' ? 1.35 : 1) *
        (O.pr === 'dst' ? 0.64 : 1)
      );
    if (c && c.i !== i && HOD.is(m, c, 17))
      return 1 + [0, -0.12, 0, 0.24][O.cn || 0] + [0, 0.12, 0.26][T.cl || 0];
    return 1;
  },
  // who waits for the cross: the near or the far post
  who: (m, a, q) => {
    const k = m.T[a.i].ck;
    if (k !== 1 && k !== 2) return 1;
    const near = a.y < 34 ? -1 : 1;
    return Math.exp((q.y - 34) * near * (k === 1 ? 0.12 : -0.12));
  },
  // how many go to the box and how many come back
  box: (T, n) => [n, 4, n, 8][T.cn || 0],
  back: (T, n) => n - (T.cl || 0) * 2,
  // short or low: one man goes to his place while the ball is carried to the flag
  place(m, D, L, y) {
    const i = D.i,
      c = m.T[i].ck;
    if (D.k !== 'CK' || (c !== 3 && c !== 4) || !L.length) return;
    const q = L.slice().sort(c === 3 ? (x, z) => z.pas + z.tec - x.pas - x.tec : (x, z) => z.sho - x.sho)[0];
    D.sp = q;
    D.pos.set(q, c === 3 ? [m.wx(i, PL - 9), y < 34 ? 9 : PW - 9] : [m.wx(i, PL - 18), y < 34 ? 30 : 38]);
  },
  corner(m, d, a) {
    const i = d.i,
      q = d.sp;
    if (d.k !== 'CK') return false;
    m.ckT = { i, t: m.t, h: m.half };
    if (!q || !q.on || q === a) return false;
    if (m.T[i].ck === 3) m.pass(a, q, q.x, q.y, '');
    else {
      m.st.pa[i]++;
      m.fly(a, q.x, q.y, 17, { to: q, h: 0.3, k: 'cut', nocut: 1 });
    }
    return true;
  },
  // the low ball from the corner has come to the edge of the box
  cut(m) {
    const b = m.b,
      a = b.to && b.to.on ? b.to : null,
      i = b.by.i;
    if (!a || rnd() < 0.52) {
      m.lastI = 1 - i;
      return m.loose(b.x, b.y, -m.dir[i] * rf(4, 11), rf(-7, 7));
    }
    m.st.pc[i]++;
    return m.shoot(a, clamp(0.062 + (a.sho - 75) * 0.0012, 0.03, 0.11), { as: b.by });
  },
  care: d => (d.care ? 0.35 : d.wild ? 1.5 : 1),
  set(m, p, sv) {
    const T = m.T[m.usr];
    for (const k in p) {
      sv[k] = T[k] ?? 0;
      T[k] = p[k];
    }
  },
  // back to what was before, but not over a new word of the coach
  unset(m, p, sv) {
    const T = m.T[m.usr];
    for (const k in sv) if (T[k] === p[k]) T[k] = sv[k];
  },
  order(m, k) {
    const h = m.hd,
      o = HDO[k];
    if (!h || h.or || m.min < h.cd || (o.ok && !o.ok(m))) return false;
    h.or = { k, till: m.min + o.min, sv: {} };
    h.n++;
    HOD.set(m, o.p, h.or.sv);
    HOD.say(m, `Команда с бровки: ${o.n.toLowerCase()}`);
    PLN.edge(m);
    return true;
  },
  stop(m) {
    const h = m.hd,
      o = h && h.or;
    if (!o) return;
    HOD.unset(m, HDO[o.k].p, o.sv);
    h.or = null;
    h.cd = m.min + 9;
    PLN.edge(m);
  },
  say(m, t) {
    m.say(t + '.', 'w', m.usr);
    if (m.pl) m.pl.nw = { t: ': ' + t, id: (m.pl.nw ? m.pl.nw.id : 0) + 1 };
  },
  // once a second of the match
  tick(m) {
    const u = m.usr;
    if (u < 0) return;
    const T = m.T[u];
    let h = m.hd;
    if (!h) {
      h = m.hd = { or: null, cd: 8, n: 0, ru: null };
      if (T.pr === 'rst') for (const a of m.team(u)) a.en = Math.min(100, a.en + 7);
    }
    const o = h.or;
    if (o) {
      if (m.min > o.till || (HDO[o.k].ok && !HDO[o.k].ok(m))) HOD.stop(m);
      else if (
        o.k === 'fol' &&
        !m.dead &&
        m.b.own &&
        m.b.own.i !== u &&
        m.ax(1 - u, m.b.own.x) < 78 &&
        rnd() < 0.05
      ) {
        const [d, q] = m.near(m.b.own, u);
        if (q && d < 6 && q.pos !== 'GK' && !q.yc) m.foul(q, m.b.own, false);
      } else if (o.k === 'vre' && rnd() < 0.006) {
        const q = m.team(u).find(a => !a.yc);
        if (q) {
          q.yc = 1;
          m.st.y[u]++;
          m.ev.push({ m: m.mi(), t: 'y', i: u, p: q.id });
          m.say(`Жёлтая карточка за затяжку времени: ${q.nm}.`, 'y', u);
        }
      }
    }
    // the answer prepared beforehand
    const R = T.ru || {};
    if (h.ru && !HDW[h.ru.w][1](m, u)) {
      HOD.unset(m, HDX[h.ru.k][1], h.ru.sv);
      HOD.say(m, 'Возвращаемся к обычному плану');
      h.ru = null;
      PLN.edge(m);
    }
    if (!h.ru)
      for (const w of ['r', 'l', 'w'])
        if (R[w] && HDX[R[w]] && HDW[w][1](m, u)) {
          h.ru = { w, k: R[w], sv: {} };
          HOD.set(m, HDX[R[w]][1], h.ru.sv);
          HOD.say(m, `Заготовка: ${HDX[R[w]][0].toLowerCase()}`);
          PLN.edge(m);
          break;
        }
  },
};
{
  const e = PLN.edge;
  PLN.edge = function (m) {
    e.call(PLN, m);
    const o = m.hd && m.hd.or;
    if (!o) return;
    m.pl.e[m.usr] += HDO[o.k].a;
    m.pl.e[1 - m.usr] -= HDO[o.k].d;
  };
}
