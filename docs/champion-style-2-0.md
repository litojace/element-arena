# Champions 2.0: the style sheet

One page every champion of version 2.0 is drawn by. It is taken from the three
that came first (Terradon, Sunbara, Glacelle). **Status: what the game draws on the
2.0 branch**, switched champion by champion in `champion-redesign/in-use.ts`
(`"classic"` brings version 1's drawing back). Code:
`apps/client/src/champion-redesign/`. State and plan:
[champions-2-0-notes.md](champions-2-0-notes.md).

## First of all: today's champion, polished (direction A)

The owner's choice (22 Dec), after two rounds that lost the champions' charm. It
comes before everything below; where the two disagree, this wins. The measures are
the new Sunbara and Pyranda, both locked.

- **Cute first**, above the idea, the outline and the anatomy. Shown beside today's
  with no words, someone should want the new one more. If not, redraw it.
- **Kept from today:** proportions, head shape, ears, pose, temper, eyes and props.
  A player recognizes their champion at once. Start from today's body, never from
  the first 2.0 sketches; take an idea from those only where it fits today's shape.
- **What changes:** softer light and gloss, warmer and cleaner color, a tidier face,
  rounded lines, a designed back, and one idea added gently.
- **The face stays simple:** short blunt muzzle in profile too, tiny nose and mouth,
  clear space round them, soft blush, no dark patch cutting up the head.
- **One soft outline:** a few large rounded locks at most, never spikes or plates.
- **Each keeps its own color**, so no two are mixed up at battle size (lavender is
  Astrabun's, silver gray Coilemur's).
- **Every prop and texture is a real drawing** (owner, 22 Dec: "từ giờ thiết kế bất
  kì cái gì cũng phải đẹp và chi tiết như vậy", about the story's chests): material,
  light from above, a shaded side. Detail goes into props, fur edges and the back,
  never into the face, and it must read at battle size. Materials:
  `champion-redesign/plush/materials.ts`.
- **Limits:** 48 game units wide, texture area under today's heaviest (Lumoth,
  144,851), SVG no more than about twice today's, and the skins to refit counted.
  A layer behind the body that is another view's mirrored (right and left, and a
  weapon on the back also behind and front) shares its texture by itself
  (`animation/mirrored-art.ts`), so draw it once and mirror all of it.
  `tests/unit/redesign-texture-area.test.ts` holds the area.

## One idea, in the body

Each champion is one animal and one sentence ("a tortoise that carries a
mountain"). The sentence is built into the body, never pinned on it. What does
not serve it goes. The element shows as something the body is made of or lit by
(ice you see through, fur lit by a sun), not as sparks floating round it.

Players must still know their champion: same animal, element color, name and
temper, and the one or two marks they know it by.

## Proportions

- About 133 units tall, crown to feet, without crest, ears or horns. The head is a
  bit over half of that: big heads are the game's look, and hats are made for them.
- The crown stays near y 54, the eyes at y 93 (art units before the game's
  proportions), so headwear lands where it lands today.
- The outline of the head is the animal's own (a capybara's square muzzle, a
  tortoise's beak). **No plain circles**: if the head could be anyone's, redraw it.
- Width from the front stays inside the 48-unit hit circle: 140 art units as drawn,
  70 each side of the middle (`width.ts` measures it). Say where it does not.

## Light and shading

This settles the gap between flatter new art and today's glossy balls: all 18
use this light, and the gloss goes.

- **One light, high on the viewer's left.** Each form gets one straight
  gradient: light at the crown, its own color through the middle, a deeper warm
  or cool tone at the foot. No round highlight in the middle of a ball.
- **One shade shape** with an edge you can see, under the chin or on the far
  side, 25 to 45% strong.
- **One light shape** cut the way the material breaks: locks for fur, planes for
  ice and stone, a rim for wet skin.
- Shade is a deeper tone of the same color, never black or gray.

## Detail

- Three kinds of mark at most on a body, one of them the material's texture
  (short ticks of fur, cracks, veins), faint and sparse.
- Detail gathers in one place, where the idea is. The rest stays calm.
- At battle size only the silhouette, the eyes and the idea need to read. If a
  mark turns to noise there, take it out.

## Joints: draw for the moves

The rig turns each part about a joint; nothing bends inside a part. Decide the
joints while drawing, not after (22 Dec, learned on all 18 champions; bosses too).

- **Same parts, same layers as today**, so every move plays. A part that moves
  today has its own layer in the new drawing.
- **The joint sits where the limb melts into the body**, well inside the overlap
  (`pivots`, through `plush/joints.ts`). The limb starts inside the body with a
  round top and its line left open there: a flat or square top reads as a sleeve
  stuck on, above all in side view.
- **A big head hides a short arm.** Raised beside the head, a paw disappears behind
  it. It slides toward the body's edge and grows as it rises (`armReach`: 4 units
  and 1.55 for paws, 1.1 for a sloth's long arms), and at rest is as drawn.
- **A raised arm has its own drawing.** Arms that rest folded on the belly go limp
  when they turn outward: the paw hangs and a cheer reads as a shrug. Draw the arm
  a second time, straight, the paw open with its toes spread, the palm pads toward
  the viewer from the front only (`plush/raised-arm.ts`, `raisedArms`). What is worn on
  the arm goes on both drawings, and a paw always shows past a cuff or coil. The
  rig changes over at 36° going up and 26° coming down (`reachLimbs`), when both
  drawings have the paw in the same place, so nothing pops. Arms that are long and
  straight at rest (Mossloth, wings) need no second drawing.
- **A raised arm grows out of the shoulder** (owner, 1 Jan: "khớp vai bị sai"; the films had it
  right first). From the front and from behind it lies over the torso, open where it meets it:
  one line runs from the neck over the shoulder into the arm, the underside starts at the
  armpit, and the coat's color runs on with no ink across. The root sits on the body's outer
  corner, the same on both sides. In profile the near arm is open on the body and the far one
  stays behind it.
- **What lies over a shoulder stays over a raised arm.** The torso's own strap or stone is drawn
  once more over the arm, only while an arm is up (`overShoulder`, `overRaisedArms` in
  `champion-redesign/over-clothes.ts`), and rides on the torso to the pixel. A costume with a
  cape, a collar or armor over the shoulder is in a table in `skins/tailored/over-shoulders.ts`:
  its raised arm goes under the torso's clothes instead, in both views (`COVERED`) or from behind
  alone (`COVERED_BEHIND`). A new costume of that kind is added there. Look at a wave as well as
  a victory: they raise different arms. From behind, a strap's end goes under the head, which
  hangs over it. `tests/visual/raised-shoulders.spec.ts` measures every shoulder in both moves,
  and `tests/unit/raised-arm-change.test.ts` the change from one drawing to the other.
- **A bare arm comes out of an armhole.** Out of a garment with no sleeve a raised arm doesn't
  melt into the cloth: it is whole up to a seam in the cloth's color. A tailored costume names
  that cloth (`armholes` in `skins/tailored/types.ts`). Shadopus's arms, one drawing for every
  pose, follow the same two rules (`plush/grown-tentacle.ts`).
- **Paws cross the belly half as far** as long arms did, and rise to about 86° at
  full strength, softly after that (`PAWS` in `plush/limb-motion.ts`). In profile
  a raised paw reaches forward, level, never up behind the chin; under a ruff, a
  scarf or a low muzzle it stays lower still, in sight (`LOW_PAWS`).
- **In profile the hand is in front of the elbow** (owner, 22 Dec: "tay nhìn giống
  như bị bẻ quẹo ra sau"): shoulder in the middle of the body, elbow behind it,
  forearm and hand forward, holding or not. Only wings and fins trail back
  (`tests/unit/redesign-arms.test.ts` checks all 18).
- **Arms rest each champion's own way** (owner, 23 Dec: too many folded their paws
  on the belly). A pose is a spine per arm in `plush/arm-poses.ts`, given for the
  front and for the near (and far) arm in profile: fists on the hips, elbows out,
  heavy arms to the ground, one paw on a hip. Cuffs, sleeves, claws, what the paw
  holds and the cast's light are read off the spine (`plush/arm-rest.ts`), and
  `ownArms` gives the rig the rest. Fold the paws only with a reason: something held
  there, a hug, a monk's calm. No two neighbors in the roster rest them the same way
  (`scripts/champion-redesign/arms-cast-sheet.ts`), and no paw hangs below the feet.
- **An arm that hangs comes out from under the torso** (owner, 25 Dec), from the front
  and from behind: one closed ribbon, drawn whole behind the body, which hides its root;
  the torso's own line starts at the armpit (`armsUnder`, `art/creature-part-order.ts`).
  In profile the near arm lies over the body and is open at the shoulder
  (`plush/arm-shape.ts`). Arms hang, never splayed, and the root stays covered through
  every swing. What rides on the back (a pack, a sword, a surfboard) is behind the arms
  too: its layer is `carriedLayer(id)`.
- **The far arm in profile is the farthest thing drawn**: behind the tail, the wings and
  whatever is on the back (`profilePartOrder`, `creature-profile.ts`). What a costume wears
  on the far hip goes on that arm's layer, under it (`FAR_HIP`, `skins/one-side.ts`), so the
  paw hangs over it. Auralynx is the exception: its ring goes round the arm too.
- **What lies on the near shoulder has a layer of its own** (`shoulder`), over the arm in
  profile: Terradon's mossy stones. It goes where the shoulder goes and takes only a share of
  the arm's turn (`shoulderPiece`, a third), so a raised arm doesn't carry the stones up. A
  shield or a plank in that paw hangs in front of both, so there the piece goes back under it
  (`champion-redesign/shoulder-piece.ts`). In front and from behind, the stones are
  `onShoulders` in `bodyOf`: over what the champion wears.
- **Small wings read by contrast, not size** (owner, 25 Dec: Cindrake's were as orange as its
  body and got lost behind it). Gold skin between fingers of dark rock, a pale claw at the
  wrist, and the body's own line weight though the wing is drawn small (`placedWing`,
  `plush/cindrake.ts`). They sit between cheek and cuff, clear of the horns, and open little
  (`wingSpread` 1.06), short of the flame on the tail. The tail sweeps out past them.
- **Fins and tentacles only beat** (`FLIPPERS`): they already reach out at rest.
- **Feet and tail share one floor.** The curve of a fat tail lies on the line the
  feet stand on (y 174 to 176 in drawing units), never under it. It swings up
  from there and hardly down (`tailDrop` 0.07), clear of the body.
- **A held thing stays upright and in sight** (`propArm`): it never crosses the
  body from the front, and in profile it stands out in front of the body, under
  the face (`sideRange`): it hardly turns up, and a strike or a faint takes it down.
- **What grows from the side or the back of the head lies behind it** from the
  front and from behind, its roots hidden by the outline (Tidefin's gills). In
  profile the near ones are in front. A crest rooted that low stretches little
  (`crestStretch`), or its roots come out. Round ears set on the head's edge
  (Pangrove, Mossloth) stay in front, as they are today.
- **Ears, gills and antennae close deep behind the head** (`EAR_ROOT` in
  `plush/base.ts`), outline and all. The rig sways and stretches them on their own (up
  to 0.22 rad and 1.06 times), so a base cut at the head's edge, or by a clip, shows its
  cut. `tests/visual/ear-joint.spec.ts` checks the whole cast.
- **A joint belongs to a side of the body, not of the picture.** Where a drawing's arms
  are mirrored from behind, each takes the other shoulder there (`redesignPivot`,
  `tests/unit/redesign-shoulders.test.ts`): Tidefin's and Astrabun's rear arms once
  swung clear off the back.
- **Shading follows its part.** A gradient in drawing units goes wrong when a piece
  is drawn at the origin and moved into place: draw it where it belongs.
- **Check film strips, not poses:** `motion-strips.ts <out> all <id>` shows every
  state from three sides, today above and new below. Look for a gap at a joint, a
  part cut off, a thing out of the paw, a tail through the body, a prop out of sight.

## The light of a cast

One soft light in the champion's color at the hand it casts with, in place of
today's ring, element sign and Cindrake's wedge (`champion-redesign/cast-light.ts`).
It is bigger for a bigger move, fades in over 80 ms and out over 120, and has no
bands and no pulse. `castHand` names the hand, fin, wing or grip when it is not the
soft build's paw. From behind, the body, shell and tail are in front of it, so only
what reaches past the outline shows; a hand that swings out clear of the body
(`out`) has its light over it for as long as it is out.

## Outline

The game's own: drawn at 2.1, thinned to 0.8 by the renderer, in the palette's
`dark`. Where one part grows out of another (arm from shoulder, neck from head)
the line is left open. Inner lines are 1.5 to 2.1.

## Face

- Eyes are the game's own drawing, each champion keeping its style and ring
  color. 7.5 to 10 wide, set low and well apart. Every mood must still work.
- **A fighting face lowers an eyelid; nothing is painted over the eye**
  (`art/fighting-lid.ts`). The eye is cut along a line that comes down toward the
  nose, so the coat, its markings and a skin's pattern show over the lid with no
  step in color. The eye's outline follows the edge, and the star sinks with the
  lid and stays whole. The brow (3.4) lies just above and along it, with clear
  coat between them. Under a strap or a band the lid and the brow come down
  together (`lowLid`). An eye of light (Duskveil) takes the same cut, no outline.
  Closed eyes (Sunbara) get the brow alone, clear of the fringe (`lowBrow`).
- **A blink is one clean closed lid**, the happy eyes' arc turned over, never the
  open eye squashed flat.
- The nose and mouth are the animal's. Blush stays, at about 60%.

## The back

Players see it as often as the front. It carries the idea too, shows the head
and any hat clear above it, and has its own drawing: never a plain ball. What is
on the back lies over the body and is seen from the side and the front as well.

A small mark there (a snail, a moon, a snowflake) is shown whole or not at all. Where a
costume lies over it, it moves to a clear spot, or is left out of that view: a half-hidden
mark reads as a mistake. `champion-redesign/back-mark.ts` lists the places by skin, and
`tests/visual/back-marks.spec.ts` checks every skin. The same goes for a thing held beside
the wider head: its top clears the cheek, the gills and the tail.

## Room for clothes

- The crown is clear or carries one piece a hat can replace (`flame`).
- A neck or a chest a collar can sit on, and a torso a garment can go round.
- Nothing on the back rises past the middle of the head.
- Every color comes from the palette, so a recolor reaches all of it.

### Dressing the new bodies

Every skin of all 18 is worn on the new body, so each part says where it goes:

- **Garments** follow `garmentCut`, and long ones (áo dài, kimono, robes) `longCut`, down
  to where only the feet show (`plush/garment-cut.ts`). A short top may show the belly.
- **Sleeves** belong to the arm. A plush paw takes them from `sleeve` in `draw`; an arm of
  its own shape (Sunbara, Shadopus, Mossloth, Duskveil) has a `*-dress.ts` with its cuts.
- **A sleeve and its garment are one** (`plush/sleeve.ts`, the "hem" end in `plush/arm-shape.ts`):
  no ink across the shoulder and none inside the chest. The outer line runs from the neck into
  the sleeve; the inner one starts at the armpit and thins out. A real seam is a thin line in
  darker cloth at the armhole (`Sleeve.seam`), and none on a Hồn Việt shirt, cut in one piece.
  Where a costume has a mantle on the shoulders, the hanging arm comes out from under it
  (`skins/under-mantle.ts`). The raised drawing follows the same rules: its shoulder is
  whole and round, with the seam right round it, since it turns away from the garment.
- **A bare arm out of a garment is whole up to the armhole.** On its own body an arm's root
  fades into the coat; over a jersey, a jacket, a diving suit or an apron that fade shows
  the cloth through the arm. `sleevelessCloth` (`skins/sleeves.ts`) says which garment
  leaves the arms bare and its color, and `draw` gets it as `sleeveless`. It goes to the
  resting **and** the raised drawing. Glacelle's fins and Duskveil's wide sleeves close
  at the top the same way. A new garment without sleeves is added there or in
  `skins/armholes.ts`.
- **Collars go round the neck** (`skins/neck-ring.ts`): under the chin from the front, ending
  on the chest in profile, never a bar across the near arm's shoulder in midair.
- **A garment in profile goes round the body**, from the chest to the back: what sits on the
  chest moves to the chest's edge, what sits on the back to the back's
  (`skins/dive-suit.ts`). A plate drawn for the front and shifted sideways reads as a shield
  on the near shoulder.
- **What an arm carries lies on it.** A thing in the fist goes through it, grip behind the
  fingers, its end out below; a shield is strapped on the forearm. Beside the paw it reads
  as floating as soon as the arm rises, so look at the cast and the wave, not only at rest.
- **One paw is free, and takes what a costume holds up** (`freePaw`, `skins/free-paw.ts`): the
  one the champion strikes and waves less with. An umbrella, a leaf or a lamp on a tall stick
  goes in it inside `heldUp(…)`. That arm then has no raised drawing and swings 0.22 radians at
  most (`keepLow`), so a cheer never tips the thing over; the other arm moves as ever, with
  what the champion holds of its own. The Plaza does the same
  (`tests/unit/held-low.test.ts`).
- **A weapon can live on the back** (Tidefin's fin-blade, `backWeapon`): hilt over the shoulder
  of the paw that draws it, tip past the other hip, both in sight from the front, on a strap
  across the torso. A strike's paw takes it from there (90 ms) and puts it back (160 ms)
  (`animation/drawn-weapon.ts`). It has the `backpiece` layer to itself, since that layer
  leaves for the paw: a cape or a pack goes on another. A costume's own weapon takes its
  place, laid along the same line (`laidAlong`) or as a pole through a loop (`onPole`). The
  lines per view are in `plush/back-weapons.ts` (`tests/unit/back-weapon.test.ts`).
- **What rides beside the weapon has its own strap.** The surfer's board lies across the back
  over the fin-blade, on its own strap in the costume's blue (`surfboardSpot`,
  `skins/modern-designs.ts`): under the low gill, away from the tail.
- **Headwear** is measured: `fullHeadwear` for helmets and hoods, wrapped in all four
  views, `tiedRound` for bands, `haloHeight` for halos. A halo rings a sprout or a hood's
  tip whole, drawn over it.
- **The near ear comes out of a small hat.** Six champions have both ears behind the head
  (`earsBehind`: Voltkit, Auralynx, Coilemur, Pyranda, Glacelle, Astrabun), so side on a hat
  covered the near one. `skins/ear-and-hat.ts` says per hat and champion what it does:
  `"front"` for a hat smaller than the ear, one between the ears or a helmet (the ear comes
  out through a slit); `"crown"` for a full crown, which stays whole. What an ear must never
  cover (a halo, a flower, an antenna, a low band) is left out of the list. Such an ear hardly
  leans (`holdInHat`), so its root never opens (`tests/unit/near-ear.test.ts`). A new hat for
  one of the six is looked at in profile and gets its line there.
- **The far ear or horn lies under all that is nearer**: hat, crest, forehead flame and band
  (`tests/unit/redesign-far-side.test.ts`). A costume's own horns are drawn side on in
  profile, never the front's pair moved across: the far one would cross the brow.
- **Things on the back** lie against it in profile (`hero-cape.ts`), hang from a strap or loop in
  the costume's own cloth or metal that holds onto the body, never onto a wing, fin or arm
  (`carry-strap.ts`). The one exception is a thing tied onto a wing on purpose, Mystowl's star
  projector: `onTheWing` keeps it on the wing's own layer, so it lifts and beats with the wing,
  and `studdedDown` straps it there. A basket, an instrument or a jetpack takes one strap across
  it (`strappedAcross`); what a strap would hide, like a bread tray, stands on small loops
  (`backLoop`). A number stays off what lives there (`aside-on-back.ts`: Wombolder's fossil, Mossloth's snail).
- **A skin that gilds the body itself** (Goldmend) needs the drawing's shapes marked:
  docs/champions-2-0-notes.md, "Goldmend on the new bodies".
- **Bands and headcloths keep clear of the eyes**, which sit wider apart and at other
  heights than today's: measure from the head (`headSpan`), not from a width that suited
  the old one. `tests/visual/costume-fit.spec.ts` finds them.
- Look at the profile first. Nearly every misfit was there: a cape or far sleeve in front
  of the chest, a hat like half a shell, a pack standing clear of the fur.

## After a drawing changes

Three things are measured from the drawings and go stale without a word:

1. The head outlines, when a head or an eye moved:
   `npx tsx scripts/skins/measure-heads.ts` (`--classic` for version 1's).
2. The crops the rig cuts the parts with, after any change (`CHAMPIONS=` for some):
   `npx playwright test --config scripts/rig-bounds/playwright.config.ts`.
   `tests/unit/rig-bounds-fresh.test.ts` fails until it is done. Version 1's crops are
   a file of their own (`VISUAL_CAST=classic` before the same command,
   `tests/unit/classic-bounds-fresh.test.ts`).
3. The strips, looked at: `motion-strips.ts`, at rest and in every move.

Then the visual suite, which draws them as the game does. `VISUAL_CAST=classic` before the
usual command draws version 1's (`tests/visual/cast.ts`), for a champion brought back. A
spec with a page of its own calls `showAskedCast(page)`.

## Never

Another game's character; a black blob for a silhouette; a part that floats, or
is held up by nothing; two champions that could swap outlines.
