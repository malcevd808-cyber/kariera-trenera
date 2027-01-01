"""Тренер сборной, жеребьёвка, вопросы прессы.
python3 tests/trsb.py          всё
python3 tests/trsb.py god      четыре сезона со сборной
python3 tests/trsb.py knopki   все кнопки на экранах матча сборной
python3 tests/trsb.py zhreb    жеребьёвка
python3 tests/trsb.py pressa   двести пресс-конференций"""
import os, sys
from lib import *

ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
D_ = os.path.join(OUT, 'trsb'); os.makedirs(D_, exist_ok=True)
TAKE = """(c)=>{ntOn();if(!NTF[c])throw Error(c);G.sb.of={L:[c],x:G.d+9};ncTake(c)}"""
TO = """()=>{let n=0;while(!ncToday()&&n++<330){const f=userFx();if(f)simAuto(f);G.u.conf=80;endDay();G.cer=null;G.sum=null;G.inbox.forEach(m=>m.r=1)}home();return !!ncToday()}"""

# четыре сезона: приглашение, матчи тренера, турниры, цели. В сохранение не попадает ничего от «клуба» сборной
GOD = """async([c,days])=>{const E=[],r={m:0,t:0,off:0,win:0};ntOn();for(let y=2026;y<2060;y+=2){const a=W0(y)+302,b=Math.max(D(y+1,6,17),W0(y)+305);if(a>=b||b+5>=D(y+1,7,1))E.push('финал четырёх попал на другие матчи '+y)}const u0=G.u,seen=new Set();let lastNo=null;
for(let i=0;i<days;i++){try{if(G.u.sacked)G.u.sacked=0;G.u.conf=70;const f=userFx();if(f)simAuto(f);if(G.sb.of&&!G.sb.my){r.off++;const L=G.sb.of.L;if(!L.length||new Set(L).size!==L.length)E.push('странное приглашение');const q=c&&!r.m?c:L[0];ncTake(q);(r.L=r.L||[]).push(q+' '+r.m)}
const t=ncToday();if(t){const no=uc().sq.map(i=>P(i).no).join();NCF=ncMake(t);ncIn();if(!NTON||G.u.club<9000)E.push('режим не включился');const q=userFx();if(!q)E.push('нет матча в режиме');fixTac();const xi=G.u.tac.xi.filter(x=>x!=null);if(xi.length<11)E.push('в составе '+xi.length);if(xi.some(i=>P(i).nat!==G.sb.my.c))E.push('чужой в составе');const ns=uc().sq.map(i=>P(i).no);if(new Set(ns).size!==ns.length)E.push('два одинаковых номера: '+ns);
if(i%3===0)await saveGame(4);const z=quickSim(q);applyResult(q,z);ncOut();r.m++;if(t.t)r.t++;if(G.u!==u0)E.push('G.u подменён после матча');if(uc().sq.map(i=>P(i).no).join()!==no)E.push('номера клуба не вернулись');if(G.fx.nt)E.push('матч сборной остался в G.fx');if(ncToday())E.push('матч сыгран, а день не закрыт');
if(G.sb.my&&(G.sb.my.h[0][0]!==t.d||G.sb.my.h[0][4]!==z.s[0]))E.push('счёт не записан')}
endDay();G.cer=null;G.sum=null;if(G.sb.wn){r.win++;G.sb.wn=null}
for(const m of G.inbox)if(!seen.has(m.id)){seen.add(m.id);if(/undefined|NaN|null|\\[object/.test(m.t+m.x))E.push('мусор в письме: '+m.t+' '+m.x.slice(0,90))}}catch(e){E.push(fd(G.d)+' '+(e.stack||e).slice(0,260));ncOut();G.d++;if(E.length>6)break}}
for(const c in G.sb.c)for(const g of [].concat(...Object.values(G.sb.c[c]?G.sb.c[c].g:{})))for(const n in g.tb){const t=g.tb[n];if(t[0]!==t[1]+t[2]+t[3]||t[6]!==t[1]*3+t[2])E.push('таблица не сходится')}
const js=JSON.stringify(G,(k,v)=>v===undefined?null:v);if(/"club":9\\d{3}\\b/.test(js))E.push('клуб сборной в сохранении');if(/\\b9000\\d\\d\\b/.test(JSON.stringify(G.sb)))E.push('выдуманные игроки в сохранении');
const q=JSON.stringify(G.sb);await saveGame(4);await loadGame(4);if(JSON.stringify(G.sb)!==q)E.push('сборная не сохранилась');r.my=G.sb.my&&[G.sb.my.c,G.sb.my.m.join('-'),Math.round(G.sb.my.conf)].join(' ');r.mh=(G.sb.mh||[]).length;r.tr=(G.sb.tr||[]).map(t=>t.k+t.y).join();r.zh=(G.zh||[]).length;return{...r,err:[...new Set(E)]}}"""

# каждая кнопка на экране: нажать, посмотреть, вернуться
BTN = "()=>[...document.querySelectorAll('#app [data-a]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&!e.disabled}).map(e=>e.dataset.a).filter((a,i,A)=>A.indexOf(a)===i)"

# жеребьёвки: все команды по одному разу, соперник тот же, что в календаре
ZHC = """()=>{const E=[],me=G.u.club;for(const z of G.zh||[]){if(z.d<D(G.y,7,1))continue;if(z.t==='p'){const A=z.p.flat();if(new Set(A).size!==A.length)E.push('команда дважды '+z.k+z.r);const p=z.p.find(x=>x.includes(z.me));if(!p){E.push('нет своей пары');continue}const o=p[0]===z.me?p[1]:p[0];if(!G.fx.some(f=>f.k===z.k&&f.r===z.r&&(f.h===o||f.a===o)&&(f.h===z.me||f.a===z.me)))E.push('соперник не тот '+z.k+' '+z.r)}
if(z.t==='l'&&z.l.some(([o,h])=>!G.fx.some(f=>f.k===z.k&&(h?f.h===z.me&&f.a===o:f.a===z.me&&f.h===o))))E.push('общий этап не сходится');if(z.t==='g'&&z.g.flatMap(g=>g.t).length!==new Set(z.g.flatMap(g=>g.t)).size)E.push('сборная дважды')}return E}"""

PR = """async(days)=>{const E=new Set(),T={},seen={};let conf_=0,qq=0,rep=0;const chk=(w,f,r)=>{const x=prCtx(w,f,r);const ids=prPick(w,x,w==='new'?4:w==='pre'?(x.big?4:3):2);conf_++;if(new Set(ids).size!==ids.length)E.add('вопрос дважды');for(const id of ids){const q=PQI[id];qq++;let t;try{t=q.q(x);const an=q.a(x).filter(Boolean);for(const a of an){if(/undefined|NaN|null|\\[object/.test(a.t+(a.h||'')))E.add(id+': '+a.t);if(a.t.length>78)E.add('длинный ответ '+id+' '+a.t.length)}if(an.length<3)E.add('мало ответов '+id);prApply(q,an[conf_%an.length],x,q.j);if(q.P&&!q.P(x))E.add('нет лица '+id)}catch(e){E.add(id+' '+e.message);continue}if(/undefined|NaN|null|\\[object/.test(t))E.add(id+': '+t);if(t.length>112)E.add('длинный вопрос '+id+' '+t.length);if(seen[t]&&G.d-seen[t]<30&&!/слово|обещ/.test(t))rep++;seen[t]=G.d;T[t]=1}prS().n++;prS().last=[...ids,...prS().last].slice(0,16)};chk('new',null,null);ntOn();G.sb.od=G.d;G.u.rep=90;
for(let d=0;d<days;d++){if(G.u.sacked)G.u.sacked=0;G.u.conf=d%90<8?20:60;const f=userFx();if(f&&!isFr(f.k)){chk('pre',f);fixTac();const r=quickSim(f);applyResult(f,r);chk('post',f,r)}else if(f)simAuto(f);if(G.sb.of&&!G.sb.my)ncTake(G.sb.of.L[0]);const t=ncToday();if(t){NCF=ncMake(t);ncIn();const q=userFx();chk('pre',q);fixTac();const r=quickSim(q);applyResult(q,r);if(NTON)chk('post',q,r);ncOut()}endDay();G.cer=null;G.sum=null;G.sb.wn=null}
const ids=new Set(PQS.map(q=>q.id));if(ids.size!==PQS.length)E.add('одинаковые имена вопросов');const u=Object.keys(T).length;if(u<qq*.4)E.add('мало разных вопросов: '+u+' из '+qq);return{conf:conf_,qq,uniq:u,rep,err:[...E]}}"""


async def main():
    srv, url = serve(); ok = True
    async with async_playwright() as p:
        b = await browser(p)
        if ONLY in ('', 'god'):
            for club, c, days in (('Manchester United', 'FRA', 1500), ('Wrexham', '', 760), ('Ajax', 'JPN', 760)):
                err = []; pg = await b.new_page(viewport=TABLET); watch(pg, err); await career(pg, url, club)
                r = await pg.evaluate(GOD, [c, days]); err += r.pop('err'); print('   ', club, r); err += await pg.evaluate(ZHC)
                ok &= report(f'сборная: {club}', err); await pg.close()
        if ONLY in ('', 'pressa'):
            err = []; pg = await b.new_page(viewport=TABLET); watch(pg, err); await career(pg, url, 'Manchester United')
            r = await pg.evaluate(PR, 560); err += r.pop('err'); print('   ', r); ok &= report('вопросы прессы', err); await pg.close()
        if ONLY in ('', 'knopki'):
            for name, vp in (('планшет', TABLET), ('телефон', PHONE)):
                err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'Manchester United')
                await pg.evaluate("()=>{SET.hn=0;SET.snd=0;SET.intro=0;SET.look='Own_Male_01';SET.dy=0;SET.zh=0}")
                await pg.evaluate(f"({TAKE})('ENG')"); assert await pg.evaluate(f"({TO})()")
                await pg.screenshot(path=os.path.join(D_, f'{name}_дом.jpg'), type='jpeg', quality=85)
                async def reset(sc):
                    await pg.evaluate("sc=>{closeM();MV.m=null;RSH.m=null;ncOut();NCF=null;if(ncToday()){ACT.ncGo();if(sc!=='pre')go(sc)}}", sc)
                n = 0
                for sc in ('pre', 'tkb', 'nt', 'ncs'):
                    if sc in ('nt', 'ncs'): await pg.evaluate("s=>{home();go(s)}", sc)
                    else: await reset(sc)
                    await pg.wait_for_timeout(500); L = [a for a in await pg.evaluate(BTN) if a.split(':')[0] not in ('simM', 'ncBye', 'moP', 'uMore') and not a.startswith('krPre') and 'ncGoB' not in a]
                    for a in L[:46]:
                        if sc in ('nt', 'ncs'): await pg.evaluate("s=>{closeM();if(cur().s!==s){home();go(s)}}", sc)
                        else: await reset(sc)
                        try: await pg.evaluate("a=>{const[k,...v]=a.split(':');ACT[k]?ACT[k](...v):0}", a)
                        except Exception as e: err.append(f'{sc} {a}: {str(e)[:200]}')
                        await pg.wait_for_timeout(90); n += 1
                        t = await pg.evaluate("()=>{const t=document.querySelector('#app').innerText;return [/undefined|NaN|\\[object/.test(t)?'мусор в тексте':'',NTON&&!NCS.has(cur().s)?'режим на чужом экране '+cur().s:'',!NTON&&G.u.club>8999?'клуб не вернулся':''].filter(Boolean)}"); err += [f'{sc} {a}: {x}' for x in t]
                # матч расчётом, итог, игрок и обратно
                await reset('pre')
                await pg.evaluate("()=>{const f=userFx();fixTac();const r=quickSim(f);applyResult(f,r);NAV=[{s:'hub',a:{t:'main'}},{s:'post',a:{f:f.id,r}}];render()}"); await pg.wait_for_timeout(300)
                for a in await pg.evaluate(BTN):
                    if a == 'postN': continue
                    await pg.evaluate("a=>{const[k,...v]=a.split(':');ACT[k]?ACT[k](...v):0}", a); await pg.wait_for_timeout(60)
                await pg.evaluate("()=>{const p=NAV.find(x=>x.s==='post');go('pl',{id:p.a.r.xi[0].find(i=>i!=null)})}"); await pg.wait_for_timeout(300)
                err += await pg.evaluate("()=>{const E=[];if(NTON)E.push('страница игрока в режиме сборной');ACT.back();if(cur().s!=='post'||!NTON)E.push('не вернулись к итогу матча');ACT.postN();return E}"); await pg.wait_for_timeout(400)
                err += await pg.evaluate("()=>{if(cur().s==='press')ACT.prEnd();home();return [NTON?'режим остался на главном экране':'',G.u.club>8999?'клуб не вернулся':'',ncToday()?'матч снова сегодня':''].filter(Boolean)}")
                # увольнение после матча: итог виден, решение приходит на следующий день
                if await pg.evaluate(f"({TO})()"):
                    await pg.evaluate("()=>{G.sb.my.conf=3;ACT.ncGo();const f=userFx(),r=quickSim(f),i=f.h===G.u.club?0:1;r.s[i]=0;r.s[1-i]=4;r.p=null;fixTac();applyResult(f,r);NAV=[{s:'hub',a:{t:'main'}},{s:'post',a:{f:f.id,r}}];render()}")
                    err += await pg.evaluate("()=>{const E=[];if(cur().s!=='post'||!/0:4|4:0/.test(document.querySelector('#app').innerText))E.push('нет итога матча');home();endDay();if(G.sb.my)E.push('не уволен');return E}")
                print('   ', name, 'нажато', n); ok &= report('кнопки сборной, ' + name, err); await pg.close()
        if ONLY in ('', 'zhreb'):
            for name, vp, p3 in (('планшет', TABLET, 1), ('телефон', PHONE, 1), ('без 3D', TABLET, 0)):
                err = []; pg = await b.new_page(viewport=vp); watch(pg, err); await career(pg, url, 'Manchester United')
                await pg.evaluate("p=>{SET.hn=0;SET.snd=0;SET.p3=p;SET.dy=0;prS().nw=0}", p3)
                # новый сезон: дни останавливаются на сцене сами
                s = await pg.evaluate("async()=>{const w=t=>new Promise(r=>setTimeout(r,t));G.cer=null;const b=G.mid;const z=zhWait();if(!z)return 'нет жеребьёвки в начале сезона';endDay();if(!stopWhy(b)||cur().s!=='zhr')return 'сцена не показана: '+cur().s;return ''}")
                if s: err.append(s)
                for kind in ('l', 'p', 'g'):
                    if kind == 'p': await pg.evaluate("()=>{const a=G.clubs.filter(c=>c.i!==G.u.club).slice(0,7).map(c=>c.i),p=[[a[0],a[1]],[G.u.club,a[2]],[a[3],a[4]],[a[5],a[6]]];zhAdd({k:'UCL',r:'QF',t:'p',p,me:G.u.club});NAV=[{s:'hub',a:{t:'main'}},{s:'inbox',a:{}}];go('zhr',{id:G.zh[G.zh.length-1].id})}")
                    if kind == 'g': await pg.evaluate("()=>{ntOn();ncTake('BRA');ntNew('WC',2029);NAV=[{s:'hub',a:{t:'main'}},{s:'inbox',a:{}}];go('zhr',{id:G.zh[G.zh.length-1].id})}")
                    await pg.wait_for_timeout(3200); await pg.screenshot(path=os.path.join(D_, f'{name}_{kind}1.jpg'), type='jpeg', quality=85)
                    try: await pg.wait_for_function("()=>cur().a.dn", timeout=60000)
                    except Exception: err.append(kind + ': сцена не закончилась')
                    await pg.wait_for_timeout(700); await pg.screenshot(path=os.path.join(D_, f'{name}_{kind}2.jpg'), type='jpeg', quality=85)
                    err += [f'{kind}: {x}' for x in await pg.evaluate("""()=>{const E=[],S=[...document.querySelectorAll('.zh-s')];if(!S.length||S.some(e=>!e.classList.contains('on')))E.push('пустые места');if(document.querySelector('.zh-pop'))E.push('лишний герб');const W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('.zh-s,.zh-o p,.zh-m p,#zhF')){const r=e.getBoundingClientRect();if(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1){E.push('за краем: '+e.textContent.slice(0,20));break}}const f=document.querySelector('#zhF').getBoundingClientRect();for(const e of document.querySelectorAll('.zh-o p,.zh-m p')){const r=e.getBoundingClientRect();if(r.right>f.left&&r.bottom>f.top+2){E.push('под кнопкой');break}}if(f.height<43)E.push('мелкая кнопка '+f.height);return E}""")]
                err += await pg.evaluate("()=>{ACT.zhEnd();const E=[];if(cur().s==='zhr')E.push('сцена не закрылась');if(ZH.S)E.push('3D не освобождено');return E}")
                ok &= report('жеребьёвка, ' + name, err); await pg.close()
        await b.close()
    srv.shutdown(); return ok
run(main)
