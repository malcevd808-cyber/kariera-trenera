"""Замены: соперник меняет людей в разное время, не всех сразу, не больше трёх остановок и перерыв. В быстром расчёте так же.
Если тренер сам никого не менял, помощник после 72-й минуты выпускает свежих, а если менял, помощник не вмешивается.
Аргумент: сколько матчей прожить (по умолчанию 40)."""
from lib import *
JS = r"""async N => {
  const E = [], out = {}; SET.hn = 0; while (!userFx() || userFx().k === 'FR') { const f = userFx(); if (f) simAuto(f); endDay(); G.cer = null; } fixTac();
  const L = G.fx.filter(f => !f.s && f.k === LG[uc().lg].k || !f.s && f.k === uc().lg).slice(0, 400), u0 = G.u.club;
  const H = {}, add = m => (H[Math.floor(m / 5) * 5] = (H[Math.floor(m / 5) * 5] || 0) + 1);
  const stops = S => { const a = S.filter(s => !s.inj && s.m > 46 && s.m < 91).map(s => s.m).sort((x, y) => x - y); let n = 0, l = -9; for (const x of a) { if (x - l > 1) n++; l = x; } return n; };
  const look = (S, inj) => S.map(s => ({ ...s, inj: inj && inj.some(e => e.p === s.out) }));
  // живой движок
  let n = 0, c = 0, most = 0, same = 0, over = 0, first = [], ours = f => f.h === G.u.club || f.a === G.u.club;
  const F = cFx(G.u.club).filter(f => !f.s && f.k !== 'FR');
  for (let j = 0; j < N; j++) { const f = F[j % F.length], T = [tacOf(f.h), tacOf(f.a)].map(t => JSON.parse(JSON.stringify(t))), i = f.h === G.u.club ? 0 : 1;
    const m = new Match(f, T, { user: i, len: MTD, hp: 0 }); let g = 0; while (!m.over && g++ < 60000) { m.step(1 / 20); if (m.brk) m.next(); if (m.need) m.need = null; }
    const S = look(m.sub[1 - i], m.ev.filter(e => e.t === 'i')); n++; c += S.length; S.forEach(s => add(s.m)); const q = stops(S); if (q > 3) over++;
    const M = S.map(s => s.m), big = Math.max(0, ...M.map(x => M.filter(y => y >= x && y < x + 4).length)); if (big > 3) same++; most = Math.max(most, big);
    const a = S.filter(s => !s.inj && s.m > 46).map(s => s.m); if (a.length) first.push(Math.min(...a));
    if (m.sub[i].some(s => !s.au)) E.push('за тренера сделали замену без спроса'); if (j % 5 === 4) await new Promise(r => setTimeout(r)); }
  out.live = { avg: +(c / n).toFixed(2), same, over, most, H, first: [Math.min(...first), Math.round(first.reduce((a, b) => a + b, 0) / first.length), Math.max(...first)] };
  const all = Object.values(H).reduce((a, b) => a + b, 0), at60 = (H[60] || 0) / all;
  if (c / n < 3 || c / n > 5) E.push('замен в среднем ' + c / n); if (same > N * 0.06) E.push('четверо и больше почти сразу: ' + same); if (over) E.push('остановок больше трёх: ' + over); if (at60 > 0.42) E.push('почти все на 60-й: ' + at60);
  if (Math.max(...first) - Math.min(...first) < 12) E.push('первая замена всегда в одно время: ' + first);
  // быстрый расчёт
  let qn = 0, qc = 0, qs = 0; const Q = {}; for (let j = 0; j < 300; j++) { const f = L[j % L.length]; if (ours(f)) continue; const r = quickSim(f); for (const S of r.sub) { qn++; qc += S.length; S.forEach(s => (Q[Math.floor(s.m / 5) * 5] = (Q[Math.floor(s.m / 5) * 5] || 0) + 1)); if (stops(S) > 3) qs++; if (S.some(s => !(s.m > 0 && s.m < 95))) E.push('минута замены ' + JSON.stringify(S)); } }
  out.quick = { avg: +(qc / qn).toFixed(2), over: qs, H: Q }; if (qs) E.push('в расчёте остановок больше трёх: ' + qs); if (qc / qn < 3.4) E.push('в расчёте мало замен: ' + qc / qn);
  // помощник: забыл тренер или нет
  let a1 = 0, a2 = 0; for (let j = 0; j < 12; j++) { const f = F[j % F.length], i = f.h === G.u.club ? 0 : 1, T = [tacOf(f.h), tacOf(f.a)].map(t => JSON.parse(JSON.stringify(t)));
    const m = new Match(f, T, { user: i, len: MTD, hp: 1 }); let g = 0, own = j % 2; while (!m.over && g++ < 60000) { m.step(1 / 20); if (m.brk) m.next(); if (m.need) m.need = null; for (const a of m.team(i)) if (m.min > 60) a.en = Math.min(a.en, 62);
      if (own === 1 && m.min > 55) { const a = m.team(i).find(a => a.pos !== 'GK' && m.bench(a) != null), b = a && m.bench(a); if (b != null && m.doSub(i, a.s, b)) own = 2; } }
    if (own) a2 += m.sub[i].length - 1; else { a1 += m.sub[i].length; if (m.sub[i].length > 3) E.push('помощник сменил слишком многих: ' + m.sub[i].length); if (m.sub[i].some(s => s.m < 72)) E.push('помощник поторопился'); } }
  out.help = [a1, a2]; if (!a1) E.push('помощник не помог'); if (a2) E.push('помощник вмешался после замены тренера: ' + a2);
  return [E, out];
}"""
async def main():
    srv, url = serve(); err = []; n = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(viewport=TABLET); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Manchester United')
        e, o = await pg.evaluate(JS, n); err += e
        for k in o: print('   ', k, o[k])
        await b.close()
    srv.shutdown(); return report('замены', err)
run(main)
