import sys; src=open('/tmp/joy.py').read(); A=sys.argv[1:]; sys.argv=[sys.argv[0],'1','1','640','5',A[0]]; i=src.index("async def main():"); exec(compile(src[:i],'j','exec')); import base64
async def main():
    srv,url=serve(); err=[]; ims=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT); await pg.evaluate("w=>{const o=wxOf;window.wxOf=f=>({...o(f),w:'',t:w})}",A[1]); await pg.evaluate(CLK); await begin(pg,SEED); await pg.evaluate("__run(4000,50,null,1)")
        for P_,T_,f,J in [([-40,3.2,-24],[-58,3.0,-30],34,0),([-50.5,3.3,-41],[-52,3.15,-46],26,1),([30,2.2,0],[58,3,-6],30,0),([0,2,-20],[6,4.4,-48],40,1)]:
            u=await pg.evaluate("""async([P,T,f,J])=>{const S=POLE3.S,c=S.c;c.position.set(...P);c.fov=f;c.aspect=1.6;c.updateProjectionMatrix();c.lookAt(...T);S.fd=99;const k=S.cn;S.cn='x';S.cheer[0]=S.cheer[1]=J;for(let i=0;i<25;i++){S.cheer[0]=J;S.render(.06,true)}S.cn=k;return [S.r.domElement.toDataURL('image/jpeg',.92),S.fn&&S.fn.g.instanceCount,S.r.info.render.triangles]}""",[P_,T_,f,J]); print(u[1:]); ims.append(Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).resize((960,600)))
        print(await pg.evaluate("()=>{const g=POLE3.S.fn.g,b=g.attributes.aB.array,p=g.attributes.aP.array;let y0=1e9,y1=-1e9,z=-1e9,nose=0;for(let i=0;i<p.length;i++){if(p[i]>0||Math.abs(b[i*3])>11||b[i*3+1]<140)continue;const y=b[i*3+1];y0=Math.min(y0,y);y1=Math.max(y1,y);if(b[i*3+2]>z){z=b[i*3+2];nose=y}}return {y0,y1,z,nose}}"));
        print(err[:4]); await b.close()
    srv.shutdown(); o=Image.new('RGB',(1920,1200))
    for i,m in enumerate(ims): o.paste(m,((i%2)*960,(i//2)*600))
    o.save('/tmp/fn.jpg',quality=88); return True
run(main)
