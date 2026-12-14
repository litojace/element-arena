# Mythical pet skins: a proposal (14 Dec 2026)

> **Tóm tắt cho chủ game.** Chủ game thấy đúng: hôm nay một pet Mythical
> (4.500 xu) chỉ là một Legendary (2.800 xu) có thêm **quầng sáng đổi màu**.
> Ba trong sáu bộ Mythical còn **dùng chung món đội đầu với một bộ Legendary**
> (Aurora Bloom đội vương miện sen như Sunflower Sovereign, Void Howler mang
> sừng rồng như Dragonling, Ancient Leviathan mang mai đá quý như Golden
> Fortress). Đề xuất: mỗi Mythical có **bộ phận cơ thể riêng** (không chỉ đồ
> đeo), một **hiệu ứng có hình dạng riêng** bay quanh nó (sao chổi bay vòng,
> cá bơi vòng, rèm cực quang), một **động tác đặc trưng** khi đứng yên và khi
> chạm vào, và một **màn xuất hiện** ở Lobby và Shop. Bản nháp đã vẽ cho 3
> bộ (mỗi loài một): Aurora Bloom có hai dải rèm cực quang rủ từ bông sen,
> Comet King có đuôi là một ngôi sao chổi và gai lấp lánh, Ancient Leviathan
> có rạn san hô và quạt biển mọc trên mai. Phần bộ phận cơ thể đã chạy trong
> game thật ở Lobby, Plaza, trận đấu và Shop (hình bên dưới). Hiệu ứng bay
> quanh, động tác đặc trưng và màn xuất hiện mới là **bản mẫu** trong một
> đoạn phim, chưa làm trong game. Giá vẫn bằng xu như cũ. Cần chủ game duyệt
> hướng này trước khi làm.
>
> **Bản 2 (14/12), theo góp ý của chủ game:** món trên đầu của mỗi Mythical
> giờ **chuyển động**: sao băng trên vương miện Comet King bay nhấp nhô, đuôi
> có vệt sáng chạy ngược về sau và rơi lấp lánh như đang bay; bông sen
> cực quang của Aurora Bloom (giờ là bông riêng, không còn dùng chung với
> Sunflower Sovereign) đung đưa, "thở", có tia sáng chạy dọc và đốm sáng bay
> lên; quạt biển của Leviathan đung đưa như dưới nước, bọt nổi lên. Phần đung
> đưa chạy bằng **rig thật của game** (đã làm trong nhánh này); vệt sáng,
> đốm, bọt là **bản mẫu**, mỗi món tối đa 5 hình nhỏ vẽ sẵn một lần, không
> tạo hình mới mỗi khung. Comet King khác Legendary rõ hơn (viền sáng sao
> quanh lông gai), rèm của Aurora đậm và rộng hơn để nhìn rõ trong trận, nền
> cực quang mềm hơn. Phim cận cảnh:
> [draft/mythic-head-motion.mp4](draft/mythic-head-motion.mp4).

Branch: `claude/pet-mythic-proposal` (proposal only: not for merge as is).

## 1. What a Mythical pet is today

Checked on main (7078110e9), in the code and in pictures:

- **Data.** `M()` in `packages/shared/src/pets.ts` is `L()` (Legendary:
  colours, one accessory, one particle effect, a glow, a trail, the float
  motion) plus `shimmer: true`. Nothing else differs.
- **What `shimmer` does.** In the Lobby and the Plaza the glow under the
  pet turns between its body's two colours (`glowColor` in `pets/pet-fx.ts`);
  in a fight the same (`pet-follow.ts`, the `shimmer` branch of its glow).
  In the Shop the live stage runs a CSS `hue-rotate` once per fidget
  (`.pet-shimmer`, `themes/poster/pets.css`): in the captured frames the
  stage's glow cycles through the rainbow, but the pet's own colours did not
  visibly change (why: not checked).
- **Shared with Legendaries.** Aurora Bloom's `lotus-crown` is Sunflower
  Sovereign's; Void Howler's `dragon-horns` are Dragonling's; Ancient
  Leviathan's `gem-shell` is Golden Fortress's. Four of the six Mythicals use
  the `stars` particles; Aurora's `petals` are Spring Festival's; Leviathan's
  `bubbles` are Abyssal Emperor's and Moon Tide's.
- **Places.** At fight size a Mythical and a Legendary differ only in
  colour: same trail of dots, same particles, same motion. The Plaza draws no
  trail for any pet. The Shop's stage is where a Mythical shows most (the
  glow's rainbow, a violet stage).
- **What does read as Mythical today.** World Seed's starlit halo and stars
  on its leaves, Nebula Shell's galaxy shell, Void Howler's moon, Comet
  King's comet over its crown. All are worn or painted on, and each could be
  a Legendary's.

Pictures (today, main):

- All Legendaries and Mythicals per species, front, ¾, side and back, with
  the Shop's glow and particles: [today/sproutling.webp](today/sproutling.webp),
  [today/quillpup.webp](today/quillpup.webp), [today/shellkin.webp](today/shellkin.webp).
- The six Mythicals and three Legendaries in each place, 8 frames 0.3 s
  apart: [Lobby](today/places/lobby.webp), [Plaza](today/places/plaza.webp),
  [a fight](today/places/battle.webp), [the Shop's stage](today/places/shop.webp).

## 2. What sets a champion's Mythical apart, and what a pet's should have

A champion's Mythical (the Void Knights; Goldmend, proposed on
`claude/mythic-set-2-proposal`) changes the figure, not only its dress: its
own material and parts (porcelain armour, wings, a halo turning behind its
back), stages, an entrance, a victory, and an ultimate. A Legendary only
adds a finish (two-tone body, a metal edge, a clasp:
[fashion-collections.md](../../fashion-collections.md), "The Legendary
finish").

So a Mythical pet gets four things a Legendary never has, each one a kind
drawn once for any skin that names it (data, not branches per skin):

| What                                      | Legendary                               | Mythical (proposed)                                                                                                                                                                          |
| ----------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Its own body parts** (`mythic.form`)    | an accessory worn over the classic body | a part of the body itself, on the layer it grows from, so the rig moves it with that bone: a comet for a tail, curtains of aurora from the bloom, a reef on the shell                        |
| **A shaped aura** (`mythic.aura`)         | a round glow and rising particles       | something with a shape that moves round it, by depth (behind it on the far side, in front on the near side): an orbiting comet, fish swimming round the shell, a curtain of aurora behind it |
| **A signature move** (`mythic.signature`) | the species' idles                      | its own, now and then when idle and on a tap: looks up as its comet whirls round, its bloom opens, calls the tide                                                                            |
| **An entrance** (`mythic.entrance`)       | appears                                 | in the Lobby and on the Shop's stage: falls in as a shooting star, rises out of a ripple, unfurls                                                                                            |

Rules for the six:

- **Nothing a lower rarity wears.** A Mythical's accessory and particles are
  its own (a unit test, once built). In this draft Ancient Leviathan drops
  Golden Fortress's `gem-shell` (its reef replaces it) and Aurora Bloom
  drops Sunflower Sovereign's `lotus-crown` (it grows its own bloom).
- **Readable at Plaza and fight size.** The silhouette changes (the reef, the
  curtains, the comet tail), not only fine detail.
- **Within the effect budget** (section 5): body parts are painted into the
  pet's picture once, so they cost nothing per frame.

## 3. The draft: one per species

Drawn in the game's own art pipeline (`petLayers`), so every place shows
them. Code: `apps/client/src/pets/pet-mythic-forms.ts` (the forms),
`PetSkin.mythic` in `packages/shared/src/pets.ts` (the data), two lines in
`petLayers`.

- **Aurora Bloom (Sproutling), `aurora-veil`.** Two curtains of aurora fall
  from its bloom to the ground, behind it from the front and in profile,
  over its back from behind (nearer the camera there, as a cape is); light
  streaks down each, the colour runs green to teal to violet and fades at
  the foot; three rays of light rise behind the bloom.
- **Comet King (Quillpup), `comet-tail`.** Its tail is a comet: a ball of
  starlight with three tongues of light streaming back, edged so it reads on
  the light Plaza floor; starlight glints on its quills' tips, and a rim of
  starlight round all its quills (their own outline, grown and lit in its
  accent: an svg filter painted once with the pet), so its whole silhouette
  glows, which no Legendary's does.
- **Ancient Leviathan (Shellkin), `reef-crest`.** A reef grows on its shell:
  branching coral in its three colours and, in the middle, a gold sea fan,
  flat as a real one, so it shows whole from the front and back and turns
  edge-on in profile; pearls at the corals' feet. Golden Fortress's gems go.

### The head pieces move (owner, 14 Dec)

> "pet mythic cái phần trên đầu của pet m cho hiệu ứng animation cho sinh
> động luôn được ko. ví dụ như ngôi sao băng trên đầu thì m làm cái đuôi sao
> băng có hiệu ứng giống như đang di chuyển"

Each Mythical's head piece is now an **ornament on its own layer**
(`accTop`, a new bone in `pet-rig.ts`, carried by the head or, on a
Shellkin, the body), so the game's rig moves it apart from what it sits on.
This part is built in the branch, data-driven (`TOP_BY_FORM`,
`TOP_BY_ACC`, `TOP_PIVOT`), with a unit test that it moves and that a pet
without one stays still:

- **Comet King:** the comet (star and tail) lifts off the crown: it bobs,
  tilts and stretches, more as the pet runs. In the clip, three streaks of
  light run back along its tail and two sparkles shed off its end.
- **Aurora Bloom:** it grows **its own bloom** (four aurora petals behind,
  three in front, a crystal heart), no longer Sunflower Sovereign's lotus.
  The bloom and its rays sway and breathe; in the clip, three motes of light
  rise off it, a glint runs up the middle ray, and a soft light pulses
  behind it.
- **Ancient Leviathan:** the sea fan sways as if under water; in the clip,
  three bubbles rise off the reef.

Close-up, the real rig plus the sprites (prototype):
[mythic-head-motion.mp4](draft/mythic-head-motion.mp4), frames:
[mythic-head-motion-strip.webp](draft/mythic-head-motion-strip.webp).

**How it stays cheap.** The ornament is painted once with the rest of the
pet; the rig only moves that picture (a matrix a frame, as every other
part). The streaks, sparkles, motes and bubbles are a fixed few small
pictures, each painted once (as `pet-fx.ts` paints particles today) and
moved and faded each frame: no picture made in a frame, no canvas read.
For a Mythical they **take the place of the generic rising particles**, so
the count stays within today's five: comet 3 streaks + 2 sparkles; bloom
3 motes + 1 glint (+ the soft light, one glow); reef 3 bubbles.

**The other three** (planned, not drawn):

- **World Seed:** its starlit halo turns slowly round its head, near arc
  in front of the head and far arc behind (two painted halves); two small
  stars ride the ring; the stars on its leaves twinkle (two glints).
- **Void Howler:** its own horns (not Dragonling's) and its moon as the
  ornament: the moon rocks and bobs over its head and waxes and wanes
  (four phases painted once, one shown at a time); two void motes drift off
  it.
- **Nebula Shell:** its crown's star gem pulses (its alpha); two tiny stars
  orbit the crown, in front on the near side and behind on the far side.

Pictures:

- Today against the draft, all five views, zoomed:
  [on the Shop's stage](draft/before-after-stage.webp),
  [on a light floor](draft/before-after-floor.webp).
- The draft in the game itself (the real rig), 8 frames each:
  [Lobby](draft/places/lobby.webp), [Plaza](draft/places/plaza.webp),
  [a fight](draft/places/battle.webp), [the Shop](draft/places/shop.webp).
- At fight size (my read of the fight frames, after the second pass):
  Leviathan's reef and sea fan change its silhouette clearly; Comet King
  reads by its glowing quills, its comet and its tail; Aurora Bloom's
  curtains, now wider and stronger, show as violet ribbons, clearest in
  profile and as it runs, still small from straight in front (its bloom and
  its aura would carry it there).
- **Motion prototype** (the parts above, moved by the game's own rig,
  `PetAnimator`, with the proposed aura, head sprites, signature and
  entrance drawn on top; those four are not in the game; the aurora
  curtain behind it is one soft, blurred picture, no longer hard bars): [mythic-motion.mp4](draft/mythic-motion.mp4),
  frames: [mythic-motion-strip.webp](draft/mythic-motion-strip.webp).
  Entrance 0–1.2 s (Comet King falls in as a shooting star, Leviathan rises
  out of a ripple, Aurora unfurls), idle 1.2–3.4 s (comet orbiting its
  crown, three fish round the shell, a curtain of aurora behind), signature
  3.4–5 s (Comet King looks up as the comet speeds and flashes; Aurora's
  bloom opens and the curtain brightens; Leviathan rises on a ring of water),
  running 5–6.6 s (stardust, bubbles, ribbons of light behind).

## 4. The plan for all six

| Skin              | Form (body parts)                                                                                                  | Aura                                           | Signature                                                        | Entrance                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------- |
| Aurora Bloom      | `aurora-veil` (drafted)                                                                                            | `aurora-curtain`                               | `bloom`                                                          | `aurora-rise`                       |
| World Seed        | `world-canopy`: its sprout grows into a small tree crown of starlit leaves with hanging star fruit; keeps the halo | `orbit-seeds`: glowing seeds circling          | `seed-shower`: shakes, seeds fall and sprout stars on the ground | `sprout-up`: grows up out of a seed |
| Comet King        | `comet-tail` (drafted)                                                                                             | `orbit-comet`                                  | `stargaze`                                                       | `starfall`                          |
| Void Howler       | `void-mane`: quills become a mane of void crystal; drops Dragonling's horns for its own                            | `moon-phase`: its moon waxes and wanes over it | `howl`: head back, rings ripple out, the moon flares full        | `eclipse`                           |
| Ancient Leviathan | `reef-crest` (drafted)                                                                                             | `orbit-fish`                                   | `tide-call`                                                      | `tide-rise`                         |
| Nebula Shell      | `nebula-rings`: a planetary ring round its shell, near arc in front, far arc behind                                | `orbit-planets`: two small planets             | `starmap`: constellation lines draw over its shell               | `warp`                              |

Each Mythical also gets particles of its own (comet sparks, aurora motes,
seeds, void shards, fish bubbles with a glint, star dust), not `stars` four
times over.

### Build steps (after a yes)

Each step is its own PR, in the usual lanes:

1. **A pure move first:** the pets' colour helpers (`mix`, `light`, `dark`,
   copied today in `pet-art.ts` and `pet-bodies.ts`) into one
   `pets/pet-colour.ts`. The draft imports `mix` from `pet-art.ts`, a
   circular import that this removes.
2. **Forms** (data and art): `PetSkin.mythic` with the four fields (types in
   `pets.ts`, already drafted here), `pet-mythic-forms.ts` with all six
   forms, `petLayers` merging them (drafted). Tests: every Mythical has a
   form; no Mythical shares an accessory or a particle with a lower rarity;
   each form draws in all five views; a piece seen from one side shows from
   the others (as the skin rules ask); the pieces stay inside the 100-unit
   box the pet is painted in. Contact sheets of all six, zoomed, each view
   (`scripts/pets/views-sheet.ts`, `before-after.py`).
3. **Auras**, one picture each painted once (as `pet-fx.ts` paints glows and
   particles), drawn by depth: in the Lobby and the Plaza on their canvas
   (`lobby-pet-rig.ts`, `plaza-pets.ts`), in a fight through the effects
   engine (`pet-follow.ts`, `fx.soft` / `fx.burst`, never its own scene
   objects), on the Shop's stage in its svg. Still with Reduce motion and
   on Low graphics, as the glow is today.
4. **Signature moves** as new tricks in `pet-rig.ts` (`PetTrick`,
   `PET_TRICK_SECONDS`), picked from `mythic.signature`: now and then when
   idle, and on a tap in the Lobby, the Plaza and the Shop.
5. **Entrances** in the Lobby and on the Shop's stage, once per showing;
   none in a fight (it starts behind the loading screen).
6. The Plaza draws a pet's trail (today none, for every rarity), so a
   Legendary's and a Mythical's run looks as it does in a fight.
7. Everything a fight draws is painted behind the loading screen
   (`match-preload.md`); `match-nothing-loads.spec.ts` must stay at none.

Prices stay as they are, in coins (Mythical 4,500, Legendary 2,800).

## 5. Effect budget

Measured on the draft (`petLayers`, the art a place paints once per skin):

| Skin              | Layers (front)                                                                           | Art size (front, chars of svg)                                     | Per-frame cost                                           |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| Aurora Bloom      | 8 → 9 (the curtains behind it; its bloom on `accTop` instead of the lotus on `accFront`) | 9,179 → 14,257                                                     | +1 picture drawn by the rigged pet; no glow, no particle |
| Comet King        | 13 → 13 (the comet moves from `accBack` to `accTop`)                                     | 19,475 → 28,716 (the quills' glow draws them twice, once filtered) | none                                                     |
| Ancient Leviathan | 8 → 8 (the sea fan on `accTop` instead of the gems on `accFront`)                        | 17,156 → 21,779                                                    | none                                                     |

So the body parts add no glow, smoke or particle per frame; they are painted
into the pet's pictures once, behind the loading screen like the rest.

(Main measured at 7078110e9, the draft on this branch, front view.)

Pictures a frame round the pet in the Lobby and the Plaza, today against
the proposal (the head sprites and the moving ornament are in the clip;
the auras are proposed caps; **not measured in the game**):

|                   | Glow             | Particles / head sprites  | Aura                   | Total |
| ----------------- | ---------------- | ------------------------- | ---------------------- | ----- |
| A Legendary today | 1                | 5 particles               | 0                      | 6     |
| Comet King        | 1                | 5 (3 streaks, 2 sparkles) | 1 orbiting comet       | 7     |
| Aurora Bloom      | 1 + 1 soft light | 4 (3 motes, 1 glint)      | 1 soft curtain picture | 7     |
| Ancient Leviathan | 1                | 3 bubbles                 | 3 fish                 | 7     |

So a Mythical draws one picture more a frame than a Legendary, and nothing
made in a frame. In a fight the same, through the effects engine, plus the
trail every Legendary has. `effect-budget.spec.ts` measures champions only, so a
pet budget check comes with step 3.

## 6. Not checked

- How long painting the new parts takes on an older phone (the art is
  about a third larger for Aurora and Leviathan).
- Whether the shimmer's `hue-rotate` should reach the pet on the Shop's
  stage (the frames show only the glow cycling).
- The auras, signatures and entrances in the game: they exist only in the
  prototype clip.
- `battle-style-budget`, `match-nothing-loads` and `effect-budget`: not run.
  The ornament's motion is a matrix a frame like any part; the sprites are
  not in the game.
- The quills' glow is an svg filter painted once: how long it takes to
  paint on an older phone, and how it looks in Safari's painter.
- The forms for World Seed, Void Howler and Nebula Shell: planned, not drawn.
- The six languages: the draft adds no words.

## 7. Legendary (owner, 14 Dec: "kiểm tra luôn skin legendary có xứng đáng với ranking chưa luôn")

> **Tóm tắt cho chủ game.** Legendary (2.800 xu) hôm nay chỉ hơn Epic
> (1.600 xu) ở **quầng sáng, thân hai màu và vệt sáng khi chạy**. **6 trong 9**
> bộ Legendary đội **cùng món đồ với một bộ Epic** (Sky Paladin còn chung mũ với
> cả một bộ Rare), và hạt hiệu ứng của mọi Legendary đều có ở một bộ Epic, trừ
> cánh hoa của Spring Festival (lại chung với Mythical Aurora). Trong trận,
> Legendary nhận ra được **khi chạy** (vệt chấm sáng; Epic không có), còn đứng
> yên thì gần như giống Epic; ở Plaza không có vệt sáng nào. Đề xuất: **mỗi
> Legendary có món đồ riêng, có phần tự chuyển động** (rig của game), vệt sáng
> ở mọi nơi, và một kiểu đứng chơi riêng. Bản nháp 3 bộ (mỗi loài một): Spring
> Festival cài trâm hoa có chuỗi hoa rủ đung đưa, Sky Paladin có mũ cánh với
> chùm lông trắng xanh rung rinh, Golden Fortress có tháp lâu đài trên mai với
> cờ đuôi nheo bay phấp phới.

### Today (checked on main 7078110e9)

- **Data.** `L()` is `E()` plus a glow, `trail: true`, a second body colour
  and, by default, the `float` motion. Two Legendaries keep `hop`
  (Spring Festival, Inferno Mane) and two Epics float (Lotus Dream, Firefly
  Night), so motion marks no rarity. There are **9 Legendaries** (3 a
  species: 8 written `L(…)` plus Moon Tide as `...L(…)`) and **12 Epics**
  (4 a species).
- **Shared accessories** (counted from `PET_SKINS`):

| Legendary                   | Its accessory             | Also worn by                                                 |
| --------------------------- | ------------------------- | ------------------------------------------------------------ |
| Spring Festival             | `flower-crown`            | Fairy Ring (Epic)                                            |
| Sunflower Sovereign         | `lotus-crown`             | Lotus Dream (Epic); Aurora Bloom (Mythical, on main)         |
| Sky Paladin                 | `knight-helm`             | Little Knight (Rare), Frost Knight (Epic)                    |
| Abyssal Emperor             | `coral-crown`             | Reef Royal (Epic)                                            |
| Golden Fortress             | `gem-shell`               | Treasure Shell (Epic); Ancient Leviathan (Mythical, on main) |
| Moon Tide                   | `shell-lantern`           | Lantern Keeper (Epic)                                        |
| Ancient Grove, Inferno Mane | `vine-cape`, `flame-mane` | none                                                         |
| Dragonling                  | `dragon-horns`            | Void Howler (Mythical, on main)                              |

- **Shared particles.** `sparkle` (Sunflower, Paladin, Fortress) is also
  four Epics'; `bubbles` (Abyssal, Moon Tide) three Epics'; `embers`
  (Inferno, Dragonling) Rocket Pup's; `leaves` (Grove) Fairy Ring's.
  Only `petals` (Spring Festival) is no Epic's, and Aurora Bloom (Mythical)
  has it too.
- **At fight size** (my read of the fight frames below): running, every
  Legendary leaves a trail of glowing dots and no Epic does, so you can tell
  them apart; standing, the glow is faint at that size and a Legendary looks
  like an Epic in other colours. Reef Royal and Abyssal Emperor, Frost
  Knight and Sky Paladin read as the same piece.
- **The trail** shows only in a fight. The Plaza draws none for any pet
  (checked in `plaza-pets.ts`: no trail there); the Lobby's pet stands
  still; the Shop's stage pet doesn't run.
- **Is the glow worth 1,200 coins more?** Not alone: in the Lobby and the
  Plaza the glow is the only Legendary mark you see, and on the light Plaza
  floor it is faint (the capture of 14 Dec). The two-tone body is a
  gradient, not a new look.

Pictures (main): every Epic and Legendary, four views:
[sproutling](legendary/today/sproutling.webp),
[quillpup](legendary/today/quillpup.webp),
[shellkin](legendary/today/shellkin.webp). Nine Legendaries and six Epics
(the ones they share with, and one more a species) in each place, 8 frames:
[Lobby](legendary/today/places/lobby.webp),
[Plaza](legendary/today/places/plaza.webp),
[a fight](legendary/today/places/battle.webp),
[the Shop](legendary/today/places/shop.webp).

### The ladder (proposed)

Each rarity adds something you can see that the one below never has, and
no piece is worn by two rarities:

| Rarity        | Adds                                                                                                                                                                                                                         | You see it                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Common        | a palette                                                                                                                                                                                                                    | everywhere                                                      |
| Rare          | an accessory made for the species                                                                                                                                                                                            | everywhere                                                      |
| Epic          | particles (its own kind)                                                                                                                                                                                                     | everywhere                                                      |
| **Legendary** | **its own piece with a part that moves on its own** (the rig's `accTop`: a pennant waves, wings flutter, blossom strands sway); a glow and a two-tone body; **a trail in the fight and the Plaza**; one idle move of its own | the piece and its motion everywhere; the trail whenever it runs |
| Mythical      | its own body parts, a shaped aura, a signature move, an entrance, and a head piece with its own sprites (sections 2–4)                                                                                                       | everywhere, and in the Lobby and the Shop its entrance          |

### The draft: one Legendary a species

Data: `PetSkin.legend = { piece }`; art: `pets/pet-legend-pieces.ts`, merged
by `petLayers` like the Mythical forms; motion: `TOP_BY_LEGEND` and
`TOP_PIVOT` in `pet-rig.ts` (tested with the Mythicals'). Built in this
branch, nothing per skin outside the data.

- **Spring Festival: `blossom-pin`.** Drops Fairy Ring's flower crown. A
  pin of three large blossoms on its crown, out at the side of its head,
  three strands of small blossoms with gold beads hanging from it, outside
  its face in every view (mirrored from behind). The strands sway.
- **Sky Paladin: `winged-helm`.** Keeps the helm's shape (it fits the head
  in every view) but adds feathered wings at its sides and a tall sky-white
  plume over it, which no Rare or Epic knight has; they flutter, faster
  on the move. Building it, the helm becomes its own `paladin-helm`, so no
  Rare or Epic shares even its shape.
- **Golden Fortress: `fortress-turret`.** Drops Treasure Shell's gems. A
  castle turret on its shell (battlements, a gate, a gem, a gold band),
  narrower three-quarters and side on, and a red pennant on its pole that
  waves.

Pictures: today against the draft, five views:
[on the Shop's stage](legendary/draft/before-after-stage.webp),
[on a light floor](legendary/draft/before-after-floor.webp). The draft in
the game (real rig), 8 frames: [Lobby](legendary/draft/places/lobby.webp),
[Plaza](legendary/draft/places/plaza.webp),
[a fight](legendary/draft/places/battle.webp),
[the Shop](legendary/draft/places/shop.webp). The pieces moving, zoomed:
[legendary-head-motion.mp4](legendary/draft/legendary-head-motion.mp4),
[frames](legendary/draft/legendary-head-motion-strip.webp).

At fight size (my read): the turret and pennant change Golden Fortress's
silhouette clearly; Sky Paladin's wings read as a white crown of feathers;
Spring Festival's pin is small there (a pink cluster at its side). Its
strands could grow before building, or the pin move higher.

**The other six** (planned, not drawn):

| Legendary           | Its own piece, and what moves                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| Ancient Grove       | its vine cape (already its own) gains a moss-and-mushroom hood; the cape's leaves ripple               |
| Sunflower Sovereign | drops Lotus Dream's lotus: a sunflower crown that turns to face the light, its petals breathing        |
| Inferno Mane        | its flame mane (already its own) flickers on its own layer; embers lift off its tips                   |
| Dragonling          | its horns (its own once Void Howler gets its own) and small dragon wings on its back that beat         |
| Abyssal Emperor     | drops Reef Royal's coral crown: a crown of glowing anglerfish lures that bob                           |
| Moon Tide           | drops Lantern Keeper's lantern: a moon on a staff over its shell, the moon rocking, its light swinging |

Particles: each Legendary gets its own kind (gold dust, blossom, anglerfish
light, moon motes…), not an Epic's `sparkle` or `bubbles`.

### Effect budget (Legendary draft)

Measured on the art, front view, main 7078110e9 → this branch:

| Skin            | Layers                                                                      | Art (chars of svg) | Per frame                               |
| --------------- | --------------------------------------------------------------------------- | ------------------ | --------------------------------------- |
| Spring Festival | 8 → 8 (the crown on `accFront` becomes the pin on `accTop`)                 | 10,578 → 16,640    | the same pictures; the pin's matrix     |
| Sky Paladin     | 12 → 13 (wings and plume on `accTop`)                                       | 18,864 → 20,402    | +1 picture                              |
| Golden Fortress | 8 → 8 (the gems become the turret on the shell and the pennant on `accTop`) | 15,116 → 15,659    | the same pictures; the pennant's matrix |

No glow, smoke, particle or sprite is added: the piece is painted once and
the rig moves it. The Plaza trail (proposed) would add what a fight's trail
draws today, a few small dots through the effects engine, for Legendaries
and Mythicals only. Not measured in the game.

### Build steps (after a yes)

1. `PetSkin.legend` and `pet-legend-pieces.ts` with all nine pieces; a
   unit test that no accessory or piece is worn by two rarities.
2. The rig's moves for each (drafted: `sway`, `flutter`, `flag`).
3. The Plaza draws a Legendary's and a Mythical's trail
   (`plaza-pets.ts`, painted once, as the fight's).
4. One idle move per Legendary piece (a preen, a salute, a flag check)
   as a `PetTrick`.
5. Each Legendary's own particle kind (`PetEffect`).

## Tools

- `scripts/pets/rarity-sheet.ts`: every skin of the chosen rarities per
  species, four views.
- `scripts/pets/views-sheet.ts` and `before-after.py`: five views, zoomed;
  today against a branch.
- `scripts/pets/measure-grid.ts`: a skin over a 10-unit grid, to place parts.
- `scripts/pets/places.spec.ts` (+ `playwright.config.ts`,
  `places-strips.py`): skins in the Lobby, the Plaza, a fight and the Shop
  through the visual harness (`PETS_SKINS`, `PETS_OUT`).
- `scripts/pets/mythic-motion.ts`: the motion prototype on the game's rig;
  `HEAD=1` for the head pieces, zoomed.
