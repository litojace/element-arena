# App Store screenshots

Ten landscape screenshots of the real game, at the sizes App Store Connect
asks for, each laid out as a marketing shot in the style of the big App
Store games: one composition per shot (a big headline, a sticker or two,
the game's own champions acting round the real game screen at its best
moment) over a panorama whose colors, gold road, floor and seam
medallions run on from one shot into the next, so the row reads as one
long strip when swiped. They are rendered by a script, so they can be made
again whenever the game changes:

```bash
npx playwright test --config scripts/app-store/playwright.config.ts
```

The files land in `app-store-screenshots/` (not committed).

## The final take

One command remakes everything App Store Connect gets, from the game as it is
in the checkout: the ten screenshots for the iPhone and the iPad, the seams'
check, the cast sheets, a contact sheet per device and the in-app purchase
review picture at both sizes (`docs/coin-packs/iap-review/`).

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome scripts/app-store/retake.sh
```

It takes about 6 minutes on 4 CPUs, stops when a shot fails, and keeps its logs
in `app-store-screenshots/logs/`. `RAID_BOSS`, `TEAMS_COURT` and `SWAP` (below)
go in front of it when the owner has picked another choice. Then look at every
picture ("Checking the cast"); nothing is uploaded by the script.

| Choice                                       | What it renders                                                                                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RAID_BOSS=grumblecrag`                      | Shot 1 with Cragmuff in his coliseum, instead of Lumiwick (`raid-choice.ts`)                                                                       |
| `TEAMS_COURT=shifting-ruins`                 | Shot 5 on the Toy Box instead of the Bamboo Dojo (any court's id)                                                                                  |
| `SWAP=plaza:den`                             | Shot 8: a party in its den instead of the Plaza                                                                                                    |
| `APP_STORE_OUT=app-store-screenshots/<name>` | Puts the pictures in that folder, so a choice sits beside the set. Only for the spec and the sheets, not `retake.sh`, whose logs stay with the set |

## The files

| Folder           | Display in App Store Connect                                    | Size (landscape) |
| ---------------- | --------------------------------------------------------------- | ---------------- |
| `iphone-medium/` | iPhone with Dynamic Island, medium display (iPhone 16 / 17 Pro) | 2622 × 1206      |
| `iphone-large/`  | Optional: iPhone with Dynamic Island, large display (Pro Max)   | 2868 × 1320      |
| `ipad-13/`       | iPad 13" display (iPad Pro 13" M4 / M5, iPad Air 13")           | 2752 × 2064      |
| `raw/`           | The plain captures, before the layout (PNG; also valid uploads) | as above         |

App Store Connect **requires** the iPhone medium display set and, since the
app runs on iPad, the **iPad 13" display** set. It accepts 1 to 10
screenshots per size in PNG or JPEG, without alpha channels. The iPhone
large set is optional (App Store Connect scales the medium set for it), so
the default deliverable is the medium and iPad sets; `DEVICES=iphone-large`
renders it if a store page ever wants it. The smaller iPads (12.9", 11", and older) use
the 13" set scaled down when they have none of their own. The 13" slot also
accepts the old 12.9" size, 2732 × 2048, but the script makes 2752 × 2064,
the size of today's 13" iPads (checked 6 Dec 2026).

The designed files are JPEG (quality 92), so they have no alpha channel,
as App Store Connect asks. `DEVICES=ipad-13` (or `iphone-medium`,
`iphone-large`, comma separated) renders only those sizes, and
`FRAME_ONLY=1` lays out the raw captures again without playing the game,
to iterate on the design in seconds. Upload the files in their numbered order: the first is the
one people see first, in search results and on the product page. Sizes and
rules: [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications).

## The stage: the new style for 2.0

Waiting for the owner's approval; until then the set below ("The screenshots"
and on) stays as it is, with its own code.

Each picture is a little set of its own: the game's own screen in a device that
stands on the floor, its champions round it, in one of 2.0's own painted
places, with a headline and something drifting in the air. One command makes
the twenty pictures (`scripts/app-store/stage/make.sh`):

```bash
PYTHON=<venv>/bin/python PW_CHROMIUM=/opt/pw-browsers/chromium scripts/app-store/stage/make.sh
```

The Python needs `bpy`, `numpy`, `scipy`, `pillow` and `opencv` (make-vale.sh says which).
`SHOTS=raid,duel` and `DEVICES=ipad-13` make some of them, `CAPTURES=<folder>`
uses screens already taken, `PERCENT=40 SAMPLES=10` makes drafts.

| #   | Headline                 | On the screen                        | Place                                    |
| --- | ------------------------ | ------------------------------------ | ---------------------------------------- |
| 1   | SQUAD UP. BOSS DOWN.     | A raid on Cragmuff                   | His Coliseum at dusk, its crowd cheering |
| 2   | THE WORLD'S OFF-KEY.     | Chapter 1's comic                    | Stonewool Vale                           |
| 3   | 1V1 ME, BESTIE           | A duel of two Mythicals on Neon Roof | The rooftop den at night                 |
| 4   | 18 FIGHTERS. 9 ELEMENTS. | Fighters                             | The welcome ship over its sea of cloud   |
| 5   | BRING YOUR DUO           | A 2v2 in the Bamboo Dojo             | The dojo den                             |
| 6   | EVERYONE VS. EVERYONE    | A free-for-all in Sweet Kitchen      | The kitchen, seen from its counter       |
| 7   | CLIMB 70 FLOORS          | Ascendant Prismell on floor 50       | The Spire over its fields                |
| 8   | THE PLAZA IS THE VIBE    | The Plaza                            | The Plaza, seen from its square          |
| 9   | FITS FOR DAYS            | The Wardrobe (no price, no coins)    | The spaceship den                        |
| 10  | PETS THAT TAG ALONG      | My Pets                              | The beach den                            |

What the pictures say and who stands where is data: `stage/shots.json` (each
device's own layout under `on`), `stage/places.json` (each place's lens, crop
and light) and `stage/cast.ts` (who is drawn, in which pose and skin).
`tests/unit/app-store-stage.test.ts` holds the counts in the headlines to the
code, the roster to all the champions, and every name to something that exists.

- **Nobody leans** (owner, 1 Jan 2027). The camera is level and is the place's
  own (`stage/view.py`), so a figure that stands upright is drawn in its true
  shape. `foreground.py` measures each one and stops when one is squashed by
  over 0.4% or leans over 0.1 degrees.
- **Nobody is overexposed** (owner, 1 Jan 2027). `foreground.py` turns the
  place's light down until the brightest spot of a figure is its drawing's own
  color: the light only shades, it never adds.
- **Who stands round the device is who plays in it,** or who the screen is
  about: change a battle's cast (`MOMENTS`, `screenshots.spec.ts`) and change
  `shots.json` with it.
- **Feet on one line:** the front row at `foot` .962, the back row at .87, each
  with its shadow (`ground.py`; `rim.py` on top of the device).
- **Everyone acts their own way.** No two in a picture share a pose and a
  mood, and the duel's two lean to each other (the same test).
- **The screen is the capture, to the pixel.** The rendered device has an
  opening; `picture.py` lays the capture behind it, straight, whole, in its own
  colors. A capture of another shape stops the run (`screen.py`).
- **The device is nobody's in particular.** Apple asks for no device frame. Its
  own product bezels may be used only as they come (no tilt, no crop, nothing in
  front, no added shadow), and drawing or modeling an iPhone or iPad of our own
  isn't allowed; a plain device without Apple's own details is. So ours has no
  camera island, no buttons and no logo
  ([marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/),
  read 1 Jan 2027).
- **The places** are modeled once and kept as pictures
  (`scripts/app-store/art/*.webp`): `art/make-backdrops.sh <folder> <name>`
  renders one again from the game's own models (the dens, the comic's places,
  the courts, the Plaza, the welcome ship) at the pictures' size. Run it when
  the model changes.
- **Pictures of it in use.** Every screen is the real 2.0 client, played by
  `screenshots.spec.ts`; the fights hold their fighters where nobody covers
  another (`MOMENTS`), and the frame kept is in `PICK`.

## The screenshots

In upload order; the first is the hook. Headlines are in the game's English
voice (docs/localization.md, "English (en)"); each background takes the
colour the game already gives that mode or element (`--mode-*`, `--el-*`,
read from the tokens, never retyped).

| #   | Composition (around a real screen)                                                                                                                                                                                                                        | Headline                 | Colour       |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------ |
| 1   | The wordmark; Lumiwick's raid painting fills half the frame; the squad on its danger zone: Wombolder stamping, Tidefin pointing, Lumoth (a moth) flying up, Mystowl saluting                                                                              | SQUAD UP. BOSS DOWN.     | `mode-raids` |
| 2   | Chapter 1's own place, Stonewool Vale, from edge to edge; Wombolder, Terradon and Pyranda (you) in one row on its road, large, with the comic's two bubbles about the Hum; the real comic on a device, at the page where Wombolder bursts out of the road | THE WORLD'S OFF-KEY.     | `mode-story` |
| 3   | A diagonal VS split, a gold lightning seam: Cindrake (fire) leaps at the screen in three-quarter view, paw reaching, speed lines behind; Glacelle (ice) floats on the other side, guard up                                                                | 1V1 ME, BESTIE           | `mode-duel`  |
| 4   | A group photo of every champion in rows on the floor, each with an act and a mood of its own (`ROLL_CALL`: a stretch, a high five between neighbours, standing easy, a kick, thinking, a bow, a dance, sneaking, jumps in the back row)                   | 18 FIGHTERS. 9 ELEMENTS. | `el-psychic` |
| 5   | The blue duo fired up on its spot (Voltkit jumping in, waving); the red duo squares up, Pangrove beckoning, Mystowl flying over Pangrove to call them out                                                                                                 | BRING YOUR DUO           | `mode-teams` |
| 6   | Four ways in to the closing ring round the screen: Coilemur and Sunbara jump in off the floor, Pyranda charges along it, Shadopus flinches                                                                                                                | EVERYONE VS. EVERYONE    | `mode-ffa`   |
| 7   | A tower climbing floors 1 to 70 under a gold medal, Astrabun bounding up it, a dizzy Mossloth at its foot pointing up                                                                                                                                     | CLIMB 70 FLOORS          | `mode-spire` |
| 8   | The Plaza with chat bubbles, hearts and a star round it, Sunbara hopping up to wave: edge to edge on the iPhone, on a screen of its own on the iPad (its HUD runs down both sides, so no fade washes over it)                                             | THE PLAZA IS THE VIBE    | `el-nature`  |
| 9   | Pyranda in four skins (Rare, Epic, Legendary, Mythical) on spotlights: a paw out, a salute, a jump, a dance                                                                                                                                               | FITS FOR DAYS            | `el-fire`    |
| 10  | Pets peeking round the screen; Tidefin strolls in with its Shellkin, a Sproutling (which flies) bobbing overhead                                                                                                                                          | PETS THAT TAG ALONG      | `el-aura`    |

## The road

A gold road joins the ten pictures (`scripts/app-store/road.ts`). The App
Store shows them with a gap between, and Apple sets how wide, so the road
never counts on one (owner, 21 Dec: on the live page it "doesn't match
from one picture to the next"):

- **One flowing wave** (owner, 22 Dec: "t thích con đường kiểu cong cũ
  thay vì thẳng như giờ", the old curving road, not a straight one). It is
  a list of crests and troughs per device (`ROAD`) with half a cosine from
  each to the next, never a straight run with short bends. It keeps the old
  road's soft tone.
- **Every seam lies on a crest or a trough.** A wave is level there by
  itself, so its two ends line up at one height whatever the gap is. Keep a
  seam's height clear of its medallion.
- **In plain sight there.** It is a layer of its own over every shot's
  backdrop and under its figures, screens and stickers. Nothing covers it
  within 5 u of a seam (`SIGHT`): `finishShot` throws when a prop or a
  screen does, and `seams.spec.ts` checks the figures in the picture. A
  shot that paints its own backdrop puts it through `backdrop`, which
  blends it, its shading and its floor into the strip at both edges, so
  the colors meet.
- **Its ends.** It starts behind a sticker in shot 1 and ends loose in shot
  10, a round tip over the pets. On the story's shot it
  stops behind Wombolder's bubble and starts again behind the device, clear
  of the Vale; across the iPhone's full-bleed Plaza it stops behind a speech
  bubble and starts again behind a heart. Never a
  fade or a cut. A hidden end lies whole behind its sign, with no tip
  peeking out: laying out the shot throws if one does (`road-ends.ts`).
- **Behind the show.** It may pass behind champions and devices, never over
  a face or a word.

`tests/unit/app-store-road.test.ts` checks the layout on both devices.
`seams.spec.ts` runs after the pictures are made and checks the finished
JPEGs, seam by seam (`seam-check.ts`): the road's height, slope and sight,
and the colors on both sides from top to bottom.
`SEAMS_IN=<folder>` checks a set kept elsewhere.

**The medallions** (`seamMedallion`) sit at the top on both sides of the
story, then low and high in turn. So when the story went in at shot 2, every
later shot moved on by one and kept its own two corners, its stretch of road
and its heights at the seams; only the story's stretches and the loose end, now
over the pets, are new. The backdrop's colors blend from each subject's color
to the next one's, in the order of `ORDER` (`strip.ts`), so the edges match by
themselves. A change of order is a change there, in `road.ts` and, if a shot's
corners flip, in `seamMedallion`.

## The champions round the screens

The champions are drawn as the v8 key art draws them
([creative assets](store/creative-assets.md)), never as die-cut stickers
(owner, 16 Dec: "the shadow baked straight into the sticker looks quite
bad, and each sticker has only one pose"). `scripts/app-store/figures.ts`:

- **The game's own art and line.** `creatureSvg` and `petSvgById`, with
  their own 0.8 outline (`OUTLINE_WEIGHT`), no sticker edge and no drop
  shadow on the figure; the menu art's flat ground ellipse is taken out.
- **Each one acts, its own way.** Poses turn the arms, legs, tail and head
  round the joints the match rig uses (`store-art/pose.ts`), from a set of
  acts (`ACTS`: cheer, wave, point, guard, kick, leap, shrug, sit, high
  five, tuck, reach, salute, hips, dance, bow, stretch, stomp, sneak, walk,
  think, scared), each with a mood (the game's five faces). No two figures
  on one device's set share an act and a mood (owner, 16 Dec: "đa dạng và
  unique, đừng bị lặp lại"): `actor` throws on a repeat, naming both. An arm turns no further than about 100 degrees: past
  that, the paw goes behind the head on these champions.
- **A shadow only on a floor.** The panorama has a floor (`floor` in
  `compose.ts`): one shade across the whole strip below a horizon, so it
  joins at the seams; a shot with its own backdrop lays it again over that.
  A figure over it casts its silhouette on it from one light, high in front
  and to the left (`LIGHT`, through `store-art/v8/shadows.ts`); the Shop's
  line-up is lit from straight above (`SPOTLIT`). A figure jumping or
  flying over the floor leaves its shadow on the floor under it, fainter
  the higher it is; one with no floor under it in the picture (above the
  horizon, a pet peeking round the screen or clinging to a word) casts
  none. Every shadow lies whole on the floor, in sight: `actor` and
  `petActor` throw when one would climb above the horizon (up the wall
  behind) or lie under a seam's medallion (16 Dec: Coilemur's on the FFA
  shot, Mystowl's on Teams). A figure further back on the floor casts its
  shadow higher up it, nearer the horizon. A figure in the air is at most
  0.6 of its own height above its shadow (`MAX_JUMP`): higher, the shadow
  reads as an orphan under a floating figure (round 9, Sunbara on the
  FFA shot). One that must go higher flies above the horizon instead,
  where it casts none (the Pets shot's Sproutlings, Mystowl on Teams).
- **Real-world physics, even in a cartoon** (owner, 16 Dec). A figure
  standing on the floor leans 10 degrees at most, or `actor` throws (it
  would fall); only champions and pets that fly or float stay up (Lumoth,
  Mystowl, Glacelle, Duskveil, a Sproutling), the rest are mid-jump off the
  floor with their shadow under them; nothing hangs off a word; and one
  light casts every shadow. Nothing touches a prop: every sticker, speech
  bubble, heart and star registers its box (`keepClear`), and once a shot is laid out `finishShot` throws if a
  figure comes within 2 u (about 24 px on the iPhone) of one; the FFA
  ring's triangles are props too. A sticker reaches at most 2.5 u into a
  real screen's playfield (`gameScreen`, `label`: over its frame, never
  over its play), and stickers and bubbles stay off the screen's buttons,
  labels and name tags (placed by eye on both devices: the Plaza's are).
- **Props stay in the paw.** A champion that holds something (Tidefin's
  fin-blade, Pyranda's chestnut, Astrabun's mallet: `data-held` in its
  art) keeps that paw within 45 degrees of where it holds it: turned
  further, the prop swings behind the head, which is drawn over the arms,
  and reads as stuck to the head (owner, 16 Dec). `actor` throws on it; an
  act that needs that paw up is done with the free one (`mirrored(act)`
  with `flip`, the same look).
- **Three-quarter for a leap.** From the side these champions' limbs hide
  under their big heads, so a leap or a charge is drawn three-quarter
  (`ACTS.reach`: leaning in, the near paw reaching, legs and tail
  trailing), with ink speed lines behind (`speedLines`).
- **Clear of the seams.** No figure, shadow, sticker or bubble lies on a
  seam's medallion, so the strip joins cleanly: `clearOfSeams` throws when
  one would, naming the shot, the thing and the seam, and `seamRoom` says
  how far in from an edge a figure must stand where the medallion sits by
  the floor.
- **Skills stay in the screens.** The battle draws its effects as light for
  a dark court; laid on the bright poster colours outside the screen they
  wash out (tried 16 Dec with Crest Flare and Frost Breath, captured as the
  v6 key art did). Every fight screen is caught at its ultimates instead.

The fights (1, 3, 5, 6, 7) are captured at their peak: ultimates go off in
the last ticks (`MOMENTS` in `screenshots.spec.ts`), the battle runs on in
an 8-frame burst (saved to `raw/<device>/burst/`), and the frame with the
most effects is kept unless `PICK` names one (`PICK=raid:3`); the picks
made by eye are in the script. Every real screen but the story's is shown whole, at its own aspect, inside a device frame whose bezel keeps the rounded corners off the HUD (owner, 8 Dec). No character's face is covered or
turned away, and no word sits on busy art.

### The story's shot

The story opens with 2.0 (owner, 1 Jan 2027, as the LEAD session passed it on).
Its picture (`story-shot.ts`) shows chapter 1's first two comics only, nothing
of a later one:

- **The Vale** is the comic's own modeled place, rendered again at the
  pictures' size (the game's copy is 720 px high, the iPad's picture 2,064):
  `scripts/app-store/art/make-vale.sh` makes `vale-day.webp`. Run it again if
  `scripts/comic-blender/trails_end/` changes.
- **The three friends** stand in one row, feet on one line, on the road
  (`ON_THE_ROAD`), as the comic's rules ask.
- **The bubbles** (`comic-bubble.ts`) have the comic's own outline, tail and
  letters, and the game's own English lines: one that says anything else
  throws.
- **The comic on the device** is a crop of the real screen (`Scene.crop`): the
  panel and its BACK and NEXT buttons, without the black above and below.
- **"7 chapters + a finale"** is counted from `STORY_CHAPTERS`; the approved
  description says the same ([app-store-2-0.md](app-store-2-0.md)).

Until `STORY_MODE_ON` is true in the 2.0 build and the apps carry the story
(`build-tools/story-cut.ts` leaves it out), the set is not for uploading:
`retake.sh` says so at its end. The spare set without the story is the last
commit before it, `90bffbd0f`.

Every number is checked against the code (18 `FIGHTER_IDS` in 9
elements, 70 `SPIRE_FLOORS`, seven raid bosses, `RULES.roundsToWin` 3, a
party of 4; checked 1 Jan 2027): the champions, elements,
Spire floors, raid bosses and pet names are read from the code by
`compose.ts`; recheck the rest when the game changes (CLAUDE.md, "What
goes out uses the latest information").

Two claims in words, checked in 2.0's code on 1 Jan 2027:

- **"Hundreds of skins": true.** `CHAMPION_SKINS` has 504, 28 for each of the
  18 champions: 72 Common, 108 Rare, 126 Epic, 162 Legendary, 36 Mythical.
- **"All free to play": true.** A champion has no price, level or lock: the
  server takes any of the 18 `FIGHTER_IDS` from any player
  (`apps/server/src/accounts.ts`, `arena_save_fighter`).

The Plaza follows the clock and chance (its walkers wander, its pitch bots
score, its Orb Shower comes every quarter hour, its pigeons walk and fly
at random), so its capture pins them (`MOMENTS.plaza` in
`screenshots.spec.ts`, the `plaza` scene in `scenes.ts`), and every run
frames the same Plaza:

- the page's `Math.random` is seeded (`__seed`), and its clock moved by
  under 15 minutes so it stands 7 minutes before the next Orb Shower,
  never in one (`__showerIn`; time still runs);
- on the iPhone the player stands 265 world units left of where it
  arrives (`__standAt`), so the camera shows the PLAZA MAP board clear of
  the headline, the player beside a jump pad, not on one (one standing on
  a pad bounces);
- the Stroller, the Sightseer and the Dancer stand at fixed spots near the
  player (`__folkSpots`, with a device's own in `__folkSpotsOn`, since
  each camera frames its own patch), clear of the banner, the Orb Shower
  line, the jump pads, the lamp posts, the fountain and the stickers; both
  Runway Models stand off the top, out of the Orb Shower line; everyone
  else stands still, and so do the pitch bots (their goals flash on the
  pitch and post to the feed); on the iPhone the corgi is held on a spot
  of open paving (`__petSpot`: it wedged itself against the Sightseer, or
  sat under the GIFTS button);
- on the iPhone the Sprinter and the Jogger stand off the top too (one
  stopped behind the chat button); on the iPad the corgi has a spot clear
  of the player's name;
- the capture waits until the browser draws each townsperson on its spot
  (it walks them over, rather than jumping), then for a calm moment: every
  pigeon on the ground and clear of the people from their feet up past
  their name tags, the corgi clear of them too, no emote bubble fading in
  or out, no feed line and no event banner. It throws after 90 s, naming
  what never settled.

One heart sits over the tree; the other hides the start of the road. The store build has no Beta mark, and the script hides
`.beta-tag` in case a screen shows one.

## Arms that act

The 2.0 champions' arms hang from under the torso, so an act never turns the
hanging arm up through the body. A raised arm is the game's own raised drawing
(`store-art/bent-arms.ts`), at most 1.1 times its resting length; wings, fins
and sleeves turn by the redesign's own joint. Which is which for each champion
is worked out in `scripts/app-store/arms.ts`; an act only says how far up
(`ACTS` in `figures.ts`). `tests/unit/app-store-arms.test.ts` holds every
champion to it.

## How they are made

`scripts/app-store/screenshots.spec.ts` runs the real client in the visual
harness (`tests/visual`), signed in as "Blaze". Battles are the real server
simulation running in the page, stepped one tick at a time with scripted
inputs, so a run draws the same frames; the store set swaps in other
champions and holds the raid boss clear of the squad (`MOMENTS`), which the
README's pictures never see. No server answers the ping, so a fight's
connection dot used to time the capture machine (red in heavy scenes); the
script answers it at once and stops if the dot isn't green
(`scripts/app-store/connection.ts`). Before a still screen is taken, the mouse
pointer leaves the page, so no tile or button wears a hover look a phone never
shows (`scripts/app-store/pointer.ts`). The browser emulates each device: its size in
points at its scale, touch, and the safe-area insets. Each capture is then
laid out by `scripts/app-store/compose.ts` with Poster's faces (Anton
headlines, kickers, tags and stickers; Archivo in the speech bubbles; the
wordmark keeps its own Barlow tagline), the game's colour
tokens (`scripts/app-store/tokens.ts`) and its own art (the champions and
pets through `figures.ts`, skins, the raid splash paintings). The App Store rounds the corners, so nothing that matters sits
in them. The wordmark is `scripts/app-store/wordmark.svg` (owner, 8 Dec):
swap that file to change it.

The iPad set is the game's own iPad layout, not the phone's shots scaled
up: the browser is the iPad app's web view (iPadOS says it is a Mac with
touch, as in `tests/visual/ipad-app-screens.spec.ts`) at the iPad Pro 13"
size, 1376 × 1032 points at 2x, with only the home bar's inset (an iPad
has no notch). See [the iOS app, iPad](ios-app.md#ipad).

To change a shot's words, colour or composition, edit `SUBJECTS` in `scripts/app-store/compose.ts` (`strip.ts` cuts the strip into pages); to change the screen, its scene in `scripts/app-store/scenes.ts` (the Spire, Shop and Pets scenes live there too, shared with the README; the story's is `story-scene.ts`, its layout `story-shot.ts`). The README's pictures use the same scenes (`scripts/readme/`, [development](development.md#readme-pictures)).
`SCENES=duel,ffa` renders only those (by scene name); `RAID_BOSS` tries
another boss that `raid-choice.ts` has a layout for.

App Review Guideline 2.3.3 asks that screenshots "show the app in use";
text overlays are allowed. Keep every shot a real screen of the game.

The harness is a development build, where the story is open whatever
`STORY_MODE_ON` says, as it is in 2.0.

## Checking the cast

After the shots are made, `npx tsx scripts/app-store/cast-sheet.ts` crops
every champion and pet alone from the finished files and lays them out on
one sheet per device (`app-store-screenshots/cast-<device>.png`), enlarged
nearest-neighbour up to 4×, each with its shot, act and mood. Look at every
figure on it before the pictures go out: props in the paw and clear of the
head, ears, tails, wings, crests and capes whole, not hidden behind their
own body or poking through it, no face covered, and nothing cut by a
seam, a screen or a prop.
