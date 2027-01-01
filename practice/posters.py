"""Makes the poster of each video in videos/, from the second that posters.txt names, and writes down how long it is. Needs ffmpeg."""
import json, os, subprocess, sys
HERE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'videos')
at = dict(l.split() for l in open(os.path.join(HERE, 'posters.txt')) if l.strip() and l[0] != '#')
films = sorted(f[:-4] for f in os.listdir(HERE) if f.endswith('.mp4')); odd = set(films) ^ set(at)
if odd: sys.exit('posters.txt and the videos don’t match: ' + ', '.join(sorted(odd)))
info = {}
for name in films:
    film = os.path.join(HERE, name + '.mp4')
    seen = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration,size', '-of', 'json', film]))
    size, kind = seen['streams'][0], seen['format']
    if float(at[name]) >= float(kind['duration']): sys.exit(f'{name}: the video is shorter than {at[name]} seconds')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', at[name], '-i', film, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '4', os.path.join(HERE, name + '.jpg')], check=True)
    info[name] = {'seconds': round(float(kind['duration'])), 'width': size['width'], 'height': size['height'], 'bytes': int(kind['size'])}
with open(os.path.join(HERE, 'videos.json'), 'w') as f: f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in info.items()) + '\n}\n')
print(len(films), 'posters')
