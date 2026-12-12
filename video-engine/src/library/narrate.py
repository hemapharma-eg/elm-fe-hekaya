"""Build a narrated catalog with local macOS speech. No external API calls."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess
import tempfile
import wave

root = Path(__file__).resolve().parents[2]
lines = json.loads(Path(__file__).with_name('arabic.json').read_text())
cache = root / 'out' / 'speech'
cache.mkdir(exist_ok=True,parents=True)
parser = argparse.ArgumentParser()
parser.add_argument('--voice', default='Majed')
parser.add_argument('--audio-only',action='store_true')
parser.add_argument('--preview',type=Path,default=root/'out/library-preview.mp4')
args = parser.parse_args()
rate = 48000
slot = int(5.2 * rate)


def probe(path):
    info = subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',path])
    return json.loads(info)['streams']


def speech(text,tmp):
    digest = hashlib.sha256((args.voice+text).encode()).hexdigest()
    stored = cache / (digest+'.pcm')
    if stored.exists() and 0 < stored.stat().st_size <= 10*rate:
        return stored.read_bytes()
    for speed in [165,182,200,220]:
        path = tmp / f'{digest}-{speed}.aiff'
        subprocess.run(['say','-v',args.voice,'-r',str(speed),'-o',path,text],check=True)
        data = subprocess.check_output(['ffmpeg','-v','error','-i',path,
            '-ar',str(rate),'-ac','1','-f','s16le','pipe:1'])
        if 0 < len(data) <= 10*rate and any(data):
            stored.write_bytes(data)
            return data
    raise ValueError(f'Cannot fit "{text}" in five seconds')


with tempfile.TemporaryDirectory() as tmp:
    audio = Path(tmp)/'voice.wav'
    with wave.open(str(audio),'wb') as track:
        track.setparams((1,2,rate,0,'NONE','NONE'))
        for key,text in lines.items():
            data = speech(text,Path(tmp))
            print(key,round(len(data)/(rate*2),2),flush=True)
            track.writeframes((bytes(rate//5)+data).ljust(slot*2,b'\0'))
    if args.audio_only:
        import shutil
        shutil.copyfile(audio,cache/'catalog.wav')
    else:
        streams = probe(args.preview)
        if int(streams[0]['nb_frames']) != len(lines)*120:
            raise ValueError('Render the complete current catalog before adding narration.')
        target = root/'out/library-ar.mp4'
        temp = target.with_suffix('.part.mp4')
        subprocess.run(['ffmpeg','-v','error','-y','-i',args.preview,'-i',audio,
            '-map','0:v','-map','1:a','-vf','setpts=1.3*PTS,fps=30','-c:v','libx264',
            '-preset','veryfast','-crf','17','-c:a','aac','-b:a','160k',
            '-movflags','+faststart',temp],check=True)
        streams = probe(temp)
        if len(streams)!=2 or any(abs(float(s['duration'])-len(lines)*5.2)>.04 for s in streams):
            raise ValueError('Narration and animation lengths do not match')
        temp.replace(target)
