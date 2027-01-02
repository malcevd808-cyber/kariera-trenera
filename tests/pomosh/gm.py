# гол в настоящем матче: табло. gm.py клуб k [PH]
import sys; src=open('/tmp/joy.py').read(); CL,K=sys.argv[1:3]; PH=len(sys.argv)>3; sys.argv=[sys.argv[0],'0','1','640','7',CL]
i=src.index("async def main():"); exec(compile(src[:i],'j','exec'))
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':780,'height':360} if PH else TABLET); watch(pg,err); await career(pg,url,CL); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate("k=>{userFx().k=k}",K); await pg.evaluate(CLK); await begin(pg,SEED)
        await pg.evaluate("__run(3000,50,null,1)"); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        n=await pg.evaluate("async()=>{const m=MV.m,c=()=>m.s[m.usr],s=c();SET.pen=0;let n=0;while(!document.querySelector('.tb-g')&&n++<3000){if(m.brk){ACT.mvN();MV.paused=false}if(MV.paused&&MV.ov)MV.resume();await __run(200,50,()=>document.querySelector('.tb-g'),1)}return [n,c(),m.s]}"); print(n)
        for t in (900,1600):
            await pg.evaluate("t=>document.querySelector('.tb-g').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t})",t); await pg.evaluate("__run(600,40)"); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        await pg.evaluate("()=>document.querySelector('.tb-g').remove()"); await pg.evaluate("__run(4500,50)"); await pg.wait_for_timeout(600); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); print(err[:5]); await b.close()
    srv.shutdown(); w,h=(780,360) if PH else (960,600); o=Image.new('RGB',(w*2,h*2)); [o.paste(m.resize((w,h)),(i%2*w,i//2*h)) for i,m in enumerate(ims)]; o.save('/tmp/gm.jpg',quality=88); return True
run(main)
