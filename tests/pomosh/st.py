import base64,io,os,sys
OLD=os.environ.get('OLDH','0')
__import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from PIL import Image,ImageDraw
from lib import *
IDS=sys.argv[1].split(','); OUTF=sys.argv[2]; SZ=int(sys.argv[3]) if len(sys.argv)>3 else 300
async def main():
    srv,url=serve(); err=[]; R=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':600,'height':600}); watch(pg,err); await career(pg,url,'Tottenham Hotspur')
        await pg.evaluate(CLOCK)
        await pg.evaluate("()=>{SET.hn=0;prWall=async()=>{const k=document.createElement('canvas');k.width=k.height=8;const x=k.getContext('2d');x.fillStyle='#2a3036';x.fillRect(0,0,8,8);return k};uc().c1='#2a3036';uc().c2='#10151d';SET.look='Own_Male_01';prS();ACT.prNew()}")
        await until(pg,'PRS.S&&PRS.me&&PRS.intro')
        for _ in range(260):
            await pg.evaluate('()=>__step(50)')
            if await pg.evaluate('!!(PRS.nx||PRS.ans)&&!PRS.me.path'): break
        for id in IDS:
            try:
                await pg.evaluate("async id=>{const OLDH="+OLD+";const S=PRS.S;if(window.MM)MM.g.visible=false;if(OLDH){window.obL0=window.obL0||obLyud;obLyud=()=>null}const p=S.add(id,1,0);let m=null;p.then(x=>m=x);for(let i=0;i<4000&&!m;i++){await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});if(i%20===0)await __step(16)}window.MM=await p;const q=PRS.me;MM.at(q.g.position.x,q.g.position.z,q.g.rotation.y,1);const C=Object.keys(S.K.c),f=/Female/.test(id)?'f':'m',cl=C.find(k=>k.startsWith(f+'_')&&/idle_neutral/.test(k))||C.find(k=>k.startsWith(f+'_')&&/idle/.test(k))||C.find(k=>/idle/.test(k));MM.play(cl,{});MM.mood=.4;MM.lk=S.c.position.clone();MM.lw=1;window.CLN=cl;MM.g.visible=true;S.men.forEach(x=>{if(x!==MM)x.g.visible=false})}",id)
                for _ in range(24): await pg.evaluate('()=>__step(50)')
                u=await pg.evaluate("sz=>{const S=PRS.S,m=MM;S.men.forEach(x=>{x.g.visible=x===m});S.r.setPixelRatio(1);S.r.setSize(sz,sz,false);S.c.aspect=1;S.c.updateProjectionMatrix();const h=m.head(m.g.position.clone()),[y,p]=S.aim(h);S.view(y,p-.012,7.4,1);for(let i=0;i<3;i++)S.render(.016);return S.r.domElement.toDataURL('image/png')}",SZ)
                print(id,await pg.evaluate('CLN'),end='; ') if len(R)<2 else 0; R.append((id,Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')))
            except Exception as e: print(id,str(e)[:200])
        await b.close()
    srv.shutdown(); print(err[:3],len(R))
    if OUTF.endswith('/'):
        os.makedirs(OUTF,exist_ok=True)
        for id,m in R: m.save(OUTF+id+'.png')
    else:
        S=Image.new('RGB',(SZ*6,(SZ+14)*((len(R)+5)//6))); d=ImageDraw.Draw(S)
        for i,(id,m) in enumerate(R): S.paste(m,(i%6*SZ,i//6*(SZ+14)+14)); d.text((i%6*SZ+3,i//6*(SZ+14)+1),id,fill='#fff')
        S.save(OUTF,quality=88)
    return True
run(main)
