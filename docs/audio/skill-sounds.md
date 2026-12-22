# Skill sounds: every champion its own

Owner, 14 Dec: "m có thể thiết kế lại âm thanh đặc biệt của từng skill của
mỗi tướng lúc bấm xài không"; approved the same night ("duyệt âm thanh
skill nha"). Every skill of every champion now has its own cast sound.
How effects play in general: [docs/music.md](../music.md), "Sound effects".

## Before

Every skill's sound was built from four things: its element (the timbre),
its kind (one of seven gestures), its slot and the champion's health (a
pitch shift). So the 90 skills had 72 distinct sound shapes; 33 shared
theirs with another skill (Voltkit's Static Lance and Coilemur's Magnet
Lash). Pyranda's three skills were byte for byte one sound, as were
Glacelle's Black Ice and Frost Bloom and Sunbara's Warm Spring and
Daybreak. 17 of 18 champions had skills that only differed in size.
Glacelle (ice) bloop-bloped like Water; Terradon's ultimate was a buff's
sparkle.

## Now

`apps/client/src/skill-sounds/`: one sheet per champion, one recipe per
ability id, built from a few instruments (`instruments.ts`). Each is a
plain `SfxRecipe` played live by `playRecipe` (`sfx.ts`): synthesized, no
files, nothing to fetch or decode, within the engine's limits (8 layers,
1.6 s). `castRecipeOf` plays the champion's own sound and falls back to
the shared element × kind recipe for a skill without one, so a new
champion still sounds right on day one.

Each champion has an identity from its animal, element and personality,
and a two-note motif heard in its key skills and ultimate. Each skill's
sound says what it does: a lob whistles as it arcs, a wall of fire rises
and holds, a freeze cracks, a dash rushes. The comment on each recipe says
what it is.

| Champion  | Identity                                       | Motif                           |
| --------- | ---------------------------------------------- | ------------------------------- |
| Voltkit   | Bright, zippy chirps and static                | rising fourth "bip-bip"         |
| Cindrake  | Hot snaps, flaring "fwash", lava "blorp"       | rising fifth "ta-DA"            |
| Tidefin   | Squirts, splashes, bubbles                     | two bubbles up                  |
| Auralynx  | Struck crystal and a temple gong               | a gong's fifth                  |
| Lumoth    | Wing flutter and glitter                       | twinkling major third           |
| Mystowl   | Eerie held tones, warbles, an owl's "hoo"      | two hoots down                  |
| Terradon  | Rocky thuds, shell knocks, a yawn              | low drum "bom-bom"              |
| Duskveil  | Ghostly puffs, lantern creak, a wail           | ghost's "oo-OO"                 |
| Coilemur  | Magnetic hum, metal "clank", a "zhoop" pull    | falling fourth, buzzed          |
| Pyranda   | Mortar "pomf"s, popcorn pops, crackle          | a falling whistle               |
| Glacelle  | Glass, ice cracks, a cold breath               | falling minor third "ting-ting" |
| Halcyra   | Whistling quills, a narrowing charge, a pierce | kingfisher's "kee-kee"          |
| Sunbara   | Warm pops, a bubbling spring, a dawn swell     | soft major third up             |
| Astrabun  | Mallet "bonk", squishy mochi, spacey "boing"   | octave "boing"                  |
| Wombolder | Rump "bump", digging, a grumpy stomp           | two knocks "dun-dun"            |
| Shadopus  | Wet "thwap", inky squirts, squelch             | a slide down                    |
| Pangrove  | Leafy rustle, wood-block scales, digging       | two wood-block knocks           |
| Mossloth  | A lazy "ptoo", sprouts, a slowing tick-tock    | slow third down                 |

## Sounds in parts (a pilot, 22 Dec)

Owner, 22 Dec: every skill's sound should fit it, "including how long the
skill lasts and how many times it fires in one use". What each skill does,
from the simulation: [skill-timing.md](skill-timing.md). Voltkit, Pyranda
and Mossloth have the new sounds (the owner approved them on 22 Dec); the
other 15 keep the synthesized casts above until theirs are made and heard.

A skill has only the parts it needs (`apps/client/src/skill-audio/kit.ts`):

- **wind-up**: the press of a skill that charges first;
- **cast**: the press, or the end of the wind-up;
- **shots**: one sound for each landing, bolt, pulse, hit, growth or burst;
- **bed**: a loop held for as long as the field, glide or bubble lasts;
- **end**: as it ends by itself, not when it is cut short.

How it plays:

| Job                                                                                                                    | File                             |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Reads the parts off each snapshot (`nextTick`, `until`, `charge`, `jumpUntil`, events): no timer                       | `skill-audio/skill-tracker.ts`   |
| Which clips a skill plays, and how loud                                                                                | `skill-audio/kits/<champion>.ts` |
| Your press heard once, others quieter, at most three beds (yours first, one playing keeps its place, then the nearest) | `skill-audio/skill-audio.ts`     |
| Fades a bed in, ends it with its skill, or in 60 ms when it is cut short                                               | `skill-audio/bed-voices.ts`      |
| Decodes the match's champions behind the loading screen, lets the last match's go                                      | `skill-audio/sheet-library.ts`   |
| The recordings, one file a champion, with their sources ([CREDITS](../../apps/client/src/sounds/skills/CREDITS.md))    | `sounds/skills/`                 |

**Room in a crowded fight** (`skill-audio/make-room.ts`). Every skill having
its real sounds filled the gaps that make a hit stand out. So:

- others' sounds are cut to their strike: 0.2 s, then a quick fade;
- they come in lower the more has just started: 3 dB for each sound past the
  first in the last 0.3 s, down to 12 dB for basics and pulses, half of that
  for skills, nothing for a wind-up or an ultimate, which warn you;
- your own sound, once 0.25 s old, drops 12 dB as you use another skill (an
  ultimate never does);
- every bed dips 8 dB for a moment under another skill's sound.

One skill at a time, yours sound exactly as its kit says.

Measured in 50 ms steps, 300 Hz to 9 kHz, new against today's (the targets
were LEAD's: median within 1.5 dB, quietest quarter within 5 dB, at least 75%
of today's jumps over 6 dB):

| Round                                             | Median before, now | Quietest quarter before, now | Jumps kept before, now |
| ------------------------------------------------- | ------------------ | ---------------------------- | ---------------------- |
| Staged 2v2 (Pyranda, Mossloth against Voltkit ×2) | +4.4, +1.1 dB      | +12.9, +6.9 dB               | 55%, 79%               |
| Pilot 2v2 (the same four)                         | +3.3, 0.0 dB       | +7.0, 0.0 dB                 | 52%, 79%               |

The quietest quarter misses its target in the staged round: today those
moments are close to silence, because a skill that lasts says nothing after its cast.
Two renders of one mix differ by about 0.5 dB (the takes are picked at
random).

**When you only watch** (knocked out, or a spectator) others' beds are 5 dB
lower (`WATCHING_BEDS`), so their hits stand out.

**Whose sounds are decoded** (`battle/scene-draw.ts`, `soundedChampions`):
the champions whose art the battle draws, so a Spire climb has its Echoes'
before the fight (11 champions a zone, plus the raiders'). A sheet is about
2 MB decoded: a duel or 2v2 holds up to four, a climb about 11 to 15, some
20 to 30 MB.

The server and the snapshots are unchanged: everything needed was already
sent. A bed starts only from the server's state, so a refused cast leaves
none running. A champion without a sheet, or whose sheet isn't decoded,
plays its synthesized cast.

**Changing one:** edit `scripts/sounds/skill_sheets/<champion>.py`, then
`python3 scripts/sounds/bake-skills.py <downloads> [--listen <folder>]
<champion>`. `<downloads>` holds one folder per OpenGameArt page
(`skill_sheets/recordings.py`).

**Checked by:** `tests/unit/skill-parts.test.ts` plays every recorded skill
in the simulation and fails when its count or length no longer matches its
sound; `tests/unit/skill-audio.test.ts` (one sound a press, refusals, cut
beds, the three-bed cap, memory); `tests/visual/skill-sheets.spec.ts` (level,
peak, attack and loop seams of every clip; it skips on CI, whose Chromium
has no AAC decoder, so run it after a bake).

**Filming one:** `scripts/skill-sfx/kit-dump.ts` (a kit in the simulation),
`scripts/pvp-video/record.spec.ts` (the picture), `play-match.spec.ts` (the
game's own audio code over it, and `timing.json`, the measurements) and
`kit-clip.ts` (each skill with today's sound, then the new one).

### The pilot, measured

Measured in the sound the game's own `AudioManager` renders, against the
snapshots, on 22 Dec (`timing.json` from `play-match.spec.ts`). Nobody has
judged it by ear here, and it hasn't been played on a phone. Limits asked
for: a sound within 50 ms of its event, a bed ended within 100 ms of its
skill. Clips are scheduled at most 6 ms after their snapshot.

#### Voltkit

| Skill         | Sounds, seconds after the press                                                                       | Bed: starts, ends against its skill |
| ------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Spark Dart    | dart 0.00                                                                                             | –                                   |
| Static Lance  | lance 0.00; lance-hit 0.13                                                                            | –                                   |
| Lightning Rod | rod-plant 0.00; rod-zap 0.00, 0.50, 1.00, 1.50, 2.00, 2.50, 3.00; rod-hum (bed) 0.00; rod-out 3.03    | +12 ms, -27 ms                      |
| Static Glide  | glide-pop 0.00; glide-air (bed) 0.00; glide-fold 1.43                                                 | +10 ms, -28 ms                      |
| Thunderstorm  | storm-call 0.00; storm-open 0.43; storm-roll (bed) 0.43; bolt 1.00, 1.67, 2.33, 2.97; storm-away 3.03 | +15 ms, -45 ms                      |

#### Pyranda

| Skill           | Sounds, seconds after the press                                                                                     | Bed: starts, ends against its skill |
| --------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Ember Lob       | lob 0.00                                                                                                            | –                                   |
| Chestnut Mortar | mortar-launch 0.00; mortar-land 0.63                                                                                | –                                   |
| Hot Coals       | coals-scatter 0.00; coals-glow (bed) 0.00; coals-pop 0.37, 0.87, 1.37, 1.87, 2.37, 2.87, 3.37, 3.87; coals-out 4.03 | +37 ms, -42 ms                      |
| Ember Curtain   | curtain-rise 0.00; curtain-burn (bed) 0.00; curtain-eat 0.70, 1.33, 1.93; curtain-out 3.03                          | +10 ms, -33 ms                      |
| Chestnut Storm  | storm-load 0.00; storm-volley 0.33; storm-blast 0.97, 1.10, 1.27, 1.40, 1.57; storm-embers 1.67                     | –                                   |

#### Mossloth

| Skill      | Sounds, seconds after the press                                                                                           | Bed: starts, ends against its skill |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Seed Spit  | spit 0.00                                                                                                                 | –                                   |
| Seedling   | seed-plant 0.00; seed-grow 1.53, 3.03; seed-snap 3.83                                                                     | –                                   |
| Sloth Time | time-slow 0.00; time-tick (bed) 0.00; time-pop 3.03                                                                       | +20 ms, -33 ms                      |
| Lazy Swap  | swap-reach 0.00; swap-bloop 0.00                                                                                          | –                                   |
| Overgrowth | garden-stir 0.00; garden-burst 0.33; garden-grow (bed) 0.33; garden-shoot 0.67, 1.17, 1.67, 2.17, 2.67; garden-roots 2.83 | +18 ms, +3 ms                       |

In a real 2v2 round (29 s, all four fighters use their ultimate):

- 502 sounds start; 12 of others' find no voice: basics, curtain hits, swap
  bursts. Yours always play. Others' skills may use 12 voices, their basics 9,
  yours 14.
- Peak −3.2 dBFS, nothing clipped (today's sound: −3.3). Its loudest 50 ms
  is 0.4 dB under today's, its median the same (3.3 dB over before the skills
  made room for one another).
- The three champions' sounds take 7.3 MB decoded. A fight of four
  different champions is about 10 MB, by these three's average.
- Download: 578 KB for three, so about 3.5 MB for all 18.

## Loudness, measured

Each recipe's `gain` is fitted from measurement, as docs/music.md
"Loudness, measured" measures: the loudest 50 ms through a phone speaker's
range. Targets are the medians of the shared recipes they replaced, so the
mix around them did not move: basic −19.2 dB, skill −14.6, ultimate −10.4.

| Check (14 Dec, all 90 sounds)                                                                            | Result                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Loudness against its slot's target                                                                       | within 0.1 dB (the test allows 1)                                                                                                              |
| Peak before the effects bus                                                                              | at most +2.8 dBFS (the shared recipes: +1.4). The test allows +3: after the bus (×0.52) that is −2.7 dBFS, under full scale before the limiter |
| Gain                                                                                                     | at most 3.94 (the engine's cap is 4)                                                                                                           |
| Web Audio nodes per cast                                                                                 | 6 to 28 (the shared recipes 8 to 30)                                                                                                           |
| Four casts at once (Static Lance yours, Chestnut Storm, Whiteout, Hot Coals others'), before the limiter | −2.2 dBFS (before: −2.5)                                                                                                                       |
| Four ultimates at once (Thunderstorm, Electromagnet, Landslide, Leaf Storm)                              | −2.0 dBFS (before: −2.6)                                                                                                                       |
| Rendering all 90 offline (what pre-baking would cost)                                                    | 0.9 s, 12.2 MB: not done, they play live                                                                                                       |

Tests: `tests/unit/skill-sounds.test.ts` (every skill has one, no two of a
champion alike, each playable, each what its cast plays) and
`tests/visual/skill-sounds.spec.ts` (plays each in Chromium: loudness and
peak).

## Changing or adding one

1. Write or change the recipe in the champion's sheet (`gain: 1` to start).
2. Render and measure: `OUT=/tmp/skill-sfx npx playwright test --config
scripts/skill-sfx/playwright.config.ts render.spec.ts --trace off`.
   Stop the harness server first (`pkill -f tests/visual/vite.config`): a
   running one can serve a sheet from before your edit.
3. Fit the gains: `SFX=/tmp/skill-sfx npx tsx scripts/skill-sfx/fit-gains.ts
<champion>`, then render again (twice settles it). A gain over 4 means
   the sound is too thin on a phone: raise its mid layers, don't push the
   gain. A peak over +3 dBFS is usually a sub-bass thump or loud noise:
   soften that layer.
4. Listen: the WAVs land in `OUT/new/` and `OUT/old/` (the shared recipe).
   To film a kit with its sounds: `CHAMPIONS=<id> SEQUENCE=basic,0,1,2,ult
OUT=/tmp/clips npx playwright test --config
scripts/ult-video/playwright.config.ts`, then `CLIPS=/tmp/clips
SFX=/tmp/skill-sfx npx tsx scripts/skill-sfx/clips.ts <id>`.

A fresh `DynamicsCompressorNode` in Chromium holds the first ~0.3 s of a
render down by up to 16 dB, so `tests/visual/sfx-measure.ts` starts every
cast after a 1 s lead-in, as the game's bus has been running all session.

The listening files (every skill's old and new WAV, a clip of each
champion's kit with each) are on the data branch
`claude/skill-sfx-proposal`, `docs/audio/skill-sfx-proposal/`, never merged.
