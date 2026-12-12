# Goldmend: the second Mythical set (proposal, 12 Dec 2026)

> **Tóm tắt cho chủ game.** Bộ Mythical thứ hai tên **Goldmend**: mỗi tướng
> khoác giáp **sứ trắng bị nứt rồi hàn lại bằng vàng**, tướng **giữ màu riêng**
> dưới lớp men sứ, ánh sáng nguyên tố của tướng toả ra qua từng vết nứt, một **vầng hào quang** mang hình nguyên tố
> lơ lửng trên đầu. Ngược hẳn Void Knight (thép đen, rune, vương miện lưỡi
> kiếm). Đủ **18 tướng**, làm theo 3 đợt 6 tướng. **Cách sở hữu:** dùng chính
> Void Shards của tướng đó, **300 mảnh, 0 xu**, người chơi **chọn mở bộ nào
> trước**; mở xong một bộ thì tướng **tiếp tục gom mảnh** cho bộ còn lại (hiện
> giờ tướng ngừng gom sau khi mở Mythical). Không tiền thật, không rơi ngẫu
> nhiên. Có cả hai bộ của một tướng thì nhận danh hiệu **Twice Mythic**.
> Hình phác thảo đầu tiên (3 tướng, trước/nghiêng/sau, 3 giai đoạn):
> [first-pass.webp](first-pass.webp). Cần chủ game trả lời: xem "Needs the
> owner" ở cuối.

![First pass: Voltkit, Terradon and Duskveil, next to their Void Knight](first-pass.webp)

## 1. The theme

**"The Void cracked them. Gold mended them."** The Void Knights are what the
dark made of each champion. Goldmend is the same champion after: armour of
glazed porcelain over its own colours, cracked in battle and mended, its
element's light pouring out through every seam, and the element's halo floating over its head.
Mending broken porcelain with gold is a craft, not anyone's property; the set
borrows the idea, not a look, and no piece is a figure of any culture (that is
what the Heritage Legendaries are).

|                      | Void Knight (now)                                                                        | Goldmend (new)                                                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Material             | Black steel                                                                              | The champion's own colours under a porcelain glaze, white porcelain armour                                                    |
| Light                | Runes etched in the champion's colour                                                    | The element's light in gold-mended cracks                                                                                     |
| Head                 | A crown of blades, horns, an eclipse                                                     | The element's halo at the crown, in perspective: its far half behind the head, its near half in front                         |
| Stage I to III       | I: crest and gorget. II: spiked pauldrons and a tattered cape. III: a fan of rune swords | Feathered angel wings that grow: folded (I), half spread (II), fully spread with lit primaries and a second halo ring (III)   |
| At rest              | Black smoke curling off, a rune circle (II), a seal and orbiting shards (III)            | Motes of the element's light rising (I), a ring of gold on the floor (II), porcelain shards orbiting and catching light (III) |
| Entrance             | A void gate opens and seals                                                              | Porcelain shards fly in and assemble into the champion, its seams flash, the halo drops into place with a chime ring          |
| Victory              | A rune sword falls and plants itself                                                     | The halo lifts, spins and flares; gold flakes fall like petals                                                                |
| Ultimate (Stage III) | The crest's strike (sword, bolts, black fire...)                                         | The element's strike (table below)                                                                                            |

How it stays apart from what exists:

- **Not Void Knight:** light against dark, soft plates against blades, rising
  light against curling smoke, assembling against a gate.
- **Not a Legendary:** a Legendary is a costume of a figure, edged in gold,
  with a gold clasp and a two-tone body. Goldmend is armour with no figure;
  its garment edge glows in the **element's** light (gold bevel inside), its
  clasp is a porcelain heart seal round the element's gem, and its tier marks
  stay the Mythical ones (prismatic rings, Awakening). Gold sits only in the
  mending, so it never reads as a Legendary rim.
- **Not Astral Court or Galaxy:** no stars, no velvet.
- **Name:** "Ascendant" was the first idea, but the Spire's evolved bosses are
  already "Ascendant Cragmuff": one name, one thing. "Goldmend" is used
  nowhere in the code or the six languages (checked). Stage III is "Radiant"
  for the same reason.

### Every champion's element shows

- **The halo is the element:** one shape per element, so each pair of
  champions shares it: Electric a ring of bolts, Fire tongues of flame, Water
  a curling tide, Aura prism facets, Light long rays, Psychic an orbit with a
  bead, Earth floating chunks of lit stone, Shadow crescent moons, Nature a
  leaf wreath.
- **The seams glow in the element's colour**, the same colour the UI gives
  that element (`--el-*` in `tokens.css`), kept in one table
  (`ELEMENT_LIGHT`, `goldmend-look.ts`; Earth's tan is lifted a step so it
  reads as light). A unit test will hold the two together.
- **The champion keeps its own colours**, lifted under a porcelain glaze
  (`GLAZE_MIX`), never erased: its markings, face, eyes and glows stay its
  own (the palette's `dark`, `accent` and `glow` are untouched, because
  champions draw anatomy with them: Duskveil's face, Terradon's shell moss).
  The **armour carries the element**: the seams, the garment's edge and the
  halo. So 18 champions never read as one white set.
- **The seams are lit cracks with dark edges**, so they read at battle size on
  any body. Where a champion's colour is its element's (Voltkit's yellow fur,
  Electric's yellow), the element reads mostly through the halo's bolts.
- **The ultimate is the element's strike**, drawn by element (9 kinds, shared
  by each element's two champions, as the Void Knights share theirs by crest).

### The 18 pieces

All share the kit: porcelain body with the `kintsugi` pattern, the cuirass
(`garment`, back through `backUnder`, so the back is the same garment), the
heart seal, the element's halo at the crown and the angel wings. Each adds its own signature piece:

| Champion  | Element  | Name             | Signature piece (headwear, prop)                                                                                 | Halo     | Ultimate strike                                                   |
| --------- | -------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------- |
| Voltkit   | Electric | Thunderglaze     | Porcelain ear guards; its tail tip a gold-mended bolt charm                                                      | Bolts    | The halo of bolts swells and six bolts strike the ground round it |
| Coilemur  | Electric | Arcglaze         | Porcelain coil spools on the ears; gilded tail rings                                                             | Bolts    | Bolts arc between six porcelain pylons that rise round it         |
| Cindrake  | Fire     | Kilnheart        | Its flame crest glazed at the edges, kiln-fired porcelain horn caps                                              | Flames   | A ring of fire petals bursts up and folds into its halo           |
| Pyranda   | Fire     | Emberkiln        | Its chestnut re-forged as a little glazed ember kiln (`heldOff`)                                                 | Flames   | An ember fountain pours out of the kiln                           |
| Tidefin   | Water    | Celadon Tide     | Sea-green glaze; its fin-blade re-forged in porcelain with a gold seam (`heldOff`)                               | Tide     | A glazed wave rolls out in a ring                                 |
| Glacelle  | Water    | Frostglaze       | Glazed frills with ice-blue seams; drawn `solid`                                                                 | Tide     | The wave freezes into a ring of porcelain ice                     |
| Auralynx  | Aura     | Prism Reliquary  | Its forehead gem set in a gold reliquary; porcelain crystal ear tips (back pieces go on `backpiece`, never spin) | Prism    | Hex prism panels unfold round it and flash                        |
| Halcyra   | Aura     | Halo Herald      | Porcelain crest plumes; its beak styled for the figure (`halcyra-beaks`)                                         | Prism    | Prism panels fan out like a tail                                  |
| Lumoth    | Light    | Lumen Relic      | Antennae tipped with porcelain lamp beads; its own wings mended                                                  | Rays     | A column of light with a sunburst                                 |
| Sunbara   | Light    | Dawnglaze        | Its yuzu a porcelain sun orb with gold rays (animated crest: on the `hat` layer)                                 | Rays     | A sunburst rises from the orb                                     |
| Mystowl   | Psychic  | Oracle Porcelain | Porcelain ear tufts edged in gold; a gilded eye sigil on the chest                                               | Orbit    | An eye sigil opens over it and blinks light out                   |
| Astrabun  | Psychic  | Starlit Relic    | Its mallet re-forged in porcelain with a star inlay (`weapon`, `malletHead`)                                     | Orbit    | Rings of light orbit out from the mallet's strike                 |
| Terradon  | Earth    | Mended Mountain  | Its sapling fired in porcelain with a lit bud; the halo threaded on it                                           | Stones   | Porcelain monoliths rise in a ring                                |
| Wombolder | Earth    | Bedrock Relic    | A porcelain brow plate; its back boulder glazed and mended                                                       | Stones   | The ground cracks gold and monoliths rise                         |
| Duskveil  | Shadow   | Crescent Vessel  | Its hood glazed like a vase's neck, the halo round the tip; its lantern a porcelain moon lantern (its glow kept) | Crescent | A crescent sweeps round it, leaving a ring of night light         |
| Shadopus  | Shadow   | Inkglaze         | Its dome glazed, violet ink in the seams, gilded tentacle tips                                                   | Crescent | Ink-dark eclipse ring with a gold corona                          |
| Pangrove  | Nature   | Bloomglaze       | Its leaf crown as porcelain leaves with gold veins                                                               | Wreath   | A porcelain lotus blooms on the ground                            |
| Mossloth  | Nature   | Lotus Relic      | Its moss a porcelain cushion with a lotus bud (measured from `skullTop`: its anchor sits low)                    | Wreath   | Lotus petals open round it                                        |

Silhouette at battle size: the champion in its own glazed colours, in white
armour with lit cracks, a halo at its crown and porcelain angel wings that
grow with each stage. Void Knights read black and spiked,
Legendaries read by costume and gold rim; Goldmend reads by its halo and
wings.

### Awakening stages

The same rule as the Void Knights, so players learn it once (the database
already counts it for any owned Mythical: `arena_skin_progress`, `arena_awakening`):

| Stage        | Earned by                        | Looks                                                                                       |
| ------------ | -------------------------------- | ------------------------------------------------------------------------------------------- |
| I, Cracked   | Unlocking it                     | Cuirass, heart seal, halo, folded wings; light motes rise at rest                           |
| II, Mended   | 25 wins wearing it (PvP counts)  | Wings half spread; a gold ring on the floor                                                 |
| III, Radiant | 75 wins and a Peril 3 raid clear | Wings fully spread, primaries lit, a second halo ring, orbiting shards; its ultimate strike |

Entrance and victory play at every stage; the ultimate's strike from Stage III,
as now.

### Draft 3 (12 Dec): angel wings, a halo in perspective

The owner on draft 2: "chưa giống thiên thần, đôi cánh quá xấu. vầng hào
quang trên đầu cho theo perspective ... chưa đủ đẹp và thuyết phục như bộ
cũ". Close-ups: [wings-closeup.webp](wings-closeup.webp) (every stage, three
views, battle size beside each) and [halo-closeup.webp](halo-closeup.webp).

- **Wings** (`goldmend-wings.ts`) are built the way a bird's wing is: a top
  edge arching from the shoulder blade out to the tip, and three rows of
  feathers hanging from it, the primaries making the point, then the
  secondaries and the coverts over their roots. Each is a feather shape
  (narrow at the quill, widest past halfway, a soft point) in porcelain
  glaze, with an ink outline, a quill, a gold rim and one lit crack running
  across the rows. They grow with the stages (folded, half spread, fully
  spread with lit primaries), behind the body from the front and in profile
  as every back piece is, and over the back from behind. Two drafts were
  thrown away on the way: a radial fan read as a peacock or a lion's mane,
  and rounded strips read as organ pipes.
- **Halo** (`goldmend-halo.ts`) sits at the crown, seen from a little above.
  Its far half is on the `earFar` layer, which every view draws before the
  head, so the head and the ears hide it where they are in front; its near
  half crosses in front of the top of the head, above the brow. Duskveil's
  hood tip and Terradon's sapling rise through it. The circlet is gone: the
  halo is the head piece now.
- **Room for the wings in play.** The rig draws each part from a crop box,
  and the back layer's (x 12 to 188 on screen) cut the first spread wings
  off in the clips. A Goldmend's back layer now crops a wider box
  (`GOLDMEND_BOUNDS` in `animation/assets.ts`, about x −48 to 248), only for
  Goldmend looks: one wider wings texture per Goldmend fighter, to measure
  in the build (`match-nothing-loads`, the battle performance specs).
  `tests/unit/goldmend-art.test.ts` holds the halo and the wings inside the
  rig's crops in every view and stage (it fails on the first wings), and
  every view and stage to well-formed SVG.

**What makes the Void Knights convincing, and how Goldmend matches it:**

| Void Knight                                                                 | Goldmend                                                                                                             |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| One bold head silhouette that reads at battle size (a crown of blades)      | The element's halo at the crown, with the element's marks on it                                                      |
| Strong contrast: black steel against glowing runes                          | Ink outlines and dark-edged lit cracks on light porcelain, and gold edges (contrast by line, since the set is light) |
| One material everywhere (steel plates, gorget, cape, swords)                | One material everywhere: porcelain mended with gold on the cuirass, the feathers and the halo's bevel                |
| The silhouette grows with each stage (pauldrons and cape, then a sword fan) | The wings grow with each stage (folded, half spread, grand), and the halo doubles                                    |
| A signature effect per piece (gate, planted sword, crest strike)            | Shards assembling, the halo flaring, the element's strike                                                            |

### Effects (drawn and filmed for Voltkit, Terradon, Duskveil)

Clips, at a close size and at battle size (the same frames at half size, the
fighter about 65 px tall as on an 844×390 court), 30 frames a second of game
time, in `docs/goldmend/fx/` (`<champion>-goldmend-<moment>.mp4` and
`…-battle.mp4`), with a still strip of each in `<champion>-moments.webp`
(rows: entrance, victory, Stage III idle, ultimate):

| Moment                 | What plays                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| At rest                | Stage I: motes of the element's light rise off the cracks. Stage II: a ring of gold on the floor with the element's light in its studs, turning. Stage III: four porcelain shards orbit at chest height, in front and behind; the worn halo has its second ring                                                                         |
| Entrance (every stage) | Eight shards fly in and fit onto the body; the seams flash in the element's light with one shock ring across the floor; light comes down into the halo the fighter wears, narrows onto it, and the halo chimes (a ring of light widening off it)                                                                                        |
| Victory (every stage)  | The worn halo flares: a glow behind the head, rays fanning off the ring, its light lifting off in two rings that rise and widen; gold flakes fall behind the fighter                                                                                                                                                                    |
| Ultimate (Stage III)   | A flash of the element on the floor, then the element's strike: Electric six bolts round the fighter one after another; Earth six porcelain monoliths rise in a ring, cracked with light, with gold cracks running out; Shadow a crescent sweeps once round on the floor leaving a ring of night light, an eclipse with a corona behind |

Rules they follow:

- **Where they draw.** Skin effects draw on the fighter rig's two layers
  (`g` in front, `under` behind), through the same context the Void
  Knights' moments use (`skin-fx.ts`), in their own file (`goldmend-fx.ts`),
  never over the face. The effects engine (`fx-engine.ts`, `fx.lavish`,
  `fx.essential`) is the skills' path: `effect-rules.test.ts` holds the
  `skill-fx-*` and boss attack files to it, and no skin effect is drawn
  there (checked). The same split exists in the rig's terms: the core of
  each moment (the shards, the flash, the strike) draws on every level;
  particles (motes, flakes, sparks, pebbles) only within the ambient budget
  (`ctx.ambient`: one or two fighters, none on Low), as Void Knights do. No
  new scene objects.
- **The halo they light is the one it wears.** The moments find the worn
  halo through the rig's `mount` (`haloAnchor` in `modern-goldmend.ts`), so
  there is never a second halo on screen.
- **Cost, measured.** `effect-budget.spec` (`EFFECT_BUDGET_MEASURE=1`)
  measures the skills' engine only, so it cannot see skin effects. Measured
  instead as the skin budget tests do (`skin-effects-budget.test.ts`): draw
  calls on the two layers per frame and particles a second, with the
  ambient budget on, next to the same champion's Void Knight:

| Moment (Stage III) | Goldmend draw calls, peak / mean | Void Knight peak / mean | Goldmend particles/s | Void Knight particles/s |
| ------------------ | -------------------------------- | ----------------------- | -------------------- | ----------------------- |
| Idle               | 196 / 196                        | 232 / 232               | 5–9                  | 13–18                   |
| Entrance           | 268 / 234                        | 250 / 246               | 10–14                | 44–54                   |
| Victory            | 256 / 247                        | 248 / 244               | 18–23                | 25–30                   |
| Ultimate, Voltkit  | 294 / 273                        | 392 / 346               | 14                   | 36                      |
| Ultimate, Terradon | 362 / 353                        | 420 / 374               | 15                   | 37                      |
| Ultimate, Duskveil | 372 / 354                        | 394 / 354               | 3                    | 27                      |

Every peak is within 8% of its Void Knight's (the entrance, +7%), every mean at or under it,
and the particles are 2 to 5 times fewer. Most draw calls are the line
segments of the floor rings, which are cheap. Raw numbers (one run;
particle counts vary a little between runs, they are random):
`fx/budget.txt`. The first version's ultimates were up to 13% over and
its entrance 43% over; a duplicate gold ring was dropped and the entrance's
floor ring became one shock particle, as the Void Knights' gate does.

- Still to run in the build: `battle-style-budget.spec`,
  `match-nothing-loads.spec` (the stage pieces are baked into the rig's
  textures behind the loading screen, as the Void Knights' are) and a
  look at Low and Reduce motion.
- No court ambience, no sound bed (CLAUDE.md).

## 2. How players own it

### What the data says (production, read only, aggregates, admins excluded)

Checked today:

- **Real players with a Mythical: 1** (unlocked with shards; most shards real
  players hold came from converted Trial wins); no Awakening win on it yet.
- **Void Shards since they launched (2 Dec):** 142 shards from play across all
  real players (PvP 42, bounty 10, mastery 90), plus 2,700 from converted
  Trial wins. **No raid by a real player since 1 Dec**, so the main shard
  source has given none.
- **Players:** 3 in matches in the last 7 days, 13 in the last 28; 72 PvP and
  109 bot matches in 28 days; 37 raid runs in 28 days, the last with a real
  player on 1 Dec;
  Spire: 25 floor claims, best floor 9.
- 2 champions of real players are past 150 shards; none at 300.

So a second Mythical will not change anyone's pace this month; it is a
long-term goal and, today, a **choice** for the two players nearest 300.

### Options weighed

| Option                                                           | For                                                                                                                                   | Against                                                                                                                                           | Verdict             |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **A. Same shards, free choice; keep collecting after the first** | One currency, one rule, already understood; the player picks the look they love; veterans get a second goal per champion (600 shards) | None found; old apps show nothing new                                                                                                             | **Recommended**     |
| B. Must own the Void Knight first                                | Rewards veterans                                                                                                                      | Hides it from every player but one today; turns a new look into a wait                                                                            | Rejected            |
| C. Another currency (Spire depth, raid stars)                    | Variety                                                                                                                               | A second wallet and rule to learn; raids have given no shards since 2 Dec, the best Spire floor is 9; the Spire already rewards depth with titles | Rejected            |
| D. A higher price (450)                                          | Feels more exclusive                                                                                                                  | Makes the choice lopsided; nothing in the data asks for it                                                                                        | Not now; re-measure |

### The rule (option A)

- Each champion has **two Mythicals**: its Void Knight and its Goldmend. Each
  unlocks with **300 of that champion's Void Shards, 0 coins**.
- A champion **collects shards while it has a Mythical you don't own**; the
  bar still stops at 300 (no banking 600), and after an unlock it starts
  again from what is left. Owning both stops it, as owning one does today.
- Sources, numbers and daily caps **unchanged** (`MYTHIC_SHARDS`,
  `arena_mythic_shard_rule`): raids 6/8/10 by stars (+2 in a party), 2 for a
  minute-long try, PvP 3/1, Spire 2 (8 on a boss floor) once per floor;
  50 a day from raids, 15 from PvP, 30 Golden Hour, 15 bounty.
- **Something only it gives:** owning both Mythicals of any one champion
  earns the title **Twice Mythic**, once per account. It is Legendary, not
  Mythical: time earns it, not skill or the hardest fights (title-tier.ts,
  owner, 28 Nov).
- **No real money, no loot boxes:** shards are fixed amounts shown on screen;
  nothing here is sold. (Selling shards for money would be a loot-box and
  real-money question for the owner: not proposed.)

### Rewards checklist (CLAUDE.md), with numbers

**Hours.** From the pace table in docs/mythic-shards.md (§3) and match
lengths checked today (raid fights median about 90 s; a PvP match about 3 min
with pick and results, docs/pvp-rewards.md):

| Player                                         | Shards a day | One Mythical | Both, one champion | Focused time for one                                                   |
| ---------------------------------------------- | -----------: | ------------ | ------------------ | ---------------------------------------------------------------------- |
| Heavy (raid and PvP to the caps)               |           65 | ~5 days      | ~10 days           | ~40 min a day (6 raid clears ≈ 15 min, 7–8 matches ≈ 22 min): **~3 h** |
| Regular (3 clears of a 2★ boss, a few matches) |        24–30 | 10–12 days   | 20–24 days         | ~5–6 h                                                                 |
| Light                                          |          ~10 | ~1 month     | ~2 months          | —                                                                      |

Real players are well below "light" today (above), so for now it is months.

**What the same time pays.** Shards come on top of coins, not instead: a
heavy day's 40 minutes also pays about 470 coins (5 paid raid clears × 60 +
the daily first clear 50 + 8 matches at half wins: 4 × 20 + 4 × 10), so the
~5 days to a Mythical also pay ~2,350 coins. A Legendary costs 5,500 coins,
about 11 regular days (docs/economy-review.md §4): a Mythical lands at a
Legendary's pace for the same player, with no coins spent, and only with
the champion you play.

**Who gets it.** With today's few players: the two champions past 150
shards could reach their first Mythical; nobody is near both. Free choice
means a new player's first Mythical can be either look.

**Farming.** Nothing new to farm: every source and cap stays as it is, and
the caps are per account per day, not per champion. Two accounts trading
PvP wins still get at most 15 (+30 in Golden Hour) a day each; bots give
none; the Spire pays once per floor; mastery once per tier. The only change
is that shards stay useful after the first unlock, which also means fewer
mastery shards turn into 5-coin refunds.

**What a new player sees.** Shop → Mythic Hall: two cards per champion, the
Void Knight and the Goldmend, each "◆ 40/300"; one bar per champion with
"Unlock either Mythical". After an unlock, the other card shows the bar
again from what is left. The Shard guide adds one line: "Keep collecting
after your first Mythical: every champion has two."

## 3. Data and database changes

All server-authoritative; migrations safe to run twice
(`scripts/check-migrations.mjs`), each shipped with the code that needs it.

1. **Ownership migration** (`…_two_mythicals_per_champion.sql`), with PR 1:
   - `arena_grant_shards`: today it picks the champion's Mythical with
     `order by id limit 1` and gives nothing once that one is owned. New:
     give nothing only when the champion has **no active Mythical you don't
     own**. Everything else (receipts, caps, the 300 ceiling) as is.
     `create or replace`, so it runs twice safely. Until a Goldmend is
     active it behaves exactly as now.
   - The **Twice Mythic** title row (insert … on conflict do nothing) and
     its grant inside `arena_buy_item` after a Mythical unlock when the
     player owns both of that champion's (redefined from its latest
     version, in `20261202090000_rewards_shards_golden_streaks.sql`).
   - Unchanged and already right for two: `arena_buy_item`'s shard payment
     (any champion Mythical), the ledger's unique key (`ref` is the item, so
     two unlocks never collide), `arena_economy`'s Awakening (every owned
     Mythical), `arena_skin_progress` (every owned skin).
2. **Items:** each art batch adds its six `arena_shop_items` rows (kind
   `champion`, rarity `mythical`, collection `goldmend`) in its own migration,
   active, with on conflict update; `packages/shared/src/shop.ts` gains the
   six skins in the same PR (the catalog test keeps the two equal).
3. **Shared:** `Collection` gains `goldmend`; `GOLDMEND_NAMES`; the Shop's
   "14 per champion" becomes 15 as batches land.
4. **Client:** the places that assume one Mythical per champion
   (`fitting-room-view.ts` `.find(…mythical)`, the Mythic Hall cards and
   count "of 18", `accounts.ts`'s ready-to-unlock check, `roster-view.ts`,
   `loading-preview.ts`) take a list.
5. **Older apps:** their catalog has no Goldmend, so they show nothing new
   and cannot buy one; once a champion's Void Knight is owned they hide its
   shards, as now. Not checked on a real older build.

Tests: `tests/integration/mythic-shards.test.ts` (a champion keeps collecting
after its Void Knight while its Goldmend is active and stops when both are
owned; either unlocks at 300; the bar caps at 300; the title once; the admin
path), `tests/unit/mythic-shards.test.ts` (Shop and toasts), the catalog and
skin-art tests, and `tests/visual/mythic-shards.spec.ts` for the Hall.

## 4. Build plan (phase 2, after the owner's go)

| PR  | What                                                                                                                                                             | Lane                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1   | Ownership: the migration, shared types, the client's list of Mythicals, the Hall's two cards, the title, six languages, docs (mythic-shards.md)                  | FULL (migration, shared rules)                   |
| 2   | Kit and batch 1: Voltkit, Terradon, Duskveil, Tidefin, Pyranda, Auralynx (the special cases first: held pieces, the spinning ring); entrance, victory, ultimates | FULL (shared catalog, migration, battle effects) |
| 3   | Batch 2: Cindrake, Coilemur, Glacelle, Halcyra, Lumoth, Mystowl                                                                                                  | FULL                                             |
| 4   | Batch 3: Sunbara, Astrabun, Wombolder, Shadopus, Pangrove, Mossloth; README pictures; fashion-collections.md                                                     | FULL                                             |

Each art PR: all three views at every stage on contact sheets,
`costume-fit.spec` (hats and eyes), `effect-budget`, `match-nothing-loads`,
`battle-style-budget`, line weights through `OUTLINE_WEIGHT` (no factor baked
in), names and flavour in six languages, Shop and fitting room screenshots at
667×375, 844×390, 852×393 and desktop with a Design check (the Hall's cards
take `--r-mythic`, the unlock button gold, no new hex). No hub file
(main.ts, server.ts, simulation.ts, the shared index.ts) is expected.

## 5. What the first pass is, and is not

The sheet above is drawn by the real renderer (`creatureSvg` with the skin,
front, side and back, battle size in each corner) from first-pass code on
this branch: `skins/goldmend-look.ts` (data), `skins/modern-goldmend.ts`
(costume and stage pieces), `skins/goldmend-art.ts` (skin data), the
`kintsugi` pattern in `skin-art.ts`, and the sheet script
`scripts/skins/mythic-proposal-sheet.ts`. Not done yet: the signature
pieces, the other 15 champions, the effects for the other six elements, the costume-fit and budget
specs, the Shop. Unit tests on this branch: 4,936 pass, 2 fail as
expected for a first pass (`skin-art.test.ts`: art only for catalog skins;
`lume-layers.test.ts`: every champion of a collection has its design, and
only 3 of 18 exist); PR 2 adds the skins to the catalog. Not merged; this branch is the
proposal.

## Owner's answers so far

- 12 Dec: **ownership option A approved**, with **about 10 days a Mythical for
  a regular player** (PR #1214: the pace and the two-Mythicals rule).
- 12 Dec: **the name Goldmend, the 18 names and the Twice Mythic title kept.**
- 12 Dec: **the art not yet approved** (draft 2): not angelic enough, the
  wings too ugly, the halo not in perspective. Draft 3 above answers it.

## Needs the owner

1. **Draft 3's look:** the angel wings and the halo in perspective. Go, or
   adjust?
