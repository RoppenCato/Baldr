extends "res://tests/try_moves.gd"
## The doors other systems use (heads of src/fight.gd and src/foes.gd), each tried once and measured:   sh tools/run.sh bot=try_doors world=flat out=C:/folder
var bad := 0

func say(what: String, ok: bool, more := "") -> void:
	if not ok: bad += 1
	print("%s %s%s" % ["ok     " if ok else "!! NOT", what, ": " + more if more else ""])

func _ready() -> void:
	m = Main.it
	Main.by_hand = true
	out = Main.args.get("out", OS.get_user_data_dir())
	await get_tree().process_frame
	await one(10)
	var h := m.hero
	var fell := []
	var struck := []
	Foes.it.fell.connect(func(b: Foe, by: Dictionary) -> void: fell.append([b.name_, by]))
	h.struck.connect(func(b: Foe, n: float) -> void: struck.append(n))
	var f := Vector3(sin(h.yaw), 0, cos(h.yaw))
	# a row over the row
	Foes.clear()
	var b := Foes.add("wolf", h.at + f * 5.0, {"name": "Old Grey", "hp": 200, "blow": 30, "run": 7.0, "size": 1.3, "tint": "8a8a92", "level": 7, "xp": 60, "own": "kept"})
	say("Foes.add with a row", b.hp == 200.0 and b.hp_max == 200.0 and b.name_ == "Old Grey" and b.level == 7 and b.K.xp == 60 and b.K.own == "kept" and b.K.blow == 30, "tall %.2f r %.2f" % [b.K.tall, b.K.r])
	await one(30)
	# a plain skill's blow
	var hp := b.hp
	var at := b.at
	var r := Fight.land(b, 25.0, {})
	say("Fight.land takes just what it is told", r == "hit" and absf(hp - b.hp - 25.0) < 0.01, "%s %.1f" % [r, hp - b.hp])
	await one(1)
	say("and holds the breath as a blow does", Fight.pause > 0.0 or Fight._lead > 0.0)
	await one(40)
	say("it is thrown back a little", b.at.distance_to(at) > 0.15, "%.2f m" % b.at.distance_to(at))
	# a push
	Foes.clear()
	b = Foes.add("swordsman", h.at + f * 3.0, {"yaw": h.yaw + PI, "hp": 500, "still": true})
	await one(5)
	at = b.at
	Fight.land(b, 10.0, {"push": 4.0})
	await one(70)
	say("push of 4 m", absf(b.at.distance_to(at) - 4.4) < 1.0, "%.2f m" % b.at.distance_to(at))
	# a stun
	Foes.clear()
	b = Foes.add("swordsman", h.at + f * 2.0, {"yaw": h.yaw + PI, "hp": 500})
	b.hunt()
	await one(60)
	Fight.land(b, 10.0, {"stun": 3.0, "big": true})
	var t := 0.0
	while t < 6.0 and (b.st == "rest" or t < 0.1):
		await one()
		t += dt
	say("stun of 3 s", absf(t - 3.0) < 0.35, "%.2f s" % t)
	# slowed
	Foes.clear()
	b = Foes.add("wolf", h.at + f * 45.0, {"hp": 500, "leash": 1e6})
	b.hunt()
	await one(80)
	var quick := b.v
	b.slow(0.4, 3.0)
	await one(60)
	say("slowed to 0.4", absf(b.v / quick - 0.4) < 0.08, "%.2f of %.2f m/s" % [b.v, quick])
	await one(150)
	say("and quick again after", b.v / quick > 0.9 or b.d < 12.0, "%.2f" % b.v)
	# his and theirs
	Foes.clear()
	b = Foes.add("swordsman", h.at + f * 1.7, {"yaw": h.yaw + PI, "hp": 500, "still": true, "block": 0})
	Fight.his = func(_n: float, _b: Foe, _o: Dictionary) -> float: return 77.0
	Fight.theirs = func(_n: float, _b: Foe, _A: Dictionary) -> float: return 3.0
	await one(20)
	hp = b.hp
	H_strike()
	await one(40)
	say("Fight.his reckons his blow", absf(hp - b.hp - 77.0) < 0.01, "%.1f" % (hp - b.hp))
	hp = h.hp
	Fight.struck(20.0, b, {})
	say("Fight.theirs reckons theirs", absf(hp - h.hp - 3.0) < 0.01, "%.1f" % (hp - h.hp))
	Fight.his = Callable()
	Fight.theirs = Callable()
	await one(60)
	# a stroke lent to a skill, and a leap
	var on := []
	say("Fight.skill", Fight.skill("heavy", {"on": func() -> void: on.append(m.clock)}))
	var t0 := m.clock
	await one(60)
	say("its blow lands once", on.size() == 1, "after %.2f s" % (on[0] - t0 if on else -1.0))
	Foes.clear()
	at = h.at + Vector3(f.z, 0, -f.x) * 6.0
	on = []
	say("Fight.leap", Fight.leap(at, 6.0, {"on": func() -> void: on.append(h.at)}))
	var top := h.at.y
	for i in 80:
		await one()
		top = maxf(top, h.at.y)
	say("he comes down where he was sent", on.size() == 1 and Vector2(h.at.x - at.x, h.at.z - at.z).length() < 0.6, "%.2f m off, %.2f m up" % [Vector2(h.at.x - at.x, h.at.z - at.z).length(), top - h.at.y])
	# falling, and told of
	fell.clear()
	b = Foes.add("boar", h.at + f * 3.0, {"name": "Tusk"})
	await one(5)
	say("dead", Fight.land(b, 999.0) == "dead" and b.dead)
	say("Foes.it.fell", fell.size() == 1 and fell[0][0] == "Tusk" and fell[0][1].him and fell[0][1].how == "skill", str(fell))
	say("hero.struck", struck.size() >= 5, str(struck.size()))
	# taken away, nothing left
	var n0 := Foes.it.get_child_count()
	Arrows.it.send({"p": h.at + Vector3(0, 2, 0), "v": f * 30.0 + Vector3(0, 20, 0), "g": 4.0, "d": 1.0})
	for k in ["wolf", "boar", "deer", "archer", "captain"]: Foes.add(k, h.at + f * 8.0 + Vector3(randf() * 6.0, 0, randf() * 6.0)).hunt()
	await one(90)
	Foes.clear()
	await one(3)
	say("Foes.clear leaves nothing", Foes.list.is_empty() and Foes.it.get_child_count() == 0 and Arrows.it.fly.is_empty() and Fight.near == null, "%d before, now %d; arrows %d" % [n0, Foes.it.get_child_count(), Arrows.it.fly.size()])
	# another land
	Foes.add("wolf", h.at + f * 8.0)
	h.place(World.go("desert"))
	await one(5)
	say("World.go empties them", Foes.list.is_empty() and absf(h.at.y - World.floor_at(h.at.x, h.at.z, h.at.y + 0.3)) < 0.1)
	print("BOT: %s" % ("no faults" if bad == 0 else "%d faults" % bad))
	get_tree().quit()

func H_strike() -> void:
	m.hands.press("strike")
	m.hands.release("strike")
