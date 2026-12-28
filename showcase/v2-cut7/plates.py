from pathlib import Path
import sys,os,time,subprocess
from PIL import Image
import gpu
base=Path(os.environ.get('VEYRA_WORK',Path(__file__).resolve().parent/'cache'))
if len(sys.argv)==1:
    for ratio in ('16x9','9x16'):
        subprocess.run([sys.executable,__file__,ratio],check=True)
else:
    ratio=sys.argv[1]
    size=(1920,1080) if ratio=='16x9' else (1080,1920)
    dest=base/('chapter-'+ratio)
    dest.mkdir(exist_ok=True,parents=True)
    draw=gpu.start(*size)
    start=time.time()
    for n in [*range(246),*range(1770,2040)]:
        f=dest/f'{n}.jpg'
        if f.exists():continue
        im=Image.frombytes('RGBA',size,draw(n/60,2))
        im.convert('RGB').save(f,quality=96,subsampling=0)
        if n%120==0:print(ratio,n,round(time.time()-start,2),flush=True)
    print(ratio,'done',round(time.time()-start,2),flush=True)
