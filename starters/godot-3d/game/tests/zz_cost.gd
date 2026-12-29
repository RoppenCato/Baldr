extends Bot
# the same eight, with one thing at a time taken away
func play() -> void:
	Save.began = true
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = 0
	var v := get_viewport().get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(v, true)
	await step(5)
	var ways := ["none", "eight", "no shadow", "hidden", "no tick"]
	var got := {}
	for r in 3:
		for w: String in ways:
			Foes.clear()
			if w != "none":
				for i in 8: Foes.add("swordsman", hero().at + Vector3(sin(i * 0.8), 0, cos(i * 0.8)) * 7.0, {"hp": 1e6}).hunt()
			await get_tree().process_frame
			if w == "no shadow":
				for b in Foes.list: for m in b.find_children("*", "GeometryInstance3D", true, false): m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			var t0 := Time.get_ticks_usec()
			var was := t0
			while was - t0 < 2.4e6:
				await get_tree().process_frame
				var u := Time.get_ticks_usec()
				var d := (u - was) / 1e6
				was = u
				hero().hp = 100.0
				var o := Time.get_ticks_usec()
				if w == "no tick": pass
				else: main.step(minf(d, 0.05))
				if w == "hidden": for b in Foes.list: b.visible = false
				if was - t0 > 0.8e6:
					if not got.has(w): got[w] = []
					got[w].append([d * 1000.0, RenderingServer.viewport_get_measured_render_time_gpu(v), RenderingServer.viewport_get_measured_render_time_cpu(v), (Time.get_ticks_usec() - o) / 1000.0])
	for w: String in ways:
		var s := ""
		for k in 4:
			var l: Array = got[w].map(func(x: Array) -> float: return x[k])
			l.sort()
			s += "  %s %.2f" % [["frame", "card", "processor", "ours"][k], l[l.size() / 2]]
		print("COST %-10s %s" % [w, s])
