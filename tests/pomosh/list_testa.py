# лист теста на узнавание: python3 list_testa.py портреты.jpg номер папка. Портреты сделаны labs.py, COLS=3, размер 700, 12 игроков
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S=Image.open(sys.argv[1]); SZ=700
f=ImageFont.truetype(next(p for p in glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True) if 'DejaVuSans-Bold' in p or 'LiberationSans-Bold' in p),64)
for part in (0,1):
    O=Image.new('RGB',(SZ*3+40,SZ*2+30),'#22303f')
    for i in range(6):
        k=part*6+i; x,y=k%3,k//3
        im=S.crop((x*SZ,y*(SZ+16)+16,(x+1)*SZ,y*(SZ+16)+16+SZ)); X=10+(i%3)*(SZ+10); Y=10+(i//3)*(SZ+10); O.paste(im,(X,Y))
        d=ImageDraw.Draw(O); d.rounded_rectangle((X+14,Y+14,X+120,Y+100),18,fill='#ffffff'); t=str(k+1); w=d.textlength(t,font=f); d.text((X+67-w/2,Y+18),t,font=f,fill='#16202b')
    O.save(f'{sys.argv[3]}/Test-{sys.argv[2]}-futbolisty-{part+1}.jpg',quality=92)
