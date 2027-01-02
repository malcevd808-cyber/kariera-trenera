# лента движения: камера рядом с игроком, кадры через dt. beg.py клуб зерно действие|run dt кадров
import sys; src=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/joy.py').read(); A=sys.argv[1:]; sys.argv=[sys.argv[0],'1','1','640',A[1],A[0]]
i=src.index("async def main():"); exec(compile(src[:i],'j','exec')); ACTN=A[2]; DT=float(A[3]); N=int(A[4]); SIDE=float(A[5]) if len(A)>5 else 90
import base64
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1280,'height':800}); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate(CLK); await begin(pg,SEED); await pg.evaluate("async()=>{await __run(9000,50,null,1)}")
        for nm in ACTN.split(','):
            r=await pg.evaluate("""async a=>{const S=POLE3.S;let n=0,f=null;const seen={};window.__y=undefined;const ok=f=>{if(f.act)seen[f.act.c]=(seen[f.act.c]||0)+1;const v=Math.hypot(f.vx||0,f.vz||0);return !f.on||f.nosh||f.k>99?0:a==='run'?v>5.5&&!f.act&&!f.gk:a==='walk'?v>.6&&v<1.8&&!f.act:a==='jog'?v>2.3&&v<3.8&&!f.act:a==='idle'?v<.1&&!f.act&&!f.gk:f.act&&f.act.c.startsWith(a)&&S.now<f.act.te};
          while(!f&&n++<900){if(MV.paused&&MV.ov)MV.resume();if(MV.m.brk){ACT.mvN();MV.paused=false}await __run(40,40,null,1);f=S.figs.find(ok)} window.__f=f;return [a,n,f&&f.k,JSON.stringify(seen),f&&f.act&&JSON.stringify(f.act).slice(0,160)]}""",nm); print(r)
            if r[2] is None: continue
            for k in range(N):
                u=await pg.evaluate("""async([dt,side])=>{await __step(dt*1000);const S=POLE3.S,c=S.c,f=__f,y=(window.__y=window.__y??f.yaw)+side*Math.PI/180,T=[f.x,1,f.z];c.position.set(f.x+Math.sin(y)*7,1.7,f.z+Math.cos(y)*7);c.fov=20;c.aspect=.8;c.updateProjectionMatrix();c.lookAt(...T);S.fd=99;const k=S.cn;S.cn='x';S.render(0,false);const q=S.r.domElement,o=document.createElement('canvas');o.width=320;o.height=400;o.getContext('2d').drawImage(q,0,0,320,400);S.cn=k;c.aspect=1.6;c.updateProjectionMatrix();return [o.toDataURL('image/jpeg',.9),Math.hypot(f.vx,f.vz).toFixed(1)]}""",[DT,SIDE])
                ims.append(Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))))
        print(err[:3]); await b.close()
    srv.shutdown(); C=max(6,min(8,N)); o=Image.new('RGB',(320*C,400*((len(ims)+C-1)//C)))
    for i,m in enumerate(ims): o.paste(m,((i%C)*320,(i//C)*400))
    o.save('/tmp/beg.jpg',quality=88); return True
run(main)
