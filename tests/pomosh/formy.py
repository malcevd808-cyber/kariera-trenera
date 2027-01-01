# лист футболок на людях: formy.py выход.jpg размер "клуб1,клуб2" ; COLS ; KITS=0,1,2
import sys, os, base64, io, json
os.environ.setdefault('KT', os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path.insert(0, os.environ['KT'] + '/tests')
from lib import *; from PIL import Image, ImageDraw
OUTF=sys.argv[1]; SZ=int(sys.argv[2]); NM=sys.argv[3].split(','); C_=int(os.environ.get('COLS','6')); KI=[int(v) for v in os.environ.get('KITS','0,1,2').split(',')]
JS="""async ([NM,SZ,KI,VW,PRE])=>{const R=[];if(PRE)eval(PRE);const S=await OBH.studio(),K=await OB.kit();await kitBase();
 for(const n of NM){const c=G.clubs.find(c=>c.n===n);if(!c){R.push([n,'']);continue}const p=c.sq.map(P).filter(p=>p.pos[0]!=='GK').sort((a,b)=>b.o-a.o)[n.length%4];
  for(const i of KI){const b=obModel(p,obOf(p)),k=fmKits(c)[i];const kit={key:'f'+c.i+i,cv:()=>{const q=obSheet(b.sk,k,{no:'',nm:'',z:1,fo:.3,nt:1,ge:obGear(b,{cap:0})||undefined});if(c.ab)drawBadge(q.getContext('2d'),c,568,615,44);return q}};
   const V0={...BUV[VW||'h'],z:1024};if((VW||'h')==='h'){V0.t-=V0.h*.24;V0.x+=V0.w*.06;V0.w*=.88;V0.h*=.88}
   const H=Math.round(SZ*V0.h/V0.w),f=await S.bust(K,b,kit,V0,SZ,H),cv=document.createElement('canvas');cv.width=SZ;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#8b9097';x.fillRect(0,0,SZ,H);x.drawImage(f,0,0,SZ,H);R.push([n+' '+i+' '+k.z+' '+k.co,cv.toDataURL('image/jpeg',.9)])}}
 return R}"""
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':700,'height':440}); pg.set_default_timeout(0); watch(pg,err); await career(pg,url,'Manchester United')
        await pg.evaluate("()=>{SET.hn=0;SET.lvp=0;NAV=[{s:'hub',a:{t:'main'}},{s:'set',a:{}}];render()}"); await pg.wait_for_timeout(2500)
        R=await pg.evaluate(JS,[NM,SZ,KI,os.environ.get('VW',''),os.environ.get('PRE','')]); await b.close()
    srv.shutdown(); I=[(n,Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))) for n,u in R if u]; H=I[0][1].size[1]
    S=Image.new('RGB',(SZ*C_,(H+14)*((len(I)+C_-1)//C_))); d=ImageDraw.Draw(S)
    for i,(n,m) in enumerate(I): S.paste(m,(i%C_*SZ,i//C_*(H+14)+14)); d.text((i%C_*SZ+3,i//C_*(H+14)+1),n,fill='#fff')
    S.save(OUTF,quality=90); print(err[:4],[n for n,u in R if not u]); return True
run(main)
