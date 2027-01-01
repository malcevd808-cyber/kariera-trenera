"""Сила планов на матч: без плана, лучшие края, лучший план, худший, со сменой по ходу. Не входит в npm test. Аргумент: матчей на план."""
import sys
from lib import *; import json
N=int(sys.argv[1]) if len(sys.argv)>1 else 60
JS="""async(N)=>{Math.random=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);while(!(mo(G.d)===9&&dm(G.d)>4)){const f=userFx();if(f)simAuto(f);endDay()}G.cer=null;fixTac();
const L=cFx(G.u.club).filter(f=>!f.s&&f.k!=='FR').slice(0,14),R=[],d0=G.d;
const V={none:()=>({}),lanes:(o,t)=>{let b=null;for(const fl of[0,1,2,3])for(const pf of[0,1,2,3]){const e=plEdge({...t,fl,pf},o),s=e.a+e.d;if(!b||s>b[0])b=[s,{fl,pf}]}return b[1]},
 best:(o,t)=>{let b=null;for(const [a,v] of TKP.map((x,i)=>[i,Object.fromEntries(TKK.map((k,j)=>[k,x[1][j]]))]))for(const fl of[0,1,2,3])for(const pf of[0,1,2,3]){const e=plEdge({...t,...v,fl,pf},o);const s=e.a+e.d;if(!b||s>b[0])b=[s,{...v,fl,pf}]}return b[1]},
 bad:(o,t)=>{let b=null;for(const v of TKP.map(x=>Object.fromEntries(TKK.map((k,j)=>[k,x[1][j]]))))for(const fl of[0,1,2,3])for(const pf of[0,1,2,3]){const e=plEdge({...t,...v,fl,pf},o);const s=e.a+e.d;if(!b||s<b[0])b=[s,{...v,fl,pf}]}return b[1]}};
V.active=V.lanes;for(const k in V){const o={n:0,gf:0,ga:0,p:0,z:[0,0,0],zo:[0,0,0],ea:0,ed:0,qf:0,qa:0,ch:0,sh:0,so:0};
for(let j=0;j<N;j++){const f=L[j%L.length];G.d=f.d;const T=[tacOf(f.h),tacOf(f.a)].map(t=>JSON.parse(JSON.stringify(t))),i=f.h===G.u.club?0:1;Object.assign(T[i],V[k](T[1-i],T[i]));
const E=plEdge(T[i],T[1-i]);const t0=tacOf;{const c0=JSON.stringify(T);tacOf=c=>c===f.h?T[0]:c===f.a?T[1]:t0(c);for(let z=0;z<10;z++){const s=quickSim(f).s;o.qf+=s[i]/10;o.qa+=s[1-i]/10}tacOf=t0}
const m=new Match(f,T,{user:i,len:MTD,auto:1});let id=0,g=0;while(!m.over&&g++<60000){m.step(1/20);if(m.brk)m.next();if(m.need)m.need=null;if(k==='active'&&m.pl&&m.pl.nw&&m.pl.nw.id!==id){id=m.pl.nw.id;Object.assign(T[i],V.lanes(T[1-i],T[i]))}}o.n++;o.gf+=m.s[i];o.ga+=m.s[1-i];o.p+=m.s[i]>m.s[1-i]?3:m.s[i]===m.s[1-i]?1:0;m.pl.z[i].forEach((x,l)=>o.z[l]+=x);m.pl.z[1-i].forEach((x,l)=>o.zo[l]+=x);o.ea+=E.a;o.ed+=E.d;o.ch+=m.pl.nw?m.pl.nw.id:0;o.sh+=m.st.sh[i];o.so+=m.st.sh[1-i];
}
const sh=z=>{const s=z[0]+z[1]+z[2];return z.map(x=>Math.round(x/s*100)).join('/')};
R.push([k,'очки',(o.p/o.n).toFixed(2),'голы',(o.gf/o.n).toFixed(2),(o.ga/o.n).toFixed(2),'удары',(o.sh/o.n).toFixed(1),(o.so/o.n).toFixed(1),'полосы',sh(o.z),sh(o.zo),'край',(o.ea/o.n).toFixed(3),(o.ed/o.n).toFixed(3),'расчёт',(o.qf/o.n).toFixed(2),(o.qa/o.n).toFixed(2),'перестроек',(o.ch/o.n).toFixed(1)].join(' '))}
G.d=d0;R.push(L.map(f=>{const c=f.h===G.u.club?f.a:f.h;return cn(c)+':'+PLS[plSt(c,f)].n}).join(', '));return R}"""
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); watch(pg,err); await career(pg,url,'Manchester United')
        for r in await pg.evaluate(JS,N): print(r)
        await b.close()
    srv.shutdown(); print(err[:3]); return True
run(main)
