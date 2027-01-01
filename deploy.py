"""Uploads public/ to Vercel. Set VERCEL_TOKEN in your shell first; never write the token in a file."""
import hashlib, json, os, subprocess, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
HERE, NAME = os.path.dirname(os.path.abspath(__file__)), 'leetrick'
def call(path, body=None, missing=False):
    req = urllib.request.Request('https://api.vercel.com' + path, data=json.dumps(body).encode() if body else None,
        headers={'Authorization': 'Bearer ' + os.environ.get('VERCEL_TOKEN', 'placeholder'), 'Content-Type': 'application/json', 'User-Agent': 'deploy-script'})
    try: return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        text = e.read().decode()
        if missing and 'missing_files' in text: return {'missing': json.loads(text)['error']['missing']}
        sys.exit(f'{e.code} {text[:600]}')
names = ['vercel.json'] + [os.path.relpath(os.path.join(d, f), HERE) for d, _, fs in os.walk(os.path.join(HERE, 'public')) for f in fs]
data = {f: open(os.path.join(HERE, f), 'rb').read() for f in names}; sha = {f: hashlib.sha1(data[f]).hexdigest() for f in names}
# Someone else may have pushed in the meantime. Without their work, this deploy would take it off the site again.
git = lambda *args: subprocess.run(['git', '-C', HERE, *args], capture_output=True, text=True)
if git('fetch', 'origin', 'main').returncode: sys.exit('Not deployed. GitHub didn’t answer, so it’s unclear if origin/main has newer work.')
if git('merge-base', '--is-ancestor', 'FETCH_HEAD', 'HEAD').returncode: sys.exit('Not deployed. origin/main has work that is missing here. Pull it, run node build.js, and try again.')
# The videos are on GitHub Pages. Without them, the players on the site would be empty, so look first.
films = json.load(open(os.path.join(HERE, 'videos', 'videos.json')))
def there(film):
    try: return int(urllib.request.urlopen(urllib.request.Request(films['at'] + film + '.mp4', method='HEAD', headers={'User-Agent': 'deploy-script'}), timeout=30).headers['Content-Length']) == films['films'][film]['small']
    except Exception: return False
with ThreadPoolExecutor(8) as pool: lost = [f for f, ok in zip(films['films'], pool.map(there, films['films'])) if not ok]
if lost: sys.exit(f"Not deployed. These videos are not at {films['at']} yet, or an older version is: {', '.join(lost)}. Push leetrick-videos, and wait a minute or two.")
def upload(f):
    for tries in range(4):
        req = urllib.request.Request('https://api.vercel.com/v2/files', data=data[f], headers={'Authorization': 'Bearer ' + os.environ.get('VERCEL_TOKEN', 'placeholder'), 'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha[f], 'User-Agent': 'deploy-script'})
        try: urllib.request.urlopen(req, timeout=120).read(); return
        except Exception as e:
            why = e.read().decode()[:300] if isinstance(e, urllib.error.HTTPError) else e
            if 'rate_limited' in str(why): break
            time.sleep(2 ** tries)
    raise RuntimeError(f'{f}: {why}')
# Vercel keeps files by their SHA-1, and only 5000 uploads a day are free. So ask first which files it doesn't know yet, and upload only those.
def deploy():
    return call('/v13/deployments?skipAutoDetectionConfirmation=1', {'name': NAME, 'target': 'production', 'projectSettings': {'framework': None},
        'files': [{'file': f, 'sha': sha[f], 'size': len(data[f])} for f in names]}, missing=True)
r = deploy()
if 'missing' in r:
    new = list({sha[f]: f for f in names if sha[f] in r['missing']}.values()); print(len(new), 'new files:', ' '.join(new)[:300])
    with ThreadPoolExecutor(8) as pool: list(pool.map(upload, new))
    r = deploy()
while r.get('readyState') not in ('READY', 'ERROR', 'CANCELED'): time.sleep(3); r = call('/v13/deployments/' + r['id'])
print(r['readyState'], r['url'], r.get('alias'), r.get('errorMessage', ''))
