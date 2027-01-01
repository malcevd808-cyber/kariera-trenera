'use strict';
// ---------- 1. other matches of the round go at the same time: goals of the rivals and the place at this very minute.
// Their results are counted when our match starts and wait for the end of the day ----------
const PAR = {
  res: {}, // fixture id -> result that waits
  on: null,
  start(f) {
    this.on = null;
    if (!LG[f.k] || !G.tb[f.k]) return;
    const L = fxOn(f.d).filter(x => x.k === f.k && !x.s && x.id !== f.id);
    for (const x of L) if (!this.res[x.id]) this.res[x.id] = quickSim(x);
    const goals = [];
    for (const x of L) {
      const r = this.res[x.id],
        s = [0, 0];
      for (const e of r.ev.filter(e => e.t === 'g').sort((a, b) => a.m - b.m)) {
        s[e.og ? 1 - e.i : e.i]++;
        goals.push({ m: Math.min(e.m, 90), x, s: s.slice(), i: e.og ? 1 - e.i : e.i });
      }
    }
    const T = table(f.k),
      me = T.find(r => r.c === G.u.club),
      near = c => {
        const r = T.find(r => r.c === c);
        return (
          c === (G.sop && G.sop.c) ||
          (r && me && (me.p < 4 ? C(c).r >= uc().r - 4 : Math.abs(r.pts - me.pts) < 7))
        );
      };
    this.on = { f, L, goals: goals.sort((a, b) => a.m - b.m), T, near, n: 0, pos: 0, t: 0 };
    this.on.pos = this.pos(0, [0, 0]);
  },
  // the place if everything ended now
  pos(min, s) {
    const o = this.on;
    if (!o) return 0;
    const R = new Map(o.T.map(r => [r.c, { pts: r.pts, d: r.gf - r.ga, g: r.gf }])),
      add = (h, a, x) => {
        const H = R.get(h),
          A = R.get(a);
        if (!H || !A) return;
        H.d += x[0] - x[1];
        A.d += x[1] - x[0];
        H.g += x[0];
        A.g += x[1];
        H.pts += x[0] > x[1] ? 3 : x[0] === x[1] ? 1 : 0;
        A.pts += x[1] > x[0] ? 3 : x[0] === x[1] ? 1 : 0;
      };
    add(o.f.h, o.f.a, s);
    for (const x of o.L) {
      const c = [0, 0];
      for (const g of o.goals) if (g.x === x && g.m <= min) c[g.i]++;
      add(x.h, x.a, c);
    }
    const me = R.get(G.u.club);
    return (
      1 +
      [...R].filter(
        ([c, r]) =>
          c !== G.u.club &&
          (r.pts > me.pts || (r.pts === me.pts && (r.d > me.d || (r.d === me.d && r.g > me.g))))
      ).length
    );
  },
  // new goals up to this minute; those that matter to us
  tick(min) {
    const o = this.on,
      N = [];
    if (!o) return N;
    while (o.n < o.goals.length && o.goals[o.n].m <= min) {
      const g = o.goals[o.n++];
      if (o.near(g.x.h) || o.near(g.x.a)) N.push(g);
    }
    return N;
  },
  line: g =>
    `${badge(C(g.x.h))}<b class="${g.i ? '' : 'on'}">${g.s[0]}</b><b class="${g.i ? 'on' : ''}">${g.s[1]}</b>${badge(C(g.x.a))}`,
  place(p, was) {
    return `Сейчас вы <b>${p}-е</b>${was && was !== p ? `<em class="${p < was ? 'up' : 'dn'}">${p < was ? '▲' : '▼'}</em>` : ''}`;
  },
};
{
  const q = quickSim;
  quickSim = f => {
    const r = PAR.res[f.id];
    if (!r) return q(f);
    delete PAR.res[f.id];
    return r;
  };
  // on the pitch: a small line under the score
  const lp = MV.loop,
    st = MV.start,
    fi = MV.fin;
  MV.loop = function (t) {
    lp.call(this, t);
    const o = PAR.on,
      m = this.m;
    if (!o || !m || o.f !== this.f || t - o.t < 400) return;
    o.t = t;
    const N = PAR.tick(m.min),
      p = PAR.pos(m.min, m.s),
      box = $('#mv');
    if (!box) return;
    let e = $('#par');
    if (!e) {
      e = document.createElement('div');
      e.id = 'par';
      e.innerHTML = '<span id="parP"></span><span id="parG"></span>';
      $('#ov').insertAdjacentElement('beforebegin', e);
      $('#parP').innerHTML = PAR.place(p);
      o.pos = p;
    }
    if (p !== o.pos) {
      $('#parP').innerHTML = PAR.place(p, o.pos);
      e.classList.remove('fl');
      void e.offsetWidth;
      e.classList.add('fl');
      o.pos = p;
    }
    if (N.length) {
      const g = $('#parG');
      g.innerHTML = PAR.line(N[N.length - 1]);
      g.classList.remove('in');
      void g.offsetWidth;
      g.classList.add('in');
      clearTimeout(o.gt);
      o.gt = setTimeout(() => (g.innerHTML = ''), 6500);
    }
  };
  MV.start = function (f) {
    if (RSH.live && RSH.f === f) {
      // the coach comes to the touchline in the middle of a match
      const m = RSH.m;
      RSH.live = 0;
      m.autoU = false;
      m.hp = !!(SET.sbh ?? 1);
      m.onGoal = (i, a) => this.goal(i, a);
      TX = null;
      Object.assign(this, { f, m, paused: false, tx: 0, lm: '' });
      NAV = [
        { s: 'hub', a: { t: 'main' } },
        { s: 'match', a: {} },
      ];
      return render();
    }
    PAR.start(f);
    return st.call(this, f);
  };
  MV.fin = function () {
    PAR.on = null;
    if (RSH.mo !== undefined) {
      SET.mo = RSH.mo;
      delete RSH.mo;
    }
    return fi.call(this);
  };
}

// ---------- 2. «Рассчитать»: the assistant leads the match, at the decisive minute he asks the coach.
// The engine is the same as on the pitch. G.u.rs = [right decisions, all of them] ----------
const RSH = { m: null, f: null, st: '', raf: 0 };
ACT.simM = () => {
  const f = userFx();
  if (!f) return;
  fixTac();
  const T = [tacOf(f.h), tacOf(f.a)].map(t => JSON.parse(JSON.stringify(t))),
    o = { user: f.h === G.u.club ? 0 : 1, len: 200 };
  if (f.l1 != null) {
    const l = G.fx[f.l1].s;
    o.agg = [l[1], l[0]];
  }
  PAR.start(f);
  const m = new Match(f, T, o);
  m.onGoal = () => {};
  cancelAnimationFrame(RSH.raf);
  Object.assign(RSH, {
    m,
    f,
    st: 'run',
    at: 65 + Math.floor(Math.random() * 9),
    qs: [15 + Math.floor(Math.random() * 12), 47 + Math.floor(Math.random() * 6)],
    hc: null,
    n: 0,
    sh: 0,
    t: 0,
    hold: 0,
    d: null,
    live: 0,
    fast: 0,
  });
  go('rsh');
  RSH.raf = requestAnimationFrame(rsLoop);
};
const rsU = () => RSH.m.usr,
  rsD = () => RSH.m.s[rsU()] - RSH.m.s[1 - rsU()];
UN.add('rsh');
uReg(
  'rsh',
  () => {
    const f = RSH.f;
    if (!f) return uFull('rs', '');
    const s = uComp(f.k === 'FR' ? uc().lg : f.k),
      sd = i => {
        const c = C(i ? f.a : f.h);
        return `<div class="rs-t">${badge(c)}<b class="wd" style="${uFit(cn(c), TN(11, 15), TN(0.9, 1.25))}">${esc(cn(c))}</b></div>`;
      };
    return uFull(
      'rs',
      `<div class="rs-p" style="background-image:url(img/${uPic(cPic(f, 1))}.webp)"></div><div class="rs-k"><b>${kName(f.k)}</b><span>${rName(f) || ''}</span></div><div class="rs-h">${sd(0)}<div class="rs-s"><b class="wd" id="rsS">0 : 0</b><span id="rsC">0′</span></div>${sd(1)}</div><div class="rs-l"><i id="rsB"></i></div><div class="rs-g" id="rsG"></div><div class="rs-a" id="rsA"></div>`,
      s
    );
  },
  () => {
    if (RSH.st === 'ask' && !RSH.hc) rsAsk();
    else rsFoot();
  }
);
function rsFoot() {
  const e = $('#rsA');
  if (e)
    e.innerHTML = `<div class="rs-w"><span id="rsP">${PAR.on ? PAR.place(PAR.on.pos) : ''}</span><button class="u-bt" data-a="rsF">Сразу итог</button></div>`;
}
const RSI = { g: 'Гол', r: 'Удаление', p: 'Пенальти', i: 'Травма', s: 'Замена' };
function rsLine(min, t, k) {
  const e = $('#rsG');
  if (!e) return;
  e.insertAdjacentHTML('afterbegin', `<p class="${k || ''}"><b>${min}′</b><span>${t}</span></p>`);
  while (e.children.length > TN(3, 5)) e.lastChild.remove();
}
function rsDraw() {
  const m = RSH.m,
    S = $('#rsS');
  if (!S) return;
  S.textContent = `${m.s[0]} : ${m.s[1]}`;
  $('#rsC').textContent = m.clock() + '′';
  $('#rsB').style.transform = `scaleX(${clamp(m.min / 90, 0, 1)})`;
}
function rsEvents() {
  const m = RSH.m;
  for (; RSH.n < m.ev.length; RSH.n++) {
    const e = m.ev[RSH.n],
      p = P(e.p);
    if (e.t === 'g') {
      const me = (e.og ? 1 - e.i : e.i) === rsU();
      rsLine(
        e.m,
        `${me ? 'Гол!' : 'Пропустили.'} ${p ? esc(sn(p)) : ''}${e.og ? ', автогол' : ''}`,
        me ? 'g' : 'b'
      );
      RSH.hold = RSH.fast ? 0 : 620;
      const S = $('#rsS');
      if (S) {
        S.classList.remove('hit');
        void S.offsetWidth;
        S.classList.add('hit');
      }
      if (!RSH.fast) me ? (SFX.ctx && SFX.ctx(), SFX.win && SFX.win(2)) : 0;
    } else if (e.t === 'r') rsLine(e.m, `Удаление: ${p ? esc(sn(p)) : ''}`, e.i === rsU() ? 'rz' : 'g');
    else if (e.t === 'i' && e.i === rsU()) rsLine(e.m, `Травма: ${p ? esc(sn(p)) : ''}`, 'rz');
  }
  const N = PAR.tick(m.min),
    o = PAR.on;
  if (o) {
    const p = PAR.pos(m.min, m.s),
      e = $('#rsP');
    if (e && (N.length || p !== o.pos)) {
      e.innerHTML =
        PAR.place(p, o.pos) + (N.length ? `<span class="rs-o">${PAR.line(N[N.length - 1])}</span>` : '');
      o.pos = p;
    }
  }
}
function rsLoop(t) {
  const m = RSH.m;
  if (!m || cur().s !== 'rsh' || RSH.st === 'ask') return;
  RSH.raf = requestAnimationFrame(rsLoop);
  const dt = Math.min(60, t - (RSH.t || t));
  RSH.t = t;
  if (document.hidden) return;
  if (RSH.hold > 0) return void (RSH.hold -= dt);
  // minutes of the match for this frame: slower and slower to the end, when a decision has been taken
  const late = RSH.d ? clamp((m.min - RSH.d.m) / (90 - RSH.d.m), 0, 1) : 0,
    v = RSH.fast ? 200 : RSH.d ? 7.5 - 3.5 * late : 27,
    to = m.min + (v * dt) / 1000,
    t0 = performance.now(),
    ask = !RSH.d && !RSH.fast && !m.p;
  while (!m.over && m.min < to && performance.now() - t0 < 15) {
    m.step(1 / 20);
    // until the coach has spoken only the injured are changed, the bench waits for his word
    if (m.need) {
      const o = m.bench(m.need);
      if (o == null || !m.doSub(m.need.i, m.need.s, o)) m.need = null;
    }
    if (m.brk) m.next();
    if (m.pks || m.p) {
      while (!m.over && performance.now() - t0 < 60) {
        m.step(1 / 20);
        if (m.brk) m.next();
      }
      break;
    }
    if (ask && m.half === 2 && m.min >= RSH.at) break;
  }
  rsEvents();
  rsDraw();
  if (m.over) return rsEnd();
  // first the questions of the match itself (hodui.js), the last word of the coach comes later
  if (ask && sqNow() && sqNow() !== 3 && RSH.qs.length && m.min >= RSH.qs[0]) {
    if (m.min > RSH.qs[0] + 14) RSH.qs.shift();
    else if (hdRsh()) return void RSH.qs.shift();
  }
  if (ask && m.half === 2 && m.min >= RSH.at) {
    // the coach is asked when the match is not decided yet, otherwise the assistant finishes it himself
    if (!sqNow() || (sqNow() === 3 && Math.abs(rsD()) > 2)) {
      RSH.d = { k: 'no', s: rsD(), m: m.min, g: m.ev.length };
      m.autoU = true;
      return;
    }
    RSH.st = 'ask';
    rsAsk();
  }
}
// the bench: the best forward who has not played yet, or a young one
function rsSub(young) {
  const m = RSH.m,
    i = rsU();
  if (m.subsLeft[i] < 1) return null;
  const B = m.T[i].sub
      .filter(id => !m.used.has(id))
      .map(P)
      .filter(p => p && p.pos[0] !== 'GK' && (!young || ageOf(p, G.d) < 22)),
    A = m.ag.filter(a => a.i === i && a.on && a.pos !== 'GK' && !m.sub[i].some(s => s.in === a.id));
  let best = null;
  for (const p of B)
    for (const a of A) {
      if (!young && !/^(ST|LW|RW|AM|CM|LM|RM)$/.test(a.pos)) continue;
      const q = eff(p, a.pos) + (/^(ST|LW|RW|AM)$/.test(a.pos) ? 4 : 0) + (100 - a.en) * 0.12 - a.p.o * 0.25;
      if (!best || q > best.q) best = { q, p, a };
    }
  return best;
}
const RSV = {
  all: {
    n: 'Все вперёд',
    s: 'Больше голов с обеих сторон',
    i: '<path d="M4 17 12 9l8 8M4 11l8-8 8 8"/>',
    f: t => Object.assign(t, { mnt: 5, tmp: 3, prs: 3 }),
    ok: (a, b) => b > a,
    y: ['Риск оправдался', 'Рискнули, но не вышло'],
  },
  shut: {
    n: 'Закрыться',
    s: 'Меньше риска, меньше голов',
    i: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
    f: t => Object.assign(t, { mnt: 1, lin: 1, tmp: 1 }),
    ok: (a, b) => b >= a,
    y: ['Выстояли', 'Удержать счёт не удалось'],
  },
  more: {
    n: 'Добить',
    s: 'Ищем ещё один гол',
    i: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    f: t => Object.assign(t, { mnt: 4, prs: 3 }),
    ok: (a, b) => b > a,
    y: ['Добили', 'Больше не забили'],
  },
  rest: {
    n: 'Беречь силы',
    s: 'Команда закончит матч свежее',
    i: '<path d="M7 4h10M7 20h10M8 4c0 5 8 6 8 8s-8 3-8 8M16 4c0 5-8 6-8 8s8 3 8 8"/>',
    f: t => Object.assign(t, { mnt: 2, tmp: 1, prs: 1 }),
    rest: 1,
    ok: (a, b) => b >= a,
    y: ['Силы сохранили, счёт тоже', 'Расслабились слишком рано'],
  },
};
const RSA = {
  sub: '<path d="M7 4v12M3.500 12.500 7 16l3.500-3.500M17 20V8M13.500 11.500 17 8l3.500 3.500"/>',
  me: '<path d="M4 20v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3"/><circle cx="12" cy="7" r="3.500"/>',
};
function rsAsk() {
  const d = rsD(),
    m = RSH.m,
    e = $('#rsA');
  if (!e) return;
  rsDraw();
  const yg = d > 1 ? rsSub(1) : null,
    h = yg || rsSub(0),
    ln = RSV.lane && RSH.ln != null,
    K =
      d > 1
        ? ['more', 'rest']
        : d < -1
          ? ['all', ln ? 'lane' : 'rest']
          : ln
            ? ['lane', d > 0 ? 'shut' : 'all']
            : ['all', 'shut'],
    q =
      d > 1
        ? 'Матч под контролем. Что дальше?'
        : d < -1
          ? 'Дела плохи. Что меняем?'
          : d === 0
            ? 'Счёт равный. Ваше слово'
            : d > 0
              ? 'Ведём в один мяч. Ваше слово'
              : 'Нужен гол. Ваше слово',
    c = (a, n, s, i, x = '') =>
      `<button data-a="${a}" class="${x}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><b class="wd">${n}</b><span>${s}</span></button>`;
  RSH.h = h;
  RSH.yg = !!yg;
  e.innerHTML = `<h2 class="wd">${q}</h2><div class="rs-c">${K.map(k => c('rsD:' + k, RSV[k].n, RSV[k].s, RSV[k].i)).join('')}${
    h
      ? c(
          'rsD:sub',
          `Выпустить ${esc(sn(h.p))}`,
          yg ? `Шанс молодому, вместо ${esc(h.a.nm)}` : `Рейтинг ${h.p.o}, вместо ${esc(h.a.nm)}`,
          RSA.sub
        )
      : ''
  }${c('rsL', 'Выйти к бровке', 'Доиграть самому', RSA.me, 'me')}</div><button class="u-bt rs-n" data-a="rsD:no">Ничего не менять</button>`;
  mountKl();
}
ACT.rsD = k => {
  const m = RSH.m;
  if (RSH.hc) return ACT.hdR(RSH.hc.A.length - 1);
  if (RSH.st !== 'ask' || !m) return;
  const i = rsU(),
    v = RSV[k];
  RSH.d = { k, s: rsD(), m: m.min, g: m.ev.length };
  if (v) {
    v.f(m.T[i]);
    if (v.rest)
      for (let n = 0; n < 2; n++) {
        const a = m.ag.filter(a => a.i === i && a.on && a.pos !== 'GK').sort((x, y) => x.en - y.en)[0],
          o = a && m.bench(a);
        if (o != null && a.en < 92) m.doSub(i, a.s, o);
      }
  } else if (k === 'sub' && RSH.h) {
    const { p, a } = RSH.h;
    if (m.doSub(i, a.s, p.id)) {
      RSH.d.p = p.id;
      // he has waited for this minute
      const n = m.ag.find(x => x.id === p.id);
      if (n) {
        n.d += 4;
        m.skill(n);
      }
      rsLine(m.mi(), `Замена: ${esc(sn(p))} вместо ${esc(a.nm)}`);
    }
  }
  m.autoU = true;
  RSH.st = 'run';
  RSH.t = 0;
  rsFoot();
  RSH.raf = requestAnimationFrame(rsLoop);
};
ACT.rsF = () => {
  RSH.fast = 1;
  RSH.m.autoU = true;
  RSH.hold = 0;
};
ACT.rsL = () => {
  if (RSH.st !== 'ask') return;
  const f = RSH.f,
    k = [SET.intro, SET.sf, SET.tn];
  RSH.live = 1;
  RSH.st = 'live';
  RSH.mo = SET.mo;
  SET.mo = 1;
  // straight to the pitch: no flight, no tunnel, no line-ups
  SET.intro = 0;
  SET.sf = 0;
  SET.tn = 0;
  try {
    LDG.match(f);
  } finally {
    setTimeout(() => ([SET.intro, SET.sf, SET.tn] = k), 1500);
  }
};
function rsEnd() {
  const m = RSH.m,
    f = RSH.f,
    d = RSH.d;
  cancelAnimationFrame(RSH.raf);
  RSH.st = 'end';
  let v = '',
    ok = null;
  if (d && d.k !== 'no') {
    const now = rsD();
    if (d.p != null) {
      const p = P(d.p),
        g = m.ev.slice(d.g).filter(e => e.t === 'g' && !e.og && e.p === d.p).length,
        a = m.ev.slice(d.g).filter(e => e.t === 'g' && e.a === d.p).length;
      ok = g + a > 0 || (now > d.s && 1);
      v = g
        ? `${esc(sn(p))} вышел и забил. Ваша замена сработала!`
        : a
          ? `${esc(sn(p))} вышел и отдал голевую. Ваша замена сработала!`
          : ok
            ? 'Замена освежила команду'
            : `${esc(sn(p))} игру не изменил`;
      if (g + a) p.mor = clamp(p.mor + 8, 5, 99);
    } else {
      ok = RSV[d.k].ok(d.s, now);
      v = RSV[d.k].y[ok ? 0 : 1];
    }
    const s = (G.u.rs = G.u.rs || [0, 0]);
    s[1]++;
    if (ok) {
      s[0]++;
      conf(1);
      G.u.fans = clamp(G.u.fans + 1, 0, 100);
    }
  }
  rsDraw();
  const e = $('#rsA'),
    w = rsD();
  if (e)
    e.innerHTML = `<div class="rs-e ${ok ? 'ok' : ''}"><b class="wd">${w > 0 ? 'Победа' : w < 0 ? 'Поражение' : 'Ничья'}${m.p ? `, пенальти ${m.p[0]}:${m.p[1]}` : ''}</b>${v ? `<p>${v}</p>` : ''}${ok ? `<small>Доверие и трибуны +1. Верных решений: ${G.u.rs[0]} из ${G.u.rs[1]}</small>` : ''}<button class="u-bt w pri" data-a="rsE">Дальше</button></div>`;
  if (!RSH.fast) SFX.ctx && ok && SFX.win(3);
  RSH.fin = () => {
    RSH.fin = null;
    const r = m.res;
    hdJudge(m, 1);
    r.dl = m.dl;
    r.log = null;
    RSH.m = null;
    PAR.on = null;
    applyResult(f, r);
    for (const id in m.en) {
      const p = P(+id);
      if (p && p.c === G.u.club) setFit(p, Math.max(25, m.en[id] - 6));
    }
    NAV = [
      { s: 'hub', a: { t: 'main' } },
      { s: 'post', a: { f: f.id, r } },
    ];
    render();
    saveGame();
  };
  if (RSH.fast) RSH.fin();
}
ACT.rsE = () => RSH.fin && RSH.fin();
