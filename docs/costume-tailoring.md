# Tailoring a costume for the 2.0 bodies

A tailored costume is drawn on the 2.0 body itself, in the body's own art
units, so its lines, light and scale are the champion's. The eighteen of Hồn
Việt (December 2026) are the mark for a Legendary; what each rarity may wear is
the rarity ladder in [fashion-collections.md](fashion-collections.md). Start
from this kit, not from zero.

What the owner asks of every costume: natural before showy, cloth that hangs
straight, nothing dislocated or floating, the face clear, nothing creepy, cute
first. A skin keeps its name, id, theme, main colors, price and effects.

## From an idea to the game

1. **List first.** One line a costume (garment, headwear, held thing), sent to
   the coordinating session before drawing.
2. **Look up the real garment**, and note in `docs/<collection>-references.md`
   what is sourced and what is our choice, as
   [hon-viet-references.md](hon-viet-references.md) and
   [wa-no-kokoro-references.md](wa-no-kokoro-references.md) do.
3. **Draw it** in `skins/tailored/<collection>/<champion>/` (Hồn Việt's are in
   `costumes/`), one file a piece: `cloth.ts` (colors), the garment,
   `sleeves.ts`, `headwear.ts`, what it holds, and `index.ts`, which exports the
   `TailoredCostume`. A thing two champions could hold goes in `props/`.
4. **Offer it for review**: a line in `waiting.ts` (`"<skin id>": COSTUME`). The
   game still draws the old outfit; the tests and every script below show the
   new one.
5. **Check it** (below) and send the review sheet.
6. **After the yes**, move its line from `waiting.ts` to `index.ts` and measure
   its crops again. That switches it on.

`preview.ts` keeps which skins wear one, and gives the drawing from before when
a script asks for it.

## The kit (`apps/client/src/skins/tailored/`)

| To make                                     | Take                                                                                                                    |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Cloth and its light                         | `fabric.ts`: `fabric("silk" / "cotton" / "hemp", …)`, `clothFill`                                                       |
| Folds, hems, seams, stitches                | `folds.ts`: `fold`, `fading`, `hem`, `seam`, `stitches`, `headShade`                                                    |
| Anything printed or sewn on                 | `drape.ts`: `drape` (the body's width at each height), `on.spot`, `on.level`, `sewn`                                    |
| A front or back, joined to its arms         | `bodice.ts`, `armhole.ts`                                                                                               |
| Both sleeves, in every view and pose        | `pair-of-sleeves.ts`: `pairOfSleeves(cut, arms)`; `sleeve.ts` for the cut (`ease`, `cuff`, `worn`, `cuff.worn`)         |
| A side-closing gown with a collar           | `five-panel-gown.ts` (`fivePanelGown`), its parts in `five-panel.ts`                                                    |
| A shirt buttoned down the middle            | `buttoned-shirt.ts` (`buttonedShirt`)                                                                                   |
| A crossed front (left over right)           | `crossed-front.ts` (`crossedFront`)                                                                                     |
| A band down an open front                   | `collar-band.ts` (`collarBand`); a haori or a happi: `wa-no-kokoro/mossloth/haori.ts`, `wa-no-kokoro/cindrake/happi.ts` |
| A hakama; an obi and its bow                | `hakama.ts`; `wa-no-kokoro/obi.ts`                                                                                      |
| Laced armor, waves, hemp leaves, snow rings | `wa-no-kokoro/laced-plates.ts`; `wa-no-kokoro/patterns.ts`                                                              |
| A twisted cord or headband                  | `edging.ts` (`twistedCord`)                                                                                             |
| Trousers, long or rolled, their seat        | `trousers.ts`: `trousersOf`, `seatOf` under a coat that ends above the belly                                            |
| A pleated skirt                             | `pleats.ts`                                                                                                             |
| Something held in an open paw               | `holding.ts`: `holding(sleeves, held)`                                                                                  |
| Something gripped                           | `closed-paw.ts`: `closedOn({ dir, arm }, paw, held)`; in the arm held out, `paw-out.ts`: `inPawOut(view, paw, held)`    |
| Something standing on a flat palm           | `open-palm.ts`: `onOpenPalm(view, places, paw, held)`                                                                   |
| A wrapped headcloth                         | `props/wound-cloth.ts`, `props/khan-dong.ts`; a band round the measured head: `props/tilted-ring.ts`                    |
| Ribbons that fly, two of a kind             | `ribbon.ts`; `pair.ts`                                                                                                  |
| A light                                     | `glow.ts`                                                                                                               |
| Duskveil's robe, Tidefin's fins             | `wraith.ts`; `fins.ts`                                                                                                  |
| A Mythical's armor, robes and wings         | `armor/`, `vestment/`, `chest.ts`, `back-cloth.ts`, `arms-in.ts`                                                        |

What a costume can say of itself (`ownCrest`, `bareWrists`, `heldOff`,
`onShoulders`, `headdress` …) is explained in `types.ts`; `wear.ts` puts the
pieces on the champion's layers. Not every rig draws every layer: `partsFor`
(`animation/assets.ts`) lists a champion's. Glacelle, Duskveil, Pyranda, Halcyra,
Sunbara and Shadopus have no `backpiece`, so what they carry there goes on
`body`.

What a champion hugs before its body from the front (`Redesign.hugsHeld`:
Pyranda's chestnut) is lifted over the costume (`over-clothes.ts`), so a coat
never hides it. Keep it: `heldOff` is for a costume that hands over something
else. Leave the cloth under it plain (a toggle or a button there moves up or
down), and give it the costume's own small touch with `heldTouch` (rain on it,
a star's shine: `props/chestnut-touches.ts`). What is held has to show from the
front and from both sides: `tests/visual/held-from-every-side.spec.ts` measures
it for every costume (`HELD_SIDES_MEASURE=1` lists the shares).

What it hugs has an up, so in motion it stays upright on its paw: the rigs draw
it as a picture of its own (`art/hugged-piece.ts`), placed by
`animation/hugged-pose.ts` in a match and in the Plaza alike. A soft light it
lies on, drawn first, is a second picture that stays behind the arm, so it never
washes out a sleeve. `tests/visual/plaza-hugged.spec.ts` measures that its foot
touches the paw in every picture of a dance. Pyranda's and Sunbara's raised arms
lie over the torso, so their sleeves are round at the shoulder (`overTorso`,
`armhole.ts`).

## How to cut and dress

### Cut

- **Begin with the real garment.** Look up how it is cut, closed and worn, and
  what each piece is called, before you draw. The cut is what tells one region
  from another at phone size; the embroidery only confirms it.
- **No ink above the armpit.** The outline starts at the armpit, from nothing,
  and runs round the hem to the other one (`openShoulders`). Above it bodice
  and sleeve share one plain color (`shoulderCloth`), and only a seam in the
  cloth's own shade joins them. A line across the shoulder or chest reads as a
  sleeve laid on top.
- **A second cloth over the same bodice** (a sash across the chest, a
  yoke) has no line of its own above the armpit either: fill it with the
  cloth's plain color there (`plainCloth`).
- **A wing is an arm.** Mystowl's gown ends in a cap on each wing, drawn on
  the wing's own layer and marked `onTheWing` (`skins/carry-strap.ts`), so
  that it moves with the wing and isn't taken for a thing on the back.
- What lies on the shoulders (flaps, a cloud collar) goes on the `shoulder`
  layer from the front and the side, and the costume says `onShoulders`, or the
  game doesn't draw that layer though every still picture does. From behind
  there is no such layer: draw it with the garment on `body`.
- A hat worn round the champion's own crest says `ownCrest`.
- **A raised arm is drawn hanging and turned by the rig**, out to the side in
  front and forward in profile. A small held thing is left out of that drawing.
  A long one stays in the paw if it is drawn level there (Terradon's `sword.ts`),
  so that it stands up once the arm is out.
- **A sleeve leaves only the paw** of the champion's own arm (`keep`), or fur
  shows at the armhole.
- What the champion wears on its wrists sticks out under a long sleeve:
  `bareWrists` takes it off (Auralynx's crystals).
- **A hem is an edge with a thickness** (`hem`): a turned band, lit along its
  fold, with a thin shade under it. It goes round the body, so it bows down in
  front, and prints follow it (`drape`).
- **Front, side and back are one garment.** Draw the three together. The right
  view is the left one mirrored, so write nothing for it. What the champion has on
  its left side alone goes in `leftSide`, which the right view leaves out. A
  front that crosses says `ownRight`: the right view then gets its own neckline.
- **What is see-through needs its own ground.** Glacelle's fin melts into the
  body at its root; over dark cloth the jacket and the far sleeve showed
  through. A patch of the same ice lies behind it (`nearRoot`).

### Headwear

Fit it in the side view first ([fashion-collections.md](fashion-collections.md), "A hat is worn"). A brim or
band crosses the brow above the eyes; big ears come out beside or behind it.
Put the shade it throws, its strap and its ribbons on the head's own layer,
and only the hat on `flame`.

### Back pieces

From behind they lie over the garment and its collar. Show
what holds them on: a cord, a ribbon or a sash, seen from every side. A set in several colors
changes sides from behind: Shadopus's yellow flag is on the viewer's left in
front and on the right from the back. In
profile, whatever hangs in front goes behind the near arm: scarf ends drawn
over it hid the arm that casts.

### Held things

- Choose the paw the champion does not cast or draw its weapon with.
- **Held, not stuck on**: close the paw over the grip (`closed-paw.ts`), with the guard and the grip in front of the cuff. Nothing that hangs from it
  comes lower than the shoes.
- **Name what it holds**: draw it through `slungProp(name, …)` (`modern-designs.ts`)
  or `heldUp`, with the feather folded over it. The Plaza puts it away while that
  hand has the fishing rod or a fish (`plaza-empty-paw.ts`); without a name it stays
  in the hand with them.
- **The closed paw is one soft round mitt** (owner, 26 Dec 2026), like the free paw:
  one smooth shape and fill over the grip, with two short soft creases at the
  fingertips' end. No separate toes and no knuckles. Claws only where the free paw
  shows them (`claws`), small, at the fingertips' end.
- **The hand is the right way round** (owner, 26 Dec 2026: "cẩn thận bàn tay tướng
  cầm đồ bị ngược với thực tế nha"). An arm hangs with its palm toward the body, so:
  - from the front the back of the hand is outside, the paw crosses before the
    grip and its creases are on the belly's side; the two hands mirror each other;
  - in profile the near paw shows its back, knuckles ahead and no creases; the
    far one its inside, its creases toward the body;
  - from behind the thing is beyond the hand: its back shows, no creases.

  `closedOn` works this out from the arm and the view (`gripOf`): give it `view.dir`,
  not `armsDir`, and the arm's own layer. Never draw a hand of your own, and never
  turn one over with its `lean` (`tests/unit/tailored-hands.test.ts` looks at every
  costume, at rest and raised).

- **A bare arm and its mitt are one shape** (26 Dec 2026): where a wrist shows between
  a short sleeve and the paw, its fur runs into the mitt with no line across, and the
  mitt's middle lies on the haft. The kit does both: it reads the sleeve's end
  (`cuffEnds`, set by `sleeved` and passed on by `holding`), and `stickInPaw` puts the
  fist on the line between the stick's `foot` and `top`, so move the stick to move the
  fist. Say `crossed: true` on the paw where a bracer, or the thing itself, lies over
  the wrist: there the mitt keeps its line.
- **Astrabun's own bare paw holds its mallet the same way** (owner, 26 Dec 2026:
  "giữ mẫu A"): the mitt from the front, arm and fist in one outline from the side
  and behind (`plush/mallet-in-paw.ts`; where it closes, `plush/mallet-grip.ts`).
  The default look and the skins with bare arms show it; one with sleeves draws its
  own. The mitt itself is `plush/closed-mitt.ts`, one drawing for both.
- **No paw has a thumb**, open or closed, from any side (owner, 26 Dec 2026: "Thôi bỏ
  ngón cái"). The kit draws none: never add one in a costume.
- `lean` points to the first finger's end of the fist, where a blade, a brush or a fan
  comes out. What hangs down from the fist keeps the paw's lean upright and is drawn
  hanging. A cord or a basket's handle is held with the knuckles up:
  `lean: hangingFrom({ dir, arm })`.
- **The hand is as large as the other one** (owner, 26 Dec 2026: "Bàn tay cầm nắm vật
  còn hơi nhỏ so với bàn tay bên tay còn lại"). The kit draws every fist, hooked paw
  and open palm a little wider than the champion's own free paw (`fistOverPaw` in
  `hand-size.ts`): 1.12 times for an ordinary paw, falling to 1.0 for a paw that is
  large already (Terradon, Wombolder, Mossloth), which would read as a boxing glove.
  A costume gives no size. If the hand then hides a guard, a knot or a tassel, move
  the grip along the thing; the thing keeps its size.
- **The hand carries on from the forearm** (`hand-shape.ts`): `wrist` is where the
  sleeve or the arm ends, under the cuff, and the hand goes from there to the grip.
  Keep the turn between forearm and hand under about 35°. On a raised arm use
  `raisedWrist(whose, at)`. `tests/unit/tailored-hand-size.test.ts` measures the size
  and the turn in every costume; a wrist that bends more where nobody sees it is
  listed there with its reason.
- **An arm that holds is as long as the champion's own** (owner, 26 Dec 2026): along its
  bend, from the shoulder to the middle of the paw, 1.1 times at most, in every view; in
  profile against the free arm as drawn in that same profile, which is shorter than
  from the front (`own-arm.ts`). To bring a hand
  in, bend the elbow and move the paw up and toward the body, the thing with it: hold
  it out on `sleevesPawOut` (its `HELD_OUT` arm), or end that sleeve earlier. Never
  stretch the arm to clear a cheek: lean the thing out or make it a little smaller. An
  open palm is at about the middle of the belly, never by the feet. The same test
  prints every arm that is over.
- On something straight (`gripOn(foot, tip, part)`) the paw gets its place and its
  lean from the thing itself, a part of the way up from its foot. A short sleeve
  leaves a bare `forearm` of the champion's own; a handle that goes up behind the
  cuff is `behindCuff`.
- A bowl, a doll or a tray stands on the open palm (`onOpenPalm`), not beside a fist.
- A lamp or a bowl on a palm stays level in every pose: wrap it in `heldUp`
  (`skins/free-paw.ts`), which keeps that paw low.
- Name it with `slungProp`: `prop-visibility.spec.ts` then checks that the
  head and the body hide at most 40% of it.
- Something large is easier on the back than in a paw: both arms stay free.
- Draw a bolder version for a fight (`small`): the same shape and colors, less
  detail. The Lobby and the Shop keep the whole one.

## Usual mistakes

| What you see                                      | What to do                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The belly shows under a short coat                | `seatOf` on the body's layer                                                                                                                                                                                                                                                               |
| Buttons run off the edge                          | Place them on the garment's own drape (`buttonsAt`)                                                                                                                                                                                                                                        |
| A thing floats beside its paw                     | Close the paw on it (`closedOn`), or hang it from a strap that is drawn                                                                                                                                                                                                                    |
| It points down, or through the face, in a strike  | The near arm turns about 80° forward in profile: draw the thing for that in the raised drawing (`arms === "raised"`), hooked or pointed away from the face. Mossloth has no raised drawing, nor does a far arm in profile: hold the thing near its end, or keep that paw low with `heldUp` |
| A headcloth lies under the brows                  | Raise its lower edge at the temples: the brows are drawn over it                                                                                                                                                                                                                           |
| Letters read backwards                            | Never write a word. Views are mirrored (the right one; the Plaza's front and back, but for an `ownRight` costume): use a mark that is the same mirrored                                                                                                                                    |
| A bead or petal changes sides                     | `leftSide`                                                                                                                                                                                                                                                                                 |
| The old outfit in a picture, or a rod cut off     | It is waiting: the page must be asked with `ask(page, version, await cropsOf(browser, version))`                                                                                                                                                                                           |
| Two champions, or two costumes of one, look alike | Change length, cloth and hem, not only the color; judge at 50 px                                                                                                                                                                                                                           |
| A shape pops, or parts fade one after another     | Look at `fades.spec.ts`: the costume and its lights fade as one                                                                                                                                                                                                                            |
| Something hangs below the feet                    | Shorten it, or grip it lower down                                                                                                                                                                                                                                                          |

## What each trick costs

Measured with six fighters, the CPU slowed 4x. A
costume may take 194,036 px of texture and half a second more loading than the
one it replaces.

| Trick                        | Cost, and what to do                                                             |
| ---------------------------- | -------------------------------------------------------------------------------- |
| A glowing piece (`lit`)      | One more texture for its part, for each kind and turn: use one kind a part       |
| Clips, masks and gradients   | Slow to decode: prefer plain shapes, and keep one soft edge where it shows       |
| A wide piece on a small part | The part's whole texture grows: put it on the head's or the body's               |
| Another drawing by stage     | Drawn again each time: a costume is the same at all three stages                 |
| The right view               | Nothing: the rig shows the left's pictures flipped (`animation/mirrored-art.ts`) |

Only these costumes' glow layers leave out what is never seen
(`animation/light-copies.ts`). Every skin's was tried (25 Dec 2026, c71cc224)
and taken back: only 7% less time to load the lights, about 24 ms a skin.

## Checks before the yes

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
export COLLECTION=wa-no-kokoro CHAMPIONS=auralynx,halcyra,glacelle
```

`COLLECTION` is Hồn Việt when left out. Three champions a run fit one court
picture, and the review sheet needs the same list in the same order.

| Look for                                                                 | Command                                                                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Whole and close up, while drawing                                        | `scripts/costumes-2-0/look.sh <folder> <champion>`                                                |
| Paws, cuffs and held things in a strike                                  | `npx tsx scripts/costumes-2-0/raised-arms.ts <out.png> <champion>`                                |
| Both hands close up, front, side and back; `ARMS=raised`, `STAGE=2`      | `npx tsx scripts/costumes-2-0/hands.ts <out.png> <skin,…>`                                        |
| Hands on the rig: running, a basic attack, the ultimate                  | `npx tsx scripts/costumes-2-0/hand-moves.ts <out-prefix> <skin,…>`                                |
| The same on the rig: at rest, walking, waving, casting, hit, celebrating | `NEW_ONLY=1 npx tsx scripts/champion-redesign/skin-moves.ts <out.png> <champion> $COLLECTION`     |
| Texture area (at most 194,036, less if lower)                            | `COST_SKIN=$COLLECTION npx tsx scripts/champion-redesign/cost.ts <champion>`                      |
| Its place in the ranks                                                   | `SKINS=$COLLECTION npx tsx scripts/costumes-2-0/tier-lineup.ts <out.png> <champion>…`             |
| The whole collection on one sheet, each beside its Hồn Việt              | `COLLECTION=$COLLECTION npx tsx scripts/costumes-2-0/collection-sheet.ts <out.png>`               |
| **The review sheet**                                                     | `npx tsx scripts/costumes-2-0/review-sheet.ts <out.png> <champion> <folder of the game pictures>` |

Courts at every graphics level, the Lobby, the Plaza, fades, walking and a
match's results:

```bash
OUT=<folder> VERSIONS=pick npx playwright test \
  --config scripts/costumes-2-0/game/playwright.config.ts \
  -g "court|lobby|fade|plaza|walk|results" --trace off
```

Then crop paws, held things, ears, hats, hems and frame edges and look at them
3 to 4 times enlarged, in all three views.

## Checks once it is on (`index.ts`)

- Its crops, committed with it:
  `CHAMPIONS=<id,…> npx playwright test --config scripts/rig-bounds/playwright.config.ts`.
- Clips at High, Low and with Reduce motion (`GRAPHICS=low`, `MOTION=reduced`).
  A costume still in `waiting.ts` shows its old outfit there.

  ```bash
  CHAMPIONS=<id>:$COLLECTION GRAPHICS=high SEQUENCE=basic,0,ult OUT=<folder> \
    npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
  ```

- `npm run typecheck`, `npm run build`, `npx vitest run tests/unit tests/integration`.
- `tests/visual/`: `picture-frame`, `prop-visibility`, `face-clear`,
  `costume-fit`; alone on one worker `effect-budget`, `battle-performance`,
  `match-nothing-loads`.
- Name a held thing with `slungProp` and add its name to
  `prop-visibility.spec.ts`. Paint on the face is named in
  `tests/visual/face-worn.ts`.
- After a change to a shared kit file:
  `npx tsx scripts/champion-redesign/fingerprint.ts` prints the same hash before
  and after, or another costume changed.

Run long checks in a worktree of their own: a source edit reloads the harness
and breaks the run. Its `node_modules/@arena` must link to its own packages, or
modules load twice and unit tests fail for nothing.

## Several sessions at once

One session owns a collection and its folder. What they share:

| File                                                                        | How not to collide                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `waiting.ts`, `index.ts`                                                    | `skins/tailored/<collection>/index.ts` exports one record of its skins; each of the two holds one line a collection                                                                                                                                                                                                                                                                    |
| `animation/rig-bounds.data.ts`, `scripts/rig-bounds/rig-bounds.inputs.json` | Generated. On a conflict run `npx tsx scripts/rig-bounds/merge.ts`, and measure again only what it or `rig-bounds-fresh.test.ts` names; never merge them by hand                                                                                                                                                                                                                       |
| The kit (`tailored/*.ts`)                                                   | Only add: a new optional field, or a new file. Say so to the other sessions, and show that the fingerprint is the same. Taking a shared piece out of a costume is a commit of its own                                                                                                                                                                                                  |
| `props/`                                                                    | One file a thing. Look there first; put a collection's own in `<collection>/props/` until a second one wants it                                                                                                                                                                                                                                                                        |
| `epic-signature-fx.ts`                                                      | Over 4,000 lines: never add a drawing to it. A motif is a file in `ultimate-motifs/`, held to 32 shapes (18 on Low) by `ultimate-motifs.test.ts`; the table gets one line                                                                                                                                                                                                              |
| `prop-visibility.spec.ts`                                                   | One line a held thing, in your collection's block                                                                                                                                                                                                                                                                                                                                      |
| Old drawings (`modern-*.ts`, `legend-details-*.ts`)                         | Leave them in: a champion set back to version 1 (`champion-redesign/in-use.ts`) wears them. They go out in one cleanup, with version 1's bodies and crops, once 2.0 is live and nobody wants the way back. Not all of `mythic-art.ts` and `goldmend-*.ts` is old: `VOID_KNIGHTS`, `goldmend-look.ts`, `goldmend-fx.ts` and `goldmend-cracks.ts` serve 2.0's effects, eyes and patterns |

One pull request takes six costumes or so; they merge one after another, and
the next one merges `claude/game-2-0` first.
