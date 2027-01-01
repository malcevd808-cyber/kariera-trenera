"""Темы оформления и фото голов: каждая тема открывается без ошибок, цвет выделения читается у любого клуба, старые настройки получают
графит. Фото: свой гол в 3D-матче снят, виден после матча, в ленте и в музее."""
from lib import *; import time
async def main():
    srv, url = serve(); err = []
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(viewport={'width': 1000, 'height': 625}); watch(pg, err); await career(pg, url, 'Manchester United')
        err += await pg.evaluate("""()=>{const bad=[];delete SET.th;delete SET.fo;delete SET.vw;uThSet();if(document.documentElement.dataset.th!=='cv'||!document.documentElement.classList.contains('cv'))bad.push('без настройки не новый вид');ACT.cvV(0);if(document.documentElement.dataset.th!=='gr'||document.documentElement.classList.contains('cv'))bad.push('классика без темы не графит');
          for(const k of Object.keys(UTH)){ACT.uTh(k);for(const c of G.clubs){const s=UTH[k][2](uSolid(c));if(s.length!==4||s.some(x=>!/^#[0-9a-f]{6}/i.test(x)))bad.push(k+' цвета '+c.n);
            const r=(lum(s[3])+.05)/(lum(s[1])+.05);if(r<2.6)bad.push(k+' выделение не видно: '+c.n+' '+r.toFixed(1))}
          for(const t of ['main','sea','klu','off']){NAV=[{s:'hub',a:{t}}];render();if(!document.querySelector('.u-bg'))bad.push(k+' '+t)}}
          ACT.uFo(1);ACT.uFo(0);ACT.uTh('gr');SET.th='net-takoy';uThSet();if(uThK()!=='gr')bad.push('неизвестная тема');SET.th='gr';ACT.cvV(1);return bad.slice(0,6)}""")
        # матч до своего гола
        await pg.evaluate("""()=>{SET.hn=0;SET.snd=0;SET.tn=0;SET.intro=0;SET.plw=0;SET.rp=0;SET.sq=0;while(!userFx()||userFx().k==='FR'||userFx().h!==G.u.club){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}
          for(const id of C(userFx().a).sq)P(id).o=Math.min(P(id).o,55);window.F0=userFx();LDG.match(F0)}""")
        await pg.wait_for_function("cur().s==='match'&&POLE3.ready&&!LDG.e", timeout=120000); await pg.evaluate("()=>{MV.paused=false;SET.spd=8}"); t0 = time.time()
        while time.time() - t0 < 500:
            await pg.wait_for_timeout(1500); s = await pg.evaluate("()=>MV.m&&{brk:MV.m.brk,over:MV.m.over,s:MV.m.s.join(':')}")
            if not s or s['over']: break
            await pg.evaluate("()=>{if(MV.paused&&MV.ov&&!MV.m.brk)ACT.mvR()}")  # травма открывает замены и ждёт тренера
            if s['brk']: await pg.evaluate("()=>{MV.m.next();MV.ov=0;MV.paused=false;document.querySelector('#ov').innerHTML=''}")
        for _ in range(40):
            if await pg.evaluate("cur().s==='post'"): break
            await pg.wait_for_timeout(500)
        g = await pg.evaluate("()=>F0.s&&F0.s[0]"); n = await pg.evaluate("()=>MPH.L.size"); print('    голов своих', g, 'фото', n)
        if g and not n: err.append('гол был, фото нет')
        if n:
            await pg.wait_for_timeout(600)
            if not await pg.evaluate("()=>{const i=document.querySelector('.u-pst.fo .ph-b img');return !!i&&i.naturalWidth===960}"): err.append('нет фото после матча')
            await pg.evaluate("()=>{ACT.postN()}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{G.cer=null;NAV=[{s:'hub',a:{t:'main'}}];render();go('muz');ACT.mzT('ph')}"); await pg.wait_for_timeout(600)
            if await pg.evaluate("()=>document.querySelectorAll('.ph-g figure').length") != n: err.append('нет фото в музее')
            if not await pg.evaluate("()=>G.feed.some(o=>o.f!=null&&/nw-i ph/.test(fdPic(o)))"): err.append('нет фото в ленте')
        await b.close()
    srv.shutdown(); return report('темы и фото голов', err)
run(main)
