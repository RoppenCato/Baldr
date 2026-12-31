"""Writes library/models/index.json and the picture sheets beside it, anew from the files:   python index.py [folder] [pictures=0] [only=beasts]      (only: the sheet of that one folder; index.json is always whole)
A new model wants one line in what.json (name: what it is), unless its name says all; run this after it."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from glb import Glb, np
import look
def dressed(D, looks, out, cols, w, h, **shot):
    """figures.glb hold every garment at once: here they are dressed as looks.json says"""
    t = look.tempfile.mkdtemp().replace('\\', '/'); J, C = [], []
    for i, q in enumerate(looks):
        f = '%s/%d.png' % (t, i); C.append((f, q['look'])); J.append({'glb': '%s/figures/%s.glb' % (D, q['file']), 'over': '%s/figures/%s.glb' % (D, q['over']) if 'over' in q else '', 'wear': q.get('wear', []), 'dye': q.get('dye', {}), 'w': w, 'h': h, 'shots': [{'file': f, 'clip': 'idle', 't': 0, 'yaw': -42, 'pitch': 8, 'root': True, **({'high': 2.15, 'mid': .98} if 'troll' not in q['file'] else {'high': 4.0, 'mid': 1.6}), **shot}]})
    look.take(J); look.lay(C, cols, out, w, h)
def about(path, what):
    g = Glb(path); j = g.j; A = j['accessors']; tri = lambda m: sum(A[p['indices']]['count'] if 'indices' in p else A[p['attributes']['POSITION']]['count'] for p in j['meshes'][m]['primitives']) // 3; name = os.path.basename(path)[:-4]
    N = [n for n in j['nodes'] if 'mesh' in n]; near = [n for n in N if n['name'].rsplit('.', 1)[-1] not in ('1', '2', 'far')]; far = [n for n in N if n not in near]; o = {'name': name, 'file': '/'.join(path.replace('\\', '/').split('/')[-2:])}
    if name in what: o['what'] = what[name]
    if not N: o.update(kb=os.path.getsize(path) // 1024, bones=len({c['target']['node'] for q in j['animations'] for c in q['channels']}), movements={q['name']: round(max(A[c['input']]['max'][0] for c in q['samplers']), 2) for q in sorted(j['animations'], key=lambda q: q['name'])}); return o      # movements alone
    B = [A[p['attributes']['POSITION']] for n in near for p in j['meshes'][n['mesh']]['primitives']]; lo, hi = np.min([b['min'] for b in B], 0), np.max([b['max'] for b in B], 0)
    o.update(size=[round(float(v), 2) for v in hi - lo], low=round(float(lo[1]), 2), triangles=sum(tri(n['mesh']) for n in near), kb=os.path.getsize(path) // 1024)
    if far: o['far'] = [tri(n['mesh']) for n in far]
    if j.get('skins'): o.update(bones=len(j['skins'][0]['joints']), meshes={n['name']: tri(n['mesh']) for n in N}, movements={a['name']: round(max(A[s['input']]['max'][0] for s in a['samplers']), 2) for a in sorted(j.get('animations', []), key=lambda a: a['name'])})
    if any(m.get('alphaMode') == 'MASK' for m in j.get('materials', [])): o['cut'] = True
    return o
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; D = os.path.abspath(A[0] if A else HERE + '/../../models').replace('\\', '/'); what = json.load(open(D + '/what.json', encoding='utf8')) if os.path.exists(D + '/what.json') else {}; out = {}
    for k in sorted(os.listdir(D)):
        if os.path.isdir(D + '/' + k): out[k] = [about('%s/%s/%s' % (D, k, f), what) for f in sorted(os.listdir(D + '/' + k)) if f.endswith('.glb')]
    with open(D + '/index.json', 'w', encoding='utf8', newline='\n') as f: f.write('{\n' + ',\n'.join('"%s": [\n%s\n]' % (k, ',\n'.join(json.dumps(o, ensure_ascii=False) for o in v)) for k, v in out.items()) + '\n}\n')
    print(sum(len(v) for v in out.values()), 'models,', sum(o['kb'] for v in out.values() for o in v) // 1024, 'MB'); lone = sorted(set(what) - {o['name'] for v in out.values() for o in v}); print('in what.json but not here:', lone) if lone else None
    only = next((a[5:].split(',') for a in sys.argv if a.startswith('only=')), list(out))
    if 'pictures=0' not in sys.argv:
        for k in out:
            if k != 'figures' and k in only: look.main(['pieces', D + '/' + k, D + '/sheet_%s.jpg' % k, 'cols=%d' % (4 if k == 'beasts' else 10), 'cell=%s' % ('420x360' if k == 'beasts' else '210x180'), 'clip=idle'])
        if 'figures' not in only: sys.exit()
        L = json.load(open(D + '/looks.json', encoding='utf8')); dressed(D, L, D + '/sheet_figures.jpg', 6, 340, 470); coat = {'m': 'tunicA tunicA_trim arms trousers', 'f': 'dress dress_trim dress_shift armsF'}
        dressed(D, [{'look': n[5:], 'file': 'people', 'wear': [n, n + '_hair', *coat[n[5]].split()], 'dye': {'tunicA': '8c3a3a', 'dress': '5f7f98'}} for n in sorted((n for o in out['figures'] if o['name'] == 'people' for n in o['meshes'] if n.startswith('head_') and not n.endswith('_hair')), key=lambda n: (n[5] == 'f', int(n[6:])))], D + '/sheet_heads.jpg', 9, 240, 240, high=.62, mid=1.62)
