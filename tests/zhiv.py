"""Живые фигуры и загрузка (zhiv.js): двигаются, останавливаются в матче, без WebGL остаются картинки, выключаются в настройках, загрузка доходит до конца."""
import os, io
from lib import *
from PIL import Image, ImageChops

D_ = os.path.join(OUT, 'zhiv'); os.makedirs(D_, exist_ok=True)


async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        for name, vp in (('планшет', TABLET), ('телефон', PHONE)):
            err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'Chelsea')
            await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.mn=0;ZV.keep=1}")
            async def snap():
                return Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
            async def moved(a, c):
                W, H = a.size; q = ImageChops.difference(a, c).crop((int(W * .55), int(H * .2), int(W * .97), int(H * .6))).convert('L'); h = q.histogram(); return sum(h[12:]) / max(1, sum(h))
            for k, js in (('main', "home()"), ('klu', "home('klu')"), ('sea', "home('sea')"), ('off', "home('off')"), ('tr', "ACT.kr('tr',1)"), ('team', "ACT.kr('team',KRS.team.L.findIndex(p=>p[0]==='med'||p[1]==='Лазарет'))")):
                await pg.evaluate('()=>{' + js + '}'); await pg.wait_for_timeout(2600); await pg.wait_for_function("ZV.ready&&document.querySelector('#cvb i')", timeout=20000); st = await pg.evaluate("[ZV.n,ZV.on,ZV.ready,ZV.bad]")
                if st != [k + '1', 1, 1, 0]: err.append(f'{k}: {st}'); continue
                if await pg.evaluate("!/-b\\.|blob:/.test([...document.querySelectorAll('#cvb i')].pop().style.backgroundImage)"): err.append(k + ': под живой фигурой осталась нарисованная')
                a = await snap(); await pg.wait_for_timeout(1500); c = await snap(); q = await moved(a, c); a.save(os.path.join(D_, f'{name}_{k}.jpg')); print('   ', name, k, 'изменилось', round(q * 100, 1), '%')
                if q < .004: err.append(k + ': не двигается')
            # страница с таблицей: волна прошла, и всё стоит
            await pg.evaluate("()=>{SET.mn=1;home()}"); await pg.wait_for_timeout(1000)
            async def still():
                for _ in range(40):
                    if not await pg.evaluate("ZV.on"): return True
                    await pg.wait_for_timeout(500)
                return False
            if name == 'планшет' and not (await pg.evaluate("ZV.n==='main0'") and await still()): err.append('главный экран с игроком: рисование не остановилось')
            await pg.evaluate("()=>{SET.mn=0}")
            await pg.evaluate("()=>{ACT.kr('sea',1)}"); await pg.wait_for_timeout(1000)
            if not await still(): err.append('на странице без фигуры рисование не остановилось')
            # выключить и включить
            await pg.evaluate("()=>{home('klu');ACT.stZf()}"); await pg.wait_for_timeout(800)
            if await pg.evaluate("!!document.querySelector('#zv')||!/klu\\.webp/.test([...document.querySelectorAll('#cvb i')].pop().style.backgroundImage)"): err.append('настройка не вернула картинку')
            await pg.evaluate("()=>{ACT.stZf()}"); await pg.wait_for_timeout(1500)
            if not await pg.evaluate("!!document.querySelector('#cvb #zv.on')"): err.append('не включилось обратно')
            # загрузка: мяч собирается, холст возвращается
            await pg.evaluate("()=>{LDG.open('match','A – B')}"); await pg.wait_for_timeout(900); a = await pg.evaluate("[!!document.querySelector('.ld #zv.on'),ZV.p]"); (await snap()).save(os.path.join(D_, name + '_ld.jpg')); await pg.wait_for_timeout(1500); c = await pg.evaluate("ZV.p")
            if not a[0] or not c > a[1]: err.append(f'загрузка стоит: {a} {c}')
            await pg.evaluate("()=>LDG.close()"); await pg.wait_for_timeout(2500)
            if await pg.evaluate("!!ZV.ld||!!document.querySelector('.ld')||!document.querySelector('#cvb #zv.on')"): err.append('загрузка не убралась')
            # в матче фигуры стоят
            await pg.evaluate("()=>{SET.m3=0;while(!userFx()){endDay();G.cer=null}home();go('pre')}"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{fixTac();NAV=[{s:'hub',a:{t:'main'}},{s:'match',a:{}}];render()}"); await pg.wait_for_timeout(6000)
            if await pg.evaluate("ZV.on||!!document.querySelector('.ld')"): err.append('в матче фигуры рисуются')
            await pg.evaluate("()=>{MV.stop&&MV.stop();home('klu')}"); await pg.wait_for_timeout(1500)
            # пропал видеоконтекст: остаётся картинка
            await pg.evaluate("()=>{ZV.gl.getExtension('WEBGL_lose_context').loseContext()}"); await pg.wait_for_timeout(1200)
            if await pg.evaluate("!ZV.bad||!/klu\\.webp/.test([...document.querySelectorAll('#cvb i')].pop().style.backgroundImage)"): err.append('без WebGL нет картинки')
            ok &= report('живые фигуры, ' + name, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
