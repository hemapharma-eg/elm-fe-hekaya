"""Create a private, self-contained source bundle alongside the MP4."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[3]
folder=root/'out/pilot'
files=['package.json','package-lock.json','src/library/draw.tsx','out/pilot/narration.txt',
       'out/pilot/Breath.ar.srt','out/pilot/kore/chunk_01.pcm']
files+=['public/pilot/'+name for name in ('dawn.png','lift.mp4','mix.wav','captions.json')]
files+=['public/models/'+name+'.mp4' for name in ('lungs','blood','flow','elbow')]
files+=[str(p.relative_to(root)) for p in sorted(Path(__file__).resolve().parent.iterdir())
        if p.suffix in ('.jsx','.md','.py')]
target=folder/'Breath-sources.zip'
with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=3) as archive:
    for name in files:
        archive.write(root/name,'video-engine/'+name)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    print(len(archive.namelist()),'files verified')
