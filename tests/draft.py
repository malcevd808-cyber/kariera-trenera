"""Драфт 6.0: один (кубок до конца) и вдвоём, сохранение, выход в меню. Матч плоский: 3D проверяет pole3.py"""
import sys
from lib import *
JS = r"""async () => {
  const w = t => new Promise(r => setTimeout(r, t)), R = [], ok = (n, v, x = '') => R.push([!!v, n, String(x).slice(0, 200)]);
  SET.m3 = 0; SET.lvp = 0; SET.snd = 0; SET.intro = 0; SET.pen = 0; OBH.use = () => false;
  const gs = JSON.stringify(METAS);
  G = null; NAV = [{ s: 'menu', a: {} }]; render();
  ok('строка в меню', $('[data-a="dfIn"]'));
  await ACT.dfIn(); ok('вход', cur().s === 'df' && document.querySelectorAll('.df-fan .df-c').length === 3);
  const fin = async () => { for (let i = 0; i < 200 && !MV.m; i++) await w(50); const m = MV.m; if (!m) return 0; await w(300); m.onGoal = null; let n = 0; while (!m.over && n++ < 60000) { m.step(1 / 20); m.need = null; if (m.brk) m.next(); } MV.ov = 0; MV.paused = false; for (let i = 0; i < 200 && cur().s === 'match'; i++) { if ($('[data-a="mvE"]')) ACT.mvE(); await w(50); } return 1; };
  for (const md of [1, 2]) {
    ACT.dfMd(md); ok('имена ' + md, cur().s === 'dfs' && document.querySelectorAll('.df-ts section').length === md);
    ACT.dfCl(0, 3); ACT.dfFm(0, md === 1 ? '3-5-2' : '4-2-3-1'); ACT.dfZ(0); ACT.dfSt();
    let n = 0, dup = 0; const S = new Set();
    while (cur().s === 'dfp' && n++ < 40) { for (const id of DF.of) { if (S.has(id)) dup++; S.add(id); } ACT.dfP(n % 3); ACT.dfP(0); await w(700); }
    ok('ходов ' + md, n === 11 * md, n); ok('карточки не повторяются ' + md, !dup, dup);
    const t = DF.t[0]; ok('состав ' + md, t.xi.every((x, i) => x != null && posPen(P(x), FORM[t.f][i][0]) === 0), t.xi.join());
    ok('скамейка ' + md, t.bn.length >= 5 && t.bn.some(i => P(i).pos[0] === 'GK'), t.bn.length);
    ok('сила ' + md, dfPow(t) > 75 && dfPow(t) < 95, dfPow(t).toFixed(1) + ' ' + dfSyn(t));
    if (md === 1) {
      ok('сетка', cur().s === 'dfc' && DF.cup.m[0].length === 4, DF.t.slice(1).map(x => dfPow(x).toFixed(1)).join(' '));
      const s = JSON.parse(JSON.stringify(await DBX.get('drf'))); ok('сохранилось', s && s.st === 'cup');
      ACT.dfX(); ok('выход', G === null && cur().s === 'menu'); await ACT.dfIn(); ok('есть продолжение', $('[data-a="dfCo"]')); ACT.dfCo(); ok('продолжили', cur().s === 'dfc' && DF.t[0].xi.every(x => P(x)));
      let k = 0; while (!DF.cup.won && !DF.cup.out && k++ < 4) { ACT.dfNx(); ok('соперники', cur().s === 'dfv' && document.querySelectorAll('.df-fl .df-s').length === 22); ACT.dfPl(); ok('матч сыгран', await fin()); ok('итог', cur().s === 'dfr', cur().s + ' ' + (DF.rs && DF.rs.s)); ACT.dfTo(); ok('сетка после матча', cur().s === 'dfc'); }
      ok('кубок закончился', DF.cup.won || DF.cup.out, JSON.stringify(DF.cup.m));
    } else {
      ok('лицом к лицу', cur().s === 'dfv'); ACT.dfPl(); for (let i = 0; i < 200 && !MV.m; i++) await w(50); await w(700);
      ok('две панели', document.querySelectorAll('.dfw').length === 2); const m = MV.m; ACT.dfMn(0, 2); ACT.dfUp(1); ACT.dfSb(0, 'o'); const b = $('#dfw0 [data-a^="dfSb:0:"]'); b.click(); await w(50);
      ok('решения', m.T[0].mnt === 4 && m.dfs[1].up > 0 && m.sub[0].length === 1, [m.T[0].mnt, m.dfs[1].up, m.sub[0].length].join()); ok('соперника не трогают', m.T[1].mnt === 3, m.T[1].mnt);
      MV.pause(); ok('пауза', $('.df-ov')); ACT.mvR(); while (!m.brk) m.step(1 / 20); await w(400); ok('перерыв', $('.df-ov [data-a="mvN"]')); ACT.mvN();
      ok('матч вдвоём', await fin()); ok('победитель', cur().s === 'dfr' && DF.sr[0] + DF.sr[1] === 1, DF.sr.join()); ACT.dfRe(); ok('реванш', cur().s === 'dfv'); ACT.dfAg(); ok('новый драфт', cur().s === 'dfs' && DF.t.length === 2);
    }
    ACT.dfX();
  }
  ok('карьеры не тронуты', JSON.stringify(METAS) === gs);
  return R; }"""
async def main():
    srv, url = serve(); err = []; good = True
    async with async_playwright() as p:
        b = await browser(p)
        for vp in (TABLET, PHONE):
            pg = await b.new_page(viewport=vp); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Arsenal')
            for ok, n, x in await pg.evaluate(JS):
                if not ok or '-v' in sys.argv: print('OK    ' if ok else 'ОШИБКА', n, x)
                good &= ok
            await pg.close()
        await b.close()
    srv.shutdown(); print('ошибки страницы:', err[:4]); return good and not err
run(main)
