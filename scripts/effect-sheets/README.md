# Effect sheets

Stills of every entrance, victory and ultimate, filmed in a real match on the
visual harness and laid out as labelled contact sheets, to compare effects
side by side and to see which ones look alike.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
RUN="npx playwright test --config scripts/effect-sheets/playwright.config.ts --trace off"

OUT=/tmp/battle $RUN effect-sheets.spec                       # a phone, 844×390
OUT=/tmp/close WIDTH=1688 HEIGHT=780 $RUN effect-sheets.spec  # twice as large
OUT=/tmp/ults $RUN ultimates.spec

npx tsx scripts/effect-sheets/labels.ts > /tmp/labels.json
python3 scripts/effect-sheets/sheet.py /tmp/battle /tmp/entrances.webp entrance \
  --labels /tmp/labels.json
python3 scripts/effect-sheets/sheet.py /tmp/close /tmp/entrances-close.webp \
  entrance --labels /tmp/labels.json --zoom 1.8
```

- The page's clock moves only in steps of 1/30 s, so a still taken "0.55 s in"
  is that moment whatever this machine's speed.
- Entrances and victories: three fighters a match, each with its own piece and
  its own crop. The Legendary and Mythical skins of `CHAMPION` (default
  voltkit) come after the pieces, for their own landings and victories.
- Ultimates: the whole screen every 0.2 s from the cast, at a target at the
  distance the ultimate reaches. `SKIN=<collection>` dresses every caster.
- Options: `ONLY=<id,id>`, `COURT=<arena id>`, `GRAPHICS=low|medium|high`,
  `CALLED=<name>` (everyone's name: 20 letters is the longest),
  `MOTION=reduced`, `WORKERS` (default 3).

## What a skin's own scenes cost

```bash
# ms a frame that four Mythicals arriving, then winning, at once add, against
# main served at OLD_URL (in its checkout: VISUAL_PORT=4180 npx vite --config
# tests/visual/vite.config.ts). It needs the machine to itself.
GRAPHICS=low OLD_URL=http://localhost:4180 $RUN scene-cost.spec --workers=1
```

## Auras

```bash
# The auras worn in a match, in the Lobby, the Shop and the Plaza, and on a card.
# An earned one has no place in the Shop: SHOTS=card shows its card.
ONLY=candy-aura,rune-aura COURT=neon-rooftop OUT=/tmp/new $RUN auras.spec
MOMENTS=0,3,6 ONLY=rune-aura OUT=/tmp/turn $RUN auras.spec # seconds; a whole turn takes 9
SHOTS=lobby,shop,wardrobe,plaza WIDTH=667 HEIGHT=375 OUT=/tmp/menus $RUN auras.spec
SHOTS=plaza ALONE=1 OUT=/tmp/plaza $RUN auras.spec # one aura at a time, all on CHAMPION
# On other fighters and their skins, from the front, the side and the back.
SHOTS=wearers WEARERS=wombolder,glacelle:<collection> OUT=/tmp/worn $RUN auras.spec
SHOTS=lobby WEARERS=voltkit,pyranda ONLY=champions-belt-aura OUT=/tmp/lobby $RUN auras.spec # each in turn
SHOTS=walking WEARERS=cindrake ONLY=champions-belt-aura OUT=/tmp/walking $RUN auras.spec # to the side, down and up
# Three times as large, on every floor, as a silhouette, on Low and still.
OUT=/tmp/bench $RUN aura-bench.spec
# ms a frame that six of one add, against main served at OLD_URL.
OLD_URL=http://localhost:4180 $RUN aura-cost.spec --workers=1

python3 scripts/effect-sheets/compare.py /tmp/auras.webp \
  --part "Before=/tmp/old" --part "After=/tmp/new" --labels /tmp/labels.json
```

`aura-cost.spec.ts` needs the machine to itself. `GRAPHICS=low` measures Low.
What a good aura is: [docs/shop-auras.md](../../docs/shop-auras.md).

## Tails

`tail-cost.spec.ts` times a match, and `tail-cost-menus.spec.ts` the Lobby, the
results and a full Plaza, with tails bent
(`apps/client/src/animation/tail-bend.ts`) and with the same pictures drawn
whole, frame by frame in turn. They need the machine to itself:

```bash
GRAPHICS=low $RUN tail-cost --workers=1
```

## Clips

`clips.spec.ts` films one effect frame by frame, and `clip.py` puts two films
(main's and the branch's, say) side by side, with the game's own sound:

```bash
PIECE=ultimate:lumoth COURT=neon-rooftop OUT=/tmp/new FILM_SECONDS=3.8 $RUN clips.spec
# main's: the harness of a worktree of main, on another port
PIECE=ultimate:lumoth COURT=neon-rooftop OUT=/tmp/old FILM_SECONDS=3.8 \
  VISUAL_PORT=4180 $RUN clips.spec
ROUND=/tmp/new/round.json OUT=/tmp/new PLAYER=0 ONLY=new npx playwright test \
  --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts
mv /tmp/new/new.wav /tmp/new/audio.wav
python3 scripts/effect-sheets/clip.py /tmp/flare.mp4 \
  --part "Dark court=/tmp/old,/tmp/new" --slow /tmp/old,/tmp/new
```

`PIECE` is `entrance:<id>`, `victory:<id>`, `ultimate:<champion>`,
`skill:<champion>:<move>`, the move being `basic` (held for the whole film) or a
skill's slot, `0` to `2`, or `aura:<id>` (one wearer stands, one walks; nine
seconds are a whole turn). `SKIN=<skin id>` dresses whoever is filmed, and with it
`entrance:own` and `victory:own` film the scene the skin brings itself. A film of
anything but a move fails when a fighter turns and turns back within a quarter of a
second (`facing-check.ts`). `PRIME=<slot>`
casts a skill just before the ultimate (Lumoth's Kindle is 2),
`BESIDE="300,0;-300,0"` seats others wearing the same piece, and `AT="x,y"`
puts the first one there, a court's edge for example. `SLOW=4` films four
pictures of each frame's time: slow motion, for what is over in a frame or two. `MORE='[{"id":"b",…}]'`
seats more fighters in an ultimate's film (the fields of `Seat` in stage.ts),
to have two cast at once or someone walk through it.

## Aims

`aims.spec.ts` casts basics and skills in all eight directions and keeps ten
stills of the caster from each move's first two thirds of a second: whether a
move leaves the paw or the jewel it should, and never lies over a face or the
back of a head. Judge it before a move is called done; a sheet shot to one
side can't show it.

```bash
ONLY=auralynx:basic,tidefin:0 WAYS="up left,down" COURT=frostbite-lake \
  OUT=/tmp/aims $RUN aims.spec
```

## Cover

`cover.spec.ts` shows what a court's blocks hide of a move, and what of it lies
over them. It casts each move from behind a block, in front of it, and onto it
from behind, the side and the front, in a real match, and draws every moment
twice: as it is, and without the block. For each cast it keeps the two worst
moments (`hidden`: most of the move under the block; `over`: most of the block
under the move), each beside the same moment `-bare`, and its numbers in
`<court>-<champion>.json`. A share says where to look, not what is wrong: a ring
on the floor belongs under a block.

```bash
COURT=ember-forge ONLY=pyranda:0,astrabun:1 WAYS=onto,down OUT=/tmp/cover \
  $RUN cover.spec
```

`cover-film.spec.ts` films such casts on a phone's whole screen:

```bash
MOVES=ember-forge:pyranda:0:onto:1.6 WIDTH=852 HEIGHT=393 OUT=/tmp/film \
  $RUN cover-film.spec
```

How high each block is comes from `scripts/block-heights/`, measured from the
courts' models. Measure again when a court's model changes.

## Skill over skill

`order-film.spec.ts` films what one skill is over another, in the order
[docs/skill-order.md](../../docs/skill-order.md) gives them: a nut in the air
over ice cast after it, a shot over a puddle, shots behind and before a wall of
fire, and a lance thrown through a garden. `SCENES=low-shot-over-puddle` films some of them.

```bash
WIDTH=852 HEIGHT=393 DSF=2 OUT=/tmp/order $RUN order-film.spec
```
