import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *; import time,os
async def main():
    srv,url=serve(); err=[]; t0=time.time(); n=0
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1138,'height':711}); watch(pg,err); await career(pg,url,'Manchester United')
        await pg.evaluate("""()=>{SET.hn=0;SET.snd=0;SET.tn=0;SET.intro=0;SET.rp=0;while(!userFx()||userFx().k==='FR'||userFx().h!==G.u.club){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}
        G.u.tac.pr='set';G.u.tac.ck=2;window.F0=userFx();LDG.match(F0)}""")
        await pg.wait_for_function("cur().s==='match'&&POLE3.ready&&!LDG.e",timeout=120000); await pg.evaluate("()=>{MV.paused=false;SET.spd=8}")
        od=0
        while time.time()-t0<480:
            await pg.wait_for_timeout(700); s=await pg.evaluate("()=>MV.m&&{min:MV.m.min,brk:MV.m.brk,over:MV.m.over,s:MV.m.s.join(':'),q:document.querySelector('#hdq')?.innerText||'',co:MV.m.st.co.join()}")
            if not s or s['over']: break
            if s['q']:
                n+=1; print(round(s['min']),s['s'],s['q'].replace('\n',' | ')); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/lv{n}.png'); await pg.click('#hdq button:nth-child(1)',timeout=20000); continue
            if s['brk']: await pg.evaluate("()=>{MV.m.next();MV.ov=0;MV.paused=false;document.querySelector('#ov').innerHTML=''}")
            if not od and s['min']>30: od=1; await pg.evaluate("()=>ACT.hdOr('dav')"); await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/lv0.png'); print(await pg.evaluate("()=>document.querySelector('#plw').innerText.replace(/\\n/g,' ')"))
        await pg.wait_for_timeout(3000); print(s and s['s'], await pg.evaluate("()=>JSON.stringify([cur().s,F0.s,(cur().a.r||{}).dl,G.u.rs])"),err[:4])
        await pg.evaluate("()=>{ACT.uPsT&&ACT.uPsT('s')}"); await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/lv9.png')
        await b.close()
    srv.shutdown(); return True
run(main)
