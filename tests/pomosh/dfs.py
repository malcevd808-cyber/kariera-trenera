import sys; src=open('/tmp/joy.py').read(); PH=len(sys.argv)>1; sys.argv=[sys.argv[0],'1','1','640','5','Manchester United']
i=src.index("async def main():"); exec(compile(src[:i],'j','exec'))
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':780,'height':360} if PH else TABLET); watch(pg,err); E=pg.evaluate
        async def shot(): await pg.wait_for_timeout(1500); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        await pg.goto(url); await pg.wait_for_function("typeof DF!=='undefined'"); await pg.wait_for_timeout(1500); await E("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.intro=0}")
        await E("ACT.dfIn()"); await pg.wait_for_timeout(2500); await shot()
        await E("ACT.dfMd(2)"); await shot()
        await E("ACT.dfSt()"); await E("async()=>{for(let k=0;k<9;k++){ACT.dfP(k%3);await new Promise(r=>setTimeout(r,700))}}"); await pg.wait_for_timeout(2500); await shot()
        await E("async()=>{OBH.use=()=>false;for(let k=0;k<1500&&DF.st==='pick';k++){ACT.dfP(k%3);await new Promise(r=>setTimeout(r,20))}}"); await pg.wait_for_timeout(4000); await shot()
        await E("()=>{DF.f=dfFx(0,1);dfDone(DF.f,{s:[2,1],ev:[{t:'g',i:0,p:DF.t[0].xi[10],m:33}],rat:{[DF.t[0].xi[10]]:8.1},st:{sh:[5,4],so:[3,2],pos:[50,50]}});dfGo('dfr')}"); await shot()
        await E("async()=>{ACT.dfAg&&0;ACT.dfMd(1);ACT.dfSt();for(let k=0;k<1500&&DF.st==='pick';k++){ACT.dfP(k%3);await new Promise(r=>setTimeout(r,20))}}"); await shot(); print(await E("cur().s"))
        print(err[:5]); await b.close()
    srv.shutdown(); w,h=(780,360) if PH else (960,600); o=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
    for i,m in enumerate(ims): o.paste(m.resize((w,h)),((i%2)*w,(i//2)*h))
    o.save('/tmp/dfs.jpg',quality=86); return True
run(main)
