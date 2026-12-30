extends Bot
## ALL his arms: at a run neither hangs back nor are both behind him at once, and the hand with nothing in it takes part in every blow
##
## Robin, 2026-12-29 (Skargard): "His arms are moving a little behind his body when running, it looks a bit weird" and "His left arm is just hanging dead when attacking".
## Pictures from the side: sh tools/play.sh arms C:/folder

const STEPS := 40

## A hand against his own trunk: x out to its side, y over the hips, z before him (metres), and w how far forward the upper arm leans (degrees).
func _hand(left: bool) -> Vector4:
	var B: Body = hero().body
	var up := Body.L_ARM if left else Body.R_ARM
	var chest := (B.G[Body.SPINE1] * B.back[Body.SPINE1]).normalized()
	var n := (B.P[Body.NECK] - B.P[Body.HIPS]).normalized()
	var f := chest * Vector3(0, 0, 1)
	f = (f - n * f.dot(n)).normalized()
	var l := n.cross(f).normalized()
	var h := B.P[up + 2] + B.G[up + 2] * Vector3(0, 0.07, 0) - B.P[Body.HIPS]
	var u := B.P[up + 1] - B.P[up]
	return Vector4(h.dot(l) * (1.0 if left else -1.0), h.dot(n), h.dot(f), rad_to_deg(atan2(u.dot(f), -u.dot(n))))

func _gait(name_: String) -> void:
	await secs(1.2)
	var lean := Vector2.ZERO
	var both := 0
	for i in STEPS:
		await step()
		var a := _hand(true)
		var b := _hand(false)
		lean += Vector2(a.w, b.w) / STEPS
		if a.z < 0.0 and b.z < 0.0: both += 1
	want(lean.x > -22.0 and lean.y > -22.0, "%s: his upper arms lean %.0f and %.0f degrees in the middle of their swing" % [name_, lean.x, lean.y])
	want(both == 0, "%s: both hands behind him in %d of %d looks" % [name_, both, STEPS])
	await pic(name_)

func play() -> void:
	Foes.peace = true
	var s := World.spot("start")
	await tp(s.x, s.z)
	for w: String in ["", "sword", "spear"]:
		hero().wield(w, "")
		hold("forward")
		await _gait("run " + (w if w else "with nothing"))
		if w == "":
			hold("sprint")
			await _gait("sprint")
			let("sprint")
		let("forward")
		await secs(0.8)
		await tp(s.x, s.z)
	for w: String in ["sword", "axe"]:
		hero().wield(w, "")
		await secs(0.8)
		for k in 3:
			act("strike")
			var lo := Vector3.INF
			var hi := -Vector3.INF
			var least := 9.0
			for i in 14:
				await step()
				if hero().one.is_empty(): break
				var a := _hand(true)
				lo = lo.min(Vector3(a.x, a.y, a.z))
				hi = hi.max(Vector3(a.x, a.y, a.z))
				least = minf(least, a.y)
				if i == 5: await pic("%s_%d" % [w, k + 1])
			if lo.x > 9.0: continue
			want(lo.distance_to(hi) > 0.15 and least > 0.0, "%s, blow %d: his free hand goes %.2f m and is never lower than %.2f m over his hips" % [w, k + 1, lo.distance_to(hi), least])
			await secs(0.05)
		await secs(1.0)
