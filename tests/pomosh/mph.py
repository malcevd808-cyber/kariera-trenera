import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *; import base64,time
async def main():
    srv,url=serve(); err=[]; t0=time.time()
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1000,'height':625}); watch(pg,err); await career(pg,url,'Manchester United')
        await pg.evaluate("""()=>{SET.hn=0;SET.snd=0;SET.tn=0;SET.intro=0;SET.plw=0;SET.rp=0;while(!userFx()||userFx().k==='FR'||userFx().h!==G.u.club){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}
        const f=userFx();f.wx={...wxOf(f),w:'clear',t:'dusk'};window.F0=f;window.SH=[];const o=MPH.shoot;MPH.shoot=function(S,f){const t=performance.now(),r=o.call(this,S,f);SH.push([performance.now()-t,r.canvas.toDataURL('image/jpeg',.9)]);return r};LDG.match(f)}""")
        await pg.wait_for_function("cur().s==='match'&&POLE3.ready&&!LDG.e",timeout=120000); await pg.evaluate("()=>{MV.paused=false;SET.spd=1}"); await pg.wait_for_timeout(9000); await pg.screenshot(path='/tmp/mph_a.png'); await pg.wait_for_timeout(9000); await pg.screenshot(path='/tmp/mph_b.png'); await pg.evaluate("()=>{SET.spd=8}")
        while time.time()-t0<460:
            await pg.wait_for_timeout(1500); s=await pg.evaluate("()=>MV.m&&{brk:MV.m.brk,over:MV.m.over,s:MV.m.s.join(':'),n:SH.length}")
            if not s or s['over'] or s['n']>=1 and s['over']: break
            if s['brk']: await pg.evaluate("()=>{MV.m.next();MV.ov=0;MV.paused=false;document.querySelector('#ov').innerHTML=''}")
        L=await pg.evaluate("()=>SH"); print(s,[round(x[0]) for x in L],await pg.evaluate("()=>[...MPH.L.values()].map(q=>[q.n,q.s,q.m,q.my])"),err[:3])
        for i,x in enumerate(L): open(f'/tmp/mph{i}.jpg','wb').write(base64.b64decode(x[1].split(',')[1]))
        await pg.wait_for_timeout(5000); await pg.screenshot(path='/tmp/mph_1.png')
        for i,j in enumerate(["()=>{ACT.postN()}","()=>{G.cer=null;NAV=[{s:'hub',a:{t:'main'}}];render()}","()=>{go('muz')}","()=>{ACT.mzT('ph')}"]):
            try: await pg.evaluate(j)
            except Exception as e: print(j,str(e)[:120])
            await pg.wait_for_timeout(2500); await pg.screenshot(path=f'/tmp/mph_{i+2}.png')
        await pg.set_viewport_size({'width':780,'height':360}); await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/mph_6.png')
        await b.close()
    srv.shutdown(); return True
run(main)
