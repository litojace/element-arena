# Legendary skins: special effects audit and proposal

## Tóm tắt cho anh (Vietnamese summary)

**Kết luận:** Skin Legendary _đã có_ khá nhiều hiệu ứng riêng: aura dưới chân,
ánh sáng chạy trên bộ đồ, vệt đi riêng, ra sân và chiến thắng riêng cho từng bộ
sưu tập, và mỗi tướng có một "motif" riêng hiện ra khi tung ultimate. Trong
Shop/phòng thử đồ thì trông rất xứng 5.500 xu, ra sân và chiến thắng ngang
Mythical. **Vấn đề nằm ở trong trận:**

1. **Kỹ năng và đòn đánh thường của Legendary y hệt Epic**: cả hai chỉ đổi
   màu tia skill, không có gì thêm. Đây là chỗ người chơi nhìn nhiều nhất.
2. **Viền vàng Legendary bị "chìm"** trên 7/18 tướng có màu ấm (Voltkit,
   Coilemur, Terradon, Sunbara, Wombolder, Pyranda, Cindrake): vòng màu tướng
   dưới chân cũng vàng/cam nên hai vòng lẫn vào nhau, nhất là trên sân gỗ
   sáng. Trên tướng màu lạnh (Tidefin) thì vẫn thấy rõ.
3. **Motif riêng của từng tướng không xem được trong Shop**: nút "Ultimate"
   trong phòng thử đồ chỉ có cho Mythical, nên người mua không thấy hiệu ứng
   đặc trưng nhất của tướng mình.
4. Trong trận, motif khi ult bị chớp sáng của chính ultimate che mất phần
   đầu; nhìn kỹ mới thấy.

**Đề xuất (đã làm prototype, có clip):**

- **Chạm kỹ năng** (skill 1–3): mỗi lần tung skill, vài hạt theo bộ sưu tập
  bay ra phía trước: đồng xu vàng (Cướp biển), cánh mai/đào (Hồn Việt), sao
  đỏ xanh (Stars & Stripes), hoa anh đào (Wa), dải obang (Arirang), giấy pháo
  (Hua Yun), papel picado (Alma Mexicana), cát vàng (Sun Dynasty), tia sáng
  bộ giáp (Nova). 6 hạt, 3 hạt khi đồ họa Low.
- **Chạm khi trúng đòn**: đòn trúng của Legendary bắn thêm 6 tia hai màu của
  bộ sưu tập, qua engine hiệu ứng, chỉ ở đồ họa High/Medium (Low và Giảm
  chuyển động: không có). _Thật lòng: thử 2 lần vẫn khó thấy vì tia lửa
  của skill to hơn; muốn rõ phải vẽ đúng hình (đồng xu, cánh hoa, ngôi sao)
  trong engine, chưa làm._
- **Viền vàng dễ thấy hơn**: thêm một nét mực mảnh dưới viền vàng, viền dày
  hơn chút, ký hiệu bộ sưu tập to hơn. Không tăng số lệnh vẽ ở Low.
- **Nút Ultimate cho Legendary trong phòng thử đồ**, để xem motif trước khi mua.
- Đề xuất thêm (chưa làm prototype, chờ anh chọn): đạo cụ có chuyển động nhẹ
  (cờ cướp biển bay, lửa đèn lồng chập chờn), motif ult hiện sau chớp sáng.

Kết quả prototype: viền vàng có nét mực (rõ nhất, nên làm), nút Ultimate
trong Shop (nên làm), hạt khi tung skill (thấy được khi zoom, trên điện
thoại là một nhúm nhỏ), tia khi trúng đòn (khó thấy).

Vẫn **trên Epic** (Epic chỉ đổi màu skill) và **dưới Mythical** (Mythical có
Awakening 3 cấp, vòng rune, ấn rune sau lưng, cổng ra sân, đòn ult riêng).
Không đổi trang phục. Chưa mở PR: chờ anh duyệt.

**Cần anh:** chọn phần nào làm (cả 4, hay bớt), và có muốn đạo cụ chuyển
động không.

---

_Branch `claude/legendary-fx-proposal`. Proposal only: no PR until the owner
approves. The costumes are unchanged._

## 1. Today: what each tier has (checked in the code on main, f5cee3c)

Prices: Epic 3,500, Legendary 5,500, Mythical 8,000 coins (`SKIN_PRICES`,
`packages/shared/src/shop.ts`). Nine Legendary collections of 18 skins each
are on main: Nova Vanguard, Sky Pirates, Hồn Việt, Stars & Stripes, Sun
Dynasty, Wa no Kokoro, Arirang, Hua Yun, Alma Mexicana (162 skins; counted
from `CHAMPION_SKINS` with `SKIN_ART`).

| Where                        | Epic                                                               | Legendary                                                                                                                                                                                     | Mythical (Void Knights)                                                          |
| ---------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Costume                      | Tailored cloth, a lit prop (`epic-props.ts`)                       | Original costume, two-tone body, metal-edged garments, collar clasp (`legendPalette`, `legendTrim`, `legendClasp`)                                                                            | Armour, Stage II and III pieces                                                  |
| Lobby, Shop idle             | Tier glow of the stage; some Epics a `detail` (glint, scan, gears) | Legendary aura (pool, gold rim, comet; with the ambient budget a second comet, collection marks, a back light, two glints) and light on the suit (`legendaryAura`, `novaSuit`, `pirateSuit`…) | Awakening by stage: smoke, rune circle (II), rune seal and orbiting shards (III) |
| Entrance (match start, Shop) | Nothing of its own                                                 | Its collection's landing: Nova hero landing, anchor drop, Đông Sơn drum, Walk of Fame star, sun mosaic, lantern ring, marigold ring…                                                          | Void gate                                                                        |
| Moving                       | Generic trail (`trail()` in `skin-fx.ts`)                          | Its own trail (Nova ripples, sea spray and gold dust, petals…); the generic trail is off                                                                                                      | Void trail                                                                       |
| Basic attack                 | Skill colour only                                                  | **Skill colour only (same as Epic)**                                                                                                                                                          | Skill colour only                                                                |
| Skills 1–3                   | Skill colour only (`SkinArt.skill`, `arena-scene.ts` recolours)    | **Skill colour only (same as Epic)**                                                                                                                                                          | Skill colour only                                                                |
| Ultimate                     | Skill colour only                                                  | The champion's own motif summoned for 1.9 s (18 per collection) and a burst in its shape with a ground ring; the aura steps back to its rim                                                   | Stage III: a burst and the knight's signature strike                             |
| Victory                      | Nothing of its own                                                 | Its collection's victory: star fan, treasure chest, lanterns, fireworks, winged sun, hanabi, papel picado…                                                                                    | Planted sword                                                                    |
| Knockout                     | A poof in its colours                                              | The same poof                                                                                                                                                                                 | The same poof                                                                    |
| Low graphics                 | As above                                                           | Compact aura (pool, rim, one comet), no idle particles, landing and victory bursts halved                                                                                                     | Rune effects without ambient smoke                                               |
| Shop: what can be played     | Entrance, Victory                                                  | Entrance, Victory (**no Ultimate button: the motif cannot be seen in the Shop**, `fitting-room-view.ts` `mythicShown`)                                                                        | Entrance, Victory, Ultimate (Stage III)                                          |

## 2. Today: pictures and clips

All recorded on main (f5cee3c) with `scripts/legendary-fx/` (below), on
Playwright's clock at 30 frames a second, High graphics unless marked.
Voltkit wears every tier (it has an Epic, all nine Legendaries and a
Mythical), so only the skin changes between clips. In the fight clips the
skinned fighter idles, walks, dashes, attacks, casts Skill 1 and then its
ultimate at a training dummy, at 844×390 (a phone in landscape); the
`-fight` clips are that fighter's box at about 2×.

- `sheets/before-idle-voltkit.jpg`: idle at fight size, zoomed: Epic (Hero
  Squad), the nine Legendaries, the Mythical.
- `sheets/before-idle-warm-cool-low.jpg`: Voltkit Classic; Tidefin Epic,
  Sky Pirates, Hồn Việt and Mythical; Voltkit Sky Pirates and Epic on Low.
- `sheets/before-fight-beats-1.jpg`, `-2.jpg`: one row a skin, five beats:
  idle, walk, Skill 1, the ultimate going off, the motif 0.6 s later.
- `sheets/before-shop-1.jpg`, `-2.jpg`: the fitting room, one row an action
  (entrance, victory; the Mythical also its ultimate), five frames each.
- `clips/before/<skin>-fight.mp4` (all eleven, plus the Tidefin set and
  `voltkit-sky-pirates-fight-low.mp4`), `clips/before/<skin>-shop.mp4`
  (Epic, Sky Pirates, Hồn Việt, Alma Mexicana, Mythical).

### What the pictures show

- **Shop and Lobby: a Legendary reads as special.** Its entrance and victory
  in the fitting room are as big as the Mythical's (anchor and chest, drum,
  papel picado…), and its gold aura is clear on the dark stage. The Epic
  has only the stage's tier glow. The Lobby draws the same preview
  (`lobby-screen.ts` mounts `mountShopPreview(…, "lobby")`, idle, ambient
  on); not filmed separately.
- **At fight size, idle: the aura is faint, and on warm champions it is
  lost.** Every fighter on the court stands in a ring of its champion's own
  colour (`arena-scene.ts`, 72 px wide, 0.55 alpha). Legendary gold
  (`#ffbf3c`, hue 40°) is within 25° of the hue of 7 of the 18 champions
  (Voltkit 45°, Coilemur 45°, Terradon 35°, Sunbara 35°, Wombolder 31°,
  Pyranda 24°, Cindrake 15°): on those the gold rim sits on a gold ring of
  about its size, and an Epic and a Legendary Voltkit look alike at a glance
  (`before-idle-voltkit.jpg`). On Tidefin (teal) the gold rim reads
  clearly. What tells them apart is the small turning marks and the comet.
- **Skills and basic attacks: a Legendary equals an Epic.** Voltkit's Skill
  1 is the same lightning in every skin, only its colour changes (gold for
  the Epic and most Legendaries, violet for the Mythical): `beats` column 3.
  The Mythical is no different here either.
- **Ultimate:** the champion's motif does appear (pink ring for Wa, teal for
  Arirang, a gold wheel for Hua Yun…), but the ultimate's own white flash
  covers the fighter for its first frames (column 4) and then the motif is
  a small mark at the head (column 5). It reads when you know to look.
- **Low:** the compact aura's rim and one comet still show; no idle
  particles, as designed.
- **Does any Legendary effect equal an Epic's?** Yes: the skill and hit
  effects (colour only) and the knockout poof. Everything else a Legendary
  has, an Epic does not.

## 3. Proposal

Each piece is above Epic (which only recolours) and below Mythical (which
keeps its Awakening, rune circle, seal, gate and signature strike). Content
comes from one table by collection (`LEGEND_TOUCH` in
`skins/legend-touch.ts`), no branch for one champion.

| #   | Piece                                  | What it does                                                                                                                          | Cost                                                                                                     | Low / Reduce motion                             |
| --- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| A   | Cast flourish (prototyped)             | Skills 1–3 throw a fan of the collection's particles out of the fighter's front                                                       | 6 rig particles a cast (3 without the ambient budget); no Graphics calls of its own                      | 3 particles on Low; none (rig draws no effects) |
| B   | Hit sparks (prototyped)                | Its hits throw 6 streaks in the collection's two colours over the skill's own hit, through the effects engine (`fx.burst`, `spark`)   | 6 particles a hit; sparks are Graphics lines, no glow sprite: glow and smoke cover unchanged             | None (`fx.lavish` is false)                     |
| C   | A rim that reads (prototyped)          | An ink edge under the gold rim, the rim a little thicker and brighter, the collection marks 3.4 instead of 2.6                        | Full: +1 call (pool, ink, rim…); compact and rim modes: the ink takes the pool's call, so the same count | Compact: ink and rim, no pool                   |
| D   | Ultimate in the Shop (prototyped)      | The fitting room's Ultimate button for Legendaries too, so a buyer sees the champion's motif                                          | None in a fight                                                                                          | As the Mythical's button                        |
| E   | Living props (not prototyped)          | One idle loop on the costume's own prop or headwear: the pirate flag or plume waving, the lantern flame flickering, the torch burning | Drawn on the rig's layers within the idle budget (≤ 20 compact, ≤ 40 full)                               | Still on Low? owner's call                      |
| F   | Motif after the flash (not prototyped) | Hold the motif back ~0.25 s, until the ultimate's flash has passed, so it is seen                                                     | None                                                                                                     | –                                               |

Per collection, A and B (from the table):

| Collection      | Cast particle      | Colours                      | Hit sparks                 |
| --------------- | ------------------ | ---------------------------- | -------------------------- |
| Nova Vanguard   | light streaks      | the suit's own two           | the skill colour and white |
| Sky Pirates     | doubloons          | gold                         | gold and pale gold         |
| Hồn Việt        | mai and đào petals | yellow and coral             | yellow and coral           |
| Stars & Stripes | stars              | red, blue, white             | red and blue               |
| Sun Dynasty     | gold sand          | gold and lapis               | gold and lapis             |
| Wa no Kokoro    | sakura petals      | pink and white               | pink and gold              |
| Arirang         | obang ribbons      | blue, red, yellow, white     | blue and red               |
| Hua Yun         | firecracker paper  | red and gold                 | red and gold               |
| Alma Mexicana   | papel picado       | pink, marigold, teal, violet | pink and marigold          |

### Prototype clips (after)

Recorded on the branch with the prototype, the same way as the "before"
clips (Voltkit in every collection, plus Tidefin in Sky Pirates).

- `sheets/after-rim-before-after.jpg` (C): idle at fight size, each
  collection before (upper row) and after (lower row), plus Tidefin and
  Low. The ink edge keeps the Legendary rim apart from Voltkit's own gold
  ring; the marks read as marks. This is the clearest gain of the four.
- `sheets/after-cast-flourish.jpg` (A): Skill 1, frames 0.07 s apart (Alma
  Mexicana, Hồn Việt, Sky Pirates). Papel picado, petals and doubloons
  show at the fighter's front once the bolt fades (last two columns).
  Readable zoomed; at phone size it is a small sprinkle. A first version at
  2.2 px was invisible behind the bolt; the clips use the second (3.4 px,
  0.85 s).
- `sheets/after-hit-before-after.jpg` (B): the same hit before (upper) and
  after (lower). **Honestly, hard to tell apart**: the skill's own hit
  sparks are bigger and the six streaks blend in, even after a second
  version (motes at 1.4–2.2 px vanished on the wooden court). If the owner
  wants a hit touch, it needs the collection's own shape (a coin, a petal,
  a star) drawn by the effects engine, a new particle kind; not built here.
- `sheets/after-shop-ultimate.jpg` (D): the fitting room with the new
  Ultimate button, one row an action (entrance, victory, ultimate). The
  champion's motif (Voltkit's storm compass, its Ông Sao star, its rocket)
  plays in the third row.
- Clips: `clips/after/<skin>-fight.mp4` (Sky Pirates, Hồn Việt, Alma
  Mexicana and Tidefin Sky Pirates with A and B at their second version;
  the other six collections with C and the first A and B),
  `clips/after/voltkit-sky-pirates-fight-low.mp4`,
  `clips/after/<skin>-shop.mp4` (D).

**Recommendation:** C and D now (clear gain, no cost in a fight); A at the
prototype's size if the owner likes the sprinkle; B only as themed shapes
(a new particle kind), or dropped; E (living props) as the next real step
up, one collection at a time, since that is what the owner described.

## 4. Budgets and what was checked

Checked:

- **Call budgets** (`tests/unit/epic-signature-fx.test.ts`, 20 tests, all
  pass on the prototype): idle at most 20 Graphics calls compact and 40
  full. The ink edge took one call; in compact and rim modes it takes the
  pool's call (the pool now draws only in full), so compact stays within 20. A first try that added it on top failed at 21 (`voltkit-sky-pirates`).
- **The prototype's own test** (`tests/unit/legend-touch.test.ts`, 4
  tests): every Legendary collection has a touch and no other tier does; a
  cast throws 6 particles with the ambient budget and 3 without; an Epic's
  cast throws nothing; hit sparks only when the effects engine is lavish
  (not on Low, not with Reduce motion) and only for a Legendary.
- **All unit tests:** 444 files, 5,024 passed, 1 skipped.
- **Visual:** `match-nothing-loads.spec.ts` and `fitting-room.spec.ts`, 48
  passed. The prototype makes no texture or file: the cast uses the rig's
  existing particles, the hit `fx.burst` sparks (Graphics lines, no glow
  sprite). Note that `match-nothing-loads` dresses fighters in raid Skins,
  not Shop skins, so it does not reach a Legendary's paths; that they load
  nothing is from reading the code, not from a run.
- **Typecheck:** clean.
- **Low and Reduce motion:** A throws 3 particles on Low; B is off on Low
  and Reduce motion (`fx.lavish`); with Reduce motion the rig draws no skin
  effects at all (unchanged). Low clip: `clips/after/voltkit-sky-pirates-fight-low.mp4`.

Not checked:

- **`effect-budget.spec.ts` was not run on the prototype**: it measures
  each champion's kit without a skin, so it cannot see A or B. B adds 6
  effects-engine particles a hit (life 0.3–0.5 s), no glow and no smoke
  cover; the heaviest kit peaks at about 218 particles against a limit of 450. A build PR would add a skinned run to that spec.
- Real phones; frame rates (this container draws on the CPU).
- The Lobby was not filmed: it draws the same preview as the fitting room's
  idle (read in `lobby-screen.ts`).
- Champions other than Voltkit and Tidefin; courts other than the duel's
  wooden court (a dark court would show B better and C less).
- Six languages and Poster rules for the Ultimate button: it is the
  Mythical's existing button (same label, `t("fighters.when.ultimate")`),
  now also shown for Legendaries; screenshots at 667×375 and the other
  sizes were not taken.

## 5. Tools

- `scripts/legendary-fx/fight.spec.ts`: a fighter in a skin at fight size
  (`LOOKS=<skin ids>`, `GRAPHICS`, `MOTION=reduced`, `STAGE`, `OUT`).
- `scripts/legendary-fx/shop.spec.ts`: the fitting room's entrance and
  victory (and ultimate: a Mythical, or a Legendary with `ULT=1` on the
  prototype).

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  LOOKS=voltkit-hero-squad,voltkit-sky-pirates OUT=/tmp/fx \
  npx playwright test --config scripts/legendary-fx/playwright.config.ts \
  scripts/legendary-fx/fight.spec.ts --trace off --workers=2
```
