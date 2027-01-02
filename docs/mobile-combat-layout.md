# Mobile combat controls

## Layout: the corner (trial from 26 Nov 2026)

The owner asked to play with a mobile-MOBA layout for a while ("B" in the
controls proposal). The basic attack sits in the bottom-right corner;
skills 1–3 sit on one arc round it, from straight left round to straight
up, each keeping one gap to the basic attack and to each other; the
ultimate takes the gap outside skills 1 and 2, Dash the gap outside 2 and
3, and Jump the gap below the ultimate. Each of those keeps that same gap
to both its neighbours. The target button sits at the cluster's right
edge over the basic attack, clear of every button.

Button sizes are unchanged: on an 844×390 viewport skill circles are about
57 CSS px, Basic 87, Ultimate 60, Dash and Jump 50, and the target button 44. Small screens keep 44 px targets (48 for Dash and Jump), and very small
screens keep the compact fallback.

The previous layout (one even ring round the basic attack, Dash and Jump on
its right, approved 16 Nov 2026) is one constant away:
`COMBAT_LAYOUT` in `apps/client/src/mobile-input.ts` (`"ring"`). Measured
on the same phones, the corner moves the thumb about 60 px farther from the
basic attack to Dash, Jump and the ultimate (about 140 px instead of 80)
and covers about the same share of the screen.

## Bigger screens: open folds, tablets and iPads (22 and 25 Dec 2026)

The owner asked for controls that fit the screen by themselves (22 Dec), and
after playing on an iPad found the skills still small and too close to the
right edge (25 Dec): on an open fold, a tablet or an iPad the joystick and the
skills are clearly bigger, stand higher, and sit further in from the sides,
where a thumb rests when both hands hold the device. Phones stay as they are.
`apps/client/src/input/control-growth.ts` says how much, from the screen's
short side alone, on straight lines between a few stops (`GROWTH_STOPS`), so
there is no jump at any size and no device name:

| Short side (CSS px)          | Size | Gap | Higher | Further in |
| ---------------------------- | ---- | --- | ------ | ---------- |
| up to 480 (over any phone's) | 1    | 1   | 0      | 0          |
| 700, an open fold            | 1.22 | 1   | 50 px  | 14 px      |
| 744 and up, a tablet         | 1.35 | 1.1 | 88 px  | 30 px      |

A fold has its own stop: it has nearly a small tablet's px, but its glass is
only some 150 mm wide, and both hands' controls share it. A narrow Split View
has a phone's short side and gets a phone's controls. Any other screen with a
joystick or round buttons should read the same `controlGrowth(width, height)`.
Icons, words, cooldown digits and rings grow with the buttons
(`--control-scale`); the stick's travel and dead zone are shares of its size.
The joystick takes the same growth, so the two hands feel alike.

**A raid's pad grows less** (26 Dec 2026). These screens show a raid's whole
court, so its lower corners lie under the controls, and there the pad above
hid places a raider must see or stand on: Prismell's lower left window,
Snoozaku's lower right rune pad, Tidelotl's lower islands. `wholeCourt` in
`GROWTH_STOPS` has a raid's numbers (the Spire's floors too): buttons at least
as big as before 25 Dec, as far in as keeps those places clear, and closer
together, so the pad covers less of the court than it did:

| Short side (CSS px)        | Size | Gap | Higher | Further in |
| -------------------------- | ---- | --- | ------ | ---------- |
| 700, an open fold          | 1.14 | 1   | 0      | 14 px      |
| 744, an iPad mini          | 1.14 | 1   | 0      | 14 px      |
| 820, an iPad               | 1.2  | 1   | 0      | 26 px      |
| 1000 and up, a 13-inch one | 1.3  | 1   | 20 px  | 30 px      |

`tests/visual/raid-pad-clear.spec.ts` holds every boss's places against it.
Still partly covered on some screens, less than before 25 Dec: Inkpurr's lower
lanterns, and on a fold Tidelotl's lower right island.

**The limit is the thumb.** The numbers here are for every fight but a raid,
whose buttons are nearer. A hand does not grow with the screen, so the
buttons farthest from it decide how far growth goes. The distances below are
from a thumb's base to a button's middle. The bound is 90 mm: a thumb of about
100 ± 10 mm (one published study's sample), less one spread, with its base
22 mm outside the glass, level with the basic attack. These are estimates, not
measurements; a small thumb (about 83 mm) stretches for Jump on an 11 or
13-inch iPad. The gaps grow little so that bigger buttons stay in reach. In mm,
22 Dec → now ("from the edge": the glass's edge to the basic attack's rim):

| Screen (CSS px, px per inch) | Skill       | From the edge | Skill 1 | Ultimate | Dash    | Jump    |
| ---------------------------- | ----------- | ------------- | ------- | -------- | ------- | ------- |
| Pixel Fold 841×701 (145)     | 12.5 → 13.7 | 4.3 → 6.5     | 55 → 59 | 65 → 70  | 53 → 57 | 69 → 74 |
| iPad mini 1133×744 (163)     | 11.3 → 13.4 | 3.9 → 8.4     | 52 → 60 | 61 → 71  | 50 → 58 | 65 → 75 |
| Android 10" 1280×800 (149)   | 12.7 → 14.7 | 4.4 → 9.1     | 55 → 63 | 66 → 75  | 54 → 61 | 71 → 80 |
| iPad 11 1194×834 (132)       | 14.6 → 16.6 | 5.0 → 10.3    | 60 → 69 | 73 → 82  | 59 → 67 | 78 → 87 |
| iPad 13 1376×1032 (132)      | 15.0 → 16.6 | 5.2 → 10.3    | 62 → 69 | 75 → 82  | 60 → 67 | 80 → 87 |

A fold's px per inch are its panel's divided by its usual pixel ratio.

**A boss's own two buttons** (Prismell's Turn mirror and Look away) stand
outside every other, in the same place on every screen (owner, 22 Dec 2026):
each in a gap outside Dash, Look away, the urgent one, nearer, by the
ultimate; Turn mirror by the target button (`pairArc` in `mobile-input.ts`).
Their names are above them, where the court is free. They grow like the rest of
a raid's pad, which is the same for every boss: on a tablet they are 56 px, on
a fold 54. A squat screen (under 360 px tall) or a compact cluster
has no room for that, so there they stay in a row left of the target button
(`pairSlot`). Distances from a thumb's base, in mm, now:

| Screen      | Look away | Turn mirror |
| ----------- | --------- | ----------- |
| Pixel Fold  | 62        | 56          |
| iPad mini   | 59        | 53          |
| Android 10" | 63        | 57          |
| iPad 11, 13 | 68        | 62          |

**What they show** (`prismatail-controls.ts`, Poster's `battle-hud.css`): the
court's crystal with arrows round it, in the blue of a thing you stand next
to and use (`--pz-act`), and Glare's eye struck out, in a warning's amber
(`--sev-warn`).

| State                        | Look                                              |
| ---------------------------- | ------------------------------------------------- |
| At rest                      | An ink disc, its color on the ring                |
| By a mirror / Glare winds up | The color fills it; Glare's ring counts down      |
| Glare's last third           | Look away turns red (`GLARE_LATE`), as Glare does |
| Held                         | Cream (chosen), a little smaller                  |

Each state also differs in shape or brightness, so it reads without color.

**The Plaza's controls** (Dash, Jump, the stick, Fish, Cast and Reel, Hold)
grow on their own line (`controlShare`: none at 480 px, all from 900) between
the owner's own two picks: a phone's sizes and "size C" on an iPad Pro 13"
(24 Nov), which is bigger than a fight's 1.35 times. So a fold or an iPad mini gets a size
between the two (until 22 Dec it got the 13-inch sizes, and Jump took a fifth
of a fold's height). Sizes: `plaza/plaza.css`, `--pz-grow`. Dash / Jump /
stick / Cast / Hold in CSS px:

| Screen              | Dash | Jump | Stick | Cast, Reel | Hold |
| ------------------- | ---- | ---- | ----- | ---------- | ---- |
| Any phone           | 70   | 88   | 124   | 92         | 112  |
| Fold 841×701        | 92   | 120  | 138   | 129        | 151  |
| iPad mini 1133×744  | 96   | 126  | 140   | 136        | 159  |
| iPad 11 1210×834    | 105  | 139  | 146   | 151        | 174  |
| iPad Pro 13, 900 up | 112  | 148  | 150   | 162        | 186  |

**Where the Plaza's stand** (25 Dec 2026): the button of the spot you are by,
Dash (KICK) and Jump keep those sizes, and on a tablet or an open fold stand
as much further in and higher as a fight's: `controlGrowth`'s own `inset` and
`lift`, which `plazaControls` (`plaza/plaza-screen-size.ts`) hands to
`plaza.css` as `--pz-inset` and `--pz-lift`. A thumb coming from a fight finds
Jump's middle within 20 px of where the basic attack's was, on both axes (an
iPad's bottom safe area puts it up to 14 px lower than that, as on a phone). A
phone and a computer get 0 of both. The runway's card rises with the row, and
the toast takes the free strip under it. The stick has no place of its own to
move: its ring comes up under the thumb, wherever that lands in the lower left
of the screen. Fishing's Cast, Reel and Hold stand in Jump's corner by the
same numbers, with today and Book over them, clear of the float and of the
close-up's rod, reel and fish.
`tests/visual/plaza-control-place.spec.ts` holds all of this.

**The screen can change mid-fight** (a fold opened, an iPad turned, a Split
View dragged): the controls are laid out again once. A finger the browser
still has on its control keeps it, and the stick stays under the thumb at its
new size with the same push; any other is let go, so nothing can stick.

## Skills cast on the press

The owner removed drag-to-aim on 14 Dec 2026 ("bỏ cái vụ nhấn giữ để canh
góc xả skill ... để giảm sai sót lúc đang đánh nhau căng thẳng"). It had
come with the corner layout on 26 Nov: aiming skills cast when the finger
lifted, holding showed a guide on the court, and a drag picked the
direction, the spot or the enemy, with a cancel spot over the target
button. Now:

- Every skill button casts the moment the finger touches it
  (`touch-controls.ts`), as it did before 26 Nov. Moving or lifting the
  finger afterwards changes nothing.
- The aim is automatic (`arena-scene.ts` `sendInput`): the locked enemy
  (the target button, or a tap on an enemy on the court), else the nearest
  one. A shot, beam or rush goes toward it, a zone, leap or blink goes to
  it (the server stops a spot at the skill's range), and a storm, wire or
  swap picks it. Warm Spring and Sunlink go to the teammate who needs them
  (`healAim`).
- **Escapes follow the stick** (`touch-escape-aim.ts`, LEAD for the owner,
  14 Dec): a skill that moves its caster (River Dash, Shell Ricochet, Moon
  Hop, Full Moon, Magma Leap, Burrow Rush, Landslide, Facet Guard's vault:
  the kinds `surf`, `rush`, `blink`, `leap` and a `counter` with a lunge)
  pressed while the joystick is pushed away from the target goes the stick's
  way, as far as it reaches. For what does damage, away means nearly straight
  back (within 40° of it), so stepping back at a slant still attacks; for
  Facet Guard and Lazy Swap it means more than 90° off. An ultimate (Full
  Moon, Landslide) always goes to the enemy (owner, 31 Dec). Lazy Swap then takes your own
  seedling within 60° of the stick (none there: the enemy, as usual). With
  the stick at rest, toward or across the enemy, they keep the automatic
  aim, so engages still hit. The choice is made at the press and kept while
  the cast can read it (the press buffer and the wind-up). Once it has landed
  there (Moon Hop does at once), the aim lies a step back, on the enemy's
  side: under its own feet it turned the caster up and round again.
- Below a full meter the ultimate button still arms EX on the press.
- The desktop's "Aim preview" setting (Settings → Controls, hold a key to
  see where it lands) is keys and controller only; it never applied to
  touch.

## Also from the proposal

- The joystick is faint (a third of the HUD opacity) while no thumb is on
  it; the stick still floats to any touch on the left half.
- A button with an enemy standing behind it fades, so the fight shows
  through; it still takes a finger. The buttons' circles are measured once
  per layout, never per frame.
- A skill back from its cooldown flashes once and taps the phone (Settings
  → Vibration turns that off).

## Checks

`tests/unit/control-growth.test.ts` (every phone's controls against the
numbers of 22 Dec 2026 in `phone-controls.json`, growth without a jump, even
gaps and reach on folds and iPads), `tests/visual/adaptive-controls.spec.ts`
(a fight as its screen changes size),
`tests/unit/combat-layout.test.ts` (corner geometry at four phones and
three button sizes), `tests/unit/touch-escape-aim.test.ts` (which skills
follow the stick, and where), `tests/visual/touch-skill-press.spec.ts` (a
skill casts on the press, moving or lifting adds nothing, held stick and
basic, the inputs a battle sends, Moon Hop escaping with the stick away,
screenshots at 667×375, 844×390 and 852×393),
`tests/visual/mobile-combat-layout.spec.ts` and
`tests/visual/touch-target.spec.ts`.

## Buttons beside the joystick

A phone gives a button no click while another finger holds the joystick, nor
for the first tap after a thumb flicked off it (the browser takes that tap for
the end of a scroll). The skill buttons act as the finger lands. Every other
button a player may press in a fight (the gear, the chat and its lines, the
training's Skip and Next, a question over the court, the settings dialog)
answers the finger's lift: `pressOnLift(root)` in
`apps/client/src/input/press-on-lift.ts`. A new one needs it too;
`tests/visual/press-on-lift.spec.ts` presses them with two real touches.
