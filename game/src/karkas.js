'use strict';
// ---------- the frame of a career: the sections on the side, the pages of a section above, one button that moves the time.
// A section opens its page at once. KRS: key, name, icon, pages [screen, name, counter, screens that belong to it too].
// SET.rl where the sections stand: 'b' below (a tablet by default), 'l' on the left, 'r' on the right. A phone is too low
// for a line below, there they are always on a side. Loaded before the pages are drawn, nui.js asks krOn, krHead, krRail ----------
const KRN = {
  off: () => G.offers.length,
  tl: () => tlUn(),
  un: () => unread(),
  med: () =>
    uc()
      .sq.map(P)
      .filter(p => !avail(p)).length,
  ac: () => G.u.scouts.filter(s => !s.r).length && G.u.prosp.length,
  sf: () => Object.values(kl().sf).filter(x => x && x.of).length,
};
const KRS = {
  main: {
    n: 'Центр',
    L: [
      ['hub:main', 'Сегодня'],
      ['inbox', 'Почта', 'un'],
      ['tel', 'Телефон', 'tl'],
      ['feed', 'Лента'],
      ['gl', 'Глава'],
    ],
  },
  team: {
    n: 'Команда',
    L: [
      ['squad', 'Состав'],
      ['train', 'Тренировки'],
      ['acad', 'Академия', 'ac'],
      ['med', 'Лазарет', 'med'],
    ],
  },
  tac: { n: 'Тактика', L: [['tac', 'Тактика']] },
  tr: {
    n: 'Трансферы',
    L: [
      ['search', 'Поиск', 0, ['short', 'listed']],
      ['offers', 'Предложения', 'off'],
      ['tlog', 'Переходы'],
    ],
  },
  sea: {
    n: 'Сезон',
    L: [
      ['hub:sea', 'Обзор'],
      ['tables', 'Таблица', 0, ['stats']],
      ['cal', 'Календарь'],
      ['cups', 'Кубки'],
      ['nt', 'Сборные'],
      ['awards', 'Награды', 0, ['tow']],
    ],
  },
  klu: {
    n: 'Клуб',
    L: [
      ['hub:klu', 'Обзор'],
      ['kba', 'База'],
      ['kst', 'Стадион'],
      ['ksf', 'Штаб', 'sf'],
      ['forma', 'Форма'],
      ['muz', 'Музей'],
      ['spon', 'Спонсоры'],
    ],
  },
  off: {
    n: 'Офис',
    L: [
      ['hub:off', 'Обзор'],
      ['goals', 'Цели'],
      ['fin', 'Финансы'],
      ['mgr', 'Карьера'],
      ['mgrs', 'Тренеры'],
      ['jobsm', 'Вакансии'],
    ],
  },
};
// screens that take the whole device or lead by the hand: no sections there
const KRX = new Set(
  'menu,newc,saves,edit,edp,data,intro,nophoto,match,deal,neg,dym,rsh,post,press,cer,kab,sum,jobs,gala,gaw,chal,chc,che,chw,pro,std,tkf,bz,gvo,dl,psi,skip,music,look,lica,photos'.split(
    ','
  )
);
UIC.tac =
  '<rect x="3.500" y="4" width="17" height="16" rx="1.800"/><path d="M8 16.500 11.500 12l-2-1.500M14 8h3v3M17 8l-3.500 3.500"/><circle cx="7.500" cy="8.500" r="1.300"/>';
UIC.more = UIC.uMore = '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.600"/>';
const KRG = {
  go: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  st: '<path d="M7 7h10v10H7z" fill="currentColor"/>',
  ma: '<circle cx="12" cy="12" r="8"/><path d="m12 8.200 3.600 2.600-1.400 4.200H9.800l-1.400-4.200z" fill="currentColor"/>',
};
// in the look «Цвет» a tablet always has them below
const krPl = () =>
  TBL() ? (!cvOn() && (SET.rl === 'l' || SET.rl === 'r') ? SET.rl : 'b') : SET.rl === 'r' ? 'r' : 'l';
const krOn = (c = cur()) => !!(G && G.u && NAV[0].s === 'hub' && SET.nv && !KRX.has(c.s) && uNew(c)),
  krKey = c => (c.s === 'hub' ? 'hub:' + (c.a.t || 'main') : c.s),
  // the section and the page of a screen; a screen inside a page belongs to the section it was opened from
  krAt = c => {
    const k = krKey(c);
    for (const s in KRS) {
      const i = KRS[s].L.findIndex(p => p[0] === k || (p[3] && p[3].includes(k)));
      if (i >= 0) return [s, i];
    }
    return null;
  },
  krSec = () => {
    for (let i = NAV.length; i--;) {
      const q = krAt(NAV[i]);
      if (q) return q[0];
    }
    return 'main';
  },
  // is it a page of a section and not a screen inside one
  krRoot = () => NAV.length <= 2 && krAt(cur());
let KRM = {}; // the page that was open in a section
ACT.kr = (s, i) => {
  if (ADV.on) return;
  const S = KRS[s];
  i = i === undefined || isNaN(+i) ? (KRM[s] ?? 0) : +i;
  if (!S.L[i]) i = 0;
  const [k] = S.L[i],
    [n, t] = k.split(':'),
    q = krRoot();
  if (q && q[0] === s) U.dir = Math.sign(i - q[1]);
  KRM[s] = i;
  if (n === 'tac') TX = null;
  const a = t ? { t } : n === 'tables' ? { id: uc().lg } : n === 'cups' ? { id: krCup() } : {};
  NAV =
    k === 'hub:main'
      ? [{ s: 'hub', a }]
      : [
          { s: 'hub', a: { t: 'main' } },
          { s: n, a },
        ];
  render();
};
// the first cup of the club that still goes on
const krCup = () => {
  const c = uc(),
    L = [...Object.keys(EUR), 'CUP_' + LG[c.lg].c, 'LC_ENG'].filter(
      x =>
        G.cp[x] &&
        (x.startsWith('CUP') ||
          (x === 'LC_ENG' && LG[c.lg].c === 'ENG') ||
          (G.cp[x].teams && G.cp[x].teams.includes(c.i)))
    );
  return L.find(x => !outOf(x, c.i)) || L[0] || 'CUP_' + LG[c.lg].c;
};
{
  const h = home;
  home = t => {
    if (t && t !== 'main' && KRS[t] && SET.nv) return ACT.kr(t, 0);
    h(t);
  };
  ACT.tab = t => (KRS[t] ? ACT.kr(t) : home());
}
// what the big button does now
let krDo = () => {
  if (ADV.on) return ['st', 'Стоп', 'advStop', 'остановить дни'];
  if (psAsk()) return ['go', 'Выбор', 'go:psi', 'предсезонный турнир'];
  const f = userFx();
  if (f && f.d === G.d && !f.s) return ['ma', 'Матч', 'krPre', `«${cn(f.h === G.u.club ? f.a : f.h)}» ждёт`];
  const x = f || nextFx(G.u.club, G.d),
    n = x ? x.d - G.d : 0;
  return [
    'go',
    'Дальше',
    'krGo',
    !x ? 'к итогам сезона' : n === 1 ? 'матч завтра' : `матч через ${cPl(n, 'день', 'дня', 'дней')}`,
  ];
};
ACT.krPre = () => {
  if (cur().s === 'pre') return ACT.play();
  NAV = [{ s: 'hub', a: { t: 'main' } }];
  go('pre');
};
ACT.krGo = () => {
  if (ADV.on) return;
  NAV = [{ s: 'hub', a: { t: 'main' } }];
  ACT.adv();
};
// the big button stands only where time goes: on «Сегодня» and before a match. In the other sections it was in the way (the owner, 01.01.2027)
let krBig = () => {
  const c = cur();
  return ADV.on || c.s === 'pre' || (c.s === 'hub' && (!c.a || !c.a.t || c.a.t === 'main') && !psAsk());
};
const krBd = n => (n ? `<i class="u-bd1">${n > 99 ? 99 : n}</i>` : ''),
  krCnt = s => sum(KRS[s].L, p => (p[2] && (p[2] !== 'med' || s !== 'team') ? KRN[p[2]]() || 0 : 0));
function krRail() {
  const s = krSec(),
    [i, n, a, t] = krDo();
  return `<nav class="kr ${krBig() ? '' : 'nog'}" id="kr" style="${uSty(uNeu())}"><button class="kr-c" data-a="kr:main:0" aria-label="${esc(cn(uc()))}">${badge(uc())}</button><div class="kr-l">${Object.keys(
    KRS
  )
    .map(
      k =>
        `<button class="${k === s ? 'on' : ''}" data-a="kr:${k}" data-kr="${k}">${uSv(UIC[k])}<span>${KRS[k].n}</span>${krBd(krCnt(k))}</button>`
    )
    .join(
      ''
    )}</div>${!krBig() ? '' : `<button class="kr-g ${i}" data-a="${a}" data-pb="Y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" aria-hidden="true">${KRG[i]}</svg><span>${n}<small>${esc(t)}</small></span></button>`}</nav>`;
}
const krMoney = () =>
  `<button class="kr-m" data-a="kr:off:2" aria-label="Бюджет"><b>${money(uc().tb)}</b><small>${fdy(G.d)}</small></button>`;
function krStrip([s, i]) {
  const L =
    s === 'tac'
      ? txL().map(([k, n]) => [n, 'txTab:' + k, TX && TX.tab === k])
      : KRS[s].L.map((p, j) => [p[1], `kr:${s}:${j}`, j === i, p[2] ? KRN[p[2]]() : 0]);
  return `<div class="kr-s" style="${uSty(uNeu())}"><div class="kr-t sc-x">${L.map(([n, a, on, b]) => `<button class="${on ? 'on' : ''}" data-a="${a}">${n}${krBd(b)}</button>`).join('')}</div><span class="u-sp"></span>${
    s === 'main'
      ? ''
      : `<button class="kr-i" data-a="kr:main:1" aria-label="Почта">${uSv(UIC.in)}${krBd(unread())}</button><button class="kr-i" data-a="kr:main:2" aria-label="Телефон">${uSv(UIC.tel)}${krBd(tlUn())}</button>`
  }<button class="kr-i" data-a="uMore" aria-label="Ещё">${uSv(UIC.more)}</button>${krMoney()}</div>`;
}
// days run: only the counters and the money are drawn again
function krLive() {
  for (const b of document.querySelectorAll('#kr [data-kr]')) {
    const n = krCnt(b.dataset.kr),
      e = b.querySelector('.u-bd1');
    if (!n) e && e.remove();
    else if (e) e.textContent = n > 99 ? 99 : n;
    else b.insertAdjacentHTML('beforeend', krBd(n));
  }
  const m = $('.kr-m');
  if (m) m.outerHTML = krMoney();
}
// the letters are a little smaller where the sections are on the screen: a page keeps its width
{
  const r = render;
  render = keep => {
    const e = document.documentElement.classList,
      on = krOn();
    e.toggle('rl', on);
    e.toggle('rr', on && krPl() === 'r');
    e.toggle('rb', on && krPl() === 'b');
    if (on) {
      const q = krRoot();
      if (q) KRM[q[0]] = q[1];
    }
    r(keep);
    const t = $('.kr-t .on');
    if (t && t.offsetLeft + t.offsetWidth > t.parentNode.clientWidth)
      t.parentNode.scrollLeft = t.offsetLeft - 40;
  };
}
