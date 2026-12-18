# Story mode: the chapters

Seven chapters in the Spire's order, then a finale. Each is 30–45 minutes
on a first pass: about 25 minutes in ten short stages and 10–20 walking,
talking and poking about. Read [01-world-bible.md](01-world-bible.md)
first. Chapter 1 is written out in full in
[03-chapter-1.md](03-chapter-1.md); the others are outlines at the same
shape, to be detailed chapter by chapter when each is built.

## The shape every chapter shares

**The region.** A walkable map no bigger than the Plaza (2700 × 1700 world
px), with a village, a few paths, hidden corners, and the Keeper's arena at
the far end. Built with the Plaza's art kit and walking; one region is
loaded at a time. Regions unlock in order and stay open.

**Ten starred stages,** eight on the main trail and two behind side quests.
Every stage is a real fight on the game server against bots, Echoes or the
Keeper, with existing kits and existing courts: no new court art.

| #   | Stage                 | What it is                                                                         | Built on (today's code)                              |
| --- | --------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------- |
| T1  | The hello             | A duel with the chapter's lead: here a tussle is how you say hi                    | `Arena` + `BotBrain` (`apps/server/src/bot.ts`)      |
| T2  | A special rule        | One rule changes the fight (per chapter, below)                                    | room rules (`MUTATORS`), `ArcadeArena`               |
| T3  | Off-key Echoes        | Waves of Echoes shaken loose from the Spire by the wobble                          | the Spire's waves (`apps/server/src/spire.ts`)       |
| T4  | Side by side          | 2v2 with a lead champion as your ally                                              | `Arena`, teams, a bot ally                           |
| T5  | A second special rule | As T2                                                                              | as T2                                                |
| T6  | The partner           | An elite: the chapter's other lead, or an Echo Captain with one borrowed boss move | the Spire's elite floor (`SPIRE_ELITE_MECHANICS`)    |
| T7  | The gate              | Longer waves or a hold, at the arena's door                                        | waves, or the `crown` rule                           |
| T8  | The Keeper            | The raid, solo with two champion allies, then one story-only phase                 | `RaidArena` + its stand-in AI, a new `story` variant |
| S1  | Side stage            | Behind a side quest                                                                | any of the above                                     |
| S2  | Side stage            | Behind a side quest                                                                | any of the above                                     |

Off-key Echoes (vi: Echo lệch tông) are the story's ordinary opponents:
when the Hum wobbles, Echoes shake loose from the Spire and wander,
copying champions and causing small trouble. Tussling one rings it back in
tune and it pops like a soap bubble. Nobody is hurt, the Spire's "shadow
copies of the champions" stay what the game says they are, and the story
gets waves without inventing monsters.

**Stars.** Each stage has three, kept as you earn them (they need not come
from one run):

1. clear it;
2. a skill goal (under a par time, or finish above half health, or nobody
   down);
3. a story goal, particular to the stage ("without your ultimate", "never
   hit a copy", "with a champion of this element").

Thirty stars a chapter; chests at 10, 20 and 30
([05-rewards.md](05-rewards.md)).

**Four side quests,** each telling one piece of the region's past or of a
champion: two end in a side stage, two are errands (find, carry, match,
deliver). **Eight collectibles** hidden in the region. **A comic** of four
to eight panels opens and closes the chapter, with two or three single
panels in between; every one can be skipped.

**Difficulty.** A first clear has to be within a new player's reach; the
second and third stars are where skilled players (the owner's players,
30 Nov) find their fight. Bots: Easy in chapter 1's first stages, Normal
through most of the story, Hard for the partner stages from chapter 5 and
for third-star pars. These are starting points: each chapter is measured
with the balance bots before it ships (CLAUDE.md, "Balancing champions and
skills").

**Each chapter ends on its note.** The last panel letters the Keeper's
note as it rings true again: DO, RE, MI, FA, SOL, LA, TI (vi: ĐỒ, RÊ, MI,
FA, SON, LA, SI). Nobody in the story remarks on it. After chapter 7 the
scale hangs on TI, and the finale's last lettering is the note that
finishes it.

**The Plaza changes.** After each chapter the Plaza's fountain gets that
Keeper's jet back in its colour, and a traveller from the region turns up
among the townsfolk.

## Special rules, and where each comes from

| Rule                        | In the story                                                | Exists today?                                                                                                      |
| --------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Hold the hill               | A pillar's base, a dry patch, a spotlight, a brazier's ring | Yes: Crown Chase (`crown`, `ArcadeArena.crownZone`: moves every 15 s, hold 18 s)                                   |
| Things fall from the sky    | Rockfall, ember rain                                        | Yes: Meteor Mayhem (`ArcadeArena.tick`: every 3.2 s, 1.3 s warning)                                                |
| Ultimates charge 4× as fast | Dream logic; a power surge                                  | Yes: Ultimate Overload (`chargeUlt`)                                                                               |
| Waves                       | Off-key Echoes                                              | Yes: the Spire's waves                                                                                             |
| An ally fights beside you   | A lead champion; two in the Keeper's stage                  | Partly: bots fill team seats; in a raid an AI already plays a disconnected raider's champion (`RaidArena.standIn`) |
| No ultimate                 | "Don't wake the mountain", "library rules"                  | **No.** A new rule                                                                                                 |
| Protect someone             | Your pet, a lantern, a bubbled villager, the newborn        | **No.** A new rule: an escort that enemies target and you keep alive                                               |
| The Keeper's story phase    | One per Keeper, below                                       | **No.** A new raid variant beside `ascendant`, built from each raid's existing mechanics                           |

Arcade events can today only be played in the week they are on, and always
on the Conductor Ring (`apps/server/src/arcade.ts`). The story needs them
any week and on other courts: a small change to that file, listed in
[04-systems.md](04-systems.md).

---

## Chapter 1 · Earth · "A Mountain Doesn't Ask"

vi: "Núi Thì Không Nhờ Ai" · Keeper: Cragmuff · full detail in
[03-chapter-1.md](03-chapter-1.md)

- **Region: Stonewool Vale** (vi: Thung Lũng Len Đá). A dusty valley under
  the Raid Coliseum, drawn from what the Coliseum's art already puts
  outside its walls: "a dusty plain with a gladiators' camp, ruined
  columns, faceted rocks and amber crystals" (`world-art/coliseum.ts`).
  Areas: the Trail's end, **Pillarfoot** village, the Old Columns, the
  Amber Dig, the Gladiators' Camp, the Coliseum Gate.
- **Leads:** Wombolder (arc), Terradon; Pangrove passes through.
- **Trouble:** rockfalls block the road, the Coliseum's gates are shut, and
  Cragmuff charges anyone who comes close.
- **Arc.** Wombolder means to dig straight to Cragmuff and headbutt sense
  into it. Each plan is "bulldoze", and each bounces off. Terradon naps
  through most of it and wakes with the one useful thing: Cragmuff isn't
  attacking, it is holding. After the tussle, the quiet beat: Wombolder
  sits down and leans on the same wall.
- **Stages.** T1 hello with Wombolder · T2 **no ultimate** ("Don't wake the
  mountain": loud things bring rocks down) · T3 Echoes in the Old Columns ·
  T4 2v2 beside Terradon · T5 **rockfall** (Meteor Mayhem's rule) in the
  canyon · T6 Wombolder properly, no holding back · T7 **hold the pillar**
  (Crown Chase's rule) at the gate · T8 Cragmuff.
- **Courts:** Sandstorm Canyon, Crystal Hollow, the Spire's zone 1 court,
  Raid Coliseum.
- **The Keeper's story phase: "Hold the Mountain".** All fight you have
  gathered under Shared Meteors to split them, as the raid teaches. At the
  end Cragmuff stops attacking, turns its back and braces against the
  north wall. One last gold circle forms, far bigger than any before, on
  **Cragmuff**. Nothing tells you to. You, Wombolder and Terradon walk in
  and stand with it. The weight lands, split four ways, and nobody falls.
- **Clue:** "It's under me. It was never me."
- **Plaza:** the fountain's amber jet; a Pillarfoot stonemason takes up a
  bench.

## Chapter 2 · Water · "Tide's Out"

vi: "Lúc Triều Rút" · Keeper: Tidelotl

- **Region: Pearlwater Shallows** (vi: Đầm Ngọc Trai). A stilt village on
  tidal flats beside the Lagoon, from the Lagoon's art: a reef, "two sunken
  ruins", "a wreck and an anchor", and "Tidelotl's stone idol and its
  steps" (`world-art/lagoon.ts`). Areas: **Driftdock** village (boats
  parked on its roofs), the Flats (walkable only at low tide: the region's
  clock is the tide), the Wreck, the Idol Steps, the Lagoon's rim.
- **Leads:** Tidefin (arc), Glacelle; Mossloth is asleep in the marsh.
- **Trouble:** the tide comes whenever it likes, usually at tea time.
  Townsfolk drift past in bubbles. Tidelotl announces each flood as a royal
  decision.
- **Arc.** Tidefin wants this done alone and fast, and would rather nobody
  mentioned the family resemblance. It keeps racing ahead and having to
  swim back for the party. Glacelle freezes one flood into a slide and
  becomes the town's favourite. The quiet beat: Tidelotl, stranded on an
  island, small and floppy ("It flops onto the island instead of the
  water", the raid guide's own line): "When the tide's out, everybody
  leaves." Tidefin, who always leaves first, stays: "Tide comes back. So
  do we."
- **Stages.** T1 hello with Tidefin, timed (it insists) · T2 **hold the dry
  patch** (the hill is the only ground above water and it moves) · T3
  Echoes on the Flats · T4 2v2 beside Glacelle · T5 **protect** a bubbled
  villager until the bubble drifts home · T6 Glacelle, cold and serious ·
  T7 waves on the Idol Steps · T8 Tidelotl.
- **Courts:** Lily Marsh, Frostbite Lake, the Spire's zone 2 court, Lagoon.
- **Story phase: "Low Tide".** The water drains right out. Tidelotl lands
  on the middle island and can't get off; it panics and bubbles everyone,
  itself included. You pop your allies out (the raid's rescue), and then
  there is nothing to hit. The island grows (the raid's Spring Tide trait
  makes islands bigger) until all four of you fit. Stand on it together
  until the tide walks back in.
- **Clue:** "It's not from the sea. The sea would've told me."
- **Side quests** (sketch): the boat on the bakery roof; a message in a
  bottle that is 200 years late (Terradon's handwriting); Mossloth's
  seedlings keep getting flooded, and it isn't worried ("Things grow.").

## Chapter 3 · Shadow · "The One With the Shadow"

vi: "Đứa Có Bóng" · Keeper: Inkpurr

- **Region: Inkwell Gardens** (vi: Vườn Nghiên Mực). The night garden
  round the Lantern Yard, from its art: "cobbled paths, clipped hedges with
  cats' eyes, topiary, flower beds, trees, a lily pond under a stone
  bridge, a teahouse, stone lanterns and strings of paper lanterns"
  (`world-art/lantern-yard.ts`). Always night here. Areas: **Teahouse Row**,
  the Hedge Maze, the Lily Bridge, the Lantern Workshop, the Yard's gate.
  Lanterns you relight stay lit, so the map brightens as you play.
- **Leads:** Duskveil (arc), Shadopus; Mystowl knows how it ends and won't
  say.
- **Trouble:** every lantern in the gardens is out. Grinning copies of
  Inkpurr are everywhere, rearranging the hedge maze. Nobody can find their
  own front door.
- **Arc.** Duskveil has come to be terrifying and keeps getting "aww".
  Shadopus, who hides for fun, is first to see that Inkpurr is hiding for
  real: its copies have started to smudge and it can't tell which one is
  itself. The quiet beat is the raid's own rule turned round: "Only the
  real one casts a shadow." Duskveil hangs its lantern beside the real one
  (its raid trick: "its light reveals it") and says: "Copies don't have
  one of these. You do. That's you."
- **Stages.** T1 hello with Duskveil ("Boo!") · T2 **protect the lantern**
  across the Hedge Maze · T3 Echoes in the dark, lit only where lanterns
  are · T4 2v2 beside Shadopus · T5 **no ultimate** ("Hush. Teahouse
  rules.") · T6 an Echo Captain with Inkpurr's Shadow Lunge · T7 waves at
  the gate while eight lanterns are relit · T8 Inkpurr.
- **Courts:** Neon Rooftop, Crystal Hollow, the Spire's zone 3 court,
  Lantern Yard.
- **Story phase: "Lights On".** Every lantern goes out, and for once
  nothing attacks. The yard fills with copies, all backing away from you.
  Carry Duskveil's lantern through them. One of them has a shadow. Don't
  hit it. Stand next to it in the light until the count runs out (the same
  seconds in lantern light that cleanse a curse in the raid). The copies
  walk back into it one by one.
- **Clue:** "Whatever it is, it has no shadow yet. Too new."
- **Side quests** (sketch): the lamplighter who is afraid of the dark; the
  teahouse's guest book, signed by the same paw 40 times; a shadow that got
  left behind on a wall.

## Chapter 4 · Psychic · "What the Dream-Eater Dreams"

vi: "Thú Ăn Mơ Mơ Thấy Gì" · Keeper: Snoozaku

- **Region: Dozy Heights** (vi: Đỉnh Lim Dim). A town on floating stones
  in the dusk clouds round the Cloud Deck, from its art: "floating stepping
  stones, a moored airship", "sleeping sheep clouds", and "Snoozaku's nest
  of cushions and pillows under a gilded crescent" (`world-art/cloud-deck.ts`).
  Areas: **Pillow Port** (the airship dock), the Stepping Stones, the
  Observatory, the Sheep Field, the Nest. Residents are asleep where they
  stand; you wake them to talk and they doze off mid-sentence, so dialogue
  here comes in halves.
- **Leads:** Astrabun (arc), Mystowl; Auralynx meditates, the only one
  wide awake.
- **Trouble:** everyone is asleep, and dreams are leaking: two stages are
  played tiny, inside them.
- **Arc.** Snoozaku has been eating everyone's bad dreams so they could
  rest, and is so full of nightmares that it can't wake. Nobody asked what
  it dreams about. Astrabun hops away from every hard moment, as it has
  from the homesickness it never mentions; here it stays, and pounds mochi
  through the night. Mystowl foresaw all of it except its own nap. The
  quiet beat: "Try this. It's mochi. It doesn't mean anything. It's just
  nice."
- **Stages.** T1 hello with Astrabun (it keeps blinking out of the comic
  panel) · T2 a dream: **ultimates charge 4× as fast**, on the Toy Box ·
  T3 nightmare Echoes on the Stepping Stones · T4 2v2 beside Mystowl · T5 a
  dream of snacks: **things fall from the sky**, on the Sweet Kitchen · T6
  Mystowl, who knows what you'll do · T7 waves at the Nest while Astrabun
  pounds (protect the mortar) · T8 Snoozaku.
- **Courts:** Toy Box, Sweet Kitchen (both already drawn with tiny
  fighters), the Spire's zone 4 court, Cloud Deck.
- **Story phase: "Its Dream".** You are the Dreamer, as one raider always
  is, but this time the dream is Snoozaku's own: four runes, and the party
  steps them with you while nightmare Echoes crowd in. The last rune's pad
  holds no strike. Astrabun's mochi is on it. Step on it. Snoozaku wakes,
  yawning, and asks if anyone else is hungry.
- **Clue:** "I tasted a dream I don't know. Green. Like rain on dirt.
  Whoever dreams it has never been awake."
- **Side quests** (sketch): return five dreams to their sleepers; the
  airship captain's logbook, each page written asleep; a sheep cloud that
  wandered off.

## Chapter 5 · Light · "Main Character"

vi: "Nhân Vật Chính" · Keeper: Prismell

- **Region: Prism Promenade** (vi: Đại Lộ Lăng Kính). A glasshouse
  boulevard leading to the Sun Atrium, from its art: "fluted Ionic columns
  under a glass roof, with potted palms, crystal statues, fountains", "a
  back wall of sunburst stained glass" (`world-art/sun-atrium.ts`). Areas:
  the Promenade (a runway, really), **Glasshouse Row**, the Mirror Garden,
  the Shade (the one dim corner, where the town naps in shifts), the
  Atrium doors. Everyone wears sunglasses. Mirrors along the way can be
  turned, and turning them is how paths are lit and secrets found.
- **Leads:** Lumoth (arc), Sunbara; Halcyra arrives fashionably late.
- **Trouble:** Prismell's Glare is on full, day and night. Nobody has
  slept. The plants have a tan.
- **Arc.** For one moment Prismell's rainbows came out grey, and it has
  kept the brightness at maximum ever since so nobody can look closely.
  Lumoth, who cannot pass a lamp, can't stop flying at it, and slowly sees
  that the brightest thing in the room is the one afraid of the dark.
  Halcyra provides a second main character, a vanity duel, and then respect
  between two creatures who polish crystal daily. The quiet beat is
  Sunbara's: it sits down in the full Glare, shuts its eyes and sunbathes.
  "You're very warm. It's nice." Nobody has said anything kind to Prismell
  that wasn't about its sparkle.
- **Stages.** T1 hello with Lumoth, who is looking at something shiny · T2
  **hold the spotlight** (the hill is a spotlight; it moves) · T3 Echoes in
  the Mirror Garden · T4 2v2 beside Sunbara, who heals you · T5 a relay:
  **protect** the mirror that carries the beam · T6 Halcyra, from very far
  away · T7 waves at the doors with the Glare pulsing (look away, as in the
  raid) · T8 Prismell.
- **Courts:** Bamboo Dojo, Lily Marsh ("at golden hour", as its art says),
  the Spire's zone 5 court, Sun Atrium.
- **Story phase: "Encore".** The Glare whites out the atrium. The sunbeam
  has to reach the heart, raider to raider, as in the raid, but the chain
  is one short: Halcyra's beak, Lumoth's dust, and a gap. You are the last
  link. Stand in it. The shield breaks, nobody strikes the heart, and the
  comic turns to full colour for one page.
- **Clue:** "It's off-key, darling. It isn't wrong. It's new. I know a
  debut when I hear one."
- **Side quests** (sketch): the shade-seller with nothing left to sell; a
  snail-sized fan club (Mossloth's snail sent a letter); Halcyra's lost
  monocle, which turns up in a magpie's collection of shiny things.

## Chapter 6 · Fire · "Come Down"

vi: "Xuống Đây Đi" · Keeper: Lumiwick

- **Region: Candlewax Peaks** (vi: Núi Sáp Nến). A village on the warm
  slopes under the Sky Terrace, from its art: "a volcanic field", "candle
  niches", "offering urns", "lava rivers", "obsidian spires", "wax-drip
  candle formations" (`world-art/sky-terrace.ts`). Areas: **Hearthhollow**
  village, the Wax Steps, the Chestnut Grove, the Wish Wall (where the
  lantern festival's wishes hang, unsent), the Terrace stair. Every cold
  hearth you light warms a house and opens its door.
- **Leads:** Pyranda (arc), Cindrake; Lumoth flies up at night to keep
  Lumiwick company.
- **Trouble:** Lumiwick won't come down, and without it no fire in the
  village stays lit. The soup is cold. The lantern festival is off. It
  cackles at all of this from a great height.
- **Arc.** Lumiwick's flame flickered when the Hum slipped. It believes a
  lantern only comes down when it has gone out, so it stays up and laughs,
  loudly, so nobody guesses. Cindrake wants to fight the sky. Pyranda, who
  "hides in its fluffy tail when caught", knows hiding when it sees it:
  "You're not smug. I hide in my tail. You hide in the sky." The quiet
  beat: Lumiwick, landed, very small without the altitude: "…It didn't go
  out." Pyranda: "No. And look, you can go back up. We'll hold the string."
- **Stages.** T1 hello with Pyranda, who apologises throughout · T2
  **ember rain** (things fall from the sky) · T3 Echoes on the Wax Steps ·
  T4 2v2 beside Cindrake · T5 **hold the brazier's ring** (the hill) · T6
  Cindrake, who has wanted this all chapter · T7 **protect** the village
  campfire through the night · T8 Lumiwick.
- **Courts:** Sandstorm Canyon, Crystal Hollow, the Spire's zone 6 court,
  Sky Terrace.
- **Story phase: "A Place to Land".** A gale snuffs all three braziers.
  They relight only while all three rings are held at once (the
  Ascendant's Bound Wicks), and there are three of you: Cindrake takes one,
  you take one, and Pyranda, alone and shaking, takes the third. Hold them
  through the ember rain. Lumiwick comes down slowly, of its own accord,
  and nobody strikes the open heart. It lands in Pyranda's tail.
- **Clue:** "From up here? One tiny green light, down at the Spire's foot.
  Thought it was a bug."
- **Side quests** (sketch): deliver the festival's unsent wishes; 47
  chestnuts, counted (Pyranda's number in the Lobby); the blacksmith's
  forge, cold since the Hum slipped.

## Chapter 7 · Electric · "Two Hearts, One Storm"

vi: "Hai Trái Tim, Một Cơn Bão" (the Ascendant Twins' own line) ·
Keepers: the Storm Twins

- **Region: Coilworks** (vi: Xưởng Cuộn Dây). A works town round the
  Conductor Ring, from its art: "riveted steel deck plates with blue
  conductive seams", "a works floor", "tesla coils crackling at the
  corners" (`world-art/conductor-ring.ts`). Areas: **Sparkside**
  (the town), the Tram Line (stopped), the Switchyard, the Magnet Yard
  (everything metal is stuck to everything else), the Ring. Half the town
  is charged plus and half minus: switches you throw swap which doors open.
- **Leads:** Coilemur (arc), Voltkit; Auralynx listens.
- **Trouble:** the Twins are bickering. Blackouts, surges, a stopped tram.
  Voltkit is stuck to Coilemur's tail for most of the chapter.
- **Arc.** Theirs is the last note of seven, the one that most wants the
  note after it, and there isn't one. Fizz wants to fix it now; Crackle
  wants to sleep on it; each is sure the other is the one off-key. They
  pull opposite ways on the ribbon and neither will let go, in case it
  snaps. Coilemur, whose whole kit is not letting go, watches and goes
  quiet. The quiet beat: the ribbon slack at last. "We weren't pulling
  apart. We were both pulling toward the next note. There isn't one."
  Coilemur lets Voltkit off its tail. Voltkit stays where it is.
- **Stages.** All three arcade rules, on their home court. T1 hello with
  Voltkit and Coilemur at once (they are attached) · T2 **ultimates charge
  4× as fast** (a surge) · T3 Echoes in the Switchyard · T4 2v2 beside
  Coilemur · T5 **hold the hill** as the power fails section by section ·
  T6 a pair of Echo Captains, to be finished within five seconds of each
  other (the third star) · T7 **things fall from the sky** (the coils are
  throwing sparks) · T8 the Storm Twins.
- **Courts:** Neon Rooftop, Conductor Ring (the arcade events' own court),
  the Spire's zone 7 court.
- **Story phase: "In Sync".** They can't finish together: whenever one
  tires the other surges. The Ascendant's Short Circuit is "shared by
  standing on the beam together". Stand on the ribbon, between them, with
  Coilemur and Voltkit, and carry the charge across until both bars are
  level. Then they ring, once, together.
- **Clue:** "We're the last note. There's supposed to be one more."
  Auralynx: "There. Below us. Someone is singing, badly."
- **Side quests** (sketch): find the tram driver (stuck to the tram);
  re-pair forty odd socks, plus with minus; the works' night-shift band,
  missing its eighth player.

## Finale · Nature and Aura · "The Eighth Note"

vi: "Nốt Thứ Tám" · no Keeper to tussle; one to meet

- **Region: the Roots** (vi: Miền Rễ). Back to Stonewool Vale, at night,
  with all seven Keepers' colours in the sky; then down through Pangrove's
  tunnel into a root cavern under the Coliseum. The Vale is chapter 1's
  map with new light and new residents (every traveller met along the way
  has come), so the finale adds one small new map, not two.
- **Leads:** Mossloth and Auralynx, with Terradon, Pangrove and Halcyra.
  All eighteen champions by the last page.
- **Beats** are the six of "The finale's twist" in the world bible.
- **Stages** (five, fifteen stars).
  1. **The sprout knows.** Follow Pangrove's sprout across the Vale: waves
     of off-key Echoes of the seven chapter leads, the wobble at its worst.
  2. **Down.** A descent through the tunnel: hold each landing (the hill)
     while Pangrove digs the next.
  3. **Shh.** Among the roots, Echoes close in on the humming: **protect**
     Fawnfare, who is trying not to make a sound.
  4. **The Octave.** The seven Keepers arrive one by one and each adds its
     note, the way its raid taught: stand with Cragmuff under the weight,
     share Tidelotl's island, stand in Inkpurr's lantern light, step
     Snoozaku's rune, be the link in Prismell's beam, hold Lumiwick's ring,
     stand on the Twins' ribbon. About twenty seconds each, with Fawnfare
     following you from one to the next. Seven mechanics the player has
     already learned, and each now means "together".
  5. **First Tussle.** Fawnfare against you, one on one. It has one move, a
     headbutt that does 1 damage. You cannot lose. The stage ends when it
     lands one. **DO!**
- **Last pages.** Auralynx on Aura. Mossloth: "Told you it would sort
  itself out." Terradon: "You said that a hundred years ago." Mossloth:
  "And was I wrong?" The Plaza fountain with eight jets.
- **After the story:** the regions stay open for stars, side quests and
  collectibles; Fawnfare trots round the Plaza for players who finished.

---

## Region names

Accepted by the owner on 17 Dec, in English and Vietnamese (as the lead
relayed). Places are translated in the game (the courts are), so each
still needs its Spanish, Chinese, Japanese and Korean at build time. The
village names were not part of that answer and stay working names.

| Ch.    | Region              | Vietnamese        | Village        |
| ------ | ------------------- | ----------------- | -------------- |
| 1      | Stonewool Vale      | Thung Lũng Len Đá | Pillarfoot     |
| 2      | Pearlwater Shallows | Đầm Ngọc Trai     | Driftdock      |
| 3      | Inkwell Gardens     | Vườn Nghiên Mực   | Teahouse Row   |
| 4      | Dozy Heights        | Đỉnh Lim Dim      | Pillow Port    |
| 5      | Prism Promenade     | Đại Lộ Lăng Kính  | Glasshouse Row |
| 6      | Candlewax Peaks     | Núi Sáp Nến       | Hearthhollow   |
| 7      | Coilworks           | Xưởng Cuộn Dây    | Sparkside      |
| Finale | the Roots           | Miền Rễ           | (the Vale)     |

## What each chapter needs that the game doesn't have

| Chapter | New art                                                                                                | New rules                               |
| ------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| All     | Region map (ground, props, residents) in the Plaza's kit; comic panels are composed from existing rigs | Story stage rooms, stars, the quest log |
| 1       | Stonewool Vale; resident sprites                                                                       | no ultimate; the `story` raid variant   |
| 2       | Pearlwater Shallows; a tide that changes the walkable ground                                           | protect                                 |
| 3       | Inkwell Gardens at night; lantern lighting (the Plaza's night lights do this already)                  | none new                                |
| 4       | Dozy Heights; sleeping residents                                                                       | none new                                |
| 5       | Prism Promenade; turnable mirrors                                                                      | none new                                |
| 6       | Candlewax Peaks; hearths                                                                               | none new                                |
| 7       | Coilworks; switches                                                                                    | none new                                |
| Finale  | the root cavern; **Fawnfare** (a small rig)                                                            | the Octave's sequence                   |

After chapter 2, a chapter is mostly content: a map, words and stage data.
That is the point of building the rules first.
