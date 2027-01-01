import sys,os
import numpy as np
from PIL import Image,ImageFilter
K='/tmp/kadry/'; R=__import__('os').environ['KT']+'/game/img/'
rng=np.random.default_rng(7)
def crop(f,W,H,cx=.5,cy=.5,z=1):
    im=Image.open(K+f).convert('RGB'); w,h=im.size; s=min(w/W,h/H)/z; cw,ch=W*s,H*s
    x=min(max(cx*w-cw/2,0),w-cw); y=min(max(cy*h-ch/2,0),h-ch); return im.crop((int(x),int(y),int(x+cw),int(y+ch))).resize((W,H),Image.LANCZOS)
def bl(a,r): return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),dtype=np.float32)/255
def grade(im,bw=1,lo=2,hi=99.4,g=1.0,con=.55,gr=.028,vig=.5,sat=.8,loc=.45):
    a=np.asarray(im,dtype=np.float32)/255; H,W=a.shape[:2]
    y=a@np.array([.42,.44,.14],dtype=np.float32)
    if bw: a=y[...,None].repeat(3,2)
    else: a=y[...,None]+(a-y[...,None])*sat
    p,q=np.percentile(y,[lo,hi]); a=np.clip((a-p)/(q-p),0,1)**g
    # local contrast, then a soft S curve
    L=a.mean(2); a=a+(L-bl(L,W/28))[...,None]*loc; a=np.clip(a,0,1); a=a*(1-con)+(a*a*(3-2*a))*con
    # light areas glow a little
    G=bl(np.clip(a.mean(2)-.72,0,1)/.28,W/60); a=1-(1-a)*(1-G[...,None]*.22)
    yy,xx=np.mgrid[0:H,0:W]; d=np.hypot((xx/W-.5)*1.05,(yy/H-.46)); a*= (1-vig*np.clip((d-.3)/.45,0,1)**1.6)[...,None]
    n=np.clip(rng.normal(128,40,(H,W)),0,255).astype('uint8'); n=(np.asarray(Image.fromarray(n).filter(ImageFilter.GaussianBlur(.7)),dtype=np.float32)-128)/40*1.9
    L=a.mean(2); a=a+(n*gr*(.35+1.3*np.sqrt(np.clip(L*(1-L),0,1))))[...,None]
    if bw: # cool dark, warm light
        L=np.clip(a.mean(2),0,1)[...,None]; a=np.array([.035,.043,.055])*(1-L)+np.array([.965,.95,.92])*L
    return Image.fromarray(np.clip(a*255,0,255).astype('uint8'))
NW={'akademiya':('f/den_yunior.jpg',),'arenda':('f/noch_butsy.jpg',),'bolelshiki':('f/den_fan.jpg',.5,.6,1.25),'debyut':('sc_tunnel20.png',.5,.5),'derbi':('f/noch_derbi.jpg',),'gol':('f/noch_gol.jpg',),
 'hettrik':('f/noch_hettrik.jpg',),'kontrakt':('sc_sign42.png',.47,.5),'nichya':('f/den_krug.jpg',),'okno':('sc_sign20.png',.46,.6,1.1),'perehod':('sc_sign84.png',.62,.5),'pobeda':('f/noch_pobeda.jpg',),
 'porazhenie':('f/dozhd_porazhenie.jpg',),'pressa':('sc_press84.png',.55,.5),'sluh':('f/noch_sluh.jpg',),'sneg':('f/sneg_igrok.jpg',),'travma':('f/dozhd_travma.jpg',),'trenirovka':('f/den_tren.jpg',),'trofey':('sc_award76.png',.5,.75,1.25),'uvolnenie':('f/dozhd_odin.jpg',)}
LD={1:('sc_tunnel20.png',),2:('sc_stn_fly.png',.52,.5),3:('den_verh.jpg',),4:('sc_tkf7.png',),5:('f/noch_setka.jpg',),6:('f/dozhd_myach.jpg',),7:('f/noch_trib.jpg',),8:('sc_tkf4.png',.5,.3,1.12)}
os.makedirs('/tmp/gr/nw',exist_ok=True); os.makedirs('/tmp/gr/ld',exist_ok=True)
for k,a in NW.items():
    if os.path.exists(K+a[0]): grade(crop(a[0],800,1000,*a[1:])).save(f'/tmp/gr/nw/{k}.webp',quality=80,method=6)
for k,a in LD.items(): grade(crop(a[0],1600,1000,*a[1:]),con=.6).save(f'/tmp/gr/ld/{k}.webp',quality=78,method=6)
LP={'pomoshnik':'Male_Adult_13','direktor':'Business_Male_07','vrach':'Business_Male_06','skaut':'Male_Adult_05','press':'Business_Female_04','agent_1':'Business_Male_05','agent_2':'Business_Female_01','fanat':'Male_Adult_20','sponsor':'Business_Male_02'}
os.makedirs('/tmp/gr/kl',exist_ok=True)
for k,f in LP.items():
    im=grade(crop('lica/'+f+'.png',640,640,.5,.4,1.5),bw=1,lo=.3,hi=99.95,g=1.3,con=.3,gr=.016,vig=.4,loc=.12)
    im.resize((320,320),Image.LANCZOS).save(f'/tmp/gr/nw/l_{k}.webp',quality=86,method=6)
    if k in('pomoshnik','direktor','vrach','skaut','press'): im.resize((420,420),Image.LANCZOS).save(f'/tmp/gr/kl/{k}.webp',quality=86,method=6)
im=Image.open(K+'sc_office40.png').convert('RGB').crop((150,200,730,780)); grade(im,bw=1,lo=.3,hi=99.95,g=.85,con=.3,gr=.016,vig=.4,loc=.12).resize((320,320),Image.LANCZOS).save('/tmp/gr/nw/l_prezident.webp',quality=86,method=6)
for k,a in {5:('sc_award76.png',),9:('f/noch_setka.jpg',),10:('sc_press84.png',),11:('sc_sign42.png',)}.items(): grade(crop(a[0],1600,1000,*a[1:]),con=.6).save(f'/tmp/gr/ld/{k}.webp',quality=78,method=6)
