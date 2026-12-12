"""Assemble an episode demo from the five generated models and local voice cache."""
from pathlib import Path
import json
import subprocess
import wave

root=Path(__file__).resolve().parents[2]
here=Path(__file__).resolve().parent
lines=list(json.loads((here/'arabic.json').read_text()))
data=json.loads((here/'models.json').read_text())['data']
data.update(audio='models/demo-voice.wav',cinematic=True)
with wave.open(str(root/'out/speech/catalog.wav'),'rb') as source:
    with wave.open(str(root/'public'/data['audio']),'wb') as dest:
        dest.setparams(source.getparams())
        slot=round(5.2*source.getframerate())
        for i,scene in enumerate(data['scenes']):
            source.setpos(lines.index(scene['animation'])*slot)
            dest.writeframes(source.readframes(slot))
            scene.update({'from':round(i*5.2,1),'to':round((i+1)*5.2,1)})
data['duration']=data['scenes'][-1]['to']
props=root/'out/models-demo.json'
props.write_text(json.dumps({'data':data},ensure_ascii=False,indent=2))
subprocess.run(['node_modules/.bin/remotion','render','src/library/episode.tsx','StudioEpisode',
                'out/Models-ar.mp4','--props='+str(props),'--scale=0.5','--concurrency=2','--overwrite'],cwd=root,check=True)
