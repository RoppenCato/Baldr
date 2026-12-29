#!/usr/bin/env node
// collect-sounds: takes the best sounds and music of a finished game into the library, under plain names, by theme.
//
//   node library/tools/collect-sounds.mjs            (then: node library/tools/build-sound-board.mjs)
//
// It only reads the games' folders. Each set below is a folder in library/sounds/<pack>/ with its files and a set.json:
// what each sound is for, how loud to play it, whether it goes round, where it came from. A line is
//   new name = name in the game | what it is
// A game that is not on this computer is skipped: its sets here stay as they are. To add a game, add its reader below.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BESIDE = path.resolve(LIB, '..', '..');                                   // the folder Baldr lies in, where the games are
const SKARGARD = process.env.SKARGARD || path.join(BESIDE, 'SG 3D');
const SHOOTER = process.env.SHOOTER || path.join(BESIDE, 'Shooter');
const FFMPEG = process.env.FFMPEG || [path.join(BESIDE, 'ffmpeg/bin/ffmpeg.exe')].find(f => fs.existsSync(f)) || 'ffmpeg';

const WORLD = {
  steps: ['Steps, jumping and swimming', 'one foot a file, five to eight takes: never the same twice running', `
step_grass | on grass
step_sand | on dry sand
step_wetsand | on wet sand
step_mud | in mud
step_snow | in snow
step_rock | on rock
step_stone | a hard foot on bare stone
step_gravel | on gravel
step_wood | on boards
step_cobble | on cobbles
step_ice | on ice
step_water | in shallow water
step_mail = mail_step | mail and buckles, laid over a step
feet_many | many feet running
snow_walker = snow_steps | somebody goes by in the snow
jump | a jump
land | landing
swim | a swimming stroke
splash | into the water
puddle | through a puddle`],
  fight: ['Blades, shields and blows', 'hits and blocks are cut to begin at once; play the warning well before the blow', `
swish | a swing
swish_heavy = heavy | a heavy swing
swish_spear = spear | a spear's thrust
swish_great | a two-handed swing
hit | a blow lands on a body
hit_club = club | a club lands
hit_great | a two-handed blow lands
hit_maul | a great hammer lands
hit_spikes | a morning star lands
hit_mace = arms.mace | a mace lands
hit_axe = arms.axe | an axe bites
hit_knife = arms.knife | a knife goes in
hit_iron | iron on iron
hit_mail | on mail
hit_scales = hit_lamellar | on small plates
hit_padded | on a padded coat
hit_helmet = hithelm | on a helmet
hit_shield = hitshield | on a shield
hit_shield_painted = hit_painted | on a painted shield
hit_shield_bound = hit_bound | on a shield bound with iron
block | blocked
parry_clear = parry | parried, clear
parry_singing = parry@b | parried, the blade sings
parry_iron_oak = parry@c | parried, iron and oak
parry_dry = parry@d | parried, dry
guard_broken = gbreak | the guard is broken
shield_up = shieldup | the shield goes up: boards and straps
shield_up_firm = shieldup@b | the shield goes up: a firm snap
shield_up_straps = shieldup@c | the shield goes up: straps pulled tight
shield_stop | your blow stops on a shield
shield_break | a shield beaten aside
shields_close | a line of shields shuts
shields_beat | blades beaten on shields
shield_wall_breaks = line_breaks | the wall of shields breaks
dodge = dash | a dodge
weapon_drawn = draw | taken in hand
leap_slam | a leap, the blow into the ground
leap_stab | a leap, the point first
kill_unheard = quiet_kill | from behind, unheard
arms_dropped = drop_arms | he throws down his arms
armour_on | armour put on
helmet_on = helm_on | a helmet put on
hurt | being hit
hurt_voice = hurt@b | being hit, with a voice
falls_dead = die | a body falls dead
warn = tell | a blow is coming (quiet, as Robin wants it)
warn_man = tell_man | a blow is coming, a man
warn_wolf = tell_wolf | a blow is coming, a wolf
warn_boar = tell_boar | a blow is coming, a boar
warn_bear = tell_bear | a blow is coming, a bear`],
  bow: ['Bows, crossbows and thrown things', '', `
bow_draw = bowdraw | the string drawn
bow_loose = shoot | loosed
arrow_hits = arrow | the arrow strikes
crossbow_loose = cross_loose | the crossbow loosed
crossbow_load = cross_load | the crossbow spanned
throw_spear | a spear thrown
throw_axe | an axe thrown
stick_wood | a thrown thing in wood
stick_ground | a thrown thing in the ground
stick_flesh | a thrown thing in a body
stick_shield | a thrown thing in a shield
pull_loose | pulled loose again
axe_comes_back = axe_back | the axe comes back
axe_caught = axe_catch | the axe is caught`],
  work: ['Wood, stone, building and crafts', '', `
chop | an axe into wood
trunk_creaks = creaktree | a trunk creaks
trunk_cracks = crack | a trunk cracks through
tree_falls = fall | a tree falls
trunk_lands = crash | the trunk lands
log_lands = thud | a log lands
wood_breaks = break | wood breaks
pick_rock = rock | a pick on rock
pick_rings = pick_ring | the pick rings on hard rock
ore | the pick finds ore
plant_cut = cut | a plant cut
bush | a bush brushed
bush_picked = pickbush | berries picked
take | picked up
stone | a stone set down
stone_lift | a great stone taken up or laid
build_place = lay | a piece set in place
build_remove = unlay | a piece taken up
build_falls = tumble | a piece falls
make_hand | made by hand
make_bench | made at a workbench
make_loom | made at a loom
make_done | it is done
anvil | a smith's anvil
smith_strike = smith.strike | hammer on hot iron
furnace | a furnace
metal_poured = pour | metal poured
quench | hot iron in water
saw | a plank is sawn
adze = ship.adze | an adze takes a chip
rivet = ship.rivet | a rivet knocked home
plank = ship.plank | a board clapped in place
skinning = skin_field | a beast is skinned
ice_creaks = icecreak | thin ice creaks
ice_cracks = icecrack | ice cracks
ice_breaks = icebreak | through the ice
ice_cut = icecut | a hole cut in the ice
ice_sings = icesing | a frozen lake sings, far off`],
  doors: ['Doors, chests, bags and coins', '', `
door_creak = creak | a door
door_hit | an axe in a door
door_crack | a board in the door splits
door_break | the door gives
door_bar = bar_door | a bar laid across
door_warm | a door opens on a snowy street, warm within
gate_open | a great gate opens
gate_shut | a great gate shuts
gate_crack | a gate begins to give
gate_break | a gate gives
ram_hit | a battering ram
chest_force | a chest forced
pry | a bar worked up with a blade
coins = silver | coins
coins_weighed = trade.silver | silver weighed at a stall
loot_small | into the bag
loot_heavy | a great thing lifted
bag_open | a leather bag is opened
bag_shut | a leather bag is shut
bag_hang | a bag is hung in its place`],
  menus: ['Menus, books and quests', '', `
tap | a press in a menu
next | the next line of a talk
page | a page turned
book_open = open | a book or a window opens
book_shut = close | a book or a window shuts
quest_new = questnew | a quest is given (played on instruments)
quest_done = questdone | a quest is done (played on instruments)
vista | the land lies open below: a place found (played on instruments)`],
  beasts: ['Animals', 'most are a model\'s, one take in three kept after measuring', `
wolf_howl = howl | wolves howl
wolf | a wolf snarls
boar | a boar
bear | a bear
deer | a deer
cow | a cow
cow_startled = cow_start | a cow startled
sheep | a sheep
sheep_startled = sheep_start | a sheep startled
goat | a goat
goat_startled = goat_start | a goat startled
dog | a dog barks
dog_growl | a dog growls
dog_whine | a dog whines
dog_pant | a dog pants
dog_alarm | a dog has heard something
cat | a cat
cat_purr | a cat purrs
cat_hiss | a cat hisses
horse_snort = horse | a horse snorts
horse_call | a horse calls
horse_step | a hoof
pig | a pig
pig_squeal | a pig, caught
reindeer | a reindeer
seal | a seal
fox | a fox
squirrel | a squirrel
hedgehog | a hedgehog
mouse | a mouse
rat | a rat
rat_runs = rat_run | a rat runs
bat | a bat
bats_burst | many bats burst out
frog_call | one frog
frog_jumps = frog | a frog into the water
scuttle | something small runs
skitter | thin legs in the dark
crab | a crab over stones`],
  birds: ['Birds and insects', 'most are a model\'s; swallow, tern, wagtail and the bees are reckoned', `
gull | a gull
geese | geese pass over
crow | a crow
raven | a raven
blackbird | a blackbird sings
warbler | a warbler sings
skylark | a skylark
swallow | swallows
jackdaw | jackdaws
pigeon | a dove
robin | a robin
wagtail | a wagtail
rooster | a cock crows
hen | a hen
hen_startled = hen_start | a hen startled
duck | ducks
eider | eiders
tern | a tern
puffin | puffins
ptarmigan | a ptarmigan
wings = flutter | small wings
bees | bees in an orchard
bee | one bumblebee
grasshopper = hopper | a grasshopper leaps
frogs | many frogs in a pond`],
  monsters: ['Monsters, five kinds', 'a set for a kind: steps, breath, warning, blow, hurt, death. The brute is a big slow one, the crawler goes on all fours, the lurker is lean and laughs, the giant is of ice and stone, the ancient one is only hands in the dark', `
brute_roar | the brute roars
brute_grunt | the brute grunts
brute_breath | the brute breathes
brute_sniff | the brute sniffs the air
brute_warn = brute_tell | the brute before its blow
brute_hurt | the brute is hurt
brute_die | the brute dies
brute_step | the brute walks
brute_slam | the brute strikes the ground
brute_struck = troll_hit | a blow on thick hide
crawler_nails = crawl_nails | nails on stone in the dark
crawler_click = crawl_click | clicking in the dark
crawler_breath = crawl_breath | breath in the dark
crawler_shriek = crawl_shriek | it shrieks
crawler_warn = crawl_tell | before its spring
crawler_drop = crawl_drop | it drops down
crawler_hurt = crawl_hurt | it is hurt
crawler_die = crawl_die | it dies
lurker_whisper = lean_whisper | it whispers
lurker_chuckle = lean_chuckle | it chuckles
lurker_laugh = lean_laugh | it goes off laughing
lurker_fingers = lean_fingers | long fingers on stone
lurker_step = lean_step | it walks
lurker_swing = lean_swing | a long arm comes round
lurker_warn = lean_tell | before its blow
lurker_hurt = lean_hurt | it is hurt
lurker_die = lean_die | it dies
lurker_falls = lean_fall | it falls
lurker_light_out = lean_snuff | it blows out the torch
giant_groan = thurs_groan | the giant groans
giant_roar = thurs_roar | the giant roars
giant_step = thurs_step | the giant walks
giant_step_far = thurs_far | the giant walks, far off
giant_warn = thurs_tell | before its blow
giant_slam = thurs_slam | it strikes
giant_swing = thurs_swing | a tree trunk comes round
giant_throw = thurs_throw | a boulder goes over
giant_hurt = thurs_hurt | it is hurt
giant_die = thurs_die | it falls
giant_ice = thurs_ice | ice cracks on its back
giant_wakes = thurs_rise | the hill gets up
ancient_step = old_step | something huge walks below
ancient_note = old_note | its one note
ancient_breath = old_breath | it breathes
ancient_hand = old_hand | its hand comes down
ancient_drag = old_drag | the hand is drawn along the stone
to_stone | something alive turns to stone
far_call = troll_far | somewhere in the mountain one calls
gentle_hum = tussar_hum | a friendly big one hums
gentle_mumble = tussar_mumble | he mumbles
gentle_laugh = tussar_laugh | he laughs
gentle_child = tussar_child | a small one speaks`],
  water: ['Water and boats', '', `
wave | one wave on a shore
shore = wash | the sea on a beach
brook | a brook
drop | drops in a cave
drop_near = drip_near | one drop close by
plop | a small thing into water
fish_landed = fland | a fish landed
oar | one oar
oars | a crew's oars
oars_two = oar_small | two oars, a small boat
oars_eight = oars_mid | eight oars
oars_twenty = oars_great | twenty oars
hull | water along a hull
hull_small | under way, a small boat
hull_middle = hull_mid | under way, a middling ship
hull_great | under way, a great ship
hull_dips = hull_dip | a ship comes down off a wave
hull_plunges = hull_plunge | a great ship comes down off a wave
sail_up | the sail goes up
sail_down | the sail comes down
sail_flaps = sail_flap | a sail flaps
sail_fills = sail_fill | a sail fills
ship_creaks = ship_creak | a ship creaks
ship_launched = ship_launch | she is launched
ship_grounds = ship_ground | she takes the ground
ship_bumps = ship_bump | hull against a pier
ship_spray = ship.spray | water over the bow
pushed_off = shove | pushed off
crew_heaves = crew_heave | all together, heave`],
  weather: ['Weather', 'the long ones go round; lay thunder over rain, never one file of both', `
wind | wind
wind_rising = rite_wind | a wind that rises
gust_snow = snow_gust | a gust over open snow
leaves | leaves in the wind
rain_light = rainL | light rain
rain = rainM | rain
rain_hard = rainH | hard rain
rain_on_water = rainW | rain on water
thunder | thunder
lightning = bolt | lightning strikes close by
snowfield | open snow, a quiet place`],
  fire: ['Fire', '', `
fire | a campfire
fire_pop = pop | a log pops
torch_on | a torch catches
torch_thrown = torch_throw | a torch flies
roof_catches = roof_catch | fire takes the thatch
house_burns = blaze | a house on fire
roof_falls = roof_fall | a burning roof falls in
water_on_fire = bucket | a bucket of water on the fire`],
  places: ['Places and crowds', 'beds that go round, and single things to lay over them at random; the crowds are several laid over each other, so that no word is heard', `
harbour = city_harbour | a harbour by day
harbour_night | a harbour by night
market = city_market | a market
street = city_street | a street in a town
town_night = city_night | a town by night
tavern = inn | a tavern
church | within a church
castle | up at a castle
winter_town = skuggaby | a small town in the snow
winter_market = skuggaby_market | a market in the snow
warm_room = warmhouse | a warm room, storm outside
frozen_shore = fjord_ice | a frozen fjord
deep_cave = troll_deep | a deep cave
town_awake | the whole place is up and arming
bell_great = church_bell | a great bell
bell_small | a small bell
cart | a cart goes by
sleigh | a horse and sledge
children | children at play
chant | monks sing
lyre | somebody plays a lyre indoors
loom_far | somebody weaves behind the wall
neighbours | two talk over a fence
seller_calls = market_cry | a seller calls
quay_call | a ship calls to the quay
quay_load | a load is set down on the quay
night_watch | the watchman's round
snore | a man asleep`],
  voices: ['Men\'s voices, without words', '', `
man_struck = man | a man struck
war_cry = cry | a war cry
war_cry_great = rune.cry | a great war cry
shout_warn | who is there?
shout_alarm | to arms
shout_order | an order
shout_charge | they come
shout_pain | in pain
shout_die | a man falls
shout_flee | he runs for it
shout_mutter = shout_who | a mutter out of the dark
shout_crew | your men answer
cheer | they live, and shout
cry_fear | a cry of fear
crowd_fear | people fleeing, some way off
crowd_breath | a crowd draws its breath`],
  magic: ['Magic, powers and rites', '', `
power_ready = rune_ready | a power is ready
power_let_go = rune_go | a power let go
power_chosen = rune_take | a new power goes into him
power_grows = rune_grow | a step stronger
rune_fills = rune_fill | a carved sign fills with light
rune_wakes = rune_look | a stone wakes
stone_set = rune_board | a stone set in place
ground_slam = rune_slam | the ground passes the blow on
long_leap = rune_leap | a long leap
blink = rune_back | gone, and there
cold = rune_chill | cold
burn = rune_burn | fire
fear = rune_fear | a roar that frightens
bleed = rune_bleed | a wound that does not close
spark | lightning leaps from one to the next
water_power = rune_seal | water answers
stone_rises = stone_rise | a stone breaks up out of the ground
stone_shatters = stone_shatter | a stone shatters
ground_breaks = rune.stoneBiter | the ground breaks in a line
whirl = rune.whirl | all the way round
long_sweep = rune.reaper | the blow goes on through them all
thunder_blow = rune.thor | lightning on the struck
stoop_up = rune.hawk | up for a blow from above
stoop_down = rune.hawk.down | down on him
charge = rune.ram | a charge behind the shield
charge_hit = rune.ram.hit | the charge strikes home
chain_hook = rune.hook | a chain runs out and is hauled in
shield_thrown = rune.cast | a shield flies and spins
hare_leap = rune.hare | a light leap
vanish = rune.shadow | gone from their eyes
vanish_blow = rune.shadow.cut | the blow nobody saw
glide = rune.raven | a cloak opens, he glides
light_road = rune.north | a road of lights
great_shot = rune.pin | a great arrow
great_shot_hits = rune.pin.in | it goes in
arrow_rain = rune.rain | many arrows up
arrow_rain_falls = rune.rain.in | they fall
comes_home = rune.homing | thrown, and it will come back
comes_home_turns = rune.homing.in | it turns back
fire_shot = rune.fire | a fire arrow
fire_shot_bursts = rune.fire.in | it bursts into flame
line_shot = rune.line | a rope runs out
line_pulls = rune.line.in | it takes him with it
heavy_landing = rune.landing | landing like a giant
stone_guard = rune.stoneGuard | skin of stone
not_dead_yet = rune.einherjar | he gets up again
keen_sight = rune.sight | seeing what is hidden
rite_rise | the rise before the strike
rite_voice | a voice after it
horn = lur | a great horn
horn_war = lur.war | the horn of alarm
horn_answer = lur.answer | a horn answers from over the hill
drum | a great drum`],
};

// Music. Calm pieces last 40 to 60 s and come and go, with silence between ("rest", in seconds); songs go round without a seam.
const MUSIC = {
  calm: ['Calm pieces that come and go', 'play one, then rest for as many seconds as "rest" says, never the same twice running. Robin, 2026-12-28: "do music a bit like in breath of the wild, where it comes and goes now and then"', `
calm_day = day | a meadow by day
calm_dusk = dusk | a long evening
calm_night = night | night under the stars
calm_village = village | a village
calm_town = city | a great town
calm_mountain = mountain | high up, far to see
calm_sea = sea | under sail
calm_cave = cave | in a cave
calm_dark = trolls | somewhere deep and dangerous
calm_fields = south | rich farmland
calm_snow = north | open snow
calm_snow_night = north_night | a winter night`],
  songs: ['Songs that go round', 'whole songs without a seam, for a title, a place or an event', `
title = title | a title: broad, with strings and choir
journey = day@birch | on foot through birches
journey_sea = sea@voyage | under way, fair wind
village = village@whole | a village
night = night@whole | a meadow by night
mountain = mountain@whole | the high fells
cave = cave@whole | a cave that somebody lives in
danger = deep | something huge passes
battle = fight | a battle, drums and strings
rite = rite | an offering: skins, horn and voices`],
};

const WESTERN = {
  guns: ['Guns', 'peaks at -1 dBFS, "gain" sets them against the revolver at 1.0. _near and _far are another\'s shot at about 20 and 60 m: near and far are two files, not one turned down', `
revolver_shot revolver_fan revolver_near revolver_far revolver_cock revolver_dry revolver_hammer revolver_open revolver_gate revolver_shell revolver_round revolver_spin revolver_slap
rifle_shot rifle_near rifle_far rifle_draw rifle_aim rifle_dry rifle_lever_down rifle_lever_up rifle_round rifle_start rifle_end
shotgun_shot shotgun_both shotgun_near shotgun_far shotgun_draw shotgun_cock shotgun_dry shotgun_open shotgun_shell shotgun_shut
sawnoff_shot sawnoff_both sawnoff_near sawnoff_far sawnoff_draw sawnoff_open sawnoff_shut
sniper_shot sniper_near sniper_far sniper_draw sniper_aim sniper_breath sniper_cock sniper_dry sniper_open sniper_round sniper_shut
derringer_shot derringer_draw derringer_dry derringer_open derringer_round derringer_shut
heavy_shot heavy_cock heavy_draw heavy_dry heavy_gate heavy_open heavy_round heavy_swing heavy_hit
pickup_gun pickup_rounds weapon_found`],
  blades: ['Knife, dynamite, lasso and harpoon', '', `
knife_draw knife_slash knife_cut knife_throw knife_stuck_man knife_stuck_wood knife_stuck_dirt knife_wall_wood knife_wall_stone knife_clatter pickup_knife
dynamite_draw dynamite_match dynamite_fuse dynamite_throw dynamite_lay
lasso_draw lasso_whirl lasso_throw lasso_man lasso_miss lasso_pull lasso_wood
harpoon_load harpoon_shot harpoon_man harpoon_wood harpoon_under`],
  impacts: ['Bullets and bodies', '', `
bullet_pass bullet_wood bullet_stone bullet_iron bullet_ground bullet_cloth
outlaw_head outlaw_head_burst outlaw_head_hurt outlaw_head_rain outlaw_head_wall outlaw_hurt outlaw_died outlaw_died_quiet outlaw_fall outlaw_fall_hard outlaw_fall_wood outlaw_alert outlaw_spotted outlaw_step outlaw_step_wood outlaw_gun_land outlaw_gun_land_wood outlaw_hat_land player_hurt player_died`],
  things: ['Things that break, fall and roll', '', `
crack_pane smash_pane smash_pane_big pane_last smash_glass smash_bottle smash_jar smash_pot smash_plate smash_lamp smash_barrel smash_crate smash_chair smash_pumpkin
throw thud_boards thud_dirt thud_glass thud_man thud_metal lift_bottle lift_wood putdown_bottle putdown_wood tin_over barrel_roll cart_start cart_roll cart_stop cart_knock
door_open door_close door_locked door_unlocked cell_open cell_close hatch_open hatch_close ladder_rung lever_throw gate_open gate_close pickup_key sign_creak sign_clang rock_fall stone_shift`],
  machines: ['Trains, engines and horses', 'the long ones go round', `
train_bed train_engine train_whistle train_wind car_rattle coupling engine_start steam_engine steam_off ore_bed ore_start ore_stop ore_brake winch winch_stop clockwork carousel water_wheel
horse_step horse_step_wood horse_snort horse_cry horse_paw horse_pull horse_drink horse_chew mare_canter`],
  stings: ['Short tunes for finding and winning', 'a star, a secret, a level done', `
star star_last secret cleared gallery_won part_done`],
};
const WESTERN_SONGS = { 'quick-hands': 'fast hands and a whistle, 112 beats a minute', 'ten-paces': 'the same kind, 116 beats a minute', 'rail-gang': 'the same kind, with hammers and men, 100 beats a minute' };

const lines = text => text.trim().split('\n').map(l => { const [a, use] = l.split('|').map(s => s.trim()); const [to, from] = a.split('=').map(s => s.trim()); return { to, from: from || to, use }; });
const missing = [], kept = new Set(); let made = 0;

function take(src, dst) {
  kept.add(path.resolve(dst));
  if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs - 2) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (src.endsWith('.ogg')) fs.copyFileSync(src, dst);
  else { const p = spawnSync(FFMPEG, ['-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', '5', dst]); if (p.status) throw new Error(src + ': ' + p.stderr); }
  const s = fs.statSync(src); fs.utimesSync(dst, s.atime, s.mtime); made++;
}
function seconds(file) {      // of an Ogg Vorbis file: its last page says how many samples, its first how many a second
  const b = fs.readFileSync(file), at = b.lastIndexOf('OggS'), v = b.indexOf('\x01vorbis', 0, 'latin1');
  return Math.round(Number(b.readBigUInt64LE(at + 6)) / b.readUInt32LE(v + 12) * 100) / 100;
}
function finish(dir, set) {
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.ogg') && !kept.has(path.resolve(dir, f))) fs.rmSync(path.join(dir, f));      // what a set no longer names (only here, in the library's own copies)
  fs.writeFileSync(path.join(dir, 'set.json'), JSON.stringify(set, null, 1).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (m, x) => '[' + x.replace(/\s*\n\s*/g, ' ') + ']') + '\n');
}

if (fs.existsSync(path.join(SKARGARD, 'game/sounds/new/index.json'))) {
  const from = path.join(SKARGARD, 'game/sounds/new'), I = JSON.parse(fs.readFileSync(path.join(from, 'index.json'), 'utf8'));
  const credits = [path.join(SKARGARD, 'studios/sound/CREDITS.md')].filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n'), marks = { questnew: 'S', questdone: 'S' };
  for (const l of credits.split(/\r?\n/)) { const m = l.match(/^\| (`[^|]+) \| [^|]*\| ([^|]+) \|$/); if (m) for (const n of m[1].matchAll(/`([^`]+)`/g)) marks[n[1]] = m[2]; }
  for (const [set, [title, how, text]] of Object.entries(WORLD)) {
    const dir = path.join(LIB, 'sounds/world', set), S = {};
    for (const { to, from: old, use } of lines(text)) {
      const e = I.sounds[old]; if (!e) { missing.push(set + '/' + old); continue; }
      const files = e.f.map((f, i) => { const n = e.f.length > 1 ? `${to}_${i + 1}.ogg` : `${to}.ogg`; take(path.join(from, f), path.join(dir, n)); return n; });
      const long = files.map(f => seconds(path.join(dir, f)));
      S[to] = { label: use, files, gain: e.g, seconds: [Math.min(...long), Math.max(...long)], ...(e.loop ? { loop: true } : {}), ...(e.far ? { far: e.far } : {}), from: marks[old] || 'not written down' };
      if (!marks[old]) missing.push('no origin: ' + old);
    }
    finish(dir, { set, title, how, game: 'Skargard', credits: '../../CREDITS.md', sounds: S });
  }
  for (const [set, [title, how, text]] of Object.entries(MUSIC)) {
    const dir = path.join(LIB, 'sounds/music', set), S = {};
    for (const { to, from: old, use } of lines(text)) {
      const e = I.music[old]; if (!e) { missing.push(set + '/' + old); continue; }
      const files = [].concat(e.f).map((f, i, a) => { const n = a.length > 1 ? `${to}_${i + 1}.ogg` : `${to}.ogg`; take(path.join(from, f), path.join(dir, n)); return n; }), long = files.map(f => seconds(path.join(dir, f)));
      S[to] = { label: use, files, gain: e.g, seconds: [Math.min(...long), Math.max(...long)], ...(e.rest ? { rest: e.rest } : { loop: true }), from: old === 'title' ? 'S, E' : old === 'rite' ? 'S, reckoned voices' : 'S' };
    }
    finish(dir, { set, title, how, game: 'Skargard', credits: '../../CREDITS.md', sounds: S });
  }
} else console.log('not on this computer, skipped: ' + SKARGARD);

const W = path.join(SHOOTER, 'Game Developer/assets/sound');
if (fs.existsSync(W)) {
  const all = {};
  for (const d of fs.readdirSync(W)) { const g = path.join(W, d, 'game'); if (!fs.existsSync(g)) continue;
    for (const f of fs.readdirSync(g)) if (f.endsWith('.json')) { const j = JSON.parse(fs.readFileSync(path.join(g, f), 'utf8')); for (const [n, e] of Object.entries(j.sounds || {})) all[n] = { ...e, dir: g }; } }
  for (const [set, [title, how, text]] of Object.entries(WESTERN)) {
    const dir = path.join(LIB, 'sounds/western', set), S = {};
    for (const old of text.trim().split(/\s+/)) {
      const e = all[old], to = old.replace(/^outlaw_/, 'man_'); if (!e) { missing.push(set + '/' + old); continue; }
      const files = e.files.map((f, i, a) => { const n = a.length > 1 ? `${to}_${i + 1}.ogg` : `${to}.ogg`; take(path.join(e.dir, f), path.join(dir, n)); return n; }), long = files.map(f => seconds(path.join(dir, f)));
      S[to] = { label: to.replace(/_/g, ' '), files, gain: e.gain, seconds: [Math.min(...long), Math.max(...long)], ...(e.loop ? { loop: true } : {}), ...(e.peak_ms ? { peak_ms: e.peak_ms } : {}) };
    }
    finish(dir, { set, title, how, game: 'Shooter', credits: '../../CREDITS.md', sounds: S });
  }
  const dir = path.join(LIB, 'sounds/music/western'), S = {}, songs = JSON.parse(fs.readFileSync(path.join(W, 'songs/game/songs.json'), 'utf8')).sounds;
  for (const e of Object.values(songs)) { const n = e.files[0].replace('.ogg', ''); if (!WESTERN_SONGS[n]) continue; const to = n.replace('-', '_') + '.ogg'; take(path.join(W, 'songs/game', e.files[0]), path.join(dir, to)); S[n.replace('-', '_')] = { label: WESTERN_SONGS[n], files: [to], gain: e.gain, seconds: [e.seconds[0], e.seconds[0]], loop: true, from: 'S' }; }
  finish(dir, { set: 'western', title: 'Snappy western songs that go round', how: 'Robin, 2026-12-28, of these three: "Yeah this is the kind of music I want."', game: 'Shooter', credits: '../../CREDITS.md', sounds: S });
} else console.log('not on this computer, skipped: ' + SHOOTER);

console.log(`${made} file(s) taken, ${kept.size - made} already there`);
if (missing.length) console.log('to look at:\n  ' + missing.join('\n  '));
