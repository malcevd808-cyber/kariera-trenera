"""Пенальти 6.1: свой удар, свой вратарь, серия, «Пусть решат сами», вдвоём, «Только пенальти», серия до трёх побед. Матч плоский: 3D проверяет pole3.py"""
import sys
from lib import *
src = open(__file__.replace('penalti.py', 'pole3.py')).read(); CLK = src[src.index('CLK = """') + 9:]; CLK = CLK[:CLK.index('"""')]
PRE = r"""const R = [], ok = (n, v, x = '') => R.push([!!v, n, String(x).slice(0, 200)]), w = t => new Promise(r => (window.__rs || setTimeout)(r, t));
  const till = async (c, n = 200) => { let i = 0; while (!c() && i++ < n) { await __run(300, 50, c, 1); await w(4); } return c(); };
  // серия до конца: за себя бьём и ловим, за друга тоже
  const ser = async () => { let k = 0; while (k < 60 && (await till(() => PEN.q || cur().s !== 'match' || $('[data-a="mvE"]'), 120)) && PEN.q) { const q = PEN.q; await __run(500, 50);
    if (q.me === 2) { ACT.penP(q.i, k % 5); ACT.penP(1 - q.i, (k % 3) - 1); } else q.me === 0 ? ACT.penZ(k % 5) : ACT.penD((k % 3) - 1); k++; } return k; };"""
ONE = "async () => {" + PRE + r"""
  SET.m3 = SET.p3 = 0; SET.snd = SET.hn = 0; SET.intro = 0; SET.lvp = 0; SET.spd = 1; delete SET.pen; while (!userFx()) endDay(); MV.start(userFx()); await till(() => MV.m, 40); await __run(1500, 50);
  const m = MV.m, u = m.usr, dead = i => m.setDead('PK', i, m.wx(i, 94), 34);
  // расчёт: голов столько же, сколько в жизни
  { const a = m.team(u).find(x => x.pos === 'ST') || m.team(u)[9], g = m.team(1 - u).find(x => x.pos === 'GK'), n = 4000; let s = 0, same = 0, gs = 0; for (let i = 0; i < n; i++) { const k = PEN.kick(a), d = PEN.dive(a), r = PEN.calc(a, g, k, d); if (r.r === 'goal') s++; if (PEN.Z[k].s === d) { same++; if (r.r === 'goal') gs++; } }
    ok('голов из десяти ударов', s / n > 0.62 && s / n < 0.88, (s / n).toFixed(2)); ok('угадал сторону', gs / same < s / n && same / n > 0.25, (gs / same).toFixed(2)); }
  dead(u); ok('свой удар: вопрос', (await till(() => PEN.q)) && PEN.q.me === 0 && MV.paused && MV.ov === 'pen'); await __run(600, 50); ok('места на воротах', document.querySelectorAll('#pen [data-a^="penZ"]').length === 5 && $('#pen [data-a="penA"]'));
  const s0 = m.s[0] + m.s[1] + m.st.so[u] + m.st.sh[u]; ACT.penZ(2); ok('свой удар: пауза снята', !MV.paused && !PEN.q); await __run(3000, 50); ok('свой удар: посчитан', m.s[0] + m.s[1] + m.st.so[u] + m.st.sh[u] > s0 && m.penR === undefined || m.penR == null, JSON.stringify(m.penR)); ok('помнит сторону', PEN.hist().at(-1) === -1, PEN.hist().join());
  await till(() => !(MV.v.inJoy || m.cel > 0 || m.dead), 60);
  dead(1 - u); ok('свой вратарь: вопрос', (await till(() => PEN.q)) && PEN.q.me === 1); await __run(600, 50); ok('три стороны', document.querySelectorAll('#pen [data-a^="penD"]').length === 3); ACT.penD(1); ok('свой вратарь: пауза снята', !MV.paused && !PEN.q); await till(() => !(MV.v.inJoy || m.cel > 0 || m.dead), 60);
  dead(u); await till(() => PEN.q); ACT.penA(); ok('пусть решат сами', !MV.paused && !PEN.q && SET.pen !== 0); await till(() => !(MV.v.inJoy || m.cel > 0 || m.dead), 60);
  dead(u); await till(() => PEN.q); MV.resume(); await __run(2500, 50); ok('сняли паузу: игра идёт', !PEN.q && !$('#pen') && !document.documentElement.classList.contains('pen-on')); await till(() => !(MV.v.inJoy || m.cel > 0 || m.dead), 60);
  SET.pen = 0; dead(u); await __run(4000, 50); ok('выключено: не спрашивает', !PEN.q && MV.ov !== 'pen'); SET.pen = 1; await till(() => !(MV.v.inJoy || m.cel > 0 || m.dead), 60);
  m.p = [0, 0]; m.pk(); m.fin(); const k = await ser(); ok('серия', k >= 3 && m.pks && m.p[0] !== m.p[1], k + ' ударов, ' + m.p); ok('вопрос убран', !$('#pen'));
  // посмотреть итог и уйти
  ACT.mvE && $('[data-a="mvE"]') && ACT.mvE(); await till(() => cur().s !== 'match', 60); ok('матч закрыт', cur().s !== 'match', cur().s);
  return R; }"""
DUO = "async () => {" + PRE + r"""
  const z = JSON.stringify(SET.dfh || 0); SET.m3 = SET.p3 = 0; SET.spd = 4; delete SET.pen; delete SET.dfh;
  ok('экран против друга', cur().s === 'dfv' && $('[data-a="dfPo"]') && document.querySelectorAll('.df-dt').length === 2); ok('фон из двух команд', await till(() => CVB.k.startsWith('sm1') && /blob/.test($('#cvb i:last-of-type').style.backgroundImage), 60), CVB.k);
  ACT.dfPo(); await till(() => MV.m, 60); ok('спрашивает обоих', (await till(() => PEN.q)) && PEN.q.me === 2); const k = await ser(); ok('только пенальти', k >= 3, k); await till(() => $('[data-a="mvE"]') || cur().s !== 'match', 60); ACT.mvE(); await till(() => cur().s === 'dfr', 80);
  ok('итог по пенальти', cur().s === 'dfr' && DF.rs.po && DF.rs.s.length === 4, JSON.stringify(DF.rs && DF.rs.s)); ok('серия не тронута', !DF.sr[0] && !DF.sr[1]); ACT.dfRe(); ok('обратно', cur().s === 'dfv' && !DF.po);
  for (let i = 0; i < 4; i++) { DF.f = dfFx(0, 1); const w1 = i === 1; dfDone(DF.f, { s: w1 ? [0, 1] : [2, 1], ev: [], rat: { [DF.t[0].xi[10]]: 8 }, st: { sh: [5, 4], so: [3, 2], pos: [50, 50] } }); }
  dfGo('dfr'); ok('до трёх побед', DF.sr[0] === 3 && DF.sr[1] === 1 && dfSerW() === 0, DF.sr.join()); ok('выигранные серии', SET.dfh && SET.dfh[0] === 1 && SET.dfh[1] === 0, JSON.stringify(SET.dfh)); ok('новая серия', /Новая серия/.test($('[data-a="dfRe"]').textContent));
  dfDone((DF.f = dfFx(0, 1)), { s: [0, 1], ev: [], rat: { [DF.t[0].xi[10]]: 8 }, st: { sh: [5, 4], so: [3, 2], pos: [50, 50] } }); ok('счёт серии с нуля', DF.sr[0] === 0 && DF.sr[1] === 1, DF.sr.join()); ACT.dfX();
  return R; }"""
async def main():
    srv, url = serve(); err = []; good = True
    async with async_playwright() as p:
        b = await browser(p)
        for vp in (TABLET, PHONE):
            for J in (ONE, DUO):
                pg = await b.new_page(viewport=vp); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Arsenal')
                if J is DUO: await pg.evaluate("async () => { SET.hn = SET.snd = 0; OBH.use = () => false; const w = t => new Promise(r => setTimeout(r, t)); await ACT.dfIn(); ACT.dfMd(2); ACT.dfSt(); for (let k = 0; k < 800 && DF.st === 'pick'; k++) { ACT.dfP(k % 3); await w(20); } await w(300); }")
                await pg.evaluate(CLK)
                for ok, n, x in await pg.evaluate(J):
                    if not ok or '-v' in sys.argv: print('OK    ' if ok else 'ОШИБКА', n, x)
                    good &= ok
                await pg.close()
        await b.close()
    srv.shutdown(); print('ошибки страницы:', err[:4]); return good and not err
run(main)
