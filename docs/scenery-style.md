# Painting scenery: the dens' and the comic's look

The owner asked for every new scene to be drawn the way the Lobby dens and
the story comic's backdrops are (21 Dec 2026, after asking for the Plaza in
that style: "ghi lại cho t phong cách thiết kế phong cảnh", then "Thêm vào
docs luôn đi"). Earlier, on the comic: "design cảnh vật xung quanh đẹp,
thực tế và chi tiết hơn như cách m design DEN" (beautiful, real, more
detailed scenery, like the dens).

This page is the short version, for any session on either account. The
details and the reasons are in [lobby-dens.md](lobby-dens.md) ("Drawing a
den", "Painted when the game is built", "Painted layers") and
[story-scenery.md](story-scenery.md) ("The look", "Memory", "Motion").
Code to start from: `apps/client/src/lobby-dens/` (`paint-kit.ts`,
`scenery.ts`, `kit.ts`) and `apps/client/src/story/comic/scenery/paint/`
(`brush.ts`, `palette.ts`, `vale-*.ts`). For a view from the ground with water that mirrors
it: the fishing close-up ([fishing-scene.md](fishing-scene.md)).

## 1. Painted by a script when the game is built

- A scene's still parts are painted once by a script (`scripts/den-paint`,
  `scripts/story-paint`), saved as WebP and committed in a `painted/`
  folder. The game never paints a scene: dens painted at start cost 2 to
  9 s and turned main red (8 Dec). The story's world map is modelled in
  Blender by scripts first, then painted over the same way
  ([story-world-map.md](story-world-map.md)), and so are duel courts
  ([modeled-courts.md](modeled-courts.md)).
- The script notes a hash of its inputs, and a unit test fails when the
  pictures are older than the painters (`tests/unit/den-painted.test.ts`).
  After changing a painter or a brush, paint again and commit the pictures
  in the same PR.
- The pictures load behind the loading screen, so a scene never shows in
  ink and then turns painted. Measure the decoded memory and put it in the
  PR (the comic's backdrops, 720 px tall: about 39 MB): an older Android
  phone can't hold everything decoded at once.

## 2. The pen

- A thin pen: `INK_LINE` (0.6) of the width a drawing names
  (`lobby-dens/kit.ts`). Draw at the usual widths (outlines 2 to 5); the
  constant thins them. Never bake the factor into a drawing
  ([art-line-weight.md](art-line-weight.md)).
- The line is a warm dark brown, never pure black (`INK_WARM` in the
  comic's `brush.ts`).
- The Plaza's trees, bushes, boulders and ducks keep `rim()` at
  `TREE_LINE` (0.6) (CLAUDE.md, "Line weights").

## 3. Light and shade agree with physics

- One sun direction per scene (the dens: upper left; the Vale: a low sun in
  the west). Lit faces turn to it, and shade falls away from it as one
  soft, warm, see-through layer (`shadowLayer`, one blur, never stacked).
- **The Plaza's sun is straight overhead** (owner, 21 Dec: "Bóng của tất
  cả vật thể của plaza m cho nó đi theo mặt trời chiếu từ trên xuống ...
  Cho hợp với bóng của tướng"), so its things' shadows match the
  champions' who walk among them: an ellipse centred under each thing, as
  wide as what stands above it, as dark as a champion's
  (`PLAZA_SHADOW_ALPHA` in `hub-art/ground-shadow.ts`, one recipe: `GFX.shadow`), the same
  by day and by night. No shade slants off to one side there. A thing's
  own faces may still be lit from the upper left.
- A sun or moon in a view stands on the side its light comes from. What
  hangs, hangs plumb from a fixing you can see; what stands rests on
  something; a trail lies behind what moves.
- Light stays drawn, never painted into a picture: glows, fire, lamp
  beams, holograms, glare on glass (`LIT`, `den-lit`). Painted, they took a
  prop's shade and became dark halos and blots (owner, 8 and 9 Dec).

## 4. Materials and depth

- Noise texture (`fbm`, mottle), wood grain with knots and seams, fitted
  stone with moss in the joints and wear in the middle, grass in clumps,
  packed earth with ruts and pebbles.
- Far things pale into the haze, their foot most.
- Clouds: soft clouds of fog, below.
- Colours come from the scene's own palette (`palette.ts`, the den's
  `--den-*` variables), never a fighter's colour: a scene looks the same
  whoever stands in it.

### Clouds: soft clouds of fog, everywhere

Owner, 31 Dec, on chapter 1's sky: "nhớ dùng cách vẽ mây này cho toàn bộ
truyện và chính game". Every cloud in scenery, in every chapter of the story
and in the game itself (world maps, trail maps, dens, the surroundings of
courts, the Spire and raid arenas),
is made this way when it is drawn or redrawn, never of cotton balls or flat
puffs again:

- **Made of fog in Blender** (`scripts/comic-blender/fog.py`), painted over by
  `fog_brush.py` and shipped as a picture. A few great puffs heaped on one
  level foot, lesser ones to both ends, thin melting edges.
  `trails_end/cumulus.py` is the example for clouds that stand in a sky;
  `fog.py`'s first lines say how to make a sea of cloud.
- **The day's colors** (`Air.sea`, shade / half tone / light), the owner's pick
  ("ít tím lại 1 chút"): `#b7b7d4` / `#f0e8e8` / `#fffbf2`. Bright cream tops,
  a soft blue lilac underneath, never dirty gray, pink or strongly violet.
- **Another hour takes that hour's light:** warm at dusk, dark at night, the
  same soft form. At night a cloud is never white unless the moon is beside it
  in the picture (owner, 31 Dec: "khung cảnh buổi tối mà mây trắng như vậy có
  đúng ko?"): its body is close to the sky's color and only its top takes a
  little moonlight. The finale's night, the owner's pick: `#303c7a` /
  `#4c5a9c` / `#8794cf` (`vale_night/air.py`). No star shines in front of one.
- **Only painted scenery** (story backdrops, maps, dens, what lies round a
  court or an arena). A cloud that is part of a skill, an effect or an outfit,
  beside outlined champions, keeps the game's own drawn line (owner, 31 Dec,
  on Voltkit's ultimate: "giữ bản A vì t thấy hợp với thiết kế của game hiện
  tại").

**How to make some** (clouds that stand in a sky):

1. Copy the shape of `trails_end/cumulus.py` into the place, or import its
   `cloud()`, and list your own `CLOUDS`: across and down the picture, how
   wide, how many puffs, how flat. Each needs its own seed: no two alike.
2. In the place's `air.py`, give the layer an `Air` with `sea=(shade, half
tone, light)`, `pen=0.0` and no haze, and name the layer in `UPRIGHT`
   (clouds that stand facing us, so that the fog's brush reads no distance in
   them). A sea of cloud seen from above is not `UPRIGHT`.
3. Render and paint, from `scripts/comic-blender`:

   ```bash
   python render.py <work> trails_end cumulus --window 0,3600,0,450 --scale 0.8 --samples 48
   python paint_scene.py <work> trails_end --layers cumulus
   python ship.py <work> trails_end
   ```

   Keep the volume's box tight round each cloud and `ACROSS` at about a voxel
   for each point of the picture: a loose box makes the render many times
   slower. A new color needs only the last two lines, no render.

What it costs: the Vale's six clouds in one 2880×360 picture take about
6.5 minutes to render on the cloud container and 24 KB (18 KB as cotton
balls), and drift as one picture, like before.

Look at them at real size, then at 3x: a soft body, a foot that is level but
never ruled, no outline round it, and thin edges that take the sky's light
without a dark or bright rim.

## 5. No words in a picture

Signs and boards stay blank. Words go over the picture at run time,
through `t()`, so they read in all six languages and pass the font-fallback
check (CLAUDE.md, rule 9).

## 6. Layout

- Keep what matters in the middle of the frame, and paint past the frame's
  edges, so a camera pulling back finds no gap.
- Nothing stands in front of where the fighters stand. Props go behind
  them or to the sides.
- Keep the strip under the top bar plain: sky, wall, beams.
- What looks solid (a wall, a rock edge, a pond's bank) blocks walking in
  the same place.

## 7. Motion

- Only `transform` and `opacity` move, composited. Nothing repaints.
- Each piece keeps its own tempo (0.8 to 1.25), loops are uneven on
  purpose, and gusts cross the scene from left to right.
- Effects fade in and out, never blink. Lights that blink in real life
  (neon, LEDs) may. Nothing flashes more than about three times a second.
- Reduce motion and Low graphics keep the scene still.

## 8. Nothing odd, nothing against nature

Zoom in 3 times, go over the picture part by part, and ask of every thing in
it (owner, 21 Dec: "nhớ soi kĩ từng chi tiết để chắc chắn rằng thiết kế ko
bị kì cục và trái tự nhiên nha"). The examples are real misses from story
mode's first drafts:

- **What holds it up?** Trunks, posts and railings reach the ground or a
  rail. (A pine's trunk ended in the air between two bushes; a deck's
  balusters stopped above the deck.)
- **Where does it end?** Both ends of a string, rope or wire are tied to
  something; steps and paths lead somewhere. (A string of lanterns stopped
  in front of a wall; one stepping stone led nowhere.)
- **Does it hang from the right part?** From a hook, a rim or a beam, never
  out of glass, cloth or bare wall. (A lantern's hook came out of another
  lamp's pane.)
- **Which way does its shadow fall?** Away from what is lit in this version
  of the scene, checked again when a lamp goes on or off. No shade without
  something that casts it. (With one lamp lit, another lamp's shadow fell
  towards it.)
- **Does it lie as it would?** A thing on a slope lies along the slope; a
  boat sits in the water with a waterline; vines grow from a stem.
- **Would someone take it for something else?** A sandbag that looks like a
  dress, a boulder that looks like a doughnut, two things that line up and
  read as one: redraw or move them.
- **Does a prop belong where it is?** It sits on, in or hangs from the
  room's own furniture, at its own height and depth. It never floats in a
  row over windows, clocks and pictures (the first small Keepers in the
  dens).
- **Do poses and faces say it?** Someone asleep leans on something, with
  soft closed eyes; the eyes match.

## 9. Check before the owner sees it

- Go through section 8 at 3x and name in the report what you looked at.
- Pictures for approval are taken from the game itself, never stacked by
  hand (CLAUDE.md, "Pictures for the owner to approve look like the game").
- Take them at 667×375, 844×390, 852×393 and desktop, before and after, by
  day and by night.
- Zoom every small mark 3 to 4 times and check it is whole (CLAUDE.md,
  rule 11).
- For a clip, cut a strip of frames every 0.2 s and look at each quarter
  of the frame, with two questions:
  - Does anything appear, vanish or jump that the script doesn't call for?
  - Do faces and poses agree with the sound, the words and the caption at
    that moment?
