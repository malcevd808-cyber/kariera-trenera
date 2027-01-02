# игрок со всех сторон: имя, файл. PRE= js до съёмки (поля облика: b), WWW= папка игры
import sys, os, base64, io
sys.path.insert(0, '/home/claude/igra/coach-career/tests')
from lib import *; from PIL import Image
JS = """async ([n, pre, kitc, W]) => {
  const norm = s => s.normalize('NFD').replace(/[^a-zA-Z ]/g, '').toLowerCase(), R = [];
  const S = await OBH.studio(), K = await OB.kit(); await kitBase();
  const p = G.pl.filter(p => p && p.c != null && norm(pn(p)).includes(norm(n)) ).sort((a, b) => b.o - a.o)[0];
  let c = uKc(p); if (kitc) c = Object.values(G.clubs).find(x => x.n === kitc); const o = uHo(p, 0), b = obModel(p, obOf(p)), k = obKitOf(c, o); eval(pre || '');
  const kit = { key: 'kr' + p.id + Math.random(), cv: () => { const q = obSheet(b.sk, k, { no: 7, nm: 'Ronaldo', z: 2, fo: 0.3, nt: 1, ge: obGear(b, { cap: 0 }) || undefined }); return q; } };
  const of = S.frame, oh = S.head; S.head = (K, o, z, V, bk) => oh.call(S, K, o, z, V, 1);
  S.frame = (m, V, w, h, y, d, st) => of.call(S, m, V, w, h, 0, d, () => { st && st(); m.g.rotation.y += window.__yaw; m.g.updateMatrixWorld(true); });
  for (const [V, L, w, h] of [[{ v: 'calm', x: -0.5, t: 1.98, w: 1.0, h: 2.05 }, [0, .8, 1.57, 2.4, 3.14, 4.7], W, Math.round(W * 2.05)], [{ v: 'calm', x: -0.19, t: 1.97, w: 0.38, h: 0.44 }, [0, .65, 1.45, 3.14, -1.45, -.65], W, Math.round(W * 1.158)]])
    for (const y of L) { window.__yaw = y; const f = await S.bust(K, b, kit, { ...V, z: 1024 }, w, h), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), g = x.createRadialGradient(w / 2, h * .4, 0, w / 2, h * .4, h * .7); g.addColorStop(0, '#59626e'); g.addColorStop(1, '#23272e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(f, 0, 0, w, h); R.push(cv.toDataURL('image/png')); }
  S.frame = of; S.head = oh; return [pn(p), c.n, JSON.stringify(b).slice(0, 900), R] }"""
async def main():
    srv, url = serve(); err = []; W = int(os.environ.get('W', '420'))
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(viewport={'width': 700, 'height': 440}); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, 'Arsenal')
        await pg.evaluate("()=>{SET.hn=0;SET.lvp=0}")
        R = await pg.evaluate(JS, [sys.argv[1], os.environ.get('PRE', ''), os.environ.get('KITC', ''), W]); await b.close()
    srv.shutdown(); print(R[0], R[1], R[2], err[:3]); I = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in R[3]]
    for s, L in (('rost', I[:6]), ('lico', I[6:])):
        n = 6 if s == 'rost' else 3; w, h = L[0].size; o = Image.new('RGB', (w * n, h * (len(L) // n))); [o.paste(m, (i % n * w, i // n * h)) for i, m in enumerate(L)]; o.save(f'{sys.argv[2]}_{s}.jpg', quality=92); print(o.size)
    return True
run(main)
