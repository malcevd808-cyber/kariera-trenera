"""Вид «Цвет»: включён сам, у каждого раздела свой цвет и картинки с фигурой и без неё, раздел «Центр» принимает цвет любого клуба, на первых
страницах мало слов, кнопки страницы и меню не налезают друг на друга и не вылезают за край, всё убранное со страницы лежит в «Ещё».
Классика 5.4 включается и выключается."""
from lib import *
JS = r"""async () => {
  const E = [], w = t => new Promise(r => setTimeout(r, t)), R = document.documentElement; SET.hn = 0; SET.lvp = 0; G.cer = null;
  if (!R.classList.contains('cv') || R.dataset.th !== 'cv') E.push('новый вид не включён сам');
  for (const k of [...Object.keys(CVC), 'vs']) for (const f of k === 'vs' ? ['vs'] : [k, k + '-b']) { if (f === 'tac' || f === 'dra') continue; const i = new Image(); i.src = `img/cv/${f}.webp`; try { await i.decode(); if (i.naturalWidth < 1600) E.push('мелкая картинка ' + f); } catch (e) { E.push('нет картинки ' + f); } }
  for (const k of Object.values(CVN)) { const i = new Image(); i.src = `img/af/${k}.webp`; try { await i.decode(); } catch (e) { E.push('нет снимка ' + k); } }
  const box = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && e.offsetParent !== null ? r : null; },
    hit = (a, b, q = 3) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > q && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > q,
    words = () => { const t = document.createTreeWalker(app(), NodeFilter.SHOW_TEXT); let n = 0; while (t.nextNode()) { const e = t.currentNode.parentElement, s = t.currentNode.textContent.trim(); if (!s || e.closest('.kr') || !box(e)) continue; n += s.split(/\s+/).filter(x => /[A-Za-zА-Яа-яЁё]{2,}/.test(x)).length; } return n; };
  const see = async (id, max) => { await w(40);
    const W = innerWidth, H = innerHeight, tx = app().innerText; if (/undefined|NaN|\[object/.test(tx)) E.push(id + ': мусор');
    const cut = e => e.closest('.sc,.sc-x,.u-pg,.u-hr,.hd-c,.u-sl,.u-cg');
    for (const e of app().querySelectorAll('.ux button,.ux .wd,.kr button,.kr-s button')) { if (cut(e)) continue; const r = box(e); if (!r) continue; if (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2) E.push(`${id} за краем: ${e.textContent.trim().slice(0, 26)} ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`); }
    // меню, «Дальше», кнопки страницы, плитки и карточки не перекрывают друг друга
    const L = ['.kr-l', '.kr-g', '.u-ft button', '.cv-t', '.u-bs button', '.u-hd button', '.kr-s button', '.u-sd', '.u-ls'].flatMap(q => [...app().querySelectorAll(q)].filter(e => !cut(e)).map(e => [q, e, box(e)])).filter(x => x[2]);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [p, a, r] = L[i], [q, b, s] = L[j]; if (a.contains(b) || b.contains(a)) continue; if (hit(r, s)) E.push(`${id} налезают: ${p} «${a.textContent.trim().slice(0, 14)}» и ${q} «${b.textContent.trim().slice(0, 14)}»`); }
    if (max) { const n = words(); if (n > max) E.push(`${id}: слов ${n}, надо не больше ${max}`); } };
  const MX = { main: 45, sea: 36, klu: 34, off: 30 }, col = new Set();
  for (const s in KRS) { for (let i = 0; i < KRS[s].L.length; i++) { ACT.kr(s, i); await see(s + i, KRS[s].L[i][0].startsWith('hub') ? MX[s] : 0); } if (R.dataset.sec !== s) E.push('цвет раздела ' + s + ': ' + R.dataset.sec); col.add(getComputedStyle(R).getPropertyValue('--m3').trim()); }
  if (col.size !== Object.keys(KRS).length) E.push('цвета разделов повторяются: ' + [...col].join(' | '));
  for (const t of txL().map(x => x[0])) { ACT.kr('tac', 0); TX.tab = t; render(); await see('tac ' + t); }
  for (const mn of [0, 1]) { SET.mn = mn; home(); await see('центр ' + mn); } SET.mn = 1;
  // профиль, чужой клуб, перемотка, настройки
  for (const [n, f] of [['профиль', () => go('pl', { id: uc().sq[3] })], ['чужой', () => go('pl', { id: C(uc().i === 3 ? 4 : 3).sq[3] })], ['клуб', () => go('club', { id: uc().i === 3 ? 4 : 3 })], ['перемотка', () => go('skip')]]) { home(); f(); await see(n); }
  for (const t of USTT.map(x => x[0])) { uStT = t; go('set'); await see('настройки ' + t); }
  // скрытое со страницы есть в «Ещё»
  ACT.kr('sea', 1); await w(60); if (!CVM.L.some(x => x[2] === 'cmp:1')) E.push('следующий турнир потерян'); ACT.uMore(); if (!/Следующий/.test($('.modal').innerText)) E.push('«Ещё» без кнопок страницы'); closeM();
  ACT.kr('team', 0); await w(60); ACT.cvT(); if (document.querySelectorAll('.u-op').length !== Object.keys(USQ).length) E.push('список вкладок состава'); document.querySelectorAll('.u-op')[1].click(); await w(60); if (uSqT() !== Object.keys(USQ)[1]) E.push('вкладка не открылась'); ACT.uSqT('st');
  // главный экран: дела и задачи открываются
  home(); await w(60); if (cvDn().length) { ACT.cvD(); if (document.querySelectorAll('.u-op').length !== cvDn().length) E.push('список дел'); closeM(); } ACT.cvZ(); if (document.querySelectorAll('.cv-z .zd-r').length !== zTick().length) E.push('список задач'); closeM();
  // цвет раздела «Центр» у всех клубов: белые буквы на нём читаются
  const me = G.u.club; for (const c of G.clubs) { if (!c.c1) continue; G.u.club = c.i; const p = cvPal('main'), k = 1.05 / (lum(p[1]) + 0.05); if (p.some(x => !/^#[0-9a-f]{6}$/i.test(x))) E.push('цвет клуба ' + c.n + ': ' + p); else if (k < 3) E.push('буквы не видны: ' + c.n + ' ' + p[1] + ' ' + k.toFixed(1)); } G.u.club = me;
  for (const k in CVC) { const q = 1.05 / (lum(CVC[k][1]) + 0.05); if (q < 4) E.push('буквы в разделе ' + k + ' ' + q.toFixed(1)); }
  const u = await cvPaint('main-b', [215, 0.9]).catch(() => ''); if (!/^blob:/.test(u)) E.push('картинка не перекрасилась');
  // классика
  ACT.cvV(0); await w(60); if (R.classList.contains('cv') || getComputedStyle($('#cvb')).display !== 'none' || R.style.getPropertyValue('--d3')) E.push('классика не включилась'); home(); await w(60); if (!document.querySelector('.c5a') || document.querySelector('.cv-h')) E.push('главный экран классики'); ACT.cvV(1); home(); await w(60); if (!document.querySelector('.cv-h')) E.push('новый вид не вернулся');
  return [...new Set(E)].slice(0, 24); }"""
async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        for nm, vp in (('планшет', TABLET), ('телефон', PHONE)):
            err = []; pg = await b.new_page(viewport=vp, reduced_motion='reduce'); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Manchester United')
            await pg.evaluate("()=>{SET.snd=0;SET.lvp=0;for(let i=0;i<60;i++){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}G.gv&&(G.gv.sh=[]);home()}")
            err += await pg.evaluate(JS); ok &= report('вид «Цвет»: ' + nm, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
