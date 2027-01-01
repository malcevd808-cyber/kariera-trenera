import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *
JS="""async(OD)=>{while(!userFx()||userFx().k==='FR'){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}fixTac();const f=userFx(),u=f.h===G.u.club?0:1,o=[];let n=0;const T=()=>[tacOf(f.h),tacOf(f.a)].map(t=>JSON.parse(JSON.stringify(t)));
const pr=x=>x&&typeof x==='object'?(x.nm||'obj'):x, df=(a,c)=>Object.keys(a).filter(k=>{const x=a[k],y=c[k];if(x&&typeof x==='object')return x.nm?(!y||y.nm!==x.nm):false;return typeof x!=='function'&&x!==y}).map(k=>k+':'+pr(a[k])+'/'+pr(c[k])).join(' ');
for(let q=0;q<80;q++){const A=new Match(f,T(),{user:u,len:120});while(A.min<20)A.step(1/40);if(OD)HOD.order(A,OD);const c=MO.copy(A);const d0=df(A,c)+'|'+df(A.b,c.b)+'|'+A.ag.map((a,j)=>df(a,c.ag[j])).join('');let ra=RS,rc=RS;for(let i=0;i<4000;i++){RS=ra;A.step(1/40);ra=RS;RS=rc;Match.prototype.step.call(c,1/40);rc=RS;const B=df(A.b,c.b),G_=A.ag.map((a,j)=>[a.nm,df(a,c.ag[j])]).filter(x=>x[1]);if(ra!==rc||B||G_.length){n++;if(o.length<4)o.push([i,A.min.toFixed(2),'нач '+d0,'b '+B,JSON.stringify(G_).slice(0,260),df(A,c),'mk '+[A.mk0&&A.mk0.a.nm+A.mk0.g.nm,c.mk0&&c.mk0.a.nm+c.mk0.g.nm,A.mk1&&A.mk1.a.nm+A.mk1.g.nm,c.mk1&&c.mk1.a.nm+c.mk1.g.nm].join()].join(' ## '));break}}}return [n,...o]}"""
async def main():
    srv,url=serve()
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); pg.set_default_timeout(0); await career(pg,url,'Manchester United'); await pg.evaluate("SET.p3=0")
        try:
            for r in await pg.evaluate(JS,sys.argv[1] if len(sys.argv)>1 else 0): print(str(r)[:700])
        except Exception as e: print(str(e)[-300:])
        await b.close()
    srv.shutdown(); return True
run(main)
