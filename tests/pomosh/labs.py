# проба обликов: lab.py файл.json выход.jpg размер. Запись: {"n":"имя","x":{мелочи},"r":[кожа,причёска,цвет,борода,сложение],"l":"подпись"}
import sys, os, base64, io, json, time
os.environ.setdefault('WWW','/tmp/d6'); os.environ.setdefault('KT', '/home/claude/igra/coach-career'); sys.path.insert(0, os.environ['KT'] + '/tests')
from lib import *; from PIL import Image, ImageDraw
T0=time.time()
Q = json.load(open(sys.argv[1])); OUTF = sys.argv[2]; SZ = int(sys.argv[3]); C = int(os.environ.get('COLS', '4'))
JS = """async ([Q, SZ, pre, FC]) => {
  const R = []; const norm = s => s.normalize('NFD').replace(/[^a-zA-Z ]/g, '').toLowerCase();
  const S = await OBH.studio(), K = await OB.kit(); await kitBase(); eval(pre || '');
  for (const e of Q) { const L = /^#/.test(e.n) ? [P(+e.n.slice(1))] : G.pl.filter(p => p && p.c != null && norm(pn(p)).includes(norm(e.n))).sort((a, b) => b.o - a.o), p = L[0]; if (!p) { R.push([e.n, '']); continue; }
    eval(e.p||'');const k0 = pkey(p), w = OBT[k0];
    if (e.x || e.r) { const b = w ? [...w] : [5,2,0,0,0]; while (b.length < 7) b.push(null); (e.r || []).forEach((v, i) => v != null && (b[i] = v)); if (e.x) { const o = {...(b[6]||{})}; for (const q in e.x) o[q] = q === 'e' && o.e ? {...o.e, ...e.x.e} : e.x[q]; b[6] = o; } OBT[k0] = b; }
    const c = uKc(p), o = uHo(p, 0), b = obModel(p, obOf(p)), k = fmFill({ c: '#8A929C', z: 's', co: 'r', cc: '#5E6670', sh: '#8A929C', so: '#8A929C', fx: 0 });
    if (w) OBT[k0] = w; else delete OBT[k0];
    const kit = { key: 'lv' + p.id + (e.l||''), cv: () => { const q = obSheet(b.sk, k, { no: '', nm: '', z: 1, fo: 0.3, nt: 1, ge: obGear(b, { cap: 0 }) || undefined }); if (0) drawBadge(q.getContext('2d'), c, 568, 615, 44); return q; } };
    window.__L=(e.l||pn(p));const V0 = { ...BUV[window.VW || 'h'], z: 1024 }; if (FC) { const z = FC; V0.x = V0.x + V0.w * (1 - z) / 2; V0.t = V0.t - V0.h * (window.DY||0.10); V0.w *= z; V0.h *= z; }
    const HH = V0.w > 0.7 ? Math.round(SZ * V0.h / V0.w) : SZ, f = await S.bust(K, b, kit, V0, SZ, HH), cv = document.createElement('canvas'); cv.width = SZ; cv.height = SZ; const x = cv.getContext('2d'); x.fillStyle = window.BGC || '#2a2d33'; x.fillRect(0, 0, SZ, SZ); x.drawImage(f, (SZ - SZ * SZ / HH) / 2, 0, SZ * SZ / HH, SZ); R.push([e.l || pn(p), cv.toDataURL('image/jpeg', 0.93)]); }
  return R }"""
async def main():
    srv, url = serve(); err = []
    async with async_playwright() as p:
        b = await browser(p); pg = await b.new_page(viewport={'width': 700, 'height': 440}); pg.set_default_timeout(0); watch(pg, err); await career(pg, url, os.environ.get('CLUB', 'Manchester United'))
        await pg.evaluate("()=>{SET.hn=0;SET.lvp=0;NAV=[{s:'hub',a:{t:'main'}},{s:'set',a:{}}];render()}")
        await pg.wait_for_timeout(7000); R = await pg.evaluate(JS, [Q, SZ, os.environ.get('PRE', ''), float(os.environ.get('FC', '0'))]); await b.close()
    srv.shutdown(); I = [(n, Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))) for n, u in R if u]
    S = Image.new('RGB', (SZ * C, (SZ + 16) * ((len(I) + C - 1) // C))); d = ImageDraw.Draw(S)
    for i, (n, m) in enumerate(I): S.paste(m, (i % C * SZ, i // C * (SZ + 16) + 16)); d.text((i % C * SZ + 4, i // C * (SZ + 16) + 2), n, fill='#fff')
    S.save(OUTF, quality=90); print(err[:4], [n for n, u in R if not u], round(time.time()-T0)); return True
run(main)
