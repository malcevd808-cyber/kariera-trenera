'use strict';
// ---------- драфт (6.0): режим из главного меню, карьеры не касается.
// Мир игроков строится заново (newGame) и живёт в G с пометкой G.df, в сохранения карьеры он не пишется.
// Команда драфта: «клуб» в NTVC с номером DFI + i, как сборная. Всё, что надо помнить, в DF и на диске под ключом drf.
// Вдвоём: один планшет, у каждого своя сторона экрана (dfW). Подробно docs/chasti/DRAFT.md ----------
let DF = null;
const DFI = 8900,
  DFN = 11,
  // цвет команды: [основной, второй]
  DFC = [
    ['#D3141E', '#FFFFFF'],
    ['#1C49B0', '#FFFFFF'],
    ['#F4711F', '#15171B'],
    ['#0B8A3E', '#FFFFFF'],
    ['#6A32B0', '#FFFFFF'],
    ['#E0377F', '#FFFFFF'],
    ['#0E8D94', '#FFFFFF'],
    ['#E3A90B', '#15171B'],
  ],
  DFZ = ['s', 'v', 'hn', 'd', 'gv', 'b', 'yk', 'gl', 'c', 'q'],
  DFF = ['4-3-3', '4-2-3-1', '4-4-2', '3-5-2', '3-4-3', '5-3-2'],
  // соперники в кубке: имя, буквы, цвета, рисунок
  DFB = [
    ['Молния', 'МЛН', '#F2C200', '#15171B', 'z'],
    ['Вулкан', 'ВУЛ', '#B3121D', '#15171B', 'gv'],
    ['Север', 'СЕВ', '#BFE3F5', '#12305E', 'hn'],
    ['Акулы', 'АКУ', '#12305E', '#7DBBE8', 'w'],
    ['Космос', 'КОС', '#1B1540', '#C98BFF', 'sp'],
    ['Волки', 'ВЛК', '#3A3E44', '#D7F21C', 'v'],
    ['Титан', 'ТИТ', '#7A5A2C', '#FFE9B0', 'b'],
    ['Барсы', 'БАР', '#F5F6F7', '#15171B', 'og'],
    ['Гроза', 'ГРЗ', '#2B2F8F', '#FFDD1A', 'vt'],
    ['Факел', 'ФАК', '#F4711F', '#FFFFFF', 'dw'],
  ],
  // где играют: имя важно, по нему stadion.js выбирает арену
  DFS = [
    'Уэмбли, Лондон',
    'Стад де Франс, Париж',
    'Метрополитано, Мадрид',
    'Олимпико, Рим',
    'Де Кёйп, Роттердам',
    'Бешикташ Парк, Стамбул',
    'Арена Финала',
    'Большая чаша',
    'Северная арена',
    'Солнечная арена',
  ],
  DFR = ['1/4 финала', '1/2 финала', 'Финал'],
  dfT = i => DF.t[i],
  dfC = i => C(DFI + i),
  dfDuo = () => DF.md === 2,
  dfAll = () => DF.t.every(t => t.xi.every(x => x != null)),
  dfSave = () => DBX.set('drf', { ...DF, f: null, of: DF.of }).catch(() => 0);

// ----- мир и команды
function dfWorld(nm) {
  newGame({ name: nm || 'Тренер', nat: 'RUS', club: 0, diff: 1 });
  G.df = 1;
  G.slot = 0;
  G.inbox = [];
  G.offers = [];
  for (const p of G.pl) {
    p.mor = 65;
    p.shp = 70;
    p.fit = 100;
  }
}
// строка формы для таблицы комплектов
const dfFt = t => {
  const c = t.c1.slice(1),
    d = t.c2.slice(1),
    s = lum(t.c1) > 0.5 ? '15171B' : 'FFFFFF',
    z =
      t.z === 's'
        ? 's'
        : `${t.z}:${t.ai || 'v hn d b c q'.split(' ').includes(t.z) ? d : fmTn(t.c1, 0.32).slice(1).toUpperCase()},${d}`;
  return `${c} ${z} O:r.${d} C:${d} H:${c} G:${c},${d} N:${s}|${s} s O:r.${c} C:${c} H:${s} G:${s},${c} N:${c}`;
};
function dfTeam(i) {
  const t = dfT(i),
    sq = t.xi.concat(t.bn || []).filter(x => x != null),
    c = (NTVC[DFI + i] = {
      i: DFI + i,
      n: t.nm,
      ru: t.nm,
      ab: t.ab,
      c1: t.c1,
      c2: t.c2,
      pat: 's',
      r: 80,
      r0: 80,
      lg: 'NT',
      dn: 'ESP',
      st: 'Большая чаша',
      cap: 75000,
      sq,
      tb: 0,
      bal: 0,
      k0: 'драфт' + t.nm + t.c1,
      df: 1,
      fm: t.f,
      ft: dfFt(t),
    });
  if (sq.length) {
    c.r = Math.round(dfPow(t));
    const n = ncNums(sq);
    for (const id of sq) P(id).no = n[id];
  }
  return c;
}
const dfAb = s => (s.replace(/[^A-Za-zА-Яа-яЁё0-9]/g, '') + 'ФК').slice(0, 3).toUpperCase();
const dfNew = (nm, k, ai) => ({
  nm,
  ab: dfAb(nm),
  c1: DFC[k][0],
  c2: DFC[k][1],
  z: DFZ[k % DFZ.length],
  f: '4-3-3',
  xi: Array(DFN).fill(null),
  bn: [],
  ai: ai ? 1 : 0,
});

// ----- связи: один клуб считается за две, одна страна за одну
const dfLk = (a, b) => (a.c != null && a.c === b.c ? 2 : 0) + (a.nat === b.nat ? 1 : 0),
  dfL1 = (t, id, no) =>
    t.xi.reduce((s, x) => s + (x == null || x === id || x === no ? 0 : dfLk(P(id), P(x))), 0),
  // прибавка игрока к рейтингу за связи
  dfBon = (t, id) => Math.min(3, dfL1(t, id) * 0.5),
  dfSyn = t =>
    Math.round(
      avg(
        t.xi.filter(x => x != null),
        id => Math.min(6, dfL1(t, id)) / 6
      ) * 100
    ) || 0,
  dfPow = t => {
    const L = t.xi
      .map((id, s) => (id == null ? null : P(id).o - posPen(P(id), FORM[t.f][s][0]) + dfBon(t, id)))
      .filter(x => x != null);
    return L.length ? avg(L) : 0;
  };
let DFX = null; // кто на какой позиции, по убыванию рейтинга
function dfPool() {
  if (DFX && DFX.g === G) return DFX.m;
  const m = {};
  for (const p of G.pl) if (!p.gen) (m[p.pos[0]] = m[p.pos[0]] || []).push(p);
  for (const k in m) m[k].sort((a, b) => b.o - a.o || a.id - b.id);
  DFX = { g: G, m };
  return m;
}
// порядок выбора: сначала атака, вратарь в конце
const dfOrd = f =>
  FORM[f]
    .map((s, i) => [s[1], i])
    .sort((a, b) => b[0] - a[0])
    .map(x => x[1]);
// три карточки: звезда, хороший и тёмная лошадка. Двое последних чаще связаны с теми, кто уже в команде
function dfOffer(t, slot) {
  const pos = FORM[t.f][slot][0],
    U = new Set(DF.us),
    L = dfPool()[pos].filter(p => !U.has(p.id)),
    one = (a, b, lk) => {
      let Q = L.slice(a, b).filter(p => !U.has(p.id));
      const K = lk ? Q.filter(p => dfL1(t, p.id) > 0) : [];
      if (K.length && Math.random() < lk) Q = K;
      const p = Q[(Math.random() * Q.length) | 0] || L.find(x => !U.has(x.id));
      U.add(p.id);
      return p.id;
    },
    o = [one(0, 9, 0), one(6, 34, 0.75), one(20, 90, 0.9)];
  DF.us.push(...o);
  return o.sort(() => Math.random() - 0.5);
}
// скамейка: те, кого показали, но не взяли
function dfBench(t) {
  const L = (t.off || []).map(P).sort((a, b) => b.o - a.o),
    o = [],
    g = k => L.filter(p => PG[p.pos[0]] === k && !o.includes(p.id));
  [1, 2, 2, 2].forEach((n, k) =>
    o.push(
      ...g(k)
        .slice(0, n)
        .map(p => p.id)
    )
  );
  return o;
}
// команда компьютера: lv от 0 (слабая) до 3 (финалист)
function dfAi(t, lv) {
  const [a, b] = [
      [38, 95],
      [22, 60],
      [9, 36],
      [1, 20],
    ][lv],
    take = (pos, x, y) => {
      const U = new Set(DF.us),
        L = dfPool()
          [pos].filter(p => !U.has(p.id))
          .slice(x, y),
        K = L.filter(p => dfL1(t, p.id) > 0),
        Q = K.length && Math.random() < 0.3 + lv * 0.15 ? K : L,
        p = Q[(Math.random() * Q.length) | 0];
      DF.us.push(p.id);
      return p.id;
    };
  for (const s of dfOrd(t.f)) t.xi[s] = take(FORM[t.f][s][0], a, b);
  t.bn = ['GK', 'CB', 'LB', 'CM', 'DM', 'ST', 'RW'].map(p => take(p, b, b + 50));
}

// ----- начало
function dfOpen(md) {
  const nm = (Object.values(METAS).sort((a, b) => b.at - a.at)[0]?.nm || '').trim(),
    me = (SET.dfn && SET.dfn[0]) || nm.split(' ')[0] || 'Я',
    fr = (SET.dfn && SET.dfn[1]) || 'Друг';
  DF = {
    v: 1,
    md,
    st: 'set',
    t: [dfNew(me, 0), dfNew(fr, 1)].slice(0, md),
    us: [],
    tn: 0,
    of: null,
    sr: [0, 0, 0],
    cup: null,
    ln: 1,
  };
  dfWorld(me);
  DF.t.forEach((t, i) => dfTeam(i));
  G.u.club = DFI;
}
async function dfLoad() {
  const s = await DBX.get('drf').catch(() => null);
  if (!s || s.v !== 1 || s.st === 'set') return null;
  return s;
}
function dfResume(s) {
  DF = s;
  dfWorld(s.t[0].nm);
  // база могла измениться: игрок ищется по имени
  const by = new Map(),
    K = s.nmk || {};
  for (const p of G.pl) if (!p.gen) by.set(p.n + '|' + p.b, p.id);
  const fx = id =>
    id == null ? null : K[id] && P(id) && P(id).n + '|' + P(id).b === K[id] ? id : (by.get(K[id]) ?? null);
  for (const t of DF.t) for (const k of ['xi', 'bn', 'off']) if (t[k]) t[k] = t[k].map(fx);
  if (DF.of) DF.of = DF.of.map(fx);
  if (DF.t.some(t => t.xi.some((x, i) => x == null && DF.st !== 'pick')) || (DF.of && DF.of.includes(null)))
    return 0;
  DF.t.forEach((t, i) => dfTeam(i));
  G.u.club = DFI + (DF.st === 'pick' && dfDuo() ? DF.tn % 2 : 0);
  return 1;
}
function dfKeep() {
  const K = {};
  for (const t of DF.t)
    for (const id of [...t.xi, ...(t.bn || []), ...(t.off || [])])
      if (id != null) K[id] = P(id).n + '|' + P(id).b;
  for (const id of DF.of || []) K[id] = P(id).n + '|' + P(id).b;
  DF.nmk = K;
  dfSave();
}
function dfGo(s) {
  NAV = [
    { s: 'menu', a: {} },
    { s, a: {} },
  ];
  render();
}
const dfWhere = () =>
  DF.st === 'set'
    ? 'dfs'
    : DF.st === 'pick'
      ? 'dfp'
      : DF.st === 'res' && DF.rs
        ? 'dfr'
        : dfDuo()
          ? 'dfv'
          : 'dfc';

// ----- ход драфта
const dfWho = () => (dfDuo() ? DF.tn % 2 : 0),
  dfRnd = () => (dfDuo() ? DF.tn >> 1 : DF.tn),
  dfSlot = () => dfOrd(dfT(dfWho()).f)[dfRnd()];
function dfTurn() {
  if (dfRnd() >= DFN) return dfReady();
  G.u.club = DFI + dfWho();
  DF.of = dfOffer(dfT(dfWho()), dfSlot());
  dfKeep();
}
function dfReady() {
  DF.of = null;
  for (const t of DF.t) if (!t.ai) t.bn = dfBench(t);
  if (dfDuo()) DF.st = 'vs';
  else {
    // семь соперников: чем дальше, тем сильнее
    const N = DFB.slice()
      .sort(() => Math.random() - 0.5)
      .filter(b => cdist(b[2], dfT(0).c1) > 60);
    [0, 3, 1, 2, 2, 1, 3].forEach((lv, i) => {
      const b = N[i],
        t = {
          ...dfNew(b[0], 0, 1),
          ab: b[1],
          c1: b[2],
          c2: b[3],
          z: b[4],
          f: DFF[(Math.random() * DFF.length) | 0],
        };
      DF.t.push(t);
      dfAi(t, lv);
    });
    // сетка: мы против слабого, дальше соперник посильнее, в финале ждёт лучший
    DF.cup = {
      r: 0,
      m: [
        [
          [0, 1],
          [3, 4],
          [5, 2],
          [6, 7],
        ],
      ],
    };
    DF.st = 'cup';
  }
  DF.t.forEach((t, i) => dfTeam(i));
  G.u.club = DFI;
  dfKeep();
}

// ----- матч
function dfFx(a, b, r) {
  const q = Math.random();
  return (DF.f = G.fx.df =
    {
      id: 'df',
      df: 1,
      d: G.d,
      h: DFI + a,
      a: DFI + b,
      k: 'DF',
      r: r ?? 'F',
      n: 1,
      ko: 1,
      vn: r === 2 ? DFS[(Math.random() * 3) | 0] : DFS[(Math.random() * DFS.length) | 0],
      wx: { w: q < 0.13 ? 'rain' : '', t: r === 2 || q > 0.5 ? 'night' : q > 0.3 ? 'dusk' : 'day', c: 17 },
    });
}
const dfTac = (i, o) => {
  const t = dfT(i);
  return { ...(o || {}), xi: t.xi.slice(), sub: (t.bn || []).slice(), f: t.f };
};
function dfUser() {
  const t = newTac(dfC(0));
  G.u.tac = { ...t, ...dfTac(0), fl: 0, pf: 0 };
}
function dfPlay() {
  const f = DF.f;
  DF.t.forEach((t, i) => dfTeam(i));
  for (const t of DF.t) for (const id of t.xi.concat(t.bn || [])) P(id).fit = 100;
  G.u.club = f.h;
  dfUser();
  LDG.match(f);
}
// чужие матчи кубка считаются сразу: сила, случай, ничьи решают пенальти
function dfSim(a, b) {
  const d = dfPow(dfT(a)) - dfPow(dfT(b)),
    g = l => {
      let k = 0,
        p = Math.exp(-l),
        s = p,
        u = Math.random();
      while (u > s && k < 7) s += p *= l / ++k;
      return k;
    },
    x = g(1.45 * Math.exp(d * 0.09)),
    y = g(1.45 * Math.exp(-d * 0.09));
  if (x !== y) return [x, y];
  const w = Math.random() < 0.5 + d * 0.02;
  return [x, y, w ? 5 : 3, w ? 4 : 4].map((v, i) => (i === 2 && !w ? 3 : v));
}
const dfWin = (m, s) => ((s[0] - s[1] || s[2] - s[3]) > 0 ? m[0] : m[1]);
// серия вдвоём: до трёх побед. null, пока не кончилась
const DFTO = 3,
  dfSerW = () => (DF.sr[0] >= DFTO ? 0 : DF.sr[1] >= DFTO ? 1 : null),
  dfDots = i =>
    `<span class="df-dt" aria-label="Побед ${DF.sr[i]} из ${DFTO}">${Array.from({ length: DFTO }, (_, k) => `<i class="${k < DF.sr[i] ? 'on' : ''}"></i>`).join('')}</span>`;
// итог своего матча
function dfDone(f, r) {
  const s = [...r.s, ...(r.p || [])],
    best = +Object.entries(r.rat)
      .filter(([i]) => P(+i))
      .sort((x, y) => y[1] - x[1])[0][0],
    gl = [0, 1].map(i => r.ev.filter(e => e.t === 'g' && e.i === i).map(e => [e.p, e.m]));
  DF.rs = {
    s,
    best,
    br: r.rat[best],
    gl,
    st: r.st,
    w: (s[0] - s[1] || (s[2] || 0) - (s[3] || 0)) > 0 ? 0 : 1,
    a: [f.h - DFI, f.a - DFI],
  };
  if (DF.po) DF.rs.po = 1;
  else if (dfDuo()) {
    if (dfSerW() != null) DF.sr = [0, 0, 0];
    DF.sr[DF.rs.w]++;
    // серию выиграли: общий счёт хранится вместе с настройками и новые драфты его не сбрасывают
    if (dfSerW() != null) {
      SET.dfh = [0, 1].map(i => ((SET.dfh || [])[i] || 0) + (i === DF.rs.w ? 1 : 0));
      saveSet();
    }
  } else {
    const c = DF.cup,
      M = c.m[c.r];
    M[0] = [M[0][0], M[0][1], s];
    for (let i = 1; i < M.length; i++) M[i] = [M[i][0], M[i][1], dfSim(M[i][0], M[i][1])];
    const W = M.map(m => dfWin(m, m[2]));
    if (DF.rs.w === 1) c.out = 1;
    else if (M.length === 1) {
      c.won = 1;
      SET.dfw = (SET.dfw || 0) + 1;
      saveSet();
    } else {
      c.m.push([]);
      for (let i = 0; i < W.length; i += 2) c.m[c.r + 1].push([W[i], W[i + 1]]);
      c.r++;
    }
  }
  DF.st = 'res';
  DF.f = null;
  delete G.fx.df;
  dfKeep();
}

// ---------- экраны ----------
for (const s of ['df', 'dfs', 'dfp', 'dfv', 'dfc', 'dfr', 'dfw']) UN.add(s);
const dfFull = (cls, h) => uFull('df ' + cls, h),
  dfTop = (t, r = '') =>
    `<header class="df-h"><button class="df-x" data-a="dfX" aria-label="Закрыть">${uSv('<path d="M6 6l12 12M18 6 6 18"/>', 2.4)}</button><b class="wd">${t}</b><span class="u-sp"></span>${r}</header>`,
  dfShirt = (t, w = 200) => `<img alt="" src="${fmIcon(fmKit(dfFt(t).split('|')[0], t), w, 7)}">`,
  dfNum = x => Math.round(x),
  dfTier = p => (p.o >= 86 ? 'z1' : p.o >= 82 ? 'z2' : 'z3'),
  dfFace = (p, t, w = 96) =>
    `<img alt="" ${bustLazy(p, 's', { c: NTVC[DFI + DF.t.indexOf(t)], w, gk: p.pos[0] === 'GK' })}>`;
// карточка игрока. lk: связи с командой
function dfCard(p, t, o = {}) {
  const lk = o.lk || 0,
    c = C(p.c);
  return `<button class="df-c ${dfTier(p)} ${o.cl || ''}" ${o.a ? `data-a="${o.a}"` : ''} style="--i:${o.i || 0}"><i class="df-f"></i><span class="df-o"><b class="wd">${p.o}</b><em>${PN[p.pos[0]]}</em>${c ? badge(c) : ''}${flag(p.nat)}</span><img class="df-m" alt="" ${bustLazy(p, 'm', { c: NTVC[DFI + DF.t.indexOf(t)], w: 420, kw: 420, gk: p.pos[0] === 'GK' })}><span class="df-n"><b class="wd" style="${uFit(sn(p), TN(8, 13.5), TN(0.95, 1.5))}">${esc(sn(p))}</b>${lk ? `<small>${'●'.repeat(Math.min(5, lk))} ${plural(lk, 'связь', 'связи', 'связей')}</small>` : '<small>&nbsp;</small>'}</span></button>`;
}
// поле с расстановкой. o.on: место, которое выбираем
function dfPitch(t, o = {}) {
  const F = FORM[t.f],
    xy = F.map(s => [50 + (s[2] - 0.5) * 92, 94 - s[1] * 104]),
    ln = [];
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < i; j++) {
      const a = t.xi[i],
        b = t.xi[j];
      if (a == null || b == null) continue;
      const k = dfLk(P(a), P(b)),
        d = Math.hypot(F[i][1] - F[j][1], F[i][2] - F[j][2]);
      if (k && d < 0.48)
        ln.push(
          `<line x1="${xy[i][0]}" y1="${xy[i][1]}" x2="${xy[j][0]}" y2="${xy[j][1]}" class="k${Math.min(3, k)}"/>`
        );
    }
  return `<div class="df-pt"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2h96v96H2zM2 50h96M28 98V84h44v14M28 2v14h44V2"/><ellipse cx="50" cy="50" rx="13" ry="10"/>${ln.join('')}</svg>${F.map(
    (s, i) => {
      const p = t.xi[i] != null && P(t.xi[i]);
      return `<span class="df-s ${p ? 'in ' + dfTier(p) : ''} ${o.on === i ? 'on' : ''} ${o.nw === i ? 'nw' : ''}" style="left:${xy[i][0]}%;top:${xy[i][1]}%"><i>${p ? dfFace(p, t) : PN[s[0]]}</i>${p ? `<b class="ell">${esc(sn(p))}</b>` : ''}</span>`;
    }
  ).join('')}</div>`;
}
const dfRing = (v, n, t) => `<span class="df-q"><b class="wd">${v}</b><small>${n}</small>${t || ''}</span>`;

// ----- вход: один или вдвоём
SCR.df = () => {
  const s = DF && DF.sv,
    w = SET.dfw || 0,
    T = ['ST', 'RW', 'AM'].map((k, i) => dfPool()[k][[1, 0, 2][i]]);
  return dfFull(
    'df-0',
    `${dfTop('Драфт', w ? `<span class="df-w">${uSv('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8"/>', 1.8)}${w}</span>` : '')}<div class="df-b"><h1 class="wd">Собери команду мечты</h1>${s ? `<button class="df-g pri" data-a="dfCo"><b class="wd">Продолжить</b><small>${s.md === 2 ? `${esc(s.t[0].nm)} и ${esc(s.t[1].nm)}` : 'Кубок'}</small></button>` : ''}<button class="df-g ${s ? '' : 'pri'}" data-a="dfMd:1"><b class="wd">Один</b><small>Кубок на 8 команд</small></button><button class="df-g" data-a="dfMd:2"><b class="wd">Вдвоём</b><small>Против друга на этом планшете</small></button></div><div class="df-fan">${T.map((p, i) => dfCard(p, DF.t[0], { i })).join('')}</div>`
  );
};
// ----- имена, цвет, расстановка
SCR.dfs = () =>
  dfFull(
    'df-1 ' + (dfDuo() ? 'duo' : 'one'),
    `${dfTop(dfDuo() ? 'Кто играет' : 'Ваша команда')}<div class="df-ts">${DF.t
      .map(
        (t, i) =>
          `<section style="--c1:${t.c1};--ci:${ink(t.c1)}"><div class="df-k"><button data-a="dfZ:${i}" aria-label="Другая форма">${dfShirt(t, 260)}</button></div><div class="df-e"><input type="text" maxlength="12" value="${esc(t.nm)}" data-i="dfNm:${i}" aria-label="Имя"><div class="df-cl">${DFC.map(
            (c, k) =>
              `<button data-a="dfCl:${i}:${k}" class="${c[0] === t.c1 ? 'on' : ''}" style="background:${c[0]}" aria-label="Цвет ${k + 1}"></button>`
          ).join(
            ''
          )}</div><div class="df-fm">${DFF.map(f => `<button data-a="dfFm:${i}:${f}" class="${f === t.f ? 'on' : ''}">${f}</button>`).join('')}</div></div></section>`
      )
      .join(
        ''
      )}</div><footer class="df-ft"><button class="df-go" data-a="dfSt">Начать драфт</button></footer>`
  );
// ----- выбор из трёх
SCR.dfp = a => {
  const w = dfWho(),
    t = dfT(w),
    r = dfRnd(),
    sl = dfSlot(),
    o = dfDuo() && dfT(1 - w),
    n = t.xi.filter(x => x != null).length;
  return dfFull(
    'df-2',
    `${dfTop(dfDuo() ? `Выбирает ${esc(t.nm)}` : `Кто ${DFQ[FORM[t.f][sl][0]] || 'сюда'}?`, `<span class="df-d">${Array.from({ length: DFN }, (_, i) => `<i class="${i < r ? 'ok' : i === r ? 'on' : ''}"></i>`).join('')}</span>`)}<div class="df-l">${dfPitch(t, { on: sl, nw: a.nw })}<div class="df-r">${dfRing(n ? dfNum(dfPow(t)) : '–', 'сила')}${dfRing(n > 1 ? dfSyn(t) + '%' : '–', 'связи')}${o ? dfRing(o.xi.some(x => x != null) ? dfNum(dfPow(o)) : '–', esc(o.nm)) : ''}</div></div><div class="df-cs" data-k="${DF.tn}">${DF.of.map((id, i) => dfCard(P(id), t, { a: 'dfP:' + i, i, cl: 'fly', lk: dfL1(t, id) })).join('')}</div>`
  );
};
const DFQ = {
  GK: 'в ворота',
  CB: 'в центр защиты',
  LB: 'на левый край защиты',
  RB: 'на правый край защиты',
  DM: 'в опорную зону',
  CM: 'в центр поля',
  AM: 'под нападающего',
  LW: 'на левый край',
  RW: 'на правый край',
  ST: 'в нападение',
};
SCR.dfp.after = () => {
  // карточки следующего хода рисуются заранее
  setTimeout(() => cur().s === 'dfp' && dfWarm(), 900);
  if (dfDuo() && dfRnd() === DFN - 2) setTimeout(cvSmWarm, 1500);
};
async function dfWarm() {
  for (const id of DF.of || [])
    if (cur().s === 'dfp' && P(id))
      await OBH.need(P(id), 's', 4000, dfC(dfWho()), { gk: P(id).pos[0] === 'GK' }).catch(() => 0);
}
// ----- две команды лицом к лицу
function dfLine(t, sd) {
  const F = FORM[t.f];
  return F.map((s, i) => {
    const p = P(t.xi[i]),
      x = 3 + s[1] * 51,
      y = 50 + (s[2] - 0.5) * 84;
    return `<span class="df-s in ${dfTier(p)}" style="left:${sd ? 100 - x : x}%;top:${sd ? 100 - y : y}%;--i:${i}"><i>${dfFace(p, t, 80)}</i><b class="ell">${esc(sn(p))}</b></span>`;
  }).join('');
}
SCR.dfv = a => {
  const f = DF.f || (dfDuo() ? dfFx(0, 1) : dfFx(...dfMine(), DF.cup.r)),
    T = [dfT(f.h - DFI), dfT(f.a - DFI)],
    sr = dfSerW() == null ? DF.sr[0] + DF.sr[1] : 0;
  return dfFull(
    'df-3',
    `${dfTop(dfDuo() ? (sr ? `Матч ${sr + 1}, серия до трёх побед` : 'Серия до трёх побед') : DFR[f.r], `<button class="df-tg" data-a="dfLn">${['Короткий матч', 'Обычный матч', 'Длинный матч'][DF.ln]}</button>`)}<div class="df-vs">${T.map(
      (t, i) =>
        `<div class="df-vt s${i}"><span>${dfShirt(t, 120)}</span><div><b class="wd" style="${uFit(t.nm, TN(11, 20), TN(1.2, 2.3))}">${esc(t.nm)}</b>${dfDuo() ? dfDots(i) : ''}</div>${dfRing(dfNum(dfPow(t)), 'сила')}${dfRing(dfSyn(t) + '%', 'связи')}</div>`
    ).join(
      ''
    )}</div><div class="df-fl"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1h98v58H1zM50 1v58M1 14h14v32H1M99 14H85v32h14"/><ellipse cx="50" cy="30" rx="8" ry="9"/></svg>${dfLine(T[0], 0)}${dfLine(T[1], 1)}</div><footer class="df-ft">${dfDuo() ? '<button class="df-g2" data-a="dfPo">Только пенальти</button>' : ''}<button class="df-go" data-a="dfPl">${a && a.again ? 'Реванш' : 'На поле'}</button></footer>`
  );
};
const dfMine = () => DF.cup.m[DF.cup.r][0].slice(0, 2);
// ----- сетка кубка
SCR.dfc = () => {
  const c = DF.cup,
    row = (i, s, k, w) => {
      const t = i == null ? null : dfT(i);
      return `<span class="${i === 0 ? 'me' : ''} ${w === false ? 'lo' : ''}">${t ? badge(dfC(i)) : '<i class="df-em"></i>'}<b class="ell">${t ? esc(t.nm) : ''}</b><em class="wd">${s ? s[k] + (s.length > 2 ? `<sup>${s[k + 2]}</sup>` : '') : ''}</em></span>`;
    },
    col = r =>
      `<div class="df-cr"><small>${DFR[r]}</small><div>${Array.from({ length: [4, 2, 1][r] }, (_, j) => {
        const m = (c.m[r] || [])[j],
          w = m && m[2] && dfWin(m, m[2]);
        return `<div class="df-cm ${m && m[0] === 0 && !m[2] ? 'nx' : ''}">${row(m ? m[0] : null, m && m[2], 0, m && m[2] ? w === m[0] : undefined)}${row(m ? m[1] : null, m && m[2], 1, m && m[2] ? w === m[1] : undefined)}</div>`;
      }).join('')}</div></div>`;
  return dfFull(
    'df-4',
    `${dfTop(c.won ? 'Кубок ваш' : c.out ? 'Кубок окончен' : 'Кубок')}<div class="df-br">${[0, 1, 2].map(col).join('')}</div><footer class="df-ft">${c.won || c.out ? '<button class="df-go" data-a="dfAg">Новый драфт</button>' : `<button class="df-go" data-a="dfNx">${DFR[c.r]}</button>`}</footer>`
  );
};
// ----- итог матча
SCR.dfr = () => {
  const r = DF.rs,
    T = r.a.map(dfT),
    p = P(r.best),
    bt = T.find(t => t.xi.includes(r.best) || (t.bn || []).includes(r.best)) || T[r.w],
    c = DF.cup,
    won = c && c.won,
    sw = dfDuo() && !r.po ? dfSerW() : null,
    L = i => {
      const m = new Map();
      for (const [id, mi] of r.gl[i]) m.set(id, [...(m.get(id) || []), mi + '′']);
      return [...m]
        .slice(0, 5)
        .map(([id, q]) => `<p>${esc(P(id) ? sn(P(id)) : '')} <i>${q.join(', ')}</i></p>`)
        .join('');
    };
  return dfFull(
    'df-5 w' + r.w,
    `${won || dfDuo() ? '<canvas id="cf"></canvas>' : ''}${dfTop(r.po ? `По пенальти сильнее «${esc(T[r.w].nm)}»` : dfDuo() ? (sw != null ? `Серию выиграл «${esc(T[sw].nm)}»` : `${esc(T[r.w].nm)} победил`) : won ? 'Кубок ваш!' : r.w ? 'Вылет' : DFR[c.r] === 'Финал' && !won ? 'Вы в финале' : 'Победа', dfDuo() && SET.dfh ? `<span class="df-w">Выиграно серий ${SET.dfh[0]}:${SET.dfh[1]}</span>` : '')}<div class="df-sc">${[
      0, 1,
    ]
      .map(
        i =>
          `<div class="df-si s${i}"><span>${dfShirt(T[i], 150)}</span><b class="wd" style="${uFit(T[i].nm, TN(9, 15), TN(1.1, 1.8))}">${esc(T[i].nm)}</b>${dfDuo() && !r.po ? dfDots(r.a[i]) : ''}${L(i)}</div>`
      )
      .join(
        `<div class="df-sm"><b class="wd">${r.po ? `${r.s[2]}:${r.s[3]}` : `${r.s[0]}:${r.s[1]}`}</b>${r.po ? '<small>пенальти</small>' : r.s.length > 2 ? `<small>пенальти ${r.s[2]}:${r.s[3]}</small>` : ''}</div>`
      )}</div><div class="df-bp">${dfCard(p, bt, { cl: 'bp' })}<span><small>Лучший игрок</small><b class="wd">${uR1c(r.br)}</b></span></div><footer class="df-ft">${
      dfDuo()
        ? r.po
          ? '<button class="df-go" data-a="dfPo">Ещё раз</button><button class="df-g2" data-a="dfRe">К матчу</button>'
          : `<button class="df-go" data-a="dfRe">${sw != null ? 'Новая серия' : 'Следующий матч'}</button><button class="df-g2" data-a="dfAg">Новый драфт</button>`
        : `<button class="df-go" data-a="dfTo">${won || c.out ? 'Сетка кубка' : 'Дальше'}</button>${won || c.out ? '<button class="df-g2" data-a="dfAg">Новый драфт</button>' : ''}`
    }</footer>`
  );
};
SCR.dfr.after = () => {
  const c = $('#cf');
  if (c) confetti(c, [dfT(DF.rs.a[DF.rs.w]).c1, dfT(DF.rs.a[DF.rs.w]).c2, '#F4D06F', '#FFFFFF']);
};

// ---------- кнопки ----------
Object.assign(ACT, {
  async dfIn() {
    const s = await dfLoad();
    dfOpen(1);
    DF.sv = s;
    dfGo('df');
  },
  dfMd(md) {
    dfOpen(+md);
    dfGo('dfs');
  },
  dfCo() {
    const s = DF.sv;
    if (!s || !dfResume(s)) {
      toast('Прошлый драфт не открылся. Начните новый.');
      DBX.del('drf').catch(() => 0);
      dfOpen(1);
      return dfGo('df');
    }
    dfGo(dfWhere());
  },
  dfX() {
    G = null;
    DF = null;
    DFX = null;
    for (const k in NTVC) if (NTVC[k].df) delete NTVC[k];
    NAV = [{ s: 'menu', a: {} }];
    applyTheme();
    render();
  },
  dfCl(i, k) {
    const t = dfT(+i);
    [t.c1, t.c2] = DFC[+k];
    // у друзей разные цвета
    const o = dfDuo() && dfT(1 - i);
    if (o && o.c1 === t.c1) [o.c1, o.c2] = DFC[(+k + 1) % DFC.length];
    DF.t.forEach((t, j) => dfTeam(j));
    render(1);
  },
  dfZ(i) {
    const t = dfT(+i);
    t.z = DFZ[(DFZ.indexOf(t.z) + 1) % DFZ.length];
    dfTeam(+i);
    render(1);
  },
  dfFm(i, f) {
    dfT(+i).f = f;
    render(1);
  },
  dfSt() {
    DF.t.forEach((t, i) => {
      t.nm = t.nm.trim() || ['Я', 'Друг'][i];
      t.ab = dfAb(t.nm);
      dfTeam(i);
    });
    if (dfDuo() && dfT(0).nm === dfT(1).nm) dfT(1).nm += ' 2';
    SET.dfn = [dfT(0).nm, dfDuo() ? dfT(1).nm : (SET.dfn || [])[1]];
    saveSet();
    DF.st = 'pick';
    DF.tn = 0;
    dfTurn();
    dfGo('dfp');
  },
  dfP(i) {
    if (DF.bz || cur().s !== 'dfp') return;
    DF.bz = 1;
    const t = dfT(dfWho()),
      sl = dfSlot(),
      id = DF.of[+i],
      E = [...document.querySelectorAll('.df-cs .df-c')],
      e = E[+i],
      to = $('.df-s.on');
    SFX.tick && SFX.tick();
    E.forEach((x, j) => x.classList.add(j === +i ? 'yes' : 'no'));
    // карточка летит на своё место на поле
    if (e && to) {
      const a = e.getBoundingClientRect(),
        b = to.getBoundingClientRect();
      e.style.setProperty('--tx', b.left + b.width / 2 - a.left - a.width / 2 + 'px');
      e.style.setProperty('--ty', b.top + b.height / 2 - a.top - a.height / 2 + 'px');
    }
    setTimeout(() => {
      DF.bz = 0;
      if (!DF || cur().s !== 'dfp') return;
      t.xi[sl] = id;
      (t.off = t.off || []).push(...DF.of.filter(x => x !== id));
      DF.tn++;
      dfTeam(DF.t.indexOf(t));
      const mine = dfDuo() ? null : sl;
      dfTurn();
      if (DF.st !== 'pick') return dfGo(dfWhere());
      NAV[NAV.length - 1] = { s: 'dfp', a: { nw: mine } };
      render(1);
    }, 620);
  },
  dfLn() {
    DF.ln = (DF.ln + 1) % 3;
    render(1);
  },
  dfPl() {
    DF.po = 0;
    dfPlay();
  },
  // без матча: сразу серия пенальти
  dfPo() {
    DF.st = 'vs';
    DF.f = dfFx(0, 1);
    DF.po = 1;
    dfPlay();
  },
  dfNx() {
    DF.f = null;
    dfGo('dfv');
  },
  dfTo() {
    DF.st = 'cup';
    dfKeep();
    dfGo('dfc');
  },
  dfRe() {
    if (dfSerW() != null && !DF.rs.po) DF.sr = [0, 0, 0];
    DF.st = 'vs';
    DF.po = 0;
    DF.f = null;
    dfGo('dfv');
  },
  dfAg() {
    const o = DF;
    dfOpen(o.md);
    DF.t.forEach((t, i) =>
      Object.assign(t, {
        nm: o.t[i].nm,
        ab: o.t[i].ab,
        c1: o.t[i].c1,
        c2: o.t[i].c2,
        z: o.t[i].z,
        f: o.t[i].f,
      })
    );
    // новый драфт посреди серии её не сбрасывает
    DF.sr = o.sr && Math.max(o.sr[0], o.sr[1]) < DFTO ? o.sr : [0, 0, 0];
    DF.ln = o.ln;
    DF.t.forEach((t, i) => dfTeam(i));
    DBX.del('drf').catch(() => 0);
    dfGo('dfs');
  },
});
ACT.dfNm = (i, v) => {
  if (DF && dfT(+i)) dfT(+i).nm = v;
};

// ---------- вдвоём: у каждого своя сторона экрана ----------
// манера: назад, ровно, вперёд. Рывок: восемь минут больше атак, силы уходят, потом пауза. Замена: из трёх самых усталых
const DFM = [
    ['Назад', { mnt: 2, lin: 1 }, -0.07, 0.11],
    ['Ровно', { mnt: 3, lin: 2 }, 0, 0],
    ['Вперёд', { mnt: 4, lin: 3 }, 0.1, -0.09],
  ],
  DFW = { s: ['', ''], t: 0 };
function dfArm(m) {
  m.duo = dfDuo() ? 1 : 0;
  m.dfs = [0, 1].map(() => ({ m: 1, up: -1, cd: 0, sb: 0 }));
  if (!m.duo) return;
  m.usr = -1;
  // решают люди: компьютер только заменит травмированного и выпустит свежего, если про скамейку забыли
  m.coach = function () {
    this.swap(false);
  };
  m.swWho = function (i) {
    return this.min > 74 && this.half === 2 && !this.sub[i].some(s => !s.au) ? 1 : 0;
  };
  m.swHt = () => {};
  for (const t of m.T) Object.assign(t, { ru: null, or: null, bm: null });
}
{
  const mk = Match.prototype.mk,
    e = PLN.edge;
  // связи прибавляют игроку на поле
  Match.prototype.mk = function (i, s, id) {
    const a = mk.call(this, i, s, id);
    if (G.df && this.ci[i] >= DFI && DF && DF.t[this.ci[i] - DFI]) {
      a.d += dfBon(dfT(this.ci[i] - DFI), id);
      this.skill(a);
    }
    return a;
  };
  PLN.edge = function (m) {
    e.call(PLN, m);
    if (!m.duo || !m.pl) return;
    m.dfs.forEach((s, i) => {
      const [, , a, d] = DFM[s.m];
      m.pl.e[i] += a + (s.up > m.min ? 0.16 : 0);
      m.pl.e[1 - i] -= d;
    });
  };
}
const dfMin = (m, x) => Math.max(0, Math.ceil(x - m.min));
function dfSide(m, i) {
  const s = m.dfs[i],
    t = dfT(m.ci[i] - DFI),
    up = s.up > m.min,
    w = dfMin(m, up ? s.up : s.cd);
  if (s.sb) {
    const L = m
      .team(i)
      .filter(a => a.pos !== 'GK' && m.bench(a) != null)
      .sort((a, b) => a.en - b.en)
      .slice(0, 3);
    return `<b class="wd">Кого меняем?</b>${L.map(a => {
      const p = P(m.bench(a));
      return `<button class="dw-s" data-a="dfSb:${i}:${a.s}"><span class="ell">${esc(a.nm)}</span><i><u style="width:${Math.round(a.en)}%"></u></i><span class="ell">${esc(sn(p))} ${p.o}</span></button>`;
    }).join('')}<button class="dw-c" data-a="dfSb:${i}:x">Отмена</button>`;
  }
  return `<b class="wd ell">${esc(t.nm)}</b><div class="dw-m">${DFM.map((x, k) => `<button data-a="dfMn:${i}:${k}" class="${s.m === k ? 'on' : ''}">${x[0]}</button>`).join('')}</div><div class="dw-b"><button data-a="dfUp:${i}" class="${up ? 'go' : w ? 'of' : ''}"><b>Рывок</b>${w ? `<small>${w}′</small>` : ''}</button><button data-a="dfSb:${i}:o" class="${m.subsLeft[i] ? '' : 'of'}"><b>Замена</b><small>${m.subsLeft[i]}</small></button></div>`;
}
function dfWid(m) {
  if (!m.duo || !$('#ov')) return;
  // построение, повтор и радость после гола смотрят без кнопок
  const p3 = window.POLE3,
    hd = m.po || $('#gl .gb') || (!MV.ov && p3 && p3.is3() && (!p3.ready || p3.hold() || p3.pn));
  for (const i of [0, 1]) {
    let e = $('#dfw' + i);
    if (!e) {
      e = document.createElement('div');
      e.id = 'dfw' + i;
      e.className = 'dfw s' + i;
      const k = MV.v ? MV.v.k[i].c : dfT(i).c1;
      e.style.cssText = `--kc:${k};--ki:${ink(k)}`;
      $('#ov').insertAdjacentElement('afterend', e);
      DFW.s[i] = '';
    }
    e.classList.toggle('hd', !!hd);
    const h = dfSide(m, i);
    if (h !== DFW.s[i]) e.innerHTML = DFW.s[i] = h;
  }
}
Object.assign(ACT, {
  dfMn(i, k) {
    const m = MV.m;
    if (!m || !m.duo) return;
    m.dfs[i].m = +k;
    Object.assign(m.T[i], DFM[k][1]);
    if (m.pl) PLN.edge(m);
    dfWid(m);
  },
  dfUp(i) {
    const m = MV.m,
      s = m && m.duo && m.dfs[i];
    if (!s || s.cd > m.min || m.over) return;
    s.up = m.min + 8;
    s.cd = m.min + 26;
    for (const a of m.team(+i)) a.en = Math.max(20, a.en - 4);
    Object.assign(m.T[i], { prs: 3, tmp: 3 });
    if (m.pl) PLN.edge(m);
    SFX.tick && SFX.tick();
    dfWid(m);
  },
  dfSb(i, s) {
    const m = MV.m;
    if (!m || !m.duo || m.over) return;
    const q = m.dfs[i];
    if (s === 'o') q.sb = m.subsLeft[i] > 0 ? 1 : 0;
    else if (s === 'x') q.sb = 0;
    else {
      const a = m.team(+i).find(a => a.s === +s),
        b = a && m.bench(a);
      if (b != null) m.doSub(+i, +s, b);
      q.sb = 0;
    }
    dfWid(m);
  },
  dfOut() {
    ask('Закончить матч?', 'Результат не засчитается.', 'Закончить', () => {
      dfStop();
      DF.f = null;
      dfGo(dfDuo() ? 'dfv' : 'dfc');
    });
  },
});
function dfStop() {
  MV.paused = true;
  cancelAnimationFrame(MV.raf);
  MV.raf = 0;
  clearTimeout(MV.gt);
  MV.freeV();
  Object.assign(MV, { m: null, done: 0, ov: 0 });
  TX = null;
  SFX.off();
}

// ---------- подключение ----------
{
  const st = MV.start,
    lp = MV.loop,
    gl = MV.goal,
    bk = MV.brk,
    pn = MV.panel,
    fi = MV.fin,
    tac = tacOf,
    sv = saveGame,
    kn = kName,
    rn = rName,
    vn = venue,
    mo = MO.on,
    my = f => G && G.df && f && f.df;
  let t0 = 0;
  tacOf = ci => {
    const t = tac(ci);
    if (!G.df || !NTVC[ci] || !NTVC[ci].df) return t;
    return ci === G.u.club ? t : dfTac(ci - DFI, t);
  };
  saveGame = s => (G && G.df ? Promise.resolve(1) : sv(s));
  kName = k => (k === 'DF' ? 'Драфт' : kn(k));
  rName = f => (f && f.df ? DFR[f.r] || '' : rn(f));
  venue = f => (f && f.df ? f.vn : vn(f));
  // «Только моменты» вдвоём не годится: оба должны видеть игру
  MO.on = function () {
    return MV.m && MV.m.duo ? false : mo.apply(this, arguments);
  };
  MV.start = function (f) {
    const ln = SET.len;
    if (my(f)) SET.len = [0.55, 0.9, 1.4][DF.ln];
    try {
      const r = st.apply(this, arguments);
      if (my(f)) dfArm(this.m);
      if (my(f) && DF.po) dfPens(this.m);
      return r;
    } finally {
      SET.len = ln;
    }
  };
  // сцену построения пропускаем: команды уже у центра, бьют сразу, как загрузится поле
  const dfPens = m => {
    m.po = 1;
    if (window.POLE3) POLE3.lined = 1;
  };
  MV.loop = function (t) {
    const m = this.m;
    if (m && m.po && !m.over && this.v && cur().s === 'match') {
      const p3 = window.POLE3,
        w = p3 && p3.want && p3.want() && !p3.err;
      if (!w || (p3.ready && p3.is3())) {
        m.pk();
        m.fin();
        this.done = 1;
        return this.end();
      }
      this.paused = true;
      lp.call(this, t);
      return;
    }
    if (m && m.duo) {
      if (SET.spd > 2) SET.spd = 1;
      // рывок кончился: темп обычный
      m.dfs.forEach((s, i) => {
        if (s.up > 0 && s.up <= m.min) {
          s.up = -1;
          Object.assign(m.T[i], { prs: 2, tmp: 2 });
          if (m.pl) PLN.edge(m);
        }
      });
    }
    lp.call(this, t);
    if (this.m && this.m.duo && t - t0 > 250) {
      t0 = t;
      dfWid(this.m);
    }
  };
  // вдвоём радуемся любому голу
  MV.goal = function (i) {
    const m = this.m;
    if (!m || !m.duo) return gl.apply(this, arguments);
    const u = m.usr;
    m.usr = i;
    try {
      return gl.apply(this, arguments);
    } finally {
      m.usr = u;
    }
  };
  const ov = (t, b) => {
    const m = MV.m;
    $('#ov').innerHTML =
      `<div class="df-ov"><h2 class="wd">${t}</h2><b class="wd df-os">${m.s[0]}:${m.s[1]}</b><div class="df-oc">${uMvS()}</div><div class="df-ob">${b}</div></div>`;
  };
  MV.brk = function () {
    const m = this.m;
    if (!m.duo) return bk.call(this);
    SFX.whistle(2);
    SFX.lvl(0.05);
    this.ov = 'brk';
    this.paused = true;
    ov(
      { ht: 'Перерыв', et: 'Дополнительное время', e2: 'Ещё 15 минут' }[m.brk] || 'Перерыв',
      '<button class="df-go" data-a="mvN">Играть дальше</button>'
    );
  };
  MV.panel = function (k) {
    const m = this.m;
    if (!m || !m.duo) return pn.call(this, k);
    this.ov = k;
    this.paused = true;
    ov(
      'Пауза',
      '<button class="df-go" data-a="mvR">Играть дальше</button><button class="df-g2" data-a="dfOut">Закончить</button>'
    );
  };
  MV.fin = function () {
    if (!this.m || !this.f || !this.f.df) return fi.call(this);
    const m = this.m,
      f = this.f;
    this.freeV();
    Object.assign(this, { m: null, done: 0, ov: 0 });
    TX = null;
    SFX.off();
    document.querySelectorAll('.dfw').forEach(e => e.remove());
    dfDone(f, m.res);
    dfGo('dfr');
  };
  const rd = render,
    b0 = back;
  render = keep => {
    // ушли в главное меню любым путём: мир драфта больше не нужен
    if (G && G.df && NAV.length && NAV[NAV.length - 1].s === 'menu') {
      G = null;
      DF = null;
      applyTheme();
    }
    rd(keep);
  };
  back = () => {
    const s = cur().s;
    if (!$('.modal') && /^df/.test(s)) {
      if (s === 'dfs') dfGo('df');
      else ACT.dfX();
      return true;
    }
    if (!$('.modal') && s === 'match' && MV.m && MV.m.duo && MV.ov) return (ACT.mvR(), true);
    return b0();
  };
  // в главном меню новая строка
  const mn = SCR.menu,
    af = mn.after;
  SCR.menu = x =>
    mn(x).replace(
      /(<button class="u-rw[^"]*" data-a="go:chal">)/,
      '<button class="u-rw" data-a="dfIn"><b class="wd">Драфт</b></button>$1'
    );
  SCR.menu.after = af;
}
