import sys,os; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *
from PIL import Image
# снимки планшета крупно: строки JS из stdin, лист /tmp/one.jpg по два в ряд
async def main():
    srv,url=serve(); F=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=PHONE if os.environ.get('PH') else TABLET); err=[]; watch(pg,err); await career(pg,url,os.environ.get('CLUB','Manchester United'))
        await pg.evaluate("async()=>{SET.dy=0;for(let i=0;i<%s;i++){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}home()}"%os.environ.get('DAYS','60'))
        for i,j in enumerate([x for x in sys.stdin.read().split('\n') if x.strip()]):
            try: r=await pg.evaluate("async()=>{const w=t=>new Promise(r=>setTimeout(r,t));%s}"%j)
            except Exception as e: r='СБОЙ '+str(e)[:300]
            if r: print(i,r)
            await pg.wait_for_timeout(300); f=f'/tmp/_o{i}.jpg'; await pg.screenshot(path=f,type='jpeg',quality=90); F.append(f)
        if err: print(err[:6])
        await b.close()
    srv.shutdown(); I=[Image.open(f) for f in F]; w=1000 if len(I)>1 else 1280; h=int(w*I[0].height/I[0].width); n=2 if len(I)>1 else 1
    S=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)))
    for i,m in enumerate(I): S.paste(m.resize((w,h),Image.LANCZOS),(i%n*w,i//n*h))
    S.save('/tmp/one.jpg',quality=85); return True
run(main)
