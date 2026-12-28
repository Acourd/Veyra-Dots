"""Decode the masters and inspect both sides of every transition."""
import json,sys,subprocess
from pathlib import Path
from PIL import Image
import numpy as np
D=Path(__file__).resolve().parent
import os
ff=os.environ.get('FFMPEG','ffmpeg')
probe=os.environ.get('FFPROBE','ffprobe')
work=D/'cache'
work.mkdir(exist_ok=True)
cuts=[4,5.5,9.5,11.4,13.5,14.95,16.35,18,22.5,26.5,29.5]
times=[2.36,5.05,6.97,10.36,12.59,14.26,15.83,17.15,19.63,21.67,24.72,25.94,28.74,32.6]
for lang in sys.argv[1:] or ['ES','EN']:
    for shape in ['16x9','9x16']:
        src=D/f'Chapter-II-{lang}-{shape}.mp4'
        v,a=json.loads(subprocess.check_output([probe,'-v','error','-show_streams','-of','json',src]))['streams']
        assert v['nb_frames']=='2040' and v['r_frame_rate']=='60/1'
        assert a['channels']==2 and a['sample_rate']=='48000' and float(a['duration'])==34
        assert [v['width'],v['height']]==([1920,1080] if shape=='16x9' else [1080,1920])
        w,h=(192,108) if shape=='16x9' else (108,192)
        raw=subprocess.check_output([ff,'-nostdin','-v','error','-xerror','-threads','2','-i',src,'-map','0:v','-vf',f'scale={w}:{h}:flags=area','-pix_fmt','rgb24','-f','rawvideo','pipe:1','-map','0:a','-f','null','-'])
        frames=np.frombuffer(raw,dtype=np.uint8).reshape(2040,h,w,3)
        spikes=[]
        for t in cuts:
            n=round(t*60)
            local=frames[n-2:n+3].astype('float32')
            spikes.append((round(float(abs(np.diff(local,axis=0)).mean(axis=(1,2,3)).max()),2),t))
        poster=np.concatenate([np.concatenate([frames[round(t*60)] for t in times[k:k+7]],1) for k in [0,7]],0)
        Image.fromarray(poster).save(work/f'{src.stem}-review.jpg',quality=95)
        subprocess.run([ff,'-loglevel','error','-y','-ss','2.36','-threads','2','-i',src,'-frames:v','1','-q:v','2',D/f'cover-{lang}-{shape}.jpg'],check=True)
        print(src.name,'decoded',v['nb_frames'],v['r_frame_rate'],a['codec_name'],a['sample_rate'],'peak change',max(spikes),flush=True)

