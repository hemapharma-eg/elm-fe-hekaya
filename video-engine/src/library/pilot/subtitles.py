"""Export the reviewed Arabic subtitle cues for editors and accessibility."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[3]
cues=json.loads((root/'public/pilot/captions.json').read_text())
def stamp(seconds):
    ms=round(seconds*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
out=root/'out/pilot'
out.mkdir(exist_ok=True,parents=True)
with (out/'Breath.ar.srt').open('w',encoding='utf-8-sig') as f:
    for i,((t,words),(end,_)) in enumerate(zip(cues,cues[1:]),1):
        assert 0 <= t < end <= 87
        f.write(f'{i}\n{stamp(t)} --> {stamp(end)}\n{words}\n\n')
