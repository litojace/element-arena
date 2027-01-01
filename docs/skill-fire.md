# Fire in skills

Every flame a champion or a boss burns with is drawn from one family of painted
fire (version 2.0; owner, 25 Dec: "t thấy cách vẽ lửa của dàn skill mới cả tướng
và boss chưa được đẹp"). Before you draw a fire, use this. Don't draw a tongue of
your own: outlined tongues side by side read as teeth.

## What good fire looks like

- **One body.** A bed of fire that never breaks, out of which tongues rise at
  clearly different heights and widths, merging at the foot. Never a row of the
  same clump, and never a foot that ends in a flat cut or a pale round.
- **A hot heart low, a deep edge high.** The heart starts a little above the
  foot, golden, pale only in its middle.
- **An outline only round the whole**, thin, and none at all where the scene is
  dark (Lumiwick's terrace): there it reads as mud.
- **It goes up.** Licks split, curl, come loose and burn out. The loop has no
  seam, and no two flames side by side are on the same beat.
- **It goes out as a flame.** It fades while it still has a flame's shape. It is
  never squashed to a streak, and never blinks.
- **The danger zone's edge stays as clear as before.** Fire stands inside it,
  round to it on every side: a true circle, as the hit is.
  Whoever stands behind a flame is seen through it.

## Whose fire it is

Shape and tempo first, color second (`fire/shapes.ts`, `fire/tones.ts`).

| `burns`  | Whose    | How it burns                                            | Pictures a second |
| -------- | -------- | ------------------------------------------------------- | ----------------- |
| `molten` | Cindrake | thick and heavy, few broad licks, torn like lava        | 13                |
| `coals`  | Pyranda  | short, ragged and crackling, sparks jumping off it      | 18                |
| `ghost`  | Duskveil | slow, thin and cold, drawn out into threads that let go | 10                |
| `candle` | Lumiwick | soft, rounded, golden tongues that lean and breathe     | 11                |

A skin recolors its champion's fire: `fireTones(color, burns)`. A warm color
burns in the owner's own tones, a cold one in tones made from it. The two
ultimates, Sunfire Pillar and Chestnut Storm, keep their fire whatever is worn.

## Drawing one

Everything goes through the effects engine (`fx.picture`, `fx.strip`), so the graphics
levels, the budgets and Reduce motion see it.

| Use                                  | For                                                                |
| ------------------------------------ | ------------------------------------------------------------------ |
| `fireRing` (`fire/ring.ts`)          | a wall of fire round an edge: runs all the way, near side over far |
| `flamesTogether` (`fire/burning.ts`) | flames that are one body, wherever you put them                    |
| `flameTrail`                         | what flies: a round head with its fire streaming back              |
| `flameAlone`                         | one flame by itself                                                |
| `fireWound` (`fire/wound.ts`)        | fire that winds up round a funnel (Sunfire Pillar's tornado)       |
| `fireBreath`                         | fire breathed out over the floor (Crest Flare)                     |
| `fireBed`                            | burning coals lying on the floor                                   |

`flameTongue`, `flameTail` and `flare` in `ultimate-fx/flames.ts` are the short
ways to them for a skill. Lumiwick's rings go through `lanternRing`
(`boss-skills/lumiwick/lantern-fire.ts`).

- `seed` tells flames apart. Never work it out from a place or a size: a flame
  that moves would then turn into another one at every step.
- Low draws fewer flames, lower ones, and no dark edge. Reduce motion stands
  still on one picture and fades. Neither is ever without its fire.

## Fire wound round a funnel

`fireWound` bends one stretch of painted fire (`wound` in the sheet) to a
funnel's shape: give it the middle and half the width at each height. It is one
strip (`fx.strip`, `battle/fx-strips.ts`), so one draw call however tall it is,
with no overlaps. It climbs by itself, picture after picture. Its foot melts into
the lava it stands on (`melts`); in the air the funnel's own shape draws its end
out to a point. What falls out of the sky starts at `viewTop`
(`ultimate-fx/view-top.ts`), over the picture on any screen.

## Its smoke

Smoke is soft puffs (`fx.soft`) in the two grays of `SMOKE` (`fire/smoke.ts`),
never `fillCircle`: a flat disc shows its hard edge, and a row of them reads as a
string of beads. Give `fx.soft` a `depth` to put it behind a fighter or a flame.

Behind something that falls burning, call `smokeTrail(fx, …)` every frame, and on
for `HANGS` seconds after it lands. A puff hangs where it was left, swells and
thins out, and each is as long as what was fallen since the one before, so they
join into one trail however fast it falls. Low leaves fewer and longer puffs. It
thins out over a face.

## What it leaves in the floor

Once a fire is out, its burn stays a moment, drawn by the shared floor marks
([floor-marks.md](floor-marks.md)). Call `leftBurnt(fx, look, tones, { x, y, r })`
(`fire/left-burnt.ts`) once, as it strikes or as it ends:

| Look (`floor-marks/looks/fire.ts`) | For                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| `SCORCH`                           | a blast or a bed of coals: soot, ash, embers                                 |
| `BURNT_DENT`                       | the heaviest only (Sunfire Pillar, Lumiwick's dive): short cracks in it      |
| `SINGED`                           | fire that ran over it: a strip, a cone or a spot, a shade                    |
| `SINGED_STONE`                     | the same on dark stone (Lumiwick's terrace), where a light singe is not seen |

Soot is laid with `softPatch` and `frayedPatch` only: it thins out to nothing at
a frayed edge. A flat torn shape shows its straight sides at 3×.

Its embers are out within half a second, then it is matt: gold and red on the
floor mean it still burns, so they never outlast the damage. Fire that burns on
(the lava, the coals, burning wax) is drawn by its own skill, not as a mark.

## Painting it

The four sheets are painted by a script, as heat in grays, and shipped as
pictures. Behind the loading screen each gets the colors of the fires that
match can have (`fire/fight-fire.ts`), so nothing is painted in the fight. A
new fire, or a champion who burns, is added to `firesOf` there.

```bash
npx tsx scripts/fire/paint/build.ts            # all four
npx tsx scripts/fire/paint/build.ts molten     # one
```

`scripts/fire/paint/manners.ts` is how each one burns; `forms.ts` is what they
share (the noise that loops, the tones, how a foot melts into the floor). Sizes
the painter and the game both need are in `fire/shapes.ts`. Commit
`fire/sheet/` with the change. When the script says
"cut off by its box", a flame touches the edge of its picture: make that box
larger.

## Checking it

- `tests/unit/fire.test.ts`: a picture for every beat, no flame that jumps as it
  moves or as a ring grows, no bare stretch in a ring, colors.
- Film it: `scripts/ult-video/` for a champion, `scripts/boss-skills/film.ts`
  for a boss, at every graphics level and with Reduce motion.
- Budgets: `tests/visual/effect-budget.spec.ts` and
  `tests/visual/boss-effect-budget.spec.ts`; `scripts/boss-skills/heaviest.ts`
  names what an attack's heaviest frame is made of.
