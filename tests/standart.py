"""Стандарты: расчёт, страница, занятие на поле; кнопка «Дальше» только на главном; пресс-конференция проходится нажатиями до конца.
python3 tests/standart.py schet   сколько голов дают стандарты (матчи движком)
python3 tests/standart.py ekran   страница и занятие
python3 tests/standart.py knopka  кнопка «Дальше» и пресса"""
import os, sys
from lib import *

ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
D_ = os.path.join(OUT, 'standart'); os.makedirs(D_, exist_ok=True)

# матчи движком: наша расстановка против обычной игры
SIM = """async([n,mode])=>{const c=uc(),o=G.clubs.filter(x=>x.lg===c.lg&&x.i!==c.i).sort((a,b)=>Math.abs(a.r-c.r)-Math.abs(b.r-c.r)).slice(0,6),R={m:0,g:0,ga:0,sp:0,spa:0,co:0,coa:0,bad:0};
G.u.sd=null;if(mode.ck){for(const k of ['ck','fk','sh'])sdMake(k).k=mode.k;const d=G.u.sd;if(mode.ck!=='c'){d.ck.t=SDV[mode.ck][1].slice();d.ck.s=sdCp(SDV[mode.ck][2])}if(mode.sh)d.sh.m=mode.sh}if(mode.dc){sdMake('dc').k=mode.k;sdMake('dw').k=mode.k}fixTac();
for(let i=0;i<n;i++){const p=o[i%o.length],h=i%2,f={id:'t'+i,k:'FR',d:G.d,h:h?c.i:p.i,a:h?p.i:c.i,r:0},T=[tacOf(f.h),tacOf(f.a)].map(t=>JSON.parse(JSON.stringify(t))),u=h?0:1,m=new Match(f,T,{user:-1,auto:1,len:MTD});let g=0;while(!m.over&&g++<40000){m.step(1/20);if(m.brk)m.next();for(const a of m.dead&&m.dead.pos&&m.dead.pos.values?m.dead.pos.values():[])if(!(a[0]>-1&&a[0]<106&&a[1]>-1&&a[1]<69))R.bad++}if(!m.over)m.fin();
R.m++;R.g+=m.s[u];R.ga+=m.s[1-u];R.co+=m.st.co[u];R.coa+=m.st.co[1-u];for(const e of m.ev)if(e.t==='g'&&e.sp)R[e.i===u?'sp':'spa']++;if(i%4===3)await new Promise(r=>setTimeout(r,0))}for(const k of ['g','ga','sp','spa','co','coa'])R[k]=+(R[k]/R.m).toFixed(2);return R}"""

PAGE = """()=>{const E=[],W=innerWidth,H=innerHeight,B=document.querySelector('#sdB').getBoundingClientRect();if(B.width<W*.4||B.height<H*.4)E.push('поле маленькое '+Math.round(B.width)+'x'+Math.round(B.height));
const T=[...document.querySelectorAll('#sdM .sd-p')],C=T.map(e=>{const r=(e.querySelector('.fc')||e).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]});if(!T.length)E.push('нет игроков');for(const c of C)if(c[0]<0||c[0]>W||c[1]<0||c[1]>H)E.push('игрок за экраном');
for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const d=Math.hypot(C[i][0]-C[j][0],C[i][1]-C[j][1]);if(d<C[i][2]*.55&&SDU.k!=='dw')E.push('игроки друг на друге '+T[i].textContent+' '+T[j].textContent+' '+Math.round(d))}
for(const e of document.querySelectorAll('.sd-r button')){const r=e.getBoundingClientRect();if(r.height<(W<900?36:43))E.push('мелкая кнопка '+e.textContent.slice(0,18)+' '+Math.round(r.height));if(r.right>W+1)E.push('за краем '+e.textContent.slice(0,18))}
if(/undefined|NaN/.test(document.querySelector('#app').innerText))E.push('мусор в тексте');return E}"""


async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        if ONLY in ('', 'schet'):
            err = []; pg = await b.new_page(viewport=TABLET); watch(pg, err); await career(pg, url, 'Newcastle United'); n = int(sys.argv[2]) if len(sys.argv) > 2 else 60
            R = {}
            for nm, m in (('как раньше', {}), ('только начали', {'ck': 'c', 'k': .3}), ('разучено', {'ck': 'c', 'k': 1}), ('ближняя', {'ck': 'n', 'k': .6}), ('дальняя', {'ck': 'f', 'k': .6}), ('коротко', {'ck': 's', 'k': .6}), ('под удар', {'ck': 'e', 'k': .6, 'sh': 'rz'}), ('защита', {'dc': 1, 'k': 1})):
                R[nm] = await pg.evaluate(SIM, [n, m]); print(f"    {nm:14} голы {R[nm]['g']}:{R[nm]['ga']}  со стандартов {R[nm]['sp']}:{R[nm]['spa']}  угловые {R[nm]['co']}:{R[nm]['coa']}")
                if R[nm]['bad']: err.append(nm + ': место за полем')
            if R['разучено']['sp'] > 1.3: err.append('слишком много голов со стандартов')
            ok &= report('расчёт стандартов', err); await pg.close()
        if ONLY in ('', 'ekran'):
            for name, vp in (('планшет', TABLET), ('телефон', PHONE)):
                err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'Manchester United')
                await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.dy=0;SET.m3=0;for(let i=0;i<34;i++){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}home('team')}")
                for k in ('ck', 'fk', 'sh', 'dc', 'dw'):
                    await pg.evaluate("k=>{NAV=[{s:'hub',a:{t:'main'}},{s:'sdt',a:{}}];ACT.sdK(k)}", k); await pg.wait_for_timeout(1800)
                    err += [f'{k}: {x}' for x in await pg.evaluate(PAGE)]; await pg.screenshot(path=os.path.join(D_, f'{name}_{k}.jpg'), type='jpeg', quality=85)
                # перетащить, выбрать игрока, изменить место подачи
                await pg.evaluate("()=>{G.u.sd=null;ACT.sdK('ck')}"); await pg.wait_for_timeout(500)
                async def drag(s, dx, dy):
                    q = await pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+Math.min(18,r.height/2)]}", s)
                    await pg.mouse.move(*q); await pg.mouse.down(); await pg.mouse.move(q[0] + dx / 2, q[1] + dy / 2); await pg.mouse.move(q[0] + dx, q[1] + dy); await pg.mouse.up(); await pg.wait_for_timeout(250)
                await drag('[data-sd="7"]', -vp['width'] * .12, 0); s = await pg.evaluate("()=>{const d=G.u.sd&&G.u.sd.ck;return d&&[d.s[7][1],d.s[7][2],d.k]}")
                if not s or s[0] > 2 or not s[1]: err.append(f'игрок не перетащился: {s}')
                await drag('.sd-g em', -vp['width'] * .05, 0)
                if await pg.evaluate("sdKind(G.u.sd.ck.t)!==2"): err.append('место подачи не сдвинулось')
                await pg.evaluate("()=>{sdPick(0)}"); await pg.wait_for_timeout(300); await pg.evaluate("()=>{document.querySelectorAll('.modal [data-a^=\"uCh\"]')[2].click()}"); await pg.wait_for_timeout(300)
                if not await pg.evaluate("G.u.sd.ck.s[0][2]&&new Set(G.u.sd.ck.s.map(s=>s[2]).filter(Boolean)).size===G.u.sd.ck.s.filter(s=>s[2]).length"): err.append('игрок не выбран или стоит дважды')
                # расстановка остаётся после матчей и сохранения, а разученное растёт само
                r = await pg.evaluate("""async()=>{const q=JSON.stringify(G.u.sd.ck.s),k=G.u.sd.ck.k;for(let i=0;i<25;i++){const f=userFx();if(f)simAuto(f);G.u.conf=80;endDay();G.cer=null}await saveGame(3);await loadGame(3);fixTac();const d=G.u.sd;return[JSON.stringify(d.ck.s)===q,+k.toFixed(2),+d.ck.k.toFixed(2),G.u.tac.ck,sdKind(d.ck.t),JSON.stringify(G.u.sdg)]}"""); print('   ', name, r)
                if not r[0]: err.append('расстановка изменилась сама')
                if r[2] <= r[1]: err.append('разученное не растёт')
                if r[3] != r[4]: err.append('тактика не знает о расстановке')
                # занятие до конца, карьера после него та же
                q = await pg.evaluate("async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),snap=()=>JSON.stringify([G.d,G.fx.length,uc().sq.map(i=>[P(i).s,P(i).mor,P(i).inj]),G.u.tac.xi,G.u.conf]),a=snap(),sp=SET.spd;SDU.k='ck';NAV=[{s:'hub',a:{t:'main'}},{s:'sdt',a:{}}];render();await w(300);ACT.sdGo();await w(900);if(cur().s!=='match'||!$('#sdH'))return 'занятие не началось';SET.spd=4;let n=0;const go=MV.m.step;while(SDR.st!=='end'&&n++<60000){MV.m.step(1/30);if(n%400===0)await w(0)}await w(400);const t=$('#ov').innerText;if(!/Забили \\d из 8/.test(t))return 'нет итога: '+t.slice(0,80)+' '+SDR.st+SDR.n;window.__t=t.replace(/\\n/g,' ');ACT.sdEnd();await w(300);if(cur().s!=='sdt')return 'не вернулись: '+cur().s;if(SDR.on||MV.m)return 'матч занятия остался';if(SET.spd!==sp)return 'скорость не вернулась';if(snap()!==a)return 'занятие изменило карьеру';return ''}")
                if q: err.append(q)
                print('    итог занятия:', await pg.evaluate("window.__t"))
                for k in ('fk', 'sh', 'dc', 'dw'):
                    q = await pg.evaluate("async k=>{const w=t=>new Promise(r=>setTimeout(r,t));sdStart(k);await w(500);let n=0;while(SDR.st!=='end'&&n++<60000){MV.m.step(1/30);if(n%400===0)await w(0)}await w(300);const t=SDR.n+' '+SDR.ok+' '+SDR.sh;ACT.sdEnd();await w(200);return t}", k); print('   ', k, 'подач, голов, ударов:', q)
                    if not q.startswith('8'): err.append(k + ': занятие не закончилось')
                ok &= report('стандарты, ' + name, err); await pg.close()
        if ONLY in ('', 'knopka'):
            for name, vp, vw in (('планшет', TABLET, 1), ('телефон', PHONE, 1), ('классика', TABLET, 0)):
                err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'RB Leipzig')
                r = await pg.evaluate("async vw=>{const w=t=>new Promise(r=>setTimeout(r,t)),E=[];SET.vw=vw;applyTheme();SET.hn=0;SET.snd=0;SET.dy=0;G.pst&&(G.pst.x=0);for(let i=0;i<14;i++){const f=userFx();if(f)simAuto(f);endDay();G.cer=null}home();await w(200);if(!$('.kr-g')&&!psAsk())E.push('на главном нет кнопки времени');for(const s in KRS)KRS[s].L.forEach((p,i)=>{if(s==='main'&&!i)return;ACT.kr(s,i);if($('.kr-g'))E.push('кнопка «Дальше» на странице '+p[1])});return E}", vw); err += r
                await pg.evaluate("()=>{home('klu')}"); await pg.wait_for_timeout(500); await pg.screenshot(path=os.path.join(D_, f'knopka_{name}.jpg'), type='jpeg', quality=85)
                # пресс-конференция настоящими нажатиями: представление, до матча
                await pg.evaluate("()=>{SET.p3=0;SET.look='Male_Adult_08';home()}")
                for w, js in (('представление', "()=>{prS();ACT.prNew()}"), ('до матча', "()=>{while(!userFx()){endDay();G.cer=null}home();go('pre');ACT.pressPre()}")):
                    await pg.evaluate(js); n = 0; await pg.wait_for_timeout(400)
                    while await pg.evaluate("cur().s==='press'") and n < 40:
                        for s in ('[data-a="prEnd"]', '[data-a="prN"]', '[data-a="prA:0"]'):
                            e = await pg.query_selector(s)
                            if e: await e.click(); break
                        else: await pg.mouse.click(vp['width'] * .3, vp['height'] * .45)
                        n += 1; await pg.wait_for_timeout(450)
                    if n >= 40: err.append(f'{w}: пресс-конференция не заканчивается, вопрос ' + str(await pg.evaluate("cur().a.i")))
                    else: print('   ', name, w, 'нажатий', n)
                ok &= report('кнопка «Дальше» и пресса, ' + name, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
