# Champions 2.0: working notes

Where the work stands, for whoever picks it up. Rules:
[champion-style-2-0.md](champion-style-2-0.md).

- **Now:** direction **A**, today's champions polished. **The owner approved the whole
  cast** (22 Dec, "Duyệt cả 18 tướng"), as drawn in `a-cast.png` and the group sheets.
  Cindrake keeps its tail flame, Coilemur is silver, Sunbara and Pyranda are locked.
  The first 18 sketches are shelved.
- **Done:** joints and moves for all 18 (`motion-strips-1.png` to `-4.png`, two clips);
  a second drawing of the arm for when it is raised, for the 12 who fold their paws
  (`raised-arms.mp4`);
  the lead's notes on the drawings (`notes-before-after.png`).
- **Also done:** a real court at phone size, pale and dark, with the frame cost
  (`court-fights.png`, below); hats and the mallet's emblem follow the new shapes.
- **Next, in order:** the Abyssal helmet, then champion
  by champion, Goldmend last.
- Code: `champion-redesign/plush/`, listed in `scripts/champion-redesign/candidates.ts`;
  none is registered. No PR, nothing on main; `[skip ci]` on every push.
- Branches: `claude/champions-2-0` (code), `claude/champions-2-0-pictures`.

## What Sunbara does that the others didn't

- It is still the same friend: same face, same calm, same fruit, only softer.
- It is one big smooth shape. Its fur is a few large, rounded locks, never spikes
  or plates.
- Its face is small and simple with clear space round it, and its muzzle is blunt.
- Its colors are warm and close together, creamy where the light lands, with no
  dark patch cutting up the head.
- Its one idea sits on top and leaves the body free to hug, paws on its belly.

## Direction A

Width in game units, from the front (limit 48). Area limit 144,851, the most a champion
takes today; the raised arms are counted, and all 18 are inside it. "Skins" is a
first look at all 28 on a small sheet (`all-skins.ts`), not a measured count.

| Champion  | Width | Area, today → A   | SVG KB, today → A | Skins to refit | What goes wrong                                                                                          |
| --------- | ----- | ----------------- | ----------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| Pyranda   | 47    | 111,321 → 124,088 | 80 → 66           | none found yet | Skins put their own mark in place of the worry drop, as today                                            |
| Coilemur  | 47    | 118,612 → 123,723 | 83 → 82           | about 1        | Goldmend's ear ornament lands on the eye                                                                 |
| Voltkit   | 47    | 126,082 → 141,402 | 83 → 86           | about 1        | Goldmend's gilded wings are lost                                                                         |
| Cindrake  | 45    | 131,845 → 144,228 | 85 → 89           | about 2        | The two Mythicals' horns, wings and tail                                                                 |
| Tidefin   | 48    | 132,794 → 140,814 | 82 → 87           | about 1        | Goldmend's gilded gills are lost                                                                         |
| Terradon  | 35    | 93,755 → 100,454  | 89 → 71           | about 2        | Goldmend's shell wheel; Bonsai's tree over the sprout's flower                                           |
| Astrabun  | 41    | 104,071 → 110,497 | 86 → 61           | about 6        | One fix: the emblem on the mallet sits higher than the new mallet                                        |
| Auralynx  | 44    | 142,590 → 144,722 | 90 → 96           | about 1        | Goldmend's gilded stars are lost from the ring                                                           |
| Lumoth    | 48    | 144,851 → 144,644 | 89 → 91           | about 2        | Goldmend's gilded wings are lost; the fuller fluff covers the front of the Abyssal helmet                |
| Mystowl   | 47    | 109,441 → 105,996 | 110 → 59          | about 3        | Goldmend's cloak is lost; the crescent shows under the Scholar's and the Witch's hats                    |
| Duskveil  | 45    | 107,513 → 115,176 | 72 → 49           | about 3        | The moon on the back of the hood meets a hat, a cord and an umbrella                                     |
| Glacelle  | 42    | 106,796 → 125,658 | 128 → 60          | about 2        | The snow cap sits over Nova Vanguard's tiara; Goldmend's feather fins                                    |
| Halcyra   | 35    | 93,908 → 108,209  | 85 → 52           | about 1        | Goldmend's gilded crest and back wings are lost                                                          |
| Wombolder | 40    | 103,954 → 110,398 | 89 → 80           | about 3        | A number and a strap cross the fossil (Stars & Stripes, Starlight Idol); Goldmend's gilded stone is lost |
| Shadopus  | 45    | 91,515 → 102,923  | 83 → 119          | about 2        | Goldmend's rings on the arms are lost; Masquerade wears its mask over the cloth one, as today            |
| Pangrove  | 43    | 105,650 → 117,564 | 108 → 124         | about 2        | Goldmend's gilded scales and flowers; the Stars & Stripes vest is hidden by the arms                     |
| Mossloth  | 41    | 92,470 → 97,638   | 101 → 72          | about 3        | The acorn cap and the bonsai meet the new crown; Goldmend's flowers                                      |

Sunbara keeps its sketch (41 wide, area 126,751, about 10 skins). In all about 45 of
the 504 skins, against about 130 for the first sketches; 6 of them are one shared
fix (Astrabun's mallet emblem), and Goldmend needs work on
most champions, since its gold follows today's shapes.

- Halcyra's beak keeps its gradient in its own layer: skins recolor it there by name
  (`skins/halcyra-beaks.ts`). Wombolder's stone is a fixed gray that a skin only tints.
- Lumoth is 160 art units wide today and Mystowl 156, over the limit of 140: A brings
  them to 140 and 136, so Lumoth's wings and Mystowl's plumes are shorter.
- Auralynx's cheek ruff is drawn with the head and marked `HEAD_MARK`: no part of the
  outline a hat is fitted to, and the ears' texture stays small.
- Tidefin's gills are shorter than today's: today it is 200 art units wide, and the
  limit is 140. The top pair sweeps up and out, the lower two out and a little down.
- Colors come from the palette, never fixed: a fixed shell brown and flame red
  stayed on every skin until the skins were looked at. The mallet keeps the game's
  own two wood colors with shading laid over, so skins still recolor it.
- A held piece has no `<g>` inside it (`Held` in `plush/base.ts`,
  `tests/unit/redesign-held.test.ts`): a skin takes it off up to the first `</g>`,
  and a nested one broke the outlines of the parts after it.
- What a hat replaces goes with it (`ctx.replaced`): Coilemur's ear magnet and tuft.

### Kept inside the texture limit without touching what shows

- From the front and the back a raised left arm is the right one's texture mirrored
  (`raisedArt` in `animation/assets.ts`); in profile only the near arm has one.
- A part that runs on under another stops a few units inside it (`k.tucked` in
  `kit.ts`): Lumoth's antennae and Auralynx's ears under the head, Auralynx's tail under
  its body and its body under the mane, Cindrake's far horn. Check a tuck by filming the
  moves before and after and comparing the frames: a film is the same every time
  (`rig-film.ts` seeds its luck). That caught Auralynx's tail, which lies over the body
  from behind and is whole there.

### What a fight costs

`court-fights.spec.ts -g cost`: the same scripted fight, today and new in turn, four
rounds of 6 s each, both casts' textures cut close. Real time between frames (medians,
ms), on a machine that draws on its CPU, so only the two beside each other mean anything:

| Fight                | Today | New   | Change | Draw calls, today → new |
| -------------------- | ----- | ----- | ------ | ----------------------- |
| Frostbite Lake, duel | 96.8  | 97.9  | +1.2%  | 14.6 → 14.5             |
| Frostbite Lake, 2v2  | 109.7 | 105.1 | −4.2%  | 15.5 → 15.1             |
| Lantern Yard, duel   | 113.2 | 118.6 | +4.8%  | 8.5 → 8.4               |
| Lantern Yard, 2v2    | 124.3 | 110.6 | −11.0% | 10.6 → 10.1             |

No cost shows above the noise: one cast's own rounds differ by 6 to 20%. Not measured on a
real phone.

### Skins on the new bodies: what is shared

- A hat's place follows the new skull: `head-shape.ts` (measured,
  `measure-heads.ts --redesign`) and `headSeat` (`skins/head-seat.ts`).
- The mallet's emblem follows `propHead`.
- Raised arms go with every skin. What a skin puts in a paw or round a wrist sits where the
  new body has them, and goes up with the arm: `Redesign.armSeat`, `skins/arm-seat.ts`
  (`putInPaw` for the thing that replaces Pyranda's chestnut).
- Tools: `all-skins.ts` (name skins to see them large), `skin-moves.ts` (in motion),
  `check-svg.ts` (drawings the game would not show), `REDESIGN=1` with
  `scripts/skins/headwear-audit.ts` (scalp above a hat's brim: 111 of 2,016 views are
  worse than today, most of them the Abyssal helmet).

Not looked at yet for these: the comic, a real phone.

## The cast: the shelved first sketches

Width is the widest view, in game units (the hit circle is 48 across: 140 art units
at 0.343 each). Area is what the rig's textures cover, in art units² (`cost.ts`);
today's heaviest champion is Lumoth, 144,851. SVG is the size of the drawings behind
those textures: keep it under about twice today's. "Skins" is a **first look** at each
champion's 28 skins on a small sheet: about how many need refitting, not a measured
count. Terradon, Sunbara and Glacelle were looked at larger, one by one, and more was
found, so expect the others to rise.

| Champion  | One idea                                               | Width | Area, today → new | SVG KB, today → new | Skins to refit | What goes wrong                                                          |
| --------- | ------------------------------------------------------ | ----- | ----------------- | ------------------- | -------------- | ------------------------------------------------------------------------ |
| Voltkit   | A kite with a storm in it                              | 47    | 126,082 → 144,944 | 83 → 75             | about 2        | The two Mythicals' own pieces                                            |
| Cindrake  | A banked ember: a dark crust over live fire            | 47    | 131,845 → 127,785 | 85 → 78             | about 10       | Headbands cross the crust                                                |
| Tidefin   | A river runs over it and stands up as a wave           | 48    | 132,794 → 116,367 | 82 → 85             | about 3        | The Mythicals; garments' lower corner under the tail                     |
| Auralynx  | A monk at rest, fists of crystal on its knees          | 48    | 142,590 → 138,302 | 90 → 62             | about 3        | Fists cover a garment's sides from behind                                |
| Lumoth    | A lampshade of wings, with the light inside            | 47    | 144,851 → 138,612 | 89 → 72             | about 4        | Goldmend's gilded wings are lost; hands cover a small front              |
| Mystowl   | An eclipse that looks back                             | 48    | 109,441 → 109,978 | 110 → 59            | about 6        | Bands and goggles cross the third eye; Goldmend's wings are lost         |
| Terradon  | Carries a mountain                                     | 47    | 93,755 → 139,368  | 89 → 98             | 19             | The mountain hides every garment's back and most hats from behind        |
| Duskveil  | The lantern is the only thing really there             | 44    | 107,513 → 114,664 | 72 → 43             | about 12       | 11 hang their own lamp where the old pole was: it floats. Small fronts   |
| Coilemur  | Its tail is the magnet, ringed in copper wire          | 47    | 118,612 → 109,032 | 83 → 66             | about 3        | The Mythicals; tail over a garment's corner                              |
| Pyranda   | Hides in its own tail, with the night-light on         | 47    | 111,321 → 114,771 | 80 → 58             | about 2        | The Mythicals; tail over a garment's corner                              |
| Glacelle  | One line of ice around a warm heart                    | 47    | 106,796 → 95,733  | 128 → 56            | 7              | Goldmend's wings are wide; garments cut for a straight body              |
| Halcyra   | An arrow that grew wings                               | 39    | 93,908 → 105,363  | 85 → 47             | about 9        | In profile, bands stick out past the narrower brow                       |
| Sunbara   | Lit by its own sun                                     | 41    | 89,600 → 130,987  | 102 → 80            | 10             | Hats and the coat's fringe                                               |
| Astrabun  | Its ears are the crescent moon, the night inside       | 45    | 104,071 → 115,030 | 86 → 66             | about 9        | Its own prop shows beside the new mallet, or partly behind the head      |
| Wombolder | The door of its own burrow, a tally of who bounced off | 47    | 103,954 → 119,790 | 89 → 53             | about 16       | Hats are too small for the square head; the slab hides garments' backs   |
| Shadopus  | A drop of ink, at the moment it lands                  | 47    | 91,515 → 100,529  | 83 → 110            | about 4        | Headphones sink into the wider head; raised arms cross a garment's front |
| Pangrove  | A bud that can close, one long nose looking out        | 48    | 105,650 → 111,378 | 108 → 72            | about 8        | Clasped paws and leaves cover garments                                   |
| Mossloth  | A garden that forgot to move                           | 46    | 92,470 → 141,347  | 101 → 66            | about 3        | The Mythicals; moss color shows beside some palettes                     |

In all about 130 of the shop's 504 skins (28 each), by this first look.

## Close to someone else's character?

Compared from memory, not with a picture search, so a second look is worth having.
None reads as a copy. The nearest, all from what the champion already is today:

- **Terradon** and Turtwig or Torterra: a turtle with a sprout on its head, land on
  its back. Ours is one snow-capped peak behind a sleepy face, with no tree or spikes.
- **Tidefin** and Wooper: a blue axolotl with branched gills. Ours has arms, six pink
  gills, a headband and sash, and a wave for a tail.
- **Voltkit** and Emolga: an electric gliding squirrel. Ours is a striped sugar glider
  in goggles, its sails full of lightning.
- **Duskveil** and the Black Mage: a dark face with lit eyes under a pointed hood. Ours
  is a hood bent over by its own lantern, over empty sleeves.
- **Shadopus** and the Octolings: a dark mask round the eyes. Ours is a whole octopus,
  its mask a tied ninja band.

## Learned on the way

- **Weight was in the gradients, not the shapes.** Every part carried all of its
  champion's gradients, three to six times today's SVG. A redesign's part now keeps
  only what it uses (`champion-redesign/used-defs.ts`), with the same pixels.

- A mark belongs to one champion: three gills are Tidefin's, tall ears Astrabun's.
- Color a dark material from the palette's `dark`, never `accent`: some skins have
  a bright accent (Cindrake's crust turned orange on four).
- A tail seen from behind grows out of the back: start its fill clear, from behind only.
- Nothing on the back rises past the middle of the head: Terradon breaks this, and
  pays with 19 skins.
- A held piece (`data-held`) holds no group of its own. Skins cut it out up to the first
  `</g>`, so a nested one leaves scraps, and its glow belongs inside it too.
- A mark a skin may take off asks `ctx.replaced` (Tidefin's headband, Sunbara's sun).
- Look at the moving poses (`comic-poses.ts`) before calling a drawing done: Halcyra's
  legs came off its body there, never in the three still views.

## The story comic

What the story needs of each body, and the panels to look at again:
[champions-2-0-comic.md](champions-2-0-comic.md). Read a champion's row before drawing it.

## On the day 2.0 is adopted

- `tests/unit/plaza-painted.test.ts` is red on this branch, and only that one: the Plaza's
  pictures must be painted again
  (`npx playwright test --config scripts/plaza-paint/playwright.config.ts`). That is
  the Plaza's lane; leave it red until then.

## Tools

- `motion-strips.ts` films every move from the rig, today above and new below;
  `motion-clip.ts` makes a labeled clip, `cast-clip.ts` one of many champions at once.
  `court/` films a scripted duel and 2v2 on two courts, today and new (`sheet.ts`), and
  measures their frames. `before-after.ts` sets a round of notes beside
  an older checkout of the branch.
- `compare-sheet.ts` sets a group's new drawings under today's; `candidates.ts` lists every drawing
  that `width.ts` and `cost.ts` measure.

In `scripts/champion-redesign/`: `rough-sheet.ts` (directions), `look.ts` (one, large),
`cast-sheet.ts` (all, and in black), `all-skins.ts`, `width.ts`, `cost.ts`,
`comic-poses.ts` (the comic's poses, and the room left in its cell),
`cast-courts.ts` (the cast at battle size on real courts), `count-skins.ts`.
