import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *; import json
N=int(sys.argv[1]); V=sys.argv[2]
JS="""async([N,V])=>{Math.random=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);while(!(mo(G.d)===9&&dm(G.d)>4)){const f=userFx();if(f)simAuto(f);endDay()}G.cer=null;fixTac();
const L=cFx(G.u.club).filter(f=>!f.s&&f.k!=='FR').slice(0,14),R=[],d0=G.d;V=eval('('+V+')');
for(const k in V){const o={n:0,gf:0,ga:0,p:0,sh:0,so:0,xg:0,co:0,cg:0,cs:0,y:0,en:0,xa:0};
for(let j=0;j<N;j++){const f=L[j%L.length];G.d=f.d;const T=[tacOf(f.h),tacOf(f.a)].map(t=>JSON.parse(JSON.stringify(t))),i=f.h===G.u.club?0:1;const v=V[k];Object.assign(T[i],v.t||(v.f&&v.f(T[1-i],T[i]))||{});if(v.o)Object.assign(T[1-i],v.o);
const m=new Match(f,T,{user:i,len:MTD,auto:1});let g=0,ls=0,lg=0;while(!m.over&&g++<60000){m.step(1/20);if(m.brk)m.next();if(m.need)m.need=null;if(v.w&&g%200===0)v.w(m,i);
if(m.st.sh[i]!==ls){ls=m.st.sh[i];if(m.ckT&&m.ckT.i===i&&m.ckT.h===m.half&&m.t-m.ckT.t<8)o.cs++}if(m.s[i]!==lg){lg=m.s[i];if(m.ckT&&m.ckT.i===i&&m.ckT.h===m.half&&m.t-m.ckT.t<10)o.cg++}}
const a=m.s[i],b=m.s[1-i];o.n++;o.gf+=a;o.ga+=b;o.p+=a>b?3:a===b?1:0;o.sh+=m.st.sh[i];o.xg+=m.st.xg[i];o.xa+=m.st.xg[1-i];o.co+=m.st.co[i];o.y+=m.st.y[i];o.en+=avg(m.team(i),q=>q.en)}
const q=x=>(o[x]/o.n).toFixed(2);R.push([k.padEnd(9),'очки',q('p'),'голы',q('gf'),q('ga'),'уд',q('sh'),'xg',q('xg'),q('xa'),'угл',q('co'),'удары с угл',q('cs'),'голы с угл',q('cg'),'жк',q('y'),'силы',q('en')].join(' '));await new Promise(r=>setTimeout(r))}G.d=d0;return R}"""
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); pg.set_default_timeout(0); watch(pg,err); await career(pg,url,'Manchester United')
        for r in await pg.evaluate(JS,[N,V]): print(r)
        await b.close()
    srv.shutdown(); print(err[:3]); return True
run(main)
