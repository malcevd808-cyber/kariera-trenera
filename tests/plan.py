"""План на матч: край атаки и край обороны, опека, план соперника, панель в матче, карточка «Сменить край», старое сохранение."""
from lib import *

JS = r'''async () => {
  const E = [], ok = (n, x) => x || E.push(n), w = t => new Promise(r => setTimeout(r, t)), bad = /undefined|NaN|\[object|null/, u = G.u.club;
  SET.hn = 0; SET.lvp = 0; SET.snd = 0; const X = () => document.querySelector('.zd-v')?.remove();
  const vis = (n, q) => { const L = document.querySelectorAll(q); ok(n + ' пусто', L.length); for (const b of L) { const r = b.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1)) { E.push(n + ' за краем: ' + b.textContent.slice(0, 30)); break; } if (b.tagName === 'BUTTON' && r.height < 43 && innerWidth < 800) { E.push(n + ' мелкая кнопка ' + Math.round(r.height)); break; } } };
  // чужие клубы между собой играют как раньше
  const f0 = G.fx.find(f => !f.s && f.h !== u && f.a !== u && LG[f.k]); ok('чужой матч без плана', tacOf(f0.h).fl === undefined && tacOf(f0.h).prs === 2);
  while (!userFx() || userFx().k === 'FR') { const f = userFx(); if (f) simAuto(f); endDay(); G.cer = null; } X();
  const f = userFx(), op = f.h === u ? f.a : f.h, t = G.u.tac;
  // старое сохранение: полей нет
  for (const k of ['fl', 'pf', 'mk', 'vp']) delete t[k]; delete G.u.plh;
  const O = tacOf(op); ok('у соперника свой план', O.bm && PLS[O.st]); ok('план не прыгает', JSON.stringify(tacOf(op).fl) === JSON.stringify(O.fl) && tacOf(op).st === O.st);
  go('pre'); await w(500); ok('кнопка плана', document.querySelector('[data-a=plGo]')); if (TBL()) vis('перед матчем', '.pl-b,.u-pre .mo-g button');
  // все сочетания: слова целы, числа в пределах
  for (const p of PLS) for (const q of PLS) for (const fl of [0, 1, 2, 3]) for (const pf of [0, 1, 2, 3]) {
    const mk = v => Object.fromEntries(PLK.map((k, i) => [k, v[i]])), a = { ...tacOf(u), ...mk(p.v), fl, pf, vp: t.xi[8] }, b = { ...O, ...mk(q.v), fl: (fl + 1) % 4, pf: (pf + 2) % 4, mk: t.xi[8] };
    for (const he of [0, 1]) { const e = plEdge(a, b, null, he); if (!(Math.abs(e.a) <= 0.381 && Math.abs(e.d) <= 0.381) || bad.test(e.L.map(x => x[2]).join())) { E.push('план ' + p.n + ' ' + JSON.stringify(e.L)); return E; } } }
  // страница
  ACT.plGo(); await w(300); ok('шесть полос', document.querySelectorAll('.pl-z').length === 6); vis('план', '.pl-z,.pl-o'); if (bad.test(document.querySelector('.u-pg,.u-tac').textContent)) E.push('слова на странице');
  document.querySelectorAll('.pl-z.a')[0].click(); await w(120); ok('край атаки', t.fl === 1 && document.querySelector('.pl-z.a.on')); document.querySelectorAll('.pl-z.d')[2].click(); await w(120); ok('край обороны', t.pf === 3);
  document.querySelectorAll('.pl-z.a')[0].click(); await w(120); ok('отмена', t.fl === 0); document.querySelectorAll('.pl-z.a')[0].click(); await w(100);
  ACT.uSl('plmk'); await w(200); ok('список опеки', document.querySelectorAll('.modal button').length > 8); closeM(); ACT.plS('mk', O.xi[9]); await w(100); ok('опека', t.mk === O.xi[9]); await saveGame();
  // быстрый расчёт считает план, чужая тактика возвращается на место
  const g = tacOf; quickSim(f); ok('tacOf на месте', tacOf === g);
  const K = [t.fl, t.pf]; const z = f.s; 
  // матч на плоском поле: панель, смена края, слова соперника
  SET.intro = SET.tn = SET.sf = SET.m3 = SET.mo = 0; SET.spd = 8; SET.plw = 1; MV.start(f); for (let i = 0; i < 100 && !(cur().s === 'match' && MV.m); i++) await w(100);
  for (let i = 0; i < 100 && MV.m.min < 6; i++) await w(100); vis('панель', '#plw button'); ok('десять кнопок', document.querySelectorAll('#plw button').length === 10);
  const T = MV.m.T[MV.m.usr]; ok('план в матче', T.fl === 1 && T.pf === 3); document.querySelectorAll('#plw div button')[2].click(); await w(80); ok('край сменился', T.fl === 3 && t.fl === 1);
  PLN.say(MV.m, 1 - MV.m.usr, 'X: соперник закрывает правый край. Там теперь тесно.', 'pf', 2); await w(700); vis('слова', '#plm'); ACT.plT(); await w(80); ok('панель свёрнута', document.querySelectorAll('#plw button').length === 1); ACT.plT();
  MV.panel('tac'); ACT.txTab('pln'); await w(200); ok('план в паузе', document.querySelectorAll('#ov .pl-z').length === 6); vis('пауза', '#ov .pl-z');
  const m = MV.m; m.autoU = true; const r = m.run(); ok('полосы в итоге', r.pl && r.pl.z[0].length === 3 && Number.isFinite(r.pl.e[0])); ok('атаки посчитаны', sum(r.pl.z[0], x => x) + sum(r.pl.z[1], x => x) > 10);
  MV.fin(); await w(500); uPsK = 's'; render(); await w(200); ok('статистика', document.querySelectorAll('.pl-q').length === 2); uPsK = 'i';
  ok('память о крае', G.u.plh.length === 1); ok('опека снята', t.mk == null);
  // перемотка: помощник не портит план
  NAV = [{ s: 'hub', a: { t: 'main' } }]; endDay(); for (let i = 0; i < 40; i++) { const f = userFx(); if (f) simAuto(f); endDay(); G.cer = null; } ok('план тренера цел', t.fl === K[0] && t.pf === K[1]); X();
  // соперник смотрел матчи
  G.u.plh = [1, 1, 1]; let n = 0, s = 0; for (const f of cFx(u).filter(f => !f.s && f.k !== 'FR')) { n++; const o = f.h === u ? f.a : f.h; s += plAi(o, f, tacOf(o)).pf === 3 ? 1 : 0; } ok('помнят край: ' + s + ' из ' + n, s / n > 0.6 && s < n);
  // карточка решения
  while (!userFx()) endDay(); G.cer = null; home(); X(); SET.sq = 3; let c = 0; for (let k = 0; k < 5 && !c; k++) { ACT.simM(); for (let i = 0; i < 500 && RSH.st !== 'ask'; i++) await w(40); const b = document.querySelector('[data-a="rsD:lane"]'); if (b) { c = 1; ok('слова карточки', !bad.test(b.textContent) && /Атаковать/.test(b.textContent)); await w(300); vis('карточки', '#rsA button'); ACT.rsD('lane'); } else ACT.rsD('no'); for (let i = 0; i < 500 && RSH.st !== 'end'; i++) await w(40); ACT.rsE(); await w(80); NAV = [{ s: 'hub', a: { t: 'main' } }]; render(); X(); endDay(); while (!userFx()) endDay(); G.cer = null; }
  ok('карточка края', c); await saveGame();
  return E;
}'''


async def main():
    srv, url = serve()
    bad = []
    async with async_playwright() as p:
        b = await browser(p)
        for n, vp in [('планшет', TABLET), ('телефон', PHONE)]:
            pg = await b.new_page(viewport=vp)
            err = []
            watch(pg, err)
            await career(pg, url, 'Manchester United'); await pg.evaluate('()=>ACT.cvV(0)')  # главный экран и меню классики; новый вид проверяет cvet.py
            r = await pg.evaluate(JS)
            print('OK  ' if not (r or err) else 'СБОЙ', n, r[:12], err[:3])
            bad += r + err
            await pg.close()
        await b.close()
    srv.shutdown()
    return not bad


run(main)
