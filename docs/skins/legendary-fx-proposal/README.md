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

**Đề xuất (prototype vòng 2, có clip ở cỡ điện thoại 667×375 và 844×390):**

- **Tung skill ra "đồ" của bộ sưu tập** (skill 1–3): một vòng cung đồ vật
  bay ra từ tướng, mỗi món khoảng 10 px, rõ ở cỡ trận: đồng xu vàng (Cướp
  biển), hoa mai/đào (Hồn Việt), cánh hoa anh đào (Wa), sao (Stars &
  Stripes), dải obang (Arirang), giấy pháo (Hua Yun), papel picado (Alma
  Mexicana), cát vàng (Sun Dynasty), mảnh giáp sáng (Nova). 7 món; đồ họa
  Low 3 món; Giảm chuyển động: không có.
- **Trúng đòn cũng bắn ra vài món đó** (5 món, chỉ ở High/Medium).
- **Viền vàng có nét mực** cho dễ thấy trên tướng màu ấm.
- **Nút Ultimate trong Shop cho Legendary**, để xem motif riêng của tướng.
- **Motif ult hiện ra sau chớp sáng** (trễ 0,35 giây) thay vì bị che; ở cỡ
  trận vẫn còn nhỏ.
- **Đạo cụ chuyển động:** lồng đèn ông sao của Voltkit (Hồn Việt) có ngọn
  nến lập lòe. Cờ buồm của Astrabun (Cướp biển) đã thử nhưng bỏ: hình vẽ
  đè lệch khỏi cánh buồm khi tay cử động và lá cờ đè lên mặt. Muốn làm cờ
  bay thật thì phải dựng thành một bộ phận riêng của rig (như đồ của pet).

**Đo hiệu năng:** 4 tướng Legendary cùng tung skill (free-for-all, High):
thời gian khung hình ngang main (trong độ dao động giữa các lần chạy),
không tạo thêm texture nào; riêng phần cập nhật cảnh ở p95 nhích lên khoảng
1 ms. Ngân sách hiệu ứng: số hạt cao nhất 326/450, không thêm glow hay khói.
Cần thử trên một máy Android cũ trước khi làm thật.

Vẫn **trên Epic** (Epic chỉ đổi màu skill) và **dưới Mythical** (Mythical có
Awakening 3 cấp, vòng rune, ấn rune sau lưng, cổng ra sân, đòn ult riêng).
Không đổi trang phục. Chưa mở PR: chờ anh duyệt.

**Cần anh:** chọn phần nào làm, và có muốn làm cờ/đạo cụ chuyển động thật
(phần việc lớn hơn) không.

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

## 3. Proposal (pass 2)

Each piece sits above Epic (which only recolours) and below Mythical (which
keeps its Awakening, rune circle, seal, gate and signature strike). Content
comes from one table by collection (`LEGEND_TOUCH` in
`skins/legend-touch.ts`), never a branch for one champion. Pass 1 (rig
particles and plain sparks, section 6) was too faint to sell a 5,500-coin
skin; pass 2 is sized for a 667×375 phone.

| #   | Piece                                    | What it does                                                                                                                                                                                         | Low / Reduce motion                         |
| --- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| A   | Cast: themed pieces                      | Skills 1–3 throw an arc of the collection's own pieces out of the caster toward its aim, through the effects engine (`fx.burst`, kind `token`), about 10 world px each, out in about 300 ms, gone by 0.8 s | 3 pieces on Low; none with Reduce motion   |
| B   | Hit: themed pieces                       | Its hits throw 5 of the same pieces where they land                                                                                                                                                   | None on Low or with Reduce motion (`fx.lavish`) |
| C   | A rim that reads                         | An ink edge under the gold rim, the rim a little thicker, the collection marks 3.4 instead of 2.6 (unchanged from pass 1)                                                                            | Compact: ink and rim, no pool               |
| D   | Ultimate in the Shop                     | The fitting room's Ultimate button for Legendaries too, so a buyer sees the champion's motif                                                                                                         | As the Mythical's button                     |
| E   | Living prop (one of two built)           | An idle loop over the costume's own prop at the rig's live joint: the Đèn Ông Sao lantern's candle flickers. The Moonsail Bosun's flag was tried and left out (below)                                 | Off on Low (no ambient budget)              |
| F   | Motif after the flash                    | On an ultimate the champion's own motif comes out 350 ms later, once the ultimate moment's flash (180–220 ms) and the caster's burst have passed                                                     | As before                                   |

The pieces (`battle/fx-tokens.ts`), drawn as Graphics geometry on the engine's
normal-blend layer, with a thin ink edge so a light piece reads on a light
court; flat pieces tumble (their width follows the spin):

| Collection      | Piece                       | Colours                      |
| --------------- | --------------------------- | ---------------------------- |
| Nova Vanguard   | hex plates of armour light  | the skin's skill colour, white |
| Sky Pirates     | doubloons                   | gold                         |
| Hồn Việt        | mai and đào blossoms        | yellow and pink              |
| Stars & Stripes | stars                       | red, blue, white             |
| Sun Dynasty     | sand glints                 | gold and lapis               |
| Wa no Kokoro    | sakura petals               | pink and pale pink           |
| Arirang         | obang ribbons               | blue, red, yellow, white     |
| Hua Yun         | firecracker paper           | red and gold                 |
| Alma Mexicana   | papel picado                | pink, marigold, teal, violet |

**Graphics or a baked atlas?** LEAD asked for an atlas drawn once behind
the loading screen, or Graphics if it measures no worse than main. The
prototype draws Graphics: it makes no texture at all (textures in the
four-fighter run: 691 on main and 691 on the branch), adds no glow or
smoke cover, and the frame numbers below are within run-to-run noise. Its
one measurable cost is a little more scene-update time at the 95th
percentile (section 4), the CPU cost LEAD warned of. A build PR should
measure it on a real older Android phone (`?perf=1`) and bake the pieces
if it shows there.

### What the clips show

Before (main, f5cee3c) and after (this branch), Voltkit and Astrabun in
Sky Pirates, Hồn Việt and Wa no Kokoro, idle, walk, dash, attack, a skill
and the ultimate at a training dummy on the duel's wooden court, High
graphics.

- `clips/pass2/{before,after}-844/<skin>.mp4`: the whole screen, 844×390
  (encoded at 844 px wide).
- `clips/pass2/{before,after}-667/<skin>.mp4`: the whole screen, 667×375
  (encoded at the phone's 2× pixels, 1334×750).
- `clips/pass2/zoom3x/<skin>-{before,after}.mp4`: the skinned fighter's
  box at 3× its size on screen (844×390).
- `sheets/pass2-zoom3x-voltkit.jpg`, `-astrabun.jpg`: the 3× sheet, before
  and after rows, five beats (idle, the skill's cast, 0.2 s later, the
  ultimate going off, 0.7 s later).
- `clips/pass2/shop/<skin>-shop.mp4`, `sheets/pass2-shop-ultimate.jpg`:
  the fitting room with the Ultimate button (D), one row an action
  (entrance, victory, ultimate).
- `sheets/pass2-lantern.jpg`: the Đèn Ông Sao lantern in the fitting room,
  five frames 0.1 s apart (E).

Read:

- **A reads at battle size now.** Voltkit's doubloons, mai and đào
  blossoms and sakura petals are clear in the 3× sheet and visible as
  coloured pieces at 667×375. Astrabun casts Mochi Pound (its Skill 2) in
  these clips (`SKILL=1`): its Skill 1 is a blink that leaves the zoomed
  box. Next to Mochi Pound's big mallet the pieces read less strongly
  than on Voltkit's bolt (`pass2-zoom3x-astrabun.jpg`).
- **B** shows as a small spray of the same pieces over the skill's own
  hit; it reads best on a skill whose own hit is small.
- **F**: the motif now appears after the flash rather than under it, but
  at battle size it is still a small mark at the head. Making it larger
  (it is drawn at 1.35× the rig's unit) is the next step if the owner
  wants it to carry more weight; not done here.
- **E**: the lantern's candle flickers and its warm core wavers (in the
  Shop; at battle size it is a few pixels). The Moonsail Bosun's flag and
  sail ripple were drawn the same way, over the prop at the mallet's art
  spot, and **left out**: as the paw moved the overlay drifted off the sail
  and its pennant crossed the face. A moving held prop needs its own rig
  part, as the pets' moving pieces have; that is a build task, not an
  overlay.

## 4. Measured (pass 2)

Run alone, one at a time, on this container (CPU rendering: compare runs,
not phone frame rates).

**`battle-performance.spec.ts`, pvp4** (four fighters in free-for-all, all
casting on the same ticks), High, every fighter in its Hồn Việt Legendary
(`PERF_SKIN=hon-viet`, added to the spec), main against the branch, two
runs each:

| Run      | Scene update mean / p95 (ms) | Frame step mean / p95 (ms) | Frame interval p50 / p95 (ms) | Script (ms) | Textures |
| -------- | ---------------------------- | -------------------------- | ----------------------------- | ----------- | -------- |
| main 1   | 2.69 / 3.9                   | 9.11 / 13.8                | 111.1 / 158.3                 | 795         | 691      |
| main 2   | 2.65 / 4.3                   | 8.73 / 12.5                | 98.4 / 162.2                  | 776         | 691      |
| branch 1 | 2.69 / 4.8                   | 8.91 / 12.4                | 105.2 / 153.0                 | 809         | 691      |
| branch 2 | 2.85 / 5.2                   | 9.37 / 13.4                | 120.6 / 170.5                 | 830         | 691      |

Frame step and frame interval overlap between main and the branch. Scene
update's p95 is higher on both branch runs (4.8 and 5.2 against 3.9 and
4.3 ms), script time a few percent: a small CPU cost, within noise for two
runs each but in one direction.

**`effect-budget.spec.ts`** with `EFFECT_BUDGET_MEASURE=1`, each champion
casting its four skills and ultimate at High, without a skin and in its
Hồn Việt Legendary (`EFFECT_BUDGET_SKIN=hon-viet`, added to the spec), on
the branch:

| | Glow cover (max) | Smoke cover (max) | Particles (max) |
| --- | --- | --- | --- |
| Limit | 0.6 | 1.0 | 450 |
| No skin | 0.41 | 0.47 | 300 (Pyranda) |
| Hồn Việt | 0.46 | 0.50 | 326 (Pyranda) |

Particles rose by up to 26 per champion's heaviest frame (Pyranda 300 →
326, Lumoth 70 → 92), well under 450. The tokens draw no glow or smoke:
the glow and smoke differences (both up and down, by champion) are the
spec's own run-to-run spread, which it puts at up to 40% of a cast's peak.

Also checked:

- `tests/unit/legend-touch.test.ts` (5 tests): every Legendary collection
  has a touch and no other tier; a cast throws 7 at High and Medium, 3 on
  Low, none with Reduce motion, none for an Epic or a Mythical; hit pieces
  only when lavish; every token draws in at most 4 shapes with finite
  numbers at any spin; the lantern's idle frame stays within 40 calls (full)
  and 20 (compact) in all four facings.
- `tests/unit/epic-signature-fx.test.ts` (20 tests): budgets unchanged; the
  ultimate test now checks the motif waits 350 ms and is gone by 2.25 s.
- `match-nothing-loads.spec.ts`: see section 6 (pass 1 run); pass 2 makes
  no texture or file by construction (Graphics only), and the texture count
  above is unchanged.

- All unit tests on pass 2: 444 files, 5,024 passed, 1 skipped, after
  one fix: the first run failed `file-size-cap.test.ts` ("adds no flat
  files to apps/client/src") because the token drawing sat at
  `apps/client/src/fx-tokens.ts`; it moved to `battle/fx-tokens.ts` (a
  pure move) and that test passes. Typecheck clean.
- `match-nothing-loads.spec.ts` and `fitting-room.spec.ts` on pass 2: 48
  passed (run before the move above, same code).

Not checked:

- A real older Android phone (the CPU cost above is the open question).
- Courts other than the duel's wooden court.
- Champions other than Voltkit and Astrabun for pass 2 (pass 1 also had
  Tidefin).
- The Ultimate button's screenshots at 667×375 and the other sizes, and
  its six languages (it is the Mythical's existing button and label).
- The Lobby (not filmed; it draws the fitting room's idle preview).

## 5. Tools

- `scripts/legendary-fx/fight.spec.ts`: a fighter in a skin at fight size
  (`LOOKS=<skin ids>`, `WIDTH`/`HEIGHT`, `GRAPHICS`, `MOTION=reduced`,
  `STAGE`, `SKILL`, `OUT`).
- `scripts/legendary-fx/shop.spec.ts`: the fitting room's entrance and
  victory (and ultimate: a Mythical, or a Legendary with `ULT=1` on the
  prototype).
- `EFFECT_BUDGET_SKIN=<collection>` (effect-budget) and
  `PERF_SKIN=<collection>` (battle-performance): every caster wears its
  skin of that collection.

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  LOOKS=voltkit-hero-squad,voltkit-sky-pirates OUT=/tmp/fx \
  npx playwright test --config scripts/legendary-fx/playwright.config.ts \
  scripts/legendary-fx/fight.spec.ts --trace off --workers=2
```

## 6. Pass 1 (kept for the record)

Pass 1 drew the cast as rig particles (2.2, then 3.4 px) and the hit as
plain sparks. LEAD's review: too faint to sell the skin. Its sheets and
clips: `sheets/pass1-after-*.jpg`, `clips/pass1-after/`. What it found
still holds for C (the rim) and D (the Shop button). Its checks: all unit
tests passed (444 files, 5,024 tests, 1 skipped), `match-nothing-loads` and
`fitting-room` 48 passed, the ink edge fitting the 20-call compact budget
by taking the pool's call.
