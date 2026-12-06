"""Re-print every page as manga screentone; the spot colour only on the fire / blood panels in FIRE."""
import json, os, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1]
P = json.load(open(os.path.join(HERE, 'src', 'panels.json')))
FIRE = {'1': [1], '6': [2], '7': [0, 1, 2, 3], '8': [0], '13': [0, 3], '14': [0, 2], '20': [0], '23': [0], '28': [0, 1, 2, 4],
        '29': [0], '31': [0], '34': [0], '43': [3], '44': [0], '45': [3], '52': [1]}
json.dump(FIRE, open(os.path.join(HERE, 'src', 'fire.json'), 'w'))
PY = os.environ.get('PY', 'python3')
def one(key):
    fn = 'p' + '-'.join(f'{int(x):02d}' for x in key.split('-'))
    acc = ';'.join(','.join(map(str, P[key]['rects'][i])) for i in FIRE.get(key, []))
    cmd = [PY, os.path.join(HERE, 'tools', 'prep.py'), os.path.join(SRC, fn + '.png'), fn, '--cell', '8', '--lo', '.16', '--hi', '.80',
           '--out', os.path.join(HERE, 'img', 'pages', key + '.png')] + (['--acc', acc] if acc else []) + (['--blood'] if key == '1' else [])
    subprocess.run(cmd, check=True, capture_output=True)
    return key
only = sys.argv[2:] or list(P)
with ThreadPoolExecutor(4) as ex:
    for k in ex.map(one, only): print(k, end=' ', flush=True)
