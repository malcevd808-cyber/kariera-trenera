'use strict';
// ---------- жеребьёвка: чаша с шарами, свой шар, соперники, таблица ----------
// G.zh: последние жеребьёвки { id, d день, k турнир, r раунд, t вид, me, nt, m письмо, q показать самой }
//   t 'p' пары p [[a, b]...], t 'g' группы g [{ n, t [сборные] }], t 'l' общий этап l [[соперник, 1 дома]].
// Клуб это номер, сборная это код страны. Пары и группы уже составлены в world.js и sborn.js, сцена их только показывает.
const zhN = i => (typeof i === 'string' ? natN(i) : esc(cn(i))),
  zhB = i => (typeof i === 'string' ? badge({ nt: i, c1: '#1B2A63' }) : badge(C(i)));
function zhAdd(z) {
  if (MUTE || !G || !G.u || G.u.sacked || G.ch) return;
  const L = (G.zh = G.zh || []);
  z.id = (L.length ? L[L.length - 1].id : 0) + 1;
  z.d = z.d || G.d;
  if (SET.zh === 0) z.q = 0;
  L.push(z);
  while (L.length > 8) L.shift();
}
// вызывают makeEuro, euroAdvance, cupAdvance
function zhPairs(k, r, p, big) {
  const me = G.u.club;
  if (p.some(x => x.includes(me)))
    zhAdd({ k, r, t: 'p', p: p.map(x => x.slice()), me, m: G.mid, q: big ? 1 : 0 });
}
function zhLeague(k) {
  const me = G.u.club,
    F = G.fx
      .filter(f => f.k === k && typeof f.r === 'number' && (f.h === me || f.a === me))
      .sort((a, b) => a.r - b.r);
  if (F.length)
    zhAdd({ k, r: 'L', t: 'l', l: F.map(f => (f.h === me ? [f.a, 1] : [f.h, 0])), me, q: 1, d: G.d });
}
// группы сборных: g [{ n, t }]
function zhGroups(k, g) {
  const my = G.sb && G.sb.my;
  if (my && g.some(x => x.t.includes(my.c)))
    zhAdd({
      k: 'NT_' + k,
      r: 'G',
      t: 'g',
      nt: 1,
      g: g.map(x => ({ n: x.n, t: x.t.slice() })),
      me: my.c,
      q: 1,
    });
}
const ZHR = {
  L: 'Общий этап',
  G: 'Групповой этап',
};
const ZH = { S: null, z: null, t: 0 };
// что и в каком порядке достают: [место в таблице, кто, подпись]
function zhSteps(z) {
  if (z.t === 'l') return z.l.map(([o, h], i) => [i, o, h ? 'дома' : 'в гостях']);
  if (z.t === 'p') {
    const p = z.p.find(x => x.includes(z.me)),
      o = p[0] === z.me ? p[1] : p[0];
    return [
      [0, z.me, ''],
      [1, o, 'соперник'],
    ];
  }
  const g = z.g.find(x => x.t.includes(z.me)),
    i = g.t.indexOf(z.me);
  return [
    [i, z.me, `Группа ${g.n}`],
    ...g.t.map((c, j) => [j, c, `Корзина ${j + 1}`]).filter(x => x[0] !== i),
  ];
}
const zhSl = (i, c, w) =>
  `<div class="zh-s ${c != null ? 'on' : ''}" data-i="${i}">${c != null ? `${zhB(c)}<span><b class="ell">${zhN(c)}</b>${w ? `<small>${w}</small>` : ''}</span>` : '<i></i>'}</div>`;
function zhTable(z) {
  if (z.t === 'l')
    return `<div class="zh-g l${z.l.length > 6 ? ' two' : ''}">${z.l.map((_, i) => zhSl(i)).join('')}</div>`;
  if (z.t === 'p') {
    // остальные пары: до трёх с полными именами, больше коротко
    const L = z.p.filter(x => !x.includes(z.me)).slice(0, 9),
      s = L.length > 3,
      n = i => (s ? esc(C(i).ab) : zhN(i));
    return `<div class="zh-p">${zhSl(0)}<b class="wd">–</b>${zhSl(1)}</div><div class="zh-o ${s ? 's' : ''}" id="zhO">${L.map(
      x =>
        `<p>${zhB(x[0])}<span class="ell">${n(x[0])}</span><i>–</i><span class="ell">${n(x[1])}</span>${zhB(x[1])}</p>`
    ).join('')}</div>`;
  }
  const g = z.g.find(x => x.t.includes(z.me));
  return `<div class="zh-g g"><h3>Группа ${g.n}</h3>${g.t.map((_, i) => zhSl(i)).join('')}</div><div class="zh-m" id="zhO">${z.g
    .filter(x => x !== g)
    .slice(0, 12)
    .map(x => `<p><b>${x.n}</b>${x.t.map(c => zhB(c)).join('')}</p>`)
    .join('')}</div>`;
}
UN.add('zhr');
USS.zhr = 'comp';
SCR.zhr = a => {
  const z = (G.zh || []).find(x => x.id === a.id);
  if (!z) {
    NAV = [{ s: 'hub', a: { t: 'main' } }];
    return SCR.hub({ t: 'main' });
  }
  const t = compTh(z.k) || { a: uClub().c1 };
  return uFull(
    'zh',
    `<div class="zh-l"><header><small>Жеребьёвка</small><b class="wd" style="${uFit(kName(z.k), TN(15, 20), TN(1.3, 2))}">${kName(z.k)}</b><p>${ZHR[z.r] || RN[z.r] || ''}</p></header><div class="zh-c" id="zhC"></div></div><div class="zh-t"><div class="zh-pot" id="zhQ"></div>${zhTable(z)}</div><div class="zh-f"><button class="u-bt" id="zhF" data-a="zhSk">Сразу итог</button></div>`,
    uMix(stCol(t.a).c1)
  );
};
SCR.zhr.after = a => {
  const z = (G.zh || []).find(x => x.id === a.id);
  if (!z || cur().s !== 'zhr') return;
  z.q = 0;
  if (a.dn) return zhAll(z);
  zhRun(z, a).catch(e => {
    console.warn('жеребьёвка', e && e.message);
    if (cur().a === a) zhAll(z);
  });
};
const zhW = ms => new Promise(r => setTimeout(r, ms));
async function zhRun(z, a) {
  const tk = ++ZH.t,
    live = () => ZH.t === tk && cur().s === 'zhr' && cur().a === a && !a.dn,
    box = $('#zhC'),
    th = compTh(z.k) || { a: '#1F4FD6', b: '#FFFFFF' },
    W = zhSteps(z);
  zhFree();
  let flat = SET.p3 === 0;
  if (!flat)
    try {
      await trxLib();
      if (!live()) return;
      const cv = document.createElement('canvas');
      box.appendChild(cv);
      const S = (ZH.S = new TRX.Zhreb(cv, {
        col: [th.a, '#FFFFFF'],
        n: z.t === 'p' ? Math.min(12, z.p.length * 2) : 11,
      }));
      S.cv = cv;
      const fit = () => S.size(box.clientWidth, box.clientHeight);
      fit();
      let l = performance.now();
      const loop = t => {
        if (ZH.S !== S) return;
        if (cur().s !== 'zhr') return zhFree();
        ZH.raf = requestAnimationFrame(loop);
        if (box.clientWidth !== S.w || box.clientHeight !== S.h) fit();
        let d = Math.min(0.16, Math.max(0, (t - l) / 1000));
        l = t;
        for (; d > 0; d -= 0.02) S.step(Math.min(d, 0.02));
        S.draw();
      };
      ZH.raf = requestAnimationFrame(loop);
    } catch (e) {
      zhFree();
      flat = true;
    }
  if (flat) box.innerHTML = '<div class="zh-fb" id="zhB" style="--b1:' + th.a + '"><i></i></div>';
  await zhW(700);
  for (const [i, c, w] of W) {
    if (!live()) return;
    const q = $('#zhQ');
    if (q)
      q.textContent =
        z.t === 'g'
          ? c === z.me
            ? 'Ваша сборная'
            : w
          : z.t === 'p'
            ? c === z.me
              ? 'Ваш клуб'
              : 'Ваш соперник'
            : `Соперник ${i + 1} из ${W.length}`;
    const ms = W.length > 6 ? 1150 : 1700,
      b = $('#zhB');
    let pos = [0.5, 0.45];
    if (b) {
      b.classList.remove('go');
      void b.offsetWidth;
      b.classList.add('go');
      await zhW(620);
    } else pos = (await Promise.race([ZH.S.pick(ms), zhW(ms * 2.2)])) || pos;
    if (!live()) return;
    SFX.win && SET.snd && SFX.win(c === z.me || W.length === 2 ? 3 : 2);
    await zhFly(box, pos, i, c, z.t === 'l' ? w : '', W.length > 6 ? 420 : 800, live);
    await zhW(W.length > 6 ? 120 : 260);
  }
  if (live()) zhAll(z);
}
// герб раскрывается над шаром и летит в таблицу
async function zhFly(box, pos, i, c, w, hold, live) {
  const ho = document.querySelector('.zh'),
    sl = document.querySelector(`.zh-s[data-i="${i}"]`);
  if (!ho || !sl) return;
  const B = box.getBoundingClientRect(),
    H = ho.getBoundingClientRect(),
    e = document.createElement('div'),
    x = B.left - H.left + B.width * pos[0],
    y = B.top - H.top + B.height * pos[1];
  e.className = 'zh-pop';
  e.innerHTML = `${zhB(c)}<b class="wd">${zhN(c)}</b>`;
  e.style.cssText = `left:${x}px;top:${y}px`;
  ho.appendChild(e);
  await zhW(hold + 260);
  if (!live()) return e.remove();
  const R = sl.getBoundingClientRect(),
    dx = R.left - H.left + Math.min(R.width, R.height > 80 ? R.width : R.height) / 2 - x,
    dy = R.top - H.top + R.height / 2 - y;
  if (e.animate)
    await e
      .animate(
        [
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.3)`, opacity: 0.5 },
        ],
        { duration: 360, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }
      )
      .finished.catch(() => 0);
  e.remove();
  sl.outerHTML = zhSl(i, c, w);
  document.querySelector(`.zh-s[data-i="${i}"]`)?.classList.add('in');
}
// всё на своих местах
function zhAll(z) {
  cur().a.dn = 1;
  ZH.t++;
  document.querySelectorAll('.zh-pop').forEach(e => e.remove());
  for (const [i, c, w] of zhSteps(z)) {
    const s = document.querySelector(`.zh-s[data-i="${i}"]`);
    if (s && !s.classList.contains('on')) s.outerHTML = zhSl(i, c, z.t === 'l' ? w : '');
  }
  const o = $('#zhO'),
    q = $('#zhQ'),
    f = $('#zhF');
  if (o) o.classList.add('on');
  if (q) q.textContent = z.t === 'l' ? 'Ваши соперники' : z.t === 'p' ? 'Ваша пара' : '';
  if (f) {
    f.textContent = 'Дальше';
    f.dataset.a = 'zhEnd';
    f.classList.add('w', 'pri');
  }
}
function zhFree() {
  cancelAnimationFrame(ZH.raf);
  const S = ZH.S;
  ZH.S = null;
  if (!S) return;
  try {
    S.free();
  } catch (e) {}
  S.cv.remove();
}
const zhWait = () => (G && G.zh ? G.zh.find(z => z.q && G.d >= z.d && G.d - z.d < 4) : null);
function zhShow(z) {
  ADV.on = false;
  NAV = [
    { s: 'hub', a: { t: 'main' } },
    { s: 'zhr', a: { id: z.id } },
  ];
  render();
}
Object.assign(ACT, {
  zhSk() {
    const z = (G.zh || []).find(x => x.id === cur().a.id);
    if (z) zhAll(z);
  },
  zhEnd() {
    zhFree();
    const z = zhWait();
    if (z) return zhShow(z);
    if (NAV.length > 2) return back();
    home();
  },
  zhGo(id) {
    go('zhr', { id: +id });
  },
});
{
  const s = stopWhy,
    m = uMlS,
    st = uSt.g;
  stopWhy = b => {
    const z = !G.u.sacked && !G.ch && !(G.cer && G.cer.length) && !G.sum && SET.zh !== 0 ? zhWait() : null;
    if (!z) return s(b);
    zhShow(z);
    saveGame();
    return true;
  };
  // письмо о жеребьёвке: посмотреть ещё раз
  uMlS = i => {
    const z = (G.zh || []).find(x => x.m === i);
    return m(i) + (z ? `<button class="u-bt w" data-a="zhGo:${z.id}">Посмотреть жеребьёвку</button>` : '');
  };
  uSt.g = () => {
    const L = st();
    L.splice(6, 0, uTg('stS:zh', 'Жеребьёвка', SET.zh !== 0, 'Шары, корзины и ваши соперники'));
    return L;
  };
}
