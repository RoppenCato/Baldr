extends SceneTree
## A thing of library/models/ made into a shape of the Godot starter (game/shapes/<name>.res: its colours in CUSTOM0, drawn with shaders/held.gdshader):
##   godot --path <game> --headless --audio-driver Dummy --script <here>/to_shape.gd -- <in.glb> <out.res> [far]
## Only the nearest shape is taken, with `far` only the farthest. Then name it: "shape" in game/data/weapons.json. For things in one piece without bones; needles (a second picture part) are left out.

func _init() -> void:
	var a := OS.get_cmdline_user_args()
	var d := GLTFDocument.new()
	var st := GLTFState.new()
	if a.size() < 2 or d.append_from_file(a[0], st) != OK:
		print("cannot read; use: -- in.glb out.res [far]")
		quit(1)
		return
	var sc := d.generate_scene(st)
	var all := sc.find_children("*", "MeshInstance3D", true, false)
	var m: Mesh = (all[-1 if a.has("far") else 0] as MeshInstance3D).mesh
	var s := m.surface_get_arrays(0)
	var col: PackedColorArray = s[Mesh.ARRAY_COLOR]
	var c := PackedByteArray()
	c.resize(col.size() * 4)
	for i in col.size():
		var k := col[i].linear_to_srgb()      # the file's colours are linear, the shader wants them as painted
		c[i * 4] = roundi(clampf(k.r, 0, 1) * 255.0)
		c[i * 4 + 1] = roundi(clampf(k.g, 0, 1) * 255.0)
		c[i * 4 + 2] = roundi(clampf(k.b, 0, 1) * 255.0)
		c[i * 4 + 3] = roundi(clampf(col[i].a, 0, 1) * 255.0)
	var o := []
	o.resize(Mesh.ARRAY_MAX)
	for k in [Mesh.ARRAY_VERTEX, Mesh.ARRAY_NORMAL, Mesh.ARRAY_INDEX]: o[k] = s[k]
	o[Mesh.ARRAY_CUSTOM0] = c
	var out := ArrayMesh.new()
	out.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, o, [], {}, (Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT) | Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES)
	var err := ResourceSaver.save(out, a[1], ResourceSaver.FLAG_COMPRESS)
	print("SHAPE ", a[1], "  ", col.size(), " corners  ", out.get_aabb(), "  ", error_string(err))
	sc.free()
	quit()
