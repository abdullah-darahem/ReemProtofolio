import json,os,re,sys
from multiprocessing import Pool
from PIL import Image
SRC='/downloads/reem-portfolio/public/assets'
OUT='/downloads/reem-collage/public/assets'
os.makedirs(OUT,exist_ok=True)
def work(name):
    stem=re.sub(r'-960$','',name.rsplit('.',1)[0])
    for ext in ('.webp','.jpg'):
        p=os.path.join(SRC,stem+ext)
        if os.path.exists(p): src=p; break
    else: return None
    im=Image.open(src).convert('RGB')
    out={}
    for tag,cap in (('-480',480),('-1400',1400)):
        w,h=im.size
        if w>cap:
            im2=im.resize((cap,round(h*cap/w)),Image.LANCZOS)
        else: im2=im.copy()
        dest=os.path.join(OUT,f'{stem}{tag}.webp')
        im2.save(dest,'WEBP',quality=72,method=5)
        out[tag]=[im2.size[0],im2.size[1],os.path.getsize(dest)]
    return stem,out
if __name__=='__main__':
    bases=sorted({re.sub(r'-960$','',f.rsplit('.',1)[0]) for f in os.listdir(SRC)})
    with Pool(6) as p: res=[r for r in p.map(work,bases) if r]
    m={k:v for k,v in res}
    json.dump(m,open('/downloads/reem-collage/src/data/images.json','w'),separators=(',',':'))
    tot=sum(v[2] for d in m.values() for v in d.values())
    print('bases',len(m),'files',len(m)*2,'totalKB',round(tot/1024))
