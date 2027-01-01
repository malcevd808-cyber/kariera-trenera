import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *; import base64,os,json,time,io
from PIL import Image,ImageFilter,ImageChops
import numpy as np
OUTD='/tmp/kadry/f/'; os.makedirs(OUTD,exist_ok=True); TAG=sys.argv[1]; WX=json.loads(sys.argv[2]); ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
JS="""()=>{const S=POLE3.S;window.S3=S;window.H=S.figs.filter(f=>f.k<100&&f.team===0&&!f.gk);window.A=S.figs.filter(f=>f.k<100&&f.team===1&&!f.gk);window.GK=S.figs.filter(f=>f.k<100&&f.gk);
const c=S.c;window.SZ0=[S.r.domElement.width,S.r.domElement.height];
window.CLR=()=>{for(const f of S.figs){f._o=f._o||[f.x,f.z,f.yaw];f.x=(f.k%2?1:-1)*(20+f.k%9*3);f.z=60+f.k%5;f.up=null;f.act=null}};
window.PUT=(f,x,z,yaw,o={})=>{f.x=x;f.z=z;f.yaw=yaw;f.up=o.up||null;f.v=o.v||0;f.rg=null;f.act=null;f.uw=o.up?1:0;f.lup=null;if(f.lock)f.lock[0].on=f.lock[1].on=0;if(o.c&&S.K.c[o.c]){const k=S.K.c[o.c];f.act={c:o.c,te:S.now-(o.t||0),t0:S.now-10,free:0,fz:9,sx:1};}if(o.ph!=null)f.ph=o.ph};
window.CAM=(p,t,fov,W,H)=>{S.size(W,H);c.aspect=W/H;c.position.set(...p);c.fov=fov;c.lookAt(...t);c.near=.05;c.far=600;c.updateProjectionMatrix();c.updateMatrixWorld(true)};
window.LAY=(n,f,bg)=>{c.near=n;c.far=f;c.updateProjectionMatrix();c.updateMatrixWorld(true);const T=S.s.background;if(bg!=null){S.s.background=null;S.r.setClearColor(bg,1)}S.render(0,1);const u=S.r.domElement.toDataURL('image/jpeg',.95);S.s.background=T;S.r.setClearColor(0,1);return u};
return Object.keys(S.K.c)}"""
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':560,'height':350}); watch(pg,err); await career(pg,url,'Manchester United')
        await pg.evaluate("""(wx)=>{SET.hn=0;SET.snd=0;SET.lvp=0;SET.tn=0;SET.sf=0;SET.intro=0;SET.mo=0;SET.plw=0;SET.nm=0;SET.rp=0;while(!userFx()||userFx().k==='FR'||userFx().h!==G.u.club){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}
        const f=userFx();const o=wxOf(f);f.wx={...o,...wx};for(const c of [C(f.h),C(f.a)]){c.n=' ';c.ru=' ';c.ab=' ';}KH=4;for(const q of G.pl)if(q)q.n=q.ru=' ';LDG.match(f)}""",WX)
        await pg.wait_for_function("cur().s==='match'&&POLE3.ready&&!LDG.e",timeout=120000); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{MV.paused=false;SET.spd=8}"); await pg.wait_for_timeout(5000); await pg.evaluate("()=>{MV.paused=true}")
        K=await pg.evaluate(JS); print(len(K),' '.join(K))
        im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
        async def shot(name,setup,cam,at,fov,D,W=1200,H=1500,r=(0,16)):
            if ONLY and name not in ONLY: return
            t=time.time(); await pg.evaluate("s=>{CLR();S3.ball.x=0;S3.ball.z=40;S3.ball.y=.11;S3.ball.own=-1;S3.ball.held=null;eval(s)}",setup); await pg.evaluate("a=>CAM(...a)",[cam,at,fov,W,H]); await pg.evaluate("()=>{S3.render(0,1);S3.render(0,1)}")
            # layers from far to near: D = list of distances
            D=[*D,600]; pic=None
            for i in range(len(D)-1,-1,-1):
                n=D[i-1] if i else .05; f=D[i]; rr=r[min(i,len(r)-1)]*W/1200
                if pic is None:
                    pic=im(await pg.evaluate("a=>LAY(...a)",[n,f,None])); pic=pic.filter(ImageFilter.GaussianBlur(rr)) if rr else pic; continue
                K0=np.asarray(im(await pg.evaluate("a=>LAY(...a)",[n,f,0])),dtype=np.float32); K1=np.asarray(im(await pg.evaluate("a=>LAY(...a)",[n,f,0xffffff])),dtype=np.float32)
                al=np.clip(1-(K1-K0).mean(2)/255,0,1); al[al<.06]=0
                a=Image.fromarray((al*255).astype('uint8')); c0=Image.fromarray(np.clip(K0,0,255).astype('uint8'))
                if rr: a=a.filter(ImageFilter.GaussianBlur(rr)); c0=c0.filter(ImageFilter.GaussianBlur(rr))
                q=np.asarray(a,dtype=np.float32)[...,None]/255; pic=Image.fromarray(np.clip(np.asarray(pic,dtype=np.float32)*(1-q)+np.asarray(c0,dtype=np.float32),0,255).astype('uint8'))
            pic.save(OUTD+TAG+'_'+name+'.jpg',quality=94); print(name,round(time.time()-t))
        ns={'shot':shot,'pg':pg}; src='async def go(shot):\n'+''.join('    '+l+'\n' for l in open(__import__('os').environ['KT']+'/tests/pomosh/shots_'+TAG+'.txt').read().splitlines()); exec(src,ns); await ns['go'](shot)
        await b.close()
    srv.shutdown(); print(err[:3]); return True
run(main)
