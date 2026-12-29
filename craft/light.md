# Light

The largest part of whether a picture is beautiful. Get this right before mending any model. Colours of a scene: `art.md`. Sky, clouds and weather as things: `look-of-the-world.md`. Fire and lightning: `effects.md`.

## The rules that matter most

1. **Three lights, each with its own colour:** the sun (warm), the sky from above (blue), the ground from below (the ground's own colour, thrown back). A grey "ambient" light is what makes a scene dead.
2. **What the sun does not reach is lit by the sky**, so shade is blue and still has form. Never lit by nothing.
3. **The sun stands low enough to draw**: 25 to 50 degrees up, and from the side of where he usually looks, never behind the eye. Straight overhead there are no shapes.
4. **The air has a colour, and it changes with where one looks:** warm on the sun's side, blue across from it. That is what makes distance beautiful.
5. **Warm light is a light, never a filter over the picture** ("more like some weird filter over it", Robin, 2026-10-12).
6. **Night is dark and can be read:** shapes against the sky, lit windows, moon on the backs of beasts, all blue. "It needs to be darker at night, to encourage using light sources" (Robin, 2026-12-28). A slider for it in the settings.
7. **Every light has something that burns, and it burns on something.**
8. **Shadows glide.** "Shadows need to move smoothly, not tick graphically" (Robin, 2026-12-28).

## A day that worked (Skargard, Godot)

The light of an hour is one row of colours and strengths; between rows everything is mixed. All rows: `DAY` in `starters/godot-3d/game/src/world/sky.gd`.

| Hour | Sun, strength | From the sky | From the ground | Overhead / horizon | Air |
| --- | --- | --- | --- | --- | --- |
| noon 10.5 to 15 | `fff3d8` 2.45 | `a4c6ee` 1.72 | `93a368` | `3f8fc8` / `cfe6ea` | `c3dde3`, 0.0015 |
| evening 17.6 | `ffe4b4` 2.5 | `a2c0ea` 1.66 | `95a068` | `3f8bc6` / `d6e4e2` | `cadbdb`, 0.0017 |
| low sun 18.5 | `ffd498` 2.5 | `9db8e6` 1.62 | `968f64` | `4a8ac4` / `e2ddc8` | `d3d2c4`, 0.0019 |
| sunrise 6.1 | `ffac70` 2.2 | `9db4e0` 1.42 | `8d8468` | `5688c2` / `f0c8b0` | `d8beb2`, 0.0024 |
| night | moon `a6c0ee` 1.45 | `6480b8` 1.28 | `3a4a5c` | `0a1836` / `2c4a72` | `223a5c`, 0.0026 |

- The night's row is then darkened: the sky's part to 0.26, the moon's to 0.32, what is far to 0.72, and turned blue by (0.66, 0.90, 1.28). Greens keep half their colour until a lamp falls on them.
- The moon waxes over eight days; a full one is a little lighter.
- Up at 5.6, down at 21.0. An hour lasts 95 seconds by day and 45 by night, 32 minutes in all.

## How light falls on a thing

**The painted look comes from two soft steps instead of a ramp.** In `starters/godot-3d/game/shaders/common.gdshaderinc`:

```glsl
float toon(float l){ return smoothstep(-.02,.1,l)*.62+smoothstep(.38,.54,l)*.38; }   // l = dot(normal, to the sun)
colour * ( sun * toon(l) * shadow  +  mix(ground, sky, normal.y*.5+.5)  +  bounce * (1. - up) )
```

- **Bounce:** sunlit ground throws light up: (0.80, 0.86, 0.46) of the sun times 0.42 by day. Undersides of eaves and chins stop being black.
- **A thin rim** from the upper left on figures, about a tenth as strong as the sun. Pale and broad it looks like paint.
- **Less sky light at the feet** than at the head: a figure then stands on the ground.
- **Under trees the sun comes in flecks**, drawn from noise, not cast; and a soft green light with it.
- **Clouds' shadows** gliding over the land cost nothing and give a large field its life.
- **While the sun is low its glow lights every slope that leans its way**, or the ground goes one flat dark green under a bright sky.

## Mist and air

- **Exponential, squared, never whole:** `1 - exp(-(d * density)^2)`, at most 0.86, so that a far hill is still a shape. The colour is the horizon's, warmer towards the sun (`airCol`).
- **Morning mist lies low**, 3.4 m deep, thick in hollows and in drifts, and begins 7 m from the eye (`mistK`).
- In a small world linear fog in the horizon's colour from a fifth of the drawing distance hides its end (MrDriver).
- In rain and storm the far sinks into grey; the drawn line must sink with its thing.

## Night and fire

- **How it is seen:** the ground close to him, softer and darker with distance, with no edge to it. 0.42 less at some 20 m.
- **Lamps:** torch 22 m, great fire 29, lantern 11 (Skargard). A soft edge that reaches round corners a little: `smoothstep(-.35, .90, l)`.
- **At the edge of its reach a light loses its colour**, or brown earth turns blood red (`lampAt`).
- **At most 14 lamps at a time**, the nearest ones; **2 with shadows.** Each of those draws everything near it six times. A hall as one mesh took 25 ms, split in parts with a plain shape for its shadow 8.
- **A torch flickers a little in strength and place, slowly.** Three torches and one faint beam were "Thats much better"; coloured moving light was "too much disco" (Robin, FapleGlory).
- **Windows of an evening:** a warm skin in the frame with its own soft patch on the ground. They make a village at night, and cost no lamp.
- **Beasts:** a moonlit edge along the back and amber eyes within 12 to 18 m, so a wolf is just seen.

## Inside

- **Darker and warmer than outside, never black**: the fill at 0.6 to 0.7 of the open's, warm (the shooter). A room has its own light, not the meadow's.
- **Daylight comes in by doors and windows and fades over a few metres.** A map of the room in squares of half a metre says how much reaches each place (Skargard's houses); in a small game a soft patch by each opening does.
- **A cave:** black beyond the torch, but a hall has one place of light far off (a crack, a pool, mushrooms) so that he sees how large it is.
- Coming in, the eye gets used to it over about a second.

## In the engines

**Godot 4.8** (`starters/godot-3d`): the light above is written in every shader (`ambient_light_disabled, specular_disabled`; sun and lamps in `light()`). Quicker to begin with, ordinary materials:

```
DirectionalLight3D  energy 1.5, colour fff0cc, shadows on, max distance 120, 4 splits
Environment         ambient from Color b3ccf2, energy 0.6;  tonemap Linear or Filmic;  fog colour of the horizon, density 0.001 to 0.002
Project             msaa_3d 2 (4x), directional_shadow/size 4096, soft_shadow_filter_quality 3, anisotropic 3
```

**Three.js** (`starters/web-3d/src/view/`): `NeutralToneMapping` keeps colours as they were picked; ACES and AgX pushed blues to teal (the shooter). In that game: sun `ffe9bc` 10.2 at 22 degrees, hemisphere 1.75, `FogExp2` 0.0022, four steps in the
light. With its own light in the shaders (`shade.js`) the numbers are the table's.
MrDriver by day: ACES 1.05, sun `fff1d6` 2.1, hemisphere `d6e8ff` / `9db36a` 0.75, fog 200 to 820 m.
Night with one lamp (a lighthouse made of `web-3d`, 2026-12-29; judged in pictures only, after five strengths): `NeutralToneMapping`, sky `040810` over `2a3d50`, hemisphere `8aa6cb` / `1c242c` 0.5, moon `a9c0e6` 1.2, `SpotLight` `ffdfa6` 7.5 with
`decay` 0; the beam a cone marched in 7, 11 or 18 steps (Low, Medium, High) and added: `1 - exp(-air)` times 0.34, never more, or what it falls on is lost (its white light, for a moment: 13.5 and 0.56).

**In 2D:** lights are pictures laid over. Night is a blue layer multiplied over the scene with soft holes where lamps are, then a warm glow added on top of the hole, weaker than one thinks. Every thing throws a **blue** shadow to the same side; it turns with the sun and stretches
towards evening ("Amazing", Robin). A storm by day is 89 % as light as a clear day, rain 94 %: darker looked like night (Skargard in 2D).
**Sheets rendered from models:** a sun that is too weak leaves everything in the shade's tone (1.15 did, 3.0 did not); judge on the game's own ground.

## What it costs (3440 by 1440, RTX 5070 Ti)

| | ms |
| --- | --- |
| sun's shadows, 4096, to 120 m | 2.0 to 2.6 |
| smoothing 4x | 1.9 |
| grass and small plants | 2.3 |
| drawn line over the picture | 1.1 |
| sky and clouds | 0.3 to 0.4 |

In a browser: one 2048 shadow map over 260 m; 1024 on a middling machine, none on the weakest; the picture at no more than twice the screen's points (MrDriver). On a phone no cast shadows: a dark soft spot under each figure, and the crowns' shade painted on the ground (`LOW` in the starter's shaders).

## When it is wrong

| What one sees | Mend |
| --- | --- |
| flat, grey | the ambient light is one colour or too strong; make it sky and ground, take it down, lower the sun |
| washed out | tone mapping twice, or colours taken as linear that are not; pick darker colours |
| plastic | shine on everything: roughness 1, specular 0 for all but wet, metal and eyes; add grain |
| black shade | no bounce; shade shall be 0.4 of the light or more |
| orange over all | the warmth is in the ambient light or in the grading: only the sun is warm |
| shadow stripes on lit faces | shadow bias; on round thin things use `normal_bias` |
| shadows crawl | the squares slide as the light turns: `_turn_sun()` in the starter's `sky.gd` |
| people float | a soft dark spot under them, and less sky at their feet |
