import json, os, sys, urllib.request, concurrent.futures as cf

def get(url, tries=4):
    req = urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except OSError:
            if i == tries - 1:
                raise

def save(url, root, rel):
    root = os.path.realpath(root)
    path = os.path.realpath(os.path.join(root, rel))
    if not path.startswith(root + os.sep) or not url.startswith('https://dl.polyhaven.org/'):
        raise ValueError('refused: ' + rel)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = get(url)
        open(path, 'wb').write(data)
    return os.path.getsize(path)

jobs = []
for spec in sys.argv[1:]:
    kind, name = spec.split(':')
    info = json.loads(get(f'https://api.polyhaven.com/files/{name}'))
    root = f'assets/{kind}/{name}'
    if kind == 'model':
        res = '2k' if name == 'BarberShopChair_01' else '1k'
        if 'gltf' not in info:
            print('no gltf:', name, list(info)[:8]); continue
        entry = info['gltf'][res]['gltf']
        jobs.append((entry['url'], root, f'{name}.gltf'))
        jobs += [(v['url'], root, rel) for rel, v in entry['include'].items()]
    elif kind == 'tex':
        for key, short in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
            if key in info:
                jobs.append((info[key]['2k']['jpg']['url'], root, f'{short}.jpg'))
    else:
        jobs.append((info['hdri']['2k']['hdr']['url'], root, 'env.hdr'))

with cf.ThreadPoolExecutor(8) as pool:
    total = sum(pool.map(lambda j: save(*j), jobs))
print(len(jobs), 'files', round(total / 1e6, 1), 'MB')
