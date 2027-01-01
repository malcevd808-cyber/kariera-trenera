"""Тактические решения: старая тактика без новых полей, каждый вопрос матча задаётся целыми словами и каждый ответ что-то делает,
команды с бровки начинаются и кончаются, заготовки срабатывают и отменяются, подготовка действует один матч. Меню внизу, слева и справа:
ничего не вылезает за край, кнопка времени работает, игрок на главном экране убирается."""
from lib import *
JS = r"""async () => {
  SET.sm = 0; SET.sq = 1;
  const E = [], ok = (n, x) => x || E.push(n), w = t => new Promise(r => setTimeout(r, t)), bad = s => /undefined|NaN|null|\[object/.test(s);
  SET.hn = 0; while (!userFx() || userFx().k === 'FR') { const f = userFx(); if (f) simAuto(f); endDay(); G.cer = null; } fixTac();
  const f = userFx(), T = () => [tacOf(f.h), tacOf(f.a)].map(t => JSON.parse(JSON.stringify(t))), u = f.h === G.u.club ? 0 : 1, t = G.u.tac;
  for (const k of ['tr', 'ls', 'gk', 'tp', 'ck', 'cn', 'cd', 'cl', 'pr', 'ru']) delete t[k];
  // старая тактика: матч идёт, вкладки открываются
  const run = (P, q) => { const A = T(); Object.assign(A[u], P || {}); const m = new Match(f, A, { user: u, len: 100, auto: 1 }); let g = 0; while (!m.over && g++ < 40000) { m.step(1 / 20); if (m.brk) m.next(); if (m.need) m.need = null; if (q) q(m, A[u]); } return m; };
  ok('старая тактика', run().over);
  for (const k of TXT.map(x => x[0])) { NAV = [{ s: 'hub', a: { t: 'main' } }, { s: 'tac', a: {} }]; txOpen(); TX.tab = k; render(); const s = app().innerText; if (bad(s) || s.length < 60) E.push('вкладка ' + k + ': ' + s.slice(0, 80)); }
  // каждый выбор меняет поле и попадает в слова плана
  for (const k in HDN) for (let v = 0; v < HDN[k][1].length; v++) { TX.tab = 'ins'; ACT.txI(k, v); if (G.u.tac[k] !== v) E.push('не выбралось ' + k + v); const q = plNow(); if (q.E.L.concat(q.X.L).some(x => bad(String(x[2])))) E.push('слова ' + k + v); ACT.txI(k, 0); }
  for (const p in HDP) { ACT.hdPr(p); ok('подготовка ' + p, G.u.tac.pr === p); run({ pr: p }); ACT.hdPr(p); }
  // вопросы: доводим матч до каждого положения
  const seen = {}, A0 = [];
  const ask = m => { const c = hdPick(m); if (!c) return; seen[c.k] = (seen[c.k] || 0) + 1; if (bad(c.t + c.x + c.A.map(a => a.n + a.s).join())) E.push('вопрос ' + c.k + ': ' + c.t); hdTake(m, c, Math.floor(Math.random() * c.A.length)); m.dl[m.dl.length - 1].x || E.push('нет замера'); };
  for (let i = 0; i < 46; i++) {
    const m = run(i % 3 ? {} : { ck: 4 }, m => { if (i % 6 === 1 && m.min > 30 && !m.zz) { m.zz = 1; m.gone(m.team(u).find(a => a.pos !== 'GK')); } if (i % 6 === 2 && m.min > 30 && !m.zz) { m.zz = 1; m.gone(m.team(1 - u).find(a => a.pos !== 'GK')); } if (Math.random() < .1) { m.hq && (m.hq.at = Math.min(m.hq.at, m.min - 7)); ask(m); } });
    hdJudge(m, 1); if ((m.dl || []).length > 5) E.push('вопросов слишком много: ' + m.dl.length); A0.push(...(m.dl || []).filter(e => e.ok !== null)); for (const e of m.dl || []) if (bad(hdWord(e))) E.push('итог ' + hdWord(e));
  }
  ok('видов вопросов ' + Object.keys(seen).length + ' из ' + HDS.length + ': нет ' + HDS.filter(s => !seen[s.k]).map(s => s.k), Object.keys(seen).length >= HDS.length - 5); ok('оценок ' + A0.length, A0.length > 20);
  // команды: действуют, кончаются, возвращают прежнюю тактику
  for (const k in HDO) { let on = 0, off = 0; const m = run({ prs: 2, tmp: 2, pas: 2 }, (m, t) => { if (!on && m.min > (HDO[k].ok ? 74 : 20)) { if (HDO[k].ok) m.s = k === 'vre' ? (u ? [0, 1] : [1, 0]) : [0, 0]; on = HOD.order(m, k) ? 1 : 0; if (on && k === 'dav' && t.prs !== 3) E.push('команда не дошла'); if (on && HOD.order(m, 'der')) E.push('вторая команда сразу'); } else if (on && !m.hd.or && !off) { off = 1; if (t.prs !== 2 || t.tmp !== 2) E.push('после команды тактика другая: ' + k); } }); if (!on) E.push('команда не началась ' + k); if (!HDO[k].ok && !off) E.push('команда не кончилась ' + k); }
  // заготовки
  { let a = 0, b = 0; run({ ru: { l: 'all', w: 'shut' }, mnt: 3 }, (m, t) => { if (m.min > 66 && !a) { m.s = u ? [1, 0] : [0, 1]; if (m.hd.ru && m.hd.ru.w === 'l') { a = 1; if (t.mnt !== 5) E.push('заготовка не сменила настрой'); } } else if (a && !b && m.min < 74) { m.s = [1, 1]; if (!m.hd.ru) { b = 1; if (t.mnt !== 3) E.push('настрой не вернулся ' + t.mnt); } } }); ok('заготовка сработала', a); ok('заготовка отменилась', b); }
  // тень матча идёт тем же путём и с командой
  { const o = { user: u, len: 120 }, rs = RS, A = new Match(f, T(), o); while (A.min < 20) A.step(1 / 40); HOD.order(A, 'dav'); const c = MO.copy(A); const r1 = RS; for (let i = 0; i < 4000; i++) A.step(1 / 40); RS = r1; for (let i = 0; i < 4000; i++) Match.prototype.step.call(c, 1 / 40); ok('тень с командой', [A.s, A.st.sh, A.b.x.toFixed(3)].join() === [c.s, c.st.sh, c.b.x.toFixed(3)].join()); }
  // подготовка на один матч, решения считаются
  G.u.tac.pr = 'set'; G.u.rs = [0, 0]; const m = run({}); m.res.dl = [{ q: 'а', a: 'б', m: 5, g: 'a', ok: 1 }, { q: 'в', a: 'г', m: 50, g: 'd', ok: 0 }]; const h = plRes(m.res, f); ok('решения после матча', h.includes('Ваши решения') && !bad(h)); applyResult(f, m.res); ok('подготовка снята', !G.u.tac.pr); ok('счёт решений ' + G.u.rs, G.u.rs.join() === '1,2');
  // рассчитанный матч спрашивает
  G.cer = null; do endDay(); while (!userFx() || userFx().k === 'FR'); G.cer = null; home(); let c = 0; for (let k = 0; k < 6 && c < 2; k++) { home(); ACT.simM(); for (let i = 0; i < 900 && cur().s === 'rsh'; i++) { await w(30); if (RSH.st === 'ask') { const b = document.querySelector('#rsA [data-a^="hdR"]'); if (b) { c++; b.click(); } else ACT.rsD('no'); } if (RSH.st === 'end') break; } const r = RSH.m; ACT.rsE(); await w(50); do endDay(); while (!userFx() && !G.sum); G.cer = null; if (G.sum) break; }
  ok('вопросы в рассчитанном матче ' + c, c > 0);
  return E.slice(0, 12);
}"""
FRAME = r"""async () => { const E = [], w = t => new Promise(r => setTimeout(r, t)); SET.hn = 0; G.cer = null;
  for (const rl of TBL() ? ['b', 'l', 'r'] : ['l', 'r']) { SET.rl = rl; for (const s in KRS) for (let i = 0; i < KRS[s].L.length; i++) { ACT.kr(s, i); await w(30);
    const id = rl + ' ' + s + i, H = innerHeight, W = innerWidth, k = document.querySelector('#kr').getBoundingClientRect(), x = document.querySelector('.ux').getBoundingClientRect();
    if (document.querySelectorAll('.kr-l .on').length !== 1 || document.querySelectorAll('.kr-t .on').length !== 1) E.push(id + ': выбранный раздел'); if (Math.min(k.right, x.right) - Math.max(k.left, x.left) > 1 && Math.min(k.bottom, x.bottom) - Math.max(k.top, x.top) > 1) E.push(id + ': меню закрывает страницу');
    for (const b of document.querySelectorAll('.kr button,.kr-i,.u-ft button')) { const r = b.getBoundingClientRect(); if (!r.width) continue; if (r.left < -1 || r.right > W + 1 || r.bottom > H + 1) E.push(id + ' за краем: ' + b.textContent.slice(0, 20)); if (r.height < (TBL() ? 40 : 40)) E.push(id + ' мелкая ' + r.height.toFixed(0) + ': ' + b.textContent.slice(0, 20)); }
    if (/undefined|NaN/.test(app().innerText)) E.push(id + ': мусор'); } }
  delete SET.rl; home(); await w(100); if (TBL()) { if (!cMan()) E.push('игрока нет'); ACT.cMnT(); if (cMan() || document.querySelector('.c5h')) E.push('игрок не убрался'); ACT.cMnT(); if (!cMan()) E.push('игрок не вернулся'); }
  const d = G.d; go('squad'); if (!userFx() || userFx().d !== G.d) { ACT.krGo(); await w(1500); if (ADV.on) ACT.advStop(); if (cur().s === 'squad') E.push('Дальше не ушло в центр'); if (G.d === d && !userFx()) E.push('время стоит'); }
  return E.slice(0, 12) }"""
async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        for nm, vp in (('планшет', TABLET), ('телефон', PHONE)):
            err = []; pg = await b.new_page(viewport=vp); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Manchester United'); await pg.evaluate("()=>{SET.p3=0;SET.snd=0;ACT.cvV(0)}")
            err += await pg.evaluate(FRAME)
            if nm == 'планшет': err += await pg.evaluate(JS)
            ok &= report('решения и меню: ' + nm, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
