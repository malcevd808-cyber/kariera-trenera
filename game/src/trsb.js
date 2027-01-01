'use strict';
// ---------- тренер сборной: приглашение, 23 игрока, свои матчи в паузах, летний турнир, цель и доверие ----------
// Как устроено. Сборные живут в G.sb (sborn.js). На время матча сборная становится «клубом» с номером 9000+ в NTVC (в G.clubs и в сохранение
// он не попадает), а G.u подменяется копией с этим клубом, своей тактикой и доверием федерации: ncIn(). После матча всё возвращается: ncOut().
// Режим держится только на экранах матча (NCS), остальные страницы видят обычный клуб. Перед сохранением режим выключается на мгновение.
// G.sb.my: { c сборная, s день начала, tac, conf доверие, fans, sq выбранные игроки, g цель, m [победы, ничьи, поражения], h матчи, r последний
//   сыгранный матч для ntPlay, n матчей и p очков с постановки цели }. G.sb.of { L [сборные], x до какого дня }, od когда ждать приглашений,
// no не звать, mh прошлые сборные, tr трофеи, wn победа, которую ещё не показали
let NCF = null, // матч сборной, который идёт сейчас
  NCU = null, // настоящий G.u
  NCN_ = null, // клубные номера игроков
  NCD = 0; // идёт запись матча, который играл сам тренер
const NCS = new Set('pre tkb tkf tac match post rsh intro press dym look pro'.split(' ')),
  NCST = { R32: 2, R16: 3, QF: 4, SF: 5, F: 6 },
  NCI = Object.keys(NTF),
  ncI = c => 9000 + NCI.indexOf(c),
  ncMy = () => (G && G.sb && G.sb.my && !G.ch ? G.sb.my : null);

// ----- команда на один матч
// игрок, которого нет в базе: номера 900000+, одни и те же у одной страны
function ncFake(c, j, g) {
  const id = 900000 + NCI.indexOf(c) * 40 + j;
  if (NTVP[id]) return id;
  const s = seeded(hash('сб' + c + j)),
    R = (a, b) => a + Math.floor(s() * (b - a + 1)),
    X = n => DB.players.filter(x => x[3] === n && / /.test(x[1]) && / /.test(x[2] || '')),
    L0 = X(c),
    L =
      L0.length > 11 ? L0 : X(NCN[c] || { CAF: 'NGA', AFC: 'KSA', CSA: 'COL', CNA: 'COL' }[NTF[c]] || 'CRO'),
    a = L[R(0, L.length - 1)],
    b = L[R(0, L.length - 1)],
    nm = (x, y) => x.split(' ')[0] + ' ' + y.split(' ').slice(-1)[0],
    pos = [
      ['GK'],
      [['CB'], ['RB'], ['LB'], ['CB']][j % 4],
      [['CM'], ['DM'], ['CM'], ['AM']][j % 4],
      [['ST'], ['RW'], ['LW'], ['ST']][j % 4],
    ][g],
    o = clamp((NTB[c] || 62) + R(-3, 2), 48, 78),
    bd = G.d - R(21 * 365, 32 * 365),
    p = {
      id,
      n: nm(a[1], b[1]),
      ru: nm(a[2], b[2]),
      nat: c,
      b: bd,
      pos,
      o,
      of: o,
      pt: o,
      ht: g ? R(172, 190) : R(185, 196),
      ft: pos[0][0] === 'L' ? 'L' : 'R',
      no: 0,
      c: null,
      ctr: G.d + 300,
      w: 0,
      at: mkAttrs(o, pos[0], hash(c + j), ageOf({ b: bd }, G.d)),
      mor: 68,
      fit: 100,
      fd: G.d,
      shp: 65,
      fm: 0,
      s: [0, 0, 0, 0, 0, 0, 0, 0, 0],
      h: [],
      gen: 1,
    };
  NTVP[id] = p;
  return id;
}
function ncFill(c, sq) {
  const o = sq.filter(i => P(i)),
    n = g => o.filter(i => PG[P(i).pos[0]] === g && avail0(P(i))).length;
  let j = 0;
  [2, 6, 6, 4].forEach((k, g) => {
    for (let x = n(g); x < k; x++) o.push(ncFake(c, j++, g));
    j = (g + 1) * 10;
  });
  return o;
}
const avail0 = p => !(p.inj && p.inj.u > G.d);
function ncFt(c) {
  return (NCK[c] || 'D3141E w|w D3141E')
    .split('|')
    .map(s => {
      const [a, b, ...r] = s.split(' ');
      return r.length ? s : `${a} s O:r.${b} C:${b} H:${a} G:${a},${b} N:${b}`;
    })
    .join('|');
}
// «клуб» сборной
function ncTeam(c, sq) {
  const i = ncI(c),
    ft = ncFt(c),
    k = ft.split('|').map(s => s.split(' ')),
    col = k[0].slice(1).map(t => t.split(':')),
    c1 = fmCol(k[0][0]),
    c2 = [
      col.find(x => x[0] === 'O')?.[1].slice(2),
      ...k[0].slice(1).map(t => t.split(':')[1]?.split(',')[0]),
      'w',
      'k',
    ]
      .map(q => (q ? fmCol(q) : null))
      .find(q => q && q !== '#888888' && cdist(q, c1) > 60);
  return (NTVC[i] = {
    i,
    n: natN(c),
    ru: natN(c),
    ab: c,
    c1,
    c2,
    pat: 's',
    r: Math.round(ntLv(c, sq)),
    r0: 70,
    lg: 'NT',
    dn: c,
    st: NCV[c] || 'Национальный стадион',
    cap: 62000,
    sq: ncFill(c, sq),
    tb: 0,
    bal: 0,
    k0: 'nt:' + c,
    nt: c,
    ft,
  });
}
// номера на футболках: клубный до 23, если он один, остальные по месту на поле
function ncNums(sq) {
  const o = {},
    us = new Set(),
    W = {
      GK: [1, 12, 23],
      RB: [2],
      LB: [3],
      CB: [4, 5, 15],
      DM: [6, 16],
      CM: [8, 14, 18],
      AM: [10, 20],
      RW: [7, 17],
      LW: [11, 21],
      ST: [9, 19],
      CF: [9, 19],
    },
    L = sq.map(P).sort((a, b) => b.o - a.o),
    put = (p, n) => ((o[p.id] = n), us.add(n));
  const gk = L.find(p => p.pos[0] === 'GK');
  if (gk) put(gk, 1);
  for (const p of L) if (!o[p.id] && p.no > 1 && p.no < 27 && !us.has(p.no)) put(p, p.no);
  for (const p of L) {
    if (o[p.id]) continue;
    let n = (W[p.pos[0]] || []).find(x => !us.has(x));
    for (let i = 12; !n; i++) if (!us.has(i)) n = i;
    put(p, n);
  }
  return o;
}

// ----- какой матч сегодня и какой следующий
// номер круга у i-го матча окна
const ntSl = (w, i) => G.sb.n - w.m.filter(x => x < G.d || x === w.dn).length + i;
function ncList() {
  const Z = G.sb,
    my = ncMy(),
    o = [];
  if (!my) return o;
  const w = Z.w,
    c = my.c;
  if (w)
    w.m.forEach((d, i) => {
      if (d < G.d || d === w.dn) return;
      const f = (w.fx[ntSl(w, i)] || []).find(x => x[0] === c || x[1] === c);
      if (f) o.push({ d, hc: f[0], ac: f[1], k0: f[2], r0: f[3], gn: f[4] });
    });
  for (const t of Z.T) {
    if (!t.on || !t.sq[c]) continue;
    for (const f of t.fx || [])
      if (f[0] >= G.d && f.length === 4 && (f[1] === c || f[2] === c))
        o.push({ d: f[0], hc: f[1], ac: f[2], k0: t.k, r0: 'G', gn: t.g[f[3]].n, n: 1, t });
    const R = t.ko[t.ko.length - 1];
    if (R)
      for (const f of R.m)
        if (f[0] >= G.d && f.length === 3 && (f[1] === c || f[2] === c))
          o.push({ d: f[0], hc: f[1], ac: f[2], k0: t.k, r0: R.r, gn: '', n: 1, ko: 1, t });
  }
  return o.sort((a, b) => a.d - b.d);
}
const ncNext = () => ncList()[0] || null,
  ncToday = () => {
    if (!ncMy() || NTON) return null;
    const f = ncNext();
    return f && f.d === G.d ? f : null;
  },
  ncOp = f => (f.hc === ncMy().c ? f.ac : f.hc);
function ncUser() {
  return NCF && !NCF.s && NCF.d === G.d ? NCF : null;
}
function ncVen(f) {
  if (!f.n) return NCV[f.hc] || 'Национальный стадион';
  const L = f.t && NCH[f.t.k + (f.t.y + 1)];
  if (!L) return f.r0 === 'F' ? 'Нейтральный стадион, финал' : 'Нейтральный стадион';
  const q = L.split('|');
  return f.r0 === 'F' ? q[0] : q[(hash(f.hc + f.ac + f.d) % (q.length - 1)) + 1];
}
function ncMake(x) {
  const Z = G.sb,
    S = (x.t ? x.t.sq : Z.w.sq) || {};
  for (const c of [x.hc, x.ac]) ncTeam(c, S[c] || ntSquad(c));
  const f = {
    id: 'nt',
    nt: 1,
    d: x.d,
    hc: x.hc,
    ac: x.ac,
    h: ncI(x.hc),
    a: ncI(x.ac),
    k: 'NT_' + x.k0,
    k0: x.k0,
    r: x.r0 === 'F' || NTRN[x.r0] ? x.r0 : 'G',
    r0: x.r0,
    gn: x.gn,
    n: x.n ? 1 : 0,
  };
  if (x.ko) f.ko = 1;
  f.vn = ncVen(x);
  const a = Z.my.fp;
  if (a && a.d === f.d) Object.assign(f, a.v);
  return f;
}

// ----- режим сборной
function ncIn() {
  const my = ncMy();
  if (NTON || !my || !NCF) return;
  const H = C(NCF.h),
    A = C(NCF.a);
  if (!H || !A) return;
  NTON = 1;
  NCU = G.u;
  G.u = { ...NCU, club: ncI(my.c), tac: my.tac, conf: my.conf, fans: my.fans ?? 60, goals: [] };
  if (!G.u.tac || !FORM[G.u.tac.f]) G.u.tac = newTac(uc());
  G.fx.nt = NCF;
  NCN_ = new Map();
  for (const t of [H, A]) {
    const n = ncNums(t.sq);
    for (const i of t.sq) {
      const p = P(i);
      NCN_.set(p, p.no);
      p.no = n[i];
    }
  }
}
function ncOut() {
  if (!NTON) return;
  const u = G.u,
    my = G.sb && G.sb.my;
  if (my) {
    my.tac = u.tac;
    my.conf = u.conf;
    my.fans = u.fans;
    if (NCF && !NCF.s)
      my.fp = { d: NCF.d, v: { ...(NCF.pr ? { pr: 1 } : {}), ...(NCF.pw ? { pw: NCF.pw } : {}) } };
  }
  const { club, tac, conf: cf, fans, goals } = NCU;
  G.u = Object.assign(NCU, u, { club, tac, conf: cf, fans, goals });
  NCN_.forEach((n, p) => (p.no = n));
  NCN_ = null;
  delete G.fx.nt;
  NTON = 0;
  NCU = null;
}
function ncMode() {
  const c = NAV[NAV.length - 1];
  if (!G || !c) {
    if (!G) NTON = 0;
    return;
  }
  const on = ncMy() && NCF && NCS.has(c.s) && (NTON || NAV.some(x => x.a && x.a.nc));
  if (!on) return ncOut();
  c.a = c.a || {};
  c.a.nc = 1;
  ncIn();
}
{
  const r = render,
    s = saveGame,
    e = endDay,
    ap = applyResult,
    kn = kName,
    rn = rName,
    vn = venue,
    sm = stMatch,
    sk = stKind,
    bd = badge,
    sw = stopWhy,
    pn_ = ACT.postN;
  render = keep => {
    ncMode();
    r(keep);
  };
  saveGame = slot => {
    if (!NTON) return s(slot);
    // the save takes its copy at once, before the first wait
    ncOut();
    const q = s(slot);
    ncIn();
    return q;
  };
  endDay = () => {
    ncOut();
    NCF = null;
    e();
  };
  applyResult = (f, x) => (f.nt ? ncDone(f, x) : ap(f, x));
  kName = k => (typeof k === 'string' && k.startsWith('NT_') ? NTN[k.slice(3)] : kn(k));
  rName = f =>
    f.nt
      ? NTRN[f.r0] || (f.gn ? `группа ${f.gn}${typeof f.r0 === 'number' ? `, ${f.r0 + 1} тур` : ''}` : '')
      : rn(f);
  venue = f => (f.nt ? f.vn : vn(f));
  // the national stadium is a big one and known by its name
  stMatch = (f, H) => (f.nt ? sm({ ...f, n: 1 }, H) : sm(f, H));
  stKind = c =>
    c.nt ? { t: ['bowl', 'aren', 'pyl', 'track'][hash(c.nt) % 4], v: hash('нс' + c.nt) % 600 } : sk(c);
  badge = (c, cl) => {
    if (!c || !c.nt) return bd(c, cl);
    const id = 'n' + ++SID;
    return `<svg class="bdg ${cl || ''}" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="20" cy="20" r="17.500"/></clipPath></defs><circle cx="20" cy="20" r="19" fill="#FFFFFF"/><g clip-path="url(#${id})"><rect width="40" height="40" fill="${c.c1}"/><text x="20" y="36.500" font-size="46" text-anchor="middle">${flag(c.nt)}</text></g><circle cx="20" cy="20" r="18.200" fill="none" stroke="#FFFFFF" stroke-width="1.600"/></svg>`;
  };
  stopWhy = b => {
    if (!G.ch && !G.u.sacked && G.sb) {
      if (G.sb.wn) {
        ADV.on = false;
        ncWin();
        saveGame();
        return true;
      }
      if (ncToday() && !userFx()) return true;
    }
    return sw(b);
  };
  ACT.postN = () => {
    if (NTON && G.sb.wn) return ncWin();
    pn_();
  };
}
Object.assign(TH, {
  NT_NL: { a: '#1B4FD6', b: '#7FE3F2', d: '#081A4E', w: 'facets', f: 'bright', sb: 'round' },
  NT_Q: { a: '#0E7C86', b: '#BFF3E4', d: '#03272B', w: 'ribbon', f: 'bright', sb: 'round' },
  NT_F: { a: '#3D6FD9', b: '#FFFFFF', d: '#0C1C3F', w: 'sun', f: 'bright', sb: 'round' },
  NT_EURO: { a: '#1769E0', b: '#FFE45C', d: '#051F4A', w: 'confet', f: 'bright', sb: 'round' },
  NT_WC: { a: '#8E1B54', b: '#FFCF5C', d: '#2A0618', w: 'confet', f: 'latin', sb: 'round' },
  NT_COPA: { a: '#0B8F5A', b: '#FFD84A', d: '#03281A', w: 'sun', f: 'latin', sb: 'round' },
  NT_CAN: { a: '#C4511A', b: '#FFD84A', d: '#3A1204', w: 'sun', f: 'latin', sb: 'round' },
  NT_NLF: { a: '#1B4FD6', b: '#FFCF5C', d: '#081A4E', w: 'confet', f: 'bright', sb: 'round' },
});

// ----- матч сыгран тренером: счёт уходит в таблицы сборных, остальные матчи дня играются тут же
function ncDone(f, x) {
  f.s = [x.s[0], x.s[1]];
  if (x.p) f.p = x.p;
  if (x.et) f.et = 1;
  f.pw = f.pw || 0;
  const Z = G.sb,
    my = Z.my,
    real = i => i != null && i < 900000;
  my.r = {
    d: f.d,
    h: f.hc,
    a: f.ac,
    s: f.s.slice(),
    p: f.p || null,
    g: x.ev
      .filter(e => e.t === 'g' && !e.og && real(e.p))
      .map(e => [e.p, Math.min(120, Math.max(1, Math.round(e.m))), e.i]),
    xi: x.xi.map(l => l.filter(real)),
    sub: x.sub.map(l => l.map(s => s.in).filter(real)),
    inj: x.ev.filter(e => e.t === 'i' && real(e.p)).map(e => e.p),
  };
  ncOut();
  NCD = 1;
  try {
    const w = Z.w,
      i = w ? w.m.indexOf(f.d) : -1,
      t = Z.T.find(q => q.on && q.sq[my.c] && q.dn !== f.d && q.k === f.k0);
    if (t) {
      t.dn = f.d;
      ntTDay(t, f.d);
    } else if (i >= 0 && w.dn !== f.d) {
      ntRound(Z.n, w, f.d);
      delete w.fx[Z.n];
      Z.n++;
      w.dn = f.d;
    }
  } finally {
    NCD = 0;
    ncIn();
  }
}
// итог любого матча сборной, его зовёт ntPlay. D сила сборной против соперника
function ncRes(m, D_) {
  const Z = G.sb,
    my = Z.my,
    me = m[1] === my.c ? 0 : 1,
    d = m[5 + me] - m[6 - me],
    pen = m[8] ? Math.sign(m[8][me] - m[8][1 - me]) : 0,
    own = !!(my.r && my.r.d === m[0]),
    we = 1 / (1 + Math.pow(10, -D_ / 9)),
    got = d > 0 ? 1 : d < 0 ? 0 : 0.5,
    im = m[3] === 'F' ? 7 : NTRN[m[4]] ? 16 : 13;
  my.m = my.m || [0, 0, 0];
  my.m[d > 0 ? 0 : d ? 2 : 1]++;
  my.n = (my.n || 0) + 1;
  my.p = (my.p || 0) + (d > 0 ? 3 : d ? 0 : 1);
  my.conf = clamp(my.conf + (got + pen * 0.25 - we) * im, 0, 100);
  my.fans = clamp((my.fans ?? 60) + (got + pen * 0.25 - we) * im * 0.8, 0, 100);
  G.u.rep = clamp(G.u.rep + (got - we) * (m[3] === 'F' ? 0.4 : 1.1), 30, 99);
  (my.h = my.h || []).unshift([m[0], m[1], m[2], m[3], m[5], m[6], m[8], own ? 1 : 0]);
  if (my.h.length > 40) my.h.pop();
  if (!own)
    msg(
      'Новости',
      `${natN(m[1])} – ${natN(m[2])} ${m[5]}:${m[6]}${m[8] ? `, по пенальти ${m[8][0]}:${m[8][1]}` : ''}`,
      'Матч провёл ваш помощник в сборной.'
    );
  if (my.conf < 12) ncFire('Результаты не устроили федерацию.');
}

// ----- цель
const NCGN = {
    EURO: ['чемпионат Европы', 'чемпионата Европы'],
    WC: ['чемпионат мира', 'чемпионата мира'],
    COPA: ['Кубок Америки', 'Кубка Америки'],
    CAN: ['Кубок Африки', 'Кубка Африки'],
  },
  NCGV = [
    '',
    'Поехать на',
    'Выйти из группы',
    'Выйти в 1/8 финала',
    'Выйти в четвертьфинал',
    'Выйти в полуфинал',
    'Выйти в финал',
    'Выиграть',
  ];
// турнир ближайшего лета для этой сборной
function ncTr(c, y) {
  const k = ntFin(y);
  if (k === 'WC') return k;
  if (k === 'EURO') return { UEFA: 'EURO', CSA: 'COPA', CNA: 'COPA', CAF: 'CAN' }[NTF[c]] || null;
  return null;
}
function ncGoal(c) {
  const Z = G.sb,
    y = G.y,
    k = ncTr(c, y),
    rk = L => L.indexOf(c) + 1,
    R = ntRank();
  if (k && Z.ty !== y) {
    const n =
        k === 'WC'
          ? rk(R)
          : rk(R.filter(x => (k === 'COPA' ? ['CSA', 'CNA'].includes(NTF[x]) : NTF[x] === NTF[c]))),
      B = { WC: [4, 10, 26], EURO: [3, 8, 17], COPA: [2, 6, 11], CAN: [3, 7, 12] }[k];
    // v: чего достигла сборная. 1 поехала, 2 вышла из группы, 4 четвертьфинал, 5 полуфинал, 6 финал, 7 победа
    return { k: 't', c: k, v: n <= B[0] ? 5 : n <= B[1] ? 4 : n <= B[2] ? 2 : 1, y };
  }
  if (ntEv(y) && NTF[c] === 'UEFA' && Z.c.NL && Z.n < 6) {
    const g = Z.c.NL.g.find(q => q.tb[c]);
    if (g) {
      const q = Object.keys(g.tb).sort((a, b) => Z.R[b] - Z.R[a]),
        s = q.indexOf(c) + 1;
      // первое место просят только у явного фаворита
      return { k: 'g', n: s === 1 && Z.R[c] - Z.R[q[1]] < 70 ? 2 : clamp(s, 1, 3), gn: g.n, y };
    }
  }
  const n = ntWins(y)
      .filter(w => w.b > G.d)
      .flatMap(w => w.m)
      .filter(d => d > G.d).length,
    q = rk(R) <= 15 ? 1.8 : rk(R) <= 40 ? 1.5 : 1.2;
  return { k: 'p', n: Math.max(1, Math.round(n * q)), m: n, y };
}
const ncGoalT = g =>
  !g
    ? ''
    : g.k === 't'
      ? g.v === 1
        ? `Поехать на ${NCGN[g.c][0]}`
        : `${NCGV[g.v]} ${NCGN[g.c][1]}`
      : g.k === 'g'
        ? g.n === 1
          ? 'Выиграть группу Лиги наций'
          : `Занять место не ниже ${g.n}-го в группе Лиги наций`
        : `Набрать ${g.n} ${plural(g.n, 'очко', 'очка', 'очков')} до конца сезона`;
// как идут дела с целью
function ncGoalS(my = G.sb.my) {
  const g = my.g;
  if (!g) return '';
  if (g.ok) return g.ok > 0 ? 'выполнено' : 'не выполнено';
  if (g.k === 'p') return `${my.p || 0} из ${g.n}`;
  if (g.k === 'g') {
    const q = G.sb.c.NL && G.sb.c.NL.g.find(x => x.n === g.gn);
    return q && q.tb[my.c][0] ? `сейчас ${ntSort(q).indexOf(my.c) + 1}-е место` : 'ещё не начали';
  }
  return 'летом';
}
function ncNew() {
  const my = G.sb.my;
  my.n = my.p = 0;
  my.g = ncGoal(my.c);
}
// федерация смотрит, что вышло
function ncJudge(ok) {
  const my = G.sb.my,
    g = my.g;
  if (!g || g.ok) return;
  g.ok = ok ? 1 : -1;
  const t = ncGoalT(g);
  my.conf = clamp(my.conf + (ok ? 20 : g.k === 't' ? -26 : -18), 0, 100);
  if (ok) G.u.rep = clamp(G.u.rep + 1.5, 30, 99);
  // недавнему победителю турнира прощают больше
  const cr = (G.sb.tr || []).some(x => x.c === my.c && yr(G.d) - x.y < 2);
  if (my.conf < (cr ? 8 : 25)) return ncFire(`Цель не выполнена: ${t[0].toLowerCase()}${t.slice(1)}.`);
  msg(
    'Федерация футбола',
    ok ? 'Цель выполнена' : 'Цель не выполнена',
    `${t}. ${ok ? 'Федерация довольна и хочет работать с вами дальше.' : 'Федерация ждала большего, но даёт вам ещё один сезон.'}`,
    { t: 'nt', g: 'my' }
  );
}
// прошёл этап турнира: f(код) даёт, докуда дошла сборная (0 ещё играет)
function ncStage(t, f) {
  const Z = G.sb,
    my = Z.my;
  if (!my || !t.sq[my.c]) return;
  const v = f(my.c);
  if (!v) return;
  my.st = { k: t.k, y: t.y, v };
  if (v === 7) {
    my.conf = 100;
    my.fans = clamp((my.fans ?? 60) + 25, 0, 100);
    G.u.rep = clamp(G.u.rep + 4, 30, 99);
    (Z.tr = Z.tr || []).unshift({ k: t.k, y: t.y + 1, c: my.c });
    Z.wn = { k: t.k, y: t.y + 1, c: my.c };
  }
  const g = my.g;
  if (g && !g.ok && g.k === 't' && g.c === t.k) ncJudge((v === 3 ? 2 : v) >= (g.v === 3 ? 2 : g.v));
  else if (v > 4) my.conf = clamp(my.conf + 12, 0, 100);
}
// турнир лета собран: поедет ли сборная
function ncTour(t) {
  const Z = G.sb,
    my = Z.my;
  if (!my) return;
  if (!t.sq[my.c]) {
    if (my.g && my.g.k === 't' && !my.g.ok && my.g.c === t.k) ncJudge(0);
    return;
  }
  const g = t.g.find(x => x.tb[my.c]);
  msg(
    'Федерация футбола',
    `${NTN[t.k]}: ваша сборная едет`,
    `Первый матч ${fd(ncList().find(f => f.t === t)?.d || t.d0)}.${
      g
        ? ` Соперники в группе: ${g.t
            .filter(c => c !== my.c)
            .map(natN)
            .join(', ')}.`
        : ''
    } До ${fd(t.d0 - 1)} можно изменить список из 23 игроков.`,
    { t: 'nt', g: 'my' }
  );
}

// ----- приглашения
function ncOffer() {
  const Z = G.sb,
    u = G.u,
    R = ntRank(),
    r = u.rep,
    // насколько высоко в рейтинге вас уже хотят
    lo = Math.round(clamp((92 - r) * 1.35, 0, 62)),
    ok = c => {
      const L = ntPool()[c] || [];
      return L.length >= 20 && L.filter(p => p.pos[0] === 'GK').length > 1;
    },
    A = R.filter((c, i) => i >= lo && i < lo + 16 && ok(c)),
    o = [];
  if (NTF[u.nat] && ok(u.nat) && R.indexOf(u.nat) >= lo - 14) o.push(u.nat);
  for (const c of shuffle(A)) if (o.length < 3 && !o.includes(c) && (Z.lc || '') !== c) o.push(c);
  if (!o.length) return;
  Z.of = { L: o.sort((a, b) => R.indexOf(a) - R.indexOf(b)), x: G.d + 21, d: G.d };
  msg(
    'Федерация футбола',
    'Вас зовут в сборную',
    `Тренера ищут: ${o.map(natN).join(', ')}. Клуб остаётся за вами, сборная играет только в паузах и летом. Ответить можно до ${fd(Z.of.x)}.`,
    { t: 'nt', g: 'my' }
  );
}
function ncTake(c) {
  const Z = G.sb;
  Z.my = { c, s: G.d, tac: null, conf: 62, fans: 60, sq: null, m: [0, 0, 0], h: [], r: null };
  Z.of = null;
  ncNew();
  G.u.rep = clamp(G.u.rep + 0.5, 30, 99);
  NTU.t = 'my';
}
// уволили или ушёл сам: w почему
function ncLeave(w) {
  const Z = G.sb,
    my = Z.my;
  (Z.mh = Z.mh || []).unshift({ c: my.c, a: my.s, b: G.d, m: my.m });
  Z.lc = my.c;
  Z.my = null;
  Z.od = G.d + (w ? 150 : 90);
}
function ncFire(t) {
  const my = G.sb.my;
  // матч ещё на экране: решение объявят, когда день закончится
  if (NCD) {
    my.fi = t;
    return;
  }
  msg(
    'Федерация футбола',
    `${natN(my.c)}: вы больше не тренер`,
    `${t} Федерация решила искать нового тренера. Клуб остаётся за вами.`,
    {
      t: 'nt',
      g: 'my',
    }
  );
  G.u.rep = clamp(G.u.rep - 2.5, 30, 99);
  ncLeave(1);
}
// каждый день, после ntDay
function ncDay() {
  if (!G || !G.u || G.u.sacked || G.ch || !G.sb) return;
  const Z = G.sb,
    my = Z.my;
  if (!my) {
    if (Z.of) {
      if (G.d > Z.of.x) {
        Z.of = null;
        Z.od = G.d + 120;
      }
      return;
    }
    if (Z.no) return;
    if (Z.od == null) Z.od = G.d + (sum(G.u.m, x => x) > 5 ? 2 : 26);
    // не во время сборов и не перед самым турниром
    if (G.d < Z.od || (Z.w && Z.w.on) || G.d > D(G.y + 1, 5, 20) || Z.T.some(t => t.on)) return;
    return ncOffer();
  }
  if (my.fi) return ncFire(my.fi);
  const g = my.g;
  if (g && !g.ok && g.k === 'g' && g.y === G.y && Z.n >= 6) {
    const q = Z.c.NL && Z.c.NL.g.find(x => x.n === g.gn);
    if (q) ncJudge(ntSort(q).indexOf(my.c) + 1 <= g.n);
  }
  if (!Z.my) return;
  // турнир лета идёт и в июле: цель ждёт его конца
  if (g && g.k === 't' && !g.ok && Z.T.some(t => t.on && t.k === g.c && t.sq[my.c])) return;
  if (!g || g.y !== G.y) {
    if (g && !g.ok && g.k === 'p') ncJudge((my.p || 0) >= g.n);
    if (!Z.my) return;
    ncNew();
    msg(
      'Федерация футбола',
      'Новая цель',
      `${natN(my.c)}: ${ncGoalT(my.g)[0].toLowerCase()}${ncGoalT(my.g).slice(1)}.`,
      { t: 'nt', g: 'my' }
    );
  }
}

// ----- 23 игрока
const NCQ = [3, 8, 8, 6]; // не больше в каждой линии при выборе помощника
function ncSq(no) {
  const my = G.sb.my,
    c = my.c,
    A = ntPool()[c] || [],
    ok = i => A.includes(P(i)) && !(P(i).inj && P(i).inj.u > G.d + 7) && !(no && no.includes(i)),
    o = (my.sq || []).filter(ok).slice(0, 23),
    n = g => o.filter(i => PG[P(i).pos[0]] === g).length;
  if (o.length < 23)
    for (const i of ntSquad(c, no))
      if (o.length < 23 && !o.includes(i) && n(PG[P(i).pos[0]]) < NTQ[PG[P(i).pos[0]]]) o.push(i);
  if (o.length < 23)
    for (const p of A) if (o.length < 23 && !o.includes(p.id) && ok(p.id) && PG[p.pos[0]]) o.push(p.id);
  return o;
}
// список, который сейчас можно менять: ближайший сбор или турнир. null: сбор уже идёт
function ncCan() {
  const Z = G.sb,
    c = Z.my.c,
    t = Z.T.find(x => x.on && x.sq[c]);
  if (t) return G.d < t.d0 ? t : null;
  if (Z.w) return Z.w.on ? null : Z.w;
  return {};
}
const ncNow = () => {
  const Z = G.sb,
    c = Z.my.c,
    t = Z.T.find(x => x.on && x.sq[c]);
  return t ? t.sq[c] : Z.w ? Z.w.sq[c] : ncSq();
};
function ncSet(L) {
  const Z = G.sb,
    my = Z.my,
    b = ncCan();
  if (!b) return;
  my.sq = L.slice();
  if (b.sq) {
    // если выбраны не все, остальных добирает помощник
    b.sq[my.c] = ncSq();
    if (b === Z.w) ntList(b);
    else {
      const s = new Set(uc().sq);
      b.me = Object.values(b.sq)
        .flat()
        .filter(i => s.has(i) && !P(i).loan);
      b.me.forEach(i => (b.st[i] = b.st[i] || [0, 0, 0]));
    }
  }
}
const NCP = { g: 0, L: null, k: '' };
function ncPick() {
  const k = G.sb.my.c + G.d + (ncCan() ? 1 : 0);
  if (NCP.k !== k || !NCP.L) {
    NCP.k = k;
    NCP.L = ncNow().slice();
  }
  return NCP.L;
}
USS.ncs = 'comp';
uReg('ncs', () => {
  const my = ncMy();
  if (!my) {
    NAV = [
      { s: 'hub', a: { t: 'main' } },
      { s: 'nt', a: {} },
    ];
    return SCR.nt({});
  }
  const L = ncPick(),
    can = ncCan(),
    A = (ntPool()[my.c] || []).filter(p => PG[p.pos[0]] === NCP.g),
    V = [...new Set([...L.map(P).filter(p => PG[p.pos[0]] === NCP.g), ...A.slice(0, 26)])].sort(
      (a, b) => ntSc(b) - ntSc(a)
    ),
    n = g => L.filter(i => PG[P(i).pos[0]] === g).length;
  return uPage({
    t: `${natN(my.c)}: состав`,
    k: 'ncs',
    cls: 'u-nt nc-s',
    tabs: [
      ['Вратари', 0],
      ['Защита', 1],
      ['Середина', 2],
      ['Атака', 3],
    ].map(([t, g]) => [t, 'ncG:' + g, g === NCP.g, n(g)]),
    r: `<span class="u-mn"><b class="${L.length === 23 ? '' : 'bad'}">${L.length} / 23</b><small>${can ? (L.length === 23 ? 'в списке' : 'остальных добавит помощник') : 'сбор уже идёт'}</small></span>`,
    b: `<div class="sc" data-k="ncs${NCP.g}"><div class="nc-g">${V.map(p => {
      const on = L.includes(p.id),
        x = p.inj && p.inj.u > G.d;
      return `<button class="nc-p ${on ? 'on' : ''}" data-a="ncT:${p.id}" aria-pressed="${on}">${face(p)}<span class="u-nm"><span class="ell">${esc(sn(p))}</span><small class="ell">${x ? `<i class="bad">травма до ${fds(p.inj.u)}</i>` : `${PN[p.pos[0]]}, ${p.c == null ? 'без клуба' : esc(cn(p.c))}`}</small></span><b>${p.o}</b><i class="nc-c">${on ? '✓' : ''}</i></button>`;
    }).join('')}</div></div>`,
    foot: [['B', 'Назад', 'back'], can && ['', 'Выберет помощник', 'ncAu']],
  });
});

// ----- вкладка «Тренер» на странице сборных
const ncRk = c => ntRank().indexOf(c) + 1,
  ncFlag = c => `<span class="nc-f">${badge({ nt: c, c1: '#1B2A63' })}</span>`;
function ncTab() {
  const Z = G.sb,
    my = Z.my;
  if (!my) {
    const o = Z.of;
    if (o)
      return `<div class="nc-o">${o.L.map(c => {
        const t = ncTr(c, G.y);
        return `<section>${ncFlag(c)}<b class="wd" style="${uFit(natN(c), TN(10, 15), TN(1.1, 1.6))}">${natN(c)}</b><p>${ncRk(c)}-е место в мире</p><p class="nc-gl">${ncGoalT(ncGoal(c))}</p><button class="u-bt w pri" data-a="ncY:${c}">Принять</button></section>`;
      }).join('')}</div>`;
    return `<div class="nc-e"><b class="wd">Сборной у вас нет</b><p>${Z.no ? 'Приглашения выключены.' : 'Чем выше ваша репутация, тем сильнее сборные, которые вас зовут.'}</p><div class="nc-rp">${uBar('Репутация', G.u.rep)}</div><button class="u-bt" data-a="ncOf">${Z.no ? 'Получать приглашения' : 'Не звать меня'}</button>${ncHist()}</div>`;
  }
  const f = ncNext(),
    w = ntWins(G.y).find(x => x.a > G.d),
    td = f && f.d === G.d,
    op = f && ncOp(f);
  return `<div class="nc-m"><div class="nc-l">${ncFlag(my.c)}<div><b class="wd" style="${uFit(natN(my.c), TN(13, 17), TN(1.5, 2.2))}">${natN(my.c)}</b><p>${ncRk(my.c)}-е место в мире</p></div></div><div class="nc-r"><div class="nc-nx">${
    f
      ? `<small>${kName('NT_' + f.k0)}${f.gn || NTRN[f.r0] ? `, ${rName({ nt: 1, r0: f.r0, gn: f.gn })}` : ''}</small><p>${badge({ nt: op, c1: '#1B2A63' })}<b class="wd" style="${uFit(natN(op), TN(11, 15), TN(1.1, 1.6))}">${natN(op)}</b></p><small>${td ? 'Сегодня' : fd(f.d)}, ${f.n ? 'нейтральное поле' : f.hc === my.c ? 'дома' : 'в гостях'}</small>`
      : `<small>Ближайший сбор</small><p><b class="wd">${w ? fd(w.a) : 'летом'}</b></p>`
  }</div><div class="nc-bt">${td ? `<button class="u-bt w pri" data-a="ncGo">К матчу</button>` : ''}<button class="u-bt ${td ? '' : 'w pri'}" data-a="go:ncs">Состав</button><button class="u-bt" data-a="ncBye">Уйти</button></div></div><div class="nc-q"><p><small>Цель</small><b>${ncGoalT(my.g)}</b><small>${ncGoalS(my)}</small></p><div class="nc-rp">${uBar('Доверие федерации', my.conf)}</div><p><small>Матчи при вас</small><b>${my.m[0]}<i>побед</i> ${my.m[1]}<i>ничьих</i> ${my.m[2]}<i>поражений</i></b></p>${ncHist()}</div></div>`;
}
const ncHist = () => {
  const Z = G.sb,
    T = Z.tr || [],
    H = Z.mh || [];
  return T.length || H.length
    ? `<div class="nc-hs">${T.map(t => `<span>★ ${NTN[t.k]} ${t.y}, ${natN(t.c)}</span>`).join('')}${H.map(h => `<span class="m">${natN(h.c)}, ${yr(h.a)}–${yr(h.b)}</span>`).join('')}</div>`
    : '';
};

// игрок сборной на экранах матча стоит в форме сборной, а не клуба
{
  const h = uHero;
  uHero = (b, p, ...r) => {
    if (NTON && p && !p.kt && NCF) {
      const i = [NCF.h, NCF.a].findIndex(c => C(c) && C(c).sq.includes(p.id));
      if (i >= 0) p = { ...p, id: `m${p.id}`, kt: kits(C(NCF.h), C(NCF.a))[i] };
    }
    return h(b, p, ...r);
  };
}

// ----- победа в турнире
UN.add('ncw');
USS.ncw = 'comp';
function ncWin() {
  ncOut();
  NAV = [
    { s: 'hub', a: { t: 'main' } },
    { s: 'ncw', a: { ...G.sb.wn } },
  ];
  G.sb.wn = null;
  render();
  saveGame();
}
SCR.ncw = a =>
  uFull(
    'nc-w',
    `<canvas id="cf"></canvas>${ncFlag(a.c)}<b class="wd" style="${uFit(natN(a.c), TN(18, 26), TN(2, 3.4))}">${natN(a.c)}</b><p class="wd">${NTN[a.k]} ${a.y}</p><p>Кубок ваш. Страна празднует.</p><button class="u-bt w pri" data-a="ncWn">Дальше</button>`,
    uMix(stCol(compTh('NT_' + a.k).a).c1)
  );
SCR.ncw.after = a => {
  const c = $('#cf'),
    t = ncFt(a.c).split(' ');
  if (c) confetti(c, [fmCol(t[0]), compTh('NT_' + a.k).b, '#FFFFFF', '#F4D06F']);
};

Object.assign(ACT, {
  // к матчу сборной
  ncGo() {
    const f = ncToday();
    if (!f) return toast('Сегодня матча сборной нет.');
    NCF = ncMake(f);
    NAV = [
      { s: 'hub', a: { t: 'main' } },
      { s: 'pre', a: { nc: 1 } },
    ];
    render();
  },
  // большая кнопка: с главного экрана к матчу, со страницы матча на поле
  ncGoB() {
    if (cur().s === 'pre' && NTON) return ACT.play();
    ACT.ncGo();
  },
  ncSim() {
    ACT.ncGo();
    if (cur().s === 'pre') ACT.simM();
  },
  ncY(c) {
    uSheet(`${natN(c)}: стать тренером?`, [
      {
        n: 'Принять',
        f: () => {
          ncTake(c);
          NAV = [
            { s: 'hub', a: { t: 'main' } },
            { s: 'nt', a: {} },
          ];
          render();
          saveGame();
          toast(`${natN(c)}: вы тренер сборной`);
        },
      },
      { n: 'Подумать', f: () => {} },
      { n: 'Отказать всем', f: () => ACT.ncNo() },
    ]);
  },
  ncNo() {
    G.sb.of = null;
    G.sb.od = G.d + 150;
    render(1);
    saveGame();
  },
  ncOf() {
    G.sb.no = G.sb.no ? 0 : 1;
    if (!G.sb.no) G.sb.od = Math.min(G.sb.od ?? G.d + 3, G.d + 10);
    render(1);
  },
  ncBye: () =>
    uSheet('Уйти из сборной?', [
      {
        n: 'Уйти',
        s: 'Клуб остаётся за вами',
        f: () => {
          ncLeave(0);
          render(1);
          saveGame();
        },
      },
      { n: 'Остаться', f: () => {} },
    ]),
  ncWn: () => home(),
  ncG(g) {
    uDir([0, 1, 2, 3], NCP.g, +g);
    NCP.g = +g;
    render(1);
  },
  ncT(id) {
    id = +id;
    const L = ncPick();
    if (!ncCan()) return toast('Сбор уже идёт, список закрыт.');
    const i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1);
    else if (L.length >= 23) return toast('В списке уже 23 игрока. Сначала уберите кого-нибудь.');
    else if (P(id).inj && P(id).inj.u > G.d + 7) return toast(`${sn(P(id))} не успеет восстановиться.`);
    else L.push(id);
    ncSet(L);
    render(1);
    clearTimeout(NCP.t);
    NCP.t = setTimeout(() => G && saveGame(), 900);
  },
  ncAu() {
    G.sb.my.sq = null;
    NCP.L = ncSq();
    ncSet(NCP.L);
    G.sb.my.sq = null;
    render(1);
  },
});
// страница сборных открывается на вкладке тренера, если есть что решать
{
  const o = SCR.nt,
    af = o.after;
  SCR.nt = a => {
    if (!a.nc1) {
      a.nc1 = 1;
      if (!a.id && G.sb && (G.sb.my || G.sb.of)) NTU.t = 'my';
    }
    return o(a);
  };
  SCR.nt.after = af;
}

// ----- главный экран: матч сборной, если он раньше матча клуба
const ncInv = () => {
  const o = G && G.sb && !G.sb.my && !G.ch && G.sb.of;
  return o && o.d === G.d && !userFx() && !psAsk() && !ADV.on && !G.u.sacked ? o : null;
};
{
  // в день приглашения на экране уже есть «Выбрать» и «Потом»
  const b = krBig;
  krBig = () => b() && !(cvOn() && cur().s === 'hub' && ncInv());
}
const ncCard = () => {
  if (!ncMy() || ADV.on || psAsk() || G.u.sacked) return null;
  const f = ncNext();
  if (!f) return null;
  const c = userFx() || nextFx(uc().i, G.d);
  return !c || f.d < c.d || (f.d === c.d && c.s) ? f : null;
};
{
  const cm = cvMain,
    kd = krDo,
    uc6 = uCenL,
    tk = tasks,
    mn = cMan;
  // рядом с матчем сборной стоит её игрок
  cMan = () => {
    const m = mn();
    if (!m || !ncCard()) return m;
    const L = ncNow()
        .map(P)
        .filter(p => p && !inj(p) && p.pos[0] !== 'GK')
        .sort((a, b) => b.o - a.o)
        .slice(0, 5),
      p = L[Math.floor(G.d / 3) % (L.length || 1)];
    return p ? { ...p, id: `m${p.id}`, kt: fmKits(ncTeam(G.sb.my.c, ncNow()))[0] } : m;
  };
  krDo = () => {
    const f = ADV.on || psAsk() || userFx() ? null : ncToday();
    return f ? ['ma', 'Матч', 'ncGoB', `соперник: ${natN(ncOp(f))}`] : kd();
  };
  cvMain = () => {
    // в день приглашения оно стоит на месте матча
    const o = ncInv();
    if (o)
      return `<p class="cv-k">Приглашение</p><b class="wd cv-d">Вас зовут<br>в сборную</b><p class="nc-fl3">${o.L.map(c => badge({ nt: c, c1: '#1B2A63' })).join('')}</p><div class="u-bs"><button class="u-bt w pri" data-a="go:nt:my">Выбрать</button><button class="u-bt" data-a="adv">Потом</button></div>`;
    const f = ncCard();
    if (!f) return cm();
    const n = f.d - G.d,
      T = [f.hc, f.ac],
      long = T.map(natN).sort((a, b) => b.length - a.length)[0],
      fs = uFit(long, TBL() ? (cMan() ? 22 : 27) : uCw() - 4, TN(1.6, 2.9));
    return `<p class="cv-k">${[kName('NT_' + f.k0), rName({ nt: 1, r0: f.r0, gn: f.gn })].filter(Boolean).join(', ')}</p>${T.map(c => `<div class="cv-c">${badge({ nt: c, c1: '#1B2A63' })}<b class="wd" style="${fs}">${natN(c)}</b></div>`).join('')}<div class="cv-w">${
      !n
        ? '<b class="wd">Сегодня</b>'
        : n === 1
          ? '<b class="wd">Завтра</b>'
          : `<b class="wd">${n}</b><span>${plural(n, 'день', 'дня', 'дней')}<br>до матча</span>`
    }<em>${f.n ? 'нейтральное поле' : f.hc === ncMy().c ? 'дома' : 'в гостях'}</em></div><div class="u-bs">${
      n
        ? `<button class="u-bt w pri" data-a="adv">Дальше</button><button class="u-bt" data-a="go:ncs">Состав</button><button class="u-bt cv-o1" data-a="day" aria-label="Один день">+1</button>`
        : '<button class="u-bt w pri" data-a="ncGo">К матчу</button><button class="u-bt" data-a="ncSim">Рассчитать</button>'
    }</div>`;
  };
  uCenL = () => {
    const f = ncCard();
    if (!f || f.d !== G.d) return uc6();
    const sd = c =>
      `<div class="${c === ncMy().c ? 'me' : ''}">${badge({ nt: c, c1: '#1B2A63' })}<b class="wd" style="${uFit(natN(c), TN(6.4, 9), TN(0.95, 1.2))}">${natN(c)}</b></div>`;
    return `<div class="c6h"><span><b>${[kName('NT_' + f.k0), rName({ nt: 1, r0: f.r0, gn: f.gn })].filter(Boolean).join(', ')}</b></span></div><div class="c6v">${sd(f.hc)}<div class="c6m"><b class="wd">Сегодня</b><span>матч</span></div>${sd(f.ac)}</div><div class="u-bs"><button class="u-bt w pri" data-a="ncGo">Перейти к матчу</button><button class="u-bt" data-a="ncSim">Рассчитать</button></div>`;
  };
  tasks = () => {
    const L = tk(),
      f = ncToday(),
      Z = G.sb;
    if (f) L.unshift({ i: 'nc', t: `Матч сборной: ${natN(ncOp(f))}`, a: 'ncGo', h: 1 });
    else if (Z && Z.of && !Z.my) L.unshift({ i: 'nc', t: 'Вас зовут в сборную', a: 'go:nt:my', h: 1 });
    else if (ncMy() && Z.w && !Z.w.on && !Z.my.sq) L.unshift({ i: 'nc', t: 'Состав сборной', a: 'go:ncs' });
    return L;
  };
}
