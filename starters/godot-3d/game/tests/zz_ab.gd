extends "res://tests/try_moves.gd"
func _ready() -> void:
	m = Main.it
	Main.by_hand = true
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = 0
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)
	await get_tree().process_frame
	var A := []
	var B := []
	for round_ in 6:
		for with_ in [false, true]:
			Foes.clear()
			if with_:
				var L := ["swordsman", "axeman", "spearman", "archer", "wolf", "wolf", "boar", "captain"]
				for i in L.size(): Foes.add(L[i], m.hero.at + Vector3(sin(i * 0.8), 0, cos(i * 0.8)) * 7.0, {"hp": 1e6}).hunt()
			var t0 := Time.get_ticks_usec()
			var t := t0
			while t - t0 < 3e6:
				await get_tree().process_frame
				var u := Time.get_ticks_usec()
				var d := (u - t) / 1e6
				t = u
				m.hero.hp = 100.0
				m.view.yaw += 0.5 * d
				m.hands.run = Vector2(sin(t / 1e6), 0.3)
				m.step(minf(d, 0.05))
				if t - t0 > 1e6: (B if with_ else A).append([d * 1000.0, RenderingServer.viewport_get_measured_render_time_gpu(get_viewport().get_viewport_rid()), (Time.get_ticks_usec() - u) / 1000.0, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)])
	for q in [["without", A], ["with eight", B]]:
		var s := ""
		for k in 4:
			var l: Array = q[1].map(func(x: Array) -> float: return x[k])
			l.sort()
			s += "  %s %.1f (best tenth %.1f)" % [["frame ms", "card ms", "own ms", "draws"][k], l[l.size() / 2], l[l.size() / 10]]
		print("%s:%s" % [q[0], s])
	get_tree().quit()
