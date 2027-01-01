"""Футболка из ткани: страница «Форма» и редактор открываются, поворот, крупный план, правка видна сразу, 44 клуба без ошибок, память освобождается, без WebGL прежний вид."""
import os
from lib import *

D_ = os.path.join(OUT, 'mayka'); os.makedirs(D_, exist_ok=True)


async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        for name, vp in (('планшет', TABLET), ('телефон', PHONE)):
            err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'Juventus'); E = pg.evaluate
            await E("()=>{SET.hn=0;SET.snd=0;home('klu');go('forma')}"); await pg.wait_for_function("MK.S&&MK.S.cv.classList.contains('on')", timeout=60000); await pg.wait_for_timeout(800); await pg.screenshot(path=os.path.join(D_, name + '.jpg'), type='jpeg', quality=85)
            W = vp['width']; H = vp['height']
            a0 = await E("MK.S.a"); await pg.mouse.move(W * .6, H * .5); await pg.mouse.down(); await pg.mouse.move(W * .75, H * .5, steps=4); await pg.mouse.up(); await pg.wait_for_timeout(300)
            if abs(await E("MK.S.a") - a0) < .3: err.append('палец не крутит футболку')
            await E("()=>{MK.S.v=0;MK.to=null;MK.S.a=MK.a0=-.4}"); await pg.mouse.click(W * .6, H * .5); await pg.wait_for_timeout(2500)
            if await E("Math.cos(MK.S.a)>0"): err.append('касание не показало спину')
            await E("()=>ACT.mkZ()"); await pg.wait_for_timeout(2500)
            if await E("MK.S.z<2"): err.append('не приближается')
            r = await E("""async()=>{const bad=[];for(const c of Object.values(G.clubs).filter((c,i)=>i%12===0))for(const i of [0,1,2,3]){try{const k=mkKit(c,i),s=mkSheet(k,c,...fmStar(c),await mkCrest(c),4);if(s.width!==512)bad.push(c.n);if(i===0){MK.S.set(s,k.co==='p');MK.S.draw()}}catch(e){bad.push(c.n+' '+i+' '+e.message)}}return bad}"""); err += r[:5]
            await E("()=>{go('formae',{id:uc().i})}"); await pg.wait_for_timeout(1500); s0 = await E("MK.sg"); await E("()=>{const e=document.querySelector('[data-a=\"fmV:z:h\"]')||document.querySelectorAll('.fm-pts button')[11];e.click()}"); await pg.wait_for_timeout(1200)
            if await E("MK.sg") == s0: err.append('правка рисунка не дошла до футболки')
            if await E("document.querySelectorAll('#mkC canvas').length!==1"): err.append('холстов не один')
            await E("()=>home()"); await pg.wait_for_timeout(900)
            if await E("!!MK.S"): err.append('сцена не освободилась')
            await E("()=>{MK.bad=1;home('klu');go('forma')}"); await pg.wait_for_timeout(600)
            if not await E("!!document.querySelector('.fm-tri')"): err.append('без 3D нет прежнего вида')
            ok &= report('футболка из ткани, ' + name, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
