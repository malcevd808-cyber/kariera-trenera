import sys,os; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *
from PIL import Image,ImageDraw
# лист многих экранов: имя=код JS построчно из stdin; OUTN, COLS, W
async def main():
    srv,url=serve(); F=[]; C=int(os.environ.get('COLS','3')); W=int(os.environ.get('W','660'))
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=PHONE if os.environ.get('PH') else TABLET); err=[]; watch(pg,err); await career(pg,url,os.environ.get('CLUB','Manchester United'))
        await pg.evaluate("async()=>{SET.dy=0;SET.hn=0;SET.snd=0;SET.lvp=0;for(let i=0;i<%s;i++){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}G.gv&&(G.gv.sh=[]);home();document.querySelector('.zd-v')?.remove()}"%os.environ.get('DAYS','75'))
        for i,j in enumerate([x for x in sys.stdin.read().split('\n') if x.strip()]):
            n,_,k=j.partition('=')
            try: r=await pg.evaluate("async()=>{const w=t=>new Promise(r=>setTimeout(r,t));NAV=[{s:'hub',a:{t:'main'}}];%s;await w(%s);document.querySelector('.zd-v')?.remove()}"%(k,os.environ.get('MS','2600')))
            except Exception as e: r='СБОЙ '+str(e)[:160]; print(n,r)
            f=f'/tmp/_s{i}.jpg'; await pg.screenshot(path=f,type='jpeg',quality=90); F.append((n,f))
        if err: print(err[:4])
        await b.close()
    srv.shutdown(); I=[(n,Image.open(f)) for n,f in F]; h=int(W*I[0][1].height/I[0][1].width)
    S=Image.new('RGB',(W*C,(h+18)*((len(I)+C-1)//C))); d=ImageDraw.Draw(S)
    for i,(n,m) in enumerate(I): S.paste(m.resize((W,h),Image.LANCZOS),(i%C*W,i//C*(h+18)+18)); d.text((i%C*W+4,i//C*(h+18)+3),n,fill='#fff')
    S.save(os.environ.get('OUTN','/tmp/sv.jpg'),quality=84); return True
run(main)
