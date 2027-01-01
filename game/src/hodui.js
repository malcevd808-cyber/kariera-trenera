'use strict';
// ---------- screens of the decisions (hod.js): tabs «Подготовка», «Стандарты», «Если…» and the longer «Установки», orders from
// the touchline, questions of the assistant during a match and what came of the answers ----------
{
  const i = TXT.findIndex(x => x[0] === 'role');
  TXT.splice(i, 1, ['std', 'Стандарты'], ['ru', 'Если…']);
  TXT.splice(2, 0, ['prp', 'Подготовка']);
}
// the opponent has been studied: which choice is good against him and which is bad
function hdHint(k) {
  const q = TX.t.pr === 'vid' && !TX.m ? plNow() : TX.m && TX.m.T[TX.i].pr === 'vid' ? plNow() : null;
  if (!q) return () => '';
  const val = v => {
      const T = { ...q.T, [k]: v },
        c = HDZ[k === 'ck' ? v : T.ck || 0][q.O.cd || 0] - HDZ[q.O.ck || 0][k === 'cd' ? v : T.cd || 0],
        E = plEdge(T, q.O),
        X = plEdge(q.O, T, null, 1);
      return E.a - X.d - X.a + E.d + (k === 'ck' || k === 'cd' ? c * 0.3 : 0);
    },
    n = HDN[k]
      ? HDN[k][1].map((_, i) => i)
      : (UIN.find(x => x[0] === k) || [0, 0, []])[2].map((_, i) => i + 1),
    V = n.map(val),
    a = Math.min(...V),
    b = Math.max(...V);
  return v => {
    const x = V[n.indexOf(v)];
    return b - a < 0.03 ? '' : x > b - 0.005 ? 'gd' : x < a + 0.005 ? 'bd' : '';
  };
}
function hdSeg(k, L, from) {
  const t = TX.t,
    h = hdHint(k);
  return `<span class="u-sg">${L.map((n, i) => `<button class="${(t[k] || 0) === i + from ? 'on' : ''} ${h(i + from)}" data-a="txI:${k}:${i + from}">${n}</button>`).join('')}</span>`;
}
const hdF = k => `<div><span class="m">${HDN[k][0]}</span>${hdSeg(k, HDN[k][1], 0)}</div>`,
  hdI = k => {
    const [, n, L] = UIN.find(x => x[0] === k);
    return `<div><span class="m">${n}</span>${hdSeg(k, L, 1)}</div>`;
  };
const HDIN = () =>
  smOn()
    ? smIns()
    : `<div class="sc u-ins hd-i" data-k="txins"><h3>С мячом</h3>${['mnt', 'tmp', 'pas', 'wid'].map(hdI).join('')}${['tr', 'gk'].map(hdF).join('')}<h3>Без мяча</h3>${['prs', 'lin'].map(hdI).join('')}${['ls', 'tp'].map(hdF).join('')}<button class="u-bt sm-o" data-a="smT:1">Отдать мелочи помощнику</button></div>`;

// ---------- the box with our corner drawn on it ----------
function hdBox(t) {
  const ck = t.ck || 0,
    n = HOD.box(t, 6),
    A = [
      [132, 62],
      [168, 66],
      [150, 46],
      [116, 70],
      [186, 74],
      [150, 78],
      [128, 44],
      [172, 42],
    ].slice(0, n),
    // the ball flies from the right flag
    W = [
      ['M296 8C250 -4 200 20 150 48', 150, 48],
      ['M296 8C250 0 215 16 182 34', 182, 34],
      ['M296 8C230 -18 150 -4 114 38', 114, 38],
      ['M296 8C284 18 272 28 262 36', 262, 36],
      ['M296 8C260 60 210 104 152 122', 152, 122],
    ][ck];
  return `<svg class="hd-b" viewBox="0 -26 300 206" aria-hidden="true"><path d="M0 8H300M58 8V108H242V8M104 8V44H196V8M126 8V1H174V8M118 108a42 34 0 0 0 64 0" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.6"/><path d="M296 8V-6M296 -6l8 4-8 4" stroke="#fff" fill="none"/>${A.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" fill-opacity=".9"/>`).join('')}${ck === 3 ? '<circle cx="262" cy="36" r="5.5" fill="#fff"/>' : ck === 4 ? '<circle cx="152" cy="122" r="5.5" fill="#fff"/>' : ''}<path d="${W[0]}" fill="none" stroke="#ffd27a" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/><circle cx="${W[1]}" cy="${W[2]}" r="9" fill="none" stroke="#ffd27a" stroke-width="2.4"/><text x="150" y="172" text-anchor="middle" fill="#fff" fill-opacity=".72" font-size="12">${['Решают сами', 'Ближняя штанга', 'Дальняя штанга', 'Короткий розыгрыш', 'Низом под удар'][ck]}, в штрафной ${n}</text></svg>`;
}
const hdCd = ['смешанно', 'зоной', 'персонально'];
// who takes the free kicks, the corners and the penalties, and who is the captain
function hdRo(t) {
  const on = t.xi.filter(x => x != null).map(P);
  return `<div class="hd-r">${URO.map(([k, n, g]) => {
    const p = P(t[k] ?? t['_' + k]);
    U.sl['r' + k] = {
      t: n,
      v: t[k] ?? '',
      L: () => [
        ['', 'Автоматически'],
        ...on
          .slice()
          .sort((a, b) => b.o - a.o)
          .map(q => [q.id, `${esc(sn(q))}, ${PN[q.pos[0]]}`, g(q)]),
      ],
      f: v => ACT.txR(k, v),
    };
    return `<button data-a="uSl:r${k}">${p ? face(p) : '<span></span>'}<span><small>${n}</small><b class="ell">${p ? esc(sn(p)) : '–'}</b></span></button>`;
  }).join('')}</div>`;
}
function hdStd() {
  const t = TX.t,
    q = plNow();
  return `<div class="hd-l">${hdBox(t)}<p class="m">${q ? `«${esc(cn(q.op))}» обороняет угловые ${hdCd[q.O.cd || 0]}. ${['', 'Против зоны хорош навес к ближней штанге.', 'Против персональной опеки: дальняя штанга, розыгрыш или удар с края штрафной.'][q.O.cd || 0]}` : ''}</p>${hdRo(t)}</div><div class="u-tx hd-x"><div class="sc u-ins hd-i" data-k="txstd">${['ck', 'cn'].map(hdF).join('')}<p class="hd-n">Чем больше людей у чужих ворот, тем опаснее угловой и их ответная атака.</p>${['cd', 'cl'].map(hdF).join('')}<p class="hd-n">Кто остался впереди, не помогает в обороне, но сразу бежит в контратаку.</p></div></div>`;
}
// ---------- answers prepared beforehand ----------
function hdRu() {
  const R = TX.t.ru || {};
  return `<div class="hd-u">${Object.keys(HDW)
    .map(
      w =>
        `<section><h3>${HDW[w][0]}</h3><div class="hd-c">${['', ...Object.keys(HDX)].map(k => `<button class="${(R[w] || '') === k ? 'on' : ''}" data-a="hdRu:${w}:${k}">${k ? HDX[k][0] : 'Не менять'}</button>`).join('')}</div></section>`
    )
    .join(
      ''
    )}<p class="hd-n">Команда перестроится сама, даже если матч рассчитывает ассистент. Когда счёт изменится, вернётся обычный план.</p></div>`;
}
ACT.hdRu = (w, k) => {
  const t = TX.t;
  t.ru = { ...(t.ru || {}), [w]: typeof k === 'string' ? k : '' };
  if (TX.m) MO.drop();
  txR();
};
// ---------- before the match: what we know about them and the last training ----------
function hdPrp() {
  const q = plNow();
  if (!q) return '<div class="gv-0"><b class="wd">Матчей впереди нет</b></div>';
  const { O, E, op } = q,
    S = PLS[O.st || 0],
    L = O.xi.filter((id, i) => id != null && FORM[O.f][i][0] !== 'GK').map(P),
    b = L.slice().sort((x, y) => y.o + (y.frm || 0) - x.o - (x.frm || 0))[0],
    d = [0, 1, 2].map(l => E.op.d[2 - l]),
    a = [0, 1, 2].map(l => E.op.a[2 - l]),
    wk = d.indexOf(Math.min(...d)),
    st = a.indexOf(Math.max(...a)),
    ln = (n, v) => `<p><span>${n}</span><b>${v}</b></p>`,
    ow = (k, n = HDN[k][1][O[k] || 0]) => n.toLowerCase();
  return `<div class="hd-l hd-s"><div class="pl-o">${badge(C(op))}<span><b class="ell">${esc(cn(op))}</b><span>${S.n}. ${S.t}</span></span></div>${b ? `<div class="hd-k">${face(b, 'm')}<span><small>Главный игрок</small><b>${esc(sn(b))}</b><span>${PF[b.pos[0]]}, рейтинг ${b.o}</span></span></div>` : ''}<div class="hd-f">${ln('Слабее обороняются', PLN3[wk])}${ln('Опаснее атакуют', PLN3[st])}${ln('После отбора', ow('tr'))}${ln('После потери', ow('ls'))}${ln('Угловые обороняют', hdCd[O.cd || 0])}${ln('Сами подают', ['по-разному', 'к ближней штанге', 'на дальнюю', 'коротко', 'под удар'][O.ck || 0])}</div><p class="gv-h">${S.w}.</p></div><div class="hd-p"><h3>Последняя тренировка перед матчем</h3><div class="sc" data-k="hdp">${Object.keys(
    HDP
  )
    .map(
      k =>
        `<button class="${TX.t.pr === k ? 'on' : ''}" data-a="hdPr:${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HDP[k][2]}</svg><span><b>${HDP[k][0]}</b><small>${HDP[k][1]}</small></span></button>`
    )
    .join('')}</div></div>`;
}
ACT.hdPr = k => {
  if (TX.m) return;
  TX.t.pr = TX.t.pr === k ? null : k;
  txR();
};
{
  const o = uTacB;
  uTacB = () => (TX.tab === 'prp' ? hdPrp() : TX.tab === 'std' ? hdStd() : TX.tab === 'ru' ? hdRu() : o());
  const tx = ACT.txI;
  ACT.txI = (k, v) => {
    tx(k, v);
    if (TX.m) {
      if (TX.m.pl) PLN.edge(TX.m);
      MO.drop();
    }
  };
}
// the way from the poster of the match
ACT.cPrep = () => {
  NAV = [
    { s: 'hub', a: { t: 'main' } },
    { s: 'tac', a: {} },
  ];
  txOpen();
  TX.tab = G.u.tac.pr ? 'pln' : 'prp';
  render();
};

// ---------- the assistant asks during a match ----------
// k key, w when: gives what is needed for the words or null, q the question, a answers { n, s, f, g }.
// g: 'a' we want more danger there, 'd' we want less danger here, 0 nothing has been changed
const hdLn = (t, s) => {
    const w = plW(FORM[t.f][s][2]);
    return w.indexOf(Math.max(...w));
  },
  hdOut = (m, i) => m.team(i).filter(a => a.pos !== 'GK'),
  hdIn = (m, a) => {
    const id = m.subsLeft[m.usr] > 0 ? m.bench(a) : null,
      p = id == null ? null : P(id);
    return p && posPen(p, a.pos) < 11 ? p : null;
  },
  hdSb = (m, a, p) => ({
    n: `Выпустить: ${sn(p)}`,
    s: `Рейтинг ${p.o}, вместо ${a.nm}`,
    g: 'a',
    f: () => m.doSub(m.usr, a.s, p.id),
  }),
  hdSt = (m, n, s, p, g) => ({ n, s, g, f: () => Object.assign(m.T[m.usr], p) }),
  hdNo = (n = 'Ничего не менять', s = 'Доверяю команде') => ({ n, s, g: 0, f: () => 0 });
const HDS = [
  {
    k: 'or',
    w: (m, u) => m.min < 86 && m.team(1 - u).length < m.team(u).length,
    q: () => ['У соперника удаление', 'Как играем в большинстве?'],
    a: m => [
      hdSt(m, 'Растянуть их', 'Широко, через края', { wid: 3, mnt: 4 }, 'a'),
      hdSt(m, 'Задавить сразу', 'Высокий прессинг и темп', { prs: 3, tmp: 3, mnt: 4 }, 'a'),
      hdSt(m, 'Не спешить', 'Короткий пас, меньше потерь', { pas: 1, tmp: 1 }, 'd'),
    ],
  },
  {
    k: 'ur',
    w: (m, u, T) => m.min < 86 && !(T.ru && T.ru.r) && m.team(u).length < m.team(1 - u).length,
    q: () => ['Мы в меньшинстве', 'Как стоим дальше?'],
    a: m => [
      hdSt(m, 'Закрыться', 'Глубокая оборона', HDX.shut[1], 'd'),
      hdSt(m, 'Контратаки', 'Ждать ошибку и бежать', HDX.cnt[1], 'a'),
      hdNo('Играть, как играли', 'Рискованно, но можно и забить'),
    ],
  },
  {
    k: 'll',
    w: (m, u, T) => m.min >= 66 && m.min < 88 && !(T.ru && T.ru.l) && m.s[u] < m.s[1 - u],
    q: m => [`Проигрываем, ${m.mi()}-я минута`, 'Чем спасаем матч?'],
    a(m, u) {
      const a = hdOut(m, u)
          .filter(a => PG[a.pos] > 1)
          .sort((x, y) => x.en - y.en)[0],
        p = a && hdIn(m, a);
      return [
        hdSt(m, 'Все вперёд', 'Больше голов с обеих сторон', HDX.all[1], 'a'),
        hdSt(m, 'Длинные на нападающих', 'Быстрее к чужим воротам', HDX.lng[1], 'a'),
        p ? hdSb(m, a, p) : hdNo(),
      ];
    },
  },
  {
    k: 'lw',
    w: (m, u, T) => m.min >= 72 && m.min < 88 && !(T.ru && T.ru.w) && m.s[u] - m.s[1 - u] === 1,
    q: m => [`Ведём в один мяч, ${m.mi()}-я минута`, 'Что делаем со счётом?'],
    a: m => [
      hdSt(m, 'Закрыться', 'Меньше риска, меньше голов', HDX.shut[1], 'd'),
      hdSt(m, 'Ловить на контратаках', 'Они раскроются', HDX.cnt[1], 'a'),
      hdSt(m, 'Держать мяч', 'Без мяча они не забьют', HDX.hold[1], 'd'),
    ],
  },
  {
    k: 'yo',
    w: (m, u) => m.min > 12 && m.min < 80 && hdOut(m, 1 - u).find(a => a.yc && PG[a.pos] === 1),
    q: (m, a, O) => [`${a.nm} играет с жёлтой карточкой`, `Он обороняется ${PLN3[2 - hdLn(O, a.s)]} от нас`],
    a: (m, u, a, O) => [
      {
        n: 'Атаковать через него',
        s: 'Он побоится идти в отбор',
        g: 'a',
        f: () => {
          m.T[u].fl = 3 - hdLn(O, a.s);
          a.d -= 6;
          a.care = 1;
        },
      },
      hdNo('Играть по плану', 'Не ломаем то, что готовили'),
    ],
  },
  {
    k: 'yu',
    w: (m, u) => m.min > 25 && m.min < 80 && hdOut(m, u).find(a => a.yc && PG[a.pos] < 3),
    q: (m, a) => [`${a.nm} на грани удаления`, 'Ещё одна жёлтая, и мы останемся вдесятером'],
    a(m, u, a) {
      const p = hdIn(m, a);
      return [
        p && { ...hdSb(m, a, p), g: 'd' },
        {
          n: 'Пусть играет осторожнее',
          s: 'Меньше фолов, но и отборов меньше',
          g: 'd',
          f: () => {
            a.care = 1;
            a.d -= 3;
          },
        },
        hdNo('Рискнуть', 'Он нужен таким, какой есть'),
      ];
    },
  },
  {
    k: 'st',
    w(m, u) {
      if (m.min < 18 || m.min > 80 || m.T[u].mk != null) return null;
      const a = hdOut(m, 1 - u).sort((x, y) => (m.rat[y.id] || 6) - (m.rat[x.id] || 6))[0];
      return a && PG[a.pos] > 1 && (m.rat[a.id] || 6) >= 7.2 ? a : null;
    },
    q: (m, a) => [
      `${a.nm} опаснее всех у них`,
      `Оценка ${m.rat[a.id].toFixed(1).replace('.', ',')}. Что с ним делаем?`,
    ],
    a: (m, u, a, O) => [
      { n: 'Опекать лично', s: 'Один наш игрок не отойдёт от него', g: 'd', f: () => (m.T[u].mk = a.id) },
      { n: 'Закрыть его край', s: 'Команда сдвинется туда', g: 'd', f: () => (m.T[u].pf = 3 - hdLn(O, a.s)) },
      hdNo('Не обращать внимания', 'Пусть думают о нас'),
    ],
  },
  {
    k: 'ln',
    w(m, u, T) {
      if (!m.pl || m.min < 20 || m.min > 82) return null;
      const W = m.pl.w[1 - u],
        s = W[0] + W[1] + W[2],
        b = W.indexOf(Math.max(...W));
      return s > 3 && W[b] / s > 0.5 && (T.pf || 0) !== plM(b + 1) ? { b: 2 - b } : null;
    },
    q: (m, c) => [
      `Они всё время идут ${PLN3[c.b]}`,
      c.b === 1 ? 'Половина их атак через середину' : 'Половина их атак на одной стороне',
    ],
    a: (m, u, c) => [
      {
        n: `Закрыть ${PLA[c.b]}`,
        s: 'Станет тесно, но откроется другая сторона',
        g: 'd',
        f: () => (m.T[u].pf = c.b + 1),
      },
      {
        n: 'Бить туда же',
        s: 'Там у них сзади остаётся место',
        g: 'a',
        f: () => Object.assign(m.T[u], { fl: c.b + 1, tr: 1 }),
      },
      hdNo(),
    ],
  },
  {
    k: 'pr',
    w: (m, u, T, O) =>
      m.min > 14 &&
      m.min < 75 &&
      O.prs === 3 &&
      m.st.pc[u] / Math.max(1, m.st.pa[u]) < 0.8 &&
      !(T.pas === 3 && T.gk === 2),
    q: (m, c, O, u) => [
      'Нас душат прессингом',
      `Точность паса ${Math.round((m.st.pc[u] / Math.max(1, m.st.pa[u])) * 100)}%`,
    ],
    a: m => [
      hdSt(m, 'Играть через них', 'Длинный пас и вратарь длинно', { pas: 3, gk: 2 }, 'a'),
      hdSt(m, 'Играть в одно касание', 'Короткий пас и быстрый темп', { pas: 1, tmp: 3 }, 'a'),
      hdNo('Терпеть', 'Они сами устанут'),
    ],
  },
  {
    k: 'dp',
    w: (m, u, T, O) =>
      m.min > 28 && m.min < 80 && O.lin === 1 && m.st.sh[u] > 4 && m.s[u] <= m.s[1 - u] && T.wid !== 3,
    q: m => ['Они сидят у своих ворот', 'Удары есть, гола нет'],
    a: m => [
      hdSt(m, 'Растянуть их', 'Широкая атака', { wid: 3 }, 'a'),
      hdSt(m, 'Выманить', 'Отойти и бежать после отбора', { prs: 1, lin: 2, tr: 1 }, 'a'),
      hdSt(m, 'Навалиться', 'Больше людей впереди', { mnt: 5 }, 'a'),
    ],
  },
  {
    k: 'co',
    w: (m, u, T, O) => m.min > 22 && m.min < 84 && m.st.co[u] > 2 && HDZ[T.ck || 0][O.cd || 0] < 1.15,
    q: (m, c, O, u) => [`Угловых у нас ${m.st.co[u]}, пользы мало`, `Они обороняются ${hdCd[O.cd || 0]}`],
    a: m => [
      hdSt(m, 'К ближней штанге', 'Первым на мяч', { ck: 1 }, 'a'),
      hdSt(m, 'Разыграть коротко', 'Подать с удобной точки', { ck: 3 }, 'a'),
      hdSt(m, 'Низом под удар', 'На край штрафной', { ck: 4 }, 'a'),
    ],
  },
  {
    k: 'cg',
    w: (m, u, T, O) => m.min > 25 && m.min < 86 && m.st.co[1 - u] > 3 && O.ck,
    q: (m, c, O) => [
      'Много угловых у наших ворот',
      [
        '',
        'Они подают к ближней штанге',
        'Они подают на дальнюю штангу',
        'Они разыгрывают коротко',
        'Они подают низом под удар',
      ][O.ck],
    ],
    a: m => [
      hdSt(m, 'Обороняться зоной', 'Каждый держит своё место', { cd: 1 }, 'd'),
      hdSt(m, 'Разобрать игроков', 'Каждый держит своего', { cd: 2 }, 'd'),
      hdSt(m, 'Вернуть всех назад', 'Никто не остаётся впереди', { cl: 0 }, 'd'),
    ],
  },
  {
    k: 'ti',
    w: (m, u) =>
      m.min > 50 &&
      m.min < 84 &&
      hdOut(m, u)
        .filter(a => a.en < 68 && !a.eco)
        .sort((x, y) => x.en - y.en)[0],
    q: (m, a) => [`${a.nm} еле бежит`, `Свежесть ${Math.round(a.en)}`],
    a(m, u, a) {
      const p = hdIn(m, a);
      return [
        p && hdSb(m, a, p),
        {
          n: 'Пусть бережёт силы',
          s: 'Доиграет, но поможет меньше',
          g: 'd',
          f: () => {
            a.eco = 1;
            a.d -= 2;
          },
        },
        hdNo('Оставить', 'Характера хватит'),
      ];
    },
  },
  {
    k: 'eg',
    w: (m, u) => m.min > 6 && m.min < 30 && m.s[u] === 0 && m.s[1 - u] === 1,
    q: () => ['Пропустили рано', 'Команда смотрит на вас'],
    a: m => [
      hdSt(m, 'Успокоить игру', 'Мяч под контроль, без спешки', { tmp: 1, pas: 1 }, 'd'),
      hdSt(m, 'Ответить сразу', 'Темп и прессинг', { tmp: 3, prs: 3 }, 'a'),
      hdNo('Продолжать по плану', 'Времени ещё много'),
    ],
  },
  {
    k: 'gh',
    w: (m, u) =>
      m.min > 10 && m.min < 66 && m.s[u] - m.s[1 - u] === 1 && m.ev.some(e => e.t === 'g' && m.min - e.m < 4),
    q: () => ['Мы впереди', 'Соперник сейчас растерян'],
    a: m => [
      hdSt(m, 'Давить дальше', 'Второй гол решит матч', { prs: 3, mnt: 4 }, 'a'),
      hdSt(m, 'Отойти и ждать', 'Место для контратак появится', { lin: 1, tr: 1, prs: 2 }, 'a'),
      hdNo('Играть так же', 'План работает'),
    ],
  },
];
// the next question or null. m.hq = { n asked, at minute of the last one, u used }. K: only these kinds
function hdPick(m, K) {
  const u = m.usr,
    q = (m.hq = m.hq || { n: 0, at: -20, u: {} });
  if (u < 0 || q.n > 4 || m.min - q.at < 12 || m.over || m.brk || m.cel > 0 || m.need || m.pks) return null;
  const T = m.T[u],
    O = m.T[1 - u];
  for (const s of HDS) {
    if (q.u[s.k] || (K && !K.has(s.k))) continue;
    const c = s.w(m, u, T, O);
    if (!c) continue;
    const [t, x] = s.q(m, c, O, u),
      A = s.a(m, u, c, O).filter(Boolean);
    if (A.length < 2) continue;
    q.u[s.k] = 1;
    q.n++;
    q.at = m.min;
    return { k: s.k, t, x, A };
  }
  return null;
}
function hdTake(m, c, i) {
  const a = c.A[i],
    u = m.usr;
  a.f();
  if (m.pl) PLN.edge(m);
  (m.dl = m.dl || []).push({
    q: c.t,
    a: a.n,
    m: m.mi(),
    g: a.g,
    x: [m.st.xg[u], m.st.xg[1 - u]],
    s: [m.s[u], m.s[1 - u]],
    ok: null,
  });
}
// what came of it in a quarter of an hour: 1 good, 0 bad, null nothing to say
function hdJudge(m, all) {
  const u = m.usr,
    R = [];
  for (const e of m.dl || []) {
    if (!e.g || e.ok !== null || e.z || (!all && m.min - e.m < 14)) continue;
    const x = m.st.xg[u] - e.x[0],
      y = m.st.xg[1 - u] - e.x[1],
      a = m.s[u] - e.s[0],
      b = m.s[1 - u] - e.s[1];
    e.z = 1;
    e.ok =
      e.g === 'd'
        ? b
          ? 0
          : y < 0.16
            ? 1
            : null
        : a > b || (a === b && x > y + 0.05)
          ? 1
          : b > a || y > x + 0.1
            ? 0
            : null;
    if (e.ok !== null) R.push(e);
  }
  return R;
}
const hdWord = e =>
  `${e.a}: ${e.ok ? (e.g === 'd' ? 'у наших ворот стало спокойнее' : 'решение сработало') : e.g === 'd' ? 'не помогло' : 'не сработало'}`;
const hdCard = (c, a) =>
  `<div class="hd-q"><b class="wd">${esc(c.t)}</b><p>${esc(c.x)}</p><div>${c.A.map((x, i) => `<button data-a="${a}:${i}"><b>${esc(x.n)}</b><span>${esc(x.s)}</span></button>`).join('')}</div></div>`;
const HDV = { c: null, t: 0, p: 0 };
function hdShow(m) {
  const c = hdPick(m);
  if (!c) return;
  HDV.c = c;
  HDV.p = sqNow() === 1;
  if (HDV.p) MV.paused = true;
  let e = $('#hdq');
  if (!e) {
    e = document.createElement('div');
    e.id = 'hdq';
    $('#ov').insertAdjacentElement('beforebegin', e);
  }
  e.innerHTML = hdCard(c, 'hdA');
  if (typeof SFX.tick === 'function') SFX.tick();
}
function hdHide() {
  HDV.c = null;
  $('#hdq')?.remove();
}
ACT.hdA = i => {
  const m = MV.m,
    c = HDV.c;
  if (!m || !c) return;
  hdTake(m, c, +i);
  hdHide();
  MO.drop();
  if (HDV.p && !MV.ov) MV.paused = false;
};
{
  const lp = MV.loop,
    fi = MV.fin;
  let t0 = 0;
  MV.loop = function (t) {
    lp.call(this, t);
    const m = this.m;
    if (!m || t - t0 < 400) return;
    t0 = t;
    if (HDV.c && (cur().s !== 'match' || m.over || m.brk)) hdHide();
    if (cur().s !== 'match' || this.paused || this.ov || m.usr < 0 || m.over) return;
    for (const e of hdJudge(m)) HOD.say(m, hdWord(e));
    if (
      !HDV.c &&
      sqNow() &&
      SET.spd < 9 &&
      m.b.m !== 'shot' &&
      !(typeof P3 !== 'undefined' && (P3.lu || P3.rp))
    )
      hdShow(m);
    else if (HDV.c && !HDV.p && m.min - m.hq.at > 6) hdHide();
  };
  MV.fin = function () {
    hdHide();
    if (this.m) {
      hdJudge(this.m, 1);
      if (this.m.res) this.m.res.dl = this.m.dl;
    }
    return fi.call(this);
  };
}
// ---------- orders: a line in the panel of the match ----------
function hdOrd(m) {
  const h = m.hd;
  if (!h) return '';
  const late = m.min > 72,
    L = ['dav', 'der', late ? (m.s[m.usr] > m.s[1 - m.usr] ? 'vre' : 'vse') : 'fol'],
    o = h.or,
    w = Math.ceil(h.cd - m.min);
  return `<div class="hd-o"><small>${o ? 'Нажмите ещё раз, чтобы отменить' : w > 0 ? `Команда с бровки через ${w}′` : 'Команда с бровки'}</small>${L.map(k => `<button data-a="hdOr:${k}" class="${o && o.k === k ? 'on' : ''}" ${(!o && w > 0) || (o && o.k !== k) ? 'disabled' : ''}><b>${HDO[k].n}</b></button>`).join('')}</div>`;
}
ACT.hdOr = k => {
  const m = MV.m;
  if (!m || !m.hd) return;
  if (m.hd.or) HOD.stop(m);
  else HOD.order(m, k);
  MO.drop();
  PLH.s = '';
  plHud(m);
};
// ---------- a counted match: the assistant asks once in every half before the last word ----------
function hdRsh() {
  const m = RSH.m,
    c = hdPick(m),
    e = $('#rsA');
  if (!c || !e) return false;
  RSH.hc = c;
  RSH.st = 'ask';
  rsDraw();
  e.innerHTML = `<h2 class="wd">${esc(c.t)}</h2><p class="hd-rx">${esc(c.x)}</p><div class="rs-c">${c.A.map((x, i) => `<button data-a="hdR:${i}"><b class="wd">${esc(x.n)}</b><span>${esc(x.s)}</span></button>`).join('')}</div>`;
  return true;
}
ACT.hdR = i => {
  const m = RSH.m,
    c = RSH.hc;
  if (!m || !c) return;
  hdTake(m, c, +i);
  rsLine(m.mi(), esc(c.A[+i].n));
  RSH.hc = null;
  RSH.st = 'run';
  RSH.t = 0;
  rsFoot();
  RSH.raf = requestAnimationFrame(rsLoop);
};
// ---------- after the match ----------
{
  const o = plRes;
  plRes = (r, f) => {
    const L = (r && r.dl) || [];
    return `${o(r, f)}${L.length ? `<h3>Ваши решения</h3>${L.map(e => `<div class="hd-e ${e.ok === 1 ? 'up' : e.ok === 0 ? 'dn' : ''}"><b>${e.m}′</b><span>${esc(e.a)}<small>${esc(e.q)}</small></span><em>${e.ok === 1 ? 'сработало' : e.ok === 0 ? 'не сработало' : ''}</em></div>`).join('')}` : ''}`;
  };
  const ap = applyResult;
  applyResult = function (f, r, ...x) {
    const L = (r && r.dl) || [],
      s = (G.u.rs = G.u.rs || [0, 0]);
    for (const e of L) {
      delete e.x;
      delete e.s;
      delete e.z;
      if (e.ok === null) continue;
      s[1]++;
      if (e.ok) s[0]++;
    }
    if (L.filter(e => e.ok).length > 1) {
      conf(1);
      G.u.fans = clamp(G.u.fans + 1, 0, 100);
    }
    return ap(f, r, ...x);
  };
}
