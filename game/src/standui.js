'use strict';
// ---------- страница «Стандарты»: поле с игроками, которых можно перетащить, и занятие на поле ----------
// Поле рисуется с небольшой перспективой: sdXY(u, v) даёт доли ширины и высоты, sdUV обратно.
const SDU = { k: 'ck', g: null },
  SDT = [
    ['ck', 'Угловой'],
    ['fk', 'Подача со штрафного'],
    ['sh', 'Удар со штрафного'],
    ['dc', 'Их угловой'],
    ['dw', 'Их штрафной'],
  ],
  SDL = 43; // сколько метров поля видно
// Штрафная крупнее остального поля, чтобы игроки не стояли друг на друге: степень тянет места у ворот, прямые линии остаются прямыми.
const SDX = 0.7,
  SDY = 0.8,
  sdXY = (u, v) => {
    const y = Math.pow(Math.max(0, u + 2.5) / (SDL + 2.5), SDY);
    return [0.5 + Math.sign(v) * Math.pow(Math.abs(v) / 34, SDX) * 0.49 * (0.86 + 0.14 * y), y];
  },
  sdUV = (x, y) => {
    const q = (x - 0.5) / 0.49 / (0.86 + 0.14 * y);
    return [
      Math.pow(clamp(y, 0, 1), 1 / SDY) * (SDL + 2.5) - 2.5,
      Math.sign(q) * Math.pow(Math.abs(q), 1 / SDX) * 34,
    ];
  },
  // развести двоих на поле: расстояние меряется на экране
  sdAway = (S, s, uv) => {
    let [x, y] = sdXY(...uv);
    for (let n = 0; n < 8; n++)
      for (const q of S) {
        if (q === s) continue;
        const [a, b] = sdXY(q[0], q[1]),
          dx = (x - a) * 1.45,
          dy = y - b,
          l = Math.hypot(dx, dy);
        if (l < 0.1) {
          x = a + ((l ? dx / l : 1) * 0.102) / 1.45;
          y = b + (l ? dy / l : 0) * 0.102;
        }
      }
    const [u, v] = sdUV(x, y);
    return [clamp(u, 0.6, 40.5), clamp(v, -31, 31)];
  };
// кто выходит: одиннадцать полевых без вратаря, на наших стандартах ещё без подающего
const sdTk = k => {
  const t = G.u.tac;
  return k === 'ck' ? (t.cor ?? t._cor) : k === 'fk' || k === 'sh' ? (t.fk ?? t._fk) : null;
};
function sdMen(k) {
  const t = G.u.tac,
    F = FORM[t.f],
    tk = sdTk(k);
  return t.xi
    .map((id, i) => (id == null || F[i][0] === 'GK' || id === tk ? null : { id, p: P(id) }))
    .filter(x => x && x.p);
}
// поле
function sdField(k) {
  const W = 1000,
    H = 690,
    p = (u, v) => {
      const [x, y] = sdXY(u, v);
      return `${(x * W).toFixed(1)} ${(y * H).toFixed(1)}`;
    },
    ln = L => 'M' + L.map(q => p(...q)).join('L'),
    arc = (u0, v0, r, a0, a1) =>
      ln(
        Array.from({ length: 25 }, (_, i) => a0 + ((a1 - a0) * i) / 24).map(a => [
          u0 + Math.cos(a) * r,
          v0 + Math.sin(a) * r,
        ])
      ),
    st = Array.from({ length: 8 }, (_, i) =>
      i % 2
        ? ''
        : `<path d="${ln([
            [i * 5.5, -34],
            [i * 5.5, 34],
            [Math.min(SDL, i * 5.5 + 5.5), 34],
            [Math.min(SDL, i * 5.5 + 5.5), -34],
          ])}Z"/>`
    ).join(''),
    q = Math.acos(5.5 / 9.15);
  return `<svg class="sd-f" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="${ln(
    [
      [-2.5, -34],
      [-2.5, 34],
      [SDL, 34],
      [SDL, -34],
    ]
  )}Z"/><g class="s">${st}</g><g class="l"><path d="${ln([
    [0, -34],
    [0, 34],
  ])}"/><path d="${ln([
    [SDL, -34],
    [0, -34],
  ])}"/><path d="${ln([
    [SDL, 34],
    [0, 34],
  ])}"/><path d="${ln([
    [0, -20.16],
    [16.5, -20.16],
    [16.5, 20.16],
    [0, 20.16],
  ])}"/><path d="${ln([
    [0, -9.16],
    [5.5, -9.16],
    [5.5, 9.16],
    [0, 9.16],
  ])}"/><path d="${arc(11, 0, 9.15, -q, q)}"/><path d="${arc(0, 34, 1.4, 0, -Math.PI / 2)}"/><path d="${arc(0, -34, 1.4, 0, Math.PI / 2)}"/></g><path class="gl" d="${ln(
    [
      [0, -3.66],
      [-2.2, -3.66],
      [-2.2, 3.66],
      [0, 3.66],
    ]
  )}"/><path class="z" d="${ln([
    [SDB - 1, -34],
    [SDB - 1, 34],
  ])}"/><path class="w" id="sdW" d=""/></svg>`;
}
const SDO = { ck: [0.3, 33.6], fk: [19, 24], sh: [23, 2], dc: [0.3, 33.6], dw: [23, 2] };
// линия полёта
function sdWay() {
  const e = $('#sdW'),
    k = SDU.k,
    d = sdGet(k);
  if (!e) return;
  const f = (u, v) => {
      const [x, y] = sdXY(u, v);
      return [x * 1000, y * 690];
    },
    a = f(...SDO[k]),
    b = d.t ? f(...d.t) : k === 'sh' && d.m !== 'rz' ? f(0, d.m === 'pw' ? -2 : 3) : null;
  if (!b) return e.setAttribute('d', '');
  const mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2,
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    c = d.t && sdKind(d.t) === 3 ? 0.06 : k === 'sh' ? (d.m === 'pw' ? 0.03 : 0.2) : 0.24;
  e.setAttribute(
    'd',
    `M${a[0].toFixed(0)} ${a[1].toFixed(0)}Q${(mx + ((b[1] - a[1]) / l) * l * c).toFixed(0)} ${(my - ((b[0] - a[0]) / l) * l * c).toFixed(0)} ${b[0].toFixed(0)} ${b[1].toFixed(0)}`
  );
}
const sdPos = (u, v) => {
  const [x, y] = sdXY(u, v);
  return `left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%`;
};
function sdMenH(k) {
  const d = sdGet(k);
  if (k === 'dw') {
    // стенка стоит сама, на поле видно, сколько в ней людей
    const M = sdMen(k).sort((a, b) => b.p.ht - a.p.ht),
      [x, y] = sdXY(SDO.dw[0] - 9.15, SDO.dw[1]),
      one = (q, l, t, c) =>
        `<span class="sd-p st ${c}" style="left:${(l * 100).toFixed(2)}%;top:${(t * 100).toFixed(2)}%">${face(q.p)}</span>`;
    return (
      Array.from({ length: d.n }, (_, i) =>
        M[i] ? one(M[i], x + (i - (d.n - 1) / 2) * 0.072, y, '') : ''
      ).join('') + (d.l && M[d.n] ? one(M[d.n], x, y - 0.13, 'lie') : '')
    );
  }
  const W = sdWho(k, d.s, sdMen(k));
  return d.s
    .map((s, j) => {
      const x = W[j];
      return `<button class="sd-p ${s[2] && x && x.id === s[2] ? 'me' : ''} ${s[0] >= SDB ? 'bk' : ''}" data-sd="${j}" style="${sdPos(s[0], s[1])}" aria-label="${x ? esc(sn(x.p)) : 'место'}">${x ? face(x.p) : '<i></i>'}<b>${x ? esc(sn(x.p)) : '–'}</b></button>`;
    })
    .join('');
}
// правая часть: кто бьёт, как бьём, насколько хорошо
function sdSide() {
  const k = SDU.k,
    d = sdGet(k),
    on = !!sdOf(k),
    M = k === 'dw' ? [] : d.s,
    W = k === 'dw' ? [] : sdWho(k, M, sdMen(k)),
    [q, safe] = sdQ(k, d, W),
    tk = sdTk(k),
    p = tk != null && P(tk),
    chip = (on_, a, n) => `<button class="${on_ ? 'on' : ''}" data-a="${a}">${n}</button>`,
    z = d.t ? ['c', 'n', 'f', 's', 'e'][sdKind(d.t)] : '',
    ch =
      k === 'ck' || k === 'fk'
        ? Object.keys(SDV)
            .filter(v => k === 'ck' || v !== 's')
            .map(v => chip(v === z, 'sdV:' + v, SDV[v][0]))
            .join('')
        : k === 'sh'
          ? Object.keys(SDM)
              .map(v => chip(v === d.m, 'sdM:' + v, SDM[v][0]))
              .join('')
          : k === 'dc'
            ? Object.keys(SDC)
                .map(v => chip(v === d.m, 'sdM:' + v, SDC[v][0]))
                .join('')
            : [2, 3, 4, 5, 6].map(n => chip(n === d.n, 'sdN:' + n, n)).join('');
  return `${p ? `<button class="sd-t" data-a="sdTk">${face(p)}<span><small>${k === 'sh' ? 'Бьёт' : 'Подаёт'}</small><b class="ell">${esc(sn(p))}</b></span></button>` : ''}<div class="sd-c">${ch}</div>${
    k === 'dw'
      ? `<div class="sd-c">${chip(d.j, 'sdJ:j', 'Прыгает')}${chip(d.l, 'sdJ:l', 'Один лежит')}</div>`
      : ''
  }${uBar(k[0] === 'd' ? 'Надёжность' : 'Опасность', q)}${k === 'dw' ? '' : uBar(k === 'dc' ? 'Быстрая атака' : 'Защита от быстрой атаки', safe)}<button class="sd-k" data-a="sdTm">${cvRing(on ? d.k : 0, `${Math.round((on ? d.k : 0) * 100)}%`)}<span><b>Разучено</b><small>${on ? ['мало времени', 'растёт на тренировках', 'много времени'][G.u.sd.tm ?? 1] : 'пока играем по обстановке'}</small></span></button><button class="u-bt w pri" data-a="sdGo">Отработать на поле</button>`;
}
USS.sdt = 'team';
uReg(
  'sdt',
  a => {
    if (a.id && SDK[a.id] && !a.go) {
      a.go = 1;
      SDU.k = a.id;
    }
    fixTac();
    const k = SDU.k,
      d = sdGet(k),
      g = G.u.sdg && G.u.sdg[0] === G.y ? G.u.sdg : null;
    return uPage({
      t: 'Стандарты',
      k: 'sdt',
      cls: 'sd-pg',
      tabs: SDT.map(([q, n]) => [n, 'sdK:' + q, q === k]),
      r:
        g && g[1] + g[2]
          ? `<span class="u-mn"><b>${g[1]} – ${g[2]}</b><small>голы со стандартов</small></span>`
          : '',
      b: `<div class="sd-l"><div class="sd-b" id="sdB">${sdField(k)}<span class="sd-o" style="${sdPos(...SDO[k])}"></span>${d.t ? `<button class="sd-g" data-sd="t" style="${sdPos(...d.t)}" aria-label="Куда подаём"><i></i><em></em></button>` : ''}<div id="sdM">${sdMenH(k)}</div>${k === 'dw' ? '' : `<em>${k === 'dc' ? 'Остаются впереди' : 'Остаются сзади'}</em>`}</div></div><div class="sd-r sc" id="sdS" data-k="sds">${sdSide()}</div>`,
      foot: [['B', 'Назад', 'back'], sdOf(k) && ['', 'Вернуть обычное', 'sdX']],
    });
  },
  () => {
    sdWay();
    mountKl();
    const b = $('#sdB');
    if (b) b.addEventListener('pointerdown', sdDown);
  }
);
// обновить без перерисовки страницы
function sdUp(all) {
  const m = $('#sdM'),
    s = $('#sdS');
  if (all && m) m.innerHTML = sdMenH(SDU.k);
  if (s) s.innerHTML = sdSide();
  sdWay();
  mountKl();
  clearTimeout(SDU.t);
  SDU.t = setTimeout(() => G && saveGame(), 1200);
}
// перемена забывает часть разученного
const sdLose = (d, v) => (d.k = Math.max(0.25, d.k - v));
function sdAim(uv) {
  const d = sdMake(SDU.k);
  if (Math.hypot(d.t[0] - uv[0], d.t[1] - uv[1]) > 2) sdLose(d, 0.04);
  d.t = uv.map(v => Math.round(v * 10) / 10);
  const g = $('.sd-g');
  if (g) g.style.cssText = sdPos(...d.t);
  sdUp(1);
}
function sdDown(e) {
  const h = e.target.closest('[data-sd]'),
    box = $('#sdB');
  if (!box) return;
  if (!h) {
    // касание пустого места: подавать сюда
    const d0 = sdGet(SDU.k);
    if (!d0.t) return;
    const B = box.getBoundingClientRect(),
      [u, v] = sdUV((e.clientX - B.left) / B.width, (e.clientY - B.top) / B.height);
    if (u > 24) return;
    sdAim([clamp(u, 2.5, 23), clamp(v, -15, 27)]);
    return;
  }
  e.preventDefault();
  const k = SDU.k,
    R = box.getBoundingClientRect(),
    j = h.dataset.sd,
    x0 = e.clientX,
    y0 = e.clientY,
    c = h.getBoundingClientRect(),
    // держим игрока там, где его взяли
    ox = x0 - (c.left + c.width / 2),
    oy = y0 - (c.top + (j === 't' ? c.height / 2 : c.width / 2));
  let mv = 0,
    uv = null;
  try {
    h.setPointerCapture(e.pointerId);
  } catch (x) {}
  const go = q => {
      if (!mv && Math.hypot(q.clientX - x0, q.clientY - y0) < 7) return;
      if (!mv) {
        mv = 1;
        h.classList.add('dr');
      }
      const [u, v] = sdUV((q.clientX - ox - R.left) / R.width, (q.clientY - oy - R.top) / R.height);
      uv = j === 't' ? [clamp(u, 2.5, 23), clamp(v, -15, 27)] : [clamp(u, 0.6, 40.5), clamp(v, -31, 31)];
      h.style.cssText = sdPos(...uv);
    },
    up = () => {
      h.removeEventListener('pointermove', go);
      h.removeEventListener('pointerup', up);
      h.removeEventListener('pointercancel', up);
      h.classList.remove('dr');
      if (!mv || !uv) {
        if (j !== 't') sdPick(+j);
        return;
      }
      const d = sdMake(k),
        r = v => Math.round(v * 10) / 10;
      if (j === 't') return sdAim(uv);
      {
        const s = d.s[+j];
        // двое не стоят на одной точке
        uv = sdAway(d.s, s, uv);
        // игрок идёт туда, куда его поставили, а не меняется на подходящего
        if (!s[2]) {
          const w = sdWho(k, d.s, sdMen(k))[+j];
          if (w) s[2] = w.id;
        }
        if (Math.hypot(s[0] - uv[0], s[1] - uv[1]) > 2) sdLose(d, 0.03);
        s[0] = r(uv[0]);
        s[1] = r(uv[1]);
        h.style.cssText = sdPos(s[0], s[1]);
      }
      sdUp(1);
    };
  h.addEventListener('pointermove', go);
  h.addEventListener('pointerup', up);
  h.addEventListener('pointercancel', up);
}
// кто встанет на это место
function sdPick(j) {
  const k = SDU.k,
    d = sdGet(k),
    s = d.s[j],
    M = sdMen(k),
    W = sdWho(k, d.s, M),
    now = W[j],
    L = M.slice().sort((a, b) => sdNeed(k, s, b.p) - sdNeed(k, s, a.p)),
    hd = s[0] < 15 && k !== 'sh' && s[1] < 17,
    put = id => {
      const q = sdMake(k);
      sdLose(q, 0.03);
      // прежние места остальных не меняются, а двое просто меняются местами
      const w = sdWho(k, q.s, M),
        o = w.findIndex(x => x && x.id === id);
      if (id) {
        if (o >= 0 && o !== j) q.s[o][2] = w[j] ? w[j].id : 0;
        q.s[j][2] = id;
      } else q.s[j][2] = 0;
      sdUp(1);
    };
  uSheet('Кто здесь стоит', [
    { n: 'Самый подходящий', s: 'выберет помощник', on: !s[2], f: () => put(0) },
    ...L.map(x => ({
      n: esc(sn(x.p)),
      s: hd
        ? `${x.p.ht} см, сила ${x.p.at[5]}`
        : s[0] >= SDB
          ? `скорость ${x.p.at[0]}, оборона ${x.p.at[4]}`
          : `удар ${x.p.at[1]}, пас ${x.p.at[2]}`,
      on: !!(s[2] && now && now.id === x.id),
      f: () => put(x.id),
    })),
  ]);
}
Object.assign(ACT, {
  sdK(k) {
    uDir(
      SDT.map(x => x[0]),
      SDU.k,
      k
    );
    SDU.k = k;
    render();
  },
  // готовая расстановка
  sdV(v) {
    const k = SDU.k,
      d = sdMake(k);
    if (sdKind(d.t) !== sdKind(SDV[v][1])) sdLose(d, 0.08);
    const o = k === 'fk' ? 2.5 : 0;
    d.t = [SDV[v][1][0] + (v === 'e' ? 0 : o), SDV[v][1][1]];
    d.s = SDV[v][2].map(([a, b]) => [a < 16 ? a + o : a, b, 0]);
    sdUp(1);
    render(1);
  },
  sdM(m) {
    const k = SDU.k,
      d = sdMake(k);
    if (d.m !== m) sdLose(d, 0.06);
    d.m = m;
    if (k === 'dc') d.s = sdCp(SDC[m][1]);
    sdUp(1);
  },
  sdN(n) {
    sdMake('dw').n = +n;
    sdUp(1);
  },
  sdJ(q) {
    const d = sdMake('dw');
    d[q] = d[q] ? 0 : 1;
    sdUp(1);
  },
  sdTk() {
    const t = G.u.tac,
      q = SDU.k === 'ck' ? 'cor' : 'fk',
      g = URO.find(x => x[0] === q)[2];
    uSheet(SDU.k === 'sh' ? 'Кто бьёт' : 'Кто подаёт', [
      { n: 'Лучший из состава', s: 'выберет помощник', on: t[q] == null, f: () => set(null) },
      ...t.xi
        .filter(x => x != null)
        .map(P)
        .sort((a, b) =>
          q === 'cor' ? b.at[2] + b.at[3] - a.at[2] - a.at[3] : b.at[1] + b.at[2] - a.at[1] - a.at[2]
        )
        .map(p => ({ n: esc(sn(p)), s: g(p), on: t[q] === p.id, f: () => set(p.id) })),
    ]);
    function set(v) {
      t[q] = v;
      fixTac();
      sdUp(1);
    }
  },
  sdTm() {
    const d = sdAll();
    if (!d) return toast('Сначала расставьте игроков или выберите вариант.');
    uSheet(
      'Время на стандарты',
      [
        ['Мало', 'команда учит их медленно'],
        ['Обычно', 'разучит примерно за два месяца'],
        ['Много', 'вдвое быстрее, но ноги чуть тяжелее'],
      ].map(([n, s], i) => ({ n, s, on: (d.tm ?? 1) === i, f: () => ((d.tm = i), sdUp()) })),
      'Учатся сами каждый день, настраивать снова не нужно'
    );
  },
  sdX() {
    const k = SDU.k;
    uSheet('Вернуть обычную расстановку?', [
      {
        n: 'Вернуть',
        s: 'команда снова играет по обстановке',
        f: () => {
          delete G.u.sd[k];
          if (!Object.keys(SDK).some(q => G.u.sd[q])) G.u.sd = null;
          G.u.tac.au = '';
          fixTac();
          render(1);
          saveGame();
        },
      },
      { n: 'Оставить мою', f: () => {} },
    ]);
  },
  sdGo: () => sdStart(SDU.k),
});

// ---------- занятие на поле: восемь подач подряд против второго состава ----------
const SDR = { on: 0, m: null },
  SDN = 8,
  SDI = 8990;
// второй состав: запасные, при нехватке добираем из основы
function sdRes() {
  const c = uc(),
    xi = new Set(G.u.tac.xi),
    sq = c.sq.filter(i => !xi.has(i) && !inj(P(i)));
  if (!sq.some(i => P(i).pos[0] === 'GK')) sq.push(...c.sq.filter(i => P(i).pos[0] === 'GK').slice(0, 1));
  for (const i of c.sq) if (sq.length < 14 && !sq.includes(i)) sq.push(i);
  const lt = lum(c.c1) > 0.5;
  return (NTVC[SDI] = {
    i: SDI,
    n: 'Второй состав',
    ru: 'Второй состав',
    ab: 'ВТ',
    c1: lt ? '#1C2A4A' : '#D7F21C',
    c2: lt ? '#FFFFFF' : '#15171B',
    pat: 's',
    r: c.r - 3,
    r0: c.r,
    lg: 'NT',
    dn: c.dn,
    st: c.st,
    cap: c.cap,
    sq,
    tb: 0,
    bal: 0,
    k0: 'занятие',
    ft: lt
      ? '1C2A4A s O:r.w H:1C2A4A G:1C2A4A N:w|1C2A4A s O:r.w H:1C2A4A G:1C2A4A N:w'
      : 'D7F21C s O:r.k H:k G:D7F21C N:k|D7F21C s O:r.k H:k G:D7F21C N:k',
  });
}
function sdStart(k) {
  const n = G.u.tac.xi.filter(x => x != null).length;
  if (n < 10) return toast('Не хватает игроков для занятия.');
  fixTac();
  sdRes();
  const f = { id: 'dr', k: 'FR', d: G.d, h: G.u.club, a: SDI, tr: 1, wx: { w: '', t: 'day', c: 19 }, r: 0 },
    T = [tacOf(f.h), tacOf(f.a)].map(t => JSON.parse(JSON.stringify(t)));
  // одни и те же люди не стоят за обе команды
  const A = new Set(T[0].xi.concat(T[0].sub || []));
  T[1].xi = T[1].xi.map(i => (T[0].xi.includes(i) ? null : i));
  T[1].sub = [];
  T[0].sub = (T[0].sub || []).filter(i => !T[1].xi.includes(i));
  T[0].ru = T[1].ru = null;
  const m = new Match(f, T, { user: 0, len: MTD * 4, hp: 0 });
  m.t = 0.05;
  Object.assign(SDR, { on: 1, k, m, n: 0, ok: 0, st: 'go', w: 0, sh: 0, A, sp: SET.spd, last: null });
  SET.spd = 1;
  const stp = m.step;
  m.step = function (dt) {
    sdTick(m, dt);
    stp.call(m, dt);
    m.need = null;
    if (m.brk) m.brk = null;
  };
  Object.assign(MV, { f, m, paused: false, tx: 0, lm: '', done: 0, ov: 0, acc: 0 });
  m.onGoal = (i, a, as) => MV.goal(i, a, as);
  // первая подача стоит с первого кадра, а с первым шагом матча ставится ещё раз: тогда её видит 3D-сцена
  sdBall(m);
  SDR.st = 'go';
  TX = null;
  NAV = [...NAV.filter(x => x.s !== 'match'), { s: 'match', a: { dr: 1 } }];
  render();
}
// поставить мяч на следующую подачу
function sdBall(m) {
  const k = SDR.k,
    my = k[0] !== 'd',
    i = my ? 0 : 1,
    sd = SDR.n % 2 ? 1 : -1;
  m.cel = 0;
  m.s[0] = m.s[0];
  let x, y, t;
  if (k === 'ck' || k === 'dc') ((t = 'CK'), (x = m.wx(i, PL - 0.4)), (y = sd > 0 ? PW - 0.4 : 0.4));
  else if (k === 'fk') ((t = 'FK'), (x = m.wx(i, PL - rf(13, 24))), (y = 34 + sd * rf(18, 26)));
  else ((t = 'FK'), (x = m.wx(i, PL - rf(19, 27))), (y = 34 + sd * rf(1, 10)));
  m.b.x = x;
  m.b.y = y;
  m.setDead(t, i, x, y);
  const D = m.dead;
  // на места сразу: пробежки через всё поле здесь не нужны
  for (const a of m.ag) {
    if (!a.on) continue;
    const q = D.pos.get(a);
    if (q) ((a.x = q[0]), (a.y = q[1]));
    else if (a.pos === 'GK') {
      a.x = m.wx(a.i, a.i === i ? 12 : 1);
      a.y = 34;
    }
    a.en = 100;
    a.yc = 0;
    a.st = 0;
  }
  if (D.tk) {
    D.tk.x = clamp(x - m.dir[i] * 0.8, 0, PL);
    D.tk.y = y;
  }
  D.t = SDR.n ? 1.9 : 3.2;
  SDR.D = D;
  SDR.st = 'set';
  SDR.w = 0;
  SDR.s0 = m.s.slice();
  SDR.so = m.st.sh[i];
  sdHud();
}
function sdTick(m, dt) {
  const R = SDR;
  if (R.st === 'end') return;
  if (R.st === 'go') return sdBall(m);
  R.w += dt;
  const i = R.k[0] === 'd' ? 1 : 0;
  if (R.st === 'set') {
    if (m.dead === R.D) return;
    R.st = 'play';
    R.w = 0;
    return;
  }
  const gl = m.s[i] > R.s0[i],
    sv = m.b.own,
    out =
      gl ||
      (m.dead && m.dead !== R.D) ||
      R.w > 9 ||
      (R.w > 1 && sv && (sv.pos === 'GK' || (sv.i !== i && R.w > 2.4) || m.ax(i, sv.x) < 62));
  if (R.st === 'play' && out) {
    R.st = 'aft';
    R.w = 0;
    R.gl = gl;
    if (gl) R.ok++;
    if (m.st.sh[i] > R.so) R.sh++;
    R.n++;
    sdHud();
  }
  // после гола дать порадоваться
  if (R.st === 'aft' && R.w > (R.gl ? 2.8 : 1.1)) {
    if (R.n >= SDN) {
      R.st = 'end';
      setTimeout(sdDone, 60);
    } else sdBall(m);
  }
}
function sdHud() {
  let e = $('#sdH');
  const o = $('#ov');
  if (!o) return;
  if (!e) {
    o.insertAdjacentHTML('beforebegin', '<div id="sdH"></div>');
    e = $('#sdH');
  }
  const d = SDR.k[0] === 'd';
  e.innerHTML = `<b>${SDK[SDR.k]}</b><span>${Math.min(SDN, SDR.n + (SDR.st === 'set' ? 1 : 0)) || 1} из ${SDN}</span><span>${d ? 'пропустили' : 'забили'} <b>${SDR.ok}</b></span><button class="u-bt" data-a="sdEnd">Закончить</button>`;
}
// итог занятия: раз в три дня оно прибавляет к разученному
function sdDone() {
  if (!SDR.on || !MV.m || MV.m !== SDR.m) return;
  MV.paused = true;
  const k = SDR.k,
    d = sdOf(k),
    a = d ? Math.round(d.k * 100) : 0;
  let up = 0;
  if (d && SDR.n >= 4 && G.d - (G.u.sd.d ?? -9) >= 3) {
    d.k = Math.min(1, d.k + 0.05);
    G.u.sd.d = G.d;
    up = 1;
  }
  const b = d ? Math.round(d.k * 100) : 0,
    df = k[0] === 'd',
    n = SDR.n;
  MV.ov = 'sd';
  $('#ov').innerHTML =
    `<div class="sd-e" style="${uSty(uNeu())}"><b class="wd">${df ? 'Пропустили' : 'Забили'} ${SDR.ok} из ${n}</b><p>${SDR.sh} ${plural(SDR.sh, 'удар', 'удара', 'ударов')} по воротам</p>${d ? `<p>Разучено ${up && b > a ? `${a}% → <b>${b}%</b>` : `${b}%`}</p>` : '<p>Своей расстановки пока нет</p>'}<div class="u-bs"><button class="u-bt w pri" data-a="sdEnd">Готово</button><button class="u-bt" data-a="sdAg">Ещё раз</button></div></div>`;
  saveGame();
}
function sdStop() {
  if (!SDR.on) return;
  SDR.on = 0;
  SET.spd = SDR.sp;
  MV.paused = true;
  cancelAnimationFrame(MV.raf);
  MV.raf = 0;
  clearTimeout(MV.gt);
  MV.freeV();
  MV.m = null;
  MV.done = 0;
  MV.ov = 0;
  SDR.m = null;
  TX = null;
  SFX.off();
}
ACT.sdEnd = () => {
  const n = SDR.n;
  if (n >= 4 && SDR.st !== 'end') {
    SDR.st = 'end';
    return sdDone();
  }
  sdStop();
  NAV = NAV.filter(x => x.s !== 'match');
  if (!NAV.length) NAV = [{ s: 'hub', a: { t: 'main' } }];
  render();
};
ACT.sdAg = () => {
  const k = SDR.k;
  sdStop();
  NAV = NAV.filter(x => x.s !== 'match');
  sdStart(k);
};
{
  const af = SCR.match.after,
    sh = SCR.match,
    bk = ACT.back,
    tk = MPH.take,
    rn = render,
    lv = SFX.lvl,
    sy = SFX.say,
    go = SFX.goal;
  // на занятии трибуны пустые: ни гула, ни крика
  SFX.lvl = function (v) {
    return lv.call(this, SDR.on ? 0 : v);
  };
  SFX.say = function (...a) {
    return SDR.on ? null : sy.apply(this, a);
  };
  SFX.goal = function () {
    return SDR.on ? this.whistle(1) : go.call(this);
  };
  SCR.match = a => (MV.m ? sh(a) : SCR.hub({ t: 'main' }));
  SCR.match.after = a => {
    if (!MV.m) return;
    af(a);
    const q = $('#mv');
    if (SDR.on && q) {
      q.parentNode.classList.add('sd-on');
      sdHud();
    }
  };
  // ушли со страницы занятия любым способом
  render = keep => {
    if (SDR.on && cur().s !== 'match') sdStop();
    rn(keep);
  };
  MPH.take = function (...a) {
    return SDR.on ? undefined : tk.apply(this, a);
  };
}
// страница стоит в разделе «Команда», рядом с тренировками
KRS.team.L.splice(2, 0, ['sdt', 'Стандарты']);
// вкладка «Стандарты» в тактике (когда помощник выключен): расстановка важнее переключателей
{
  const o = hdStd;
  hdStd = () =>
    TX.m || !sdAll()
      ? `${o()}${TX.m ? '' : '<button class="u-bt w sd-lk" data-a="go:sdt">Расставить игроков на поле</button>'}`
      : `<div class="hd-l sd-in"><b class="wd">Расстановка своя</b><p>Она действует во всех матчах.</p><button class="u-bt w pri" data-a="go:sdt">Открыть</button></div><div class="hd-l">${hdRo(TX.t)}</div>`;
}
