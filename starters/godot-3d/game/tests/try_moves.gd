extends Node
## Plays a line of commands at an even 60 frames a second and takes pictures: bot=try_moves do="run 0,1; secs 1; pic a; hold strike; ..." out=C:/folder
##   run x,y | sprint 0/1 | sneak 0/1 | guard 0/1 | hold name | let name | tap name | secs t | eye yaw,pitch,far (from him; "side" 1.57) | pic name | crop name | tp x,z,yaw | wield weapon,shield | foe kind,before,left[,still] | foes | clear | tally | tell | fight secs,how | dt n (frames a second)
var m: Main
var out := ""
var dt := 1.0 / 60.0
var eye_off: Variant = null

func _ready() -> void:
	m = Main.it
	Main.by_hand = true
	out = Main.args.get("out", OS.get_user_data_dir())
	DirAccess.make_dir_recursive_absolute(out)
	await get_tree().process_frame
	for c: String in Main.args.get("do", "").split(";", false):
		var w := c.strip_edges().split(" ", false)
		await act(w[0], w[1] if w.size() > 1 else "")
	get_tree().quit()

func nums(s: String) -> Array:
	var l := []
	for q in s.split(","): l.append(float(q))
	return l

func one(n := 1) -> void:
	for i in n:
		m.step(dt)
		if DisplayServer.get_name() != "headless": await get_tree().process_frame

func act(c: String, a: String) -> void:
	var H: Hands = m.hands
	match c:
		"run": H.run = Vector2(nums(a)[0], nums(a)[1])
		"sprint", "sneak", "walk", "guard": H.set(c, a == "1")
		"hold": H.press(a)
		"let": H.release(a)
		"tap":
			if a in ["strike", "guard"]:
				H.press(a)
				H.release(a)
			else: H.set(a, true)
			await one()
		"secs": await one(roundi(float(a) / dt))
		"dt": dt = 1.0 / float(a)
		"eye":
			var q := nums(a)
			m.view.yaw = m.hero.yaw + q[0]
			m.view.pitch = q[1]
			if q.size() > 2: m.view.want = q[2]
		"look": m.view.yaw = float(a)
		"tp":
			var q := nums(a)
			m.hero.place(Vector3(q[0], 0, q[1]), q[2] if q.size() > 2 else m.hero.yaw)
			m.view.yaw = m.hero.yaw
		"wield":
			var q := a.split(",")
			m.hero.wield(q[0], q[1] if q.size() > 1 else "", q.size() > 2)
		"foe":
			var q := a.split(",")
			var f := Vector3(sin(m.hero.yaw), 0, cos(m.hero.yaw))      # so far before him, and to his left
			Foes.add(q[0], m.hero.at + f * float(q[1]) + Vector3(f.z, 0, -f.x) * float(q[2]), {"yaw": m.hero.yaw + PI, "still": q.size() > 3})
		"foes":
			for b in Foes.list: print("  %s %s hp %.0f d %.2f at %.2f %.2f %.2f v %.2f up %.2f open %.2f" % [b.kind, b.st, b.hp, b.d, b.at.x, b.at.y, b.at.z, b.v, b.up, b.open])
		"clear": Foes.clear()
		"skill": Fight.skill(a, {})
		"aim":      # so long he lays the middle of the picture on the nearest foe, as a player would
			for i in roundi(float(a) / dt):
				if Fight.near == null and Foes.list.is_empty(): break
				var b: Foe = Foes.list[0]
				for q: Foe in Foes.list: if q.alive and q.d < b.d: b = q
				var T := View.cam.global_transform
				var to: Vector3 = (b.at + Vector3(0, b.K.tall * 0.55, 0) - T.origin).normalized()
				var f := -T.basis.z
				m.view.yaw += clampf(angle_difference(atan2(f.x, f.z), atan2(to.x, to.z)), -0.05, 0.05)
				m.view.pitch -= clampf(asin(to.y) - asin(f.y), -0.03, 0.03)
				await one()
		"fight": await fight(float(a.get_slice(",", 0)), a.get_slice(",", 1) if a.contains(",") else "well")
		"tally": print(Fight.tally)
		"side":      # a picture of him from where he is not looked at: yaw round him, height, far
			var q := nums(a)
			eye_off = q if a else null
		"tell": print("t %.3f at %.3f %.3f %.3f yaw %.3f v %.2f %.2f clip %s hp %.1f breath %.1f eye %.2f" % [m.clock, m.hero.at.x, m.hero.at.y, m.hero.at.z, m.hero.yaw, Vector2(m.hero.v.x, m.hero.v.z).length(), m.hero.v.y, m.hero.clip, m.hero.hp, m.hero.breath, m.view.got])
		"pic": await pic(a)

## He fights whoever is near for so long, or until one side is down. how: well (guards when a blow is about to land, bashes a raised shield), mash (only strikes), stand (does nothing)
func fight(secs: float, how: String) -> void:
	var H: Hands = m.hands
	var h := m.hero
	var t := 0.0
	var up := 0.0
	var was := {}
	while t < secs and not h.down and Foes.list.any(func(b: Foe) -> bool: return b.alive):
		var near: Foe = null
		for b in Foes.list: if b.alive and (near == null or b.d < near.d): near = b
		if near:
			m.view.yaw = lerp_angle(m.view.yaw, atan2(near.at.x - h.at.x, near.at.z - h.at.z), 0.25)
			for b in Foes.list:
				var s := b.st if b.alive else "dead"
				if was.get(b, "") != s and Main.args.has("say"): print("  %.2f %s %s d %.2f hp %.0f / his %.0f" % [t, b.kind, s, b.d, b.hp, h.hp])
				was[b] = s
		H.run = Vector2.ZERO
		if how != "stand" and near:
			if near.d > 1.9: H.run = Vector2(0, 1)
			if how == "well":
				for b in Foes.list: if b.alive and b.ripe() > 0.6 and up <= 0.0: up = 0.35
				up -= dt
				if up > 0.0 and not H.guard: H.press("guard")
				elif up <= 0.0 and H.guard: H.release("guard")
				if up > 0.0 and near.up > 0.0 and near.d < 1.9: H.press("strike"); H.release("strike")
			if up <= 0.0 and near.d < 2.2 and fmod(t, 0.3) < dt:
				H.press("strike")
				H.release("strike")
		await one()
		t += dt
	H.run = Vector2.ZERO
	H.release("guard")
	print("FIGHT %s: %.1f s, his hp %.0f, left %d of %d, %s" % [how, t, h.hp, Foes.list.filter(func(b: Foe) -> bool: return b.alive).size(), Foes.list.size(), Fight.tally])

func pic(n: String) -> void:
	if eye_off is Array and eye_off.size() > 2:
		var h := m.hero
		var a: float = h.yaw + eye_off[0]
		var at: Vector3 = h.at + Vector3(0, 1.0, 0) + Vector3(sin(h.yaw), 0, cos(h.yaw)) * (eye_off[3] if eye_off.size() > 3 else 0.0)
		var from: Vector3 = at + Vector3(sin(a) * eye_off[2], eye_off[1], cos(a) * eye_off[2])
		View.cam.global_transform = Transform3D(Basis.looking_at(at - from), from)
		View.cam.fov = 40.0
		Fig.look_from(View.cam.global_transform)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(out + "/" + n + ".png")
