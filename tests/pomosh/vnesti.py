# внести строки облика из файлов проб в obtab.js: имя ищется в базе так же, как в labs.py
import sys, os, json, re
os.environ.setdefault('WWW','/tmp/d6'); os.environ.setdefault('KT','/home/claude/igra/coach-career'); sys.path.insert(0, os.environ['KT']+'/tests')
from lib import *
Q=[q for f in sys.argv[1:] for q in json.load(open(f))]
JS="""Q=>{const norm=s=>s.normalize('NFD').replace(/[^a-zA-Z ]/g,'').toLowerCase();return Q.map(e=>{const L=/^#/.test(e.n)?[P(+e.n.slice(1))]:G.pl.filter(p=>p&&p.c!=null&&norm(pn(p)).includes(norm(e.n))).sort((a,b)=>b.o-a.o),p=L[0];if(!p)return null;const k=pkey(p),w=OBT[k],b=w?[...w]:[5,2,0,0,0];while(b.length<7)b.push(null);(e.r||[]).forEach((v,i)=>v!=null&&(b[i]=v));const o={...(b[6]||{})};for(const q in e.x||{})o[q]=q==='e'&&o.e?{...o.e,...e.x.e}:e.x[q];b[6]=o;return[k,b,CL(p.c)?.n||p.c,p.o,pn(p)]})}"""
def v(x):
    if isinstance(x,bool): return 'true' if x else 'false'
    if x is None: return 'null'
    if isinstance(x,list): return '['+', '.join(map(v,x))+']'
    if isinstance(x,dict): return '{ '+', '.join(k+': '+v(y) for k,y in x.items())+' }'
    if isinstance(x,str): return "'"+x+"'"
    return repr(round(x,3)) if isinstance(x,float) else str(x)
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':700,'height':440}); watch(pg,err); await career(pg,url,'Manchester United')
        js=JS if await pg.evaluate("typeof CL==='function'") else JS.replace("CL(p.c)?.n||p.c","p.c")
        R=await pg.evaluate(js,Q); await b.close()
    srv.shutdown(); f=os.environ['KT']+'/game/src/obtab.js'; s=open(f).read(); nw=0
    for q,r in zip(Q,R):
        if not r: print('нет в базе',q['n']); continue
        k,b,c,o,n=r; line='  '+json.dumps(k,ensure_ascii=False)+': '+v(b)+','
        m=re.search('^  '+re.escape(json.dumps(k,ensure_ascii=False))+': .*$',s,re.M)
        if m: s=s[:m.start()]+line+s[m.end():]
        else:
            i=s.rindex('\n};'); s=s[:i]+'\n'+line+s[i:]; nw+=1
        print(q.get('l'),'→',k,c,o)
    open(f,'w').write(s); print('новых строк',nw); return True
run(main)
