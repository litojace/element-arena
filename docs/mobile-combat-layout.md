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

## Bigger screens: open folds and iPads (22 Dec 2026)

The owner asked for controls that fit the screen by themselves: phones stay
as they are; on a fold's inner screen or an iPad the joystick and the skills
spread out and get a little bigger. `apps/client/src/input/control-growth.ts` says
how much, from the screen's short side alone: nothing up to 480 CSS px (over
every phone's), then a straight line to 900 px, where it stops. There is no
jump at any size and no device name. A narrow Split View has a phone's short
side and gets a phone's controls. Any other screen with a joystick or round
buttons should read the same `controlGrowth(width, height)`.

At the top it gives 1.22 times the size, 1.6 times the gaps (so the cluster
spreads), and stands the pad 64 px higher and 4 px further in, where the
hands hold a tablet. Icons, words, cooldown digits and rings grow with the
buttons (`--control-scale`); the stick's travel and dead zone are shares of
its size.

**The limit is the thumb.** A hand does not grow with the screen, so the
buttons farthest from it decide how far growth goes. Distances to a button's
centre, in mm, from the glass's edge level with the basic attack's foot:

| Screen (CSS px, px per inch) | Skill       | Gap       | Jump    | Ultimate | Dash    | Target  |
| ---------------------------- | ----------- | --------- | ------- | -------- | ------- | ------- |
| iPhone 844×390 (153)         | 9.4         | 1.9       | 39      | 39       | 35      | 33      |
| iPhone 932×430 (153)         | 10.4        | 2.1       | 45      | 44       | 39      | 37      |
| Pixel Fold 841×701 (145)     | 11.2 → 12.5 | 2.3 → 3.0 | 42 → 48 | 42 → 48  | 39 → 44 | 38 → 43 |
| Galaxy Fold 829×690 (143)    | 11.4 → 12.6 | 2.3 → 3.0 | 43 → 49 | 43 → 48  | 40 → 45 | 38 → 44 |
| iPad mini 1133×744 (163)     | 10.0 → 11.3 | 2.1 → 2.8 | 38 → 44 | 37 → 43  | 35 → 40 | 34 → 39 |
| iPad 11 1210×834 (132)       | 12.3 → 14.6 | 2.5 → 3.8 | 46 → 57 | 46 → 56  | 43 → 52 | 41 → 51 |
| iPad 13 1376×1032 (132)      | 12.3 → 15.0 | 2.5 → 4.1 | 46 → 59 | 46 → 58  | 43 → 54 | 41 → 53 |

The bound is 60 mm, an estimate and not a measured limit: a thumb of about
100 ± 10 mm from its base (one published study's sample), a small one
about 83 mm, with its base some 20–25 mm outside the glass. A fold's px per
inch are its panel's divided by its usual pixel ratio.

**A boss's own two buttons** (Prismell's Turn mirror and Look away) stand
outside every other, in the same place on every screen (owner, 22 Dec 2026):
each in a gap outside Dash, Look away, the urgent one, nearer, by the
ultimate; Turn mirror by the target button (`pairArc` in `mobile-input.ts`).
Their names are above them, where the court is free. In a fight that has them
(`touch.setPair`) a bigger screen's pad takes half the growth and they keep a
phone's size. A squat screen (under 360 px tall) or a compact cluster has no
room for that, so there they stay in a row left of the target button
(`pairSlot`). Distances as above, in mm, before → now:

| Screen         | Look away | Turn mirror |
| -------------- | --------- | ----------- |
| iPhone 667×375 | 41 → 35   | 45 → 38     |
| iPhone 844×390 | 43 → 37   | 48 → 40     |
| iPhone 932×430 | 47 → 41   | 52 → 44     |
| Pixel Fold     | 51 → 46   | 56 → 50     |
| iPad mini      | 45 → 42   | 50 → 45     |
| iPad 11        | 56 → 53   | 62 → 57     |
| iPad 13        | 56 → 53   | 62 → 58     |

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
grow by the same share of the way (`controlShare`), but between the owner's
own two picks: a phone's sizes and "size C" on an iPad Pro 13" (24 Nov), which
is bigger than a fight's 1.22 times. So a fold or an iPad mini gets a size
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
  pressed while the joystick is pushed more than 90° away from the target
  goes the stick's way, as far as it reaches. Lazy Swap then takes your own
  seedling within 60° of the stick (none there: the enemy, as usual). With
  the stick at rest, toward or across the enemy, they keep the automatic
  aim, so engages still hit. The choice is made at the press and kept while
  the cast can read it (the press buffer and the wind-up).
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
