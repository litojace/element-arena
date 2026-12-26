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

## The synthesized casts (14 Dec), now the stand-in

Players hear the recordings below ("Sounds in parts"). These play when a
champion's file couldn't be downloaded or decoded, and in CI's Chromium,
which has no AAC decoder. The identities and motifs are the recordings' too.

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

## Sounds in parts (22 Dec)

Owner, 22 Dec: every skill's sound should fit it, "including how long the
skill lasts and how many times it fires in one use". What each skill does,
from the simulation: [skill-timing.md](skill-timing.md). All 18 champions
have them. The owner heard each group next to the sounds it replaced and
approved them all on 22 Dec: "Duyệt âm nhóm 2", "Duyệt âm nhóm 3 và 4", and
the first two groups before those.

A skill has only the parts it needs (`apps/client/src/skill-audio/kit.ts`):

- **wind-up**: the press of a skill that charges first;
- **cast**: the press, or the end of the wind-up;
- **shots**: one sound for each landing, bolt, pulse, hit, growth, turn or
  burst, each blow a guard takes, each wall a shell bounces off, each wisp a
  lantern shoots; a chain's strikes (Mochi Pound) are its cast's takes, in
  order;
- **bed**: a loop held for as long as the field, glide, rush, breath, link,
  double, clamp, grab, brace, boomerang, hiding, guard, shield, light, shell,
  mountain, tunnel or ring of blades lasts;
- **end**: as it ends by itself, not when it is cut short (a link that
  snaps and a double shot down do close: that is something happening).

How it plays:

| Job                                                                                                                    | File                             |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Reads the parts off each snapshot (`nextTick`, `until`, `charge`, `jumpUntil`, events): no timer                       | `skill-audio/skill-tracker.ts`   |
| Says what a breath, a link, a clamp, a boomerang… is held by, and until when                                           | `skill-audio/held.ts`            |
| Which clips a skill plays, and how loud                                                                                | `skill-audio/kits/<champion>.ts` |
| Your press heard once, others quieter, at most three beds (yours first, one playing keeps its place, then the nearest) | `skill-audio/skill-audio.ts`     |
| Fades a bed in, ends it with its skill, or in 60 ms when it is cut short                                               | `skill-audio/bed-voices.ts`      |
| Decodes the match's champions behind the loading screen, lets the last match's go                                      | `skill-audio/sheet-library.ts`   |
| The recordings, one file a champion, with their sources ([CREDITS](../../apps/client/src/sounds/skills/CREDITS.md))    | `sounds/skills/`                 |

**Hidden stays hidden.** What a fighter in stealth does is heard by its own
player only (`yoursOnly`): the water of Ink Cloud, its end, a wind-up begun
inside it. A clamp on somebody hidden is heard at its caster.

**A boss never sounds as a champion.** Tidelotl's and Inkpurr's blows borrow
Riptide Wave's and Wraith Hunt's ids for the damage rules, so their hits name
a champion's skill. The tracker plays nothing for a raid boss's own events:
its blows sound from its own sheet (`game-audio/raid-audio.ts`). A raider's
guard still answers them (`tests/unit/boss-skill-sounds.test.ts`).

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
| First group's 2v2                                 | +1.6, −2.2 dB      | +19.6, +12.6 dB              | 77%, 105%              |
| Second group's 2v2                                | +2.1, +0.6 dB      | +9.1, +5.4 dB                | 85%, 101%              |

The quietest quarter misses its target in three: today those moments are
close to silence, because a skill that lasts says nothing after its cast.
Two renders of one mix differ by about 0.5 dB (the takes are picked at
random).

**When you only watch** (knocked out, or a spectator) others' beds are 5 dB
lower (`WATCHING_BEDS`), so their hits stand out.

**Whose sounds are decoded** (`battle/scene-draw.ts`, `soundedChampions`):
the champions whose art the battle draws, so a Spire climb has its Echoes'
before the fight (11 champions a zone, plus the raiders'). Each sheet is
mono, decoded at 32 kHz as the songs are, held once however many fight with
it, and let go before the next match's are fetched if that match doesn't
need it. All 18 are 2.3 MB to download and 30.3 MB decoded, so:

| In memory at most                                           | Decoded         |
| ----------------------------------------------------------- | --------------- |
| Four different champions, on average                        | 6.7 MB          |
| The four heaviest (Pyranda, Voltkit, Glacelle, Terradon)    | 9.6 MB          |
| A Spire zone's Echoes (11 champions), lightest and heaviest | 16.0 to 21.9 MB |
| The heaviest zone, with four raiders of four others         | 28.1 MB         |

Measured in Chromium with the game's own loader (22 Dec): three matches in a
row of twelve different champions held 9.5, 8.7 and 5.4 MB, never more than
9.5 at once, and the heaviest zone's 11 Echoes 21.9 MB. That counts the
sheets the game holds; when the browser gives a dropped one's memory back was
not measured, nor any of it on a phone.

The server and the snapshots are unchanged: everything needed was already
sent. A bed starts only from the server's state, so a refused cast leaves
none running. A champion whose sheet couldn't be had plays its synthesized
casts. A Spire blessing's ward is the same status as Wing Cloak's shield; it
names who gave it, so no Mystowl hums for it.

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
| Static Lance  | lance 0.00; lance-hit 0.13; lance-stand 0.13 (wherever it lands)                                      | –                                   |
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

- 493 sounds start; 21 of others' find no voice: basics, a few curtain
  hits, swap bursts and single pulses or ends. Yours always play.
  Others' skills may use 12 voices, their basics 9, yours 14.
- Peak −3.2 dBFS, nothing clipped (today's sound: −3.7). Its loudest 50 ms
  is 0.6 dB under today's, its median 2.5 dB over. The beds are about half
  of that rise: without them the median is 1.2 dB over. The rest is the
  sounds each strike now has.
- A quieter-beds try (`BEDS=-3,-6`: yours 3 dB, others' 6 dB down) has its
  median 1.7 dB over today's. Kits pick their takes at random, so two
  renders of one level differ a little too.
- The three champions' sounds take 7.3 MB decoded. A fight of four
  different champions is about 10 MB, by these three's average.
- Download: 578 KB for three, so about 3.5 MB for all 18.

### The first group, measured: Cindrake, Tidefin, Coilemur, Glacelle

Measured the same way as the pilot, on 22 Dec. Nobody has judged it by ear
here, and it hasn't been played on a phone. Clips are scheduled at most 6 ms
after their snapshot; beds start 7 to 20 ms after their skill and end between
52 ms before it and 70 ms after it (the latest is Live Wire's, snapped early).

New in this group: a bed that lasts as long as a breath, a link, a double or
a clamp (`skill-audio/held.ts`), read from the state the server already sends.
Tide Double's bubbling tells a foe nothing new: the screen draws the double
see-through for everybody.

#### Cindrake

| Skill          | Sounds, seconds after the press                                                                                                | Bed: starts, ends against its skill |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| Cinder Snap    | snap 0.00                                                                                                                      | –                                   |
| Crest Flare    | flare 0.00; flare-roar (bed) 0.00; flare-puff 0.10, 0.20, 0.30, 0.43, 0.53; flare-shut 0.53                                    | +8 ms, -25 ms                       |
| Magma Leap     | leap 0.00; leap-land 0.33                                                                                                      | –                                   |
| Heat Cracks    | cracks-open 0.00; cracks-simmer (bed) 0.00; cracks-spit 0.23, 0.63, 1.03, 1.43, 1.83, 2.23; cracks-cool 2.53                   | +7 ms, -52 ms                       |
| Sunfire Pillar | pillar-inhale 0.00; pillar-rise 0.17; pillar-roar (bed) 0.17; pillar-thump 0.43, 0.93, 1.43, 1.93, 2.43, 2.93; pillar-out 3.20 | +13 ms, -25 ms                      |

#### Tidefin

| Skill        | Sounds, seconds after the press                                                                             | Bed: starts, ends against its skill |
| ------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Tide Needle  | needle 0.00                                                                                                 | –                                   |
| Gill Siphon  | siphon-slurp 0.00; siphon-gurgle (bed) 0.00; siphon-sip 0.33, 0.63, 0.93, 1.23, 1.53, 1.83; siphon-off 2.13 | +8 ms, -30 ms                       |
| River Dash   | dash 0.00; dash-slap 0.27                                                                                   | –                                   |
| Tide Double  | double-out 0.00; double-bob (bed) 0.00; double-pop 3.53                                                     | +20 ms, -33 ms                      |
| Riptide Wave | wave-swell 0.00; wave-crash 0.37; wave-roll (bed) 0.37; wave-slap 0.80, 2.33; wave-drain 3.63               | +12 ms, -20 ms                      |

#### Coilemur

| Skill         | Sounds, seconds after the press                                                                                     | Bed: starts, ends against its skill |
| ------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Coil Swipe    | swipe 0.00                                                                                                          | –                                   |
| Magnet Lash   | lash-wind 0.00; lash 0.27; lash-pull 0.50                                                                           | –                                   |
| Static Clamp  | clamp-on 0.00; clamp-fuse (bed) 0.00; clamp-blow 0.90                                                               | +15 ms, +5 ms                       |
| Live Wire     | wire-hook 0.00; wire-on 0.27; wire-taut (bed) 0.27; wire-jolt 0.80, 1.30, 1.80, 1.87; wire-yank 1.87; wire-off 1.87 | +10 ms, +70 ms                      |
| Electromagnet | magnet-on 0.00; magnet-hum (bed) 0.00; magnet-pull 0.20, 0.63, 1.03, 1.43, 1.83; magnet-off 2.03                    | +12 ms, -27 ms                      |

#### Glacelle

| Skill        | Sounds, seconds after the press                                                                                                           | Bed: starts, ends against its skill |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Rime Shard   | shard 0.00                                                                                                                                | –                                   |
| Black Ice    | ice-creak 0.00; ice-spread 0.17; ice-groan (bed) 0.17; ice-nip 0.53, 1.03, 1.53, 2.03; ice-break 2.20                                     | +13 ms, -25 ms                      |
| Frost Bloom  | bloom-seed 0.00; bloom-open 0.23; bloom-freeze 0.77                                                                                       | –                                   |
| Frost Breath | breath-out 0.00; breath-blow (bed) 0.00; breath-chill 0.10, 0.30, 0.50, 0.70, 0.90; breath-end 1.03                                       | +7 ms, -27 ms                       |
| Whiteout     | white-inhale 0.00; white-gust 0.37; white-howl (bed) 0.37; white-freeze 0.70; white-sting 1.13, 1.60, 2.03, 2.50, 2.93; white-settle 3.00 | +13 ms, -30 ms                      |

In crowded rounds of Expert bots (phone range, the match's song off), before
the skills made room for one another:

| Round                                               | Today's median | New median | New peak  | Sounds | Others' dropped | Yours dropped | Decoded |
| --------------------------------------------------- | -------------- | ---------- | --------- | ------ | --------------- | ------------- | ------- |
| Pilot 2v2 (Voltkit ×2, Pyranda, Mossloth)           | −32.5 dB       | −30.0 dB   | −3.2 dBFS | 493    | 21              | 0             | 7.3 MB  |
| 2v2: Cindrake, Tidefin against Coilemur, Glacelle   | −36.3 dB       | −35.1 dB   | −3.7 dBFS | 293    | 4               | 0             | 8.6 MB  |
| Free-for-all: Glacelle, Pyranda, Cindrake, Coilemur | −47.4 dB       | −32.4 dB   | −2.8 dBFS | 259    | 1               | 0             | 9.1 MB  |

The free-for-all has long quiet stretches today, when few fighters are left;
skills that last now fill them, still under the pilot's 2v2. Its line-up is
three of the kits with the most sounds a use (Cindrake, Glacelle, Pyranda)
and Coilemur. Seven champions' files are 1.2 MB, so all 18
should come to about 3.1 MB (the pilot's three alone suggested 3.5).

### The second group, measured: Sunbara, Astrabun, Wombolder, Shadopus

Measured the same way, on 22 Dec, with the same two gaps (no ear here, no
phone). Clips are scheduled at most 6 ms after their snapshot; beds start 7
to 15 ms after their skill and end between 70 ms before it and 68 ms after it
(the latest are the rushes, which stop short on whoever they meet).

#### Sunbara

| Skill       | Sounds, seconds after the press                                                                                      | Bed: starts, ends against its skill |
| ----------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Sunseed     | seed 0.00                                                                                                            | –                                   |
| Yuzu Toss   | yuzu-throw 0.00; yuzu-splash 0.30                                                                                    | –                                   |
| Warm Spring | spring-open 0.00; spring-simmer (bed) 0.00; spring-bubble 0.27, 0.77, 1.27, 1.77, 2.27, 2.77, 3.27; spring-sigh 3.53 | +13 ms, -45 ms                      |
| Daybreak    | day-burst 0.00                                                                                                       | –                                   |
| Sunlink     | link-catch 0.00; link-light (bed) 0.00; link-off 4.03                                                                | +15 ms, -28 ms                      |

#### Astrabun

| Skill        | Sounds, seconds after the press    | Bed: starts, ends against its skill |
| ------------ | ---------------------------------- | ----------------------------------- |
| Mallet Bop   | bonk 0.00                          | –                                   |
| Moon Hop     | hop 0.00                           | –                                   |
| Mochi Pound  | pound 0.00, 0.50, 1.03             | –                                   |
| Sticky Mochi | mochi-throw 0.00; mochi-splat 0.27 | –                                   |
| Full Moon    | moon-wind 0.00; moon-crash 0.37    | –                                   |

#### Wombolder

| Skill          | Sounds, seconds after the press                                                              | Bed: starts, ends against its skill |
| -------------- | -------------------------------------------------------------------------------------------- | ----------------------------------- |
| Rump Bump      | rump 0.00                                                                                    | –                                   |
| Burrow Rush    | rush-start 0.00; rush-dig (bed) 0.00; rush-bump 0.23                                         | +8 ms, +60 ms                       |
| Bush Boomerang | bush-throw 0.00; bush-whir (bed) 0.00; bush-turn 0.53; bush-catch 1.17                       | +7 ms, -70 ms                       |
| Grudge Thump   | grudge-stomp 0.00; grudge-grumble (bed) 0.00; grudge-snort 1.53                              | +12 ms, -27 ms                      |
| Landslide      | slide-rumble 0.00; slide-go 0.27; slide-roll (bed) 0.27; slide-crash 0.47; slide-settle 0.47 | +8 ms, +68 ms                       |

#### Shadopus

| Skill         | Sounds, seconds after the press                                                  | Bed: starts, ends against its skill |
| ------------- | -------------------------------------------------------------------------------- | ----------------------------------- |
| Tentacle Lash | lash 0.00                                                                        | –                                   |
| Ink Jet       | ink-squirt 0.00; ink-splat 0.23                                                  | –                                   |
| Ink Strike    | strike 0.00                                                                      | –                                   |
| Ink Cloud     | cloud-poof 0.00; cloud-hush (bed) 0.00; cloud-drip 2.53                          | +15 ms, -28 ms                      |
| Kraken Grasp  | kraken-coil 0.00; kraken-reach 0.27; kraken-stretch (bed) 0.27; kraken-slam 0.77 | +7 ms, +7 ms                        |

In crowded rounds of Expert bots, with the room the skills now make:

| Round                                                | Today's median | New median | New peak  | Sounds | Others' dropped | Yours dropped | Decoded |
| ---------------------------------------------------- | -------------- | ---------- | --------- | ------ | --------------- | ------------- | ------- |
| 2v2: Wombolder, Sunbara against Shadopus, Astrabun   | −37.7 dB       | −38.0 dB   | −3.3 dBFS | 164    | 0               | 0             | 5.4 MB  |
| Free-for-all: Shadopus, Tidefin, Wombolder, Astrabun | −40.8 dB       | −42.3 dB   | −3.3 dBFS | 254    | 0               | 0             | 6.1 MB  |

### The last seven, measured

Measured the same way, on 22 Dec, with the same two gaps (no ear here, no
phone). Clips are scheduled at most 6 ms after their snapshot; beds start
7 to 18 ms after their skill and end 12 to 30 ms before it.

#### Auralynx

| Skill        | Sounds, seconds after the press                                                | Bed: starts, ends against its skill |
| ------------ | ------------------------------------------------------------------------------ | ----------------------------------- |
| Prism Jab    | jab 0.00                                                                       | –                                   |
| Prism Shot   | shard-fling 0.00; shard-break 0.23                                             | –                                   |
| Shatter Paw  | paw-smash 0.00                                                                 | –                                   |
| Facet Guard  | guard-shing 0.00; guard-hum (bed) 0.00; guard-ring 0.50, 1.13; guard-fold 1.63 | +10 ms, -28 ms                      |
| Crystal Cage | cage-rise 0.00; cage-gong 0.40; cage-ring (bed) 0.40; cage-break 2.93          | +12 ms, -27 ms                      |

#### Lumoth

| Skill         | Sounds, seconds after the press                                                | Bed: starts, ends against its skill |
| ------------- | ------------------------------------------------------------------------------ | ----------------------------------- |
| Glint         | glint 0.00                                                                     | –                                   |
| Wing Dust     | dust-flap 0.00; dust-puff 0.27                                                 | –                                   |
| Eyespot Flash | eye-pwing 0.00                                                                 | –                                   |
| Kindle        | kindle-light 0.00; kindle-flutter (bed) 0.00; kindle-dim 5.03                  | +13 ms, -30 ms                      |
| Radiant Flare | flare-flutter 0.00; flare-open 0.37; flare-lantern (bed) 0.37; flare-tear 2.40 | +15 ms, -28 ms                      |

#### Mystowl

| Skill         | Sounds, seconds after the press                                                    | Bed: starts, ends against its skill |
| ------------- | ---------------------------------------------------------------------------------- | ----------------------------------- |
| Mind Dart     | dart 0.00                                                                          | –                                   |
| Third-Eye Ray | ray-stare 0.00                                                                     | –                                   |
| Hush          | hush-shh 0.00                                                                      | –                                   |
| Wing Cloak    | cloak-fold 0.00; cloak-hum (bed) 0.00; cloak-tap 0.73, 1.40, 1.97; cloak-open 3.03 | +13 ms, -25 ms                      |
| Mind Maze     | maze-breath 0.00; maze-hoots 0.20; maze-snap 0.57; maze-walls 0.93                 | –                                   |

#### Terradon

| Skill          | Sounds, seconds after the press                                                                               | Bed: starts, ends against its skill |
| -------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Boulder Swipe  | swipe 0.00                                                                                                    | –                                   |
| Shell Ricochet | shell-shoot 0.00; shell-spin (bed) 0.00; shell-knock 0.23                                                     | +8 ms, -12 ms                       |
| Shell Up       | tuck-clunk 0.00; tuck-snore (bed) 0.00; shell-bounce 0.73, 1.37; tuck-burst 1.53                              | +10 ms, -28 ms                      |
| Aftershock     | quake-crack 0.00; quake-grumble (bed) 0.00; quake-shock 0.53, 1.03, 1.53, 2.03, 2.53, 3.03; quake-settle 3.03 | +15 ms, -28 ms                      |
| Mountain Wake  | wake-rise 0.00; wake-trample 0.00, 1.03; wake-breath (bed) 0.00; wake-sit 4.03                                | +13 ms, -30 ms                      |

#### Duskveil

| Skill           | Sounds, seconds after the press                                                                                   | Bed: starts, ends against its skill |
| --------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Lantern Wisp    | wisp 0.00                                                                                                         | –                                   |
| Shade Crawl     | crawl-whisper 0.00; crawl-grab 0.23                                                                               | –                                   |
| Ghostfire       | ghostfire 0.00; ghost-poof 0.43                                                                                   | –                                   |
| Haunted Lantern | lantern-hang 0.00; lantern-flame (bed) 0.00; lantern-wisp 0.43, 1.73, 3.03; lantern-out 4.03                      | +13 ms, -30 ms                      |
| Wraith Hunt     | wraith-cold 0.00; wraith-wail 0.33; wraith-moan (bed) 0.33; wraith-swipe 1.67, 2.17, 2.67, 3.17; wraith-sigh 3.37 | +18 ms, -30 ms                      |

#### Halcyra

| Skill          | Sounds, seconds after the press                | Bed: starts, ends against its skill |
| -------------- | ---------------------------------------------- | ----------------------------------- |
| Aura Quill     | quill 0.00                                     | –                                   |
| Pinning Quill  | pin-thwip 0.00; pin-chip 0.20; pin-thwack 0.20 | –                                   |
| Focus Shot     | focus-aim 0.00; focus-crack 0.43               | –                                   |
| Halcyon Rewind | rewind 0.00                                    | –                                   |
| Skyline Lance  | lance-draw 0.00; lance-pierce 0.63             | –                                   |

#### Pangrove

| Skill          | Sounds, seconds after the press                                                      | Bed: starts, ends against its skill |
| -------------- | ------------------------------------------------------------------------------------ | ----------------------------------- |
| Scale Swipe    | scale 0.00                                                                           | –                                   |
| Tongue Grapple | tongue-thwip 0.00                                                                    | –                                   |
| Scale Shrapnel | shrapnel 0.00; plate-stick 0.30                                                      | –                                   |
| Tunnel         | tunnel-dive 0.00; tunnel-shuffle (bed) 0.00; tunnel-burst 1.03                       | +7 ms, -27 ms                       |
| Leaf Storm     | storm-go 0.00; storm-slice 0.00, 0.37, 0.77; storm-whirl (bed) 0.00; storm-gust 2.53 | +15 ms, -28 ms                      |

Shell Ricochet's walls are out of reach on the measured court; in the 2v2 below
it knocks on each one (`shell-bounce`).

In crowded rounds of Expert bots, with the room the skills now make:

| Round                                             | Today's median | New median | Jumps kept | New peak  | Sounds | Others' dropped | Yours dropped | Decoded |
| ------------------------------------------------- | -------------- | ---------- | ---------- | --------- | ------ | --------------- | ------------- | ------- |
| 2v2: Terradon, Lumoth against Auralynx, Mystowl   | −39.4 dB       | −38.5 dB   | 91%        | −2.7 dBFS | 266    | 0               | 2             | 5.7 MB  |
| Free-for-all: the same four                       | −40.4 dB       | −37.4 dB   | 98%        | −3.3 dBFS | 280    | 3               | 0             | 5.7 MB  |
| 2v2: Pangrove, Halcyra against Duskveil, Terradon | −53.4 dB       | −44.3 dB   | 90%        | −3.5 dBFS | 224    | 0               | 0             | 5.5 MB  |
| Free-for-all: the same four                       | −47.7 dB       | −41.0 dB   | 86%        | −3.3 dBFS | 235    | 0               | 0             | 5.5 MB  |

Three medians are over the 1.5 dB target: today those rounds are near
silence between casts (−40 to −53 dB). The new ones, −37.4 to −44.3 dB, are no
louder than the other groups' rounds (−30.0 to −42.3 dB). The two of yours dropped
are Shell Ricochet turning back twice in one corner, a snapshot apart: it
knocks once.

All 18 champions' files are 2.3 MB.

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
