"""Movements of Quaternius' Universal Animation Library (free for any use, CC0) on our own people: another skeleton (Unreal's names), another rest, other lengths.
  python borrow.py UAL1_Standard.glb hero.glb out.glb [only=Walk_Loop,Push_Loop] [pre=ual_]          every movement, or those named, beside what the hero has
  python borrow.py UAL1_Standard.glb,UAL2_Standard.glb hero.glb out.glb bare=1                       a skeleton with those movements and nothing else: so library/models/figures/borrowed.glb was made
  python borrow.py UAL1_Standard.glb list                                                            what is in the file, and how long
Take the file without _RM: in it he stays in his place, as in all of ours. A bone points in the world where theirs points; hips and spine turn as theirs turn; the way of the hips is scaled by the legs and the feet keep their height.
What it does not do: fingers (ours are a closed and an open hand), and a grip of ours round a haft. Look at each (look.py time) and measure (measure.py) before it goes into a game; the rules are in craft/animation.md."""
import json, os, struct, sys
import numpy as np
from moves import Figure, V, unit, _up
SIDE = {'clavicle': 'Shoulder', 'upperarm': 'Arm', 'lowerarm': 'ForeArm', 'hand': 'Hand', 'thigh': 'UpLeg', 'calf': 'Leg', 'foot': 'Foot', 'ball': 'ToeBase'}
MAP = {'Hips': 'pelvis', 'Spine': 'spine_01', 'Spine1': 'spine_02', 'Spine2': 'spine_03', 'Neck': 'neck_01', 'Head': 'Head', **{full + b: a + end for full, end in (('Left', '_l'), ('Right', '_r')) for a, b in SIDE.items()}}
NEXT = {'Shoulder': 'Arm', 'Arm': 'ForeArm', 'ForeArm': 'Hand', 'UpLeg': 'Leg', 'Leg': 'Foot'}      # these point somewhere; the others turn as theirs do, from a rest that is upright and flat in both
def swing(a, b):
    """the smallest turn that takes a to b"""
    a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + k + k @ k / max(1e-6, 1 + c)
def borrow(src, dst, only=None, pre=''):
    B = [b for b in MAP if b in dst.ix and MAP[b] in src.ix]; s = lambda b: MAP[b]; A = {}
    for b in B:
        side = b[:4] if b.startswith('Left') else b[:5] if b.startswith('Right') else ''; n = NEXT.get(b[len(side):]) if side else None
        A[b] = swing(dst.P0[side + n] - dst.P0[b], src.P0[s(side + n)] - src.P0[s(b)]) if n else np.eye(3)
        if side and b.endswith('Hand') and 'Fore' not in b: A[b] = A[side + 'ForeArm']      # a hand goes on straight from its arm at rest, in both
    k = dst.P0['LeftUpLeg'][1] / src.P0[s('LeftUpLeg')][1]; feet = [b for b in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase') if b in B]; made = []
    for q in list(src.j['animations']):
        if only and q['name'] not in only or 'TPose' in q['name']: continue
        fr = []
        for g in src.clip(q['name']):
            T, P = {}, {}
            for b in B: m = g[src.ix[s(b)], :3, :3]; T[b] = m / np.linalg.norm(m, axis=0) @ src.R0[s(b)].T @ A[b]
            P['Hips'] = dst.P0['Hips'] + (g[src.ix['pelvis'], :3, 3] - src.P0['pelvis']) * k
            for b in B[1:]: p = next(n for n in _up(dst, b) if n in P); P[b] = P[p] + T[p] @ (dst.P0[b] - dst.P0[p])
            up = min(g[src.ix[s(b)], 1, 3] - src.P0[s(b)][1] for b in feet) * k - min(P[b][1] - dst.P0[b][1] for b in feet); fr.append((T, {'Hips': P['Hips'] + V(0, up, 0)}))
        dst.put(pre + q['name'], fr, B); made.append(pre + q['name'])
    return made
def bare(src, dst, keep):
    """the file src with its bones and the movements named, and no skin, mesh or picture"""
    from glb import Glb
    g = Glb(src); j = g.j; A = [a for a in j['animations'] if a['name'] in keep]; raw = open(src, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; bin_ = raw[20 + n + 8:]; out = bytearray(); acc, view, new = [], [], {}
    def take(i):
        if i in new: return new[i]
        a = dict(j['accessors'][i]); v = j['bufferViews'][a['bufferView']]; size = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']] * 4 * a['count']; at = v.get('byteOffset', 0) + a.pop('byteOffset', 0); assert 'byteStride' not in v and a['componentType'] == 5126
        view.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': size}); out.extend(bin_[at:at + size]); a['bufferView'] = len(view) - 1; acc.append(a); new[i] = len(acc) - 1; return new[i]
    for a in A:
        for q in a['samplers']: q['input'], q['output'] = take(q['input']), take(q['output'])
    nodes = [{k: v for k, v in q.items() if k not in ('mesh', 'skin', 'extras')} for q in j['nodes']]
    o = {'asset': {'version': '2.0', 'generator': 'Baldr borrow.py; movements by Quaternius, CC0'}, 'scene': j.get('scene', 0), 'scenes': j['scenes'], 'nodes': nodes, 'animations': A, 'accessors': acc, 'bufferViews': view, 'buffers': [{'byteLength': len(out)}]}
    t = json.dumps(o, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    with open(dst, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(out)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(out), 0x004E4942) + out)
if __name__ == '__main__':
    o = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); a = [x for x in sys.argv[1:] if '=' not in x]; files = [Figure(f) for f in a[0].split(',')]
    if a[1] == 'list': print('\n'.join('%-28s %.2f s' % (n, (c['n'] - 1) / 30) for src in files for n, c in src.clips.items())); sys.exit()
    dst = Figure(a[1]); made = [n for src in files for n in borrow(src, dst, o['only'].split(',') if 'only' in o else None, o.get('pre', 'ual_'))]
    if 'bare' in o: dst.save(a[2] + '.tmp'); bare(a[2] + '.tmp', a[2], made); os.remove(a[2] + '.tmp')
    else: dst.save(a[2])
    print(len(made), 'movements in', a[2])
