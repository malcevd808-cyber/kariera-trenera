'use strict';
// ---------- the assistant takes the small things, the coach keeps the line-up, the plan and six instructions.
// SET.sm 1 (default): he chooses what to do after the ball is won or lost, how the keeper starts, the corners and the last training.
// SET.sq how often a match asks: 3 one important question and the match goes on (default), 1 often and it waits, 2 often and it goes on, 0 never.
// SET.sbh 1 (default): he changes the tired when the coach has changed nobody before the 72nd minute (match.js).
// The better the assistant of the staff is, the more often his choice is the best one ----------
const smOn = () => (SET.sm ?? 1) === 1,
  sqNow = () => SET.sq ?? 3;
// what he looks after and the words about it
const SMK = {
  tr: ['После отбора', ['', 'сразу вперёд', 'придержать мяч']],
  ls: ['После потери', ['', 'отбирать сразу', 'назад за мяч']],
  gk: ['Вратарь начинает', ['', 'коротко', 'длинно']],
  ck: ['Наш угловой', ['', 'к ближней штанге', 'на дальнюю', 'коротко', 'низом под удар']],
  cd: ['Их угловой', ['', 'обороняем зоной', 'разбираем игроков']],
  tp: ['Офсайд', ['', 'ловушка']],
};
// the tabs of the tactics: without the small ones while the assistant leads them
const SMH = new Set(['prp', 'std', 'ru']);
const txL = () => (smOn() ? TXT.filter(x => !SMH.has(x[0])) : TXT);

// the best small choices of T against O. w: what has been drawn for a choice, from 0 to 1
function smPick(T, O, w) {
  const as = kl().sf.as,
    sure = as ? 0.5 + as.l * 0.09 : 0.35,
    B = { ...T },
    val = t => {
      const c = HDZ[t.ck || 0][O.cd || 0] - HDZ[O.ck || 0][t.cd || 0],
        E = plEdge(t, O),
        X = plEdge(O, t, null, 1);
      return E.a + E.d - X.a - X.d + c * 0.3;
    },
    R = {};
  for (const k in SMK) B[k] = 0;
  for (const k in SMK) {
    const L = SMK[k][1].map((_, v) => [v, val({ ...B, [k]: v })]).sort((a, b) => b[1] - a[1]);
    // not sure: as the match goes
    R[k] = B[k] = L[0][1] - val(B) > 0.01 && w(k) < sure ? L[0][0] : 0;
  }
  // who runs away after the ball is won has somebody in front at their corner
  R.cl = R.tr === 1 ? 1 : 0;
  R.cn = 0;
  return R;
}
// before a match: once for an opponent and a set of our instructions
function smSet() {
  if (!smOn() || !G || !G.u || !G.u.tac || !G.u.tac.xi) return;
  const f = userFx() || nextFx(G.u.club, G.d),
    t = G.u.tac;
  if (!f) return;
  const k = [
    f.id,
    t.f,
    t.mnt,
    t.prs,
    t.lin,
    t.tmp,
    t.wid,
    t.pas,
    t.fl || 0,
    t.pf || 0,
    (kl().sf.as || { l: 0 }).l,
  ].join();
  if (t.au === k && t.pr) return;
  const op = f.h === G.u.club ? f.a : f.h,
    o = tacOf(op),
    O = o.bm ? o : { ...o, ...plAi(op, f, o) };
  Object.assign(
    t,
    smPick(t, O, q => (hash('sm' + f.id + q) % 100) / 100)
  );
  // the last training: a rest for the tired, otherwise what is useful against them
  const en = avg(t.xi.filter(x => x != null).map(P), p => fitNow(p));
  t.pr = en < 80 ? 'rst' : O.prs === 3 ? 'prs' : O.lin === 3 ? 'ctr' : 'def';
  t.ru = null;
  t.au = k;
}
{
  const f = fixTac;
  fixTac = () => {
    f();
    smSet();
  };
}
// in the match he follows a new word of the coach at once
function smLive(m) {
  if (!smOn() || !m || m.usr < 0 || (m.hd && (m.hd.or || m.hd.ru))) return;
  Object.assign(
    m.T[m.usr],
    smPick(m.T[m.usr], m.T[1 - m.usr], q => (hash('sm' + m.f.id + q) % 100) / 100)
  );
  if (m.pl) PLN.edge(m);
  MO.drop();
}
{
  const o = ACT.txI;
  ACT.txI = (k, v) => {
    o(k, v);
    if (!smOn() || SMK[k]) return;
    if (TX.m) smLive(TX.m);
    else smSet();
  };
}

// ---------- the page «Установки»: six rows, the people of the free kicks and one line about the rest ----------
const smIns = () => {
  const a = kl().sf.as;
  return `<div class="sc u-ins hd-i sm-i" data-k="txins">${UIN.map(x => hdI(x[0])).join('')}<h3>Кто исполняет</h3>${hdRo(TX.t)}<button class="sm-b" data-a="smW">${kFace('as')}<span><b>Мелочи решает помощник</b><small>${a ? esc(a.n) : 'место в штабе свободно'}</small></span></button></div>`;
};
// what he has chosen
ACT.smW = () => {
  const t = TX.t;
  uSheet(
    'Мелочи тактики',
    [
      ...Object.keys(SMK).map(k => ({
        n: SMK[k][0],
        s: t[k] ? SMK[k][1][t[k]] : 'по игре',
        f: () => 0,
      })),
      !TX.m && t.pr && HDP[t.pr] && { n: 'Перед матчем', s: HDP[t.pr][0].toLowerCase(), f: () => 0 },
      { n: 'Решать самому', on: 1, f: () => ACT.smT(0) },
    ].filter(Boolean),
    'Помощник подбирает их под каждого соперника'
  );
};
ACT.smT = v => {
  SET.sm = +v;
  saveSet();
  if (+v) {
    G.u.tac.au = '';
    if (TX && TX.m) smLive(TX.m);
    else smSet();
    if (TX && SMH.has(TX.tab)) TX.tab = 'ins';
    toast('Мелочи теперь решает помощник.');
  } else toast('Появились вкладки «Подготовка», «Стандарты» и «Если…».');
  TX ? txR() : render();
};
{
  const o = ACT.cPrep;
  ACT.cPrep = () => {
    o();
    if (!smOn()) return;
    TX.tab = 'pln';
    render();
  };
  const t = tasks;
  tasks = () => (smOn() ? t().filter(x => x.i !== 'pln') : t());
}

// ---------- questions of a match ----------
// the important ones: somebody is sent off, the end of a close match
const SMQ = new Set(['or', 'ur', 'll', 'lw']);
{
  const o = hdPick;
  hdPick = m => {
    const q = sqNow();
    if (!q) return null;
    if (q !== 3) return o(m);
    const h = m.hq;
    // one for a match, and one more when there was a red card
    return h && h.n > ((h.u.or || h.u.ur) && h.n < 2 ? 1 : 0) ? null : o(m, SMQ);
  };
}
