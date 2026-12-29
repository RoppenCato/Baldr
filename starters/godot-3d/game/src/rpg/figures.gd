class_name RpgFigures
## Beasts of our own for whom the starter has no figure yet: a mushroom, a shelled thing, a hare, a bird, a wisp, each of a few turned shapes, moved by what the foe is about (src/foe.gd: st, v, t). They stand in the foe's place: it thinks,
## strikes and is struck as ever, and only its own figure is hidden. A new one: a branch in _build and, if it moves in a way of its own, one in _move. When a beast has a real model: a line in data/rpg/bodies.json and nothing here.

static var all := []
static var _m := {}

static func on(foe: Foe, kind: String, c: Color) -> void:
	foe.fig.visible = false
	var n := Node3D.new()
	foe.add_child(n)
	var q := {"foe": foe, "n": n, "kind": kind, "t": randf() * 9.0, "legs": [], "bits": {}, "meshes": []}
	_build(q, c)
	all.append(q)

static func step(dt: float) -> void:
	var gone := false
	for q: Dictionary in all:
		if not is_instance_valid(q.foe):
			gone = true
			continue
		if q.foe.visible: _move(q, dt)
	if gone: all = all.filter(func(q: Dictionary) -> bool: return is_instance_valid(q.foe))

# ---- made ----

static func _put(q: Dictionary, name_: String, m: Mesh, at: Vector3, size := Vector3.ONE, turn := Vector3.ZERO, to: Node3D = null) -> MeshInstance3D:
	var i := MeshInstance3D.new()
	i.mesh = m
	i.material_override = Fig.material()
	i.position = at
	i.scale = size
	i.rotation = turn
	(to if to else q.n).add_child(i)
	q.bits[name_] = i
	q.meshes.append(i)
	return i

## A round thing of one colour, darker underneath.
static func ball(c: Color, under := 0.72) -> ArrayMesh:
	var k := "ball %s %.2f" % [c.to_html(false), under]
	if not _m.has(k):
		var l := []
		for i in 9:
			var a := PI * i / 8.0
			l.append([sin(a), -cos(a), c.darkened((1.0 - under) * (1.0 - i / 8.0)).to_html(false)])
		_m[k] = RpgDrops._lathe(l, 16)
	return _m[k]

static func _eyes(q: Dictionary, at: Vector3, apart: float, r: float, cross := true, to: Node3D = null) -> void:
	for s: float in [-1.0, 1.0]:
		var e := _put(q, "eye%d" % s, ball(Color("fbf6e6"), 0.95), at + Vector3(apart * s, 0, 0), Vector3(r, r * 1.15, r * 0.6), Vector3.ZERO, to)
		_put(q, "pupil%d" % s, ball(Color("1c1410"), 1.0), Vector3(-0.18 * s, -0.1, 0.62), Vector3(0.52, 0.6, 0.6), Vector3.ZERO, e)
		if cross: _put(q, "brow%d" % s, ball(Color("3a2418"), 1.0), at + Vector3(apart * s, r * 1.15, r * 0.25), Vector3(r * 1.25, r * 0.28, r * 0.5), Vector3(0, 0, 0.38 * s), to)

static func _build(q: Dictionary, c: Color) -> void:
	match q.kind:
		"puffcap":
			var cap := c if c != Color.WHITE else Color("d9573c")
			_put(q, "stem", RpgDrops._lathe([[0.0, 0.0, "c8ad80"], [0.24, 0.02, "d8c090"], [0.30, 0.14, "ead7ac"], [0.25, 0.34, "f2e4c4"], [0.21, 0.55, "f6ecd2"], [0.0, 0.56, "f6ecd2"]], 18), Vector3.ZERO)
			var top := Node3D.new()
			top.position = Vector3(0, 0.50, 0)
			q.n.add_child(top)
			q.bits["top"] = top
			var dark := cap.darkened(0.35).to_html(false)
			var lit := cap.lightened(0.14).to_html(false)
			_put(q, "cap", RpgDrops._lathe([[0.0, 0.04, "c9a878"], [0.30, 0.02, "d8bc90"], [0.50, -0.04, dark], [0.56, 0.05, cap.to_html(false)], [0.52, 0.19, cap.to_html(false)], [0.40, 0.34, lit], [0.22, 0.44, lit], [0.0, 0.48, lit]], 22), Vector3.ZERO, Vector3.ONE, Vector3.ZERO, top)
			for p: Array in [[0.3, 0.7, 0.10], [1.7, 0.95, 0.075], [2.9, 0.62, 0.11], [4.2, 0.9, 0.085], [5.3, 0.55, 0.07], [0.0, 0.08, 0.10]]:
				var a: float = p[0]
				var u: float = p[1]
				var at := Vector3(sin(a) * 0.52 * u, 0.47 * sqrt(maxf(0.0, 1.0 - u * u * 0.92)) + 0.005, cos(a) * 0.52 * u)
				var m := _put(q, "spot%s" % a, ball(Color("fbf0d8"), 0.95), at, Vector3(p[2], 0.022, p[2]), Vector3.ZERO, top)
				m.basis = Basis(Quaternion(Vector3.UP, (at * Vector3(1, 1.5, 1) + Vector3(0, 0.05, 0)).normalized())) * Basis.from_scale(Vector3(p[2], 0.025, p[2]))
			_eyes(q, Vector3(0, 0.31, 0.24), 0.095, 0.066)
			_put(q, "mouth", ball(Color("5a2a22"), 1.0), Vector3(0, 0.185, 0.275), Vector3(0.07, 0.022, 0.03))
			for s: float in [-1.0, 1.0]: q.legs.append(_put(q, "foot%d" % s, ball(Color("b89868")), Vector3(0.14 * s, 0.05, 0.04), Vector3(0.11, 0.065, 0.15)))
		"tick":
			var shell := c if c != Color.WHITE else Color("9a927e")
			_put(q, "shell", RpgDrops._lathe([[0.0, 0.14, shell.darkened(0.5).to_html(false)], [0.44, 0.14, shell.darkened(0.45).to_html(false)], [0.52, 0.22, shell.darkened(0.2).to_html(false)], [0.47, 0.36, shell.to_html(false)], [0.30, 0.52, shell.lightened(0.1).to_html(false)], [0.0, 0.58, shell.lightened(0.18).to_html(false)]], 7), Vector3.ZERO)
			for i in 3: _put(q, "knob%d" % i, ball(shell.lightened(0.22)), Vector3([0.0, 0.2, -0.2][i], [0.55, 0.45, 0.45][i], [-0.05, 0.12, 0.10][i]), Vector3(0.09, 0.05, 0.09))
			_put(q, "head", ball(shell.darkened(0.3)), Vector3(0, 0.24, 0.48), Vector3(0.20, 0.16, 0.18))
			_eyes(q, Vector3(0, 0.33, 0.60), 0.09, 0.055)
			for i in 6:
				var s := 1.0 if i % 2 else -1.0
				q.legs.append(_put(q, "leg%d" % i, ball(shell.darkened(0.42)), Vector3(0.45 * s, 0.10, 0.28 - 0.28 * (i / 2)), Vector3(0.17, 0.05, 0.06), Vector3(0, 0, -0.35 * s)))
		"hare":
			var fur := c if c != Color.WHITE else Color("c2a37a")
			_put(q, "body", ball(fur, 0.6), Vector3(0, 0.34, -0.08), Vector3(0.21, 0.23, 0.34))
			var head := Node3D.new()
			head.position = Vector3(0, 0.56, 0.22)
			q.n.add_child(head)
			q.bits["top"] = head
			_put(q, "head", ball(fur.lightened(0.08), 0.75), Vector3.ZERO, Vector3(0.15, 0.15, 0.18), Vector3.ZERO, head)
			for s: float in [-1.0, 1.0]:
				_put(q, "ear%d" % s, ball(fur), Vector3(0.07 * s, 0.27, -0.06), Vector3(0.045, 0.20, 0.03), Vector3(-0.35, 0, -0.18 * s), head)
				q.legs.append(_put(q, "leg%d" % s, ball(fur.darkened(0.1)), Vector3(0.15 * s, 0.10, -0.18), Vector3(0.09, 0.10, 0.20)))
				_put(q, "paw%d" % s, ball(fur.lightened(0.1)), Vector3(0.09 * s, 0.08, 0.20), Vector3(0.055, 0.09, 0.07))
			_eyes(q, Vector3(0, 0.03, 0.15), 0.085, 0.04, true, head)
			for i in 9: _put(q, "thorn%d" % i, RpgDrops.shape("thorn"), Vector3(sin(i * 2.4) * 0.12, 0.50 - 0.03 * absf(sin(i * 2.4)), 0.12 - i * 0.055), Vector3.ONE, Vector3(-0.7, 0, -sin(i * 2.4) * 0.9))
			_put(q, "tail", ball(Color("f4ead6")), Vector3(0, 0.36, -0.42), Vector3(0.09, 0.09, 0.08))
		"bird":
			var f := c if c != Color.WHITE else Color("6a5a78")
			_put(q, "body", ball(f, 0.7), Vector3(0, 0.95, 0), Vector3(0.20, 0.20, 0.34))
			_put(q, "head", ball(f.lightened(0.1)), Vector3(0, 1.10, 0.30), Vector3(0.14, 0.14, 0.15))
			_put(q, "beak", RpgDrops.shape("thorn"), Vector3(0, 1.07, 0.42), Vector3(1.8, 1.4, 1.8), Vector3(1.6, 0, 0))
			_eyes(q, Vector3(0, 1.14, 0.41), 0.07, 0.035)
			for s: float in [-1.0, 1.0]: q.legs.append(_put(q, "wing%d" % s, ball(f.darkened(0.15)), Vector3(0.42 * s, 1.0, -0.02), Vector3(0.40, 0.03, 0.20)))
		"wisp":
			var hue := c if c != Color.WHITE else Color("9fe8d0")
			var b := RpgShine.ball(hue, 1.3, 1.3)
			b.position = Vector3(0, 1.0, 0)
			q.n.add_child(b)
			q.bits["glow"] = b
			_put(q, "core", ball(Color("f4fff8"), 1.0), Vector3(0, 1.0, 0), Vector3(0.13, 0.17, 0.13))
			_eyes(q, Vector3(0, 1.02, 0.12), 0.055, 0.028)

# ---- moved ----

static func _move(q: Dictionary, dt: float) -> void:
	var f: Foe = q.foe
	var n: Node3D = q.n
	q.t += dt * (1.0 + minf(f.v, 5.0) * 0.25)
	var t: float = q.t
	for m: MeshInstance3D in q.meshes: m.set_instance_shader_parameter("flash", Fight.FEEL.blink * 2.0 * clampf(f._flash / 0.05, 0.0, 1.0))
	if not f.alive:      # it goes flat, and is gone
		var u := clampf(f.gone / 0.35, 0.0, 1.0)
		var end := clampf((f.gone - f.K.lies + 0.4) / 0.4, 0.0, 1.0)
		n.scale = Vector3(1.0 + 0.45 * u, maxf(0.12, 1.0 - 0.88 * u), 1.0 + 0.45 * u) * (1.0 - end * 0.98)
		n.rotation.x = 0.0
		n.position = Vector3.ZERO
		return
	var tall := 1.0
	var up := 0.0
	var fwd := 0.0
	var tip := 0.0
	var goes := clampf(f.v / 2.0, 0.0, 1.0)
	var hop := absf(sin(t * 4.2))
	match q.kind:
		"puffcap", "hare":
			up = hop * 0.22 * goes
			tall = 1.0 + (hop - 0.45) * 0.22 * goes + sin(t * 2.4) * 0.025 * (1.0 - goes)
			tip = 0.10 * cos(t * 4.2) * goes
		"tick":
			tall = 1.0 + sin(t * 2.0) * 0.02
			for i in q.legs.size(): q.legs[i].position.y = 0.10 + 0.05 * maxf(0.0, sin(t * 9.0 + i * PI)) * goes
		"bird":
			up = sin(t * 2.2) * 0.10
			for i in 2: q.legs[i].rotation.z = sin(t * 11.0) * 0.7 * (1.0 if i else -1.0)
		"wisp": up = sin(t * 1.7) * 0.14
	if f.st == "wind":      # it draws itself together before it strikes: this is what tells him
		var u := smoothstep(0.0, 0.8, 1.0 - f.t / maxf(0.01, f.wt))
		tall *= 1.0 - 0.30 * u
		fwd = -0.18 * u
		tip = -0.30 * u
	elif f.st == "strike" and f.a:
		var u := sin(PI * clampf(1.0 - f.t / maxf(0.01, f.a.dur), 0.0, 1.0))
		tall *= 1.0 + 0.22 * u
		fwd = 0.34 * u
		up += 0.20 * u
		tip = 0.45 * u
	elif f.dazed > 0.0: tip = sin(t * 9.0) * 0.12
	var wide := 1.0 / sqrt(maxf(0.3, tall))
	n.scale = n.scale.lerp(Vector3(wide, tall, wide), 1.0 - exp(-26.0 * dt))
	n.position = n.position.lerp(Vector3(0, up, fwd), 1.0 - exp(-26.0 * dt))
	n.rotation.x = lerpf(n.rotation.x, tip, 1.0 - exp(-20.0 * dt))
	if q.bits.has("top"): q.bits.top.rotation = Vector3(-tip * 0.5 + sin(t * 2.1) * 0.05, 0, sin(t * 1.3) * 0.05)
	if q.bits.has("glow") and View.cam: q.bits.glow.global_basis = View.cam.global_basis.scaled(Vector3.ONE * (1.0 + 0.08 * sin(t * 5.0)))
