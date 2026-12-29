extends Node
func _ready() -> void:
	var m: Main = Main.it
	Main.by_hand = true
	await get_tree().process_frame
	var h: Hero = m.hero
	h.wield("sword", "shield")
	h.yaw = 0.0
	m.view.yaw = 0.0
	m.view.pitch = 0.16
	print("hand ", h.weapon, " bears ", h.in_hand, " at ", h.at)
	var f := FileAccess.open(Main.args.out + "/new" + Main.args.get("n", "") + ".csv", FileAccess.WRITE)
	var spin := false
	var k := {"w": 0.0, "s": 0.0, "a": 0.0, "d": 0.0, "shift": 0.0}
	for l in FileAccess.get_file_as_string(Main.args.seq).split("\n", false):
		var w := l.split(" ", false)
		for c in (w[1].split(",") if w.size() > 2 else PackedStringArray()):
			match c:
				"lmb1": m.hands.press("strike")
				"lmb0": m.hands.release("strike")
				"rmb1": m.hands.press("guard")
				"rmb0": m.hands.release("guard")
				"jump": m.hands.jump = true
				"dash": m.hands.dodge = true
				"sneak1": m.hands.sneak = true
				"sneak0": m.hands.sneak = false
				"axe": h.wield("axe", "shield")
				"spear": h.wield("spear", "shield")
				"fists": h.wield("fists", "")
				"spin": spin = true
				"nospin": spin = false
				"bow": h.wield("bow", "shield")
				_: k[c.left(-1)] = float(c.right(1))
		for i in int(w[-1]):
			if spin: m.view.yaw -= 2.0 / 60.0
			m.hands.run = Vector2(k.d - k.a, k.w - k.s)
			m.hands.sprint = k.shift > 0.0
			m.step(1.0 / 60.0)
			if i % 8 == 0: await get_tree().process_frame
			var e: Vector3 = View.cam.global_position - h.at
			var bones := ""
			for n: String in ["Head", "Spine2", "RightHand", "LeftHand", "RightFoot", "LeftFoot"]:
				var q: Vector3 = (h.fig.bone(n).origin - h.at).rotated(Vector3.UP, -h.yaw)
				bones += ";%.4f;%.4f;%.4f" % [q.x, q.y, q.z]
			f.store_line("%s;%d;%.4f;%.4f;%.4f;%.4f;%.4f;%.4f;%.4f;%s;%.4f;%.4f;%.3f;%.4f" % [w[0], i, h.at.x, h.at.y, h.at.z, h.yaw, e.length(), e.y, View.cam.global_rotation.y, str(h.one.get("name", "")) + str(h.one.get("track", "")), h.one.get("t", 0.0), Fight.draw, View.cam.fov, Vector2(h.v.x, h.v.z).length()] + bones)
	f.close()
	get_tree().quit()
