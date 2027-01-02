"""Табло турниров и сценки клубов (6.1): каждый турнир, каждый клуб списка, ничего не вылезает, сценка убирается, счёт верный"""
import sys
from lib import *
JS = r"""async () => { const R = [], ok = (n, v, x = '') => R.push([!!v, n, String(x).slice(0, 200)]), w = t => new Promise(r => setTimeout(r, t));
  const names = new Set(G.clubs.filter(Boolean).map(c => c.k0 || c.n)), bad = Object.keys(TO.K).filter(n => !names.has(n)); ok('клубы списка есть в базе', !bad.length, bad.join());
  ok('значки есть', Object.values(TO.K).every(q => TO.I[q[0]] && q.length === 6), Object.entries(TO.K).filter(([, q]) => !TO.I[q[0]] || q.length !== 6).map(x => x[0]).join());
  const en = G.clubs.filter(c => c && c.lg === 'ENG1' && !TO.K[c.k0 || c.n]); ok('у всех в АПЛ своя сценка', !en.length, en.map(c => c.n).join());
  const low = Object.entries(TO.K).filter(([, q]) => 21 && (Math.max(lum(q[3]), lum(ink(q[3]))) + 0.05) / (Math.min(lum(q[3]), lum(ink(q[3]))) + 0.05) < 2.2).map(x => x[0]); ok('слово видно', !low.length, low.join());
  const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:9999'; document.body.append(o); SET.spd = 1; const by = n => G.clubs.find(c => c && (c.k0 || c.n) === n).i;
  const KK = ['ENG1', 'ENG2', 'UCL', 'UEL', 'UECL', 'ACL', 'FR', 'LC_ENG', ...Object.keys(LG), ...Object.keys(CUPN).map(c => 'CUP_' + c), 'SC_ENG'].filter((k, i, a) => a.indexOf(k) === i), sk = new Set(); let wide = [], err = [];
  for (const k of KK) { const f = { k, h: by('Manchester United'), a: by('Arsenal') }, q = kits(C(f.h), C(f.a)); o.innerHTML = TO.html(f, q); const e = o.firstChild; TO.sc(e.querySelector('#sc'), [12, 10]); e.querySelector('#ck').textContent = '90+7′'; sk.add(e.className); const r = e.getBoundingClientRect(); if (r.right > innerWidth * 0.53 || r.width < 120) wide.push(k + ' ' + Math.round(r.right)); if (/undefined|NaN/.test(o.innerHTML)) err.push(k); }
  ok('видов табло не меньше девяти', sk.size >= 9, sk.size); ok('табло не доходит до кнопок', !wide.length, wide.join()); ok('без пустых значений', !err.length, err.join());
  err = []; for (const n of [...Object.keys(TO.K), 'Getafe']) { const f = { k: 'ENG1', h: by(n), a: by(n === 'Fulham' ? 'Arsenal' : 'Fulham') }, q = kits(C(f.h), C(f.a)); o.innerHTML = TO.html(f, q); TO.sc(o.querySelector('#sc'), [1, 0]); TO.goal(0, f, q, o.firstChild); const g = o.querySelector('.tb-g'); if (!g || /undefined|NaN/.test(o.innerHTML) || !g.querySelector('.tb-i,.x-k svg') || g.getBoundingClientRect().right > innerWidth * 0.535) err.push(n + ' ' + (g && Math.round(g.getBoundingClientRect().right))); }
  ok('сценки', !err.length, err.join()); const f = { k: 'UCL', h: by('Manchester United'), a: by('Arsenal') }, q = kits(C(f.h), C(f.a)); o.innerHTML = TO.html(f, q); TO.sc(o.querySelector('#sc'), [0, 0]); TO.sc(o.querySelector('#sc'), [0, 1]); ok('новая цифра отмечена', o.querySelector('.d1.up') && !o.querySelector('.d0.up')); TO.goal(1, f, q, o.firstChild); ok('в Лиге чемпионов своя полоса', o.querySelector('.f-beam')); await w(3200); ok('полоса убралась', !o.querySelector('.tb-g')); SET.spd = 4; TO.goal(1, f, q, o.firstChild); ok('на быстрой скорости без сценки', !o.querySelector('.tb-g')); o.remove(); SET.spd = 1;
  SET.m3 = SET.p3 = 0; SET.intro = 0; SET.hn = 0; while (!userFx()) endDay(); MV.start(userFx()); for (let i = 0; i < 100 && !(MV.m && $('#tbo')); i++) await w(50); const m = MV.m; ok('табло в матче', $('#tbo') && $('#sc').textContent === '0:0' && /′/.test($('#ck').textContent), $('#sc') && $('#sc').textContent); m.s[0]++; MV.goal(0, { p: P(m.f.h === G.u.club ? G.u.tac.xi[10] : C(m.f.h).sq[10]), nm: 'Тест' }); MV.hud(1); await w(300); ok('гол в матче', $('#tbo .tb-g') && $('#sc').textContent === '1:0' && $('#gl .gb.sm')); { const f = { k: 'ESP1', h: by('Barcelona'), a: by('Real Madrid') }, q = kits(C(f.h), C(f.a)), d = document.createElement('div'); d.innerHTML = TO.html(f, q); document.body.append(d); TO.goal(0, f, q, d.firstChild); ok('Испания без сценки', d.querySelector('.esp') && !d.querySelector('.tb-g')); d.remove(); } return R; }"""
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
