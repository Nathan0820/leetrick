"""Gets new videos ready for the site. Put the MP4 in videos/, and its poster second in posters.txt. For each one, this makes
a small copy in the repository leetrick-videos (GitHub Pages serves it; it must be next to this one, or LEETRICK_VIDEOS says where),
the poster in videos/, and a line in videos.json. Needs ffmpeg. The MP4s in videos/ stay as they are, and git doesn't need them."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HERE = os.path.join(REPO, 'videos'); LIST = os.path.join(HERE, 'videos.json')
SMALL = os.environ.get('LEETRICK_VIDEOS') or os.path.join(os.path.dirname(REPO), 'leetrick-videos')
if not os.path.isdir(SMALL): sys.exit(f'{SMALL} is missing. Clone it first: git clone https://github.com/Nathan0820/leetrick-videos {SMALL}')
at = dict(l.split() for l in open(os.path.join(HERE, 'posters.txt')) if l.strip() and l[0] != '#'); data = json.load(open(LIST)); was = data['films']
here = {f[:-4] for f in os.listdir(HERE) if f.endswith('.mp4')}; odd = (here - set(at)) | (set(at) - here - set(was))
if odd: sys.exit('Each video needs a line in posters.txt, and each new line there needs its video: ' + ', '.join(sorted(odd)))
def look(film):
    seen = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration,size', '-of', 'json', film]))
    return float(seen['format']['duration']), int(seen['format']['size']), seen['streams'][0]
def ffmpeg(*args): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *args], check=True)
def ready(name):
    film, small = os.path.join(HERE, name + '.mp4'), os.path.join(SMALL, name + '.mp4')
    if name not in here: # an older video: only its small copy is needed
        if not os.path.exists(small) or os.path.getsize(small) != was[name]['small']: raise SystemExit(f'{name}: the small copy in {SMALL} is missing, or another one. Pull that repository, or put the video in videos/ again')
        return name, was[name]
    long, size, shape = look(film)
    if float(at[name]) >= long: raise SystemExit(f'{name}: the video is shorter than {at[name]} seconds')
    ffmpeg('-ss', at[name], '-i', film, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '4', os.path.join(HERE, name + '.jpg'))
    # The picture keeps its size. A higher crf makes the file smaller, and the picture a bit worse. faststart: it can play before all of it is there.
    if was.get(name, {}).get('bytes') != size or not os.path.exists(small):
        part = os.path.join(SMALL, name + '.part.mp4')
        ffmpeg('-i', film, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-threads', '1', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', part); os.replace(part, small)
    now = look(small)
    if abs(now[0] - long) > .2 or now[2] != shape: raise SystemExit(f'{name}: the small copy has another length or size')
    print(f'{name}: {size / 1e6:.1f} → {now[1] / 1e6:.1f} MB', flush=True)
    return name, {'seconds': round(long), 'width': shape['width'], 'height': shape['height'], 'bytes': size, 'small': now[1]}
with ThreadPoolExecutor(max(1, min(4, os.cpu_count() or 1))) as pool: films = dict(pool.map(ready, sorted(at)))
with open(LIST, 'w') as f: f.write('{\n  "at": ' + json.dumps(data['at']) + ',\n  "films": {\n' + ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in films.items()) + '\n  }\n}\n')
mb = sum(v['small'] for v in films.values()) / 1e6; print(f'{len(films)} videos, {mb:.0f} MB in leetrick-videos. Commit and push that repository first, then this one.')
if mb > 900: print('GitHub Pages serves up to 1000 MB, so there is little room left.')
