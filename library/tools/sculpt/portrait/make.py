"""Portraits for talk and for the book, out of the very figures that walk in the game: posed and lit in Blender (pose.py, no window), then drawn over (paint.py): flat patches of colour, three
planes of light, an ink line, grain. 480 by 576 with a clear ground, so that the picture beside the talk is the one who stands there.
  python make.py faces.json <out folder> [name ..] [paint=1 (only the drawing, over the maps kept in <out>/maps)] [k=2 (drawn so many times the finished size)]
faces.json: {name: {wear: [meshes], tint: {mesh: rrggbb}, turn, look, nod, tilt, age, smile, brow, lid, high, light, woman, glb}}; example.json has four.
  turn  the shoulders, degrees to the picture's right        look  the head beyond them        nod  down        tilt  the crown to the right
  age   0 to 1.2: which lines the pen draws                  smile -1 to 1, brow [inner, outer] + up, lid + wide open        high  metres the picture holds (.55)
Nobody stands alike: let the shoulders and the head go different ways, and give each a small thought (a half smile, one brow). Some 40 seconds a face, three at a time."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); PEOPLE = os.path.abspath(HERE + '/../../../models/figures/people.glb').replace('\\', '/')
BLENDER = os.environ.get('BLENDER', 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe')
def job(n, q, maps, k):
    q = dict(q); w = q.get('woman', False); face = {a: q.pop(a) for a in ('smile', 'brow', 'lid') if a in q}; g = os.path.abspath(q.pop('glb', PEOPLE)).replace('\\', '/')
    return {'name': n, 'sink': .020 if w else .006, 'tint': {}, 'high': .55, 'out': maps, 'size': [int(480 * k), int(576 * k)], 'people': os.path.basename(g) == 'people.glb', **q, 'glb': g, 'face': face}
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; kv = dict(a.split('=') for a in sys.argv[1:] if '=' in a)
    if len(A) < 2: sys.exit(__doc__)
    F = json.load(open(A[0], encoding='utf8')); out = os.path.abspath(A[1]).replace('\\', '/'); names = A[2:] or list(F); maps = out + '/maps'; os.makedirs(maps, exist_ok=True); J = [job(n, F[n], maps, float(kv.get('k', 2))) for n in names]
    if 'paint' not in kv:
        by = {}; [by.setdefault(j['glb'], []).append(j) for j in J]; packs = [p for v in by.values() for p in (v[i::3] for i in range(3)) if p]
        def run(t): f = '%s/jobs%d.json' % (maps, t[0]); json.dump(t[1], open(f, 'w')); return subprocess.run([BLENDER, '-b', '--factory-startup', '-P', HERE + '/pose.py', '--', f], stdout=open('%s/log%d.txt' % (maps, t[0]), 'w'), stderr=subprocess.STDOUT, creationflags=0x4000 if os.name == 'nt' else 0)
        with ThreadPoolExecutor(3) as pool: list(pool.map(run, enumerate(packs)))      # each with eight threads, below other work
    sys.path.insert(0, HERE); import paint
    with ThreadPoolExecutor(3) as pool: list(pool.map(lambda j: paint.paint(maps, j['name'], out, dict(woman=j.get('woman'), young=j.get('woman') and j.get('age', 0) < .5)), J))
