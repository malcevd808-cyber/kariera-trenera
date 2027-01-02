# полный кадр матча: камера телевизора и несколько свободных ракурсов
import sys; src=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/joy.py').read(); sys.argv=[sys.argv[0],'1','1','640',sys.argv[2] if len(sys.argv)>2 else '5',sys.argv[1] if len(sys.argv)>1 else 'Real Madrid']+sys.argv[3:]
i=src.index("async def main():"); exec(compile(src[:i],'j','exec'))
MIN=int(sys.argv[6]) if len(sys.argv)>6 else 9000; WX=sys.argv[7] if len(sys.argv)>7 else ''
async def main():
    srv,url=serve(); err=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport={'width':1600,'height':1000}); watch(pg,err); await career(pg,url,CLUB); await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0}"); await pg.evaluate(NEXT)
        if WX: await pg.evaluate("w=>{const o=wxOf;window.wxOf=f=>({...o(f),w:w.split(':')[1]||'',t:w.split(':')[0]});}",WX)
        await pg.evaluate(CLK); await begin(pg,SEED); await pg.evaluate("async n=>{await __run(n,50,null,1);await __step(20)}",MIN)
        print(await pg.evaluate("JSON.stringify(wxOf(userFx()))+POLE3.err"),err[:3])
        im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save('/tmp/fa.jpg',quality=90)
        V=[[[0,26,58],[0,4,-30],48],[[-20,3,30],[10,2,-20],40]]
        for k,(P_,T_,f) in enumerate(V):
            u=await pg.evaluate("""([P,T,f])=>{const S=POLE3.S,c=S.c;c.position.set(...P);c.fov=f;c.updateProjectionMatrix();c.lookAt(...T);S.fd=99;const k=S.cn;S.cn='x';S.render(0,false);const u=S.r.domElement.toDataURL('image/jpeg',.9);S.cn=k;return u}""",[P_,T_,f]); import base64; open(f'/tmp/f{"bc"[k]}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        await b.close()
    srv.shutdown(); return True
run(main)
