# Champions 2.0: working notes

Where the work stands, for whoever picks it up. Rules:
[champion-style-2-0.md](champion-style-2-0.md).

- **Now:** the "cute first" round. The owner likes only the new Sunbara, so
  Sunbara is **locked** and is the measure for the rest; the other 17 sketches
  are shelved, kept but not extended. Pyranda and Coilemur are redrawn two ways
  (`champion-redesign/plush/`): **A**, today polished, and **B**, cuter. Neither
  is registered. No skins, no animation, no PR, nothing on main. Every push
  carries `[skip ci]`.
- Branches: `claude/champions-2-0` (code), `claude/champions-2-0-pictures`.
- Next is the owner's pick between A and B (`cute-first.png`); nothing goes
  further before it.

## What Sunbara does that the others didn't

- It is still the same friend: same face, same calm, same fruit, only softer.
- It is one big smooth shape. Its fur is a few large, rounded locks, never spikes
  or plates.
- Its face is small and simple with clear space round it, and its muzzle is blunt.
- Its colors are warm and close together, creamy where the light lands, with no
  dark patch cutting up the head.
- Its one idea sits on top and leaves the body free to hug, paws on its belly.

## The cute-first builds

| Build      | Width | Area, today → new | SVG KB, today → new |
| ---------- | ----- | ----------------- | ------------------- |
| Pyranda A  | 47    | 111,321 → 121,330 | 80 → 60             |
| Pyranda B  | 48    | 111,321 → 136,069 | 80 → 61             |
| Coilemur A | 47    | 118,612 → 119,771 | 83 → 66             |
| Coilemur B | 48    | 118,612 → 127,649 | 83 → 64             |

Not looked at yet for these builds: skins, moving poses, the comic, a real court.

## The cast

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
| Sunbara   | Lit by its own sun                                     | 41    | 89,600 → 121,415  | 102 → 68            | 10             | Hats and the coat's fringe                                               |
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

## Tools

- `plush-sheet.ts` makes the cute-first sheet; `candidates.ts` lists every drawing
  that `width.ts` and `cost.ts` measure.

In `scripts/champion-redesign/`: `rough-sheet.ts` (directions), `look.ts` (one, large),
`cast-sheet.ts` (all, and in black), `all-skins.ts`, `width.ts`, `cost.ts`,
`comic-poses.ts` (the comic's poses, and the room left in its cell),
`cast-courts.ts` (the cast at battle size on real courts), `count-skins.ts`.
