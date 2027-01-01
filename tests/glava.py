"""Глава сезона, соперник, новости мира, реликвии, летопись, «Рассчитать» с решением, параллельные матчи, стоп на больших матчах."""
from lib import *

JS = r'''async () => {
  const E = [], ok = (n, x) => x || E.push(n), w = t => new Promise(r => setTimeout(r, t)), bad = /undefined|NaN|\[object|null/;
  SET.hn = 0; SET.lvp = 0; SET.snd = 0;
  const X = () => { document.querySelector('.zd-v')?.remove(); };
  const vis = (n, q) => { for (const b of document.querySelectorAll(q)) { const r = b.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1)) { E.push(n + ' за краем: ' + b.textContent.slice(0, 30)); break; } } };
  // старая карьера без новых полей
  for (const k of ['gv', 'gvl', 'gvo', 'rl', 'sop', 'mir', 'leto']) delete G[k];
  delete G.u.rs; home(); await w(400); X();
  for (const i of [0, 1, 2, 3]) { ACT.glT(i); await w(120); const t = document.querySelector('.u-pg,.gvp')?.textContent || ''; if (bad.test(t)) E.push('старое, вкладка ' + i + ': ' + t.match(/.{20}(undefined|NaN|\[object|null).{0,20}/)); }
  // четыре сезона, каждый раз другая глава
  const seen = {}, res = []; let mirs = 0, big = 0;
  for (let y = 0; y < 4; y++) {
    const y0 = G.y; let g = 0;
    while (G.y === y0 && g++ < 400) {
      if (G.gvo && !(G.gv && G.gv.y === G.y)) {
        ok('из трёх', G.gvo.L.length === 3);
        NAV = [{ s: 'hub', a: { t: 'main' } }]; render(); go('gvo'); await w(700); vis('выбор', '.gv-o button,.gv-o li,.gv-o p');
        const t = document.querySelector('.gv-o').textContent; if (bad.test(t)) E.push('выбор: ' + t.slice(0, 300));
        const k = G.gvo.L.find(x => !seen[x]) || G.gvo.L[0]; seen[k] = 1; gStart(k); X();
      }
      const f = userFx(); if (f) { if (skBig(f)) big++; simAuto(f); }
      G.u.conf = Math.max(G.u.conf, 60); endDay(); G.cer = null; X();
      if (g % 45 === 0) { home(); await w(60); X(); const t = document.querySelector('.gv-r')?.textContent || 'null'; if (bad.test(t)) E.push('строка: ' + t); for (const i of [0, 1]) { ACT.glT(i); await w(40); const q = document.querySelector('.gvp').textContent; if (bad.test(q)) E.push('страница ' + i + ': ' + q.slice(0, 200)); } }
      if (G.u.sacked) { E.push('уволили'); return E; }
    }
    const l = (G.leto || [])[0] || {}; res.push([l.k, (l.ok || []).join(''), l.pos, l.so]);
    if (G.sum) { const L = Object.keys(SSS).filter(k => SSS[k](G.sum)); ok('шаг итогов ' + L, L.includes('gv') && L.at(-1) === 'nx'); const i = L.indexOf('gv'); go('sum'); SSI = i; render(); await w(250); vis('итоги', '.gv-s,.gv-v'); }
    G.sum = null; NAV = [{ s: 'hub', a: { t: 'main' } }]; render(); await w(1500);
    if (G.mir && G.mir.L.length) { mirs += G.mir.L.length; if (bad.test(G.mir.L.map(x => x.s).join())) E.push('мир: ' + JSON.stringify(G.mir.L).slice(0, 300)); }
    if (cur().s === 'mir') { vis('мир', '.gv-o > *'); ACT.mirX(); await w(100); }
    ok('деньги целы', Number.isFinite(uc().tb)); ok('состав', uc().sq.map(P).every(p => p && p.mor >= 0 && p.mor <= 100));
  }
  ok('глав ' + Object.keys(seen).length, Object.keys(seen).length === 4); ok('летопись', G.leto.length === 4); ok('новостей ' + mirs, mirs >= 4); ok('больших матчей ' + big, big > 12 && big < 100);
  // шаги и реликвия
  for (const k in GVS) { G.gv = null; gStart(k); X(); const h = (ACT.glT(0), document.querySelector('.gvp').textContent); if (bad.test(h)) E.push(k + ': ' + h.slice(0, 200)); vis(k, '.gv-p > div,.gv-c'); gRelic(k); }
  ok('реликвии ' + (G.rl || []).length, G.rl.length === Object.keys(GVS).length);
  for (let i = 0; i < 95; i++) { const f = userFx(); if (f) simAuto(f); endDay(); G.cer = null; } X();
  ACT.glT(2); await w(200); ok('страница реликвий', document.querySelectorAll('.gv-x.on').length === 11); ACT.glT(3); await w(200); vis('летопись', '.gv-n b');
  await saveGame();
  // «Рассчитать»: решение и конец, три раза
  for (const v of ['all', 'shut', 'no']) {
    // при разгроме последнее слово не спрашивают: тогда следующий матч
    let f; for (let k = 0; k < 6; k++) { while (!userFx()) endDay(); G.cer = null; home(); X(); SET.sq = 3; ACT.simM(); f = RSH.f; for (let i = 0; i < 500 && RSH.st !== 'ask' && RSH.st !== 'end'; i++) await w(40); if (RSH.st === 'ask') break; ACT.rsE(); await w(120); while (cur().s !== 'hub') { NAV.pop(); if (!NAV.length) NAV = [{ s: 'hub', a: { t: 'main' } }]; } render(); X(); endDay(); }
    ok('решение', RSH.st === 'ask'); await w(300); vis('решение', '#rsA button'); const q = document.querySelector('#rsA'); ok('карточек', q && q.querySelectorAll('button').length >= 4 && !bad.test(q.textContent));
    ACT.rsD(v); for (let i = 0; i < 500 && RSH.st !== 'end'; i++) await w(40);
    ok('итог ' + v, RSH.st === 'end'); await w(400); vis('итог', '#rsA button,#rsA b,#rsA p,#rsA small'); const z = RSH.m.s.join(); ACT.rsE(); ok('счёт записан', !!f.s && f.s.join() === z); await w(120);
    while (cur().s !== 'hub') { NAV.pop(); if (!NAV.length) NAV = [{ s: 'hub', a: { t: 'main' } }]; } render(); X(); endDay();
  }
  ok('решения посчитаны', G.u.rs && G.u.rs[1] >= 1);
  // параллельные матчи: то, что показано, и будет в таблице
  let n = 0; for (let i = 0; i < 60 && n < 1; i++) { const f = userFx(); if (f && f.k === uc().lg) { PAR.start(f); const L = PAR.L || []; simAuto(f); endDay(); n++; } else { if (f) simAuto(f); endDay(); } G.cer = null; }
  // перемотка останавливается на большом матче
  X(); ACT.skGo(D(G.y + 1, 7, 1)); for (let i = 0; i < 900 && SK && SK.on; i++) await w(30); ok('перемотка встала: ' + (SK && SK.end), SK && SK.end);
  console.log(JSON.stringify(res), big);
  window.__r = res; return E;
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
            print('OK  ' if not (r or err) else 'СБОЙ', n, r[:12], err[:3], await pg.evaluate('JSON.stringify(window.__r)'))
            bad += r + err
            await pg.close()
        await b.close()
    srv.shutdown()
    return not bad


run(main)
