"""Build editable models and local video plates for Remotion."""
import argparse
from pathlib import Path
import subprocess
import json
import tempfile

root = Path(__file__).resolve().parents[2]
models = ['blood','lungs','elbow','synapse','orbit']
parser = argparse.ArgumentParser()
parser.add_argument('--model', choices=models+['flow','macro'])
parser.add_argument('--draft', action='store_true', help='Reduced resolution and sample count for previews')
parser.add_argument('--threads',type=int,default=6)
args = parser.parse_args()
dest = root/'public'/'models'
dest.mkdir(parents=True, exist_ok=True)
for name in ([args.model] if args.model else models):
    with tempfile.TemporaryDirectory(dir=root/'out' if (root/'out').exists() else None) as temp:
        cinematic = name in ('flow','macro')
        script = 'vessel.py' if cinematic else 'models.py'
        fps,frames = (24,144) if cinematic else (30,120)
        subprocess.run(['blender','-b','-t',str(args.threads),'--python-exit-code','1','-P',
            str(Path(__file__).with_name(script).resolve()),'--','--shot' if cinematic else '--model',name,
            '--frames','all','--scale',('40' if cinematic else '50') if args.draft else '100','--samples',
            ('3' if cinematic else '2') if args.draft else ('32' if cinematic else '12'),
            '--folder' if cinematic else '--frames-dir',temp],check=True)
        clip = dest/(name+'.part.mp4')
        subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(fps),'-start_number','1',
            '-i',str(Path(temp)/'%04d.png'),'-c:v','libx264','-crf','15','-pix_fmt','yuv420p',
            '-movflags','+faststart',str(clip)],check=True)
        info = json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames',
            '-show_streams','-of','json',str(clip)]))['streams'][0]
        if int(info['nb_read_frames']) != frames or float(info['duration']) != frames/fps:
            raise RuntimeError(f'Incomplete clip for {name}')
        clip.replace(dest/(name+'.mp4'))
