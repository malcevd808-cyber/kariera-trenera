import sys,io; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
src=open(__import__('os').environ['KT']+'/tests/scenes.py',encoding='utf-8').read(); src=src[:src.rindex('run(main)')]; exec(src)
WHAT=sys.argv[1]
HIDE='.prv,.prt,.kb-pt,.sg-t,.sg-v,.tn-t,.kb-say,.kb-ans,header,footer,.u-bt,button,.cev,.gl-t{display:none!important}'
async def main():
    srv,url=serve(); T='/tmp/kadry/sc_'
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1600,'height':1000}); await career(pg,url,'Arsenal' if WHAT in('press','award') else 'Manchester United'); await pg.evaluate("()=>{SET.hn=0;for(const c of G.clubs)c.n=c.ru=c.ab=' ';for(const q of G.pl)if(q)q.n=q.ru=' '}")
        async def hide(): await pg.add_style_tag(content=HIDE+'.scr>*:not(.pr3){visibility:hidden!important}')
        if WHAT=='tkf':
            await pg.evaluate("()=>{while(!userFx())endDay();G.cer=null;SET.tk=2;go('pre');ACT.tkGo()}")
            for i in range(9):
                await pg.wait_for_timeout(1500)
                if i==1: await hide()
                await pg.screenshot(path=f'{T}tkf{i}.png')
        elif WHAT=='std':
            await pg.evaluate("()=>{for(const c of G.clubs)c.n=c.ru=c.ab=' ';ACT.stGo()}"); await pg.wait_for_timeout(9000); await hide()
            await pg.evaluate("()=>{ST3.night=1;render()}"); await pg.wait_for_timeout(9000); await hide()
            for k,m in enumerate(await pg.evaluate("()=>[...document.querySelectorAll('[data-a^=\"stM\"]')].map(e=>e.dataset.a.slice(4))")):
                await pg.evaluate("m=>ACT.stM(m)",m); await pg.wait_for_timeout(6000)
                try: await pg.screenshot(path=f'{T}stn_{m}.png',timeout=60000)
                except Exception as e: print(m,'нет')
        else:
            await pg.evaluate(CLOCK)
            D={'sign':(SIGN,'SGN.S&&SGN.d&&SGN.S.t>0',(20,34,42,66,84,96,110,130,150)),'tunnel':(TUNNEL,'TUN.S&&TUN.S.t>0',(6,20,34,46,60,80)),'press':(globals().get('PRESS'),'PRS.S&&PRS.S.t>0',(4,16,28,40,60,80,100)),'award':(globals().get('AWARD'),'AWD.S&&AWD.S.t>0',(10,24,40,60,80,100,120,140,160))}
            st,rd,N=D[WHAT]; await pg.evaluate(st)
            for _ in range(400 if WHAT=='tunnel' else 0):
                await pg.evaluate('()=>__step(50)'); await pg.wait_for_timeout(20)
                if await pg.evaluate(f'!!({rd})'): break
            await until(pg,rd); await hide()
            for n in range(max(N)+1):
                await pg.evaluate('()=>__step(50)'); await pg.evaluate('()=>__step(50)')
                if n in N: await pg.screenshot(path=f'{T}{WHAT}{n}.png')
        await b.close()
    srv.shutdown(); return True
run(main)
