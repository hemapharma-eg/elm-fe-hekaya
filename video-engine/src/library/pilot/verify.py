"""Check the final pilot streams, decode all frames, and sample motion in each shot."""
import json
from pathlib import Path
import subprocess
import numpy as np

root=Path(__file__).resolve().parents[3]
out=root/'out/pilot'
video=out/'Breath.mp4'
def run(*args):
    return subprocess.check_output(args)
streams=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',video))['streams']
v,a=streams
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],v['nb_frames'])==('h264',1920,1080,'30/1','2610')
assert a['codec_name']=='aac' and a['channels']==2
for stream in streams:
    assert abs(float(stream['duration'])-87)<.04
raw=run('ffmpeg','-threads','3','-xerror','-v','error','-i',video,'-an','-vf','scale=128:72','-pix_fmt','gray','-f','rawvideo','-')
frames=np.frombuffer(raw,'uint8').reshape(-1,72,128)
assert len(frames)==2610
dark=np.where(frames.mean(axis=(1,2))<3)[0]
assert not any(15<n<2580 for n in dark),dark
cuts=[0,5.25,13.3,20.34,25.68,31.54,42.38,49.05,55.04,61,62.72,69,72.13,74.68,82.67,85.18,87]
for start,end in zip(cuts,cuts[1:]):
    sample=frames[int(30*start)+9:int(30*end)-2:5,10:58,9:119].astype(float)
    change=np.abs(np.diff(sample,axis=0)).mean(axis=(1,2))
    print(f'{start:6.2f} to {end:6.2f}    max motion {change.max():.3f}')
    assert change.max()>.025
audio=run('ffmpeg','-v','error','-xerror','-i',video,'-vn','-ar','8000','-ac','1','-f','s16le','-')
track=np.frombuffer(audio,'<i2').astype(float)
assert len(track)>=87*8000-20
assert min(np.std(track[i*8000:(i+1)*8000]) for i in range(85))>50
print('All streams, timings and shot motion checked.')
