"""A figure from nothing to walking, in one file: a plain man of 1.8 m on our own bones, with a walk, a run, a cut and a guard.
  blender --background --factory-startup --python example_figure.py -- man.glb          then:  python look.py clips man.glb man.png
What to take from it: one body grown together (never balls set beside each other), clothes as skins of their own that stand off it, hands and boots that read from far away, paint laid by place in light, middle and dark,
weights reckoned by the nearest bone. His bones are those of every figure in library/models, so all their movements are his as well (moves.py: lend)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
from glb import MAN, figure, weigh
R = np.random.RandomState(2); B = {n.split(':')[1]: V(*p) for n, (_, p) in MAN.items()}; S = (1, -1); m = lambda p, s: (p[0] * s, p[1], p[2])
def shaded(s, f, base, dark, light, reach=.05, fold=0):
    """three values of one colour: the light from above, folds, the hollows"""
    s.normals(); up = s.n[:, 2]; k = noise(s.p[:, 0] * 9, s.p[:, 1] * 9, s.p[:, 2] * 3.2); s.c = lerp(lerp(hx(dark), hx(base), ss(-.75, .05, up + .5 * (k - .5))[:, None]), hx(light), (ss(.25, .95, up) * .6 + fold * ss(.58, .75, k) * .35)[:, None]); return s.shade(f, reach, (.55, .48, .55), .05)
# ---- the tunic: chest, belly and a skirt to the thigh, with sleeves; one field
f = Field((-.80, -.30, .60), (.80, .30, 1.62), .009)
f.ell((0, .010, 1.335), (.190, .118, .165)); f.ell((0, .000, 1.12), (.150, .105, .15), .07); f.ell((0, .012, .965), (.172, .122, .12), .07)
for s in S: f.chain([m((.075, .015, 1.485), s), m(B['LeftArm'], s), m((.330, .020, 1.436), s)], [.062, .083, .062], .05); f.chain([m((.330, .020, 1.436), s), m(B['LeftForeArm'], s), m((.690, .020, 1.417), s)], [.062, .050, .041], .03)
f.chain([(0, .008, .98), (0, .004, .72)], [.172, .232], .05, .80, (0, 1, 0)); f.box((0, 0, .62), (.4, .3, .085), cut=True)                                      # the skirt, cut straight
f.chain([(0, .012, 1.485), (0, .005, 1.60)], [.058, .070], .015, cut=True)                                                                                            # the neck's hole
f.push(lambda X, Y, Z: .010 * (np.sin(np.arctan2(X, -Y) * 9 + 3 * noise(X * 4, Y * 4, Z * 3)) * ss(1.02, .74, Z)) * (np.abs(X) < .3) + .005 * (noise(X * 16, Y * 9, Z * 9) - .5) * 2)      # pleats that open downward, small folds everywhere
tunic = shaded(f.mesh(5200), f, '#6f7f8f', '#3d4a5c', '#93a0a6', fold=1); z, x = tunic.p[:, 2], np.abs(tunic.p[:, 0]); hem = ((z < .735) | (x > .665))[:, None]; tunic.c = lerp(tunic.c, hx('#a9824a') * (.85 + .3 * noise(tunic.p[:, 0] * 60, tunic.p[:, 1] * 60))[:, None], hem * .85)
belt = lathe([(.150, 1.008), (.174, 1.006), (.176, 1.032), (.172, 1.058), (.150, 1.056)], 30, '#4a3323', (0, .008, 0), sq=(1.05, .84)); buckle = lathe([(.014, -.006), (.026, -.006), (.026, .006), (.014, .006)], 12, '#b08d4c').move(rot(math.pi / 2), (0, -.143, 1.032))
# ---- the legs, and boots with a sole
g = Field((-.30, -.32, -.02), (.30, .24, 1.02), .009)
g.ell((0, .015, .93), (.135, .092, .09))
for s in S: g.chain([m((.092, .012, .90), s), m((.100, .004, .70), s), m(B['LeftLeg'], s), m((.096, .022, .36), s), m((.090, .012, .16), s)], [.076, .070, .054, .058, .044], .03)
g.push(lambda X, Y, Z: .005 * np.sin(Z * 95 + 5 * noise(X * 9, Y * 9)) * ss(.30, .16, Z)); legs = shaded(g.mesh(2600), g, '#7a6650', '#4a3c33', '#97836a')
b = Field((-.26, -.32, -.01), (.26, .16, .36), .0065)
for s in S: b.chain([m((.094, .016, .32), s), m((.091, .010, .20), s), m((.088, .008, .075), s)], [.062, .054, .052], .02); b.chain([m((.090, .030, .046), s), m((.108, -.060, .046), s), m((.130, -.165, .036), s)], [.046, .046, .037], .02, .92); b.box(m((.110, -.060, .010), s), (.052, .150, .010), rot(0, 0, s * .16), .008, .008)
b.box((0, 0, -.05), (.4, .4, .05), cut=True); boots = shaded(b.mesh(2200), b, '#4f3a2b', '#2b201a', '#6e543f', .03); boots.c[boots.p[:, 2] < .016] = hx('#2a211b')
# ---- the head and the neck, in one; the hair a cap with locks over it
C = V(0, 0, 1.715); h = Field((-.15, -.17, 1.42), (.15, .17, 1.88), .0042)
h.ell(C + (0, .012, .020), (.080, .098, .092)); h.ell(C + (0, -.030, -.055), (.062, .066, .072), .03); h.ell(C + (0, -.066, -.105), (.030, .024, .020), .025); h.chain([(0, .030, 1.45), (0, .018, 1.56), (0, .010, 1.64)], [.066, .056, .056], .025)
h.chain([C + (-.050, -.084, .022), C + (0, -.094, .020), C + (.050, -.084, .022)], [.011, .013, .011], .012); h.chain([C + (0, -.090, .012), C + (0, -.116, -.026)], [.009, .013], .010); h.chain([C + (-.022, -.090, -.062), C + (0, -.097, -.060), C + (.022, -.090, -.062)], [.006, .009, .006], .006)
for s in S: h.ell(C + (s * .033, -.092, .000), (.019, .014, .011), .010, cut=True); h.ell(C + (s * .083, .010, -.004), (.010, .019, .029), .008); h.ell(C + (s * .040, -.072, -.028), (.018, .016, .014), .015)
face = h.mesh(3400); face.normals(); p = face.p - C; spot = lambda q, r: np.exp(-(((np.abs(p) - q) / r) ** 2).sum(1))[:, None]; face.paint(hx('#d9a582')); face.c = lerp(face.c, hx('#c9795c'), np.clip(spot((.040, -.075, -.030), .020) * .5 + spot((0, -.112, -.026), .014) * .5 + spot((.090, .01, 0), .02) * .5, 0, 1)); face.c = lerp(face.c, hx('#a65f4c'), spot((0, -.100, -.061), (.024, .02, .006)) * .75); face.shade(h, .03, (.60, .42, .40), .05)
eyes = []
for s in S:
    for r, d, c in ((.0128, 0, '#d8cdbd'), (.0078, .0068, '#4c6a78'), (.0040, .0112, '#15110f')): eyes.append(ball(C + (s * .033, -.0790 - d, -.001), (r, r * .62, r), 1, hx(c), 10, 7, 0, 0))
    eyes.append(lock([C + (s * .016, -.0885, .0055), C + (s * .033, -.0945, .0085), C + (s * .050, -.0865, .0040)], [.0045, .0070, .0035], [.0030, .0045, .0025], (0, -1, .3), 6).paint(hx('#c98f6d')))      # the upper lid: without it he stares
    eyes.append(lock([C + (s * .014, -.0985, .0200), C + (s * .034, -.1000, .0270), C + (s * .056, -.0850, .0210)], [.0045, .0055, .0015], [.0030, .0030, .0010], (0, -1, .3), 6).paint(hx('#573820')))
hair = Field((-.15, -.16, 1.60), (.15, .17, 1.90), .0055); hair.ell(C + (0, .022, .028), (.094, .108, .098)); hair.ell(C + (0, .060, -.050), (.080, .066, .070), .04); hair.ell(C + (0, -.115, -.055), (.105, .085, .098), .012, cut=True); hair.push(lambda X, Y, Z: .006 * np.sin(np.arctan2(X, Y - .02) * 22 + 6 * noise(X * 14, Y * 14, Z * 6))); hair = shaded(hair.mesh(2000), hair, '#6b4526', '#3a2415', '#96683a')
locks = []
for i in range(26):      # tufts along the brow and the nape: they break the cap's edge
    a = R.uniform(-1.25, 1.25) if i < 14 else R.uniform(2.2, 4.1); top = C + (.088 * math.sin(a), -.092 * math.cos(a) + .012, .080 if i < 14 else -.040); end = top + V(.030 * math.sin(a + .7), -.026 * math.cos(a + .7), -.050 - .03 * R.rand()); q = lock([top - V(0, 0, -.02), (top + end) / 2 + V(math.sin(a), -math.cos(a), 0) * .014, end], [.011, .013, .001], [.006, .006, .001], (math.sin(a), -math.cos(a), .2), 4); locks.append(q.paint(hx(['#6b4526', '#7d5430', '#583820'][i % 3])))
# ---- hands: a palm, fingers half closed together, a thumb; enough at any distance a game is seen from
hands = []
for s in S:
    w = B['LeftHand']; k = Field((.66, -.09, 1.33), (.94, .10, 1.48), .0042); k.chain([w - V(.055, 0, 0), w + V(.030, 0, 0)], [.030, .033], .01, .86, (0, 0, 1)); k.ell(w + (.062, -.002, 0), (.050, .042, .021), .015)
    for j in range(4): y = .030 - .020 * j; k.chain([w + V(.095, y, .000), w + V(.128, y, -.010), w + V(.142, y, -.040), w + V(.118, y, -.055)], [.0115, .0108, .0100, .0090], .004)
    k.chain([w + V(.030, -.030, -.006), w + V(.062, -.052, -.018), w + V(.088, -.046, -.036)], [.014, .0125, .0095], .008); q = k.mesh(1100); q.normals(); q.paint(hx('#d9a582')); q.shade(k, .02, (.60, .42, .40), .06); q.p = q.p * (s, 1, 1); q.f = q.f if s > 0 else q.f[:, ::-1]; q.n = None; hands.append(q)
# ---- which bone carries what: a head never takes a shoulder; a skirt follows the hips and, lower down, the thighs a little
parts = [('body', join([tunic, belt, buckle, legs, boots] + hands), {}), ('head', join([face, hair] + eyes + locks), {})]; n1 = len(tunic.p); W = weigh(parts[0][1].p); q = parts[0][1].p; skirt = ss(1.0, .82, q[:, 2]) * (np.arange(len(q)) < n1); side = ss(-.075, .075, q[:, 0])
own = {'mixamorig:Hips': 1 - .88 * skirt, 'mixamorig:LeftUpLeg': .88 * skirt * side, 'mixamorig:RightUpLeg': .88 * skirt * (1 - side)}; low = (q[:, 2] < .98) & (np.arange(len(q)) < n1); W = {b: np.where(low, own.get(b, 0), w) for b, w in W.items()}; parts[0] = (*parts[0][:2], W)
stiff = (np.arange(len(parts[1][1].p)) >= len(face.p)); H_ = weigh(parts[1][1].p, only=('Head', 'Neck', 'Spine2')); parts[1] = (*parts[1][:2], {b: np.where(stiff, float(b.endswith(':Head')), w) for b, w in H_.items()})
out = sys.argv[sys.argv.index('--') + 1]; figure(out, parts, MAN)
# ---- and he moves
from moves import Figure, Person
from gait import gait
import fight, people
F_ = Figure(out); P = Person(F_, easy=True); gait(P, 'walk', 1.6); gait(P, 'run', 4.4); fight.ready(P); fight.cut(P); q = people.MOVES['idle']; P.clip('idle', q['secs'], q['keys'], more=q['more'], tall=q['tall']); F_.save(out)
