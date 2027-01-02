# лица в матче: чувства по столбцам, игроки по строкам. fc.py клуб чувства W
import sys; src=open('/tmp/joy.py').read(); A=sys.argv[1:]; sys.argv=[sys.argv[0],'1','1','640','5',A[0]]; FE=A[1].split(','); W=int(A[2]) if len(A)>2 else 300; WHO=A[3].split(',') if len(A)>3 else []
i=src.index("async def main():"); exec(compile(src[:i],'j','exec')); import base64
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1000,'height':1000}); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate("()=>{const o=wxOf;window.wxOf=f=>({...o(f),w:'',t:'night'})}"); await pg.evaluate(CLK); await begin(pg,SEED); await pg.evaluate("__run(4000,50,null,1)")
        L=await pg.evaluate("who=>{const S=POLE3.S,m=MV.m,t=m.usr;window.__F=S.figs.filter(f=>f.on&&!f.nosh&&f.k<40&&(who.length?who.some(w=>(f.nm||'').includes(w)):f.team===t)).slice(0,who.length||4);return __F.map(f=>f.nm)}",WHO); print(L)
        for k in range(len(L)):
            for fe in FE:
                u=await pg.evaluate("""async([k,fe])=>{const S=POLE3.S,f=__F[k],c=S.c;S.hdN=6;const h=f.hd||f.h||Object.values(f).find(v=>v&&v.ob&&v.bn);window.__h=h;if(!h)return 'нет головы '+Object.keys(f).join();h.force=fe==='calm'?null:fe;
                 const H=f.wp;const cam=()=>{const i=S.K.bones.indexOf('Bip01_Head')*3,x=f.wp[i],y=f.wp[i+1]+.07,z=f.wp[i+2],a=f.yaw+.35+(f.tw||0)*.8;c.position.set(x+Math.sin(a)*1.5,y+.02,z+Math.cos(a)*1.5);c.fov=17;c.aspect=1;c.updateProjectionMatrix();c.lookAt(x,y,z);S.fd=1.5};
                 const q=S.cn;S.cn='x';for(let i=0;i<14;i++){cam();S.render(.05,true);if(i<4)await new Promise(r=>__rs(r,60))}
                 const o=document.createElement('canvas');o.width=o.height=500;o.getContext('2d').drawImage(S.r.domElement,0,0,500,500);S.cn=q;c.aspect=1;return o.toDataURL('image/jpeg',.9)}""",[k,fe])
                if not u.startswith('data'): print(u); break
                ims.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((W,W),Image.LANCZOS))
        print(err[:3]); await b.close()
    srv.shutdown(); n=len(FE); o=Image.new('RGB',(W*n,W*max(1,(len(ims)+n-1)//n)))
    for i,m in enumerate(ims): o.paste(m,((i%n)*W,(i//n)*W))
    o.save('/tmp/fc.jpg',quality=88); return True
run(main)
