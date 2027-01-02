'use strict';
// ---------- пенальти: тренер сам выбирает, куда бить и куда прыгать вратарю. В матче, в серии и вдвоём на одном планшете.
// Расчёт матча остаётся прежним и запасным: нажали «Пусть решат сами», сняли паузу или ушли, итог берётся из него ----------
const PEN = {
  q: null, // текущий вопрос { m, a, g, i, k0 кто бьёт сам, k1 кто ловит сам, cb }
  // места на воротах. s сторона, как её видит камера за спиной бьющего, z и y метры
  Z: [
    { s: -1, z: 2.8, y: 1.85, t: 1 },
    { s: 1, z: 2.8, y: 1.85, t: 1 },
    { s: -1, z: 2.95, y: 0.35, t: 0 },
    { s: 0, z: 0, y: 1.05, t: 0 },
    { s: 1, z: 2.95, y: 0.35, t: 0 },
  ],
  want: m =>
    (SET.pen !== 0 || !!(m && m.po)) &&
    !!m &&
    m === MV.m &&
    !m.autoU &&
    !!MV.v &&
    cur().s === 'match' &&
    !(m.f && m.f.tr) &&
    (!!m.duo || m.usr >= 0),
  // любимая сторона игрока: правша чаще бьёт влево. Одна и та же весь его век
  pref(p) {
    const h = hash('pn' + p.id) % 100;
    return (h < 66 ? -1 : 1) * (p.ft === 'L' ? -1 : 1);
  },
  hist: () => (G.pnh = G.pnh || []),
  // куда бьёт соперник
  kick(a) {
    const r = Math.random(),
      s = r < 0.1 ? 0 : Math.random() < 0.66 ? this.pref(a.p) : -this.pref(a.p),
      t = s && Math.random() < clamp(0.2 + (a.sho - 75) * 0.01, 0.08, 0.42);
    return this.Z.findIndex(z => z.s === s && z.t === (t ? 1 : 0));
  },
  // куда прыгает вратарь соперника: знает любимую сторону и помнит последние удары вашей команды
  dive(a, u) {
    const w = [0.4, 0.17, 0.4],
      H = u ? this.hist().slice(-6) : [];
    w[this.pref(a.p) + 1] += 0.1;
    for (const s of H) w[s + 1] += 0.09;
    let r = Math.random() * (w[0] + w[1] + w[2]);
    for (let i = 0; i < 3; i++) if ((r -= w[i]) < 0) return i - 1;
    return 1;
  },
  // итог удара: a бьющий, g вратарь, k место, d куда прыгнул
  calc(a, g, k, d) {
    const z = this.Z[k],
      sho = a ? a.sho : 60,
      gk = g ? g.gk || 40 : 30,
      R = Math.random,
      on =
        z.s === 0
          ? 0.97
          : z.t
            ? clamp(0.83 + (sho - 78) * 0.006, 0.6, 0.94)
            : clamp(0.94 + (sho - 78) * 0.002, 0.86, 0.98),
      o = { s: z.s, d, g: d };
    if (R() > on) {
      if (R() < 0.34 && z.s) return { ...o, r: 'post', z: z.s * 3.66, y: z.y };
      return z.t || !z.s
        ? { ...o, r: 'wide', z: z.s * (2.2 + R() * 0.8), y: 2.9 + R() * 0.7 }
        : { ...o, r: 'wide', z: z.s * (4.2 + R() * 0.9), y: z.y + R() * 0.3 };
    }
    const sv =
      d !== z.s
        ? z.s
          ? 0
          : 0.06
        : z.s === 0
          ? 0.74
          : z.t
            ? clamp(0.15 + (gk - sho) * 0.005, 0.04, 0.32)
            : clamp(0.52 + (gk - sho) * 0.007, 0.26, 0.74);
    o.z = z.s * (z.z + (R() - 0.5) * 0.3) + (z.s ? 0 : (R() - 0.5) * 0.5);
    o.y = Math.max(0.2, z.y + (R() - 0.5) * 0.3);
    return { ...o, r: R() < sv ? 'save' : 'goal' };
  },
  // ---------- вопрос ----------
  // u: сторона человека (0, 1) или −1, когда вдвоём
  ask(m, i, a, g, cb) {
    this.close();
    const duo = !!m.duo,
      u = duo ? -1 : m.usr;
    this.q = { m, i, a, g, cb, me: duo ? 2 : i === u ? 0 : 1, k: null, d: null };
    this.show();
  },
  show() {
    const q = this.q,
      ov = $('#ov');
    if (!q || !ov) return;
    $('#pen')?.remove();
    const e = document.createElement('div'),
      d3 = window.POLE3 && POLE3.is3 && POLE3.is3() && POLE3.ready,
      n = x => esc((x && x.nm) || ''),
      hint = this.scr(this.pref(q.a.p));
    e.id = 'pen';
    e.className = `pn m${q.me}${d3 ? '' : ' fl'}`;
    const top =
      q.me === 2
        ? `<h2 class="wd">${n(q.a)}</h2><p>Закройте панели рукой и выбирайте вместе</p>`
        : q.me === 0
          ? `<h2 class="wd">${n(q.a)}</h2><p>Куда бить?</p>`
          : `<h2 class="wd">${n(q.g)}</h2><p>${n(q.a)} чаще бьёт ${hint < 0 ? 'влево' : 'вправо'}. Куда прыгать?</p>`;
    const spots = (q.me === 1 ? [3, 4, 5] : this.Z.map((z, k) => k))
      .map(k =>
        q.me === 1
          ? `<button class="pn-t g" data-a="penD:${k - 4}" data-k="g${k - 4}" aria-label="${['Влево', 'По центру', 'Вправо'][k - 3]}">${PEN.ic(k - 4, 0)}</button>`
          : `<button class="pn-t" data-a="penZ:${k}" data-k="${k}" aria-label="Место ${k + 1}"><i></i></button>`
      )
      .join('');
    e.innerHTML =
      (d3
        ? ''
        : `<div class="pn-g"><div class="pn-net"></div><svg class="pn-k" viewBox="0 0 120 130" style="--c:${this.gkc(q)}"><path class="h" d="M50 14a10 12 0 1 1 20 0 10 12 0 0 1-20 0zM52 84l-9 38h9l8-30 8 30h9l-9-38z"/><path class="t" d="M60 27c9 0 15 3 20 6l24-16 7 9-25 22-3 36H37l-3-36L9 26l7-9 24 16c5-3 11-6 20-6z"/><circle cx="11" cy="20" r="8"/><circle cx="109" cy="20" r="8"/></svg><b class="pn-b"></b></div>`) +
      `<div class="pn-h">${top}</div>${q.me === 2 ? [0, 1].map(j => this.pad(j)).join('') : spots}<button class="pn-x" data-a="penA">Пусть решат сами</button>`;
    ov.insertAdjacentElement('afterend', e);
    document.documentElement.classList.add('pen-on');
    this.place();
  },
  // панель игрока, когда играют вдвоём: бьющий видит пять мест, вратарь три
  pad(j) {
    const q = this.q,
      k = j === q.i,
      c = MV.v.k[j].c,
      done = k ? q.k != null : q.d != null,
      B = k
        ? [0, -1, 1, 2, 3, 4].map(z =>
            z < 0
              ? '<span></span>'
              : `<button data-a="penP:${j}:${z}" aria-label="Место ${z + 1}">${this.ic(this.Z[z].s, this.Z[z].t ? 1 : this.Z[z].s ? -1 : 0)}</button>`
          )
        : [-1, 0, 1].map(
            d => `<button data-a="penP:${j}:${d}" aria-label="Прыжок">${this.ic(d, 0)}</button>`
          );
    return `<div class="pn-p s${j}" style="--kc:${c};--ki:${ink(c)}"><b class="wd">${k ? 'Бьёшь' : 'Ловишь'}</b>${done ? '<div class="pn-ok">Готово</div>' : `<div class="pn-o">${B.join('')}</div>`}</div>`;
  },
  // форма вратаря для нарисованных ворот: не в цвет ни одной из команд
  gkc(q) {
    const f = q.m.f,
      H = C(f.h),
      A = C(f.a);
    try {
      return fmGks(H, A, kits(H, A))[1 - q.i].c;
    } catch (e) {
      return '#F2C230';
    }
  },
  // стрелка: s влево −1 или вправо 1, v вверх 1 или вниз −1
  ic(s, v) {
    const a = s || v ? (Math.atan2(-v, s) * 180) / Math.PI : 0;
    return s || v
      ? `<svg viewBox="0 0 24 24" style="transform:rotate(${Math.round(a)}deg)"><path d="M4 12h14M12 5.5 18.5 12 12 18.5"/></svg>`
      : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5"/></svg>';
  },
  // ворота мира и экрана: слева на экране это −1. В 3D камера всегда за спиной бьющего, стороны совпадают
  scr: s => s,
  // метки стоят на воротах и едут вместе с камерой
  place() {
    const e = $('#pen'),
      q = this.q;
    if (!e || !q || q.me === 2) return;
    const P3 = window.POLE3,
      d3 = !e.classList.contains('fl') && P3 && P3.S,
      o = {};
    for (const b of e.querySelectorAll('.pn-t')) {
      const k = b.dataset.k,
        z = k[0] === 'g' ? { s: +k.slice(1), z: 2.2, y: 1.1 } : this.Z[k];
      let x, y;
      if (d3) {
        P3.S.screen(q.sd * 52.5, z.y, q.sd * z.s * z.z, o);
        x = o.x * 100;
        y = o.y * 100;
      } else {
        x = 50 + ((z.s * z.z) / 3.66) * 29;
        y = 66 - (z.y / 2.44) * 42;
      }
      b.style.left = x.toFixed(2) + '%';
      b.style.top = y.toFixed(2) + '%';
    }
  },
  pick(k, d) {
    const q = this.q;
    if (!q) return;
    if (k != null) q.k = k;
    if (d != null) q.d = d;
    if (q.me === 0) q.d = this.dive(q.a, 1);
    if (q.me === 1) q.k = this.kick(q.a);
    if (q.k == null || q.d == null) return;
    if (q.me === 0) {
      const H = this.hist();
      H.push(this.Z[q.k].s);
      if (H.length > 8) H.splice(0, H.length - 8);
    }
    const r = this.calc(q.a, q.g, q.k, q.d);
    this.done(r);
  },
  done(r) {
    const q = this.q;
    this.q = null;
    const e = $('#pen');
    if (e && !(r && e.classList.contains('fl') && q.flat)) this.hide();
    if (q) q.cb(r);
  },
  hide() {
    $('#pen')?.remove();
    document.documentElement.classList.remove('pen-on');
  },
  close() {
    this.q = null;
    this.hide();
  },
  // ---------- серия: тот же порядок и те же правила, что в расчёте, но исход решают двое ----------
  duel(m) {
    const K = [0, 1].map(i =>
        m
          .team(i)
          .filter(a => a.pos !== 'GK')
          .sort((a, b) => b.sho - a.sho)
      ),
      D = { m, n: 0, i: 0, p: [0, 0], L: [], over: 0 };
    // решено ли после этого удара
    const end = () => {
      const [a, b] = D.p,
        l0 = 4 - D.n,
        l1 = D.i ? l0 : l0 + 1;
      if (D.n < 5) return a > b + l1 || b > a + l0 || (D.i === 1 && D.n === 4 && a !== b);
      return D.i === 1 && (a !== b || D.n > 28);
    };
    D.next = () => {
      if (D.over) return null;
      const i = D.i;
      return {
        i,
        a: K[i][D.n % Math.max(1, K[i].length)] || m.team(i)[0],
        g: m.team(1 - i).find(a => a.pos === 'GK') || m.team(1 - i)[0],
      };
    };
    // записать исход, вернуть 1, если серия окончена
    D.put = (q, ok) => {
      D.p[q.i] += ok ? 1 : 0;
      D.L.push({ i: q.i, n: q.a.nm, ok: !!ok });
      D.over = end() ? 1 : 0;
      if (D.over && D.p[0] === D.p[1]) D.p[0]++;
      if (D.i) D.n++;
      D.i = 1 - D.i;
      return D.over;
    };
    // остаток без показа
    D.fast = () => {
      let q;
      while ((q = D.next())) D.put(q, PEN.calc(q.a, q.g, PEN.kick(q.a), PEN.dive(q.a, 0)).r === 'goal');
    };
    // итог в матч: его уже читает запись результата
    D.save = () => {
      if (!D.over) D.fast();
      m.p[0] = D.p[0];
      m.p[1] = D.p[1];
      m.pks.length = 0;
      m.pks.push(...D.L);
      if (m.res) Object.assign(m.res, { p: m.p, pks: m.pks });
      for (const l of m.log.slice(0, 3))
        if (/^Серия пенальти/.test(l.t)) l.t = `Серия пенальти: ${m.p[0]}:${m.p[1]}.`;
    };
    return D;
  },
  // серия без 3D: нарисованные ворота
  flat(m, go) {
    const D = this.duel(m);
    const nx = () => {
      const q = D.next();
      if (!q || MV.m !== m || cur().s !== 'match') {
        PEN.close();
        D.save();
        return MV.m === m ? go() : 0;
      }
      this.ask(m, q.i, q.a, q.g, r => {
        if (!r) {
          PEN.close();
          D.save();
          return go();
        }
        const over = D.put(q, r.r === 'goal');
        this.anim(r, q.i === m.usr || !!m.duo);
        this.score(D);
        setTimeout(
          () => {
            PEN.hide();
            nx();
          },
          over ? 2100 : 1500
        );
      });
      if (this.q) this.q.flat = 1;
      this.score(D);
    };
    nx();
  },
  score(D) {
    const e = $('#pen');
    if (!e) return;
    let s = e.querySelector('.pn-s');
    if (!s) e.insertAdjacentHTML('beforeend', '<div class="pn-s"></div>');
    s = e.querySelector('.pn-s');
    s.innerHTML = [0, 1]
      .map(
        i =>
          `<div style="--c:${MV.v.k[i].c}"><b>${esc(C(D.m.ci[i]).ab)}</b><span>${D.L.filter(k => k.i === i)
            .slice(-7)
            .map(k => `<i class="${k.ok ? 'ok' : 'no'}"></i>`)
            .join('')}</span><em class="wd">${D.p[i]}</em></div>`
      )
      .join('');
  },
  anim(r, me) {
    const e = $('#pen');
    if (!e) return;
    e.classList.add('go');
    const b = e.querySelector('.pn-b'),
      k = e.querySelector('.pn-k'),
      out = r.r === 'wide';
    SFX.kick && SFX.kick(1.5);
    if (b)
      b.style.transform = `translate(${(r.z / 3.66) * 29}vw, ${-26 - (r.y / 2.44) * (out ? 46 : 42)}vh) scale(.55)`;
    if (k)
      k.style.transform = `translate(${r.g * 19}vw, ${r.r === 'save' && r.y > 1 ? -8 : 0}vh) rotate(${r.g * 62}deg)`;
    setTimeout(() => {
      const t = $('#pen .pn-h');
      if (t)
        t.innerHTML = `<h2 class="wd">${{ goal: 'Гол!', save: 'Вратарь взял!', post: 'Штанга!', wide: 'Мимо!' }[r.r]}</h2>`;
      if (r.r === 'goal') SFX.goal && SFX.goal();
      else SFX.say && SFX.say(me ? 'oh' : 'krik', 0.5, 4);
    }, 430);
  },
};
Object.assign(ACT, {
  penZ: k => PEN.pick(+k, null),
  penD: d => PEN.pick(null, +d),
  penP(j, v) {
    const q = PEN.q;
    if (!q) return;
    SFX.tick && SFX.tick();
    const kick = +j === q.i;
    PEN.pick(kick ? +v : null, kick ? null : +v);
    if (PEN.q) $('#pen .pn-p.s' + j).outerHTML = PEN.pad(+j);
  },
  penA: () => PEN.done(null),
});
{
  const M = Match.prototype,
    ex = M.exec,
    sh = M.shoot;
  // удар в матче ждёт слова тренера
  M.exec = function () {
    const d = this.dead;
    if (d && d.k === 'PK') {
      if (d.w) {
        // пауза снята без выбора: решает расчёт
        if (MV.paused && MV.m === this && PEN.q) return;
        d.w = 0;
        if (PEN.q && PEN.q.m === this) PEN.close();
      } else if (!d.pn && PEN.want(this)) {
        const i = d.i,
          tm = this.team(i),
          a = d.tk && d.tk.on && tm.includes(d.tk) ? d.tk : tm[0],
          g = this.team(1 - i).find(q => q.pos === 'GK');
        d.pn = 1;
        if (a && g) {
          d.w = 1;
          MV.paused = true;
          MV.ov = 'pen';
          PEN.ask(this, i, a, g, r => {
            d.w = 0;
            this.penR = r;
            MV.ov = 0;
            MV.paused = false;
            MV.last = performance.now();
            if (typeof MO !== 'undefined' && MO.m === this) MO.drop();
          });
          PEN.q.sd = this.dir[i] > 0 ? 1 : -1;
          PEN.place();
          return;
        }
      }
    }
    return ex.call(this);
  };
  M.shoot = function (a, xg, o) {
    const R = this.penR;
    sh.apply(this, arguments);
    if (!R || !o || !o.pk) return;
    this.penR = null;
    const b = this.b,
      i = a.i,
      s = this.dir[i] > 0 ? 1 : -1,
      so = r => (r === 'goal' || r === 'save' ? 1 : 0);
    this.st.so[i] += so(R.r) - so(b.r);
    b.r = R.r;
    b.tx = this.wx(i, 105) + (R.r === 'wide' ? this.dir[i] * 2.5 : 0);
    b.ty = 34 + s * R.z;
    b.h = Math.max(0.05, (R.y - 0.11) / 0.946);
    o.pg = s * R.g;
    b.T = Math.max(0.12, Math.hypot(b.tx - a.x, b.ty - a.y) / 24);
  };
  // серия: сначала ответы, потом итог
  const en = MV.end,
    mt = MV.mount,
    sk = MV.skip,
    lp = MV.loop;
  MV.end = function () {
    const m = this.m;
    if (
      !m ||
      !m.pks ||
      !m.pks.length ||
      !PEN.want(m) ||
      (window.POLE3 && POLE3.is3() && POLE3.ready && POLE3.S.live3)
    )
      return en.apply(this, arguments);
    SFX.whistle(3);
    cancelAnimationFrame(this.raf);
    this.v && this.v.draw(0);
    PEN.flat(m, () => en.call(this));
  };
  // вернулись на экран, пока бьющий ждёт
  MV.mount = function () {
    const r = mt.apply(this, arguments);
    if (this.m && this.m.dead && this.m.dead.w && PEN.q) PEN.show();
    return r;
  };
  MV.skip = function () {
    if (PEN.q) {
      const d = this.m && this.m.dead;
      if (d) d.w = 0;
      PEN.close();
    }
    return sk.apply(this, arguments);
  };
  MV.loop = function (t) {
    if (cur().s !== 'match' && $('#pen')) PEN.hide();
    lp.call(this, t);
    if (PEN.q) PEN.place();
  };
  const u = uSt.m;
  uSt.m = () => {
    const L = u();
    L.splice(2, 0, uTg('stS:pen', 'Пенальти выбираю сам', SET.pen !== 0, 'Куда бить и куда прыгать вратарю'));
    return L;
  };
}
