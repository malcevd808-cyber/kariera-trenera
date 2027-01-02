import sys; src=open('/tmp/joy.py').read(); PH=len(sys.argv)>1; sys.argv=[sys.argv[0],'1','1','640','5','Manchester United']
i=src.index("async def main():"); exec(compile(src[:i],'j','exec'))
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':780,'height':360} if PH else TABLET); watch(pg,err); E=pg.evaluate
        async def shot(): ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        await pg.goto(url); await pg.wait_for_function("typeof DF!=='undefined'"); await pg.wait_for_timeout(1500); await E("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.intro=0;SET.lvp=0;OBH.use=()=>false}")
        await E("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));ACT.dfIn();await w(300);ACT.dfMd(2);ACT.dfSt&&ACT.dfSt();for(let k=0;k<1500&&DF.st==='pick';k++){ACT.dfP(k%3);await w(20)}await w(400)}"""); await shot()
        await E(CLK); await E("async()=>{SET.m3=1;SET.p3=1;SET.spd=1;SET.nm=1;ACT.dfPo();for(let i=0;i<200&&!MV.m;i++)await __step(50);await __ready();let n=0;while(!PEN.q&&n++<100)await __run(200,50,()=>PEN.q,1);await __run(600,40)}"); await shot(); k=0
        while k<40:
            if not await E("!!PEN.q"): break
            await E("k=>{const q=PEN.q;ACT.penP(q.i,k%5);ACT.penP(1-q.i,k%3-1)}",k)
            await E("async()=>{let n=0;while(!PEN.q&&MV.m&&n++<60&&!document.querySelector('[data-a=\"mvE\"]')){await __run(300,50,()=>PEN.q,1);await new Promise(r=>__rs(r,10))}}"); k+=1
        print(k, await E("JSON.stringify([MV.m&&MV.m.p,cur().s,DF.sr])")); await pg.wait_for_timeout(300); await E("()=>ACT.mvE()"); await E("__run(1500,50)"); await pg.wait_for_timeout(500); await shot(); print(await E("JSON.stringify([cur().s,DF.rs&&DF.rs.s,DF.sr,DF.st])"))
        # серия: три победы подряд
        r=await E("""()=>{const o=[];ACT.dfRe();for(let k=0;k<3;k++){DF.po=0;DF.f=dfFx(0,1);dfDone(DF.f,{s:[2,1],ev:[],rat:{[DF.t[0].xi[10]]:8.1},st:{sh:[5,4],so:[3,2],pos:[50,50]}});o.push(DF.sr.slice(0,2).join(':'))}dfGo('dfr');return [o,SET.dfh]}"""); print(r); await E("__run(1200,50)"); await pg.wait_for_timeout(400); await shot()
        await E("ACT.dfRe()"); print(await E("JSON.stringify(DF.sr)")); print(err[:5]); await b.close()
    srv.shutdown(); w,h=(780,360) if PH else (960,600); o=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
    for i,m in enumerate(ims): o.paste(m.resize((w,h)),((i%2)*w,(i//2)*h))
    o.save('/tmp/pn.jpg',quality=86); return True
run(main)
