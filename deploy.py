"""Uploads public/ to Vercel. Set VERCEL_TOKEN in your shell first; never write the token in a file."""
import hashlib, json, os, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
HERE, NAME = os.path.dirname(os.path.abspath(__file__)), 'leetrick'
def call(path, body=None):
    req = urllib.request.Request('https://api.vercel.com' + path, data=json.dumps(body).encode() if body else None,
        headers={'Authorization': 'Bearer ' + os.environ.get('VERCEL_TOKEN', 'placeholder'), 'Content-Type': 'application/json', 'User-Agent': 'deploy-script'})
    try: return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e: sys.exit(f'{e.code} {e.read().decode()[:600]}')
names = ['vercel.json'] + [os.path.relpath(os.path.join(d, f), HERE) for d, _, fs in os.walk(os.path.join(HERE, 'public')) for f in fs]
data = {f: open(os.path.join(HERE, f), 'rb').read() for f in names}; sha = {f: hashlib.sha1(data[f]).hexdigest() for f in names}
def upload(f):  # Vercel keeps files by their SHA-1, so a file that it already knows costs nothing
    for tries in range(4):
        req = urllib.request.Request('https://api.vercel.com/v2/files', data=data[f], headers={'Authorization': 'Bearer ' + os.environ.get('VERCEL_TOKEN', 'placeholder'), 'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha[f], 'User-Agent': 'deploy-script'})
        try: urllib.request.urlopen(req, timeout=120).read(); return
        except Exception as e: why = e.read().decode()[:300] if isinstance(e, urllib.error.HTTPError) else e; time.sleep(2 ** tries)
    raise RuntimeError(f'{f}: {why}')
with ThreadPoolExecutor(8) as pool: list(pool.map(upload, names))
r = call('/v13/deployments?skipAutoDetectionConfirmation=1', {'name': NAME, 'target': 'production', 'projectSettings': {'framework': None},
    'files': [{'file': f, 'sha': sha[f], 'size': len(data[f])} for f in names]})
while r.get('readyState') not in ('READY', 'ERROR', 'CANCELED'): time.sleep(3); r = call('/v13/deployments/' + r['id'])
print(r['readyState'], r['url'], r.get('alias'), r.get('errorMessage', ''))
