import sys; __import__('os').environ.setdefault('KT',__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))));sys.path.insert(0,__import__('os').environ['KT']+'/tests')
from lib import *
async def main():
    srv,url=serve(); E=[]
    async with async_playwright() as p:
        b=await browser(p); pg=await b.new_page(viewport=TABLET); pg.on('pageerror',lambda e:E.append(str(e)[:300])); pg.on('console',lambda m:E.append(m.text[:200]) if m.type=='error' else 0)
        await pg.goto(url); await pg.wait_for_timeout(4000); print(E[:6]); await b.close()
    srv.shutdown(); return True
run(main)
