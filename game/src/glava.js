'use strict';
// ---------- why play one more season: every year has its own chapter (three steps, a relic for ever), a rival to beat,
// news of the world in July, and a chronicle that remembers everything.
// G.gv = { y, c, k, q, b, n0, ok: [0,0,0], p, x } the chapter, G.gvl last chapters, G.rl = [[k, y]] relics,
// G.sop = { y, c, m: [[ym, ours, his]], h: heat }, G.mir = { y, L, s }, G.leto = chronicle. An old save has none and gets them at once ----------
const gR = () => Math.random(),
  gP = L => L[Math.floor(gR() * L.length)],
  gMe = f => (f.h === G.u.club ? 0 : 1),
  gD = f => f.s[gMe(f)] - f.s[1 - gMe(f)],
  gAll = () => cFx(G.u.club).filter(f => f.s && !isFr(f.k)),
  // matches since the chapter began
  gL = v => gAll().slice(v.n0),
  gSq = () => uc().sq.map(P).filter(Boolean),
  gU22 = () => gSq().filter(p => ageOf(p, G.d) < 22 && !p.loan),
  gSum = (L, f) => L.reduce((a, x) => a + f(x), 0);
const gRun = (L, ok) => {
  let b = 0,
    n = 0;
  for (const f of L) {
    n = ok(gD(f)) ? n + 1 : 0;
    b = Math.max(b, n);
  }
  return b;
};
const gEu = f => !!EUR[f.k] || /^(UCL|EL|ECL)/.test(f.k),
  gCups = () =>
    Object.keys(G.cp)
      .map(k => [k, reached(k, G.u.club)])
      .filter(x => x[1]),
  gPos = () => (G.tb[uc().lg] ? posIn(uc().lg, G.u.club) : 99),
  gTop = () =>
    gSq()
      .filter(p => /^(ST|CF|LW|RW|AM)$/.test(p.pos[0]) && !p.loan)
      .sort((a, b) => b.o - a.o)[0],
  gLvl = () => {
    const L = LGS().includes(uc().lg) ? table(uc().lg).map(r => C(r.c)) : [];
    return L.filter(c => c.r > uc().r).length / Math.max(1, L.length);
  };
const gN = (n, q, lo = 1) => Math.max(lo, Math.round(n * q));
// n name, i picture, t the idea, h what is easier or harder during the chapter, s steps: [words, how much is done, how much is needed],
// need = -n: not more than n, it is judged at the end of the season. rl: the relic and what it gives for ever
const GVS = {
  mol: {
    n: 'Ставка на молодых',
    i: 'nw/akademiya',
    t: 'Чаще выпускайте игроков до 22 лет',
    h: 'Игроки до 22 лет растут быстрее',
    b: () => [gSum(gU22(), p => p.s[0]), gSum(gU22(), p => p.s[1] + p.s[2]), 0],
    s: v => [
      ['Выходы игроков до 22 лет', gSum(gU22(), p => p.s[0]) - v.b[0], gN(45, v.q, 8)],
      ['Голы и передачи молодых', gSum(gU22(), p => p.s[1] + p.s[2]) - v.b[1], gN(14, v.q, 3)],
      ['Молодые прибавили в рейтинге', gSum(gU22(), p => gGrow(p, v)), gN(8, v.q, 2)],
    ],
    rl: ['Сильная академия', 'Юниоры приходят талантливее'],
  },
  kre: {
    n: 'Свой стадион',
    i: 'nw/bolelshiki',
    t: 'Главное в этом году: домашние матчи',
    h: 'За домашние победы трибуны любят вас сильнее',
    s: v => {
      const L = gL(v).filter(f => f.h === G.u.club && !f.n);
      return [
        ['Победы дома', L.filter(f => gD(f) > 0).length, gN(13, v.q, 3)],
        ['Домашние матчи без пропущенных', L.filter(f => !f.s[1]).length, gN(8, v.q, 2)],
        ['Домашние поражения, не больше', L.filter(f => gD(f) < 0).length, -gN(2, v.q)],
      ];
    },
    rl: ['Полные трибуны', 'Поддержка болельщиков растёт каждый месяц'],
  },
  ata: {
    n: 'Атакующий футбол',
    i: 'nw/gol',
    t: 'Нужно много забивать',
    h: 'Спонсор платит за каждый матч, где вы забили четыре',
    s: v => [
      ['Забитые голы', gSum(gL(v), f => f.s[gMe(f)]), gN(95, v.q, 14)],
      ['Матчи, где забито 4 и больше', gL(v).filter(f => f.s[gMe(f)] > 3).length, gN(6, v.q, 1)],
      ['Голы лучшего бомбардира', Math.max(0, ...gSq().map(p => p.s[1])), gN(22, Math.max(v.q, 0.5))],
    ],
    rl: ['Щедрые спонсоры', 'Каждое лето спонсоры дают денег на трансферы'],
  },
  evr: {
    n: 'Еврокубки',
    i: 'ld/2',
    t: 'Главная цель года: далеко пройти в Европе',
    h: 'Перед еврокубками команда приободряется',
    ok: () => cFx(G.u.club).some(gEu),
    s: v => [
      ['Победы в еврокубках', gL(v).filter(f => gEu(f) && gD(f) > 0).length, gN(6, v.q, 2)],
      ['Выйти в четвертьфинал', gFar('QF'), 1],
      ['Дойти до финала', gFar('F'), 1],
    ],
    rl: ['Опыт больших матчей', 'Перед финалами и еврокубками настроение выше'],
  },
  kub: {
    n: 'Внутренние кубки',
    i: 'nw/trofey',
    t: 'Главная цель года: выиграть кубок страны',
    h: 'За каждую кубковую победу премия на трансферы',
    ok: () => cFx(G.u.club).some(f => !LG[f.k] && !isFr(f.k) && !gEu(f)),
    s: v => [
      ['Победы в кубках', gL(v).filter(f => !LG[f.k] && gWin(f)).length, gN(7, v.q, 2)],
      ['Выйти в полуфинал любого кубка', gFar('SF'), 1],
      ['Выиграть кубок', (G.u.troph || []).filter(t => t.y === G.y && !LG[t.k]).length, 1],
    ],
    rl: ['Премии за трофеи', 'За каждый трофей клуб даёт премию на трансферы'],
  },
  tit: {
    n: 'Борьба за титул',
    i: 'nw/pobeda',
    t: 'Цель года: первое место в чемпионате',
    h: 'Победы над соперником сезона ценятся вдвое',
    ok: () => gLvl() < 0.3,
    s: v => [
      ['Быть в тройке после Нового года', G.d >= D(G.y + 1, 1, 2) && gPos() < 4 ? 1 : 0, 1],
      [
        'Обыграть соперника сезона',
        G.sop ? gL(v).filter(f => (f.h === G.sop.c || f.a === G.sop.c) && gD(f) > 0).length : 0,
        1,
      ],
      ['Выиграть чемпионат', gEnd() && gPos() === 1 ? 1 : 0, 1],
    ],
    rl: ['Доверие руководства', 'Доверие руководства восстанавливается быстрее'],
  },
  ser: {
    n: 'Серия побед',
    i: 'nw/hettrik',
    t: 'Выигрывайте несколько матчей подряд',
    h: 'После трёх побед подряд настроение команды растёт',
    s: v => [
      ['Матчи подряд без поражений', gRun(gL(v), d => d >= 0), gN(12, v.q, 5)],
      ['Победы подряд', gRun(gL(v), d => d > 0), gN(6, Math.max(v.q, 0.6), 4)],
      ['Все победы', gL(v).filter(f => gD(f) > 0).length, gN(27, v.q, 5)],
    ],
    rl: ['Дух команды', 'Каждый месяц настроение команды чуть выше'],
  },
  svo: {
    n: 'Стабильный состав',
    i: 'ld/8',
    t: 'Меньше новичков, больше доверия своим',
    h: 'Настроение падает медленнее',
    b: () =>
      gSq()
        .sort((a, b) => b.o - a.o)
        .slice(0, 11)
        .map(p => p.id),
    s: v => [
      ['Продлённые контракты', G.gv.rn || 0, gN(4, v.q, 2)],
      ['Настроение команды', Math.round(zMor()), 78],
      ['Уходы из главной команды, не больше', v.b.filter(i => !P(i) || P(i).c !== G.u.club).length, -1],
    ],
    rl: ['Сплочённая раздевалка', 'Настроение игроков не падает ниже 40'],
  },
  bed: {
    n: 'Экономия',
    i: 'nw/uvolnenie',
    t: 'Год почти без денег на трансферы',
    h: 'Бюджет урезан до трети, зато следующим летом его удвоят',
    ok: () => uc().tb > kVal(uc()) * 0.4 && mo(G.d) >= 7 && mo(G.d) < 9,
    f: v => {
      v.x = Math.round(uc().tb * 0.66);
      uc().tb -= v.x;
    },
    b: () => 0,
    s: v => [
      [
        'Выручка от продаж, млн',
        Math.round((v.sl || 0) / 1e6),
        Math.max(3, Math.round((kVal(uc()) * 0.8) / 1e6)),
      ],
      ['Новички дешевле 15 млн', v.by || 0, 2],
      ['Место в чемпионате не ниже цели', gEnd() && gPos() <= gGoal() ? 1 : 0, 1],
    ],
    rl: ['Запас в бюджете', 'Каждое лето бюджет больше на десятую часть'],
  },
  zvz: {
    n: 'Лидер команды',
    i: 'nw/debyut',
    t: 'Помогите одному игроку провести лучший сезон',
    h: 'Его настроение не падает',
    f: v => (v.p = gTop().id),
    ok: () => !!gTop(),
    b: () => {
      const p = gTop();
      return [p.s[1], p.s[2]];
    },
    s: v => {
      const p = P(v.p),
        g = p ? p.s[1] - v.b[0] : 0,
        a = p ? p.s[2] - v.b[1] : 0,
        n = p ? esc(sn(p)) : 'Он';
      return [
        [`${n}: голы`, g, gN(10, v.q, 3)],
        [`${n}: голы и передачи`, g + a, gN(30, v.q, 7)],
        [`${n}: средняя оценка от 7,2`, p && gEnd() && p.s[0] > 9 && p.s[6] / p.s[0] >= 7.2 ? 1 : 0, 1],
      ];
    },
    rl: ['Опытные игроки', 'Опытные игроки дольше держат уровень'],
  },
  spa: {
    n: 'Аутсайдер',
    i: 'nw/porazhenie',
    t: 'От вас ничего не ждут. Обыграйте сильных',
    h: 'Победа над сильным клубом приносит вдвое больше доверия',
    ok: () => gLvl() > 0.55,
    s: v => [
      [
        'Очки в чемпионате',
        gSum(
          gL(v).filter(f => f.k === uc().lg),
          f => (gD(f) > 0 ? 3 : gD(f) === 0 ? 1 : 0)
        ),
        gN(44, v.q, 9),
      ],
      [
        'Победы над клубами сильнее',
        gL(v).filter(f => gD(f) > 0 && C(f.h === G.u.club ? f.a : f.h).r > uc().r + 1).length,
        gN(6, v.q, 2),
      ],
      ['Место в чемпионате не ниже цели', gEnd() && gPos() <= gGoal() ? 1 : 0, 1],
    ],
    rl: ['Крепкое здоровье', 'Травмы проходят быстрее'],
  },
};
// has the championship been played to the end
const gEnd = () => {
    const L = cFx(G.u.club).filter(f => f.k === uc().lg);
    return L.length > 0 && L.every(f => f.s);
  },
  gGoal = () => {
    const g = (G.u.goals || []).find(g => g.k === 'lg');
    return g ? g.t : 10;
  },
  gWin = f => {
    const d = gD(f);
    return d > 0 || (d === 0 && f.p && f.p[gMe(f)] > f.p[1 - gMe(f)]);
  },
  gFar = r => (gCups().some(([k, x]) => KOI[x] !== undefined && KOI[x] >= KOI[r]) ? 1 : 0),
  gGrow = (p, v) => {
    const L = (G.u.gr || {})[p.id];
    if (!L) return 0;
    const a = L.filter(x => x[0] <= v.d).pop() || L[0];
    return Math.max(0, p.o - a[1]);
  };
const gRl = k => (G.rl || []).some(x => x[0] === k),
  gCh = k => !!(G.gv && G.gv.k === k && G.gv.y === G.y && G.gv.c === G.u.club && !G.gv.end);
// steps now: [{ t, v, n, lim, ok, bad }]
function gSt(v = G.gv) {
  if (!v || !GVS[v.k]) return [];
  let L;
  try {
    L = GVS[v.k].s(v);
  } catch (e) {
    return [];
  }
  return L.map(([t, x, n], i) => {
    const lim = n < 0;
    n = Math.abs(n);
    x = Math.max(0, x);
    const done = v.ok[i] ? 1 : lim ? (gEnd() || v.end) && x <= n : x >= n;
    return { t, v: x, n, lim, ok: !!done, bad: lim && !v.ok[i] && x > n };
  });
}
// ---------- a new year ----------
function gNeed() {
  if (!G || !G.u || G.u.sacked || G.cer || G.sum) return '';
  const o = G.gv;
  if (o && o.y === G.y && o.c === G.u.club) return '';
  // the last weeks of a season are not a time for a new chapter
  return gLeft() > 0.18 ? 'gv' : '';
}
const gLeft = () => {
  const L = cFx(G.u.club).filter(f => !isFr(f.k));
  return L.length ? L.filter(f => !f.s).length / L.length : 0;
};
function gOffer() {
  const o = G.gvo && G.gvo.y === G.y && G.gvo.c === G.u.club ? G.gvo : null;
  if (o) return o.L;
  const old = (G.gvl || []).slice(-4),
    have = (G.rl || []).map(x => x[0]),
    K = Object.keys(GVS).filter(k => {
      try {
        return !GVS[k].ok || GVS[k].ok();
      } catch (e) {
        return false;
      }
    }),
    s = k => gR() + (old.includes(k) ? -2 : 0) + (have.includes(k) ? -0.8 : 0),
    L = K.map(k => [k, s(k)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(x => x[0]);
  G.gvo = { y: G.y, c: G.u.club, L };
  return L;
}
function gStart(k) {
  const v = (G.gv = {
      y: G.y,
      c: G.u.club,
      k,
      d: G.d,
      n0: gAll().length,
      q: clamp(gLeft() * 1.02, 0.2, 1),
      ok: [0, 0, 0],
    }),
    g = GVS[k];
  if (g.f) g.f(v);
  v.b = g.b ? g.b() : 0;
  G.gvl = [...(G.gvl || []), k].slice(-8);
  gRival();
}
// ---------- the rival of the season ----------
function gRival() {
  const lk = uc().lg;
  if (G.sop && G.sop.y === G.y && G.sop.me === G.u.club) return G.sop;
  if (!LGS().includes(lk)) return (G.sop = null);
  const o = G.sop,
    T = table(lk),
    me = uc(),
    h = G.u.hist && G.u.hist[0],
    L = T.map(r => C(r.c))
      .filter(c => c.i !== me.i)
      .map(c => {
        let s = -Math.abs(c.r - me.r) * 0.8 + gR() * 2.5;
        if (isDrb({ h: me.i, a: c.i, k: lk })) s += 2.5;
        // a feud goes on, but not for ever
        if (o && o.c === c.i && o.me === me.i) s += (o.h || 1) < 3 ? 3 : -4;
        return [c, s];
      })
      .sort((a, b) => b[1] - a[1]);
  const c = L[0][0];
  return (G.sop = {
    y: G.y,
    me: me.i,
    c: c.i,
    m: [],
    h: o && o.c === c.i && o.me === me.i ? (o.h || 1) + 1 : 1,
    d: G.d,
  });
}
const gPts = (c, a, b) =>
    gSum(
      cFx(c).filter(f => f.s && f.k === uc().lg && f.d >= a && f.d < b),
      f => {
        const d = f.h === c ? f.s[0] - f.s[1] : f.s[1] - f.s[0];
        return d > 0 ? 3 : d === 0 ? 1 : 0;
      }
    ),
  gDuel = () => {
    const m = (G.sop && G.sop.m) || [];
    return [m.filter(x => x[1] > x[2]).length, m.filter(x => x[1] < x[2]).length];
  };
// ---------- the world in July ----------
const GWT = {
  rich: {
    t: 'Новый богатый владелец',
    i: 'klub/kabinet',
    f: () => {
      const L = G.clubs.filter(
        c =>
          c &&
          c.i !== G.u.club &&
          ['ENG1', 'ESP1', 'GER1', 'ITA1', 'FRA1'].includes(c.lg) &&
          c.r > 70 &&
          c.r < 81
      );
      const c = gP(L);
      if (!c) return null;
      c.tb = Math.max(c.tb, 180e6 + Math.round(gR() * 14) * 1e7);
      c.bal += c.tb;
      const got = [];
      for (const p of G.pl
        .filter(
          p =>
            p &&
            p.c != null &&
            p.c !== G.u.club &&
            p.c !== c.i &&
            !p.loan &&
            p.o >= c.r + 4 &&
            p.o <= c.r + 9 &&
            C(p.c).r > c.r - 2 &&
            ageOf(p, G.d) < 30 &&
            C(p.c).sq.length > 20
        )
        .sort(() => gR() - 0.5)
        .slice(0, 2)) {
        const fee = Math.round(valueOf(p) * 1.25);
        movePl(p, c.i, fee, { w: Math.round(p.w * 1.4), y: 5 });
        got.push(p.id);
      }
      return {
        c: c.i,
        x: got,
        s: `«${cn(c)}» получил ${money(c.tb)} на трансферы${got.length ? ` и уже купил ${got.map(i => sn(P(i))).join(' и ')}` : ''}`,
      };
    },
    a: x => 'go:club:' + x.c,
  },
  sale: {
    t: 'Большая распродажа',
    i: 'nw/uvolnenie',
    f: () => {
      const c = gP(G.clubs.filter(c => c && c.i !== G.u.club && c.r >= 80 && LG[c.lg] && LG[c.lg].t === 1));
      if (!c) return null;
      const L = c.sq
        .map(P)
        .filter(p => p && !p.loan && ageOf(p, G.d) < 31)
        .sort((a, b) => b.o - a.o)
        .slice(1, 5);
      L.forEach(p => (p.tl = 1));
      return {
        c: c.i,
        x: L.map(p => p.id),
        s: `У «${cn(c)}» дыра в бюджете. На продажу выставлены ${L.map(sn).join(', ')}`,
      };
    },
    a: x => 'go:pl:' + x.x[0],
    b: 'Посмотреть первого',
  },
  gen: {
    t: 'Вундеркинд года',
    i: 'nw/akademiya',
    f: () => {
      const p = gP(
        G.pl
          .filter(
            p => p && p.c != null && !p.loan && ageOf(p, G.d) < 19 && p.o > 62 && p.pt > 80 && C(p.c).r < 82
          )
          .sort((a, b) => b.pt - a.pt)
          .slice(0, 12)
      );
      if (!p) return null;
      p.pt = Math.max(p.pt, 91 + Math.floor(gR() * 4));
      p.of = (p.of ?? p.o) + 2;
      return {
        x: [p.id],
        s: `${pn(p)}, ${Math.floor(ageOf(p, G.d))} лет${p.c === G.u.club ? '. Он уже ваш!' : `, «${cn(p.c)}»`}. Скауты видят в нём игрока на ${p.pt}`,
      };
    },
    a: x => 'go:pl:' + x.x[0],
    b: 'Посмотреть',
  },
  gold: {
    t: 'Золотое поколение',
    i: 'nw/pobeda',
    f: () => {
      const M = {};
      for (const p of G.pl)
        if (p && p.c != null && ageOf(p, G.d) < 21 && p.pt > 77) (M[p.nat] = M[p.nat] || []).push(p);
      const k = gP(Object.keys(M).filter(k => M[k].length > 4 && M[k].length < 40));
      if (!k) return null;
      const L = M[k].sort((a, b) => b.pt - a.pt).slice(0, 4);
      L.forEach(p => (p.pt = Math.min(94, p.pt + 3 + Math.floor(gR() * 4))));
      return { x: L.map(p => p.id), s: `${natN(k)}: сразу четыре таланта. ${L.map(sn).join(', ')}` };
    },
    a: x => 'go:pl:' + x.x[0],
    b: 'Посмотреть первого',
  },
  up: {
    t: 'Новичок никого не боится',
    i: 'nw/bolelshiki',
    f: () => {
      const s = G.lastUp || [],
        c = gP(
          G.clubs
            .filter(c => c && c.i !== G.u.club && c.lg === uc().lg)
            .sort((a, b) => a.r - b.r)
            .slice(0, 4)
        );
      if (!c) return null;
      for (const p of c.sq
        .map(P)
        .sort((a, b) => b.o - a.o)
        .slice(0, 8))
        p.of = (p.of ?? p.o) + 2 + Math.floor(gR() * 3);
      return {
        c: c.i,
        x: [],
        s: `«${cn(c)}» от всех отстал по деньгам, но лето провёл отлично. В этом году с ним будет трудно`,
      };
    },
    a: x => 'go:club:' + x.c,
  },
  last: {
    t: 'Последний танец',
    i: 'nw/debyut',
    f: () => {
      const p = gP(
        G.pl
          .filter(p => p && p.c != null && ageOf(p, G.d) >= 35 && p.o > 77 && p.pos[0] !== 'GK')
          .sort((a, b) => b.o - a.o)
          .slice(0, 6)
      );
      if (!p) return null;
      return {
        x: [p.id],
        s: `${pn(p)}, ${Math.floor(ageOf(p, G.d))} лет, «${cn(p.c)}». Возможно, это его последний сезон`,
      };
    },
    a: x => 'go:pl:' + x.x[0],
    b: 'Посмотреть',
  },
};
function gWorld() {
  if (G.mir && G.mir.y === G.y) return G.mir;
  const old = (G.mir && G.mir.L.map(x => x.k)) || [],
    K = Object.keys(GWT)
      .map(k => [k, gR() + (old.includes(k) ? -0.7 : 0)])
      .sort((a, b) => b[1] - a[1])
      .map(x => x[0]),
    L = [],
    q = MUTE;
  for (const k of K) {
    if (L.length > 2) break;
    let x = null;
    try {
      x = GWT[k].f();
    } catch (e) {
      console.warn('mir', k, e.message);
    }
    if (x) L.push({ k, ...x });
  }
  return (G.mir = { y: G.y, L, s: 0 });
}
// ---------- every day ----------
const gMon = v => {
  uc().tb += v;
  fin('prize', v);
};
function gDone(i) {
  const v = G.gv;
  v.ok[i] = 1;
  (v.sh = v.sh || []).push(i);
  v.pr = (v.pr || 0) + kRnd(kVal(uc()) * 0.22);
  gMon(kRnd(kVal(uc()) * 0.22));
  conf(2);
  G.u.fans = clamp(G.u.fans + 2, 0, 100);
  // two steps of three give the relic, all three close the chapter and bring a prize
  const n = v.ok.filter(Boolean).length;
  if (n > 1 && !gRl(v.k)) {
    gRelic(v.k);
    v.rn = 1;
  }
  if (n > 2) {
    v.done = 1;
    gMon(gPrize());
  }
}
const gPrize = () => kRnd(kVal(uc()) * 0.6);
function gRelic(k) {
  if (!gRl(k)) (G.rl = G.rl || []).push([k, G.y]);
}
function gTick() {
  const v = G && G.gv;
  if (!v || v.y !== G.y || v.c !== G.u.club || v.end || v.done) return;
  gSt(v).forEach((s, i) => s.ok && !v.ok[i] && gDone(i));
}
function gDay() {
  if (!G || !G.u || G.u.sacked) return;
  const v = G.gv,
    w = dt(G.d).getUTCDay(),
    day = dt(G.d).getUTCDate(),
    A = gSq(),
    mor = n => A.forEach(p => (p.mor = clamp(p.mor + n, 5, 99))),
    fan = n => (G.u.fans = clamp(G.u.fans + n, 0, 100));
  if (G.sop && G.sop.y === G.y && G.sop.me === G.u.club) {
    const s = G.sop;
    if (day === 1) {
      const a = Math.max(
          s.d - 1,
          D(mo(G.d) === 1 ? yr(G.d) - 1 : yr(G.d), mo(G.d) === 1 ? 12 : mo(G.d) - 1, 1)
        ),
        n = cFx(G.u.club).filter(f => f.s && f.k === uc().lg && f.d >= a && f.d < G.d).length;
      if (n > 1) {
        const x = gPts(G.u.club, a, G.d),
          y = gPts(s.c, a, G.d);
        s.m.push([a, x, y]);
        s.nw = 1;
        if (x > y) fan(2);
      }
    }
  } else if (LG[uc().lg] && G.tb[uc().lg]) gRival();
  // relics
  if (day === 1) {
    if (gRl('kre')) fan(2);
    if (gRl('ser')) mor(3);
    if (gCh('svo')) mor(3);
  }
  if (w === 1) {
    if (gRl('tit') && G.u.conf < 45) conf(1);
    if (gRl('svo')) A.forEach(p => (p.mor = Math.max(p.mor, 40)));
    if (gCh('zvz') && P(v.p) && P(v.p).c === G.u.club) P(v.p).mor = Math.max(P(v.p).mor, 80);
  }
  if (gRl('spa'))
    for (const p of A)
      if (p.inj && !p.inj.g) {
        p.inj.g = 1;
        p.inj.u = G.d + Math.max(1, Math.ceil((p.inj.u - G.d) * 0.85));
      }
  const f = nextFx(G.u.club, G.d);
  if (f && f.d === G.d + 1 && (gEu(f) || f.r === 'F')) mor((gRl('evr') ? 3 : 0) + (gCh('evr') ? 2 : 0));
  if (v && v.k === 'svo' && !v.end) {
    const c = (v.ct = v.ct || {});
    for (const p of A) {
      if (c[p.id] && p.ctr > c[p.id] + 200) v.rn = (v.rn || 0) + 1;
      c[p.id] = p.ctr;
    }
  }
  gTick();
}
{
  const e = endDay,
    g = grow,
    a = applyResult,
    m = movePl,
    t = onTrophy,
    pr = prospect,
    ns = newSeason,
    cs = cStake,
    zl = zList;
  endDay = () => {
    e();
    gDay();
  };
  grow = function (p) {
    const o = p.of,
      us = G && G.u && p.c === G.u.club,
      ag = us ? ageOf(p, G.d) : 25;
    g(p);
    if (!us) return;
    if (ag < 22 && gCh('mol') && gR() < 0.4) g(p);
    if (ag >= 30 && o != null && p.of < o && gRl('zvz')) p.of += (o - p.of) * 0.4;
  };
  applyResult = (f, r) => {
    const q = a(f, r);
    if (G && G.u && !G.u.sacked && (f.h === G.u.club || f.a === G.u.club) && f.s && !isFr(f.k)) {
      const d = gD(f),
        x = [],
        op = f.h === G.u.club ? f.a : f.h,
        mon = k => {
          const v = kRnd(kVal(uc()) * k);
          gMon(v);
          return money(v);
        };
      if (gCh('kre') && f.h === G.u.club && d > 0) G.u.fans = clamp(G.u.fans + 1, 0, 100);
      if (gCh('ata') && f.s[gMe(f)] > 3) x.push(`Спонсор заплатил за зрелище: +${mon(0.06)}`);
      if (gCh('kub') && !LG[f.k] && gWin(f)) x.push(`Кубковая премия: +${mon(0.07)}`);
      if (gCh('tit') && G.sop && op === G.sop.c && d > 0) conf(3);
      if (gCh('spa') && d > 0 && C(op).r > uc().r + 1) conf(3);
      if (gCh('ser') && gRun(gAll().slice(-3), z => z > 0) === 3)
        gSq().forEach(p => (p.mor = clamp(p.mor + 1, 5, 99)));
      gTick();
      if (U.pb && U.pb.f === f.id) U.pb.x = x;
    }
    return q;
  };
  movePl = (p, to, fee, o = {}) => {
    const fr = p.c,
      v = G && G.gv;
    m(p, to, fee, o);
    if (!v || v.end || v.c !== G.u.club) return;
    if (fr === G.u.club && to !== fr && fee > 0) v.sl = (v.sl || 0) + fee;
    if (to === G.u.club && fr !== to && fee < 15e6 && !p.loan) v.by = (v.by || 0) + 1;
  };
  onTrophy = (k, c) => {
    t(k, c);
    if (c === G.u.club && !isPst(k) && gRl('kub')) gMon(kRnd(kVal(uc()) * 0.5));
  };
  prospect = (...x) => {
    const y = pr(...x);
    if (gRl('mol')) y.pt = Math.min(95, y.pt + 2);
    return y;
  };
  // the year is over: the chapter and the rival are judged before the numbers are cleared
  newSeason = () => {
    const v = G.gv && G.gv.y === G.y && G.gv.c === G.u.club ? G.gv : null,
      s = G.sop && G.sop.y === G.y && G.sop.me === G.u.club ? G.sop : null,
      me = G.u.club,
      lk = uc().lg,
      y = G.y,
      X = { y, c: me, lg: lk, pos: gPos() };
    if (v) {
      gTick();
      v.end = 1;
      gSt(v).forEach((q, i) => q.ok && !v.ok[i] && gDone(i));
      X.k = v.k;
      X.ok = v.ok.slice();
      X.st = gSt(v).map(q => [q.t, q.v, q.n, q.lim ? 1 : 0, q.ok ? 1 : 0]);
      X.pr = v.pr || 0;
      if (v.p != null && P(v.p)) X.p = P(v.p).n;
    }
    if (s && G.tb[lk] && G.tb[lk][s.c]) {
      X.so = [s.c, posIn(lk, s.c), ...gDuel(), s.h];
      if (X.pos < X.so[1]) {
        X.sp = kRnd(kVal(uc()) * 0.4);
        gMon(X.sp);
        G.u.fans = clamp(G.u.fans + 6, 0, 100);
      }
    }
    X.rs = (G.u.rs || [0, 0]).slice();
    ns();
    X.tr = (G.u.troph || []).filter(t => t.y === y).map(t => t.k);
    (G.leto = G.leto || []).unshift(X);
    if (G.leto.length > 60) G.leto.pop();
    if (G.sum) G.sum.gv = X;
    if (v) delete v.sh;
    if (G.u.club === me && !G.u.sacked) {
      if (v && v.k === 'bed' && v.x) gMon(v.x * 2);
      if (gRl('ata')) gMon(kRnd(kVal(uc()) * 0.5));
      if (gRl('bed')) gMon(kRnd(Math.max(0, uc().tb) * 0.1));
    }
  };
  cStake = f => {
    const L = cs(f),
      s = G.sop;
    if (s && s.y === G.y && s.me === G.u.club && f.k !== 'FR' && (f.h === s.c || f.a === s.c)) {
      const [x, y] = gDuel();
      L.unshift(`Соперник сезона! Дуэль по месяцам ${x}:${y}`);
    }
    return L.slice(0, 2);
  };
  zList = an => gRow() + zl(an);
}
// ---------- the pages ----------
const gDots = v => `<span class="gv-d">${v.ok.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>`;
// a row on the centre: the chapter and the duel
function gRow() {
  const v = G.gv,
    s = G.sop && G.sop.y === G.y && G.sop.me === G.u.club ? G.sop : null,
    on = v && v.y === G.y && v.c === G.u.club;
  if (!on && !s) return '';
  const [x, y] = gDuel();
  return `<div class="gv-r">${
    on
      ? `<button class="gv-a" data-a="glT:0" style="background-image:url(img/${uPic(GVS[v.k].i)}.webp)"><small>${v.done ? 'Глава закрыта' : 'Глава сезона'}</small><b>${GVS[v.k].n}</b>${gDots(v)}</button>`
      : ''
  }${s ? `<button class="gv-b ${s.nw ? 'nw' : ''}" data-a="glT:1"><small>Соперник</small>${badge(C(s.c))}<b class="wd">${x}:${y}</b></button>` : ''}</div>`;
}
ACT.glT = t => {
  U.gl = +t;
  if (cur().s === 'gl') render();
  else go('gl');
};
const gStep = (s, big) =>
  `<div class="gv-s ${s.ok ? 'ok' : ''} ${s.bad ? 'bad' : ''}"><i class="gv-c">${s.ok ? '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : ''}</i><span><b>${s.t}</b>${big ? `<i class="gv-l"><i style="transform:scaleX(${clamp(s.lim ? 1 - s.v / (s.n + 1) : s.v / s.n, 0, 1)})"></i></i>` : ''}</span><em>${s.n === 1 && !s.lim ? (s.ok ? 'Готово' : 'Впереди') : s.lim ? `${s.v} из ${s.n}` : `${Math.min(s.v, s.n)} из ${s.n}`}</em></div>`;
const GTB = {
  0() {
    const v = G.gv;
    if (!v || v.y !== G.y || v.c !== G.u.club)
      return `<div class="gv-0"><b class="wd">Новая глава начнётся летом</b><p>Каждый сезон вы выбираете одну из трёх. У каждой свои правила, три шага и бонус, который действует всегда.</p></div>`;
    const g = GVS[v.k];
    return `<div class="gv-p" style="background-image:url(img/${uPic(g.i)}.webp)"><div><small>${v.done ? 'Глава закрыта' : 'Глава сезона'}</small><b class="wd">${g.n}</b><p>${g.t}</p><p class="gv-h">${g.h}</p></div></div><div class="gv-w sc" data-k="gvw">${gSt(
      v
    )
      .map(s => gStep(s, 1))
      .join(
        ''
      )}<div class="gv-x ${gRl(v.k) ? 'on' : ''}">${gIco(v.k)}<span><small>${gRl(v.k) ? 'Бонус получен' : 'За два шага из трёх'}</small><b>${g.rl[0]}</b><span>${g.rl[1]}</span></span></div><p class="m">За каждый шаг: деньги на трансферы, доверие и любовь трибун. За все три ещё и премия ${moE(money(gPrize()))}.</p></div>`;
  },
  1() {
    const s = G.sop && G.sop.y === G.y && G.sop.me === G.u.club ? G.sop : null;
    if (!s) return `<div class="gv-0"><b class="wd">Соперник появится с началом чемпионата</b></div>`;
    delete s.nw;
    const lk = uc().lg,
      T = table(lk),
      R = c => T.find(r => r.c === c) || { pts: 0, p: 0 },
      me = G.u.club,
      [x, y] = gDuel(),
      F = cFx(me).filter(f => (f.h === s.c || f.a === s.c) && !isFr(f.k)),
      nx = F.find(f => !f.s),
      sd = c =>
        `<div>${badge(C(c))}<b class="wd">${esc(cn(c))}</b><span>${R(c).p ? posIn(lk, c) + '-е место, ' : ''}${R(c).pts} ${plural(R(c).pts, 'очко', 'очка', 'очков')}</span></div>`;
    return `<div class="gv-v">${sd(me)}<div class="gv-q"><small>Дуэль по месяцам</small><b class="wd">${x} : ${y}</b><span>${s.h > 1 ? `Вражда: ${s.h}-й сезон` : 'Соперник сезона'}</span></div>${sd(s.c)}</div><div class="gv-w sc" data-k="gvs">${gChart(me, s.c)}${s.m
      .slice()
      .reverse()
      .map(
        ([d, a, b]) =>
          `<div class="gv-m"><span>${cap(MONTHS_N[mo(d)])}</span><b class="${a > b ? 'up' : a < b ? 'bad' : ''}">${a} : ${b}</b></div>`
      )
      .join('')}${F.filter(f => f.s)
      .map(
        f =>
          `<div class="gv-m"><span>${kName(f.k)}, ${fd(f.d)}</span><b class="${gD(f) > 0 ? 'up' : gD(f) < 0 ? 'bad' : ''}">${f.h === me ? f.s[0] : f.s[1]} : ${f.h === me ? f.s[1] : f.s[0]}</b></div>`
      )
      .join(
        ''
      )}<p class="m">${nx ? `Личная встреча: ${fd(nx.d)}. ` : ''}Кто выше в конце сезона, тот и победил. Награда: деньги на трансферы и трибуны.</p></div>`;
  },
  2() {
    const n = (G.rl || []).length;
    return `<div class="gv-g sc" data-k="gvg"><p class="m">${n ? `Собрано ${n} из ${Object.keys(GVS).length}. ` : ''}Бонус дают два шага главы из трёх. Он действует всегда, даже в другом клубе.</p><div>${Object.keys(
      GVS
    )
      .map(k => {
        const r = (G.rl || []).find(x => x[0] === k),
          g = GVS[k];
        return `<div class="gv-x ${r ? 'on' : ''}">${gIco(k)}<span><small>${r ? mzS(r[1]) : `Глава «${g.n}»`}</small><b>${g.rl[0]}</b><span>${g.rl[1]}</span></span></div>`;
      })
      .join('')}</div></div>`;
  },
  3() {
    const L = G.leto || [],
      r = G.u.rs || [0, 0];
    return `<div class="gv-t sc" data-k="gvt"><div class="gv-n">${[
      ['Сезонов', L.length + 1],
      ['Трофеев', (G.u.troph || []).length],
      ['Бонусов', (G.rl || []).length],
      ['Верных решений', r[1] ? Math.round((r[0] / r[1]) * 100) + '%' : 0],
    ]
      .map(([n, v]) => `<div><b class="wd">${v}</b><span>${n}</span></div>`)
      .join('')}</div>${
      L.map(
        x =>
          `<div class="gv-y"><b class="wd">${mzS(x.y)}</b>${badge(C(x.c))}<span><b>${x.pos < 99 ? x.pos + '-е место' : ''}${x.k ? `, «${GVS[x.k] ? GVS[x.k].n : ''}»` : ''}</b><small>${[
            x.ok ? `шагов ${x.ok.filter(Boolean).length} из 3` : '',
            x.so ? `${x.pos < x.so[1] ? 'выше' : 'ниже'} «${cn(x.so[0])}»` : '',
          ]
            .filter(Boolean)
            .join(', ')}</small></span><i>${x.tr
            .slice(0, 5)
            .map(k => tro(k, '', 'data-flat="1" data-still="1"'))
            .join('')}</i></div>`
      ).join('') ||
      '<p class="m">Летопись начнётся после первого сезона. Здесь останется каждый год: место, глава, соперник и трофеи.</p>'
    }</div>`;
  },
};
const cap = t => t[0].toUpperCase() + t.slice(1),
  MONTHS_N = [
    '',
    'январь',
    'февраль',
    'март',
    'апрель',
    'май',
    'июнь',
    'июль',
    'август',
    'сентябрь',
    'октябрь',
    'ноябрь',
    'декабрь',
  ];
const GIC = {
  mol: '<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',
  kre: '<circle cx="8" cy="9" r="4"/><path d="m11 12 8 8M16 17l2.500-2.500"/>',
  ata: '<circle cx="12" cy="12" r="8.500"/><path d="m12 8 3.500 2.600-1.300 4.100H9.800L8.500 10.600zM12 3.500V8M20 10l-4.500.600M17 19l-2.800-4.300M7 19l2.800-4.300M4 10l4.500.600"/>',
  evr: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 8v10"/>',
  kub: '<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0ZM12 14v3.500M8.500 20h7M7.500 6H4c0 3 1.500 4.500 3.500 4.500M16.500 6H20c0 3-1.500 4.500-3.500 4.500"/>',
  tit: '<circle cx="12" cy="14.500" r="6"/><path d="m9 9-1.500-4h9L15 9"/>',
  ser: '<path d="M6 4c0 5 12 3 12 8s-12 3-12 8M9 18v3M6 18v3M12 18v3"/>',
  svo: '<path d="M4 9h16v6H4zM10 9v6M14 9v6"/>',
  bed: '<path d="M4 11c0-3 3.500-5 8-5s8 2 8 5v4c0 2-3 4-8 4s-8-2-8-4zM10 9.500h4"/>',
  zvz: '<path d="M5 4h14v16H5zM12 8l1.200 2.500 2.800.400-2 1.900.5 2.700-2.500-1.300-2.500 1.300.5-2.700-2-1.900 2.800-.4z"/>',
  spa: '<path d="M7 4v8a5 5 0 0 0 10 0V4M7 4H4.500v8a7.500 7.500 0 0 0 15 0V4H17"/>',
};
const gIco = k => `<svg class="gv-i" viewBox="0 0 24 24" aria-hidden="true">${GIC[k]}</svg>`;
// points of both clubs by rounds
function gChart(a, b) {
  const L = c => {
      let s = 0;
      return [
        0,
        ...cFx(c)
          .filter(f => f.s && f.k === uc().lg)
          .map(f => {
            const d = f.h === c ? f.s[0] - f.s[1] : f.s[1] - f.s[0];
            return (s += d > 0 ? 3 : d === 0 ? 1 : 0);
          }),
      ];
    },
    A = L(a),
    B = L(b),
    n = Math.max(A.length, B.length) - 1;
  if (n < 3) return '<p class="m">График гонки появится после трёх туров.</p>';
  const mx = Math.max(A[A.length - 1], B[B.length - 1], 1),
    X = i => 6 + (i / n) * 300,
    Y = v => 92 - (v / mx) * 80,
    p = M => M.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''),
    ya = Y(A[A.length - 1]),
    yb = Y(B[B.length - 1]),
    dy = Math.abs(ya - yb) < 13 ? (ya <= yb ? [-5, 8] : [8, -5]) : [0, 0];
  return `<svg class="gv-z" viewBox="0 0 400 100" role="img" aria-label="Очки по турам: ${cn(a)} ${A[A.length - 1]}, ${cn(b)} ${B[B.length - 1]}"><path d="M6 92H306" stroke="#fff" stroke-opacity=".25"/><path d="${p(B)}" fill="none" stroke="#9fb0c6" stroke-width="2.500" stroke-dasharray="6 4"/><path d="${p(A)}" fill="none" stroke="#ffd27a" stroke-width="3"/><text x="312" y="${ya + 4 + dy[0]}" fill="#ffd27a">${esc(C(a).ab)} ${A[A.length - 1]}</text><text x="312" y="${yb + 4 + dy[1]}" fill="#c3cede">${esc(C(b).ab)} ${B[B.length - 1]}</text></svg>`;
}
USS.gl = 'sea';
uReg('gl', () => {
  const t = (U.gl = U.gl || 0);
  gTick();
  return uPage({
    t: 'История',
    cls: 'gvp t' + t,
    tabs: ['Глава', 'Соперник', 'Бонусы', 'Летопись'].map((n, i) => [n, 'glT:' + i, t === i]),
    b: GTB[t](),
    foot: [['B', 'Назад', 'back']],
  });
});
UN.add('gvo');
UN.add('mir');
// three chapters to choose from
uReg('gvo', () => {
  const L = gOffer(),
    q = clamp(gLeft() * 1.02, 0.2, 1);
  return uFull(
    'gvf',
    `<div class="gv-j"><h1 class="wd">Каким будет этот сезон?</h1><p>Два шага из трёх дают бонус. Он останется с вами навсегда</p></div><div class="gv-o">${L.map(
      (k, i) => {
        const g = GVS[k],
          v = {
            k,
            q,
            n0: gAll().length,
            d: G.d,
            ok: [0, 0, 0],
            p: k === 'zvz' && gTop() ? gTop().id : undefined,
          };
        let S = [];
        try {
          v.b = g.b ? g.b() : 0;
          S = g.s(v);
        } catch (e) {}
        return `<button data-a="gvC:${k}" style="--i:${i};background-image:url(img/${uPic(g.i)}.webp)"><b class="wd">${g.n}</b><p>${g.t}</p><ul>${S.map(([t, , n]) => `<li>${t}${Math.abs(n) > 1 || n < 0 ? `: ${Math.abs(n)}` : ''}</li>`).join('')}</ul><span class="gv-h">${g.h}</span><span class="gv-k">${gIco(k)}<span>${g.rl[0]}<small>${g.rl[1]}</small></span></span></button>`;
      }
    ).join('')}</div>`,
    uSec({ s: 'gl', a: {} })
  );
});
ACT.gvC = k => {
  if (!gOffer().includes(k)) return;
  gStart(k);
  const g = GVS[k],
    s = G.sop;
  saveGame();
  NAV = [{ s: 'hub', a: { t: 'main' } }];
  render();
  SFX.win(4);
  zShow(
    `${gIco(k)}<b class="wd zd-2">${g.n}</b><p>${g.t}</p>${s ? `<p class="gv-u">Соперник сезона ${badge(C(s.c))} <b>${esc(cn(s.c))}</b></p>` : ''}<button class="u-bt w" data-a="zdX">Начать главу</button>`,
    () => render()
  );
};
// news of the world, three every July
uReg('mir', () => {
  const m = gWorld();
  return uFull(
    'gvf',
    `<h1 class="wd">Лето ${yr(G.d)}. Что изменилось в мире</h1><div class="gv-o w">${m.L.map(
      (x, i) =>
        `<div style="--i:${i};background-image:url(img/${uPic(GWT[x.k].i)}.webp)"><b class="wd">${GWT[x.k].t}</b><p>${esc(x.s)}</p><button class="u-bt" data-a="mirG:${i}">${GWT[x.k].b || 'Открыть клуб'}</button></div>`
    ).join('')}</div><button class="u-bt w pri gv-e" data-a="mirX">Дальше</button>`,
    uSec({ s: 'gl', a: {} })
  );
});
ACT.mirG = i => {
  const x = G.mir.L[+i];
  uDo(GWT[x.k].a(x));
};
ACT.mirX = () => {
  G.mir.s = 1;
  NAV = [{ s: 'hub', a: { t: 'main' } }];
  if (gNeed()) go('gvo');
  else render();
};
// a step is done
function gShow() {
  const v = G.gv;
  if (!v || !v.sh || !v.sh.length || cur().s !== 'hub' || ADV.on || document.querySelector('.zd-v,.modal'))
    return;
  const i = v.sh.shift(),
    s = gSt(v)[i],
    g = GVS[v.k],
    all = v.done && !v.sh.length,
    rel = v.rn;
  if (!s) return;
  if (rel) {
    v.rn = 0;
    if (all) v.sh.push(i); // first the relic, then the closed chapter
  }
  SFX.win(all || rel ? 5 : 4);
  zShow(
    rel
      ? `${gIco(v.k)}<small>${s.t}: готово</small><b class="wd zd-2">${g.rl[0]}</b><p>${g.rl[1]}</p><p class="zd-y">Бонус останется с вами навсегда</p><button class="u-bt w" data-a="zdX">Забрать</button>`
      : all
        ? `${gIco(v.k)}<small>Все три шага</small><b class="wd zd-2">Глава «${g.n}» закрыта</b><p class="zd-y">Премия +${money(gPrize())} на трансферы</p><button class="u-bt w" data-a="zdX">Забрать</button>`
        : `<small>Глава «${g.n}»</small><b class="wd zd-2">Шаг ${v.ok.filter(Boolean).length} из 3</b><p>${s.t}: готово</p><p class="zd-y">+${money(kRnd(kVal(uc()) * 0.22))} на трансферы, доверие и трибуны +2</p><button class="u-bt w" data-a="zdX">Дальше</button>`,
    () => (v.sh.length ? gShow() : render())
  );
}
{
  const a = uHub.after;
  uHub.after = x => {
    a(x);
    if (x.t !== 'main' || !G || ADV.on) return;
    setTimeout(() => {
      if (cur().s !== 'hub' || cur().a.t !== 'main' || ADV.on || !G || document.querySelector('.zd-v,.modal'))
        return;
      const m = mo(G.d);
      if ((m === 7 || m === 8) && !(G.mir && G.mir.y === G.y && G.mir.s) && !G.cer && !G.sum && G.hist.length)
        return go('mir');
      if (gNeed()) return go('gvo');
      gTick();
      gShow();
    }, 420);
  };
  uReg('hub', uHub, uHub.after);
}
// the last word of the season: a step of its results
const gvNx = SSS.nx;
delete SSS.nx;
SSS.gv = s => {
  const x = s.gv;
  if (!x || (!x.k && !x.so)) return null;
  const n = x.ok ? x.ok.filter(Boolean).length : 0,
    g = x.k && GVS[x.k];
  return {
    c: uComp(s.lg),
    b: `<div class="ss-l">${ssHd(g ? `Глава «${g.n}»` : 'Соперник сезона')}${g ? `<div class="gv-f ss-i" style="--n:1">${x.st.map(([t, v, q, lim, ok]) => gStep({ t, v, n: q, lim, ok })).join('')}</div>${n > 1 ? `<div class="gv-x on ss-i" style="--n:2">${gIco(x.k)}<span><small>Бонус получен</small><b>${g.rl[0]}</b><span>${g.rl[1]}</span></span></div>` : `<p class="ss-i" style="--n:2">Шагов: ${n} из 3. ${n ? 'Неплохо, до бонуса не хватило одного шага.' : 'В этот раз не вышло.'}</p>`}` : ''}</div><div class="ss-r">${
      x.so
        ? `<div class="gv-v ss-i" style="--n:3"><div>${badge(C(x.c))}<b class="wd">${x.pos}-е</b></div><div class="gv-q"><small>${x.pos < x.so[1] ? 'Вы выше!' : 'Соперник выше'}</small><b class="wd">${x.so[2]} : ${x.so[3]}</b><span>по месяцам</span></div><div>${badge(C(x.so[0]))}<b class="wd">${x.so[1]}-е</b></div></div>${x.sp ? `<p class="ss-i up" style="--n:4">Приз: +${money(x.sp)} на трансферы</p>` : ''}`
        : ''
    }</div>`,
  };
};
SSS.nx = gvNx; // the next season stays the last step
