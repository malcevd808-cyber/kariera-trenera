# пенальти: снимки. pn.py live|ser|duo|flat [PH]
import sys; src=open('/tmp/joy.py').read(); MODE=sys.argv[1]; PH=len(sys.argv)>2; sys.argv=[sys.argv[0],'1','1','640','5','Manchester United']
i=src.index("async def main():"); exec(compile(src[:i],'j','exec'))
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':780,'height':360} if PH else TABLET); watch(pg,err)
        async def shot(): ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        E=pg.evaluate
        if MODE=='duo':
            await pg.goto(url); await pg.wait_for_function("typeof DF!=='undefined'"); await pg.wait_for_timeout(1500); await E("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.intro=0;SET.lvp=0;OBH.use=()=>false}")
            await E("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));ACT.dfIn();await w(300);ACT.dfMd(2);ACT.dfSt&&ACT.dfSt();for(let k=0;k<1500&&DF.st==='pick';k++){ACT.dfP(k%3);await w(20)}await w(300)}""")
            await E(CLK); await E("async()=>{RS=7;SET.m3=1;SET.p3=1;SET.spd=1;SET.nm=1;ACT.dfPl();for(let i=0;i<200&&!MV.m;i++)await __step(50);await __ready()}")
        else:
            await career(pg,url,CLUB); await E("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.lvp=0}"); await E(NEXT); await E(CLK)
            if MODE=='flat': await E("()=>{SET.m3=0;SET.p3=0;SET.spd=1;ACT.stS=ACT.stS}"); await E("()=>{RS=5;MV.start(userFx())}"); await E("__run(1500,50)")
            else: await begin(pg,SEED)
        await E("__run(3000,50,null,1)")
        print(await E("JSON.stringify([!!MV.m,MV.m&&MV.m.usr,SET.pen,cur().s])"))
        if MODE=='ser' or MODE=='duo2':
            pass
        if MODE in('live','duo','flat'):
            for side in ('MV.m.duo?0:MV.m.usr','MV.m.duo?1:1-MV.m.usr'):
                r=await E("""async s=>{const m=MV.m,i=eval(s);__in(m=>m.setDead('PK',i,m.wx(i,94),34));let n=0;while(!PEN.q&&n++<200)await __run(200,50,()=>PEN.q,1);await __run(600,40);return [i,n,PEN.q&&PEN.q.me,MV.paused,MV.ov]}""",side); print(r)
                await pg.wait_for_timeout(300); await shot()
                if MODE=='duo':
                    await E("()=>{const q=PEN.q;ACT.penP(q.i,3)}"); await pg.wait_for_timeout(100); await shot(); await E("()=>{const q=PEN.q;ACT.penP(1-q.i,1)}")
                else: await E("()=>{PEN.q.me===0?ACT.penZ(3):ACT.penD(1)}")
                print(await E("JSON.stringify([MV.m.penR,MV.paused,MV.ov])"))
                for k in (1000,500): await E("k=>__run(k,40)",k); await shot()
                print(await E("JSON.stringify([MV.m.b.r,MV.m.s,MV.m.st.so,MV.m.log.slice(0,2).map(l=>l.t)])")); await E("async()=>{let n=0;while((MV.v.inJoy||POLE3.rp||MV.m.cel>0)&&n++<80)await __run(400,50,null,1)}")
        if MODE in('ser','fser','duos'):
            pass
        r=await E("""async()=>{const m=MV.m;m.p=[0,0];m.pk();m.fin();let n=0;while(!PEN.q&&n++<100)await __run(200,50,()=>PEN.q,1);await __run(500,40);return [n,m.p,!!PEN.q,m.pks.length]}"""); print('серия',r)
        await pg.wait_for_timeout(200); await shot(); k=0
        while k<40:
            q=await E("()=>PEN.q&&[PEN.q.me,PEN.q.i]")
            if not q: break
            if q[0]==2: await E("k=>{const q=PEN.q;ACT.penP(q.i,k%5);ACT.penP(1-q.i,k%3-1)}",k)
            elif q[0]==0: await E("k=>ACT.penZ(k%5)",k)
            else: await E("k=>ACT.penD(k%3-1)",k)
            if k<3: await E("__run(2000,40)"); await shot(); await E("__run(900,40)"); await shot()
            await E("async()=>{let n=0;while(!PEN.q&&MV.m&&n++<60&&!document.querySelector('[data-a=\"mvE\"]')){await __run(300,50,()=>PEN.q,1);await new Promise(r=>__rs(r,10))}}"); k+=1
        print('ударов',k, await E("JSON.stringify([MV.m&&MV.m.p,MV.m&&MV.m.pks,MV.m&&MV.m.res.p,cur().s])")); await pg.wait_for_timeout(400); await shot(); print(err[:5]); await b.close()
    srv.shutdown(); w,h=(624,288) if PH else (640,400); o=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
    for i,m in enumerate(ims): o.paste(m.resize((w,h)),((i%2)*w,(i//2)*h))
    o.save('/tmp/pn.jpg',quality=86); return True
run(main)
