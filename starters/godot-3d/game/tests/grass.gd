extends Bot
## ALL the grass in its tiles (src/world/small.gd) is the grass it would be as one shape round the eye: the same eye twice in a world that stands still, point against point, in every kind of land
##     W=3440 H=1440 T=290 MOST=270 sh tools/play.sh grass C:/folder n=60 kinds=meadow,coast season=autumn weather=storm      a picture of what differs lies in the folder
##     ... low=1, or FLAGS="--rendering-method gl_compatibility" for the phone's and the web's own renderer
##     ... each=30     without a picture (LIGHT=1): each blade reckoned after, at so many places: none is left out that the shader would draw, and each stands within the bounds of its tile
##     ... ms=5        the card in turn: one shape, tiles, no grass; level, down and up. Only with the card free
## Whoever has changed a blade's size or how far it leans runs it with weather=storm.

const CROSS := 40      ## so many points may differ where two blades cross at one and the same depth: the one drawn last is seen, and the order is another (control=back: the one shape drawn from its last to its first differs as much)

var one: Node3D        ## the rows as one shape each
var small: Small
var shots := 0
var again := 0
var ties := 0
var points := 0
var here := []
var before := []

func play() -> void:
	Foes.clear()
	Foes.peace = true
	hero().visible = false      # the eye often stands in him
	for c in get_tree().root.find_children("*", "CanvasLayer", true, false): (c as CanvasLayer).visible = false
	for k: String in str(Main.args.get("kinds", ",".join(World.kinds()))).split(","):
		World.go(k)
		Foes.clear()
		if Main.args.has("season"): World.set_season(str(Main.args.season), true)
		if Main.args.has("weather"): World.set_weather(str(Main.args.weather), true)
		World.at_hour(float(Main.args.get("hour", 11)))
		small = World._parts.small
		_eye(World.spot("start") + Vector3(0, 2, 0), 0.0, 0.0)
		if Main.args.has("each"): _each(k)
		elif DisplayServer.get_name() != "headless":
			_one()
			if Main.args.has("ms"): await _ms(k)
			else: await _same(k)
		if faults > 8: return

## Every row once more as it was: all of it, wherever he looks.
func _one() -> void:
	one = Node3D.new()
	World.it.add_child(one)
	for r in small.rows:
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = r.mesh
		mm.instance_count = r.n
		mm.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
		for i in r.n: mm.set_instance_transform(i, Transform3D.IDENTITY)
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		var code := Shade._flat(r.mat.shader.code)
		var now := "int(INSTANCE_CUSTOM.x+.5)*2048+int(INSTANCE_CUSTOM.y+.5)"
		want(code.count(now) == 1, "the shader of %s finds its number where the test looks for it" % r.mat.shader.code.get_slice("#define", 2).strip_edges()) if code.count(now) != 1 else null
		m.shader.code = code.replace(now, "%d-1-INSTANCE_ID" % r.n if Main.args.get("control") == "back" else "INSTANCE_ID")
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		mi.material_override = m
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		one.add_child(mi)
	one.visible = false

func _way(k: String) -> void:
	small.visible = k == "tiles"
	one.visible = k == "one"

func _eye(at: Vector3, yaw: float, pitch: float) -> void:
	before = here
	here = [at, yaw, pitch]
	View.cam.global_transform = Transform3D(Basis.from_euler(Vector3(pitch, yaw, 0)), at)
	World.walkers = [at + Vector3(sin(yaw), -1.5, cos(yaw)) * -1.5] as Array[Vector3]
	World.step(0.0, at)
	if one == null or not is_instance_valid(one): return
	for i in small.rows.size():      # what the world tells the grass by its own materials: the colours, whose feet go there
		var to: ShaderMaterial = one.get_child(i).material_override
		for u: Dictionary in to.shader.get_shader_uniform_list(): to.set_shader_parameter(u.name, small.rows[i].mat.get_shader_parameter(u.name))

func _shoot(k: String) -> Image:
	_way(k)
	await RenderingServer.frame_post_draw
	return get_viewport().get_texture().get_image()

## Tiles first, in the very frame the eye has moved in, so that nothing may be late; then the one shape; then tiles once more. The first frame after a leap is not wholly what the next is, whatever is drawn (things change
## their shapes): where it differs the leap is made once more with the one shape, first frame against first frame.
func _pair(say_: String) -> bool:
	var a := await _shoot("tiles")
	var b := await _shoot("one")
	var c := await _shoot("tiles")
	shots += 1
	var x := _differ(a, b)
	var y := _differ(c, b)
	if x[0] > CROSS and before:
		var now := here
		_eye.callv(before)
		await _shoot("one")
		_eye.callv(now)
		b = await _shoot("one")
		x = _differ(a, b)
		again += 1
	if y[0]:
		ties += 1
		points += y[0]
	if maxi(x[0], y[0]) <= CROSS: return true
	say("!! %s: %d points differ in the first frame, by %d at the most, in %s; %d afterwards, by %d, in %s" % ([say_] + x + y))
	if out:
		a.save_png(out.path_join("differs%d_tiles.png" % shots))
		b.save_png(out.path_join("differs%d_one.png" % shots))
	return false

## How many points differ by more than one part of 255, by how much at the most, and where.
func _differ(a: Image, b: Image) -> Array:
	var x := a.get_data()
	var y := b.get_data()
	if x == y: return [0, 0, ""]
	var most := int(a.compute_image_metrics(b, false).max)
	if most <= 1: return [0, 0, ""]
	var n := 4 if a.get_format() == Image.FORMAT_RGBA8 else 3
	var many := 0
	var box := Rect2i()
	for i in range(0, x.size(), n):
		if absi(x[i + 1] - y[i + 1]) <= 1 and absi(x[i] - y[i]) <= 1 and absi(x[i + 2] - y[i + 2]) <= 1: continue
		var q := Vector2i(i / n % a.get_width(), i / n / a.get_width())
		box = Rect2i(q, Vector2i.ONE) if many == 0 else box.expand(q)
		many += 1
	return [many, most, box]

## Somewhere by lot; now and then out beyond the land's edge or in the water.
func _spot() -> Vector2:
	var l := (Land.x1 - Land.x0) * 0.5
	var p := Vector2.ZERO
	for i in 60:
		p = Vector2(randf_range(-l, l), randf_range(-l, l)) * 1.02
		if World.water(p.x, p.y) < -1e8 or randf() < 0.1: break
	return p

func _same(k: String) -> void:
	var n := int(Main.args.get("n", 8))
	var good := 0
	var was := shots
	ties = 0
	points = 0
	again = 0
	while shots - was < n:
		var p := _spot()
		for v in 4:      # a few ways to look, the eye moved a little between: the counts are those of a moment ago
			p += Vector2(randf_range(-0.45, 0.45), randf_range(-0.45, 0.45))
			var at := Vector3(p.x, maxf(World.height(p.x, p.y), World.water(p.x, p.y)) + [0.5, 1.6, 2.6, 5.0, 14.0][randi() % 5], p.y)
			var pitch: float = [0.0, -0.15, -0.4, -0.9, -1.5, 0.3, 0.7, 1.3][randi() % 8]
			_eye(at, randf() * TAU, pitch)
			if await _pair("%s at %.1f, %.1f, %.1f, yaw %.2f, pitch %.2f" % [k, at.x, at.y, at.z, here[1], pitch]): good += 1
			if faults > 8: return
	want(good == shots - was, "%s: %d of %d pictures the same; in %d of them blades crossed, %d points in all; %d leaps made again; wind %.1f, %.1f" % [k, good, shots - was, ties, points, again, World.now.blow.x, World.now.blow.y])

func _each(k: String) -> void:
	var seen := 0
	var beside := 0
	var late := 0
	var bare := 0
	var drawn := 0
	var all := 0
	for r in small.rows: all += r.n
	var n := int(Main.args.each)
	var p := Vector2.ZERO
	for i in n:
		p = _spot() if i % 3 == 0 else p + Vector2.from_angle(randf() * TAU) * randf_range(0.1, 14.0)      # thrown far, then a step or some
		small.look(Vector3(p.x, 3.0, p.y))
		for r in small.rows:
			var lean := Vector4.ONE * r.side + small.gale * r.leans
			for t in r.tile.size():
				var mi := r.tile[t]
				var B := mi.custom_aabb
				var S := mi.multimesh.buffer
				var many := mi.multimesh.visible_instance_count if mi.visible else 0
				drawn += many
				for q in range(randi() % 5, S.size() / 16, 5):      # one in five of them, by lot
					var s := _seed(int(S[q * 16 + 12]) * 2048 + int(S[q * 16 + 13]), r.own)
					var x := fposmod(s.x * r.span - p.x + r.span * 0.5, r.span) - r.span * 0.5
					var z := fposmod(s.y * r.span - p.y + r.span * 0.5, r.span) - r.span * 0.5
					if x * x + z * z >= pow(lerpf(r.from, r.to, fmod(s.z * 61.0 + s.w * 17.0, 1.0)), 2.0): continue
					seen += 1
					x += p.x
					z += p.y
					var h := Land.height(x, z)
					if q >= many:
						if r.bare[t] and h < r.dry.x and Land.coast(x, z) < r.dry.y: bare += 1
						else: late += 1
					elif x - lean.x < B.position.x - 1e-3 or x + lean.z > B.end.x + 1e-3 or z - lean.y < B.position.z - 1e-3 or z + lean.w > B.end.z + 1e-3 or h - r.up.x < B.position.y - 1e-2 or h + r.up.y > B.end.y + 1e-2: beside += 1
	want(late == 0 and beside == 0 and seen > 1000, "%s: %d places, %d near enough to be there: %d left out though they grow, %d reaching out of their tile; %d not drawn for they would stand in the sea; of all %.2f are handed on" % [k, n, seen, late, beside, bare, float(drawn) / n / all])

func _seed(id: int, own: int) -> Vector4:
	var v := Vector4.ZERO
	var h := (id * 747796405 + own * 2891336453 + 1) & 0xffffffff
	for i in 4:
		h = (h * 747796405 + 2891336453) & 0xffffffff
		var w := (((h >> ((h >> 28) + 4)) ^ h) * 277803737) & 0xffffffff
		v[i] = (((w >> 22) ^ w) >> 8) / 16777216.0
	return v

func _ms(k: String) -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = 0
	var S := RenderingServer
	var vp := get_viewport().get_viewport_rid()
	S.viewport_set_measure_render_time(vp, true)
	var s := World.spot("start")
	for look_: Array in [["level", -0.12], ["down", -0.7], ["up", 1.2]]:
		var G := {"one": 0.0, "tiles": 0.0, "none": 0.0}
		var P := G.duplicate()
		var D := G.duplicate()
		for turn in 4:
			_eye(s + Vector3(0, 2.6, 0), turn * TAU / 4.0 + 0.3, look_[1])
			var g := {"one": [], "tiles": [], "none": []}
			for n in int(Main.args.ms):
				for w: String in ([["tiles", "one", "none"], ["one", "none", "tiles"], ["none", "tiles", "one"]][n % 3] as Array):
					_way(w)
					for i in 4: await S.frame_post_draw
					if n == 0:
						P[w] += S.viewport_get_render_info(vp, S.VIEWPORT_RENDER_INFO_TYPE_VISIBLE, S.VIEWPORT_RENDER_INFO_PRIMITIVES_IN_FRAME) / 4e6
						D[w] += S.viewport_get_render_info(vp, S.VIEWPORT_RENDER_INFO_TYPE_VISIBLE, S.VIEWPORT_RENDER_INFO_DRAW_CALLS_IN_FRAME) / 4.0
					for i in 14:
						await S.frame_post_draw
						g[w].append(S.viewport_get_measured_render_time_gpu(vp))
			for w: String in g:
				g[w].sort()
				G[w] += g[w][int(g[w].size() * 0.1)] / 4.0
		say("%-12s %-5s the card: one shape %.2f ms, tiles %.2f, no grass %.2f; million triangles %.2f, %.2f, %.2f; things drawn %d, %d, %d" % [k, look_[0], G.one, G.tiles, G.none, P.one, P.tiles, P.none, D.one, D.tiles, D.none])
