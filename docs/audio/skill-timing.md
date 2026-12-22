# What every skill does, and when

Written by `npx tsx scripts/skill-sfx/skill-timing-table.ts`: don't edit it by hand. Every number comes from the real simulation, not from `characters.ts`: a champion presses the skill once in a 2v2 and every event and piece of state is logged until nothing of it is left (`scripts/skill-sfx/skill-timing.ts`). `tests/unit/skill-timing.test.ts` fails when a skill no longer does what is written here: run the script again, and look at that skill's sound.

All times are seconds after the tick that acts on the press; the game runs 30 ticks a second, so a time can sit up to 0.03 after the one in `characters.ts`.

- **Cast**: when the server casts it (a wind-up runs before that).
- **Fires**: each shot, landing, pulse or burst after the cast. Two runs, one with an enemy where the skill reaches and one with nobody near, tell what happens always and what only on an enemy.
- **Lasts**: each piece of the skill's state, from when to when.
- **Cut short**: what a knockout or a stun of the caster 0.75 s after the press does to a skill that is still going.
- **Sounds today (yours)**: what `battle-sounds.ts` plays for the caster, start to end. Everyone else hears the cast at 42% or less and none of the bursts. The hit sound on whoever is struck is left out: it is the same for every skill of an element.

**The round's end cuts everything**: `endRound` leaves the zones and shots in the snapshot, frozen, until the next round clears them, so a sound that follows them has to stop when the phase leaves "playing".

**What sends no event.** A zone's landing or pulse (Chestnut Mortar's, every coal, a thunderbolt) sends an event only when it hits somebody. The client still knows: every snapshot (30 a second) carries each zone's `nextTick`, which moves on when the zone strikes, and its `until`. So do a wind-up (`charge`), a glide (`jumpUntil`), a breath (`channel`), a link (`tether`) and the statuses. Nothing needs adding to the server or `packages/shared`.

**Sound ideas**: under each champion not recorded yet, what its parts could be (`scripts/skill-sfx/sound-ideas.ts`): a plan for the owner to weigh, nothing made or heard yet. The recordings are the pages at the end; what no page has is synthesized.

## Voltkit

| Skill                            | Kind       | Cast | Fires                                            | Lasts                                        | Cut short                                       | Sounds today (yours) | Where they disagree                                                                                             |
| -------------------------------- | ---------- | ---- | ------------------------------------------------ | -------------------------------------------- | ----------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| Spark Dart<br>`spark-dart`       | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.7 (full range)  | shot 0–0.7                                   | –                                               | cast 0–0.09          | fits                                                                                                            |
| Static Lance<br>`static-lance`   | projectile | 0    | 1 shot, there 0.13 (300 px) to 0.43 (full range) | shot 0–0.43                                  | –                                               | cast 0–0.37          | fits                                                                                                            |
| Lightning Rod<br>`lightning-rod` | zone       | 0    | 7 × on an enemy in it: 0, 0.5, 1, 1.5, 2, 2.5, 3 | zone 0–3.03                                  | knocked out: goes on; stunned: goes on          | cast 0–0.55          | lasts to 3.03, its sound ends at 0.55; 6 of 6 later strikes have no sound of the skill's own                    |
| Static Glide<br>`static-glide`   | buff       | 0    | 1 × on an enemy in it: 0                         | airborne 0–1.4; haste 0–1.4                  | knocked out: only haste stays; stunned: goes on | cast 0–0.54          | lasts to 1.4, its sound ends at 0.54                                                                            |
| Thunderstorm<br>`thunderstorm`   | storm      | 0.4  | 4 × at 0.97, 1.63, 2.27, 2.93                    | wind-up 0–0.4; storm 0.4–2.4; 4 × zone 0.4–3 | knocked out: only storm stays; stunned: goes on | cast 0.4–1.74        | wind-up silent 0–0.4; lasts to 3, its sound ends at 1.74; 4 of 4 later strikes have no sound of the skill's own |

Recorded: `apps/client/src/skill-audio/kits/voltkit.ts`.

## Cindrake

| Skill                              | Kind  | Cast | Fires                                           | Lasts                         | Cut short                              | Sounds today (yours)        | Where they disagree                                                                                                |
| ---------------------------------- | ----- | ---- | ----------------------------------------------- | ----------------------------- | -------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Cinder Snap<br>`cinder-snap`       | melee | 0    | 1 × on an enemy in it: 0                        | instant                       | –                                      | cast 0–0.1                  | fits                                                                                                               |
| Crest Flare<br>`crest-flare`       | cone  | 0    | 5 × on an enemy in it: 0.13, 0.2, 0.3, 0.4, 0.5 | breath 0–0.53                 | –                                      | cast 0–0.35                 | 5 of 5 later strikes have no sound of the skill's own                                                              |
| Magma Leap<br>`magma-leap`         | leap  | 0    | 1 × at 0.33                                     | dash 0–0.33; airborne 0–0.33  | –                                      | cast 0–0.6, burst 0.33–0.48 | 1 play the element's generic burst; others' are silent                                                             |
| Heat Cracks<br>`heat-cracks`       | zone  | 0    | 6 × at 0.2, 0.63, 1, 1.4, 1.8, 2.2              | zone 0–2.53                   | knocked out: goes on; stunned: goes on | cast 0–0.55                 | lasts to 2.53, its sound ends at 0.55; 6 of 6 later strikes have no sound of the skill's own                       |
| Sunfire Pillar<br>`sunfire-pillar` | steer | 0.17 | 6 × at 0.43, 0.93, 1.43, 1.93, 2.43, 2.93       | wind-up 0–0.17; zone 0.17–3.2 | knocked out: goes on; stunned: goes on | cast 0.17–1.37              | wind-up silent 0–0.17; lasts to 3.2, its sound ends at 1.37; 6 of 6 later strikes have no sound of the skill's own |

| Skill          | Sound idea                                                                                                                                        | Recordings            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Cinder Snap    | Hot snap: a dry crack with a spit of sparks. Three takes.                                                                                         | fire, bangs           |
| Crest Flare    | Flame: "FWASH" and the motif on the press; a short roar holds with the breath, a puff on each burn, and it sucks shut.                            | rpg, flame            |
| Magma Leap     | Lava: a springy "hup" and a rush of air for the leap; "SPLORCH", two blorps and a sizzle where it lands.                                          | water, rpg, swishes   |
| Heat Cracks    | Splitting rock: a crack on the press; a low simmer holds; each strike is another crack with a small blorp; it cools with a tick.                  | breaking, fire, water |
| Sunfire Pillar | Roaring fire: an inhale while it winds up; "FWOOOM" and the motif; the roar holds while the pillar burns, a thump on each strike; it gutters out. | flame, rpg, rumble    |

## Tidefin

| Skill                          | Kind       | Cast | Fires                                               | Lasts                             | Cut short                              | Sounds today (yours) | Where they disagree                                                                                                |
| ------------------------------ | ---------- | ---- | --------------------------------------------------- | --------------------------------- | -------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Tide Needle<br>`tide-needle`   | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.67 (full range)    | shot 0–0.67                       | –                                      | cast 0–0.08          | fits                                                                                                               |
| Gill Siphon<br>`gill-siphon`   | tether     | 0    | 6 × on an enemy in it: 0.3, 0.6, 0.9, 1.2, 1.5, 1.8 | link 0–2.1                        | knocked out: ends it; stunned: ends it | cast 0–0.5           | lasts to 2.1, its sound ends at 0.5; 6 of 6 later strikes have no sound of the skill's own                         |
| River Dash<br>`river-dash`     | surf       | 0    | 1 × on an enemy in it: 0.27                         | dash 0–0.3                        | –                                      | cast 0–0.3           | 1 of 1 later strikes have no sound of the skill's own                                                              |
| Tide Double<br>`tide-double`   | clone      | 0    | –                                                   | decoy 0–3.53; haste 0–2           | knocked out: goes on; stunned: goes on | cast 0–0.37          | lasts to 3.53, its sound ends at 0.37                                                                              |
| Riptide Wave<br>`riptide-wave` | wave       | 0.37 | 2 × on an enemy in it: 0.8, 2.27                    | wind-up 0–0.37; 2 × zone 0.37–3.6 | knocked out: goes on; stunned: goes on | cast 0.37–1.57       | wind-up silent 0–0.37; lasts to 3.6, its sound ends at 1.57; 2 of 2 later strikes have no sound of the skill's own |

| Skill        | Sound idea                                                                                                                                                   | Recordings     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| Tide Needle  | Water: a quick squirt. Three takes.                                                                                                                          | water          |
| Gill Siphon  | A straw in a drink: a slurp latches on; a gurgle holds with the link; a bubble pops up the line on each drain, a little higher each time; a wet pop lets go. | water, pops    |
| River Dash   | Splash: a swoosh of spray as long as the dash; a slap of water if it hits.                                                                                   | water, swishes |
| Tide Double  | Bubbles: "bloop-bloop" (the motif) as the double pops out; a very soft bubbling holds while it stands; one pop when it bursts.                               | water, pops    |
| Riptide Wave | A big wave: a swell pulls back while it winds up; the crash and the motif; rushing water holds while the waves roll; a slap on each hit; it drains away.     | water, sfx2    |

## Auralynx

| Skill                          | Kind       | Cast | Fires                                            | Lasts                                       | Cut short                              | Sounds today (yours) | Where they disagree                                         |
| ------------------------------ | ---------- | ---- | ------------------------------------------------ | ------------------------------------------- | -------------------------------------- | -------------------- | ----------------------------------------------------------- |
| Prism Jab<br>`prism-jab`       | melee      | 0    | 1 × on an enemy in it: 0                         | instant                                     | –                                      | cast 0–0.1           | fits                                                        |
| Prism Shot<br>`prism-shot`     | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.77 (full range) | shot 0–0.77                                 | –                                      | cast 0–0.27          | fits                                                        |
| Shatter Paw<br>`shatter-paw`   | melee      | 0    | 1 × on an enemy in it: 0                         | instant                                     | –                                      | cast 0–0.36          | fits                                                        |
| Facet Guard<br>`facet-guard`   | counter    | 0    | –                                                | dash 0–0.27; counter 0–1.6                  | knocked out: goes on; stunned: goes on | cast 0–0.56          | lasts to 1.6, its sound ends at 0.56                        |
| Crystal Cage<br>`crystal-cage` | cage       | 0.4  | 1 × on an enemy in it: 0.4                       | wind-up 0–0.4; zone 0.4–2.93; cage 0.4–2.93 | knocked out: goes on; stunned: goes on | cast 0.4–1.65        | wind-up silent 0–0.4; lasts to 2.93, its sound ends at 1.65 |

| Skill        | Sound idea                                                                                                                                  | Recordings      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Prism Jab    | Crystal: a knuckle knocks on glass. Three takes.                                                                                            | sfx             |
| Prism Shot   | Crystal: a struck shard rings and flies off, thinning as it goes.                                                                           | sfx, bells      |
| Shatter Paw  | A heavy paw on crystal: thud and crack together, shards tinkling down.                                                                      | breaking, sfx2  |
| Facet Guard  | Facets: a vault, then "shing"; a calm glass hum holds as long as the guard; the gong's fifth answers a hit it turns; it folds with a click. | sfx, bells, rpg |
| Crystal Cage | Temple gong: crystals creak up while it winds up; the gong and a snap shut; a low ring holds with the cage; it breaks into shards.          | sfx, breaking   |

## Lumoth

| Skill                            | Kind       | Cast | Fires                                             | Lasts                          | Cut short                              | Sounds today (yours)            | Where they disagree                                                                                                  |
| -------------------------------- | ---------- | ---- | ------------------------------------------------- | ------------------------------ | -------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Glint<br>`glint`                 | projectile | 0    | 1 shot, there 0.27 (300 px) to 0.83 (full range)  | shot 0–0.83                    | –                                      | cast 0–0.11                     | fits                                                                                                                 |
| Wing Dust<br>`wing-dust`         | barrage    | 0    | 5 shots, there 0.27 (300 px) to 0.77 (full range) | 5 × shot 0–0.77                | –                                      | cast 0–0.32                     | fits                                                                                                                 |
| Eyespot Flash<br>`eyespot-flash` | gaze       | 0    | 1 × on an enemy in it: 0                          | instant                        | –                                      | cast 0–0.4                      | fits                                                                                                                 |
| Kindle<br>`kindle`               | buff       | 0    | –                                                 | empower 0–5.03                 | knocked out: goes on; stunned: goes on | cast 0–0.63                     | lasts to 5.03, its sound ends at 0.63                                                                                |
| Radiant Flare<br>`radiant-flare` | lure       | 0.37 | 1 × at 2.37                                       | wind-up 0–0.37; zone 0.37–2.37 | knocked out: goes on; stunned: goes on | cast 0.37–1.84, burst 2.37–2.52 | wind-up silent 0–0.37; lasts to 2.37, its sound ends at 1.84; 1 play the element's generic burst; others' are silent |

| Skill         | Sound idea                                                                                                                                           | Recordings          |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Glint         | Glitter: one small star twinkles. Three takes.                                                                                                       | bells               |
| Wing Dust     | Soft wings: one flap, then a sparkle for each of the motes, climbing.                                                                                | wings, bells        |
| Eyespot Flash | Light: a flutter snaps open, "pwing!", and a quick shimmer.                                                                                          | wings, theremin     |
| Kindle        | Warm light: the wings speed up and the motif lights; a faint warm flutter holds while it is lit; it dims with one falling twinkle.                   | wings, bells        |
| Radiant Flare | A lamp: a flutter while it winds up; a glow opens; a pulsing hum holds and quickens towards the flash; a bright bloom with the motif, dust settling. | wings, bells, bangs |

## Mystowl

| Skill                            | Kind       | Cast | Fires                                          | Lasts                       | Cut short                              | Sounds today (yours)     | Where they disagree                                                         |
| -------------------------------- | ---------- | ---- | ---------------------------------------------- | --------------------------- | -------------------------------------- | ------------------------ | --------------------------------------------------------------------------- |
| Mind Dart<br>`mind-dart`         | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.9 (full range) | shot 0–0.9                  | –                                      | cast 0–0.12              | fits                                                                        |
| Third-Eye Ray<br>`third-eye-ray` | beam       | 0    | 1 × on an enemy in it: 0                       | instant                     | –                                      | cast 0–0.45              | fits                                                                        |
| Hush<br>`hush`                   | nova       | 0    | 1 × at 0                                       | instant                     | –                                      | cast 0–0.4, burst 0–0.15 | fits                                                                        |
| Wing Cloak<br>`wing-cloak`       | barrier    | 0    | –                                              | shield 0–3.03               | knocked out: goes on; stunned: goes on | cast 0–0.6               | lasts to 3.03, its sound ends at 0.6                                        |
| Mind Maze<br>`mind-maze`         | zone       | 0.2  | 1 × at 0.57                                    | wind-up 0–0.2; zone 0.2–0.9 | –                                      | cast 0.2–1.3             | wind-up silent 0–0.2; 1 of 1 later strikes have no sound of the skill's own |

| Skill         | Sound idea                                                                                                                    | Recordings          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Mind Dart     | Mind: a soft warble, a small ripple in the air. Three takes.                                                                  | theremin            |
| Third-Eye Ray | Mind: the eye blinks open with a click, and a held eerie fifth bends away.                                                    | theremin, woodMetal |
| Hush          | Breath: a push of air, then "shhh" closing down to quiet.                                                                     | creatures, swishes  |
| Wing Cloak    | Big soft wings: two flaps fold shut; a glassy hum holds with the shield; a tap when it stops a hit; one flap opens it.        | wings, sfx          |
| Mind Maze     | Hoots and mind: a breath in while it winds up; two hoots and two chords swirling apart; they snap together as the maze shuts. | panFlute, theremin  |

## Terradon

| Skill                              | Kind  | Cast | Fires                        | Lasts                      | Cut short                              | Sounds today (yours)        | Where they disagree                                                                          |
| ---------------------------------- | ----- | ---- | ---------------------------- | -------------------------- | -------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------- |
| Boulder Swipe<br>`boulder-swipe`   | melee | 0    | 1 × on an enemy in it: 0     | instant                    | –                                      | cast 0–0.12                 | fits                                                                                         |
| Shell Ricochet<br>`shell-ricochet` | surf  | 0    | 1 × on an enemy in it: 0.23  | dash 0–0.7; brace 0–0.7    | –                                      | cast 0–0.4                  | lasts to 0.7, its sound ends at 0.4; 1 of 1 later strikes have no sound of the skill's own   |
| Shell Up<br>`shell-up`             | rest  | 0    | 1 × at 1.5                   | shell 0–1.5                | knocked out: goes on; stunned: goes on | cast 0–0.53, burst 1.5–1.65 | lasts to 1.5, its sound ends at 0.53; 1 play the element's generic burst; others' are silent |
| Aftershock<br>`aftershock`         | zone  | 0    | 5 × at 0.53, 1, 1.5, 2, 2.53 | zone 0–3.03                | knocked out: goes on; stunned: goes on | cast 0–0.6                  | lasts to 3.03, its sound ends at 0.6; 5 of 5 later strikes have no sound of the skill's own  |
| Mountain Wake<br>`mountain-wake`   | buff  | 0    | –                            | giant 0–4.03; brace 0–4.03 | knocked out: goes on; stunned: goes on | cast 0–1.25                 | lasts to 4.03, its sound ends at 1.25                                                        |

| Skill          | Sound idea                                                                                                                                   | Recordings                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Boulder Swipe  | Rock: a dull thud and a pinch of gravel. Three takes.                                                                                        | breaking, rpg                  |
| Shell Ricochet | Shell: "tok", then stone rolling for as long as it slides; a second "tok" and a grunt of rock on a hit.                                      | breaking, woodMetal            |
| Shell Up       | Shell: a snug "clunk"; a sleepy snore holds while it is tucked in; "tok" and a dusty puff as it bursts out.                                  | creatures, woodMetal, breaking |
| Aftershock     | Ground: a crack on the press; a low grumble holds; each shock is a thud with stones hopping; pebbles settle.                                 | earth, breaking, rumble        |
| Mountain Wake  | A mountain: a yawn, then "bom-bom" and a roar of rock; a slow stone breath holds while it is huge; it sits down with a long sigh and gravel. | creatures, earth, rumble       |

## Duskveil

| Skill                                | Kind       | Cast | Fires                                             | Lasts                        | Cut short                              | Sounds today (yours) | Where they disagree                                                                                                |
| ------------------------------------ | ---------- | ---- | ------------------------------------------------- | ---------------------------- | -------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Lantern Wisp<br>`lantern-wisp`       | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.97 (full range)   | shot 0–0.97                  | knocked out: goes on; stunned: goes on | cast 0–0.12          | fits                                                                                                               |
| Shade Crawl<br>`shade-crawl`         | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.77 (full range)  | shot 0–0.77                  | –                                      | cast 0–0.36          | fits                                                                                                               |
| Ghostfire<br>`ghostfire`             | barrage    | 0    | 3 shots, there 0.43 (300 px) to 1.33 (full range) | 3 × shot 0–1.33              | knocked out: goes on; stunned: goes on | cast 0–0.3           | fits                                                                                                               |
| Haunted Lantern<br>`haunted-lantern` | zone       | 0    | 3 × at 0.4, 1.7, 3.03                             | zone 0–4.03                  | knocked out: goes on; stunned: goes on | cast 0–0.68          | lasts to 4.03, its sound ends at 0.68; 3 of 3 later strikes have no sound of the skill's own                       |
| Wraith Hunt<br>`wraith-hunt`         | hunt       | 0.3  | 6 × at 0.6, 1.1, 1.6, 2.1, 2.63, 3.13             | wind-up 0–0.3; zone 0.3–3.33 | knocked out: ends it; stunned: goes on | cast 0.3–1.55        | wind-up silent 0–0.3; lasts to 3.33, its sound ends at 1.55; 6 of 6 later strikes have no sound of the skill's own |

| Skill           | Sound idea                                                                                                                                                 | Recordings                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Lantern Wisp    | Ghost: a small puff with an airy tail. Three takes.                                                                                                        | ghostBreath, flame              |
| Shade Crawl     | Shadow: a whisper slithers out and a soft snap closes it.                                                                                                  | ghostBreath, swishes            |
| Ghostfire       | Ghost flames: three little flickers one after another, each a step higher.                                                                                 | flame, ghostBreath              |
| Haunted Lantern | An old lantern: it creaks onto its hook; a faint flame holds; each pulse is a clink and a ghost's "oo"; the flame is blown out.                            | woodMetal, fire, rpg            |
| Wraith Hunt     | A sweet wraith: a cold breath while it winds up; "oo-OO"; an airy moan holds and follows it round the court; a swipe on each strike; it fades with a sigh. | ghostBreath, creatures, swishes |

## Coilemur

| Skill                            | Kind       | Cast | Fires                                          | Lasts                          | Cut short                              | Sounds today (yours)        | Where they disagree                                                                                                |
| -------------------------------- | ---------- | ---- | ---------------------------------------------- | ------------------------------ | -------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Coil Swipe<br>`coil-swipe`       | melee      | 0    | 1 × on an enemy in it: 0                       | instant                        | –                                      | cast 0–0.1                  | fits                                                                                                               |
| Magnet Lash<br>`magnet-lash`     | projectile | 0.27 | 1 shot, there 0.5 (300 px) to 0.8 (full range) | wind-up 0–0.27; shot 0.27–0.8  | –                                      | cast 0.27–0.63              | wind-up silent 0–0.27                                                                                              |
| Static Clamp<br>`static-clamp`   | clamp      | 0    | 2 × on an enemy in it: 0, 0.9                  | clamp 0–0.9                    | –                                      | cast 0–0.45, burst 0.9–1.05 | lasts to 0.9, its sound ends at 0.45; 1 play the element's generic burst; others' are silent                       |
| Live Wire<br>`live-wire`         | tether     | 0.27 | 4 × on an enemy in it: 0.77, 1.27, 1.77, 2.27  | wind-up 0–0.27; haste 0.27–3.8 | knocked out: goes on; stunned: goes on | cast 0.27–0.77              | wind-up silent 0–0.27; lasts to 3.8, its sound ends at 0.77; 4 of 4 later strikes have no sound of the skill's own |
| Electromagnet<br>`electromagnet` | zone       | 0    | 5 × at 0.2, 0.63, 1, 1.4, 1.8                  | zone 0–2                       | knocked out: goes on; stunned: goes on | cast 0–1.2                  | lasts to 2, its sound ends at 1.2; 5 of 5 later strikes have no sound of the skill's own                           |

| Skill         | Sound idea                                                                                                                                                           | Recordings                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Coil Swipe    | Metal and current: a buzzy swipe. Three takes.                                                                                                                       | swishes, buzz                  |
| Magnet Lash   | Magnet: a coil winds tight; a tail crack; a "zhoop" that falls with the shot.                                                                                        | electricity, swishes           |
| Static Clamp  | Metal: "clank" as it bites; a charge climbs for as long as it holds; it goes off with a "POK" and a spark.                                                           | woodMetal, electricity, sparks |
| Live Wire     | A tense wire: a hook of current while it winds up; a zap and the motif; a thin buzz holds while the wire is on; a tick of current on each jolt; the wire twangs off. | buzz, sparks, woodMetal        |
| Electromagnet | A big magnet: a switch thrown and a deep hum that holds; loose metal rattles on each pull; it powers down.                                                           | electricity, woodMetal, sfx    |

## Pyranda

| Skill                                | Kind       | Cast | Fires                                                 | Lasts                           | Cut short                              | Sounds today (yours) | Where they disagree                                                                          |
| ------------------------------------ | ---------- | ---- | ----------------------------------------------------- | ------------------------------- | -------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------- |
| Ember Lob<br>`ember-lob`             | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.97 (full range)       | shot 0–0.97                     | knocked out: goes on; stunned: goes on | cast 0–0.11          | fits                                                                                         |
| Chestnut Mortar<br>`chestnut-mortar` | zone       | 0    | 1 × at 0.6                                            | zone 0–0.67                     | –                                      | cast 0–0.46          | 1 of 1 later strikes have no sound of the skill's own                                        |
| Hot Coals<br>`hot-coals`             | zone       | 0    | 8 × at 0.37, 0.87, 1.37, 1.87, 2.37, 2.87, 3.37, 3.87 | zone 0–4.03                     | knocked out: goes on; stunned: goes on | cast 0–0.48          | lasts to 4.03, its sound ends at 0.48; 8 of 8 later strikes have no sound of the skill's own |
| Ember Curtain<br>`ember-curtain`     | screen     | 0    | 6 × at 0.13, 0.63, 1.1, 1.6, 2.1, 2.63                | zone 0–3.03                     | knocked out: goes on; stunned: goes on | cast 0–0.55          | lasts to 3.03, its sound ends at 0.55; 6 of 6 later strikes have no sound of the skill's own |
| Chestnut Storm<br>`chestnut-storm`   | creep      | 0.3  | 5 × at 0.9, 1.07, 1.2, 1.37, 1.5                      | wind-up 0–0.3; 5 × zone 0.3–1.6 | knocked out: goes on; stunned: goes on | cast 0.3–1.48        | wind-up silent 0–0.3; 5 of 5 later strikes have no sound of the skill's own                  |

Recorded: `apps/client/src/skill-audio/kits/pyranda.ts`.

## Glacelle

| Skill                          | Kind       | Cast | Fires                                             | Lasts                          | Cut short                              | Sounds today (yours) | Where they disagree                                                                                                 |
| ------------------------------ | ---------- | ---- | ------------------------------------------------- | ------------------------------ | -------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Rime Shard<br>`rime-shard`     | projectile | 0    | 1 shot, there 0.27 (300 px) to 0.8 (full range)   | shot 0–0.8                     | –                                      | cast 0–0.12          | fits                                                                                                                |
| Black Ice<br>`black-ice`       | zone       | 0.17 | 4 × at 0.53, 1.03, 1.53, 2.03                     | wind-up 0–0.17; zone 0.17–2.17 | knocked out: goes on; stunned: goes on | cast 0.17–0.62       | wind-up silent 0–0.17; lasts to 2.17, its sound ends at 0.62; 4 of 4 later strikes have no sound of the skill's own |
| Frost Bloom<br>`frost-bloom`   | zone       | 0.2  | 1 × at 0.7                                        | wind-up 0–0.2; zone 0.2–0.8    | –                                      | cast 0.2–1.11        | wind-up silent 0–0.2; 1 of 1 later strikes have no sound of the skill's own                                         |
| Frost Breath<br>`frost-breath` | cone       | 0    | 5 × on an enemy in it: 0.13, 0.33, 0.53, 0.7, 0.9 | breath 0–1                     | knocked out: ends it; stunned: ends it | cast 0–0.45          | lasts to 1, its sound ends at 0.45; 5 of 5 later strikes have no sound of the skill's own                           |
| Whiteout<br>`whiteout`         | zone       | 0.37 | 6 × at 0.67, 1.13, 1.57, 2.03, 2.5, 2.93          | wind-up 0–0.37; zone 0.37–3    | knocked out: goes on; stunned: goes on | cast 0.37–1.67       | wind-up silent 0–0.37; lasts to 3, its sound ends at 1.67; 6 of 6 later strikes have no sound of the skill's own    |

| Skill        | Sound idea                                                                                                                                                           | Recordings        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Rime Shard   | Ice: a crystal "tink". Three takes.                                                                                                                                  | sfx, ice          |
| Black Ice    | A frozen lake: a creak while it winds up; ice races out with a glassy slide; a faint creaking holds; a tick of frost on each pulse; it cracks up.                    | ice, snow, freeze |
| Frost Bloom  | Frost: petals crackle open while it grows; it freezes with a crack and "ting-ting".                                                                                  | freeze, ice, sfx  |
| Frost Breath | Cold breath: an airy blow holds exactly as long as she breathes, a sprinkle of ice on each chill; it stops short if she is stopped.                                  | wind, ice         |
| Whiteout     | Blizzard: a breath in while it winds up; the first gust and a crack; a soft howl holds with the storm; a gust of ice on each pulse; snow settles, the motif far off. | wind, freeze, ice |

## Halcyra

| Skill                              | Kind       | Cast | Fires                                            | Lasts         | Cut short | Sounds today (yours)     | Where they disagree  |
| ---------------------------------- | ---------- | ---- | ------------------------------------------------ | ------------- | --------- | ------------------------ | -------------------- |
| Aura Quill<br>`aura-quill`         | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.73 (full range) | shot 0–0.73   | –         | cast 0–0.08              | fits                 |
| Pinning Quill<br>`pinning-quill`   | projectile | 0    | 1 shot, there 0.2 (300 px) to 0.63 (full range)  | shot 0–0.63   | –         | cast 0–0.38              | fits                 |
| Focus Shot<br>`focus-shot`         | beam       | 0.4  | 1 × on an enemy in it: 0.4                       | wind-up 0–0.4 | –         | cast 0.4–0.95            | wind-up silent 0–0.4 |
| Halcyon Rewind<br>`halcyon-rewind` | rewind     | 0    | 1 × at 0                                         | instant       | –         | cast 0–0.5, burst 0–0.15 | fits                 |
| Skyline Lance<br>`skyline-lance`   | beam       | 0.6  | 1 × on an enemy in it: 0.6                       | wind-up 0–0.6 | –         | cast 0.6–1.9             | wind-up silent 0–0.6 |

| Skill          | Sound idea                                                                                                                         | Recordings         |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Aura Quill     | A feather: a thin whistle past the ear. Three takes.                                                                               | swishes            |
| Pinning Quill  | A heavy quill: "thwip", then a woody "thwack" and a ringing leash where it pins someone.                                           | swishes, woodMetal |
| Focus Shot     | Crystal and light: a tone narrows while she aims; a crack and a zing; the wind-up is cut off if she is stopped.                    | sfx, bangs         |
| Halcyon Rewind | Time: a shimmer played backwards, then "kee-kee" where she lands.                                                                  | bells, swishes     |
| Skyline Lance  | "Kee-kee": a tone draws tight for the whole wind-up, then a pause of nothing, and a piercing crack that rolls away over the court. | birds, bangs, sfx  |

## Sunbara

| Skill                        | Kind       | Cast | Fires                                           | Lasts       | Cut short                              | Sounds today (yours)      | Where they disagree                                                                          |
| ---------------------------- | ---------- | ---- | ----------------------------------------------- | ----------- | -------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| Sunseed<br>`sunseed`         | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.8 (full range)  | shot 0–0.8  | –                                      | cast 0–0.12               | fits                                                                                         |
| Yuzu Toss<br>`yuzu-toss`     | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.9 (full range)  | shot 0–0.9  | –                                      | cast 0–0.38               | fits                                                                                         |
| Warm Spring<br>`warm-spring` | zone       | 0    | 7 × at 0.27, 0.77, 1.27, 1.77, 2.27, 2.77, 3.27 | zone 0–3.53 | knocked out: goes on; stunned: goes on | cast 0–0.75               | lasts to 3.53, its sound ends at 0.75; 7 of 7 later strikes have no sound of the skill's own |
| Daybreak<br>`daybreak`       | nova       | 0    | 1 × at 0                                        | instant     | –                                      | cast 0–0.65, burst 0–0.15 | fits                                                                                         |
| Sunlink<br>`sunlink`         | tether     | 0    | –                                               | link 0–4.03 | knocked out: ends it; stunned: ends it | cast 0–1.3                | lasts to 4.03, its sound ends at 1.3                                                         |

| Skill       | Sound idea                                                                                                                                          | Recordings       |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Sunseed     | Warm pop, like a cork. Three takes.                                                                                                                 | pops             |
| Yuzu Toss   | Fruit: a juicy "boing" on the throw, a splash of yuzu where it lands.                                                                               | water, sfx       |
| Warm Spring | A hot spring: a plop and the motif; cosy bubbling holds as long as the spring; one round bubble on each heal; a last sigh of steam.                 | water, creatures |
| Daybreak    | Dawn: a warm chord swells quickly into a bright, soft burst.                                                                                        | bells, bangs     |
| Sunlink     | Sunlight: the motif as the link catches; a warm chord holds with it, glitter drifting; it lets go with a falling third, or at once if it is broken. | bells, theremin  |

## Astrabun

| Skill                          | Kind       | Cast | Fires                                            | Lasts          | Cut short | Sounds today (yours)                                                                    | Where they disagree                                    |
| ------------------------------ | ---------- | ---- | ------------------------------------------------ | -------------- | --------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Mallet Bop<br>`mallet-bop`     | melee      | 0    | 1 × on an enemy in it: 0                         | instant        | –         | cast 0–0.08                                                                             | fits                                                   |
| Moon Hop<br>`moon-hop`         | blink      | 0    | 1 × at 0                                         | instant        | –         | cast 0–0.36, burst 0–0.15                                                               | fits                                                   |
| Mochi Pound<br>`mochi-pound`   | pound      | 0    | 3 × at 0, 0.4, 0.8                               | instant        | –         | cast 0–0.12, burst 0–0.15, cast 0.4–0.52, burst 0.4–0.55, cast 0.8–0.92, burst 0.8–0.95 | 2 play the element's generic burst; others' are silent |
| Sticky Mochi<br>`sticky-mochi` | projectile | 0    | 1 shot, there 0.27 (300 px) to 0.67 (full range) | shot 0–0.67    | –         | cast 0–0.15                                                                             | fits                                                   |
| Full Moon<br>`full-moon`       | blink      | 0.37 | 1 × at 0.37                                      | wind-up 0–0.37 | –         | cast 0.37–1.52, burst 0.37–0.52                                                         | wind-up silent 0–0.37                                  |

| Skill        | Sound idea                                                                                               | Recordings         |
| ------------ | -------------------------------------------------------------------------------------------------------- | ------------------ |
| Mallet Bop   | Mallet: a hollow "bonk". Three takes.                                                                    | woodMetal          |
| Moon Hop     | Spring: "boing" up, a sparkle, soft feet down.                                                           | sfx, bells         |
| Mochi Pound  | Mochi: a squishy pound for each of the three hits, the last one the biggest.                             | water, woodMetal   |
| Sticky Mochi | Mochi: a gloopy throw, and a splat with a stretch where it sticks.                                       | water              |
| Full Moon    | The moon: a spring coils while it winds up; the octave "boing" and a giant soft crash, sparkles raining. | sfx, rumble, bells |

## Wombolder

| Skill                              | Kind       | Cast | Fires                              | Lasts                          | Cut short                              | Sounds today (yours) | Where they disagree                                                          |
| ---------------------------------- | ---------- | ---- | ---------------------------------- | ------------------------------ | -------------------------------------- | -------------------- | ---------------------------------------------------------------------------- |
| Rump Bump<br>`rump-bump`           | melee      | 0    | 1 × on an enemy in it: 0           | instant                        | –                                      | cast 0–0.12          | fits                                                                         |
| Burrow Rush<br>`burrow-rush`       | rush       | 0    | 1 × on an enemy in it: 0.23        | dash 0–0.37                    | –                                      | cast 0–0.52          | 1 of 1 later strikes have no sound of the skill's own                        |
| Bush Boomerang<br>`bush-boomerang` | projectile | 0    | 1 boomerang, turns 0.53, home 1.17 | shot 0–1.17                    | knocked out: ends it; stunned: goes on | cast 0–0.6           | fits                                                                         |
| Grudge Thump<br>`grudge-thump`     | taunt      | 0    | 1 × on an enemy in it: 0           | brace 0–1.5                    | knocked out: goes on; stunned: goes on | cast 0–0.6           | lasts to 1.5, its sound ends at 0.6                                          |
| Landslide<br>`landslide`           | rush       | 0.27 | 1 × on an enemy in it: 0.47        | wind-up 0–0.27; dash 0.27–0.77 | –                                      | cast 0.27–1.72       | wind-up silent 0–0.27; 1 of 1 later strikes have no sound of the skill's own |

| Skill          | Sound idea                                                                                                                           | Recordings              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| Rump Bump      | A fluffy "bwump". Three takes.                                                                                                       | breaking, sfx           |
| Burrow Rush    | Dirt: digging for as long as the charge, then a solid bump on whoever it meets.                                                      | rpg, breaking           |
| Bush Boomerang | A bush: leaves whir out, louder again on the way back, and a rustly catch; the whir follows the shot.                                | rustles, swishes        |
| Grudge Thump   | A stomp: "dun-dun" and a "hmph"; a low grumble holds while it braces; a snort as it lets go.                                         | breaking, creatures     |
| Landslide      | Rockfall: the ground grumbles while it winds up; "dun-dun" and boulders rolling for the whole rush; a crash on a hit; stones settle. | breaking, earth, rumble |

## Shadopus

| Skill                            | Kind       | Cast | Fires                                            | Lasts                          | Cut short                              | Sounds today (yours)            | Where they disagree                                                           |
| -------------------------------- | ---------- | ---- | ------------------------------------------------ | ------------------------------ | -------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| Tentacle Lash<br>`tentacle-lash` | melee      | 0    | 1 × on an enemy in it: 0                         | instant                        | –                                      | cast 0–0.08                     | fits                                                                          |
| Ink Jet<br>`ink-jet`             | projectile | 0    | 1 shot, there 0.23 (300 px) to 0.53 (full range) | shot 0–0.53                    | –                                      | cast 0–0.12                     | fits                                                                          |
| Ink Strike<br>`ink-strike`       | melee      | 0    | 1 × on an enemy in it: 0                         | instant                        | –                                      | cast 0–0.15                     | fits                                                                          |
| Ink Cloud<br>`ink-cloud`         | veil       | 0    | –                                                | stealth 0–2.53; haste 0–1.5    | knocked out: goes on; stunned: goes on | cast 0–0.4                      | lasts to 2.53, its sound ends at 0.4                                          |
| Kraken Grasp<br>`kraken-grasp`   | throw      | 0.27 | 1 × on an enemy in it: 0.77                      | wind-up 0–0.27; hold 0.27–0.77 | –                                      | cast 0.27–1.37, burst 0.77–0.92 | wind-up silent 0–0.27; 1 play the element's generic burst; others' are silent |

| Skill         | Sound idea                                                                                                                                           | Recordings             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Tentacle Lash | A wet "thwap". Three takes.                                                                                                                          | water, swishes         |
| Ink Jet       | Ink: a squirt with a gloop behind it.                                                                                                                | water                  |
| Ink Strike    | A swish and a sneaky, wet stab.                                                                                                                      | swishes, water         |
| Ink Cloud     | Ink: "poof", the motif sliding away; a quiet underwater hush holds for you alone while hidden, so it never gives you away; a drip as you show again. | water, swishes         |
| Kraken Grasp  | Tentacles: a squelch gathers while it winds up; a grab; a stretch holds while they are held; a hurl and a slam where they land.                      | water, swishes, rumble |

## Pangrove

| Skill                              | Kind     | Cast | Fires                                             | Lasts                       | Cut short                                       | Sounds today (yours)        | Where they disagree                                                                                                                                 |
| ---------------------------------- | -------- | ---- | ------------------------------------------------- | --------------------------- | ----------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scale Swipe<br>`scale-swipe`       | melee    | 0    | 1 × on an enemy in it: 0                          | instant                     | –                                               | cast 0–0.12                 | fits                                                                                                                                                |
| Tongue Grapple<br>`tongue-grapple` | grapple  | 0    | 1 × on an enemy in it: 0                          | dash 0–0.23                 | –                                               | cast 0–0.4                  | fits                                                                                                                                                |
| Scale Shrapnel<br>`scale-shrapnel` | shrapnel | 0    | 12 shots, there 0.3 (300 px) to 0.37 (full range) | 12 × shot 0–0.37            | –                                               | cast 0–0.23                 | fits                                                                                                                                                |
| Tunnel<br>`tunnel`                 | tunnel   | 0    | 1 × at 1                                          | underground 0–1             | knocked out: ends it; stunned: ends it          | cast 0–0.45, burst 1–1.15   | lasts to 1, its sound ends at 0.45; 1 play the element's generic burst; others' are silent                                                          |
| Leaf Storm<br>`leaf-storm`         | cyclone  | 0    | 1 × at 2.53; 3 × on an enemy in it: 0, 0.37, 0.77 | blades 0–2.53; brace 0–2.53 | knocked out: only brace stays; stunned: goes on | cast 0–1.2, burst 2.53–2.68 | lasts to 2.53, its sound ends at 1.2; 2 of 3 later strikes have no sound of the skill's own; 1 play the element's generic burst; others' are silent |

| Skill          | Sound idea                                                                                                                                            | Recordings             |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Scale Swipe    | Leaves and wood: a rustly swipe and a knock of scales. Three takes.                                                                                   | rustles, woodMetal     |
| Tongue Grapple | Tongue: a sticky "thwip!", and a zip as long as the pull.                                                                                             | water, swishes         |
| Scale Shrapnel | Scales: the motif's two knocks, then one burst of wood chips for all twelve, spraying to both sides.                                                  | woodMetal, swishes     |
| Tunnel         | Dirt: a dive; muffled digging holds while it is under; it bursts up in soil and leaves.                                                               | rpg, rustles, breaking |
| Leaf Storm     | A whirl of leaves: the motif and a rush; the whirl holds and turns with the blades; a slice of leaves on each hit; one last big gust throws them out. | rustles, wind, swishes |

## Mossloth

| Skill                      | Kind       | Cast | Fires                                                                                              | Lasts                       | Cut short                              | Sounds today (yours)          | Where they disagree                                                                                                                                                       |
| -------------------------- | ---------- | ---- | -------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seed Spit<br>`seed-spit`   | projectile | 0    | 1 shot, there 0.3 (300 px) to 0.8 (full range)                                                     | shot 0–0.8                  | –                                      | cast 0–0.08                   | fits                                                                                                                                                                      |
| Seedling<br>`seedling`     | seedling   | 0    | 1 × on an enemy in it: 0; grows at 1.5, 3.03; springs when stepped on (tested at 4: burst at 4.07) | zone 0–15.03                | knocked out: goes on; stunned: goes on | cast 0–0.38                   | lasts to 15.03, its sound ends at 0.38                                                                                                                                    |
| Sloth Time<br>`sloth-time` | timewarp   | 0    | –                                                                                                  | zone 0–3.03                 | knocked out: goes on; stunned: goes on | cast 0–0.9                    | lasts to 3.03, its sound ends at 0.9                                                                                                                                      |
| Lazy Swap<br>`lazy-swap`   | swap       | 0    | 1 × on an enemy in it: 0                                                                           | instant                     | –                                      | cast 0–0.6                    | fits                                                                                                                                                                      |
| Overgrowth<br>`overgrowth` | garden     | 0.3  | 6 × at 0.6, 1.1, 1.6, 2.1, 2.63, 2.8                                                               | wind-up 0–0.3; zone 0.3–2.8 | knocked out: goes on; stunned: goes on | cast 0.3–1.55, burst 2.8–2.95 | wind-up silent 0–0.3; lasts to 2.8, its sound ends at 1.55; 5 of 6 later strikes have no sound of the skill's own; 1 play the element's generic burst; others' are silent |

Recorded: `apps/client/src/skill-audio/kits/mossloth.ts`.

## The recordings the ideas would use

OpenGameArt pages whose only licence is CC0 1.0, read on 22 Dec 2026.

| Name        | Page                                                              | Author            |
| ----------- | ----------------------------------------------------------------- | ----------------- |
| bangs       | <https://opengameart.org/content/25-cc0-bang-firework-sfx>        | rubberduck        |
| bells       | <https://opengameart.org/content/bell-dingschimes>                | PWL               |
| birds       | <https://opengameart.org/content/ambient-bird-sounds>             | isaiah658         |
| breaking    | <https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx> | rubberduck        |
| buzz        | <https://opengameart.org/content/electric-buzz>                   | themightyglider   |
| creatures   | <https://opengameart.org/content/80-cc0-creature-sfx>             | rubberduck        |
| earth       | <https://opengameart.org/content/earth-element-magic-spell>       | qubodup           |
| electricity | <https://opengameart.org/content/electricity-game-sound-pack>     | faxcorp           |
| fire        | <https://opengameart.org/content/fire-crackling>                  | AntumDeluge       |
| flame       | <https://opengameart.org/content/catching-fire>                   | themightyglider   |
| freeze      | <https://opengameart.org/content/freeze-spell-0>                  | artisticdude      |
| ghostBreath | <https://opengameart.org/content/ghost-breath>                    | qubodup           |
| ice         | <https://opengameart.org/content/ice-breakingshattering>          | IgnasD            |
| panFlute    | <https://opengameart.org/content/wip-raw-pan-flute-audio>         | pattingthestar    |
| pops        | <https://opengameart.org/content/pop-sounds>                      | cogitollc         |
| rpg         | <https://opengameart.org/content/80-cc0-rpg-sfx>                  | rubberduck        |
| rumble      | <https://opengameart.org/content/muffled-distant-explosion>       | NenadSimic        |
| rustles     | <https://opengameart.org/content/20-rustles-dry-leaves>           | qubodup           |
| sfx         | <https://opengameart.org/content/100-cc0-sfx>                     | rubberduck        |
| sfx2        | <https://opengameart.org/content/100-cc0-sfx-2>                   | rubberduck        |
| snow        | <https://opengameart.org/content/4-dry-snow-steps>                | qubodup           |
| sparks      | <https://opengameart.org/content/electricity-sound-effects-0>     | BMacZero          |
| swishes     | <https://opengameart.org/content/swishes-sound-pack>              | artisticdude      |
| theremin    | <https://opengameart.org/content/theremin-sci-fi-sparkles>        | Zane Little Music |
| water       | <https://opengameart.org/content/40-cc0-water-splash-slime-sfx>   | rubberduck        |
| wind        | <https://opengameart.org/content/wind-whoosh-loop>                | SketchMan3        |
| wings       | <https://opengameart.org/content/dragon-flap-0>                   | VishwaJai         |
| woodMetal   | <https://opengameart.org/content/100-cc0-metal-and-wood-sfx>      | rubberduck        |
