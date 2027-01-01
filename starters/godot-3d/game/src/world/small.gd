class_name Small
extends Node3D
## The grass and the small things on the ground. They have no places of their own: the shader finds where each stands, on a square that goes with the eye, and lets it be only where the ground is of the right kind.
## Every one of them is there from a distance of its own on: nothing comes or goes all along one ring round him. How many there are is all they cost; a kind of world says how much of it it has ("grass": much, high, flowers).
##
## Each row of them is dealt out in tiles (Row). A tile knows where it stands, so that the card is never given what lies outside the picture; one shape right round the eye went through it whole in every frame, though he looked straight up.
## In a tile they lie in order, those seen from farthest off first, so that of a tile some way off only the first so many are drawn. tests/grass.gd lays the tiles and the one shape over each other: not a blade may differ.
## Whoever makes a blade larger in the shader, or lets it lean further, makes the bounds wider: `side` and `up` in _grass and _small.

const STEPS := 24      ## so many steps of distance a tile's order is counted in
const KEEP := 0.6      ## metres he goes before it is counted anew; till then those stand ready that he may have come near to
const CELL := 8        ## points of the land's net to a side of a square whose lowest and highest are known

static var grass: Array[ShaderMaterial] = []

var rows: Array[Row] = []
var gale := Vector4(0.0, 0.0, 2.5, 1.1)      ## how hard the wind may blow before the bounds must be wider: west, north, east, south. It grows by itself when a world's wind is harder
var _net := PackedFloat32Array()             ## lowest, highest, furthest from the water, for every square of the land
var _wide := 0
var _parts: Array[PackedFloat32Array] = []
var _tasks: Array[int] = []

func start() -> void:
	grass = []
	var g: Dictionary = World.row.get("grass", {})
	var k := float(g.get("much", 1.0)) * (0.24 if Shade.low else 1.0)
	var f := float(g.get("flowers", 0.4))
	# on a beach, and out from it, there is only sand (groundCol in shaders/land.gdshaderinc): no grass nearer the water than this. A land without beaches may have it anywhere
	var dry := Vector2(INF, 1.8 if World.row.get("beach", true) else -INF)
	if k > 0.0:
		_grass(["SPAN 54.", "THINS 11.", "GONE 26.4", "WAY 6.", "SEED 1u"], _tuft(1), int(72000 * k), 4 if Shade.low else 5, dry)
		if not Shade.low: _grass(["SPAN 104.", "THINS 33.", "GONE 51.", "WAY 8.", "SEED 2u"], _tuft(2), int(46000 * k), 5, dry)
	if not Shade.low: _things(k, f, dry)
	# who lies in which tile, and how high the land is: on threads beside, while the rest of the world is made
	_tasks.append(WorkerThreadPool.add_group_task(func(i: int) -> void: rows[i].deal(), rows.size(), -1, true, "the grass in its tiles"))
	_wide = ceili((Land.W - 1.0) / CELL)
	_parts.resize(_wide)
	_tasks.append(WorkerThreadPool.add_group_task(_measure.bind(Land.h, Land.W), _wide, -1, true, "how high the land lies"))

func _things(k: float, f: float, dry: Vector2) -> void:
	_small(["PEBBLES", "SPAN 38.", "INK .12", "SEED 9u"], _pebble(), 32000, 5, Vector2(-0.6, INF))
	if f > 0.0: _small(["FLOWERS", "FLAT", "SPAN 56.", "INK 0.", "SEED 21u"], _flower(), 13000, 4, Vector2(-0.3, dry.y))      # (in spring they stand under trees down to the water)
	if float(World.row.woods.get("much", 0.0)) <= 0.0: return
	var deep := Vector2(-1.5, -12.0)      # out there lies neither path nor wood
	var m := Make.new()
	for i in 9: m.leaf(i * 2.4, 0.0, 0.62 + 0.38 * ((i * 7) % 5) / 4.0, 0.17, 0.16 + i * 0.035, 0.12, 0.0, 1.0 if i % 3 else 2.0)
	if k > 0.0: _small(["LEAVES", "FLAT", "SPAN 46.", "INK 0.", "SEED 22u"], m.mesh(), 9000, 3, deep)
	m = Make.new()
	m.rod([Vector3(-0.5, 0.02, 0), Vector3(-0.1, 0.045, 0.05), Vector3(0.25, 0.03, 0.02), Vector3(0.55, 0.05, -0.07)], 0.024)
	m.rod([Vector3(0.02, 0.04, 0.05), Vector3(0.22, 0.06, 0.24)], 0.015)
	_small(["TWIGS", "SPAN 40.", "INK .3", "SEED 23u"], m.mesh(), 3600, 2, deep)
	_small(["CONES", "SPAN 34.", "INK .3", "SEED 24u"], _cone(), 1900, 2, deep)

## Who goes through the grass: their feet, the hero's first.
static func tick(who: Array[Vector3]) -> void:
	var w := PackedVector4Array()
	for i in 8: w.append(Vector4(who[i].x, who[i].y, who[i].z, 1.0) if i < who.size() else Vector4(0, -999, 0, 1))
	for m: ShaderMaterial in grass + (Land.mats if Shade.low else [] as Array[ShaderMaterial]):
		m.set_shader_parameter("uWalk", w)
		m.set_shader_parameter("uWalks", mini(8, who.size()))

## A blade spreads 0.8 m from its place, his legs push it 0.26, each metre a second of wind takes it 0.77 m with it; and on a slope it follows the ground. All of it is higher where the grass is ("high").
func _grass(defs: Array, mesh: ArrayMesh, n: int, tiles: int, dry: Vector2) -> void:
	var high := maxf(1.0, float((World.row.get("grass", {}) as Dictionary).get("high", 1.0)))
	_lay("grass", defs, mesh, n, tiles, _num(defs, "THINS"), _num(defs, "GONE"), 1.07, 0.77 * high, Vector2(1.95, 1.3 + 0.8 * high), dry)

func _small(defs: Array, mesh: ArrayMesh, n: int, tiles: int, dry: Vector2) -> void:
	var s := _num(defs, "SPAN")
	_lay("small", defs, mesh, n, tiles, s * 0.22, s * 0.49, 0.45, 0.06, Vector2(0.75, 0.75), dry)

static func _num(defs: Array, of: String) -> float:
	for d: String in defs: if d.begins_with(of + " "): return d.get_slice(" ", 1).to_float()
	return 0.0

func _lay(file: String, defs: Array, mesh: ArrayMesh, n: int, tiles: int, from: float, to: float, side: float, leans: float, up: Vector2, dry: Vector2) -> void:
	var r := Row.new()
	r.n = n
	r.own = int(_num(defs, "SEED"))
	r.span = _num(defs, "SPAN")
	r.T = tiles
	r.s = r.span / tiles
	r.from = from
	r.to = to
	r.side = side
	r.leans = leans
	r.up = up
	r.dry = dry
	r.mesh = mesh
	r.mat = Shade.make(file, "cull_disabled", defs)
	if file == "grass": grass.append(r.mat)
	r.by = self
	rows.append(r)
	add_child(r)

## Each frame, with the eye the shaders are told of (uEye).
func look(e: Vector3) -> void:
	if _tasks:
		_done()
		for p in _parts: _net.append_array(p)
		_parts.clear()
		for r in rows: r.stand()
	var b: Vector2 = World.now.get("blow", Vector2.ZERO)
	var harder := -b.x > gale.x or -b.y > gale.y or b.x > gale.z or b.y > gale.w
	if harder: gale = gale.max(Vector4(-b.x, -b.y, b.x, b.y) * 1.25)
	for r in rows: r.look(e.x, e.z, harder)

func _done() -> void:
	for t in _tasks: WorkerThreadPool.wait_for_group_task_completion(t)
	_tasks.clear()

func _exit_tree() -> void: _done()

# ---------------------------------------------------------------- how high the land lies

## One strip of the land: the lowest and the highest of each square, and how far from the water its innermost point is.
func _measure(j: int, h: PackedFloat32Array, n: int) -> void:
	var out_ := PackedFloat32Array()
	out_.resize(_wide * 3)
	for i in _wide:
		var lo := INF
		var hi := -INF
		var c := -INF
		var a := i * CELL
		var b := mini(a + CELL, n - 1)
		for v in range(j * CELL, mini(j * CELL + CELL, n - 1) + 1):
			for k in range((v * n + a) * 2, (v * n + b) * 2 + 1, 2):
				var y := h[k]
				if y < lo: lo = y
				if y > hi: hi = y
				if h[k + 1] > c: c = h[k + 1]
		out_[i * 3] = lo
		out_[i * 3 + 1] = hi
		out_[i * 3 + 2] = c
	_parts[j] = out_

## Lowest, highest and furthest from the water between these lines, as the shaders read them: past the land's edge its edge goes on.
func lie(x0: float, x1: float, z0: float, z1: float) -> Vector3:
	var k := 1.0 / (Land.step * CELL)
	var i0 := clampi(floori((x0 - Land.x0) * k), 0, _wide - 1)
	var i1 := clampi(floori((x1 - Land.x0) * k), 0, _wide - 1)
	var r := Vector3(INF, -INF, -INF)
	for j in range(clampi(floori((z0 - Land.x0) * k), 0, _wide - 1), clampi(floori((z1 - Land.x0) * k), 0, _wide - 1) + 1):
		for q in range((j * _wide + i0) * 3, (j * _wide + i1) * 3 + 1, 3):
			r.x = minf(r.x, _net[q])
			r.y = maxf(r.y, _net[q + 1])
			r.z = maxf(r.z, _net[q + 2])
	return r

# ---------------------------------------------------------------- a row in its tiles

## The square that goes with the eye wraps round: what leaves it behind him comes in before him. So a tile (those of one part of the square) lies whole at one place in the world, a tile's width on every tile's width,
## but for the column and the row the square's edge goes through: they lie partly at the one edge and partly at the other, and their bounds go from the one to the other.
class Row extends Node3D:
	var n := 0
	var own := 0                   ## SEED
	var span := 0.0
	var T := 1                     ## tiles to a side
	var s := 0.0                   ## metres to a tile
	var from := 0.0                ## between these two distances each of them has its own, from which on it is there
	var to := 0.0
	var side := 0.0                ## how far one reaches from its place
	var leans := 0.0               ## and how much further for each metre a second of wind
	var up: Vector2                ## below its place and above
	var dry: Vector2               ## lower than this and nearer the water, or out in it, none of them grows
	var mesh: ArrayMesh
	var mat: ShaderMaterial
	var by: Small
	var lots: Array[PackedFloat32Array] = []      ## for the card: nothing's place (the shader finds it) and the number of each, in two halves: a phone keeps these coarsely, and whole numbers under 2048 are still exact
	var left := PackedInt32Array()     ## of each tile: how many are there from each step on
	var tile: Array[MultiMeshInstance3D] = []
	var shown := PackedInt32Array()
	var bare := PackedByteArray()      ## nothing grows on it: it lies in the sea
	var wx := PackedInt32Array()       ## which of the world's columns, a tile broad each, every column of tiles stands in now; the one the edge goes through stands in this and in the one T further on
	var wz := PackedInt32Array()
	var ax := 0                        ## the world's column and row the edge goes through
	var az := 0
	var x := INF
	var z := INF

	## The numbers of shaders/seed.gdshaderinc, the same to the last bit, and who lies in which tile. On a thread of its own.
	func deal() -> void:
		var K := PackedInt32Array()
		K.resize(n)
		var many := PackedInt32Array()
		many.resize(T * T * STEPS)
		var r := [0.0, 0.0, 0.0, 0.0]
		for id in n:
			var h := (id * 747796405 + own * 2891336453 + 1) & 0xffffffff
			for i in 4:
				h = (h * 747796405 + 2891336453) & 0xffffffff
				var w := (((h >> ((h >> 28) + 4)) ^ h) * 277803737) & 0xffffffff
				r[i] = (((w >> 22) ^ w) >> 8) / 16777216.0
			var f := fmod(r[2] * 61.0 + r[3] * 17.0, 1.0)
			# so near a whole number the card, which reckons more coarsely, may have it on the other side: it counts as one seen from farthest off
			var b := (int(r[1] * T) * T + int(r[0] * T)) * STEPS + (0 if f < 1e-4 or f > 0.9999 else STEPS - 1 - int(f * STEPS))
			K[id] = b
			many[b] += 1
		left.resize(T * T * STEPS)
		var at := PackedInt32Array()
		at.resize(many.size())
		for t in T * T:
			var c := 0
			for i in STEPS:
				at[t * STEPS + i] = c
				c += many[t * STEPS + i]
				left[t * STEPS + STEPS - 1 - i] = c
			var q := PackedFloat32Array()
			q.resize(c * 16)
			lots.append(q)
		for id in n:
			var b := K[id]
			var o := at[b] * 16
			at[b] += 1
			var q := lots[b / STEPS]
			q[o] = 1.0
			q[o + 5] = 1.0
			q[o + 10] = 1.0
			q[o + 12] = id >> 11
			q[o + 13] = id & 2047

	func stand() -> void:
		for q in lots:
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_custom_data = true
			mm.mesh = mesh
			mm.custom_aabb = AABB(Vector3.ZERO, Vector3.ONE)
			if q:
				mm.instance_count = q.size() / 16
				mm.buffer = q
			var mi := MultiMeshInstance3D.new()
			mi.multimesh = mm
			mi.material_override = mat
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visible = false
			add_child(mi)
			tile.append(mi)
		lots.clear()
		shown.resize(T * T)
		bare.resize(T * T)
		wx.resize(T)
		wx.fill(1 << 30)
		wz = wx.duplicate()

	func look(ex: float, ez: float, new: bool) -> void:
		var a := floori((ex - span * 0.5) / s)
		var b := floori((ez - span * 0.5) / s)
		if new or a != ax or b != az or x == INF: _bound(a, b, new or x == INF)
		elif absf(ex - x) + absf(ez - z) < KEEP: return
		x = ex
		z = ez
		var dx := PackedFloat32Array()
		var dz := PackedFloat32Array()
		for i in T:
			dx.append(_off(wx[i], ex, wx[i] == a))
			dz.append(_off(wz[i], ez, wz[i] == b))
		var k := STEPS / (to - from)
		var t := 0
		for j in T:
			for i in T:
				var q := maxi(0, int((sqrt(dx[i] + dz[j]) - KEEP - 0.02 - from) * k))
				var c := left[t * STEPS + q] if q < STEPS and not bare[t] else 0
				if c != shown[t]:
					var mi := tile[t]
					if c: mi.multimesh.visible_instance_count = c
					if not c or not shown[t]: mi.visible = c > 0
					shown[t] = c
				t += 1

	## How far from him the nearest of a column can be, times itself.
	func _off(w: int, e: float, cut: bool) -> float:
		var a := w * s
		var d := maxf(0.0, minf(e - a - s, a + span - e) if cut else maxf(a - e, e - a - s))
		return d * d

	## The edge has gone over a tile's line (or the wind is harder than any before): where those tiles stand that this moves.
	func _bound(a: int, b: int, new: bool) -> void:
		var cx := posmod(a, T)
		var cz := posmod(b, T)
		var nx := PackedInt32Array()
		var nz := PackedInt32Array()
		var ox := PackedByteArray()      # whether that column stands as it stood
		var oz := PackedByteArray()
		for i in T:
			nx.append(a + posmod(i - a, T))
			nz.append(b + posmod(i - b, T))
			ox.append(1 if nx[i] == wx[i] and (nx[i] == a) == (wx[i] == ax) else 0)
			oz.append(1 if nz[i] == wz[i] and (nz[i] == b) == (wz[i] == az) else 0)
		wx = nx
		wz = nz
		ax = a
		az = b
		var g := Vector4.ONE * side + by.gale * leans
		for j in T:
			var z0 := wz[j] * s
			for i in T:
				if not new and ox[i] and oz[j]: continue
				var x0 := wx[i] * s
				var h := by.lie(x0, x0 + s, z0, z0 + s)
				if i == cx: h = _with(h, by.lie(x0 + span, x0 + span + s, z0, z0 + s))
				if j == cz:
					h = _with(h, by.lie(x0, x0 + s, z0 + span, z0 + span + s))
					if i == cx: h = _with(h, by.lie(x0 + span, x0 + span + s, z0 + span, z0 + span + s))
				bare[j * T + i] = 1 if h.y < dry.x and h.z < dry.y else 0
				var o := Vector3(x0 - g.x, h.x - up.x, z0 - g.y)
				tile[j * T + i].custom_aabb = AABB(o, Vector3(x0 + s + (span if i == cx else 0.0) + g.z, h.y + up.y, z0 + s + (span if j == cz else 0.0) + g.w) - o)

	static func _with(a: Vector3, b: Vector3) -> Vector3: return Vector3(minf(a.x, b.x), maxf(a.y, b.y), maxf(a.z, b.z))

class Make:
	var p := PackedVector3Array()
	var n := PackedVector3Array()
	var k := PackedVector2Array()
	var side := PackedVector2Array()     ## of grass: how far from the blade's own middle line
	var ix := PackedInt32Array()
	func v(at: Vector3, part: float, normal := Vector3.UP, which := 0.0, off := Vector2.ZERO) -> int:
		p.append(at)
		n.append(normal)
		k.append(Vector2(part, which))
		side.append(off)
		return p.size() - 1
	func f(a: Array) -> void:
		ix.append_array(a)
	func leaf(a: float, y0: float, l: float, w: float, up: float, dr: float, k1: float, k2: float) -> void:
		var c := cos(a)
		var s := sin(a)
		var A := v(Vector3(c * 0.02 * l, y0, s * 0.02 * l), k1)
		var B := v(Vector3(c * l * 0.55 - s * w, y0 + up, s * l * 0.55 + c * w), k2)
		var C := v(Vector3(c * l * 0.55 + s * w, y0 + up, s * l * 0.55 - c * w), k2)
		var D := v(Vector3(c * l, y0 + up - dr, s * l), k2)
		f([A, B, C, C, B, D])
	func rod(P: Array, r: float) -> void:
		var was := []
		for i in P.size():
			var q := r * (1.0 - 0.55 * i / (P.size() - 1.0))
			var row := []
			for j in 4:
				var a := j / 4.0 * TAU
				row.append(v(P[i] + Vector3(0, cos(a) * q, sin(a) * q), 0.0, Vector3(0, cos(a), sin(a))))
			if was:
				for j in 4:
					var e := (j + 1) % 4
					f([was[j], row[j], was[e], was[e], row[j], row[e]])
			was = row
	func mesh() -> ArrayMesh:
		var a := []
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = p
		a[Mesh.ARRAY_NORMAL] = n
		a[Mesh.ARRAY_TEX_UV] = k
		a[Mesh.ARRAY_TEX_UV2] = side
		a[Mesh.ARRAY_INDEX] = ix
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		return m

func _tuft(seed_: int) -> ArrayMesh:
	var R := RandomNumberGenerator.new()
	R.seed = seed_ * 7919
	var m := Make.new()
	for k in 7:
		var a := k / 7.0 * 6.283 + R.randf() * 0.8
		var d := R.randf() * 0.17
		var o := Vector2(cos(a * 1.7), sin(a * 1.7)) * d
		var w := 0.017 + R.randf() * 0.012
		var h := 0.55 + R.randf() * 0.45
		var lean := 0.10 + R.randf() * 0.2
		var dx := cos(a)
		var dz := sin(a)
		var i := m.p.size()
		for tw in [[0.0, 1.0], [0.5, 0.75], [1.0, 0.0]]:
			var t: float = tw[0]
			for s in ([-1.0, 1.0] if tw[1] > 0.0 else [0.0]):
				var off: Vector2 = Vector2(-dz, dx) * (w * tw[1] * s)
				m.v(Vector3(o.x + dx * lean * t * t + off.x, h * t, o.y + dz * lean * t * t + off.y), t, Vector3.UP, k / 7.0, off)
		m.f([i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4])
	return m.mesh()

func _pebble() -> ArrayMesh:
	var s := SphereMesh.new()
	s.radius = 1.0
	s.height = 2.0
	s.radial_segments = 7
	s.rings = 3
	var a := s.get_mesh_arrays()
	var p: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	for i in p.size():
		var q := p[i]
		var k := 1.0 + 0.09 * sin(q.x * 5.1 + q.y * 3.3 + q.z * 4.7)
		p[i] = Vector3(q.x * k, q.y * k * 0.62, q.z * k)
	var b := []
	b.resize(Mesh.ARRAY_MAX)
	b[Mesh.ARRAY_VERTEX] = p
	b[Mesh.ARRAY_NORMAL] = a[Mesh.ARRAY_NORMAL]
	b[Mesh.ARRAY_INDEX] = a[Mesh.ARRAY_INDEX]
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, b)
	return m

func _flower() -> ArrayMesh:
	var m := Make.new()
	m.leaf(1.0, 0.0, 0.16, 0.02, 0.5, -0.5, 0.0, 0.0)
	m.leaf(1.6, 0.0, 0.10, 0.03, 0.45, -0.5, 0.0, 0.0)
	m.leaf(4.5, 0.0, 0.5, 0.07, 0.22, 0.05, 0.0, 0.0)
	for i in 7:
		var a := i / 7.0 * 6.283
		var P := []
		for dw in [[0.02, 0.0], [0.12, 0.052], [0.12, -0.052], [0.165, 0.028], [0.165, -0.028]]:
			P.append(m.v(Vector3(cos(a) * dw[0] - sin(a) * dw[1], 0.96 + (0.03 if P else 0.0), sin(a) * dw[0] + cos(a) * dw[1]), 1.0))
		m.f([P[0], P[1], P[2], P[2], P[1], P[3], P[2], P[3], P[4]])
	var c := m.v(Vector3(0, 1.03, 0), 2.0)
	var r := []
	for i in 6: r.append(m.v(Vector3(cos(i * 1.047) * 0.05, 1.0, sin(i * 1.047) * 0.05), 2.0))
	for i in 6: m.f([c, r[i], r[(i + 1) % 6]])
	return m.mesh()

func _cone() -> ArrayMesh:
	var m := Make.new()
	var was := []
	for j in 6:
		var t := j / 5.0
		var r := 0.42 * sin(pow(t, 0.75) * 2.7 + 0.25)
		var row := []
		for i in 6:
			var a := (i + j * 0.5) / 6.0 * TAU
			row.append(m.v(Vector3(t * 1.5 - 0.75, 0.36 + cos(a) * r, sin(a) * r), float((i + j) % 2), Vector3(0.2, cos(a), sin(a))))
		if was:
			for i in 6:
				var e := (i + 1) % 6
				m.f([was[i], row[i], was[e], was[e], row[i], row[e]])
		was = row
	return m.mesh()
