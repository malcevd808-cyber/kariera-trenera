import sys,glob,os
from PIL import Image,ImageDraw
C=int(sys.argv[1]);W=int(sys.argv[2]);R=float(sys.argv[3]);O=sys.argv[4];F=[]
for g in sys.argv[5:]: F+=sorted(glob.glob(g))
H=int(W/R);S=Image.new('RGB',(C*W,(H+13)*((len(F)+C-1)//C)));d=ImageDraw.Draw(S)
for i,f in enumerate(F):
    m=Image.open(f).convert('RGB'); m.thumbnail((W-2,H)); S.paste(m,(i%C*W,i//C*(H+13)+13)); d.text((i%C*W+2,i//C*(H+13)+1),os.path.basename(f).rsplit('.',1)[0],fill='#fff')
S.save(O,quality=85);print(S.size,len(F))
