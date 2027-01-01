'use strict';
// ---------- the plan of a match on the screen: the tab «План» of the tactics (also in the pause), a small panel in the match,
// the line before the match and a card of the decision. The numbers are in plan.js ----------
// what is planned now: for the match on the screen or for the next one
function plNow() {
  const m = TX && TX.m;
  if (m) {
    const i = m.usr,
      en = id => {
        const a = m.ag.find(x => x.id === id);
        return a ? a.en : fitNow(P(id));
      };
    return {
      m,
      op: m.ci[1 - i],
      T: m.T[i],
      O: m.T[1 - i],
      E: plEdge(m.T[i], m.T[1 - i], en),
      X: plEdge(m.T[1 - i], m.T[i], en, 1),
    };
  }
  const f = userFx() || nextFx(G.u.club, G.d);
  if (!f) return null;
  const op = f.h === G.u.club ? f.a : f.h,
    t = tacOf(op),
    O = t.bm ? t : { ...t, ...plAi(op, f, t) },
    T = tacOf(G.u.club);
  return { f, op, T, O, E: plEdge(T, O), X: plEdge(O, T, null, 1) };
}
const plPc = v => `${v > 0.004 ? '+' : v < -0.004 ? '−' : ''}${Math.abs(Math.round(v * 100))}%`;
// people of a strip: k 'a' those who attack, 'd' those who defend
function plWho(t, l, k) {
  const W = k === 'a' ? LWA : LWD;
  return FORM[t.f]
    .map((s, i) => [t.xi[i] == null ? null : P(t.xi[i]), plW(s[2])[l] * W[s[0]] * (s[0] === 'GK' ? 0 : 1)])
    .filter(x => x[0] && x[1] > 0.2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, l === 1 ? 2 : 1)
    .map(x => sn(x[0]));
}
const PLAR = '<path d="M4 12h14M13 6l6 6-6 6"/>',
  PLSH = '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>';
function plPit(q) {
  const { T, O, E } = q,
    z = (k, l) => {
      const at = k === 'fl',
        on = (T[k] || 0) === l + 1,
        // left half: their attack against our defence
        a = at ? E.my.a[l] : E.my.d[l],
        b = at ? E.op.d[2 - l] : E.op.a[2 - l],
        d = Math.round(a) - Math.round(b),
        w = at ? plWho(T, l, 'a') : plWho(T, l, 'd'),
        v = at ? plWho(O, 2 - l, 'd') : plWho(O, 2 - l, 'a'),
        hot = at ? plM(O.pf || 0) === l + 1 : plM(O.fl || 0) === l + 1;
      return `<button class="pl-z ${at ? 'a' : 'd'} ${on ? 'on' : ''} ${hot ? 'hot' : ''}" data-a="plF:${k}:${l + 1}" aria-label="${at ? 'Атаковать' : 'Закрыть'} ${at ? PLN3[l] : PLA[l]}">${uSv(at ? PLAR : PLSH)}<b class="${d > 1 ? 'up' : d < -1 ? 'dn' : ''}">${Math.round(a)}<i>:</i>${Math.round(b)}</b><span class="ell">${esc(w.join(', '))}</span><span class="ell o">${esc(v.join(', '))}</span>${hot ? `<em>${at ? 'они закрыли' : 'они идут сюда'}</em>` : ''}</button>`;
    };
  return `<div class="pl-l"><div class="pl-h"><b>Что закрываем</b><b>Где атакуем</b></div><div class="pl-p"><i class="pl-m"></i>${[
    0, 1, 2,
  ]
    .map(l => z('pf', l) + z('fl', l))
    .join('')}</div><p class="m">Первое число наше, второе их. Второе нажатие отменяет.</p></div>`;
}
function plB() {
  const q = plNow();
  if (!q) return '<div class="gv-0"><b class="wd">Матчей впереди нет</b></div>';
  const { T, O, E, X, op, m } = q,
    S = PLS[O.st || 0],
    L = E.L.concat(X.L.filter(x => x[2]).map(x => [x[0], -x[1], x[2]])).sort(
      (a, b) => Math.abs(b[1]) - Math.abs(a[1])
    ),
    a = E.a - X.d,
    d = X.a - E.d,
    ops = (O.xi || []).filter((id, i) => id != null && FORM[O.f][i][0] !== 'GK').map(P),
    our = (T.xi || []).filter((id, i) => id != null && FORM[T.f][i][0] !== 'GK').map(P),
    by = (x, y) => y.o - x.o,
    sl = (k, t, x, none, A) => {
      const p = x != null ? P(x) : null;
      U.sl['pl' + k] = {
        t,
        v: x ?? '',
        L: () => [
          ['', none],
          ...A.slice()
            .sort(by)
            .map(p => [p.id, `${esc(sn(p))}, ${PN[p.pos[0]]}`, `рейтинг ${p.o}`]),
        ],
        f: v => ACT.plS(k, v),
      };
      return `<button data-a="uSl:pl${k}">${p ? face(p) : '<span></span>'}<span><small>${t}</small><b class="ell">${p ? esc(sn(p)) : none}</b></span></button>`;
    };
  return `${plPit(q)}<div class="pl-r sc" data-k="plr"><div class="pl-o">${badge(C(op))}<span><b class="ell">${esc(cn(op))}: ${S.n.toLowerCase()}</b><span>${S.t}</span><span class="gv-h">${O.seen && !m ? `Они смотрели ваши матчи и ждут атаку ${PLN3[O.seen - 1]}` : S.w}</span></span></div><div class="pl-e"><div><small>Наши голы</small><b class="${a > 0.01 ? 'up' : a < -0.01 ? 'dn' : ''}">${plPc(a)}</b></div><div><small>Их голы</small><b class="${d < -0.01 ? 'up' : d > 0.01 ? 'dn' : ''}">${plPc(d)}</b></div></div><div class="pl-w">${
    L.slice(0, m ? 4 : 5)
      .map(x => `<p class="${x[1] > 0 ? 'up' : 'dn'}"><i>${x[1] > 0 ? '+' : '−'}</i>${esc(x[2])}</p>`)
      .join('') || '<p>Пока обычный план. Выберите полосу на поле.</p>'
  }</div><div class="pl-s">${sl('mk', 'Кого опекать', T.mk, 'Никого', ops)}${sl('vp', 'Играть через', T.vp, 'Всю команду', our)}</div></div>`;
}
TXT.splice(1, 0, ['pln', 'План']);
TI.pln = '<path d="M5 18c0-6 6-3 6-8s4-4 7-4M15 3l3.500 3L15 9"/><path d="M4 5l3 3M7 5 4 8"/>';
{
  const o = uTacB;
  uTacB = () => (TX.tab === 'pln' ? plB() : o());
}
ACT.plF = (k, v) => {
  const t = TX.t;
  t[k] = t[k] === +v ? 0 : +v;
  if (TX.m && TX.m.pl) PLN.edge(TX.m);
  txR();
};
ACT.plS = (k, v) => {
  TX.t[k] = v === '' ? null : +v;
  if (TX.m && TX.m.pl) PLN.edge(TX.m);
  txR();
};
ACT.plGo = () => {
  go('tac');
  TX.tab = 'pln';
  render();
};
// the line-up may have lost the man through whom we play
{
  const f = fixTac;
  fixTac = () => {
    f();
    const t = G.u.tac;
    if (t.vp != null && !t.xi.includes(t.vp)) t.vp = null;
  };
}
// ---------- before the match ----------
{
  const o = uPage;
  uPage = x => {
    if (x.k === 'pre' && x.foot) {
      const q = plNow();
      if (q) {
        const n = PLS[q.O.st || 0].n,
          my = q.T.fl ? 'Атака ' + PLN3[q.T.fl - 1] : 'План не выбран';
        if (!cvOn()) x.foot.splice(1, 0, ['', 'План на матч', 'plGo']);
        if (TBL())
          x.b = x.b.replace(
            /<p class="u-pfm m">.*?<\/p>/,
            `<button class="pl-b" data-a="plGo"><span><small>Схема ${q.f.h === G.u.club ? q.T.f : q.O.f}</small><b>${q.f.h === G.u.club ? my : n}</b></span><span><small>Схема ${q.f.h === G.u.club ? q.O.f : q.T.f}</small><b>${q.f.h === G.u.club ? n : my}</b></span></button>`
          );
      }
    }
    if (x.t === 'Тактика' && x.foot && cur().s === 'tkb' && !cvOn())
      x.foot.push(['', 'План на матч', 'plGo']);
    return o(x);
  };
}
{
  const o = tasks;
  tasks = () => {
    const L = o(),
      f = userFx();
    if (f && f.k !== 'FR' && !G.u.tac.fl && !G.u.tac.pf) {
      const c = f.h === G.u.club ? f.a : f.h;
      L.splice(1, 0, { i: 'pln', t: `План на «${cn(c)}»`, a: 'cPrep', h: 1 });
      L.splice(3);
    }
    return L;
  };
}
// ---------- the panel in the match ----------
const PLH = { id: 0, t: 0, s: '' };
function plHud(m) {
  const box = $('#mv');
  if (!box || !m.pl || m.usr < 0) return;
  let e = $('#plw');
  if (!e) {
    e = document.createElement('div');
    e.id = 'plw';
    $('#ov').insertAdjacentElement('beforebegin', e);
    PLH.s = '';
    PLH.id = m.pl.nw ? m.pl.nw.id : 0;
  }
  const i = m.usr,
    t = m.T[i],
    o = m.T[1 - i],
    open = SET.plw ?? (TBL() && !smOn() ? 1 : 0),
    pc = w => {
      const s = w[0] + w[1] + w[2];
      return w.map(x => (s > 1.5 ? Math.round((x / s) * 100) : 0));
    },
    A = pc(m.pl.w[i]),
    D = pc(m.pl.w[1 - i]),
    c = plM(o.pf || 0),
    // two of the three are enough to understand
    row = (k, n, V, hot) =>
      `<div><small>${n}</small>${[0, 1, 2]
        .map(
          l =>
            `<button data-a="plW:${k}:${l + 1}" class="${(t[k] || 0) === l + 1 ? 'on' : ''} ${hot === l + 1 ? 'hot' : ''}"><b>${['Слева', 'Центр', 'Справа'][l]}</b><i>${V[l]}%</i></button>`
        )
        .join('')}</div>`,
    e1 = m.pl.E ? m.pl.E[i] : null,
    h = `<button class="pl-t" data-a="plT" aria-expanded="${!!open}">План<b class="${e1 && e1.a + e1.d > 0.03 ? 'up' : e1 && e1.a + e1.d < -0.03 ? 'dn' : ''}">${e1 ? plPc(e1.a + e1.d) : ''}</b></button>${open ? row('fl', 'Атакуем', A, c) + row('pf', 'Закрываем', [D[2], D[1], D[0]], plM(o.fl || 0)) + hdOrd(m) : ''}`;
  if (h !== PLH.s) {
    PLH.s = h;
    e.innerHTML = h;
  }
  const w = m.pl.nw;
  if (w && w.id !== PLH.id) {
    PLH.id = w.id;
    let b = $('#plm');
    if (!b) {
      b = document.createElement('div');
      b.id = 'plm';
      e.insertAdjacentElement('afterend', b);
    }
    b.innerHTML = `<b>${esc(w.t.replace(/^[^:]*: с/, 'С').replace(/^[^:]*: /, ''))}</b>`;
    b.classList.remove('in');
    void b.offsetWidth;
    b.classList.add('in');
    e.classList.remove('fl');
    void e.offsetWidth;
    e.classList.add('fl');
    if (typeof SFX.tick === 'function') SFX.tick();
  }
}
ACT.plT = () => {
  SET.plw = (SET.plw ?? (TBL() && !smOn() ? 1 : 0)) ? 0 : 1;
  saveSet();
  PLH.s = '';
  if (MV.m) plHud(MV.m);
};
ACT.plW = (k, v) => {
  const m = MV.m;
  if (!m || !m.pl) return;
  const t = m.T[m.usr];
  t[k] = t[k] === +v ? 0 : +v;
  // it is a word from the touchline and the plan of this match only
  PLN.edge(m);
  PLH.s = '';
  plHud(m);
};
{
  const lp = MV.loop;
  let t0 = 0;
  MV.loop = function (t) {
    lp.call(this, t);
    if (this.m && t - t0 > 300) {
      t0 = t;
      plHud(this.m);
    }
  };
}
// ---------- the assistant leads a match of the fast-forward: an even plan, the one of the coach is kept ----------
{
  const s = simAuto;
  simAuto = f => {
    const t = G.u.tac,
      k = [t.fl, t.pf, t.vp];
    t.fl = t.pf = 0;
    t.mk = t.vp = null;
    const r = s(f);
    [t.fl, t.pf, t.vp] = k;
    return r;
  };
}
// ---------- a card of the decision: to change the side ----------
RSV.lane = {
  n: 'Сменить край',
  s: '',
  i: '<path d="M4 7h12l-3-3M20 17H8l3 3"/>',
  f: t => Object.assign(t, { fl: RSH.ln + 1 }),
  ok: (a, b) => b > a,
  y: ['Новый край сработал', 'Соперник успел закрыться'],
};
{
  const a = rsAsk;
  rsAsk = () => {
    const m = RSH.m,
      i = rsU();
    if (m.pl) {
      PLN.edge(m);
      const E = m.pl.E[i],
        c = plM(m.T[1 - i].pf || 0) - 1,
        L = [0, 1, 2].filter(l => l !== (m.T[i].fl || 0) - 1 && l !== c).sort((x, y) => E.df[y] - E.df[x]),
        l = (RSH.ln = L[0]),
        w = plWho(m.T[1 - i], 2 - l, 'd');
      RSV.lane.n = `Атаковать ${PLN3[l]}`;
      RSV.lane.s =
        c >= 0 && m.T[i].fl === c + 1
          ? `${PLA[c][0].toUpperCase()}${PLA[c].slice(1)} они закрыли`
          : w[0]
            ? `Там играет ${esc(w[0])}`
            : 'Там у них слабее';
    }
    a();
  };
}
// ---------- after the match: where the attacks went ----------
function plRes(r, f) {
  if (!r || !r.pl) return '';
  const i = f.h === G.u.club ? 0 : 1,
    B = z => {
      const s = z[0] + z[1] + z[2] || 1;
      return `<div class="pl-q">${z.map((x, l) => `<span style="flex:${Math.max(12, Math.round((x / s) * 100))}"><b>${Math.round((x / s) * 100)}%</b><small>${['слева', 'центр', 'справа'][l]}</small></span>`).join('')}</div>`;
    };
  return `<h3>Откуда шли атаки</h3><p class="m">Мы</p>${B(r.pl.z[i])}<p class="m">Соперник</p>${B(r.pl.z[1 - i])}`;
}
