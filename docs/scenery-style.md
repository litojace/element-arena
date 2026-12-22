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
(`brush.ts`, `palette.ts`, `vale-*.ts`).

## 1. Painted by a script when the game is built

- A scene's still parts are painted once by a script (`scripts/den-paint`,
  `scripts/story-paint`), saved as WebP and committed in a `painted/`
  folder. The game never paints a scene: dens painted at start cost 2 to
  9 s and turned main red (8 Dec).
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
  (`PLAZA_SHADOW_ALPHA` in `ground.ts`, one recipe: `GFX.shadow`), the same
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
- Cotton clouds: lit tops warm, shade lilac, bellies rose.
- Colours come from the scene's own palette (`palette.ts`, the den's
  `--den-*` variables), never a fighter's colour: a scene looks the same
  whoever stands in it.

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

## 8. Check before the owner sees it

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
