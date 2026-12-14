# Skill sounds: a sound for every skill (proposal)

Owner, 14 Dec: "m có thể thiết kế lại âm thanh đặc biệt của từng skill của
mỗi tướng lúc bấm xài không". This is the proposal: what plays today, a
design for all 18 champions, and three champions drafted in full to listen
to. **Nothing here plays in the game yet**; the build waits for the owner's
yes.

> **Built (14 Dec):** the owner approved, and every champion now has its own
> sounds: `apps/client/src/skill-sounds/`, described in
> [docs/audio/skill-sounds.md](../skill-sounds.md) (on main once its PR merges).
> This folder is the data branch's listening set, never merged: `new/` and
> `old/` hold all 90 skills' final and shared-recipe sounds, `clips/` all 18
> champions, `metrics.json` the final measurements. The tables below are the
> proposal as written.

## Tóm tắt cho anh/chị (tiếng Việt)

- **Hiện tại:** âm thanh skill không phải file ghi âm, mà được máy tổng hợp
  (Web Audio) theo công thức: **nguyên tố** quyết định chất âm (Điện xẹt,
  Lửa phừng, Nước bóp bụp...), **loại skill** quyết định "cử chỉ" (bắn,
  chém, tia, vùng, lướt, buff). Nên hai tướng cùng nguyên tố nghe gần như
  giống nhau, và nhiều skill trong cùng một tướng cũng giống nhau:
  - 33 / 90 skill dùng chung một "khuôn" âm với skill khác (chỉ khác cao độ
    vài nốt). Ví dụ Static Lance (Voltkit) và Magnet Lash (Coilemur).
  - 17 / 18 tướng có ít nhất hai skill nghe như nhau. Pyranda: Chestnut
    Mortar, Hot Coals và Ember Curtain là **cùng một âm y hệt**. Glacelle:
    Black Ice và Frost Bloom y hệt, và cả bộ nghe như nước "bụp bụp" chứ
    không phải băng.
- **Đề xuất:** mỗi tướng có một "bản sắc âm thanh" riêng (theo con vật,
  nguyên tố, tính cách: dễ thương, nảy, Gen Z, không chói tai) và một
  **motif** 2 nốt riêng; mỗi skill có âm riêng kể đúng việc nó làm (ném
  vòng cầu thì có tiếng huýt rơi, dựng tường lửa thì "phừng" lên, đóng băng
  thì có tiếng nứt kính). Ultimate to hơn, dài hơn, có motif.
- **Vẫn tổng hợp bằng code của game** (cùng hệ thống công thức hiện tại):
  không file âm thanh, không tải gì, không giải mã, không tốn bộ nhớ thêm,
  không công cụ trả phí, không bản quyền bên ngoài. Tướng mới chưa có âm
  riêng vẫn dùng âm tự động như bây giờ.
- **Đã làm thử 3 tướng** (Voltkit, Pyranda, Glacelle, đủ 5 skill mỗi tướng):
  file WAV cũ/mới và video từng tướng tung đủ skill, nghe âm cũ rồi âm mới.
  Độ to đã đo và chỉnh để bằng mức hiện tại (±0,1 dB), không bị vỡ tiếng
  khi 4 người cùng tung chiêu.
- **Nghe thử trên điện thoại:** https://claude.ai/artifact/YJE3JSY5GTmqdqkjDXMHYe
  (video tung chiêu + nút Cũ/Mới cho từng chiêu).
- **Cần anh/chị:** nghe thử và cho biết: (1) có thích hướng này không, (2)
  tướng nào nghe chưa hợp. Nếu OK, em làm 15 tướng còn lại theo đợt 3 tướng.

## How skill sounds work today

Skill sounds are synthesized, not recorded (`apps/client/src/sfx.ts`,
[docs/music.md](../../music.md) "Sound effects"): a recipe is up to eight
short layers, each a tone or filtered noise with a pitch and filter sweep,
played with Web Audio at the moment of the cast. No audio files.

Every skill's recipe is built from the shared data
(`apps/client/src/sfx-recipes.ts` `castRecipe`), from four things only:

| Input   | Gives                            | From                                                                             |
| ------- | -------------------------------- | -------------------------------------------------------------------------------- |
| Element | the timbre (9 palettes)          | `ability.element`                                                                |
| Kind    | the gesture (7)                  | `ability.kind` → `KIND_GESTURES` (shot, volley, strike, beam, field, move, self) |
| Slot    | the size: basic, skill, ultimate | its place in the kit                                                             |
| Voice   | ±4 semitones                     | the champion's health (sturdier sounds lower)                                    |

Your own cast plays on the key press (`battle-sounds.ts` `ownCastCall`),
others' at 42% panned to their side. Later pulses of a skill (`burst`
events) play a short element shot. Hits are a separate recipe.

### What that means, measured (`scripts/skill-sfx/render.spec.ts`)

- **90 skills, 72 distinct sound shapes.** 33 skills share their shape
  (same element, gesture and slot) with another skill, differing only by a
  couple of semitones of voice:

  | Shared shape           | Skills                                                                  |
  | ---------------------- | ----------------------------------------------------------------------- |
  | Electric shot, skill   | Voltkit Static Lance, Coilemur Magnet Lash                              |
  | Fire field, skill      | Cindrake Heat Cracks, Pyranda Chestnut Mortar, Hot Coals, Ember Curtain |
  | Water shot, basic      | Tidefin Tide Needle, Glacelle Rime Shard                                |
  | Water field, ultimate  | Tidefin Riptide Wave, Glacelle Whiteout                                 |
  | Water field, skill     | Glacelle Black Ice, Frost Bloom                                         |
  | Aura shot, skill       | Auralynx Prism Shot, Halcyra Pinning Quill                              |
  | Aura self, skill       | Auralynx Facet Guard, Halcyra Halcyon Rewind                            |
  | Light shot, basic      | Lumoth Glint, Sunbara Sunseed                                           |
  | Light field, skill     | Lumoth Eyespot Flash, Sunbara Warm Spring, Daybreak                     |
  | Earth strike, basic    | Terradon Boulder Swipe, Wombolder Rump Bump                             |
  | Earth move, skill      | Terradon Shell Ricochet, Wombolder Burrow Rush                          |
  | Earth self, skill      | Terradon Shell Up, Wombolder Grudge Thump                               |
  | Shadow shot, skill     | Duskveil Shade Crawl, Shadopus Ink Jet                                  |
  | Nature move, skill     | Pangrove Tunnel, Mossloth Lazy Swap                                     |
  | Nature field, ultimate | Pangrove Leaf Storm, Mossloth Overgrowth                                |

- **Identical within one champion:** Pyranda's three skills are one recipe
  (exactly, byte for byte), as are Glacelle's Black Ice and Frost Bloom,
  and Sunbara's Warm Spring and Daybreak. 17 of 18 champions (all but
  Tidefin) have two or more skills of one gesture, which differ only in
  size (a basic and a skill, or a skill and the ultimate): Shadopus's
  Tentacle Lash, Ink Strike and Kraken Grasp are one strike at three sizes.
- **Sounds that tell the wrong thing:** Glacelle is ice but sounds like
  Water's bloops; Terradon's ultimate (Mountain Wake) is a buff's sparkle;
  Chestnut Mortar (a lob over walls) is a ground field.
- **Loudness today** (loudest 50 ms through a phone speaker's range, as
  docs/music.md measures): basics −23 to −15.8 dB (median −19.2), skills
  −18.7 to −9.7 (median −14.6), ultimates −15 to −7.8 (median −10.4). So
  basic −4.6 dB and ultimate +4.2 dB from a skill, as documented, but a
  9 dB spread among skills (Ink Cloud −9.7, Glacelle's fields −17.9).

Every skill's sound today, rendered: [old/](old/) (one WAV per skill,
`<champion>-<slot>-<ability>.wav`, 90 files).

## The design

### Principles

1. **One identity per champion**, from its animal, element and personality:
   a palette of sounds and a **two-note motif** heard in its key skills and
   ultimate, so a player can tell who cast what with eyes closed.
2. **One sound per skill, telling what it does**: a lob arcs (a falling
   whistle), a dash rushes (a rising whoosh), a shield closes (a bright
   lock), a field lingers (a sound that holds), a freeze cracks. Two skills
   of one champion never share a sound.
3. **Ultimates are the event**: longer (up to 1.4 s), a wind-up then a
   payoff, the motif on top, +4 dB over a skill.
4. **Cute, punchy, never harsh**: short attacks, no long buzz above 4 kHz,
   low thuds start high and drop fast (a phone plays the start), nothing
   sour except Shadow's playful spookiness.
5. **The mix stays clear**: loudness matched per slot (basic −4.6 dB,
   skill 0, ultimate +4.2 dB, each within ±1 dB), peaks within today's,
   the brightest part of each sound in its own band so four casts at once
   still read, and today's rules kept (others' casts 42%, 14 voices, the
   effects bus and its limiter).

### Where the sounds come from

Synthesized by the game's own recipe system (`sfx.ts`), like today: each
drafted sound is a plain `SfxRecipe` of at most 8 layers and 1.6 s, built
with five small instruments (`scripts/skill-sfx/instruments.ts`: tone,
noise, ping, glass, thump, crack). No engine change was needed for the
three drafts. **No samples, no outside source, no paid or AI tool**: all of
it is our code, owned by the project, under the repo's own terms. (A later
option, if the owner wants a richer, recorded texture: commissioned or
CC0 samples; that is an outside source and goes to LEAD first. Not
proposed now.)

### Cost: download, decode, memory

- **Download and decode: none.** Recipes are code; there is no file to
  fetch or decode, so nothing changes for the loading screen or
  `match-nothing-loads.spec.ts` (it counts audio decoded in a fight: still
  zero).
- **Per cast:** the drafts make 11–27 Web Audio nodes (today 8–30), freed
  when the sound ends; the voice limit (14 at once) is unchanged.
- **Pre-baking instead** (render every cast to a buffer behind the loading
  screen) was measured: all 90 casts render offline in 0.78 s on this
  container's CPU and would hold 10.9 MB of float audio. Not worth it:
  live synthesis already loads nothing. Proposed: keep playing live.

### Every champion's identity

The three drafted are in bold; the others are the plan for the build.

| Champion     | Element, animal         | Identity                                              | Motif                         | Skills, one line each                                                                                                                                                                                   |
| ------------ | ----------------------- | ----------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Voltkit**  | Electric, sugar glider  | Bright, zippy chirps and static                       | rising 4th "bip-bip"          | Spark Dart _tsip_; Static Lance _TZEW!_ + lock; Lightning Rod rod _clink_ + line hum; Static Glide _pop!_ + _wheee_; Thunderstorm charge-up + thunder crack + boom                                      |
| Cindrake     | Fire, magma newt        | Small but spicy: sizzles, hot _fssh_, lava _blorp_    | "ta-DA" (5th up)              | Cinder Snap a hot snap; Crest Flare a flaring _FWASH_; Magma Leap rising roar + lava splat; Heat Cracks crackle spreading; Sunfire Pillar a rising, holding pillar roar                                 |
| Tidefin      | Water, axolotl          | Bubbly, slippery, fast                                | quick "bloop-bloop" up        | Tide Needle a tiny squirt; Gill Siphon a slurping draw; River Dash a splashy swoosh; Tide Double a bubbly _pop-pop_; Riptide Wave a swelling wave crash                                                 |
| Auralynx     | Aura, crystal lynx monk | Calm, struck crystal, a gong                          | low 5th gong                  | Prism Jab crystal knock; Prism Shot a ringing bolt; Shatter Paw a heavy crystal smash; Facet Guard a bright _shing_ lock; Crystal Cage crystals growing shut                                            |
| Lumoth       | Light, moth             | Soft fluff and glitter                                | twinkle 3rd                   | Glint a twinkle; Wing Dust fluttery sparkles; Eyespot Flash a flash _pwing_; Kindle warm swelling hum; Radiant Flare rising glow and burst                                                              |
| Mystowl      | Psychic, three-eyed owl | Slow, heavy, wise; a _hoo_                            | low "hoo-hoo"                 | Mind Dart a soft warble; Third-Eye Ray a held eerie tone; Hush a whoosh to silence; Wing Cloak wings folding; Mind Maze a swirling chord                                                                |
| Terradon     | Earth, sleepy tortoise  | Big, slow, sleepy; a yawn                             | low drum "bom-bom"            | Boulder Swipe a rocky thud; Shell Ricochet shell _tok-tok_ off walls; Shell Up a snug _clunk_; Aftershock a rumble; Mountain Wake a mountain waking: rumble rising to a roar (no longer a buff sparkle) |
| Duskveil     | Shadow, lantern wisp    | Spooky but sweet: lantern creak, a giggle-like warble | "oo-OO" (minor)               | Lantern Wisp a ghostly puff; Shade Crawl a sliding hiss; Ghostfire flickering *fff*s; Haunted Lantern lantern creak + hum; Wraith Hunt a rising ghostly wail                                            |
| Coilemur     | Electric, lemur         | Magnetic, clingy: hum, _clank_, _zzzrrt_              | falling 4th                   | Coil Swipe a buzzy swipe; Magnet Lash a magnetic _zhoop_ (unlike Voltkit's lance); Static Clamp a metal _clank_; Live Wire a tense buzzing tether; Electromagnet a deep pulling hum                     |
| **Pyranda**  | Fire, red panda         | Warm artillery: *pomf*s, popcorn pops, crackle        | falling whistle               | Ember Lob soft _fwump_; Chestnut Mortar _THOOMP_ + arcing whistle; Hot Coals toss + popcorn pops + sizzle; Ember Curtain _FWOOM_ wall; Chestnut Storm loading + three *pomf*s + roar                    |
| **Glacelle** | Water (ice), sea angel  | Glassy, crystalline, a cold breath                    | falling minor 3rd "ting-ting" | Rime Shard a crystal _tink_; Black Ice crack + creak + glassy slide; Frost Bloom shimmer growing then a freezing crack; Frost Breath a long cold breath; Whiteout freeze crack + blizzard howl + motif  |
| Halcyra      | Aura, kingfisher        | Precise, sharp, a bird's _kee_                        | high "kee-kee"                | Aura Quill a thin _whip_; Pinning Quill a _thwack_ pin; Focus Shot a narrowing charge tone; Halcyon Rewind a reversed shimmer; Skyline Lance a long charge + piercing release                           |
| Sunbara      | Light, capybara         | Chill, warm, cosy                                     | major 3rd up, soft            | Sunseed a warm pop; Yuzu Toss a juicy _boing_; Warm Spring a bubbling warm spring; Daybreak a dawn swell (unlike Warm Spring); Sunlink a warm linking chord                                             |
| Astrabun     | Psychic, moon rabbit    | Bouncy, mochi *boing*s, a mallet _bonk_               | octave "boing"                | Mallet Bop a _bonk_; Moon Hop a spacey _boing_; Mochi Pound a squishy pound; Sticky Mochi a sticky _splat_; Full Moon a big moon-drop _BOINNG_                                                          |
| Wombolder    | Earth, wombat           | Stubborn, digging, rump _bump_                        | two thumps                    | Rump Bump a rump _bump_; Burrow Rush digging rush; Bush Boomerang a whirring throw; Grudge Thump a grumpy stomp; Landslide a rolling avalanche                                                          |
| Shadopus     | Shadow, octopus         | Squishy ink, sneaky                                   | slide down                    | Tentacle Lash a wet _thwap_; Ink Jet an inky squirt; Ink Strike a sneaky stab; Ink Cloud an ink _poof_; Kraken Grasp a big squelchy grab and hurl                                                       |
| Pangrove     | Nature, pangolin        | Leafy scales, rustle, roll                            | wooden knock 4th              | Scale Swipe a leafy swipe; Tongue Grapple a _thwip_ + yank; Scale Shrapnel scales flung; Tunnel dig down; Leaf Storm a whirling leaf cyclone                                                            |
| Mossloth     | Nature, sloth           | Slooow, sleepy, a yawn and a tick-tock                | slow 3rd down                 | Seed Spit a lazy _ptoo_; Seedling a sprouting _pop_; Sloth Time a slowing tick-tock; Lazy Swap a lazy _swoop_; Overgrowth a garden swelling                                                             |

Same-element pairs are kept apart on purpose: Voltkit chirps high and
bright, Coilemur hums and clanks low; Tidefin bubbles, Glacelle rings like
glass; Terradon is slow and huge, Wombolder thumpy and stubborn.

## Drafted: Voltkit, Pyranda, Glacelle

Recipes: `scripts/skill-sfx/draft-sounds.ts`. Loudness through a phone's
range, its gap to the slot's median today, and length and nodes against
today's sound of the same skill:

| Champion | Skill (slot)         | New sound                                  | Loud (dB), vs target | Today (dB) | Peak (dBFS) new / today | Length (s) new / today | Nodes new / today |
| -------- | -------------------- | ------------------------------------------ | -------------------- | ---------- | ----------------------- | ---------------------- | ----------------- |
| Voltkit  | Spark Dart (basic)   | tiny _tsip_ + crackle                      | −19.1, +0.1          | −18.8      | −6.2 / −8.6             | 0.09 / 0.15            | 11 / 14           |
| Voltkit  | Static Lance         | _TZEW!_ then the motif as it locks         | −14.5, +0.1          | −14.3      | −3.1 / −4.7             | 0.37 / 0.19            | 19 / 14           |
| Voltkit  | Lightning Rod        | rod _clink_, then the line hums            | −14.6, 0.0           | −10.4      | −2.9 / −7.4             | 0.55 / 0.57            | 19 / 14           |
| Voltkit  | Static Glide         | _pop!_ then a rising _wheee_               | −14.6, 0.0           | −15.6      | −2.0 / −11.0            | 0.54 / 0.42            | 17 / 18           |
| Voltkit  | Thunderstorm (ult)   | static charges, thunder crack, boom, motif | −10.5, −0.1          | −10.7      | +2.0 / −1.3             | 1.34 / 0.63            | 27 / 30           |
| Pyranda  | Ember Lob (basic)    | soft _fwump_ + crackle                     | −19.2, 0.0           | −22.4      | −9.0 / −7.6             | 0.11 / 0.15            | 11 / 12           |
| Pyranda  | Chestnut Mortar      | _THOOMP_, then a falling whistle           | −14.6, 0.0           | −16.3      | −2.1 / −4.2             | 0.46 / 0.57            | 16 / 12           |
| Pyranda  | Hot Coals            | toss, popcorn pops, sizzle                 | −14.7, −0.1          | −16.1      | −1.4 / −4.6             | 0.48 / 0.57            | 17 / 12           |
| Pyranda  | Ember Curtain        | _FWOOM_: a flame wall rises and holds      | −14.5, +0.1          | −16.0      | −3.4 / −4.3             | 0.55 / 0.57            | 18 / 12           |
| Pyranda  | Chestnut Storm (ult) | loading, three *pomf*s, whistles, roar     | −10.4, 0.0           | −14.1      | −2.4 / −0.4             | 1.18 / 0.63            | 23 / 28           |
| Glacelle | Rime Shard (basic)   | crystal _tink_                             | −19.2, 0.0           | −15.8      | −5.1 / −7.9             | 0.12 / 0.15            | 11 / 10           |
| Glacelle | Black Ice            | crack, creak, glassy slide down            | −14.6, 0.0           | −17.8      | −2.5 / −8.3             | 0.45 / 0.57            | 16 / 10           |
| Glacelle | Frost Bloom          | shimmer grows, freezing crack + motif      | −14.6, 0.0           | −17.9      | −1.4 / −8.4             | 0.91 / 0.57            | 23 / 10           |
| Glacelle | Frost Breath         | long cold breath, faint whistle            | −14.6, 0.0           | −14.6      | −3.9 / −4.7             | 0.45 / 0.17            | 16 / 10           |
| Glacelle | Whiteout (ult)       | freeze crack, blizzard howl, motif         | −10.4, 0.0           | −15.0      | +0.2 / −3.4             | 1.30 / 1.10            | 24 / 14           |

Targets (today's medians): basic −19.2, skill −14.6, ultimate −10.4 dB.
Peaks are before the effects bus (×0.52) and its −10 dB limiter; today's
ultimates reach +3.0 dBFS there, the drafts at most +2.0.

**Four casts at once** (Voltkit's Static Lance as yours, Chestnut Storm,
Whiteout and Hot Coals as others' at 42%, panned, within 0.12 s, default
effects 60%): before the limiter it peaks at −2.2 dBFS (today −2.1), so
nothing clips; after the bus, −8.0 dBFS (today −6.4) at the same loudness
(−20.2 dB, today −20.1). Listen: [mix-old.wav](mix-old.wav),
[mix-new.wav](mix-new.wav).

Spectrograms, today (left) and drafted (right), 100 Hz–12 kHz over 1.4 s:
[spectrograms.png](spectrograms.png). Pyranda's three skills, one blob
today, are three shapes now.

## Files

| File                                                   | What                                                                                                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [new/](new/)                                           | the 15 drafted sounds, one WAV each (mono 48 kHz, as played at 100% effects)                                                                  |
| [old/](old/)                                           | today's sound of every skill (90 WAVs)                                                                                                        |
| [mix-old.wav](mix-old.wav), [mix-new.wav](mix-new.wav) | four casts at once                                                                                                                            |
| [clips/](clips/)                                       | `<champion>-old.mp4` and `-new.mp4`: the champion casting basic, skills 1–3 and the ultimate, each with its cast sound at its frame (844×390) |
| [metrics.json](metrics.json)                           | every measurement above                                                                                                                       |
| [spectrograms.png](spectrograms.png)                   | old and new, side by side                                                                                                                     |
| `scripts/skill-sfx/`                                   | the drafts (`draft-sounds.ts`, `instruments.ts`), the renderer (`render.spec.ts`) and the clip muxer (`clips.ts`)                             |

Re-render:

```bash
OUT=/tmp/skill-sfx PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  npx playwright test --config scripts/skill-sfx/playwright.config.ts render.spec.ts --trace off
CHAMPIONS=voltkit SEQUENCE=basic,0,1,2,ult OUT=/tmp/clips PW_CHROMIUM=... \
  npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
CLIPS=/tmp/clips SFX=/tmp/skill-sfx npx tsx scripts/skill-sfx/clips.ts voltkit
```

A note for whoever measures: a fresh `DynamicsCompressorNode` in Chromium
holds the first ~0.3 s down (up to 16 dB on a short cast), so the renderer
starts casts after a 1 s lead-in, as the game's bus has been running all
session.

## The build, if approved

1. Move the recipes into the client as data: `apps/client/src/skill-sounds/`,
   one file per champion, keyed by ability id, the instruments beside them.
   `castRecipeOf` takes a champion's sheet first and falls back to today's
   element × gesture recipe, so a new champion still sounds right on day
   one. No branches per champion.
2. Tests: every sheet's ids are real skills; every recipe passes
   `playable()`; no two skills of one champion share a recipe; loudness per
   slot within ±1 dB of the target (rendered in the existing sfx audio test).
3. The other 15 champions in five batches of three, each batch rendered,
   measured and listened to before the next; docs/music.md updated.
4. Later, separately: each skill's impact and pulse sounds (`burst` events:
   Thunderstorm's bolts, Frost Bloom's freeze when it lands, Mortar's
   landing), which today play a generic element shot.

## What was checked, what was not

Checked: the inventory from the code on main (f5cee3c); every sound
rendered by the game's own `playRecipe` in Chromium and measured
(loudness, peak, length, nodes); the drafts pass the recipe limits of
`tests/unit/sfx.test.ts` (8 layers, 1.6 s, gain ≤ 4, levels ≤ 1, pitches in
range); the four-at-once mix; the spectrograms looked at.

**Not checked:** listened to by ear (this container has no speakers: the
owner's ears decide); on a real phone's speaker; in a live match with hits,
music and dashes under the casts (the clips carry cast sounds only); other
browsers' (Safari's) compressor.
