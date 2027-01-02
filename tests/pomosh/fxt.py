# снимки эффектов: пламя, клочья, конфетти
import sys; src=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/joy.py').read(); sys.argv=[sys.argv[0],'1','1','640','5','Real Madrid']
i=src.index("async def main():"); exec(compile(src[:i],'j','exec')); import base64
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate("()=>{const o=wxOf;window.wxOf=f=>({...o(f),w:'rain',t:'night'})}"); await pg.evaluate(CLK); await begin(pg,SEED); await pg.evaluate("async()=>{await __run(6000,50,null,1)}")
        G="""([P,T,f])=>{const S=POLE3.S,c=S.c;c.position.set(...P);c.fov=f;c.updateProjectionMatrix();c.lookAt(...T);S.fd=99;S.render(0,false);return S.r.domElement.toDataURL('image/jpeg',.9)}"""
        async def g(P,T_,f): ims.append(Image.open(io.BytesIO(base64.b64decode((await pg.evaluate(G,[P,T_,f])).split(',')[1]))).resize((960,600)))
        print(await pg.evaluate("()=>{const S=POLE3.S;S.cheer[0]=1;S.fire4(1,1);return [S.arena.k,S.fx.Q.length]}"))
        for k in range(14): await pg.evaluate("__step(50)")
        await g([8,9,34],[46,4,-8],46); await g([0,18.5,72],[20,.6,-2],30)
        await pg.evaluate("()=>{const S=POLE3.S,f=S.figs.find(f=>f.on&&!f.gk);window.__f=f;S.fx.turf(f.x+.5,f.z,1,.2,1,1,0)}")
        for k in range(4): await pg.evaluate("__step(40)")
        q=await pg.evaluate("()=>[__f.x,__f.z]"); await g([q[0]+1,1.1,q[1]+5],[q[0]+.6,.6,q[1]],26)
        await pg.evaluate("()=>POLE3.S.fx.paper(0,7,0,9,420,[[1,.66,.12],[1,.8,.35],[.9,.5,.08],[1,1,1]])")
        for k in range(16): await pg.evaluate("__step(60)")
        await g([0,2.5,18],[0,3,0],40)
        print(err[:5]); await b.close()
    srv.shutdown(); o=Image.new('RGB',(1920,1200))
    for i,m in enumerate(ims): o.paste(m,((i%2)*960,(i//2)*600))
    o.save('/tmp/fx.jpg',quality=88); return True
run(main)
