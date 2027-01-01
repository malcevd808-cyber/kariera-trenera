"""Проверяет обновление поверх старой версии: сохранение, картинка, настройки остаются.
Аргумент: APK или папка www старой версии. По умолчанию tests/old.apk."""
import os, shutil, sys, tempfile, zipfile
from lib import *


async def main():
    old = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'tests', 'old.apk')
    if not os.path.exists(old): print('ПРОПУСК обновление: положите прошлый APK в tests/old.apk'); return True
    tmp = tempfile.mkdtemp()
    if old.endswith('.apk'):
        with zipfile.ZipFile(old) as z: z.extractall(tmp, [n for n in z.namelist() if n.startswith('assets/www/')])
        old = os.path.join(tmp, 'assets', 'www')
    prof = os.path.join(tmp, 'profile'); err = []; S = []
    ST = "(async()=>({crests:Object.keys(CR).length,photos:Object.keys(PH).length,saves:Object.keys(await DBX.get('metas')||{}).length,cam:SET.cam}))()"
    async with async_playwright() as p:
        port = 0
        for step, folder in (('старая', old), ('новая', WWW)):
            srv, url = serve(folder, port); port = srv.server_address[1]
            try: c = await p.chromium.launch_persistent_context(prof, channel='chrome', args=flags() + ['--disk-cache-size=1'], viewport=TABLET)
            except Exception: c = await p.chromium.launch_persistent_context(prof, args=flags() + ['--disk-cache-size=1'], viewport=TABLET)
            pg = await c.new_page(); watch(pg, err)
            if step == 'старая':
                await career(pg, url)
                await pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,64,64);const u=c.toDataURL('image/webp');await setPhoto('Bukayo Saka',u);await setCrest('l:UCL',u);for(let i=0;i<60;i++){const f=userFx();if(f)simAuto(f);endDay()}SET.cam='top';await saveSet();await saveGame(1)}""")
            else:
                await pg.goto(url); await pg.wait_for_selector('.mm', timeout=60000)
            await pg.wait_for_timeout(1200); S.append(await pg.evaluate(ST))
            # на странице действительно код этой версии, а не прошлой из кэша
            for fn, src in (('finishQuick', 'world.js'), ('aiMarket', 'career.js'), ('ACT.load', 'ui1.js')):
                if await pg.evaluate(f"()=>String({fn})") not in open(os.path.join(folder, src), encoding='utf-8', newline='').read(): err.append(f'{step}: на странице чужой код {fn}')
            if step == 'новая':
                L0 = await pg.evaluate("async()=>{const g=await DBX.get('save:1');return JSON.stringify(g.pl.map(p=>p&&[p.n,p.o,p.pt,p.c,p.b]))}")
                await pg.click('[data-a^="load:"]'); await pg.wait_for_selector('.u-cen', timeout=60000)
                if await pg.evaluate("()=>JSON.stringify(G.pl.map(p=>p&&[p.n,p.o,p.pt,p.c,p.b]))") != L0: err.append('при загрузке старой карьеры изменились игроки')
                await pg.evaluate("()=>{for(let i=0;i<40;i++){const f=userFx();if(f)simAuto(f);endDay()}home()}"); await pg.wait_for_timeout(500)
            await c.close(); srv.shutdown(); srv.server_close()
    if S[0] != S[1]: err.append(f'данные изменились: {S}')
    print('   ', S[1]); shutil.rmtree(tmp, ignore_errors=True); return report('обновление поверх старой версии', err)
run(main)
