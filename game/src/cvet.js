'use strict';
// ---------- the look «Цвет»: every section has its own colour and its own big 3D figure, few words, large numbers, one main thing on a page.
// The figures are drawn in Blender (art/cvet.py): img/cv/<section>.webp with the figure, <section>-b.webp without it.
// SET.vw 1 (default) this look, 0 the look of 5.4 with its six themes (svezh.js). Loaded after all other files ----------
const cvOn = () => (SET.vw ?? 1) === 1;
// section: [deep, middle, light], the same as in art/cvet.py. The first one takes the colour of the club
const CVC = {
  main: ['#6a0610', '#cf1723', '#ff5a3c'],
  team: ['#260a7a', '#5526dc', '#b06bff'],
  tac: ['#034029', '#0b8450', '#5ff0a0'],
  tr: ['#051f70', '#124ad8', '#44c2ff'],
  sea: ['#701b00', '#cf460a', '#ffb02e'],
  klu: ['#033c50', '#08758f', '#4fe6e6'],
  off: ['#5f0638', '#bd1a64', '#ff7aa8'],
  // the draft: its picture has all the colours from violet to gold
  dra: ['#34108a', '#8a1fb4', '#ff9a3c'],
};
const cvHsv = h => {
    const [r, g, b] = hx(h).map(v => v / 255),
      M = Math.max(r, g, b),
      d = M - Math.min(r, g, b),
      q = d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
    return [q * 60, M ? d / M : 0, M];
  },
  cvHex = (h, s, v) => {
    const f = n => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    };
    return '#' + f(5) + f(3) + f(1);
  };
// a colour turned into a tone: [hue, saturation], null for the red of the pictures. Black and white become steel
function cvTone(c = uSolid(uClub())) {
  const [h, s, v] = cvHsv(c);
  if (s < 0.25 || v < 0.14) return [s < 0.06 || v < 0.14 ? 216 : h, 0.34];
  // deep yellow turns into mud, amber does not
  return s > 0.6 && (h > 345 || h < 12) ? null : [h > 40 && h < 72 ? 36 : h, clamp(s, 0.6, 0.95)];
}
// yellow, green and blue of the same strength are brighter than red: they are made deeper until white letters are seen on them
function cvLim(h, s) {
  let v = 0.76;
  while (v > 0.3 && 1.05 / (lum(cvHex(h, s, v)) + 0.05) < 4.3) v -= 0.02;
  return v;
}
const cvPal = (k, c) => {
  const t = k === 'main' && cvTone(c);
  if (!t) return CVC[k];
  const [h, s] = t,
    v = cvLim(h, s);
  return [
    cvHex(h, Math.min(1, s * 1.05), v * 0.48),
    cvHex(h, s, v),
    cvHex((h + 14) % 360, s * 0.8, Math.min(1, v * 1.35)),
  ];
};
// the section a screen belongs to
const cvSec = (c = cur()) =>
  /^df/.test(c.s)
    ? 'dra'
    : !G || !NAV.length || NAV[0].s !== 'hub' || ['pre', 'rsh', 'post', 'match'].includes(c.s)
      ? 'main'
      : krSec();

// ---------- the picture behind a page: with the figure on the first pages and where a list is empty, without it under a player ----------
const CVPX = {}; // pictures in the colour of another club: { 'main-b': [tone, address] }
const CVB = { k: '', t: 0 };
const cvImg = u =>
  new Promise((r, j) => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = j;
    i.src = u;
  });
async function cvPaint(f, t, key = f) {
  const id = t.join(),
    o = CVPX[key];
  if (o && o[0] === id) return o[1];
  const i = await cvImg(`img/cv/${f}.webp`),
    e = document.createElement('canvas'),
    W = (e.width = 1600),
    H = (e.height = 1000),
    x = e.getContext('2d', { willReadFrequently: true });
  x.drawImage(i, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H),
    a = d.data,
    [h0, s0] = t,
    kv = Math.min(1, cvLim(h0, s0) / 0.72);
  for (let p = 0; p < a.length; p += 4) {
    const r = a[p],
      g = a[p + 1],
      b = a[p + 2],
      X = r > g ? (r > b ? r : b) : g > b ? g : b,
      n = r < g ? (r < b ? r : b) : g < b ? g : b,
      q = X - n;
    if (!q) continue;
    const M = X * (1 - (1 - kv) * (q / X));
    // the picture is red: what differs from red is kept as a small turn of the hue
    let h = h0 + (X === r ? ((g - b) / q) * 60 : 0);
    if (h < 0) h += 360;
    const s = (q / X) * s0 * 1.06,
      lo = M * (1 - (s > 1 ? 1 : s)),
      z = (h / 60) % 6,
      k = z | 0,
      u = M - (M - lo) * (z - k),
      v = lo + (M - lo) * (z - k);
    a[p] = k === 0 || k === 5 ? M : k === 1 ? u : k === 4 ? v : lo;
    a[p + 1] = k === 1 || k === 2 ? M : k === 0 ? v : k === 3 ? u : lo;
    a[p + 2] = k === 3 || k === 4 ? M : k === 2 ? v : k === 5 ? u : lo;
  }
  x.putImageData(d, 0, 0);
  const u = URL.createObjectURL(await new Promise(r => e.toBlob(r, 'image/jpeg', 0.92)));
  if (o) URL.revokeObjectURL(o[1]);
  CVPX[key] = [id, u];
  return u;
}
// two teams against each other (art/draft_fon.py, vs): the left side of the picture is red, the right one is blue,
// both get the colours of the teams, white light stays white
async function cvSmash(a, b) {
  const id = a + b,
    o = CVPX.smash;
  if (o && o[0] === id) return o[1];
  const i = await cvImg('img/cv/vs.webp'),
    e = document.createElement('canvas'),
    W = (e.width = 1600),
    H = (e.height = 1000),
    x = e.getContext('2d', { willReadFrequently: true }),
    K = [a, b].map(c => hx(cvPal('main', c)[1]).map(v => v / 222));
  x.drawImage(i, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H),
    q = d.data,
    [[ar, ag, ab], [br, bg, bb]] = K;
  for (let p = 0; p < q.length; p += 4) {
    // grey light of the picture would make the colours pale: only strong white is kept
    const g = Math.min(q[p], q[p + 1], q[p + 2]),
      w = (g * g) / 255,
      m = q[p] - g,
      n = q[p + 2] - g;
    q[p] = w + m * ar + n * br;
    q[p + 1] = w + m * ag + n * bg;
    q[p + 2] = w + m * ab + n * bb;
  }
  x.putImageData(d, 0, 0);
  const u = URL.createObjectURL(await new Promise(r => e.toBlob(r, 'image/jpeg', 0.92)));
  if (o) URL.revokeObjectURL(o[1]);
  CVPX.smash = [id, u];
  return u;
}
// the picture of the next page is made while the last cards are being chosen
const cvSmWarm = () => {
  const t = DF && DF.t;
  if (cvOn() && t && t.length > 1) cvSmash(...kits(C(DFI), C(DFI + 1)).map(k => k.c)).catch(() => 0);
};
// cards in the air over the picture of the draft, light running along the crack between two teams
const cvAir = (k, vs) =>
  typeof zvOn === 'function' && !zvOn()
    ? ''
    : vs
      ? '<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><path pathLength="100" d="M873-694 780-241 898 63 735 352 878 613 716 911 839 1195"/></svg>'
      : k === 'dra'
        ? [1, 2, 3, 4, 5, 6].map(n => `<img class="k${n}" alt="" src="img/cv/dra-${n}.webp">`).join('')
        : '';
// vs: the colours of the two teams. Then every side of the screen has its own figure
async function cvPut(k, fig, vs, sm) {
  // the figure itself is drawn by zhiv.js: then the picture behind has none
  const df = k === 'dra',
    z = !vs && !df && typeof zvShow === 'function' && zvShow(k, fig);
  if ((vs || df) && typeof zvHide === 'function') zvHide();
  const t = k === 'main' ? cvTone() : null,
    f = k + (fig && !z ? '' : '-b'),
    id = vs ? (sm ? 'sm' + sm + '|' : 'vs|') + vs : f + '|' + (t || '');
  if (CVB.k === id) return;
  const first = !CVB.k;
  CVB.k = id;
  const n = ++CVB.t,
    get = async (q, w, key) => {
      const u = `img/cv/${q}.webp`;
      try {
        if (w) return await cvPaint(q, w, key);
        await cvImg(u);
      } catch (e) {}
      return u;
    },
    L = sm
      ? [await cvSmash(...vs).catch(() => 'img/cv/dra-b.webp')]
      : vs
        ? [await get('main-b', cvTone(vs[0]), 'vs0'), await get('main-b', cvTone(vs[1]), 'vs1')]
        : [await get(f, t, f)];
  if (n !== CVB.t) return;
  const b = $('#cvb'),
    e = document.createElement('i'),
    o = [...b.querySelectorAll('i')];
  if (vs && !sm)
    e.innerHTML = L.map((u, i) => `<b class="v${i}" style="background-image:url('${u}')"></b>`).join('');
  else {
    e.style.backgroundImage = `url("${L[0]}")`;
    if (sm) {
      e.style.backgroundPosition = '50% 50%';
      if (sm > 1) e.style.cssText += ';transform-origin:100% 50%;transform:scale(1.35)';
    }
    e.innerHTML = cvAir(k, sm);
  }
  if (first) e.className = 'on';
  b.insertBefore(e, b.querySelector('canvas'));
  requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('on')));
  setTimeout(() => o.forEach(x => x.remove()), 560);
}
function cvSync() {
  const r = document.documentElement,
    on = cvOn();
  if (!on) return;
  const c = cur(),
    k = cvSec(c),
    sm = typeof DF !== 'undefined' && DF && (c.s === 'dfv' || (c.s === 'dfr' && dfDuo())),
    sd =
      sm &&
      (c.s === 'dfv' ? [0, 1].map(i => userFx() && userFx()[i ? 'a' : 'h']) : DF.rs.a.map(i => DFI + i)),
    vs = sd && sd[0] && sd.map((x, i) => kits(C(sd[0]), C(sd[1]))[i].c),
    p = vs ? cvPal('main', vs[0]) : cvPal(k),
    hub = c.s === 'hub';
  r.style.setProperty('--d3', hx(p[0]).join(' '));
  r.style.setProperty('--m3', hx(p[1]).join(' '));
  r.style.setProperty('--l3', hx(p[2]).join(' '));
  r.dataset.sec = k;
  // a player, a crest or the photo of the owner stands in the middle himself, there is no figure then
  const fig = hub ? c.a.t !== 'main' || !cMan() : c.s === 'menu' ? !SET.me : !!$('.cv-e');
  r.dataset.fig = fig ? 1 : 0;
  r.dataset.hub = hub || c.s === 'menu' ? 1 : 0;
  const f = (c.s === 'pre' || c.s === 'rsh') && userFx();
  r.dataset.vs = f || vs ? 1 : 0;
  if (vs) cvPut(k, 0, vs, c.s === 'dfr' ? 2 : 1);
  else if (f) {
    const q = kits(C(f.h), C(f.a));
    cvPut(k, fig, [q[0].c, q[1].c]);
  } else if (c.s !== 'match') cvPut(k, fig);
  else if (typeof zvHide === 'function') zvHide();
  const t = cvTone(),
    m = typeof zvOn === 'function' && zvOn() ? 'main-b' : 'main';
  if (t && !(CVPX[m] && CVPX[m][0] === t.join()) && !CVB.w) {
    CVB.w = setTimeout(() => {
      CVB.w = 0;
      if (cvOn() && cur().s !== 'match') cvPaint(m, t).catch(() => 0);
    }, 2500);
  }
}
{
  const r = render;
  render = keep => {
    r(keep);
    cvSync();
  };
}

// ---------- colours and letters ----------
{
  const s = uSec,
    st = uThSet,
    f = uFit,
    m = uMix,
    hr = uHero;
  // [light, middle, deep, accent]: the whole section is in one colour, the accent is white
  uSec = c => {
    if (!cvOn()) return s(c);
    const p = cvPal(cvSec(c));
    return [p[2], p[1], p[0], '#ffffff'];
  };
  uMix = a => {
    if (!cvOn()) return m(a);
    const p = cvPal(G && NAV.length && NAV[0].s === 'hub' ? krSec() : 'main');
    return [p[2], p[1], p[0], '#ffffff'];
  };
  uThSet = () => {
    st();
    const e = document.documentElement;
    e.classList.toggle('cv', cvOn());
    if (cvOn()) {
      e.dataset.th = 'cv';
      e.dataset.fo = 'n';
    } else {
      for (const k of ['--d3', '--m3', '--l3']) e.style.removeProperty(k);
      CVB.k = '';
      const b = $('#cvb');
      if (b) b.innerHTML = '';
    }
  };
  // cards have inner margins: the names in the menus get a little less room
  uFit = (t, w, mx, q) =>
    cvOn() && !q
      ? f(t, NAV.length && ['newc', 'chal', 'chc'].includes(cur().s) ? w * 0.84 : w, mx, '600 100px "Cvet"')
      : q
        ? f(t, w, mx, q)
        : f(t, w, mx);
  // a big player is not painted into the colour of the page: the page fades him out itself
  uHero = (b, p, col, ...r) => hr(b, p, cvOn() ? '' : col, ...r);
  uThSet();
}

// ---------- the frame: names of the pages above, sections as pictures in a capsule below ----------
{
  const rail = krRail,
    strip = krStrip;
  krRail = () => {
    if (!cvOn()) return rail();
    const s = krSec(),
      pre = cur().s === 'pre', // before the match there is only the match
      [i, n, a] = krDo();
    return `<nav class="kr ${krBig() ? '' : 'nog'}" id="kr"><div class="kr-l ${pre ? 'no' : ''}">${Object.keys(
      KRS
    )
      .map(
        k =>
          `<button class="${k === s ? 'on' : ''}" data-a="kr:${k}" data-kr="${k}" aria-label="${KRS[k].n}">${uSv(UIC[k], 1.8)}<span>${KRS[k].n}</span>${krBd(krCnt(k))}</button>`
      )
      .join(
        ''
      )}</div>${!krBig() ? '' : `<button class="kr-g ${i}" data-a="${a}" data-pb="Y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" aria-hidden="true">${KRG[i]}</svg><span>${pre && TBL() ? 'Начать матч' : n}</span></button>`}</nav>`;
  };
  // letters and the phone are shown only when something waits there, the money where it is spent
  krStrip = ([s, i]) => {
    if (!cvOn()) return strip([s, i]);
    const L =
        s === 'tac'
          ? txL().map(([k, n]) => [n, 'txTab:' + k, TX && TX.tab === k])
          : KRS[s].L.map((p, j) => [p[1], `kr:${s}:${j}`, j === i, p[2] ? KRN[p[2]]() : 0]),
      m = s === 'main' ? 0 : unread(),
      t = s === 'main' ? 0 : tlUn();
    return `<div class="kr-s"><div class="kr-t sc-x">${L.map(([n, a, on, b]) => `<button class="${on ? 'on' : ''}" data-a="${a}">${n}${krBd(b)}</button>`).join('')}</div><span class="u-sp"></span>${
      m ? `<button class="kr-i" data-a="kr:main:1" aria-label="Почта">${uSv(UIC.in)}${krBd(m)}</button>` : ''
    }${
      t
        ? `<button class="kr-i" data-a="kr:main:2" aria-label="Телефон">${uSv(UIC.tel)}${krBd(t)}</button>`
        : ''
    }<button class="kr-i" data-a="uMore" aria-label="Ещё">${uSv(UIC.more)}</button>${['team', 'tac', 'sea'].includes(s) ? '' : krMoney()}</div>`;
  };
}

// ---------- a page: two buttons at most, the rest is in «Ещё»; names of the third level are one button with a list ----------
const CVK = new Set(
  'moP,uPl,uActs,txAuto,uTxP,tkGo,cmpS,go:skip,go:gaw,uOfP,simM,go:spon,epS,muAdd,acP,dlX'.split(',')
); // what stays on the page
const CVX = new Set(
  'menu,newc,saves,edit,edp,data,photos,music,look,lica,intro,nophoto,chal,chc,che,chw,gl,neg,dl,press,mdp,yp'.split(
    ','
  )
); // pages that keep all their buttons
const CVM = { L: [], T: [] };
ACT.cvM = () =>
  uSheet(
    'Ещё',
    CVM.L.map(([, n, a]) => ({ n, f: () => uDo(a) }))
  );
ACT.cvT = () =>
  uSheet(
    'Показать',
    CVM.T.map(([n, a, on, b]) => ({ n: n + (b ? ` <em class="u-bd1">${b}</em>` : ''), on, f: () => uDo(a) }))
  );
{
  const nav = uNav,
    page = uPage,
    more = ACT.uMore;
  uNav = L => {
    if (!cvOn() || L.length < 3 || CVX.has(cur().s) || cur().s === 'set') return nav(L);
    CVM.T = L;
    const o = L.find(x => x[2]) || L[0],
      b = L.some(x => x !== o && x[3]);
    return `<nav class="u-tb cv-s"><button class="on" data-a="cvT">${o[0]}<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.500 6 6l4.500-4.500" fill="none" stroke="currentColor" stroke-width="2"/></svg>${b ? '<i class="cv-o"></i>' : ''}</button></nav>`;
  };
  uPage = o => {
    CVM.L = [];
    if (!cvOn()) return page(o);
    const c = cur(),
      F = (o.foot || [['B', 'Назад', 'back']]).filter(Boolean),
      rt = krOn() && krRoot();
    let foot = F;
    if (c.s === 'club') F.push(['', 'Стадион', 'stGo:' + c.a.id]);
    if (c.s === 'pre' && userFx())
      F.push(
        ['', 'Только моменты', 'moP'],
        ['', 'План на матч', 'plGo'],
        ['', 'Форма', 'cvU'],
        ...(kl().sf.an ? [['', 'Аналитик', 'kAn']] : [])
      );
    if (!CVX.has(c.s)) {
      const key = a => a.split(':')[0],
        keep = x => x[2] === 'back' || CVK.has(x[2]) || CVK.has(key(x[2])),
        K = F.filter(keep);
      CVM.L = F.filter(x => !keep(x));
      foot = K;
      // one hidden button is not worth a list
      if (CVM.L.length === 1 && K.filter(x => x[2] !== 'back').length < 2 && !rt) {
        foot = [...K, CVM.L[0]];
        CVM.L = [];
      } else if (CVM.L.length && !rt) foot = [...K, ['', 'Ещё', 'cvM']];
    }
    return page({
      ...o,
      foot,
      // plain notes in the corner are not shown
      r: /^<span class="u-n">[^<]*<\/span>$/.test(o.r || '') ? '' : o.r,
    });
  };
  // the buttons of the page stand first in the general list
  ACT.uMore = () => {
    if (!cvOn() || !CVM.L.length) return more();
    uSheet('Ещё', [
      ...CVM.L.map(([, n, a]) => ({ n, f: () => uDo(a) })),
      { n: 'Сохранить игру', f: () => ACT.save() },
      { n: 'Настройки', f: () => ACT.uSetG() },
      { n: 'Выйти в главное меню', f: () => ACT.exit() },
    ]);
  };
}

// ---------- parts: a rating in a ring, a ring with a share ----------
const cvRing = (v, t, c = '') =>
  `<span class="cv-r ${c}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle cx="40" cy="40" r="35" style="stroke-dasharray:${(219.9 * clamp(v, 0, 1)).toFixed(1)} 220"/></svg><b>${t}</b></span>`;
{
  const d = uDm;
  uDm = (v, x) =>
    cvOn()
      ? `<span class="u-dm">${cvRing((v - 40) / 59, v)}${x ? `<em class="${x > 0 ? 'up' : 'dn'}">${x > 0 ? '+' : '−'}${Math.abs(x)}</em>` : ''}</span>`
      : d(v, x);
}
// columns that are not shown: the key of a list and the titles
const CVL = {
  sr: ['Возр.'],
  trn: ['Возр.'],
  ac: ['Возраст', 'Возр.'],
  tg: ['Рейт.'],
  mg: ['Схема'],
  jb: ['Сила'],
};
// a table shows what is needed for a choice, the rest is at the chosen player
const cvCol = (T, t) =>
  t === 'st' ? { ...T, w: () => TN([3.1, 2.9, 2.9], [3.6, 3.8, 3.2]), c: T.c.filter(x => x[0] !== 'm') } : T;
// an empty list: one phrase in large letters and the figure of the section. The first sentence is the phrase, the rest stays small
{
  const tab = uTab;
  uTab = o => {
    if (!cvOn()) return tab(o);
    if (!o.L.length && !['sr'].includes(o.k)) {
      const [a, ...b] = (o.e || 'Список пуст.').split(/(?<=\.) /);
      return `<div class="cv-e"><b class="wd">${a.replace(/\.$/, '')}</b>${b.length ? `<p>${b.join(' ')}</p>` : ''}</div>`;
    }
    const d = CVL[o.k];
    return tab(d ? { ...o, c: o.c.filter(x => !d.includes(x[1])) } : o);
  };
}
// a tile below: [action, number or picture, word, more]
const cvTl = (a, v, t, o = {}) =>
  `<button class="cv-t ${o.c || ''}" data-a="${a}">${typeof v === 'string' && v[0] === '<' ? v : `<b class="wd" style="${uFit(v, TN(4.4, o.w || 6.4), TN(1.5, 2.3))}">${v}</b>`}<span>${t}</span>${o.d ? '<i class="cv-o"></i>' : ''}</button>`;
// a first page: what is the main thing on the left, the figure on the right, tiles below
const cvHub = (m, T, x = '') =>
  `<div class="cv-h"><div class="cv-m" id="cvM">${m}</div>${x}<div class="cv-g">${T.filter(Boolean).join('')}</div></div>`;

// ---------- the search: three filters on the page, the rest is in a list ----------
const cvFil = () => {
  // the lists of the hidden filters are made here too: «Отбор» opens them
  uFil('age', 'Возраст', 45);
  uFil('o', 'Рейтинг', 60);
  return `<button class="u-pi ${SF.age !== 45 || SF.o !== 60 || SF.tl ? 'on' : ''}" data-a="cvFl"><b>Отбор</b></button>`;
};
ACT.cvFl = () =>
  uSheet('Отбор', [
    { n: 'Возраст', s: SF.age === 45 ? '' : `до ${SF.age}`, f: () => ACT.uSl('fage') },
    { n: 'Рейтинг', s: `от ${SF.o}`, f: () => ACT.uSl('fo') },
    { n: 'Контракт истекает', on: !!SF.tl, f: () => ACT.uSrC() },
  ]);

// the kit for the match
ACT.cvU = () => {
  modal(
    `<div class="u-st"><h2>Форма</h2><button class="u-no" data-a="closeM" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${fmSel(userFx())}`
  );
  $('.modal').classList.add('u-md');
};
{
  const k = ACT.fmKt;
  ACT.fmKt = i => {
    if (cvOn()) closeM();
    k(i);
  };
}

// ---------- the centre ----------
const cvDn = () => tasks().filter(t => !/Непрочитанные письма|Трансферное окно/.test(t.t));
ACT.cvD = () =>
  uSheet(
    'Дела',
    cvDn().map(t => ({ n: esc(t.t), f: () => uDo(t.a) }))
  );
ACT.cvZ = () => {
  modal(
    `<div class="u-st"><h2>Задачи</h2><button class="u-no" data-a="closeM" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="cv-z">${zList()}</div>`
  );
  $('.modal').classList.add('u-md');
  zBars();
};
for (const k of ['zdG', 'zdP', 'zdI']) {
  const o = ACT[k];
  ACT[k] = (...a) => {
    if (cvOn() && $('.cv-z')) closeM();
    o(...a);
  };
}
const CVFF =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 6v12l8-6zM12 6v12l8-6z"/></svg>';
function cvMain() {
  const f = userFx() || nextFx(uc().i, G.d),
    bs = (a, n, x) => `<div class="u-bs"><button class="u-bt w pri" data-a="${a}">${n}</button>${x}</div>`,
    dy = `<button class="u-bt cv-o1" data-a="day" aria-label="Один день">+1</button><button class="u-bt cv-o1" data-a="go:skip" aria-label="Перемотать">${CVFF}</button>`;
  if (ADV.on)
    return `<p class="cv-k">${cap(WDN[wdi(G.d)])}</p><b class="wd cv-d">${fd(G.d)}</b>${bs('advStop', 'Остановить', '')}`;
  if (psAsk())
    return `<p class="cv-k">${PSE}Приглашение</p><b class="wd cv-d">Турнир<br>перед сезоном</b>${bs('go:psi', 'Выбрать', '<button class="u-bt" data-a="adv">Позже</button>')}`;
  if (!f)
    return `<p class="cv-k">Итоги 1 июля</p><b class="wd cv-d">Сезон<br>завершён</b>${bs('adv', 'Дальше', dy)}`;
  const cl = [C(f.h), C(f.a)],
    me = cl[0].i === G.u.club ? 0 : 1,
    n = f.d - G.d,
    td = !n && !f.s,
    long = [cn(cl[0]), cn(cl[1])].sort((a, b) => b.length - a.length)[0],
    fs = uFit(long, TBL() ? (cMan() ? 22 : 27) : uCw() - 4, TN(1.6, 2.9));
  return `<p class="cv-k">${compPic(f.k)}${[kName(f.k), rName(f)].filter(Boolean).join(', ')}</p>${cl.map(c => `<div class="cv-c">${badge(c)}<b class="wd" style="${fs}">${esc(cn(c))}</b></div>`).join('')}<div class="cv-w">${
    td
      ? '<b class="wd">Сегодня</b>'
      : n === 1
        ? '<b class="wd">Завтра</b>'
        : `<b class="wd">${n}</b><span>${plural(n, 'день', 'дня', 'дней')}<br>до матча</span>`
  }<em>${f.n ? 'нейтральное поле' : me ? 'в гостях' : 'дома'}</em></div>${td ? bs('go:pre', 'К матчу', '<button class="u-bt" data-a="simM">Рассчитать</button>') : bs('cPrep', 'Тактика', dy)}`;
}
function cvTiles() {
  const c = uc(),
    me = c.i,
    k = c.lg,
    nx = cFx(me)
      .filter(f => !f.s && f.d >= G.d)
      .slice(0, TN(2, 3)),
    D = cvDn(),
    Z = zTick(),
    z = Z.filter(t => t.ok).length,
    w = zWait(),
    v = G.gv && G.gv.y === G.y && G.gv.c === me ? gSt(G.gv) : null,
    g = v ? v.filter(s => s.ok).length : 0;
  return [
    cvTl(
      'kr:sea:2',
      `<span class="cv-n">${nx.map(f => `<i>${badge(C(f.h === me ? f.a : f.h))}<small>${fds(f.d)}</small></i>`).join('') || uSv(UIC.cal)}</span>`,
      'Матчи',
      { c: 'cv-2' }
    ),
    cvTl('kr:sea:1', G.tb[k] && G.tb[k][me] && G.tb[k][me][0] ? String(posIn(k, me)) : '–', 'Место'),
    cvTl(D.length ? 'cvD' : 'kr:main:1', D.length ? String(D.length) : cvRing(1, '✓'), 'Дела', {
      d: D.some(t => t.h),
    }),
    cvTl('cvZ', cvRing(Z.length ? z / Z.length : 0, `${z}/${Z.length || 3}`), 'Задачи', { d: w }),
    cvTl('kr:main:4', cvRing(g / 3, `${g}/3`), 'Глава'),
  ];
}
{
  const hub = uHub,
    aft = uHub.after,
    live = uLive;
  uHub = a => {
    if (!cvOn()) return hub(a);
    if (a.t === 'main') {
      // the posts that wait go to the feed here, as on the old page
      fdFlush();
      const f = userFx() || nextFx(uc().i, G.d),
        p = cMan();
      return uPage({
        ...uHubH(),
        cls: 'u-cen cv-p cv-main' + (ADV.on ? ' run' : '') + (p ? ' mn' : ''),
        b: cvHub(
          cvMain(),
          cvTiles(),
          (p ? '<div class="u-hr" id="c5H"></div>' : '') +
            (TBL() && f && !ADV.on && !psAsk()
              ? `<button class="c6e ${SET.mn === 0 ? 'off' : ''}" data-a="cMnT" aria-label="${SET.mn === 0 ? 'Показать игрока' : 'Убрать игрока'}">${uSv('<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.6-4.200 3.300-6.300 7-6.300s6.400 2.100 7 6.300"/>' + (SET.mn === 0 ? '<path d="M4 4l16 16"/>' : ''))}</button>`
              : '')
        ),
      });
    }
    return CVT[a.t] ? uPage({ ...uHubH(), cls: 'cv-p', b: CVT[a.t]() }) : hub(a);
  };
  uHub.after = a => {
    if (!cvOn()) return aft(a);
    uMvAll();
    uWarm();
    if (a.t !== 'main') return;
    const p = cMan();
    if (p) uHero($('#c5H'), p, '');
  };
  uLive = c => {
    if (!cvOn()) return live(c);
    const e = $('#cvM');
    if (!ADV.on || c.s !== 'hub' || c.a.t !== 'main' || !e || !$('.cv-main.run')) return false;
    e.innerHTML = cvMain();
    krLive();
    return true;
  };
  uReg('hub', uHub, uHub.after);
}

// ---------- first pages of the sections ----------
const CVT = {
  sea() {
    const c = uc(),
      k = c.lg,
      T = table(k),
      me = T.findIndex(x => x.c === c.i),
      s = clamp(me - 1, 0, Math.max(0, T.length - 3)),
      cs = [...Object.keys(EUR), 'CUP_' + LG[k].c, 'LC_ENG'].filter(
        x =>
          G.cp[x] &&
          (x.startsWith('CUP') ||
            (x === 'LC_ENG' && LG[k].c === 'ENG') ||
            (G.cp[x].teams && G.cp[x].teams.includes(c.i)))
      ),
      sc = G.sc[k] || {},
      tp = Object.keys(sc)
        .filter(i => P(+i) && sc[i][0])
        .sort((a, b) => sc[b][0] - sc[a][0])[0];
    return cvHub(
      `<p class="cv-k">${kName(k)}</p><div class="cv-w big"><b class="wd">${T[me].p ? me + 1 : '–'}</b><span>место<br>${uPts(T[me].pts)}</span></div><button class="cv-l" data-a="kr:sea:1">${T.slice(
        s,
        s + 3
      )
        .map(
          (x, i) =>
            `<span class="${x.c === c.i ? 'me' : ''}"><i>${s + i + 1}</i>${badge(C(x.c))}<span class="ell">${esc(cn(x.c))}</span><b>${x.pts}</b></span>`
        )
        .join('')}</button>`,
      [
        ...cs
          .slice(0, 3)
          .map(x =>
            cvTl(
              'go:cups:' + x,
              `<span class="u-cq">${tro(x, '', 'data-flat="1" data-sp=".7"') || compPic(x)}</span>`,
              kName(x),
              { c: outOf(x, c.i) ? 'z' : '' }
            )
          ),
        cvTl('go:stats:' + k, tp ? String(sc[tp][0]) : '0', 'Бомбардиры'),
      ]
    );
  },
  klu() {
    const s = kl(),
      c = uc(),
      w = s.pj.slice().sort((a, b) => a.u - b.u)[0],
      sf = Object.keys(KSF).filter(k => s.sf[k]),
      lv = sum(['tr', 'med', 'rec', 'ac'], k => s.b[k]) / 20,
      lt = (ltTile() || '').match(/data-a="([^"]+)"/);
    return cvHub(
      `<p class="cv-k">${esc(c.st || 'Домашний стадион')}</p><div class="cv-w big"><b class="wd" style="${uFit(kNum(c.cap - kShut()), TN(14, 17), TN(3, 4.6))}">${kNum(c.cap - kShut())}</b><span>мест</span></div><div class="u-bs"><button class="u-bt w pri" data-a="go:std">Осмотреть</button><button class="u-bt" data-a="kr:klu:2">Билеты и стройка</button></div>`,
      [
        cvTl('kr:klu:1', cvRing(lv, Math.round(lv * 100) + '%'), 'База', {}),
        cvTl('kr:klu:3', `${sf.length}/6`, 'Штаб', { d: sf.some(k => s.sf[k].of) }),
        w
          ? cvTl(
              w.k !== 'st' ? 'kPin:' + w.k : 'go:kst',
              cvRing(kProg(w) / 100, `${Math.round(kProg(w))}%`),
              'Стройка'
            )
          : '',
        lt && cvTl(lt[1], uSv(UIC.cal), 'Предсезонка', { d: psAsk() }),
        cvTl(
          'kr:klu:4',
          `<span class="cv-f">${fmKits(c)
            .map(k => `<img alt="" src="${fmIcon(k, 120)}">`)
            .join('')}</span>`,
          'Форма'
        ),
        cvTl('kr:klu:5', String((G.u.troph || []).length), 'Музей'),
      ]
    );
  },
  off() {
    const u = G.u,
      jb = G.jl && G.jl.d >= G.d - 30 ? G.jl.l : ((G.jl = { d: G.d, l: jobList() }), G.jl.l);
    return cvHub(
      `<p class="cv-k">Доверие руководства</p><div class="cv-w big"><b class="wd">${Math.round(u.conf)}</b><span>из 100</span></div><div class="cv-b">${uBar('Трибуны', u.fans)}${uBar('Пресса', prRel())}</div>`,
      [
        cvTl('kr:off:2', money(uc().bal), 'Финансы', { c: 'cv-2', w: 12 }),
        cvTl('kr:off:1', String(u.goals.length), 'Цели'),
        cvTl('kr:off:3', String(u.troph.length), 'Трофеи'),
        cvTl('kr:off:5', String(jb.length), 'Вакансии'),
      ]
    );
  },
};
// the photographs that the owner has made stand in the letters, the news and on the loading screen
const CVN = {
  'nw/akademiya': 'main',
  'nw/arenda': 'tr',
  'nw/bolelshiki': 'sea',
  'nw/debyut': 'menu',
  'nw/derbi': 'sea',
  'nw/gol': 'pre',
  'nw/hettrik': 'pre',
  'nw/kontrakt': 'off',
  'nw/nichya': 'main',
  'nw/okno': 'tr',
  'nw/perehod': 'tr',
  'nw/pobeda': 'win',
  'nw/porazhenie': 'los',
  'nw/sluh': 'off',
  'nw/sneg': 'main',
  'nw/travma': 'los',
  'nw/trenirovka': 'team',
  'nw/trofey': 'win',
  'nw/uvolnenie': 'menu',
};
uPic = i => (cvOn() && CVN[i] ? 'af/' + CVN[i] : i);
// loading: the ball in the colour of the club, a short title and the line
{
  const o = ldPic;
  ldPic = i => {
    if (!cvOn()) return o(i);
    const t = cvTone(),
      q = CVPX.main,
      p = cvPal('main'),
      u = !t ? 'img/cv/main.webp' : q && q[0] === t.join() ? q[1] : '';
    return `<div class="ld-c" style="--d3:${hx(p[0]).join(' ')};--m3:${hx(p[1]).join(' ')};${u ? `background-image:url('${u}')` : ''}"></div>`;
  };
}

// ---------- settings ----------
{
  const g = uSt.g;
  uSt.g = () => g().filter(x => !cvOn() || !/data-a="stHn/.test(x));
}
{
  const o = uSt.v;
  uSt.v = () => {
    const A = cvOn(),
      L = o(),
      cd = (on, v, pic, n) =>
        `<button class="cv-v ${on ? 'on' : ''}" data-a="cvV:${v}"><span>${pic}</span><b>${n}</b></button>`;
    return [
      `<div class="cv-vs">${cd(A, 1, ['main', 'team', 'tac', 'tr', 'sea', 'klu'].map(k => `<i style="background:linear-gradient(135deg,${cvPal(k)[2]},${cvPal(k)[1]} 55%,${cvPal(k)[0]})"></i>`).join(''), 'Цвет')}${cd(!A, 0, uThP(UTH[SET.th] ? SET.th : 'gr'), 'Классика 5.4')}</div>`,
      // the themes belong to the look of 5.4
      A ? '' : L[0],
      ...L.slice(1).filter(x => !A || !TBL() || !/uSl:rl"/.test(x)),
    ].filter(Boolean);
  };
}
ACT.cvV = v => {
  SET.vw = +v;
  uThSet();
  UH.clear();
  UFT.clear();
  U.tb = '';
  saveSet();
  render();
};
