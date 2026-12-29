extends Bot
## Pictures from the command line, for whoever wants to see one thing now:
##     sh tools/run.sh looks="a:0,0,45,10/b:start/c:house,90" out=C:/folder clock=20 world=snow        name:x,z[,way he looks and the eye behind him, degrees[,how high the eye looks[,how far off]]], or a place's name instead of x,z
##     sh tools/run.sh play="tp 0,0; hold forward; secs 1; act jump; secs 0.2; snap up; foe wolf 4; strip blow 8,3; open bag; snap bag" out=C:/folder
## In play= : tp x,z | go x,z | look degrees | hold act | let act | act act | key K | secs s | foe kind metres | wield weapon shield | give thing n | open board | shut | say words | snap name | strip name pictures,frames between | hud off
## W= and H= the size, hud=0 nothing on the glass, theme= and clock= as ever.

func play() -> void:
	Save.began = true
	if Main.args.get("hud") == "0": Ui.it.hud.unseen = true
	if out == "": out = ProjectSettings.globalize_path("user://")
	if Main.args.has("looks"):
		for q: String in str(Main.args.looks).split("/", false): await one(q)
	for q: String in str(Main.args.get("play", "")).split(";", false): await do(q.strip_edges())
	if Main.args.has("shot"): await pic(str(Main.args.shot))

func one(q: String) -> void:
	var n := q.get_slice(":", 0)
	var a := Array(q.get_slice(":", 1).split(","))
	if not str(a[0]).is_valid_float():
		var s := World.spot(a.pop_front())
		if a.is_empty(): a = [rad_to_deg(World.turn(q.get_slice(":", 1)))]
		a = [s.x, s.z] + a
	await tp(float(a[0]), float(a[1]))
	if a.size() > 2:
		main.view.yaw = deg_to_rad(float(a[2]))
		hero().yaw = main.view.yaw
	if a.size() > 3: main.view.pitch = deg_to_rad(float(a[3]))
	if a.size() > 4:
		main.view.want = float(a[4])
		main.view.far = main.view.want
	real = true
	await secs(1.2)
	real = false
	await pic(n)
	say("%s: %.0f, %.0f, %s" % [n, hero().at.x, hero().at.z, World.zone(hero().at.x, hero().at.z).get("say", World.kind)])

func do(q: String) -> void:
	var w := q.split(" ", false)
	if w.is_empty(): return
	var x := w[1] if w.size() > 1 else ""
	match w[0]:
		"tp": await tp(float(x.get_slice(",", 0)), float(x.get_slice(",", 1)))
		"go": want(await go(float(x.get_slice(",", 0)), float(x.get_slice(",", 1))), "he comes there")
		"look": main.view.yaw = deg_to_rad(float(x))
		"hold": hold(x)
		"let": let(x)
		"act": act(x)
		"key": tap(OS.find_keycode_from_string(x))
		"secs":
			real = true
			await secs(float(x))
			real = false
		"foe": Foes.add(x, hero().at + Vector3(sin(main.view.yaw), 0, cos(main.view.yaw)) * float(w[2] if w.size() > 2 else "4"))
		"wield": hero().wield(x, w[2] if w.size() > 2 else "")
		"give": Bag.give({"it": x}, int(w[2]) if w.size() > 2 else 1, false)
		"open": Ui.open(x)
		"shut": Ui.close()
		"say": Ui.say(q.trim_prefix("say "))
		"hud": Ui.it.hud.unseen = x == "off"
		"snap": await pic(x)
		"strip": await strip(x, int(w[2].get_slice(",", 0)), int(w[2].get_slice(",", 1)))
		_: say("!! shot.gd does not know '%s'" % q)

## A row of pictures, so many frames of 1/30 s between them, four in a line: how something moves.
func strip(n: String, many: int, between: int) -> void:
	real = true
	var all: Array[Image] = []
	for i in many:
		await RenderingServer.frame_post_draw
		all.append(get_viewport().get_texture().get_image())
		await step(maxi(1, between))
	real = false
	var s := all[0].get_size()
	var im := Image.create_empty(s.x * mini(4, many), s.y * ceili(many / 4.0), false, all[0].get_format())
	for i in many: im.blit_rect(all[i], Rect2i(Vector2i.ZERO, s), Vector2i(i % 4 * s.x, i / 4 * s.y))
	im.save_png(out.path_join(n + ".png"))
