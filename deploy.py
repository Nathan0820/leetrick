"""Uploads public/ to Vercel. Set VERCEL_TOKEN in your shell first; never write the token in a file."""
import base64, json, os, sys, time, urllib.request, urllib.error
HERE, NAME = os.path.dirname(os.path.abspath(__file__)), 'leetrick'
def call(path, body=None):
    req = urllib.request.Request('https://api.vercel.com' + path, data=json.dumps(body).encode() if body else None,
        headers={'Authorization': 'Bearer ' + os.environ.get('VERCEL_TOKEN', 'placeholder'), 'Content-Type': 'application/json', 'User-Agent': 'deploy-script'})
    try: return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e: sys.exit(f'{e.code} {e.read().decode()[:600]}')
files = ['vercel.json'] + [os.path.relpath(os.path.join(d, f), HERE) for d, _, fs in os.walk(os.path.join(HERE, 'public')) for f in fs]
r = call('/v13/deployments?skipAutoDetectionConfirmation=1', {'name': NAME, 'target': 'production', 'projectSettings': {'framework': None},
    'files': [{'file': f, 'data': base64.b64encode(open(os.path.join(HERE, f), 'rb').read()).decode(), 'encoding': 'base64'} for f in files]})
while r.get('readyState') not in ('READY', 'ERROR', 'CANCELED'): time.sleep(3); r = call('/v13/deployments/' + r['id'])
print(r['readyState'], r['url'], r.get('alias'), r.get('errorMessage', ''))
