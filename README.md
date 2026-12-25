# Plaza on the 2.0 champions: pictures (data only, never merged)

Taken in the visual harness's Plaza with the 2.0 cast (VISUAL_CAST=polished),
1280×800 at 2x, skins at stage 3: standing (front), walking left, right, up.
"Before" runs without `headBack`, as on claude/champions-2-0 (46c3afd).

- `head-back/*.png`: before and after, side by side.
- `head-back/zoom-3x-after.png`: after, enlarged 3x.
- `head-back/single/{before,after}/`: each view (F, L, R, B).

There are no before/after pairs of the painted Plaza: its 272 pictures are byte
for byte the same with today's cast and with the 2.0 cast.

## Raised arms (claude/plaza-2-0 at 1239da5)

- `wave/wave-18-three-views.png`: the wave at 0.75 s, all 18, front, side and
  back at the Plaza's own size (84 px sprite), then the hardest four at 4x.
  Drawn by the Plaza's rig on a plain ground. The game plays emotes from the
  front only.
- `wave/fishing-rod-18.png`: all 18 fishing on the dock, cut from the Plaza.

## The other 28 Mythical skins (claude/plaza-2-0 at 4382994)

- `head-back/other-28-mythicals.png`: stage 3, walking left and up, at the
  Plaza's own size (84 px sprite), taken in the Plaza.

- `wave/mystowl-three-skins.png` (4382994): Nova Vanguard, Sky Pirates and
  Psi-Core at 5x, stage 3, at rest and waving: the pieces drawn on the body
  stay down when the wing lifts.

## On the champions' final commits (claude/plaza-2-0 at 6845740)

Champions: 24ccf742b, which is e7c09ef4b with Duskveil's ring moved. The sheets
whose heading says e7c09ef4b show nothing that changed between the two. These
replace the wave, rod and Mythical sheets above.

- `final/ground-18.png`: all 18 on their shadows in the live Plaza, enlarged.
- `final/duskveil-rings.png`: both of its Mythical rings (Goldmend, Eclipse).
- `final/mythicals-36.png`: all 36, walking left and up, at the Plaza's size.
- `final/pads-collars-4x.png`: shoulder pads and Mythic collars, at rest and
  waving, with Halcyra's wing now beside its cheek.
- `final/wave-18-three-views.png`, `final/fishing-rod-18.png`.

On the final head, 607a13b5d (claude/plaza-2-0 at d288af2): the nine costumes
that changed last, and with them `mythicals-36.png` and `pads-collars-4x.png`.
In those two, only the costumes that changed were taken again.

- `final/last-costumes-4x.png`: at rest and at the top of the wave.
- `final/last-costumes-plaza.png`: in the live Plaza, front, side and back.

With main merged in (claude/plaza-2-0 at b74ac6af, main dc355259b):

- `final/aura-and-rings-844x390.png`: the Plaza at 844x390 (2x) with the candy
  aura and both rings on; below it, the halo and candy auras enlarged. The
  outer (boba) ring pulses, and is near its faintest in the halo picture. Aura
  and drink are set by the script.

`final-arms/`: Tidefin's free paws on claude/game-2-0 (add1887e3 plus the change), from the Plaza's own rig.

- `tidefin-before.png`, `tidefin-after.png`: front and side, each standing then
  three steps of the walk; back, then a wave; then cheer and clap.
- `tidefin-astrabun-dash-and-rod.png`: in the Plaza, dashing down, left and up,
  then fishing. (Astrabun's first trail shows Voltkit: the script's champion
  swap, not the game.) `rod-in-the-paw.png`: the rod, enlarged.
- `others-1..3.png`: the other 17: front, walk, side, side walk, back, wave,
  cheer, clap, rod.
- `tidefin-costumes.png`: all 28 costumes at stage 3, three moments of the cheer
  and the back; `tidefin-costumes-close.png`: four of them, cheer and wave.

## Umbrella paws (claude/plaza-2-0 at c33af472, on claude/game-2-0 a87468d64)

`umbrella-paws/`: OLD is a87468d64, NEW is the change. Costumes at stage 3, from
the Plaza's own rig on a plain ground, except 4 and 10, cut from the live Plaza.
In every row: front standing, front steps, side, side steps, back, back steps.

- `1-seven-holding-three-views.png`: the seven looks whose paw holds something
  up (all Rainy Day), old over new. `2-seven-emotes.png`: wave, cheer, dance.
- `3-paws-close.png`: each paw enlarged. `4-fishing.png`: old, new, paw enlarged.
- `5-champions-18.png`, `6-other-rainy-days.png`, `7-lamps-sleeves-hats.png`
  (the last picture of a row is the wave): byte for byte the same old and new.
- `8-lamps-close.png`: every lamp, and Mystowl's projector, which stays on the
  body when the wing lifts.
- `9-earlier-costumes-again.png`, `10-mythicals-36-again.png`: the looks of
  `final/`, taken again with the new costumes.
- `11-tidefin-lotus-lamp.png`, `12-tidefin-lotus-lamp-close.png`: Tidefin's Hồn
  Việt lamp, every emote, side and back. OLD is claude/costumes-2-0-trial
  (44bb0d2b), NEW is a local join of it with c33af472, never pushed.
- `13-other-paw-waves.png`, `14-other-paw-close.png`: the other paw's wave.
  OLD is 9424fab2, NEW the commit after it, both on a local join with
  claude/costumes-2-0-trial (44bb0d2b), never pushed, for Tidefin's lamp.
- `15-pair-emotes.png`, `17-pair-emotes-close.png`: high five, hug and dance
  with a partner in the same look, in the live Plaza, the umbrella turned to the
  outside. `16-pair-emotes-before.png`: "old" is claude/costumes-2-0-trial
  alone, "new" is f66738c5, which had the umbrella between the two.
- `18-high-five-clap-close.png`: the high five at the clap (0.6 s), the eight
  looks and a mixed pair both ways round. `19-mixed-pair-close.png`: high five
  and hug of an umbrella holder with somebody holding nothing.
  `20-pair-emotes-again.png`: every pair emote after the change.
  `21-high-five-empty-paws.png`: the clap of champions that hold nothing up.
- `22-one-shadow-old-new.png`: standing, OLD (7a6dafcf) beside NEW, day and
  night, narrow (Voltkit, Glacelle), middle (Terradon) and widest (Wombolder).
  `23-one-shadow-through-emotes.png`: the feet through high five, hug, dance,
  wave and fire at 0, 0.3, 0.6, 1.0 s and the end.
  `24-one-shadow-lights-low-calm-aura.png`: dusk, night, Low, Reduce motion
  ("calm"), and the Candy aura stepping with its wearer.
- `25-shadow-real-size.png`: 844x390 at 1x, BEFORE (ea942c78) beside NOW:
  Voltkit, Terradon, Glacelle on stone and grass, day, dusk, night.
  `26-shadow-3x.png`: the same enlarged. `27-shadow-jump-and-big-screen.png`:
  a jump at 0, 8, 25 and 42 (its top), and the runway's big screen (2x).
