"""Two staffs, as an example of a thing held in the hand:   blender -b --factory-startup -P staffs.py -- <folder>     -> staff.glb, staff_fine.glb
The grip is at nought, the haft goes up z (in the file up y), the foot is 0.70 m below the hand. The stone does not glow by itself: a game that wants light sets it at TOP, its middle (staff 0.905 m, staff_fine 0.935 m over the grip)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
from glb import still
FOOT, NECK = -.70, .76
def stone(z, r, tall, seed, n=11):
    """an ember-coloured stone, broken to flat faces, each its own shade: dark red below, orange above, pale along one side"""
    R = np.random.RandomState(seed); f = Field((-.10, -.10, z - .13), (.10, .10, z + .13), .0035); f.ell((0, 0, z), (r * 1.25, r * 1.25, tall * 1.25))
    for i in range(n * 2):      # planes that cut it
        a, h = i * 2.39996, 1 - 2 * (i + .5) / (n * 2); d = V(math.cos(a) * math.sqrt(1 - h * h), math.sin(a) * math.sqrt(1 - h * h), h); k = R.uniform(.88, 1.03) / math.sqrt((d[0] / r) ** 2 + (d[1] / r) ** 2 + (d[2] / tall) ** 2); X, Y, Z = f.grid()[1:]; f.d = np.maximum(f.d, X * d[0] + Y * d[1] + (Z - z) * d[2] - k).astype(f.d.dtype)
    s = f.mesh(420).facet(); s.normals(); m = s.p.reshape(-1, 3, 3).mean(1); fn = s.n.reshape(-1, 3, 3).mean(1); key = np.round(fn * 5); g = noise(key[:, 0] * 3.1 + 5, key[:, 1] * 3.7, key[:, 2] * 4.3); t = np.clip(.42 + .55 * fn[:, 2] * .5 + .55 * (g - .5) + (m[:, 2] - z) / tall * .16, 0, 1)
    c = np.stack([np.interp(t, [0, .35, .7, 1], [hx(q)[i] for q in ('#5c1710', '#b8391a', '#e8702a', '#ffc070')]) for i in range(3)], 1); s.c = np.repeat(c, 3, 0); return s
def ash(L0, L1, r0, r1, bend, seed, knots=((.16, 1.0), (.62, 2.6), (.83, 4.4)), tone='#a98c62'):
    """a pole with its bark off: grain along it, knots, dark from hands and earth"""
    q = lambda u: 4 * bend * u * (1 - u); P = [V(q(u), .3 * bend * math.sin(u * 7), lerp(L0, L1, u)) for u in np.linspace(0, 1, 15)]; b = lambda t, a: .05 * (noise(np.cos(a) * 2 + seed, np.sin(a) * 2, t * 4) - .5) + sum(.20 * np.exp(-((t - k) * (L1 - L0) / .022) ** 2 - (np.angle(np.exp(1j * (a - w))) / .7) ** 2) for k, w in knots)
    def c(t, a, p):
        g = noise(np.cos(a) * 5 + seed, np.sin(a) * 5, t * 5); k = 0 * t + sum(np.exp(-((t - k) * (L1 - L0) / .016) ** 2 - (np.angle(np.exp(1j * (a - w))) / .5) ** 2) for k, w in knots); return hx(tone)[None] * (.74 + .46 * g)[:, None] * (1 - .55 * k)[:, None] * (1 - .45 * ss(.12, 0, t))[:, None]
    return tube(P, list(np.interp(np.linspace(0, 1, 9), [0, .06, .5, 1], [r0 * .92, r0, (r0 + r1) / 2, r1])), 12, 44, c, b, cap=True)
def root(a0, z0, z1, wide, r, seed, turn=1.1, over=.018, tone='#8a6c48'):
    """one of the arms that grow out of the head, round the stone and in over it"""
    U = np.linspace(0, 1, 8); P = [V(math.cos(a0 + turn * u) * w, math.sin(a0 + turn * u) * w, lerp(z0, z1, u)) for u, w in zip(U, np.interp(U, [0, .22, .5, .8, 1], [.006, wide * .82, wide, wide * .72, over]))]
    return tube(P, [r, r * .94, r * .80, r * .60, r * .16], 8, 20, lambda t, a, p: hx(tone)[None] * (.70 + .5 * noise(np.cos(a) * 4 + seed, np.sin(a) * 4, t * 6))[:, None] * lerp(1, .8, t)[:, None], lambda t, a: .16 * (noise(np.cos(a) * 1.6 + seed, np.sin(a) * 1.6, t * 7) - .5), cap=True)
def band(z, r, tall=.022, c='#a8743a'):
    A = lambda a, zz, i: hx(c)[None] * (.78 + .5 * noise(np.cos(a) * 3 + z * 50, np.sin(a) * 3, zz * 60))[:, None] * np.where((i == 2) | (i == 5), 1.25, .92)[:, None]; return lathe([(r - .004, z), (r + .002, z), (r + .0045, z + tall * .22), (r + .003, z + tall * .40), (r + .003, z + tall * .60), (r + .0045, z + tall * .78), (r + .002, z + tall), (r - .004, z + tall)], 20, A)
def cut(s, z0, z1, r, seed):
    """a band of carving: two strands that cross, pressed in and dark"""
    a = np.arctan2(s.p[:, 1], s.p[:, 0]); u = (s.p[:, 2] - z0) / (z1 - z0); w = (u > 0) & (u < 1); q = np.minimum(np.abs(np.sin(a * 1.5 + u * 12)), np.abs(np.sin(a * 1.5 - u * 12))); k = np.where(w, ss(.34, .10, q), 0); s.c = s.c * (1 - .62 * k)[:, None] + hx('#c8a468')[None] * (.10 * np.where(w, ss(.5, .9, q), 0))[:, None]; return s
def plain():
    z = .905; h = ash(FOOT, NECK + .03, .0185, .0170, .012, 3); knot = ball((.002, 0, NECK + .035), (.031, .028, .034), 5, hx('#8a6c48'), 12, 8, .16, 0)
    return [h, knot] + [root(a, NECK + .02, z + dz, .043, .0125, i * 3 + 1, t) for i, (a, t, dz) in enumerate(((.2, 1.0, .062), (1.9, .8, .072), (3.5, 1.2, .055), (4.9, .9, .068)))] + [stone(z, .034, .045, 4), lash((0, 0, NECK - .035), (0, 0, 1), .0195, 5, .042), lash((0, 0, z - .012), (.10, .18, 1), .049, 2, .012), grip(FOOT, NECK, -.13, .11, .0212), log((0, 0, FOOT - .012), (0, 0, FOOT + .05), .0200, .0205, '#55575a', 4, 12, 2, .03, end='#4a4a4c')]
def fine():
    z = .935; h = ash(FOOT, NECK + .03, .0180, .0185, .004, 9, (), '#7a5638'); h = cut(cut(h, .18, .42, .018, 1), -.42, -.20, .018, 2)
    return [h, lathe([(.018, NECK - .02), (.030, NECK + .012), (.040, NECK + .045), (.034, NECK + .068), (.012, NECK + .072)], 20, lambda a, zz, i: hx('#6f4c30')[None] * (.8 + .4 * noise(np.cos(a) * 4, np.sin(a) * 4, zz * 40))[:, None])] + [root(a, NECK + .05, z + .085, .056, .0115, i * 5 + 2, .55, .010, '#6f4c30') for i, a in enumerate(np.arange(5) / 5 * 2 * math.pi)] + [stone(z, .044, .062, 8, 14), band(NECK - .045, .0195, .028), band(.44, .0195), band(.145, .0195), band(-.185, .0190), band(-.45, .0190), band(NECK + .044, .0385, .018), grip(FOOT, NECK, -.15, .13, .0212, .004), lathe([(.001, FOOT - .035), (.010, FOOT - .030), (.020, FOOT + .005), (.0215, FOOT + .07), (.0190, FOOT + .072)], 16, lambda a, zz, i: hx('#a8743a')[None] * (.75 + .5 * noise(np.cos(a) * 3, np.sin(a) * 3, zz * 30))[:, None])]
def far(z, wide, r, tall, arms, tone, metal=()):
    """the same from some ten metres off: a pole of five sides, a few arms, a stone of eight faces"""
    h = tube([(0, 0, FOOT), (0, 0, NECK + .03)], [.019, .018], 5, 12, lambda t, a, p: np.where(((p[:, 2] > -.14) & (p[:, 2] < .12))[:, None], hx('#6a4630'), np.where(np.any([np.abs(p[:, 2] - m) < .07 for m in metal] or [np.zeros(len(p), bool)], 0)[:, None], hx('#a8743a'), hx(tone))), cap=True)
    g = [root(a, NECK + .02, z + tall, wide, .013, 1, .8).thin(36).paint(hx(tone) * .85) for a in np.arange(arms) / arms * 2 * math.pi]
    return join([h, *g, ball((0, 0, z), (r, r, tall), 5, hx('#d2551f'), 8, 6, 0, 0)])
if __name__ == '__main__':
    D = sys.argv[sys.argv.index('--') + 1]
    for name, made, less in (('staff', plain, far(.905, .043, .034, .045, 4, '#a98c62')), ('staff_fine', fine, far(.935, .056, .044, .062, 5, '#7a5638', (-.45, .44, .73)))):
        s = join(made()); s.w[:] = 0; s = grain(ao(s, .008), .05, 90); s.w[:] = 0; less.w[:] = 0; still('%s/%s.glb' % (D, name), name, [s, less])
