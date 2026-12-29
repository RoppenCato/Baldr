"""A thing that stands, near and far, in forty lines: a barrel.
  blender --background --factory-startup --python example_barrel.py -- barrel.glb          then:  python look.py turn barrel.glb barrel.png
What to take from it: every stave and hoop is a solid of its own with worn edges, no two staves alike; the ends are pale wood; `ao` last of all; the far shape is made of the near one's own measures."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
from glb import still
H, R0, R1 = .86, .270, .335                                            # how high, how wide at the ends and in the middle, metres
R = np.random.RandomState(4)
def wide(z): return R0 + (R1 - R0) * (1 - (2 * z / H - 1) ** 2)       # the belly's curve
def staves(n):
    out = []
    for i in range(n):
        a0 = i / n * 2 * math.pi; a1 = (i + 1) / n * 2 * math.pi; gap = .006; m = 9; rings, cols = [], []
        tone = hx(['#8a6a49', '#7b5d40', '#96764f', '#84694c'][R.randint(4)]) * R.uniform(.90, 1.10); top, foot = H + R.uniform(-.004, .006), R.uniform(0, .004)      # no two alike
        for j in range(m):
            t = j / (m - 1); z = lerp(foot, top, t); r = wide(z); q = []
            for a, k in ((a0 + gap, -.008), (a0 + .045, 0), ((a0 + a1) / 2, .003), (a1 - .045, 0), (a1 - gap, -.008), (a1 - gap, -.030), (a0 + gap, -.030)): q.append((math.cos(a) * (r + k), math.sin(a) * (r + k), z))      # its edges are worn round, so that a dark line shows between two
            grain_ = .86 + .30 * noise(np.arange(7) * 2.3 + i * 9.1, t * 6 + i); wet = 1 - .30 * ss(.16, 0, z) - .12 * ss(H - .10, H, z); rings.append(q); cols.append(tone[None] * (grain_ * wet)[:, None])
        out.append(loft(np.array(rings), np.array(cols), (0, 0, 1), (0, 0, 1), hx('#b99a6e') * R.uniform(.9, 1.1), i))
    return out
def hoop(z, tall=.036):
    n = 40; A = np.arange(n) / n * 2 * math.pi; rust = noise(np.cos(A) * 3 + z * 9, np.sin(A) * 3); c = lerp(hx('#55575a'), hx('#7a4c31'), ss(.50, .75, rust)[:, None]); prof = [(wide(z - tall / 2) - .002, z - tall / 2), (wide(z - tall / 2) + .007, z - tall / 2 + .003), (wide(z + tall / 2) + .007, z + tall / 2 - .003), (wide(z + tall / 2) - .002, z + tall / 2)]
    s = lathe(prof, n, lambda a, zz, i: np.tile(c, (len(prof), 1))); rivet = ball((wide(z) + .008, 0, z), .009, 3, hx('#6b6d70'), 7, 5, 0, 0); return [s, rivet]
def lid(z, up):
    out = []; r = wide(z) - .022; n = 5
    for i in range(n):      # boards side by side, each cut to the round
        x0, x1 = -r + 2 * r * i / n + .0025, -r + 2 * r * (i + 1) / n - .0025; X = np.linspace(x0, x1, 5); half = np.sqrt(np.maximum(0, r * r - X * X)); line = np.concatenate([np.stack([X, half], 1), np.stack([X[::-1], -half[::-1]], 1)]); c = hx(['#8f7150', '#7f6346', '#9a7d58'][i % 3])
        out.append(loft(np.stack([np.column_stack([line, np.full(10, z - .010)]), np.column_stack([line, np.full(10, z + .010)])]), np.tile(c, (2, 10, 1)), (0, 0, 1), (0, 0, 1), c, i))
    return out
near = join(staves(18) + [q for z in (.085, .235, H - .235, H - .085) for q in hoop(z)] + lid(H - .030, 1) + lid(.030, -1)); near.w[:] = 0; near = grain(ao(near), .06, 60)      # w: the wind takes nothing of it
far = lathe([(0, 0), (R0, 0), (wide(.2), .2), (R1, H / 2), (wide(H - .2), H - .2), (R0, H), (R0 - .03, H - .03), (0, H - .03)], 12, lambda a, z, i: hx('#80634a')[None] * np.where((np.abs(z - .2) < .01) | (np.abs(z - H + .2) < .01), .72, 1.0)[:, None] * np.where(i > 5, 1.12, 1)[:, None])
out = sys.argv[sys.argv.index('--') + 1]; still(out, os.path.basename(out)[:-4], [near, far])
