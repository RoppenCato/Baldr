"""Makes a .glb lighter: fewer triangles, smaller numbers, only the meshes and movements you want. Needs Blender for the triangles; without tris= plain python does.
  blender --background --factory-startup --python lighten.py -- in.glb out.glb [tris=9000] [tris=tunic:4000,face:0,*:.5] [drop=shirt,shorts] [keep=wolf*] [clips=idle,walk,run] [noclips=chop] [rename=old:new,old2:new2]
    tris   how many each mesh may have; under 1 a share of what it has; 0 leaves it as it is; by name, or * for the rest. A mesh with shapes to blend between (a face's) is never touched
    leaves for a tree: 0.4 keeps that share of its loose leaves and cards and makes those larger, so that the crown stays full (a leaf cannot be collapsed: it vanishes)
Always done: normals and weights in one byte a number, turns of the joints in two, a track that never changes as one key. Together a third to a half off, and nothing to see; Godot 4.8, Blender and Three.js read it as before.
Look at it afterwards (look.py). Fur, wood, stone, leather and leaves go to a third without harm; a wall of small flat stones and a striped cloth do not (their pattern is thin faces, which go first): leave those alone (awning:0) or model a far shape on purpose.
Edges stay sharp where they were: colour, weights and uv are taken from the old corner that lay nearest and faced the same way."""
import fnmatch, json, os, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import CT, NC, _Bin
def unit(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def weld(p, tol=2e-5): _, i, j = np.unique(np.round(p / tol).astype(np.int64), axis=0, return_index=True, return_inverse=True); return i, j.ravel()
def apart(p, c, far=.05):
    """as weld, but corners in one place that are painted unlike stay apart: a stripe's edge, a stone's joint would melt away otherwise"""
    i, w = weld(p); lo = np.full((len(i), c.shape[1]), 9.); hi = -lo; np.minimum.at(lo, w, c); np.maximum.at(hi, w, c); two = (hi - lo).max(1) > far; key = np.concatenate([w[:, None], np.where(two[w][:, None], np.round(c / far), 0).astype(int)], 1); _, i, j = np.unique(key, axis=0, return_index=True, return_inverse=True); return i, j.ravel()
def collapse(p, f, tris, own):
    """own: a number a face that it keeps, so that we know afterwards what it was a part of"""
    import bpy
    me = bpy.data.meshes.new('t'); me.from_pydata(p.tolist(), [], f.tolist()); me.polygons.foreach_set('material_index', (own % 32000).astype(int)); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(f); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); q = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', q); g = np.zeros(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', g); mi = np.zeros(len(e.loop_triangles), int); e.loop_triangles.foreach_get('material_index', mi); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return q.reshape(-1, 3), g.reshape(-1, 3), mi
def nearest(P, N, O, p, n, o_, k=24):
    """for each point p that faces n: the corner of P that lies nearest among those that face about the same way and were part of the same piece"""
    from mathutils.kdtree import KDTree
    t = KDTree(len(P)); [t.insert(q, i) for i, q in enumerate(P.tolist())]; t.balance(); o = np.zeros(len(p), int)
    for i, (q, m) in enumerate(zip(p.tolist(), n)):
        h = t.find_n(q, k); ix = np.array([a[1] for a in h]); d = np.array([a[2] for a in h]); o[i] = ix[np.argmin(d + .02 * (1 - N[ix] @ m) * (d[-1] + 1e-4) * 50 + (O[ix] != o_[i]) * d[-1] * 9)]
    return o
def soft(p, f, sharp=42):
    """normals: smooth over a bend, split at an edge sharper than so many degrees. Gives corners anew"""
    a, b, c = (p[f[:, i]] for i in range(3)); fn = np.cross(b - a, c - a); fu = unit(fn); L = np.cos(np.radians(sharp)); at = np.argsort(f.ravel(), kind='stable'); v = f.ravel()[at]; s = np.searchsorted(v, np.arange(len(p) + 1)); N = np.zeros((len(f) * 3, 3))
    for i in range(len(p)):
        q = at[s[i]:s[i + 1]]
        if len(q):
            t = q // 3; m = (fu[t] @ fu[t].T) > L
            for _ in range(3): m = (m.astype(float) @ m) > 0      # what hangs together over one edge after the other shares one normal, and so one corner
            N[q] = m @ fn[t]
    return unit(N + 1e-9 * np.repeat(fu, 3, 0))
def islands(f, n):
    r = np.arange(n)
    while True:
        m = r[f].min(1); s = r.copy(); np.minimum.at(s, f.ravel(), np.repeat(m, 3)); s = s[s]
        if (s == r).all(): return r
        r = s
def thin(p, n, f, tris, leaves=0, c=None, small=16):
    """-> which old corner each new one takes after (its colour, its weights), and p, n, f anew"""
    c0 = c; first, w = weld(p) if c is None else apart(p, c); P, F = p[first], w[f]; ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); f, F = f[ok], F[ok]; R = np.random.RandomState(1); out = []
    if leaves:
        r = islands(F, len(P))[F[:, 0]]; u, inv, cnt = np.unique(r, return_inverse=True, return_counts=True); lf = cnt[inv] <= small; go = R.rand(len(u)) < leaves; k = lf & go[inv]
        g = f[k]; c, ix = np.unique(g, return_inverse=True); ix = ix.reshape(-1, 3); own = np.zeros(len(p), int); own[f[lf].ravel()] = np.repeat(inv[lf], 3); o = own[c]; mid = np.zeros((len(u), 3)); num = np.zeros(len(u)); np.add.at(mid, o, p[c]); np.add.at(num, o, 1); mid = mid[o] / num[o][:, None]; out.append((c, mid + (p[c] - mid) * leaves ** -.5, n[c], ix)); tris = max(int(.35 * (~lf).sum()), tris - k.sum()); f, F = f[~lf], F[~lf]
    if c0 is None and len(F) > tris:      # eyeballs, whose iris is painted corner by corner, are left whole: a separate round piece 1 to 6 cm across
        r = islands(F, len(P))[F[:, 0]]; u, inv, cnt = np.unique(r, return_inverse=True, return_counts=True); lo, hi = np.full((len(u), 3), 9e9), np.full((len(u), 3), -9e9)
        for i in range(3): np.minimum.at(lo, inv, P[F[:, i]]); np.maximum.at(hi, inv, P[F[:, i]])
        e = hi - lo; eye = ((cnt >= 100) & (e.max(1) < .06) & (e.max(1) > .01) & (e.min(1) > .4 * e.max(1)))[inv]
        if eye.any(): g = f[eye]; q, ix = np.unique(g, return_inverse=True); out.append((q, p[q], n[q], ix.reshape(-1, 3))); f, F = f[~eye], F[~eye]; tris = max(200, tris - eye.sum())
    if len(F) > tris:
        own = np.unique(islands(F, len(P))[F[:, 0]], return_inverse=True)[1] % 32000; q, g, mi = collapse(P, F, tris, own); N = soft(q, g, 181 if len(p) < .62 * len(f) else 42 if c is not None else 80); cor = g.ravel(); src = nearest(p[f.ravel()], n[f.ravel()], np.repeat(own, 3), q[cor], N, np.repeat(mi, 3)); src = f.ravel()[src]
        key = np.concatenate([cor[:, None], np.round(N * 60).astype(int)], 1); _, i, j = np.unique(key, axis=0, return_index=True, return_inverse=True); out.append((src[i], q[cor][i], N[i], j.reshape(-1, 3)))
    elif len(F): c, ix = np.unique(f, return_inverse=True); out.append((c, p[c], n[c], ix.reshape(-1, 3)))
    o = np.cumsum([0] + [len(a[0]) for a in out]); return np.concatenate([a[0] for a in out]), np.concatenate([a[1] for a in out]), np.concatenate([a[2] for a in out]), np.concatenate([a[3] + o[i] for i, a in enumerate(out)])
def read(path): d = open(path, 'rb').read(); n = struct.unpack_from('<I', d, 12)[0]; return json.loads(d[20:20 + n]), d[28 + n:]
def lighten(src, dst, tris=None, drop=(), keep=None, clips=None, noclips=(), rename=None, leaves=0, quiet=False):
    j, B = read(src); b = _Bin(); rename = rename or {}; tris = tris or {}; hit = lambda n, L: any(fnmatch.fnmatchcase(n, q) for q in L); told = []
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); k = NC[a['type']]; at = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or t.itemsize * k; return np.frombuffer(B, 'u1', st * (a['count'] - 1) + t.itemsize * k, at)[np.arange(a['count'])[:, None] * st + np.arange(t.itemsize * k)].copy().view(t).reshape(-1, k)
    norm = lambda i, x: x / np.iinfo(x.dtype).max if j['accessors'][i].get('normalized') else x
    M, new = [], {}
    for i, m in enumerate(j['meshes']):
        nm = next((q['name'] for q in j['nodes'] if q.get('mesh') == i and 'name' in q), m.get('name', str(i)))
        if hit(nm, drop) or keep is not None and not hit(nm, keep): continue
        P = []; was = now = 0
        for q in m['primitives']:
            A = {k: acc(v) for k, v in q['attributes'].items()}; f = acc(q['indices']).reshape(-1, 3).astype(int) if 'indices' in q else np.arange(len(A['POSITION'])).reshape(-1, 3); was += len(f); T = next((tris[k] for k in (nm, *[k for k in tris if '*' in k and fnmatch.fnmatchcase(nm, k)]) if k in tris), 0); T = T * len(f) if 0 < T < 1 else T
            if T and len(f) > T * 1.02 and not q.get('targets'):
                at, p, n, f = thin(A['POSITION'].astype(float), norm(q['attributes']['NORMAL'], A['NORMAL']).astype(float), f, int(T), leaves, norm(q['attributes']['COLOR_0'], A['COLOR_0'])[:, :3].astype(float) ** .45 if 'COLOR_0' in A and 'JOINTS_0' not in A else None); A = {k: v[at] for k, v in A.items()}; A['POSITION'], A['NORMAL'] = p.astype('<f4'), n.astype('<f4')
            now += len(f); at = {}
            for k, v in A.items():
                if k.startswith('WEIGHTS'):
                    w = norm(q['attributes'][k], v).astype(float); w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); w = np.round(w * 255).astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); at[k] = b.put(w.astype('u1'), 'VEC4', 5121, True, target=34962)
                elif k == 'NORMAL': at[k] = b.normal(norm(q['attributes'][k], v).astype(float) if v.dtype.kind == 'i' else v)
                else: a = j['accessors'][q['attributes'][k]]; at[k] = b.put(v, a['type'], a['componentType'], a.get('normalized', False), k == 'POSITION', 34962)
            big = len(A['POSITION']) >= 65535; e = {'attributes': at, 'indices': b.put(f.astype('<u4' if big else '<u2').reshape(-1, 1), 'SCALAR', 5125 if big else 5123, target=34963)}
            if q.get('targets'): e['targets'] = [{k: b.put(acc(v), 'VEC3', 5126, box=k == 'POSITION') for k, v in t.items()} for t in q['targets']]
            P.append({**{k: v for k, v in q.items() if k not in ('attributes', 'indices', 'targets')}, **e})
        n2 = rename.get(nm, nm); new[i] = len(M); M.append({**m, 'name': n2, 'primitives': P}); told.append('%s %d%s' % (n2, now, '' if now == was else ' (was %d)' % was))
    N, ix = [], {}
    for i, q in enumerate(j['nodes']):
        if 'mesh' in q and q['mesh'] not in new: continue
        ix[i] = len(N); N.append(dict(q))
    for q in N:
        if 'children' in q:
            q['children'] = [ix[c] for c in q['children'] if c in ix]
            if not q['children']: del q['children']
        if 'mesh' in q: q['mesh'] = new[q['mesh']]; q['name'] = rename.get(q.get('name'), q.get('name', ''))
    S = [{**s, 'joints': [ix[q] for q in s['joints']], 'inverseBindMatrices': b.put(acc(s['inverseBindMatrices']), 'MAT4', 5126), **({'skeleton': ix[s['skeleton']]} if 'skeleton' in s else {})} for s in j.get('skins', [])]; An = []
    for a in j.get('animations', []):
        if clips is not None and not hit(a['name'], clips) or hit(a['name'], noclips): continue
        sm, ch, seen = [], [], {}
        for c in a['channels']:
            if c['target'].get('node') not in ix: continue
            q = a['samplers'][c['sampler']]; x, y = acc(q['input']), norm(q['output'], acc(q['output'])).astype(float); rot = c['target']['path'] == 'rotation'
            if q.get('interpolation', 'LINEAR') == 'LINEAR' and np.abs(y - y[:1]).max() < 2e-5: x, y = x[:1], y[:1]
            key = x.tobytes(); seen.setdefault(key, None)
            if seen[key] is None: seen[key] = b.put(x.astype('<f4'), 'SCALAR', 5126, box=True)
            out = b.put(np.round(np.clip(unit(y), -1, 1) * 32767).astype('<i2'), 'VEC4', 5122, True) if rot else b.put(y.astype('<f4'), j['accessors'][q['output']]['type'], 5126); sm.append({**q, 'input': seen[key], 'output': out}); ch.append({'sampler': len(sm) - 1, 'target': {**c['target'], 'node': ix[c['target']['node']]}})
        An.append({'name': rename.get(a['name'], a['name']), 'samplers': sm, 'channels': ch})
    J = {k: v for k, v in j.items() if k in ('scene', 'materials', 'textures', 'samplers', 'extensionsUsed', 'extras')}
    if j.get('images'):
        J['images'] = []
        for q in j['images']: v = j['bufferViews'][q['bufferView']]; b.b.extend(b'\0' * (-len(b.b) % 4)); b.views.append({'buffer': 0, 'byteOffset': len(b.b), 'byteLength': v['byteLength']}); b.b.extend(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); J['images'].append({**q, 'bufferView': len(b.views) - 1})
    J.update(scenes=[{**s, 'nodes': [ix[q] for q in s['nodes'] if q in ix]} for s in j['scenes']], nodes=N, meshes=M)
    if S: J['skins'] = S
    if An: J['animations'] = An
    b.save(dst, J); None if quiet else print('  ' + '   '.join(told))
if __name__ == '__main__':
    A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; kv = [a.split('=', 1) for a in A if '=' in a]; A = [a for a in A if '=' not in a]; K = dict(kv)
    if len(A) < 2: sys.exit(__doc__)
    L = lambda k: K[k].split(',') if k in K else None; t = {}
    for q in L('tris') or []: n, v = q.rsplit(':', 1) if ':' in q else ('*', q); t[n] = float(v)
    lighten(A[0], A[1], t, L('drop') or (), L('keep'), L('clips'), L('noclips') or (), dict(q.split(':') for q in L('rename') or []), float(K.get('leaves', 0)))
