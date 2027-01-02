import sys; sys.path.insert(0,'/home/claude/igra/coach-career/tests'); sys.argv=[sys.argv[0]]+sys.argv[1:]
import importlib.util, io
src=open('/home/claude/igra/coach-career/tests/pole3.py').read(); i=src.index("async def same("); ns={'__name__':'p3','__file__':'/home/claude/igra/coach-career/tests/pole3.py'}; exec(compile(src[:i],'p3','exec'),ns); globals().update({k:v for k,v in ns.items() if not k.startswith('__')})
from PIL import Image
V=[int(x) for x in sys.argv[1].split(',')]; TT=[float(x) for x in sys.argv[2].split(',')]; W=int(sys.argv[3]) if len(sys.argv)>3 else 640; SEED=int(sys.argv[4]) if len(sys.argv)>4 else 5; CLUB=sys.argv[5] if len(sys.argv)>5 else 'Manchester United'
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p)
        pg=await b.new_page(viewport=TABLET); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate("()=>{for(const id of C(userFx().h===G.u.club?userFx().a:userFx().h).sq)P(id).o=Math.min(P(id).o,52)}"); await pg.evaluate(CLK); await begin(pg,SEED)
        for v in V:
            n=await pg.evaluate("async()=>{const R=POLE3.rec,g0=R.goals.length,c=()=>MV.m.s[0]+MV.m.s[1],s=c();let n=0;while(c()===s&&n++<2500){if(MV.m.brk){ACT.mvN();MV.paused=false}if(MV.paused&&MV.ov)MV.resume();await __run(400,50,()=>c()!==s,1)}return [n,c(),R.goals.length,POLE3.err]}")
            print(v,n); await pg.evaluate("v=>{const g=POLE3.rec.goals[0];if(g&&g.e)g.e.v2=v;window.__g=g}",v)
            # время сцены от гола
            t0=0
            for t in TT:
                await pg.evaluate("async([g,t])=>{let n=0;while(POLE3.S.now<__g.t+t&&n++<900)await __run(120,40,()=>POLE3.S.now>=__g.t+t,1);await __step(20);await __step(20)}",[0,t]); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((W,W*5//8)))
            if v!=V[-1]: await pg.evaluate("async()=>{let n=0;while(MV.v&&(MV.v.inJoy||POLE3.rp||POLE3.rec.goals.length)&&n++<400)await __run(400,50,null,1)}")
        print(err[:4]); await b.close()
    srv.shutdown(); n=len(TT) if len(TT)<=4 else 3; o=Image.new('RGB',(W*n,W*5//8*((len(ims)+n-1)//n)))
    for i,m in enumerate(ims): o.paste(m,((i%n)*W,(i//n)*(W*5//8)))
    o.save('/tmp/joy.jpg',quality=86); return True
run(main)
