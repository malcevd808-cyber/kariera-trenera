import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
src=open(__import__('os').environ['KT']+'/tests/scenes.py',encoding='utf-8').read(); src=src[:src.rindex('run(main)')]; exec(src)
T='/tmp/kadry/sc_'
D={'award':("()=>{for(const c of G.clubs)c.n=c.ru=c.ab=' ';G.cer=['UCL'];G.cy=G.y;NAV=[{s:'cer',a:{}}];render()}",'CER.S&&CER.cap&&CER.cm',(10,30,60,76,84,100,112,124)),
 'office':(OFFICE,"KAB.S&&KAB.cm&&KAB.intro",(2,14,30,40,50,60,75)),
 'press':("()=>{for(const c of G.clubs)c.n=c.ru=c.ab=' ';prS();ACT.prNew()}",'PRS.S&&PRS.me&&PRS.intro',(4,16,24,36,48,60,72,84))}
async def main():
    srv,url=serve()
    async with async_playwright() as p:
        b=await browser(p)
        for w in sys.argv[1:]:
            pg=await b.new_page(viewport={'width':1600,'height':1000}); await career(pg,url,'Arsenal'); await pg.evaluate("SET.hn=0"); await pg.evaluate(CLOCK)
            st,rd,N=D[w]; await pg.evaluate(st); await until(pg,rd); await pg.add_style_tag(content='.scr>*:not(.pr3),.prv,.prt,.kb-pt,.sg-t,header,footer,button{visibility:hidden!important}')
            for n in range(max(N)+1):
                await pg.evaluate('()=>__step(50)'); await pg.evaluate('()=>__step(50)')
                if n in N: await pg.screenshot(path=f'{T}{w}{n}.png')
            await pg.close()
        await b.close()
    srv.shutdown(); return True
run(main)
