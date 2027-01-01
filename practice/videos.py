"""Gets the videos in videos/ ready for the site. For each one: a small copy in videos/small/ (the originals stay as they are),
a poster from the second that posters.txt names, and a line in videos.json. Needs ffmpeg. A small copy is only made again if its video changed."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'videos'); SMALL, LIST = os.path.join(HERE, 'small'), os.path.join(HERE, 'videos.json')
at = dict(l.split() for l in open(os.path.join(HERE, 'posters.txt')) if l.strip() and l[0] != '#')
films = sorted(f[:-4] for f in os.listdir(HERE) if f.endswith('.mp4')); odd = set(films) ^ set(at)
if odd: sys.exit('posters.txt and the videos don’t match: ' + ', '.join(sorted(odd)))
was = json.load(open(LIST)) if os.path.exists(LIST) else {}; os.makedirs(SMALL, exist_ok=True)
def look(film):
    seen = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration,size', '-of', 'json', film]))
    return float(seen['format']['duration']), int(seen['format']['size']), seen['streams'][0]
def ffmpeg(*args): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *args], check=True)
def ready(name):
    film, small = os.path.join(HERE, name + '.mp4'), os.path.join(SMALL, name + '.mp4'); long, size, shape = look(film)
    if float(at[name]) >= long: raise SystemExit(f'{name}: the video is shorter than {at[name]} seconds')
    ffmpeg('-ss', at[name], '-i', film, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '4', os.path.join(HERE, name + '.jpg'))
    # The picture keeps its size. A higher crf makes the file smaller, and the picture a bit worse. faststart: it can play before all of it is there.
    if was.get(name, {}).get('bytes') != size or not os.path.exists(small):
        ffmpeg('-i', film, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-threads', '1', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', small + '.part.mp4'); os.replace(small + '.part.mp4', small)
    now = look(small)
    if abs(now[0] - long) > .2 or now[2] != shape: raise SystemExit(f'{name}: the small copy has another length or size')
    print(f'{name}: {size / 1e6:.1f} → {now[1] / 1e6:.1f} MB', flush=True)
    return name, {'seconds': round(long), 'width': shape['width'], 'height': shape['height'], 'bytes': size, 'small': now[1]}
with ThreadPoolExecutor(max(1, min(4, os.cpu_count() or 1))) as pool: info = dict(pool.map(ready, films))
with open(LIST, 'w') as f: f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in info.items()) + '\n}\n')
print(f"{len(films)} videos: {sum(v['bytes'] for v in info.values()) / 1e6:.0f} → {sum(v['small'] for v in info.values()) / 1e6:.0f} MB")
