"""Build the optional local Arabic demo from the silent preview on macOS."""
from pathlib import Path
import json, subprocess, tempfile

root = Path(__file__).resolve().parents[2]
lines = json.loads(Path(__file__).with_name('arabic.json').read_text())
def run(*args):
    subprocess.run(args, check=True, cwd=root)

with tempfile.TemporaryDirectory() as tmp:
    tracks = []
    for name, line in lines.items():
        path = Path(tmp) / (name + '.aiff')
        run('say', '-v', 'Majed', '-r', '165', '-o', path, line)
        duration = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
            'format=duration', '-of', 'csv=p=0', path]))
        if not 0 < duration <= 5:
            raise ValueError(f'{name} needs a different speaking rate ({duration} s)')
        tracks.extend(['-i', path])
    filters = ''.join(f'[{i+1}:a]aresample=48000,adelay=100:all=1,apad,atrim=duration=5.2[a{i}];'
                      for i in range(len(lines)))
    filters += ''.join(f'[a{i}]' for i in range(len(lines))) + f'concat=n={len(lines)}:v=0:a=1[voice]'
    run('ffmpeg', '-v', 'error', '-y', '-i', 'out/library-preview.mp4', *tracks,
        '-filter_complex', filters, '-map', '0:v', '-map', '[voice]', '-vf', 'setpts=1.3*PTS,fps=30',
        '-c:v', 'libx264', '-crf', '17', '-c:a', 'aac', '-b:a', '160k',
        '-movflags', '+faststart', 'out/library-ar.mp4')
