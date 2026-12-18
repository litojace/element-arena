# Chapter 5 in full: "Main Character"

vi: "Nhân Vật Chính" · Light · Keeper: Prismell (id `prismatail`) ·
leads: Lumoth (arc) and Sunbara; Halcyra arrives fashionably late ·
40–50 minutes on a first pass.

Checked against origin/main `758ede8` (18 Dec, 11:44 AM PT). The facts
were read at `29cdd54` while GitHub answered 503, then every source file
named in section 14 was diffed against `758ede8`: none had changed.

Design only. Reward numbers are [05-rewards.md](05-rewards.md)'s; fight
numbers (health, pars) are starting points, to be measured with the
balance bots before the chapter ships.

## 1. The chapter as a stage list

The form that ships first ([04-systems.md](04-systems.md), "Order"): the
chapter's card on the world map opens a trail of ten stops, with the comic
between them (panel numbers from section 10). What a main quest does in
the region (turn the garden's mirrors, follow Sunbara through the doors)
is a panel here.

| After    | Comic                                                      | Then | Opens     |
| -------- | ---------------------------------------------------------- | ---- | --------- |
| the card | panels 1–5a                                                | T1   |           |
| T1       | panel 6                                                    | T2   |           |
| T2       | panel 7                                                    | T3   | S1        |
| T3       | panels 8–9                                                 | T4   |           |
| T4       | panel 10                                                   | T5   |           |
| T5       | panel 11                                                   | T6   |           |
| T6       | panel 12                                                   | T7   | S2        |
| T7       | panels 13–14 (the Keeper)                                  | T8   |           |
| T8       | panels 15–20, the cliffhanger 21–22, the next-chapter card |      | chapter 6 |

S1 and S2 open as side stops, each with a one-panel set-up: Waltz at the
edge of the Shade, too bright to nap (S1); Trinket on its doorstep with
Halcyra's monocle on a cushion (S2). The side quests' errands, the
collectibles and their pages wait for the region (04-systems.md, step 11);
their coins are paid then, once.

## 2. The region: Prism Promenade

vi: Đại Lộ Lăng Kính. A glass-roofed boulevard that runs east to the Sun
Atrium's doors: marble underfoot with gold seams, fluted columns either
side, potted palms, crystal statues and fountains. It is what the Sun
Atrium's own art puts round its hall: "fluted Ionic columns under a glass
roof, with potted palms, crystal statues, fountains, hanging baskets, a
reflecting rill, a back wall of sunburst stained glass, sunbeams slanting
in and prism glints scattered about" (`apps/client/src/world-art/sun-atrium.ts`).

Size: 2400 × 1400 world px (the Plaza is 2700 × 1700). You enter at the
west arch; the Atrium's doors are at the east end. Three **glare walls**
cross the Promenade: sheets of light so bright you can't see through them
(drawn as a white haze that fades in as you come near; nothing blinks).
Each is lifted by turning the right mirrors to throw the light elsewhere,
and that is the chapter's work.

```
 0                600               1200              1800             2400
 +-----------------+-----------------+-----------------+-----------------+
 |  THE MIRROR GARDEN: hedges, eight mirrors on posts  [T3]   (c4)       |
 |   (c1)        mirror M1      M2          M3   (c3)      rooftop (c5)  |
 |                   :           :           :           (bounce pad)   |
 | WEST ARCH    GLASSHOUSE ROW         THE PROMENADE (the runway)        |
 | [T1] =======  houses of glass ==G1== fountains, statues ==G2==+       |
 | sunglasses    [T2] (c2)        |     photo spot (c6)          |       |
 | stall          Trinket's [S2]  |     [T4]                     G3      |
 |                                |                              |       |
 |   reflecting rill ~~~~~~~~~~~~~+       THE LANCER'S COURT  +--+-----+ |
 |                                |       [T5]  (c7)          | ATRIUM | |
 |  THE SHADE: a vine pergola,    |                           | DOORS  | |
 |  hammocks, Fern's stall [S1]    +---- the long colonnade ---+ [T6]   | |
 |  (c8, under the last hammock)         [T7]                 | [T8]   | |
 +-----------------+-----------------+-----------------+--------+--------+
   ==  the main road      G1 G2 G3  glare walls (lifted by main quests 2, 3, 5)
   [T1]–[T8], [S1], [S2]  stage doors        (c1)–(c8)  rainbow drops
```

| Area                   | What is there                                                                                                                                          | Opens                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| **West Arch**          | The way in from the world map, a sunglasses stall (free, help yourself), and the first lamp Lumoth can't pass                                          | at once                      |
| **Glasshouse Row**     | The village: eight glasshouses either side of the road, every curtain shut; Madame Sunny's doorstep; Trinket's house of shiny things; the notice board | after main quest 1           |
| **The Mirror Garden**  | Clipped hedges and eight tall mirrors on posts that turn when hit (as the raid's mirrors do). Echoes drift between them                                | after main quest 2           |
| **The Promenade**      | The runway: fountains, crystal statues, the photo spot. Halcyra makes its entrance here                                                                | main quest 3 (glare wall G1) |
| **The Lancer's Court** | A sunken marble court before the colonnade, held by an Echo Captain                                                                                    | main quest 4 (G2)            |
| **The colonnade**      | The long walk of columns to the doors                                                                                                                  | main quest 5 (G3)            |
| **The Atrium Doors**   | Bronze doors, ajar; light pours out of the gap like water                                                                                              | main quest 6                 |
| **The Shade**          | The one dim corner: a vine pergola where the town naps in shifts, in hammocks. Fern sells shade here                                                   | always (off the road)        |
| Hidden: the rooftop    | The glass roof's ridge over the garden, reached from a bounce pad (side quest 1)                                                                       | side quest 1                 |

How the Promenade shows the trouble: it is midnight and it looks like noon.
Every resident wears sunglasses; the palms have a tan (their leaves are
drawn a shade darker on the side facing east); curtains are drawn; nobody
has slept. Once a minute the light from the Atrium swells and every shadow
on the map shortens, then eases back. After the chapter the Promenade has
a night for the first time in weeks: lamps on, stars over the glass roof,
the sunglasses in a basket by the arch, and on clear mornings a rainbow on
the Atrium's wall with one gray band in it, which Prismell keeps.

## 3. Who lives here

The champions are the game's own. The small residents are the pets' kin,
in looks the Shop already sells (`packages/shared/src/pets.ts`), none used
by another chapter (agreed with the chapters 2–4 session; see section 14).

| Who                | Drawn as                        | Where                         | Personality (the Shop's line for that look, where there is one)                                                                          |
| ------------------ | ------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Lumoth**         | the champion                    | everywhere, mostly near lamps | "Ooh, a lamp! No. Focus. …Ooh, a lamp." Can't stop looking at the Atrium. vi: "mình"                                                     |
| **Sunbara**        | the champion                    | the marsh terrace, then you   | "Hi friend! You're my friend now. No refunds." The only one in town without sunglasses. Unbothered. vi: "mình"                           |
| **Halcyra**        | the champion                    | arrives at T4                 | "Longest reach in the arena. Iconic, I know." A second main character. Polishes its beak daily. vi: "mình"                               |
| Wombolder, Tidefin | the champions                   | the opening and the stinger   | the hunt from chapter 4; they go home to watch the Plaza's fountain                                                                      |
| **Madame Sunny**   | Sproutling, Sunflower Sovereign | her doorstep, Glasshouse Row  | "Turns to face you like the sun." Has turned to face the Atrium for weeks and has a crick in her stem. The Row's oldest; calls you "con" |
| **Waltz**          | Sproutling, Rose Waltz          | the Shade's edge              | "Twirls a petal scarf on every turn." A kid who can't nap and won't admit it; twirls instead                                             |
| **Gilt**           | Shellkin, Golden Fortress       | the photo spot                | "A shell of solid gold, set with gems. Iconic." Prismell's biggest fan. Runs its fan club. Owns nine pairs of sunglasses                 |
| **Trinket**        | Shellkin, Treasure Shell        | its house of shiny things     | "Gems grew on its shell. Pirates are jealous." Collects anything that sparkles, including things still attached to people                |
| **Flash**          | Quillpup, Party Pup             | the West Arch                 | "Always dressed for a party, invited or not." Hands out sunglasses. Treats the Glare as a party nobody else came to                      |
| **Sir Gleam**      | Quillpup, Sky Paladin           | the Atrium Doors              | "Gold helm, white fur, a vow to the light." Guards the doors. Has stared into the light on duty for weeks and sees spots                 |
| **Fern**           | Quillpup, Mossy                 | the Shade                     | "Naps in the forest so long it grew moss." Sells shade. Has run out, and now there's no room in its own shop for a nap                   |
| **Prismell**       | the raid boss                   | the Sun Atrium                | "A sparkly, main-character snail" (`raid-roster.ts`). A star giving an interview. "Darling." vi: "ta", and "cưng" to everyone else       |

Residents speak in short bubbles when you stand near and press the Plaza's
interact button; a gold mark means they have something for you, the green
tick (`--tx-ok`) that their quest is done, as in chapter 1.

## 4. Main quests

| #   | Quest                  | Steps                                                                                                                                                                                                     | Stage | Opens                             |
| --- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------- |
| 1   | **Ooh, Shiny**         | Take sunglasses from Flash's stall (`find`). Walk east; Madame Sunny tells you what the Glare is (`talk`). A lamp, and Lumoth flying at it. Say hi the usual way (T1)                                     | T1    | Glasshouse Row, the Mirror Garden |
| 2   | **The Glare**          | Sunbara floats in a pond on the marsh terrace, the only one not hiding. Two Echoes are bothering it, in light that makes every hit sting (T2). Afterwards it tags along                                   | T2    | the Shade path (side quest 2)     |
| 3   | **The Mirror Garden**  | Lumoth knows which way the mirrors should face (it has stared at them for weeks). Hit each to turn it, as in the raid (`find` ×3). Echoes come with the turning (T3). The last mirror lifts glare wall G1 | T3    | the Promenade                     |
| 4   | **Spotlight**          | At the photo spot Halcyra arrives, late. Lumoth also wants the photo. So does an Echo. Settle it (T4)                                                                                                     | T4    | glare wall G2                     |
| 5   | **Prism Lances**       | An Echo Captain of Halcyra holds the Lancer's Court with Prismell's own lances. Halcyra is offended. Go with Sunbara (T5)                                                                                 | T5    | glare wall G3, the colonnade      |
| 6   | **From Very Far Away** | Halcyra has counted: you stole two of its scenes. A duel, at range, its way (T6)                                                                                                                          | T6    | the Atrium Doors                  |
| 7   | **The Atrium Doors**   | Sir Gleam can't see who is at the door for spots. Echoes pour out of the gap whenever it opens. Hold the doorway (T7)                                                                                     | T7    | the Atrium                        |
| 8   | **Main Character**     | Sunbara goes in first. Prismell (T8), then the closing comic                                                                                                                                              | T8    | chapter 6 on the world map        |

## 5. Side quests

Four. Each tells one piece of the Promenade's past and pays 30 coins and
20 XP once, plus its page and, where it has one, its side stage's first
clear.

### 1. Lights Down (errand) · from Fern

- **Starts:** after main quest 2. Fern has sold its last parasol. The Shade
  is full and the rest of the town is awake.
- **Steps:** (1) Ride the bounce pad by the garden wall to the glass roof's
  ridge (the Plaza's bounce pad: `packages/shared/src/plaza.ts`, "a bounce
  pad throws you higher"). (2) On the ridge, three roof mirrors face the
  town. Hit each to turn it away. (3) Come down: the Row's west end has a
  shadow, the first in weeks, and Fern has customers.
- **Tells:** the Promenade used to have **Lights Down**, an hour after
  sunset when Prismell dimmed its shell and the whole street went to bed.
  Fern napped through every one of them, and woke for the last: "I opened
  one eye. The rainbow on the wall went gray. One second. Then the light
  came up and never went down."
- **Pays:** 30 coins, 20 XP, the page **"Lights Down"**, and the rooftop's
  rainbow drop (c5).

### 2. The Shade (side stage S1) · from Waltz

- **Starts:** after main quest 2. Waltz can't nap: Echoes keep wandering
  into the Shade, and every one of them is shiny.
- **Steps:** (1) Find Waltz at the Shade's edge, pretending to be wide
  awake. (2) Lumoth offers to guard the hammocks. It is, after all, a
  night-light. (3) Clear the Shade with Lumoth, quietly (S1).
- **Tells:** Lumoth isn't drawn to light because it likes to look. It
  looks after people in the dark: "Scared of the dark? I've got you." is
  what it says to the kids at Lights Down. With no dark left, it has had
  nobody to look after, and it has been flying at lamps all month.
- **Pays:** 30 coins, 20 XP, the page **"Night-Light"**, friendship with
  Lumoth, and S1's first clear.

### 3. Fan Mail (errand) · from Gilt

- **Starts:** after main quest 3. Gilt runs Prismell's fan club, and the
  club's newest member's letter is lost.
- **Steps:** (1) The letter came by slow post and fell in the fountain at
  the photo spot. Fish it out (the Plaza's fishing: cast at the glint).
  (2) It is soggy; dry it on a sunny bench (stand by it 5 s). (3) Read it:
  it is from a snail, the one in Mossloth's moss garden. Deliver it to the
  Atrium's letterbox (after main quest 6; until then it waits in your bag).
- **Tells:** Prismell has answered every fan letter it has ever had, by
  hand, in glitter. This one has waited three weeks. The snail's letter
  says: "Dear Prismell. I am also a snail. Mossloth says hi. Mossloth says
  it will sort itself out. Love, Snail." In the closing comic Prismell's
  reply goes out, in glitter.
- **Pays:** 30 coins, 20 XP, the page **"Fan Mail"**.

### 4. Costume Change (side stage S2) · from Trinket

- **Starts:** after main quest 6. Halcyra's monocle, the little lens it
  checks its beak's polish through, has gone. Trinket has it, on a
  cushion, and won't give it back for nothing.
- **Steps:** (1) Hear Halcyra out: "That's mine. I polish with that." (2)
  Trinket wants a show: a costume parade, four fighters, a new outfit
  every round. (3) Win the parade (S2). Trinket hands the monocle back and
  keeps the sunglasses.
- **Tells:** one pane of the Atrium's sunburst window is a kingfisher.
  Halcyra sat for it, years ago, and Prismell polished the glass itself.
  "Crystal beak, polished daily" learned its polishing there.
- **Pays:** 30 coins, 20 XP, the page **"The Kingfisher Pane"**,
  friendship with Halcyra, and S2's first clear.

## 6. Collectibles: eight rainbow drops

Small cut-glass drops that each throw a thumb-sized rainbow on the ground.
Found by eye: as you come near, the drop's rainbow fades in on the floor
beside it and fades out as you leave (no blink), and a soft chime rises as
you get closer, for phones played with sound. All eight give the page
**"Rainbow Drops"** and 60 coins.

| #   | Where                                                                                             |
| --- | ------------------------------------------------------------------------------------------------- |
| c1  | In the Mirror Garden's west hedge, seen only once mirror M1 is turned (its light finds it)        |
| c2  | In Madame Sunny's window box, where she has been facing the wrong way to see it                   |
| c3  | Behind mirror M3, on its post's base                                                              |
| c4  | On the garden's top hedge, reached by a dash-jump off the stepping stones                         |
| c5  | On the glass roof's ridge (side quest 1)                                                          |
| c6  | In the photo spot's frame, top corner: stand in the spot and it is in your picture                |
| c7  | In the Lancer's Court, at the end of the lane the Echo Captain's lances always miss               |
| c8  | Under the last hammock in the Shade, where it is dark enough to see a rainbow drop's glow at last |

## 7. The stages

Ten, thirty stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`); waves and the elite use the Spire's court
in its zone 5 look ("a radiant sanctum of crystal and gold",
`apps/client/src/spire-court-art.ts`). "Echo" means an off-key Echo: a
champion's kit on a bot. Two stages are one on one (T1 and T6). Rules are
this chapter's share of the budget in [02-chapters.md](02-chapters.md):
**Glass cannon**, **Orb rain**, **Fighter roulette**.

| Stage | Name                  | Kind   | Court                    | The fight                                                                                                                                                                         | Rule                                                                                     | ★ 2 (skill)                                    | ★ 3 (story)                                                |
| ----- | --------------------- | ------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------- |
| T1    | Ooh, Shiny            | duel   | Bamboo Dojo              | Lumoth (Normal), first to two rounds                                                                                                                                              | none                                                                                     | Win a round above half health                  | Never be stunned by Eyespot Flash                          |
| T2    | The Glare             | teams  | Lily Marsh               | You and Sunbara against Echoes of Halcyra and Lumoth (Normal), first to two rounds                                                                                                | **Glass cannon** (`glass`: "Every hit deals 50% more damage.")                           | Sunbara never goes down                        | Win a round being hit fewer than five times                |
| T3    | The Mirror Garden     | waves  | the Spire's zone 5 court | Three waves of Echoes (2, 3, 3) in the Spire's roles: front-liner, caster, skirmisher (Normal)                                                                                    | none                                                                                     | Never go down                                  | In every wave, knock out its caster first                  |
| T4    | Spotlight             | ffa    | Bamboo Dojo              | Four-way, each for itself: you, Halcyra, Lumoth (Normal) and an Echo of Sunbara (Normal), first to two rounds                                                                     | **Orb rain** (`orbs`: "Orbs appear twice as often.")                                     | Win both rounds                                | Pick up more orbs than anyone else in a round you win      |
| T5    | Prism Lances (lesson) | elite  | the Spire's zone 5 court | You and Sunbara against Echo Captain Halcyra, who borrows Prismell's prism lances; an Echo of Sunbara joins it at half health (Normal): the Spire's floor 45, "The Lancer's Ring" | the elite's prism lances                                                                 | Be hit by at most one prism lance              | Win without dashing                                        |
| T6    | From Very Far Away    | duel   | Lily Marsh               | Halcyra (Hard), first to two rounds                                                                                                                                               | none                                                                                     | In a round you win, never be hit by Focus Shot | Win a round in which a pond's surge splashes Halcyra twice |
| T7    | The Atrium Doors      | waves  | the Spire's zone 5 court | Three waves (3, 3, 4), the last one at Hard                                                                                                                                       | none                                                                                     | Never go down                                  | Hit three Echoes with one ultimate                         |
| T8    | Main Character        | keeper | Sun Atrium               | Prismell, with Lumoth and Halcyra beside you, then "Gray Is a Color" (section 8)                                                                                                  | the raid, `story` variant                                                                | Nobody goes down, allies included              | Never be blinded by the Glare                              |
| S1    | The Shade             | teams  | Bamboo Dojo              | You and Lumoth against Echoes of Halcyra and Sunbara (Normal), first to two rounds                                                                                                | none                                                                                     | Lumoth never goes down                         | Win a round without being hit by a projectile              |
| S2    | Costume Change        | ffa    | Lily Marsh               | Trinket's parade: you and three Echoes (Normal), a random fighter for everyone each round, first to three rounds                                                                  | **Fighter roulette** (`random`: "Everyone gets a random fighter each round (no rites).") | Win two rounds in a row                        | Land an ultimate in three different rounds                 |

Notes:

- **Star goals** are facts the game server knows or counts in the fight:
  rounds won, health, downs (an ally's dizzy spell counts), statuses
  applied and by which skill (Eyespot Flash's stun, the Glare's blindness),
  hits taken, the role of each Echo knocked out and in what order, orbs
  picked up, prism-lance hits, dashes used, a hazard's hits on an enemy
  (Lily Marsh's pond surge), projectile hits, ultimates cast and whom they
  hit. None depends on what the client says.
- **T1's third star is the Glare in small.** Eyespot Flash stuns "those
  aiming at you" (`characters.ts`, Lumoth): don't aim at it while its
  wings open. The raid's Glare asks the same ("Turn your aim away from
  Glare", the raid's Solar Crown line), and so does the story phase.
- **The lesson stage is T5.** Three lanes fan out from the captain, one on
  you: "sidestep into a gap before they fire" (`SPIRE_ELITE_MECHANICS.lances`,
  `packages/shared/src/spire.ts`). The third star asks for the sidestep
  without a dash, because in the phase you hold the beam inside a small
  ring and a dash takes you out of it.
- **T4 and Orb rain.** Orb rain makes orbs come twice as often; the
  free-for-all's bots already pick up orbs as they fight, so it needs no
  objective hint. The third star makes the orbs the spotlight.
- **T6 and the ponds.** Lily Marsh's "two lily ponds slow you. Each one
  surges every 7 seconds (they take turns) and splashes everyone out"
  (`ARENAS`): lead Halcyra, who keeps its distance, into a pond as it
  surges. A Hard bot keeps a sniper's range; Halcyra's hit points are the
  frailest in the game ("Longest reach in the arena, frailest body",
  `characters.ts`), so it is beatable at range and up close.
- **S2's roulette** already plays with bots (the searched roulette,
  `FILL_MATCH`, 02-chapters.md's rule budget). The third star counts
  ultimates cast that hit, in three different rounds (three different
  fighters' ultimates).
- **Mirror matches.** Walking in as Lumoth and duelling Lumoth (T1), or as
  Halcyra into T6, gets the twin line: Lumoth: "Nice wings. Familiar.
  Fluffier?"; Halcyra: "Nice beak. Familiar. Mine's shinier."
- **Encore** (after a stage's third star): every bot at Hard; Prismell at
  the party rule's Encore setting (a party of two people's health and
  rhythm, no self-revive: 04-systems.md, section 3a). T7's last wave is
  already Hard, so its Encore makes all three waves Hard. No coins; the
  chapter's ten Encores ring its stamp.
- Picking a fighter: the pick room, as for any match. Pets come along and
  their powers work, as in every fight where no enemy is a person
  (docs/pets.md).

## 8. T8: Prismell, and "Gray Is a Color"

### The fight before it

Prismell's raid as players know it ("Relay the sunbeam to its heart";
"pass the sunbeam raider to raider till it hits the heart and shatters
the shield", `packages/shared/src/raid-roster.ts`), made a story stage.

- **Its three chapters keep their names and lessons**, with less health so
  the stage runs three to four minutes: **Dawn** (vi Bình Minh), "Carry
  skylight through mirrors into the shielded heart."; **High Noon** (Chính
  Ngọ), "Follow reflected lanes. Escape through the halo gap."; **Solar
  Crown** (Vương Miện Mặt Trời), with the solo rule, "one continuous
  connection for 2 seconds" (`apps/client/src/i18n/areas/raid/data-en.ts`,
  `data-vi.ts`). No rites: the story stage has none, so a chapter change is
  a line in the callout row.
- **The party rule** (04-systems.md, section 3a): Prismell's health,
  rhythm and pressure are a party of one person's, with its self-revive;
  it targets an ally about a third as often as you; an ally at 0 health
  sits dizzy for 6 s and stands up at half health; the allies' damage to
  it is scaled down. The relay's hold is the solo one (`prismRelayHold`:
  1 s, 2 s in the third chapter, `packages/shared/src/raid-prismatail.ts`),
  because the hold reads the party size and the party is one person.
- **The allies: Lumoth and Halcyra.** Their raid tricks are the game's own
  (`RAID_BOSS_PERKS.prismatail`, `packages/shared/src/raid.ts`), cast on
  cue with one callout line each:
  - Lumoth, **Radiant Flare**: "For 4 seconds, light reaching you fans out
    through nearby allies." Cue: the first time you take the skylight's
    beam in each chapter. Line: "Sharing is caring!" (vi: "Chia sẻ là
    yêu thương!").
  - Halcyra, **Skyline Lance**: "Cuts every Prism Lance lane it crosses."
    Cue: a Prism Lance fan locked on you while you carry the light. Line:
    "Lanes? Cut. You're welcome." (vi: "Làn? Cắt rồi. Khỏi cảm ơn.").
  - Sunbara has no trick against Prismell (it is not in the table), so it
    is not seated: it sits in the Glare beside the Keeper in the comic
    (panel 13), and is still there after.
- **What the fight teaches, and keeps:** pick up the light at the skylight
  ring, hit a mirror to turn its arrow 45°, carry the beam (it "burns 6
  health per second, and lances seek whoever carries it"), leave the fan's
  wedge, escape through the halo's teal gap, and **look away from the
  Glare** ("hold Look away until the flash ends", `raid/ui-en.ts`). The
  phase asks for the last two together: hold a beam and look away from
  the thing you are passing it past.

**The Keeper's story AI** (04-systems.md, section 3a). On main the
stand-ins look away when a Glare is drawn, step out of a lance or
refraction lane, and one of them walks to a mirror and hits it until its
arrow points onward; in the third chapter, with a party, they split two
ways (`botHint`, `apps/server/src/raid-prismatail.ts`). New for the story:

| Behavior                                                                                  | Exists on main?      |
| ----------------------------------------------------------------------------------------- | -------------------- |
| Look away on the Glare; leave lance and refraction lanes                                  | yes (`botHint`)      |
| Turn a mirror that points the wrong way                                                   | yes, one stand-in    |
| **Relay to the player:** stand as a link between the skylight and you, inside both ranges | new                  |
| Lumoth's Radiant Flare and Halcyra's Skyline Lance on their cues, with their lines        | new (scripted casts) |
| Phase: walk to links 1 and 2 and hold them; look away on each Glare, then look back       | new                  |

### The story phase: "Gray Is a Color" (relay, in time)

Prismell won't dim. So the party carries its light for it, and the light's
end is the stained-glass wall, not the heart.

1. **It won't dim.** At 5% health (damage stops there, as it does at each
   chapter's line in the raid), the shield stays up and stops mattering.
   Prismell curls tight in its shell, right in front of the window, and
   turns the Glare all the way up: from anywhere you could pass the light
   to the glass, the Keeper is in the way, so aiming at the window is
   aiming at Prismell.
   Its bar reads **Shining** (vi: **Đang Chói**). It can't be hit. The
   court goes pale, and the back wall's sunburst window, all seven panes
   of it, goes dark against the brightness. The callout line: "It won't
   dim. Carry its light to the glass." (vi: "Nó không chịu dịu. Mang ánh
   sáng của nó tới tấm kính.")
2. **The chain.** The skylight ring is lit. Halcyra walks into it: link
   one. Lumoth stops halfway to the wall, wings shut, facing away from
   Prismell: link two. A third ring, the size of the raid's brazier circle
   (65 px), glows on the floor before the window, inside the beam's reach
   of Lumoth and of the glass: **yours**. Stand in it and the beam comes
   to you.
3. **The move: hold the beam on the glass, and keep time.** Aim at the
   window. While your aim is on it and the beam is unbroken, the panes
   fill with plain white light, one every 1.5 s: seven panes, ten and a
   half seconds of holding.
4. **What pushes back.** Prismell keeps two of its attacks:
   - **The Glare**, every 4 s, with the raid's 1.8 s wind-up (the crest
     brightens and the court's shadows shorten as it builds). It blinds
     whoever aims within 30° of Prismell, and the window is right behind
     it. Turn your aim away before the flash, as the raid teaches, then
     back to the glass. Facing it as it flashes blinds you for the raid's
     1.5 s and you drop the beam. Panes don't fill while you look away;
     they don't empty either.
   - **Prism Lances**, three locked lanes fanned at you every 6 s, as in
     T5: sidestep into a gap inside your ring. A lance hit knocks the beam
     off you.
     Halcyra casts Skyline Lance once, on the second fan, and cuts it
     ("Lanes? Cut. You're welcome."). Lumoth says one line on the first
     Glare and never turns round: "Not looking. Not looking. Holding." (vi:
     "Không nhìn. Không nhìn. Giữ đây.")
5. **How it is lost.** The beam breaks when you are blinded, when a lance
   hits you, or when you stand outside your ring for a full second. Then
   the lit panes go dark together and the phase starts again at once from
   step 2, never the fight's start, with Halcyra's line: "Darling. Again,
   with feeling." (vi: "Cưng ơi. Lại lần nữa, diễn có hồn vô.") After a third
   miss it eases: the Glare's wind-up grows to 2.6 s and each fan fires
   only its middle lane.
6. **How it ends.** The seventh pane lights. Prismell's own light goes out
   of the beam and into the glass, and the window throws its rainbow
   across the whole atrium, and the rainbow is gray: pearl, silver, slate,
   pewter, smoke, dove and stone. The Glare is gone. The stage ends on
   **"Prismell dims."** (vi: **"Prismell dịu lại."**), not "defeated!".

**Why it works.** All fight the sunbeam has been a weapon: you pass it
raider to raider so it breaks a shield. At the end the same relay breaks
nothing. It carries the light Prismell can't stop making to the one place
that turns light into a rainbow, in front of everyone, which is exactly
what it has been afraid of. And the Glare, which all fight you have looked
away from to stay safe, is now the thing you look away from to keep
carrying someone else's light. The lesson stage taught the sidestep; T1
taught not looking at the bright thing; the phase asks for both at once,
in time, while holding still.

**What it needs.** The raid's relay as it is (`traceLight`, the skylight,
the solo hold), with a new target: the window, as a relay end with seven
panes and a fill timer (data, beside `PRISMATAIL.mirrors`). A "Shining"
variant of the shared holding state in which the Keeper can't be hit but
keeps two of its attacks (Glare, Prism Lance), on a phase timer of its own.
Three rings on the floor for the links (the raid draws its skylight ring
and inlaid rings already, `raid-prismatail-atrium.ts`). Two scripted walks
and holds for the allies. The gray rainbow: the raid's own rainbow light
(`PRISM_COLORS`) with a gray palette for this stage's ending only.

**Effects.** Nothing new where the raid's own will do: the Glare's build
and flash, the beam, the lances. The panes fill with a fade (an alpha ramp,
0.4 s each); the gray rainbow spreads across the floor over 2 s and holds.
The Glare's flash is the raid's own and comes at most once every 4 s,
well under three flashes a second (CLAUDE.md, "Effects fade in and out").
Reduce motion: the camera doesn't shake, the Glare's flash is a fade to a
still pale frame and back, the rainbow appears whole after a fade.

**Encore:** the fight at the health and rhythm of a party of two people,
without the self-revive; the phase's Glare comes every 3.5 s and every fan
fires three lanes even after misses.

## 9. The hunt, the mystery and the cliffhanger

- **Prismell's fear:** for one moment its rainbow came out gray, and it is
  terrified of being _seen_ gray. It turned the light up so far that
  nobody can look at it closely. It doesn't think it is the wrong note; it
  thinks it is about to be found out as a main character with a flaw.
- **The questions** ([02-chapters.md](02-chapters.md), "The mystery
  thread"):
  - **Answered:** chapter 4's short loop, _where do we start looking?_
    Chapter 4 ends with Auralynx pointing south, "Start where nobody's
    slept in weeks.", at a light on the horizon that never sets; panel 2
    arrives under it and quotes it back. Panel 3 says what the light saw: Madame Sunny: "The night the rainbows went gray, Prismell
    turned its light all the way up." / "It hasn't blinked since.
    Neither have we." (vi: "Cái đêm cầu vồng hóa xám, Prismell vặn đèn lên
    hết cỡ." / "Từ đó nó hổng chớp mắt. Tụi này cũng vậy.") Start with the
    light; what it saw is Prismell's to say (panel 18).
  - **Kept alive:** M1, why the Hum is wrong (panel 8: the gray band in
    the garden's rainbow, the same night it all began); M5, what the wrong
    note is (panel 18: "it went quiet"; it hides).
  - **Opened:** the short loop to chapter 6, _who sees everything from up
    there?_ Panel 21: Prismell: "Ask the one who sees everything from up
    there." / "It hasn't come down in weeks." (vi: "Hỏi kẻ thấy hết mọi
    thứ từ trên cao kia." / "Nó không chịu xuống mấy tuần nay rồi.")
- **The clue,** said once, by Prismell (panel 18): "I turned my light on
  it, darling, and it went quiet. Something that hides from a spotlight is
  up to no good." (vi: "Ta rọi đèn vào nó, cưng à, là nó im re. Thứ gì
  trốn đèn sân khấu thì chắc chắn chẳng tốt lành.") It fits the culprit
  reading, and it points nowhere in particular: something hid, and hiding
  looks guilty. The World Notebook's "Clues" page keeps it.
- **What the party believes at the end:** the wrong note is real, it hid
  the moment a light found it, and that is what something up to no good
  does. **Who wants to fight it:** Tidefin and Wombolder (since chapter
  4), and now Halcyra, who wants to "find it first, from very far away".
  Lumoth says nothing about fighting; it is the only one who looks at the
  gray band and smiles.
- **Left for hindsight, never pointed at:** in the Shade (S1's set-up
  panel) Waltz, half asleep, hums one note, and the hammocks sway in time
  with it. No color, no word on it.
- **The moment:** the comic, drawn all chapter in the Glare's white wash,
  turns to full color for one page, and the color is gray: the gray
  rainbow thrown across the atrium (the phase's step 6, then panel 16).
  Every page before it is bleached; this one has deep shadows, a dark
  floor, the stained glass glowing and a rainbow of grays across all of
  it.
- **The rise:** at the start, the hunt has a direction: the brightest
  Keeper saw something. At the end, the wrong note hides from light on
  purpose, and an off-key Echo has walked all the way to the Plaza, wearing
  your face.
- **The Plaza after** ([02-chapters.md](02-chapters.md), "The hunt"): the
  fountain gets Prismell's yellow jet back, Gilt takes up a bench and
  hands out spare sunglasses, and an off-key Echo wanders the Plaza's
  edge, which pops like a soap bubble when you walk up to it.
- **The cliffhanger:** panels 21 and 22. Prismell sends you on, to "the one
  who sees everything from up there"; the camera finds one small light,
  very high over the peaks to the north. Then the Plaza at night: an Echo
  of you, by the fountain, facing it as if listening; it pops when you
  walk up, and the fountain's jets falter. Who is up there is chapter 6's
  first answer (Lumiwick). Then the next-chapter card.

## 10. The comic, panel by panel

A **motion comic** with the game's real rigs ([07-chapter-template.md](07-chapter-template.md),
section 10; [04-systems.md](04-systems.md), section 4). Poses are the
rig's own (`AnimationState`, `apps/client/src/animation/controller.ts`:
idle, blink, walk, run, wave, hurt, defeat, victory, dash, jump, land,
basic, skill0–3), moods its own (`Mood`, `apps/client/src/creature-design.ts`:
happy, hurt, dizzy, focus). "You" is your own champion in your own skin.
Lines marked † are the champion's own Lobby lines, word for word
(`apps/client/src/i18n/areas/quips/en.ts` and `vi.ts`), with their keys.
Depth layers come from the Sun Atrium's own art (`world-art/sun-atrium.ts`:
columns, glass roof, palms, crystal statues, fountains, the stained-glass
wall) and, for the Plaza, the Plaza's.

**The Glare wash.** Every panel on the Promenade before the phase is drawn
under the Glare: a white wash over the whole panel (a pale overlay at
about 35%, highest near the Atrium's side), short shadows, everyone in
sunglasses. It is a layer of the backdrop, so it slides with the far
layer. Panel 16 is the first panel without it. Under Reduce motion the
wash stays and holds still.

**Sunglasses** are a prop drawn over each rig's eyes from the front view
(a small dark band on the face layer); they come off in panel 19.
Everything else is the rigs as they are.

### Opening (before T1)

#### Panel 1 · establishing · eye level, from the west arch · 4.5 s

Draw: Prism Promenade from its west arch, at midnight, bright as noon.
Far: the Sun Atrium at the end of the boulevard, its doors ajar, a blade
of white light pouring out of the gap; the sunburst window above them too
bright to see. Middle: the boulevard, fountains, crystal statues, two rows
of glasshouses with every curtain shut; potted palms, tanned on the side
facing the light. Near: the arch's column, left, with a sunglasses stall
leaning on it. Stars in the sky, faint, washed out. The Glare wash over
all of it, strongest at the far end. The eye goes to the blade of light.
Motion: camera pans slowly right and pushes toward the Atrium (4.5 s,
easing out); the near column slides out of frame, the far layer barely
moves. 2.5 s: the light swells once and every shadow shortens, then eases
back (an alpha ramp, no flash). Bubbles: the caption at 1.0 s. Lettered
sound: none. Shake: none. Sound: a high, thin shimmer; a fountain.
EN: _Caption:_ Prism Promenade. It's midnight. Nobody told the light.
VI: _Chú thích:_ Đại Lộ Lăng Kính. Đang nửa đêm. Mà chưa ai báo cho ánh sáng biết.

#### Panel 2 · medium · eye level · 4 s

Draw: under the arch, you (center), Wombolder (left) and Tidefin (right),
all three squinting, focus mood (eyes narrowed). Flash, a Quillpup in a
party hat, holds up three pairs of sunglasses from the stall, happy. Far:
the boulevard in the wash; middle: the three of you; near: the stall's
counter, bottom edge, with a sign "FREE".
Motion: camera holds, then pushes in slightly (4 s). 0.3 s: Flash plays
wave, holding out the glasses. 1.0 s: Wombolder's bubble. 2.4 s:
Tidefin's. 3.2 s: a sunglasses band appears over each of your faces with a
quick fade (0.2 s). Lettered sound at 3.2 s: **clik clik clik**, small,
cream with a gold shadow. Shake: none. Sound: three small clicks.
EN: **Wombolder:** "Start where nobody's slept in weeks." Well. Nobody's slept.
<br> **Tidefin:** Sunglasses. At midnight. Somebody here saw something.
VI: **Wombolder:** "Bắt đầu từ chỗ cả tháng nay không ai ngủ được." Đúng chỗ
rồi. <br> **Tidefin:** Kính râm. Lúc nửa đêm. Chắc ở đây có ai thấy gì đó.

Wombolder quotes Auralynx's last words in chapter 4 ("Start where nobody's
slept in weeks.", vi "Bắt đầu từ chỗ cả tháng nay không ai ngủ được."),
which sent the party here.

#### Panel 3 · close · slightly low · 4 s

Draw: Madame Sunny, a Sproutling in its Sunflower Sovereign look, on her
doorstep, her flower turned hard toward the Atrium and away from you;
her stem has a crick in it. Focus mood. Far: the Atrium's glow, out of
focus; middle: her glasshouse door, curtain shut; near: a window box,
right, with a rainbow drop in it that she can't see (c2's spot).
Motion: camera holds on her (4 s). 0.6 s: she tries to turn to you and her
flower stays pointing east (a small hurt mood, then focus). Bubbles at
0.9 s and 2.4 s. Shake: none. Sound: a creak, like a sunflower stem.
EN: **Madame Sunny:** The night the rainbows went gray, Prismell turned its
light all the way up. <br> **Madame Sunny:** It hasn't blinked since. Neither have we.
VI: **Bà Sunny:** Cái đêm cầu vồng hóa xám, Prismell vặn đèn lên hết cỡ.
<br> **Bà Sunny:** Từ đó nó hổng chớp mắt. Tụi này cũng vậy.

#### Panel 4 · wide · eye level · 4 s

Draw: the arch again, from inside the Promenade looking west: Wombolder
and Tidefin walking out of it, back toward the world map's road, both
glancing back. You in the foreground, right, back to us, facing them.
Far: the dark road outside the arch, the first real night in the panel;
middle: the two leaving; near: your shoulder.
Motion: camera holds wide. 0.3 s: both play walk, away. Bubbles at 0.8 s
(Wombolder) and 2.2 s (Tidefin). 3.0 s: they're through the arch; the
night outside closes round them. Shake: none. Sound: footsteps going.
EN: **Wombolder:** The fountain back home dipped again. Somebody should watch it.
<br> **Tidefin:** I'll go. Fast. …I'll wait for you there.
VI: **Wombolder:** Đài phun nước ở nhà lại tụt nữa. Phải có ai canh chứ.
<br> **Tidefin:** Mình về. Lẹ. …Rồi mình đợi bạn ở đó.

#### Panel 5 · medium · eye level, tracking · 3.5 s

Draw: a lamp post on the boulevard, its glass head glowing. Lumoth flies
at it from the left, wings wide, focus mood, then catches itself in the
air a wing's width from the glass, and turns its head to you (center
right, idle). Far: the glasshouses; middle: the lamp and Lumoth; near: a
palm frond, top left, framing.
Motion: camera tracks Lumoth from left to the lamp (1.5 s), then holds.
0.0 s: Lumoth plays dash. 1.5 s: plays land (in the air, a stop), then
idle; mood focus → happy at 2.2 s as it sees you. Bubble at 1.6 s.
Lettered sound at 1.4 s: **bonk** (small, it nearly hit the glass), cream
with a Light-yellow shadow (`--el-light`). Shake: none. Sound: a soft
flutter, a tiny glass tink.
EN: **Lumoth:** Ooh, a lamp! No. Focus. …Ooh, a lamp. † (`quips.lumoth.lamp`)
VI: **Lumoth:** Ồ, cái đèn! Hông. Tập trung. …Ồ, cái đèn. †

#### Panel 5a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, Lumoth hovering, idle, sunglasses
slipping down its face.
Motion: camera holds. The two choices fade in, one after the other, as
ink blocks; the chosen one turns cream. After either, Lumoth's bubble.
Sound: none.
EN: ▸ Hi? <br> ▸ That's a lamp, friend. <br> **Lumoth:** You're shiny too.
New ones get a tussle, right? Right.
VI: ▸ Chào? <br> ▸ Đó là cái đèn đó bạn. <br> **Lumoth:** Bạn cũng lấp lánh
nè. Mặt mới là phải vờn một trận ha? Ha.

### Along the way

#### Panel 6 · close · eye level · 4 s (after T1)

Draw: Lumoth sitting on the Dojo's floor, dizzy (stars, a grin),
sunglasses crooked. It is looking past you, east, at the glow over the
rooftops, and its face goes soft. You beside it, idle. Far: the Atrium's
glow over the glass roofs; middle: you two; near: a stone lantern, left.
Motion: camera pushes in slowly on Lumoth (4 s). 0.5 s: mood dizzy →
happy. 2.0 s: mood happy → focus as it looks east. Bubbles at 0.8 s and
2.4 s. Shake: none. Sound: a faint, high shimmer from the east.
EN: **Lumoth:** It won't turn down. Nobody's slept in weeks. The palms have a tan.
<br> **Lumoth:** And I can't stop looking at it. It's SO pretty.
VI: **Lumoth:** Nó hổng chịu giảm. Mấy tuần nay hổng ai ngủ. Cây cọ rám nắng luôn.
<br> **Lumoth:** Mà mình hổng rời mắt được. Nó ĐẸP quá trời.

#### Panel 7 · medium · high angle · 4.5 s (after T2)

Draw: the marsh terrace from above. Sunbara floats on its back in a lily
pond in the full Glare, eyes shut, yuzu on its head, happy, the only
creature on the map without sunglasses. Two popped Echoes' soap-bubble
rings fade on the water. You and Lumoth on the bank, looking down at it.
Far: the boulevard's roofs; middle: the pond; near: lily pads, bottom.
Motion: camera holds high, then pulls out a little (4.5 s). 0.4 s: a slow
ripple round Sunbara. Bubbles at 0.8 s, 2.2 s, 3.4 s. Shake: none.
Sound: water, a frog, a contented sigh.
EN: **Sunbara:** Hi friend! You're my friend now. No refunds. † (`quips.sunbara.friend`)
<br> **Sunbara:** Everyone's hiding from the light. <br> **Sunbara:** I think
the light's lonely.
VI: **Sunbara:** Chào bạn thân! Giờ là bạn rồi, hổng đổi trả. † <br>
**Sunbara:** Ai cũng trốn ánh sáng hết trơn. <br> **Sunbara:** Mình nghĩ ánh
sáng đang cô đơn á.

#### Panel 8 · wide · low angle · 5 s (after T3)

Draw: the Mirror Garden, the last mirror just turned by your hit (you at
right, basic pose finished, idle). Its beam leaves the garden and, for a
moment, a rainbow lies across the hedge wall at left; one of its seven
bands is gray. Waltz (Rose Waltz) at the hedge's foot, pointing up. Madame
Sunny beside it, turning away. Far: the glass roof; middle: the rainbow
on the hedge; near: a mirror's post, right.
Motion: camera tilts up from the mirror to the hedge (2 s). 2.0 s: the
rainbow fades in on the hedge (0.5 s). 3.5 s: the Glare swells and the
rainbow fades out under it (0.6 s, an alpha ramp: no snap). Bubbles at
2.6 s and 3.6 s. Shake: none. Sound: a glassy chime, then the shimmer
swelling over it.
EN: **Waltz:** Did the rainbow just go…? <br> **Madame Sunny:** Hush, con.
We don't talk about that.
VI: **Waltz:** Ủa cái cầu vồng vừa bị…? <br> **Bà Sunny:** Suỵt, con. Chuyện
đó mình hổng nhắc tới.

#### Panel 9 · wide, full-width panel · low angle · 4 s

Draw: the photo spot on the Promenade. Halcyra lands on its frame like a
statue being unveiled, victory pose, wings spread, crystal beak catching
every light. Gilt (Golden Fortress) in the crowd, gasping. Lumoth at left,
mouth open. You at right. Far: the boulevard, the Glare; middle: Halcyra
on the frame; near: the crowd's heads, bottom, a raised pair of
sunglasses.
Motion: 0 s: camera low on the frame, empty. 0.3 s: Halcyra lands (land,
then victory), light shake. 0.4 s: lettered **TA-DAA** lands with a scale
ramp, cream with Halcyra's Aura shadow. Camera pulls out to show the crowd
(1.5 s). Bubbles at 1.4 s and 2.6 s. Sound: a flap, a gasp from the crowd.
EN: **Halcyra:** Sorry I'm late. I was being iconic somewhere else. <br>
**Halcyra:** Longest reach in the arena. Iconic, I know. † (`quips.halcyra.reach`)
VI: **Halcyra:** Xin lỗi tới trễ. Nãy mình bận đỉnh ở chỗ khác. <br>
**Halcyra:** Tầm xa nhất đấu trường. Biết mà, đỉnh ghê. †

#### Panel 10 · medium · eye level · 4 s (after T4)

Draw: Halcyra and Lumoth sitting back to back, both dizzy, both pretending
not to be. You in the middle with your arms full of orbs' glow fading
(happy). Far: the photo spot; middle: the three; near: Gilt's golden
shell, bottom right, holding up a picture of you.
Motion: camera holds, then pushes in a little on Halcyra (4 s). 0.5 s:
Halcyra's mood dizzy → focus. Bubbles at 0.8 s (Halcyra), 2.0 s (Lumoth),
3.0 s (Halcyra). Shake: none. Sound: a camera shutter.
EN: **Halcyra:** Fine. You were the main character. This once. <br>
**Lumoth:** It was me, a bit. <br> **Halcyra:** It was not.
VI: **Halcyra:** Thôi được. Bạn là nhân vật chính. Lần này thôi. <br>
**Lumoth:** Cũng có công mình xíu mà. <br> **Halcyra:** Hông có.

#### Panel 11 · close, then wide · eye level · 4.5 s (after T5)

Draw: the Lancer's Court after the elite. Close first: Sunbara's yuzu, a
singed stripe across it, and Sunbara's smile under it. Then wide: Halcyra
at the court's edge, polishing its beak with a wing, watching you; you in
the center where the lanes crossed, idle. Far: the colonnade's columns; middle: the court's crossed lanes, fading; near: Sunbara's yuzu, then the court's marble rim. Light: the Glare from the east, white.
Motion: camera holds close on the yuzu (1.5 s), then pulls out to the wide
(1.5 s). Bubbles at 0.6 s (Sunbara), 3.0 s and 3.8 s (Halcyra). Shake:
none. Sound: a sizzle cooling.
EN: **Sunbara:** Yuzu's fine. I grow more. <br> **Halcyra:** You stepped. You
didn't run. Nice. <br> **Halcyra:** You've stolen two of my scenes. Duel me.
From very far away.
VI: **Sunbara:** Yuzu ổn mà. Mình mọc lại hoài. <br> **Halcyra:** Bạn bước né,
hổng chạy. Được đó. <br> **Halcyra:** Bạn cướp hai cảnh của mình rồi. Đấu
đi. Từ thật xa.

#### Panel 12 · medium · slightly high · 4.5 s (after T6)

Draw: by a lily pond, Halcyra dripping (the surge got it), dizzy, then
not. It takes out a cloth and polishes its beak, slowly, looking east to
the Atrium. You beside it. Far: the Atrium's light; middle: Halcyra and
you; near: a lily pad with a frog, bottom left.
Motion: camera pushes in slowly on Halcyra (4.5 s). 0.4 s: mood dizzy →
focus. 1.0 s: it plays idle with the cloth (a basic-free idle). Bubbles at
1.2 s, 2.6 s and 3.6 s. Shake: none. Sound: a drip; the cloth's squeak.
EN: **Halcyra:** Crystal beak, polished daily. Do you know what that takes?
<br> **Halcyra:** Prismell polishes a whole shell. Every day. <br>
**Halcyra:** Nobody does that unless they're scared of a smudge.
VI: **Halcyra:** Mỏ pha lê, ngày nào cũng đánh bóng. Biết cực cỡ nào hông?
<br> **Halcyra:** Prismell đánh bóng nguyên cái vỏ. Ngày nào cũng vậy. <br>
**Halcyra:** Chẳng ai làm vậy trừ khi sợ bị dính một vết dơ.

### The Keeper

#### Panel 13 · wide · eye level · 5 s (after T7)

Draw: inside the Sun Atrium, from the doors. The hall blazing white.
Sunbara walks in ahead of everyone, no sunglasses, and sits down in the
full Glare, right beside a huge shape of light: Prismell's shell, curled
tight. Sunbara shuts its eyes. You, Lumoth and Halcyra in the doorway,
left, shading your eyes. Far: the stained-glass wall, all its panes
washed out to white; middle: Sunbara beside the shell; near: the door's
bronze edge, left.
Motion: camera holds wide (5 s), very slow push toward Sunbara. 0.3 s:
Sunbara plays walk, then idle, lowered (sitting: the `sit` pose that
04-systems.md, section 4, lists as new). Bubble at 2.4 s, then the shell's light
dips, a little, once (an alpha ramp, 0.8 s). Shake: none. Sound: the high
shimmer; then, under it, a small surprised hum from the shell.
EN: **Sunbara:** You're very warm. It's nice.
VI: **Sunbara:** Bạn ấm ghê. Dễ chịu lắm.

#### Panel 14 · wide, full-width panel · low angle · 4.5 s

Draw: Prismell uncurls and rises over everyone, its spiral prism shell
blazing, rainbows splitting off every edge (in its roster color, a warm
yellow, `#ffe27a`), its eyes bright, its little face a star's at a
premiere. Sunbara still sitting at its foot, eyes shut. Lumoth, near, at
left, staring, mouth open; Halcyra pulling it back by a wing. You,
center, small, in the foreground, back to us. Light: from Prismell itself, white-gold, every shadow pointing away from it; faces: Prismell happy (a star's smile), Lumoth focus (rapt), Halcyra focus.
Motion: camera pulls back from Prismell's shell to show all of it (2 s),
easing, then tilts up to its face. 1.2 s: lettered **SHIIIING** lands,
cream with a yellow shadow, and holds. Light shake at 1.2 s. Bubbles at
2.2 s, 3.0 s (Prismell), 3.8 s (Halcyra). Sound: a rising chord of glass.
EN: **Prismell:** Darling. No photos. <br> **Prismell:** And you are… in MY
light. <br> **Halcyra:** Lumoth. Focus.
VI: **Prismell:** Cưng à. Cấm chụp hình. <br> **Prismell:** Còn cưng thì…
đang đứng trong ánh đèn của TA. <br> **Halcyra:** Lumoth. Tập trung.

### After the Keeper

#### Panel 15 · close · eye level · 4 s (after the phase's first second)

Draw: Prismell, its light gone out of it and into the glass behind, small
in its shell for the first time, peeking out, hurt mood. In its eyes,
reflected, the window beginning to glow. No Glare wash on this panel's
far layer any more; the near layer still has it, fading.
Motion: camera holds close on its face (4 s). 0.5 s: the wash on the
near layer fades out (2 s). Bubble at 1.2 s. Shake: none. Sound: the
shimmer, stopping. A long breath out.
EN: **Prismell:** Darling… don't look.
VI: **Prismell:** Cưng ơi… đừng nhìn.

#### Panel 16 · establishing, full-width panel · eye level · 7 s · the quiet panel, in color

**No joke here, and no lettered sound.** The moment: the first panel of
the chapter without the Glare wash, and the first in full color, and its
color is gray.
Draw: the whole atrium, wide, as it really looks for the first time: deep
shadows between the columns, the marble's veins, the palms green, the
stained-glass sunburst glowing, and a rainbow thrown from it across the
entire hall and the floor and everyone on it, in seven grays: pearl,
silver, slate, pewter, smoke, dove, stone. Everyone is looking at it.
Lumoth in front, center left, sunglasses in its hand. Sunbara, still
sitting, has opened one eye. Halcyra, right, has stopped polishing.
Prismell, small, at the far right, watching them look. You, left of
center, the gray falling across your champion's own colors. Far: the stained-glass window; middle: the gray-lit hall and everyone in it; near: a column's base, left. Light: the window's own, soft, from behind Prismell; faces: Lumoth happy, Sunbara happy (one eye), Halcyra focus, Prismell hurt, then happy.
Motion: camera holds wide and still for 1 s, then pulls back very slowly
(6 s) to show the whole hall. 0.0–2.0 s: the gray rainbow spreads across
the floor (an alpha ramp). 2.5 s: Lumoth lowers its sunglasses (idle).
Bubble at 3.5 s. No shake. Sound: nothing but a fountain, far off.
EN: **Lumoth:** Oh. That's the prettiest one.
VI: **Lumoth:** Ồ. Cái đó đẹp nhất luôn.

#### Panel 17 · medium · eye level · 4.5 s

Draw: Prismell and Sunbara side by side, Sunbara still sitting. Prismell
in its shell up to the eyes, hurt mood; Sunbara happy, leaning on the
shell. The gray rainbow across both of them. Far: the window; middle:
the two; near: a potted palm, left, its leaves no longer tanned.
Motion: camera holds, then pushes in slowly (4.5 s). 0.8 s: Prismell
plays idle, rising out of its shell a little. Bubbles at 0.6 s, 1.8 s
(Prismell), 3.2 s (Sunbara). Shake: none. Sound: a soft shell scrape.
EN: **Prismell:** One night my rainbow came out gray. I thought if anyone saw…
<br> **Prismell:** So I turned it up. All the way. Forever. <br>
**Sunbara:** Gray's a color. It's my favorite rock's color.
VI: **Prismell:** Có một đêm cầu vồng của ta ra màu xám. Ta sợ ai mà thấy…
<br> **Prismell:** Nên ta vặn lên. Hết cỡ. Mãi mãi. <br> **Sunbara:** Xám
cũng là màu mà. Màu cục đá mình thích nhất đó.

#### Panel 18 · close · slightly low · 5 s

Draw: Prismell, focus mood, its little face serious for the first time,
looking at you. Over its shoulder, out of focus, Halcyra listening, wing
on chin. Far: the dark stained glass; middle: Prismell; near: the rim of
its shell, bottom.
Motion: camera pushes in slowly on Prismell (5 s). Bubbles at 0.5 s,
1.8 s, 2.8 s and 4.0 s (Halcyra's last, small). Shake: none. Sound: a low, flat
hum, faint, once, from far below; then nothing.
EN: **Prismell:** That night, something sang. Off. <br> **Prismell:** I turned
my light on it, darling, and it went quiet. <br> **Prismell:** Something that
hides from a spotlight is up to no good. <br> **Halcyra:** Then we find it.
First.
VI: **Prismell:** Đêm đó, có thứ gì đó hát. Lạc giọng. <br> **Prismell:** Ta
rọi đèn vào nó, cưng à, là nó im re. <br> **Prismell:** Thứ gì trốn đèn sân
khấu thì chắc chắn chẳng tốt lành. <br> **Halcyra:** Vậy thì mình tìm ra nó.
Trước ai hết.

The second and third bubbles are the chapter's one clue, said once.

### Closing

#### Panel 19 · medium · eye level · 4 s

Draw: a morning later. Prismell and Halcyra side by side at the window,
each polishing: Prismell its shell with a cloth, Halcyra its beak. Both
happy, both pretending not to compare. Far: the window, its panes clear
and colored; middle: the two; near: Sunbara's yuzu on a ledge, right.
Motion: camera holds, then pans left to right across the two (4 s).
Bubbles at 0.8 s, 1.8 s, 2.8 s. Shake: none. Sound: two cloths squeaking,
out of time, then in time.
EN: **Halcyra:** Same polish? <br> **Prismell:** Same polish, darling. <br>
**Halcyra:** …Iconic.
VI: **Halcyra:** Cùng loại xi đánh bóng hả? <br> **Prismell:** Cùng loại đó
cưng. <br> **Halcyra:** …Đỉnh.

#### Panel 20 · establishing · eye level · 5.5 s · the note

Draw: the Promenade at dusk, from the Atrium's steps looking west, the
first evening in weeks. Lamps coming on. Residents taking off their
sunglasses and dropping them in Flash's basket; the Shade's hammocks
full; curtains opening. Prismell on the Atrium steps, shell glowing soft
and warm, rainbows at its edges with one gray band among them, which it
keeps. Lumoth at the nearest lamp, sitting on it, calm. Far: the west
arch and a real sunset; middle: the boulevard; near: the Atrium's
column, right.
Motion: 0.5 s: Prismell's shell brightens once, gently (an alpha ramp,
0.6 s). 0.8 s: out of it rings, clean, lettered **SOL~** (vi **SON~**),
large, cream with a yellow shadow, which holds. Camera pulls out over the
boulevard (3.5 s) as lamps come on one after another (each a fade).
3.8 s: the caption. Sound: one clean, bell-like note. Shake: none.
EN: _Caption:_ Five notes back in tune. Two to go.
VI: _Chú thích:_ Năm nốt đã chuẩn tông. Còn hai nốt nữa.

### The cliffhanger

#### Panel 21 · medium, then tilt to the sky · eye level · 5.5 s

Draw: the Atrium's steps at night. Prismell, dimmed, small, beside you as
you go; it says this quietly, not as a star. Then the camera leaves them
and finds, over the Promenade's glass roof, far to the north over a line
of dark peaks, one small light, very high, too high for a star, not
moving. Far: the sky and the small light over the peaks; middle: the glass roof; near: Prismell's shell rim, then the roof's ridge. Light: lamps, and starlight for the first time; faces: Prismell focus (quiet), you idle.
Motion: camera holds on Prismell (2 s), then tilts up past the roof to
the sky and pushes in on the light (3 s). Bubbles at 0.5 s and 1.5 s.
4.5 s: the small light far off flickers once, slowly (an alpha dip over
0.8 s, not a blink). Shake: none. Sound: a breeze; far away, so faint
it might not be there, a cackle.
EN: **Prismell:** Ask the one who sees everything from up there. <br>
**Prismell:** It hasn't come down in weeks.
VI: **Prismell:** Hỏi kẻ thấy hết mọi thứ từ trên cao kia. <br>
**Prismell:** Nó không chịu xuống mấy tuần nay rồi.

#### Panel 22 · wide · eye level · 6 s

Draw: the Plaza at night, by the fountain. An off-key Echo stands with its
back half to us, facing the fountain as if listening: it is an Echo of
**you**, your champion's shape in the Echoes' washed, wavering look. Under
the lamp by a bench, Tidefin and Wombolder, focus mood, very still. You
come in from the left. Far: the Plaza's buildings, dark windows; middle:
the fountain and the Echo; near: the bench's arm, right. The Plaza's travelers from earlier chapters are
where their chapters left them: Wick the lamplighter (chapter 3)
relighting a lamp that's already lit, Skye (chapter 4) asleep on the
fountain's bench; both stop and look.
Motion: camera holds wide (2 s). 2.0 s: you play walk toward the Echo.
3.0 s: the Echo turns its head to you; then it pops like a soap bubble
(a ring that fades over 0.5 s). Lettered sound at 3.0 s: **plip**, small,
cream with a gray shadow. 3.6 s: every jet of the fountain dips at once,
and doesn't quite come back up. Bubbles at 4.0 s (Tidefin), 4.8 s
(Wombolder) and 5.6 s (Tidefin). Shake: none. Sound: a soft pop; the fountain's water
faltering, out of rhythm.
EN: **Tidefin:** It walked in from the edge of town. <br> **Wombolder:** …It
had your face. <br> **Tidefin:** Every tussle leaves one. We've had a lot.
VI: **Tidefin:** Nó từ rìa thị trấn đi vô. <br> **Wombolder:** …Nó mang
mặt bạn đó. <br> **Tidefin:** Vờn trận nào cũng để lại một con. Tụi mình
vờn nhiều lắm rồi.

**The next-chapter card:** chapter 6's title, Lumiwick's silhouette in its
roster color (`#ff8a4f`), small and high on the card, and its release
date when one is set: "Chapter 6 · Come Down · out <day>" (vi: "Chương 6 ·
Xuống Đây Đi · ra <ngày>"), or "Coming soon" (vi: "Sắp ra mắt").

**Needs for the rigs:** the `sit` pose (panels 13, 17) is chapter 1's need
too (04-systems.md, section 4). The sunglasses band is a small face prop
drawn over a rig from the front, side and back views; the Glare wash and
the gray rainbow are backdrop layers. Nothing else is new.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                                     | Tiếng Việt                                                                                                                                              | Kind              | Note for translators                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------- |
| Prism Promenade                                                                                                                                             | Đại Lộ Lăng Kính                                                                                                                                        | place             | settled (02-chapters.md)                                                                           |
| Sun Atrium                                                                                                                                                  | Sân Mặt Trời                                                                                                                                            | place             | as the Spire names it (`i18n/areas/spire/vi.ts`)                                                   |
| Glasshouse Row                                                                                                                                              | (working) Phố Nhà Kính                                                                                                                                  | place             | the village                                                                                        |
| West Arch, the Mirror Garden, the Promenade, the Lancer's Court, the colonnade, the Atrium Doors, the Shade, the rooftop                                    | (working) Cổng Tây, Vườn Gương, Đại Lộ, Sân Thương Kỵ, Hàng Cột, Cửa Sân Mặt Trời, Bóng Râm, Nóc Kính                                                   | places            | plain descriptions; "the Shade" is the one shady place: translate as shade, not as a ghost         |
| glare wall                                                                                                                                                  | bức tường chói                                                                                                                                          | term              | a wall of light you can't see through                                                              |
| Ooh, Shiny · The Glare · The Mirror Garden · Spotlight · Prism Lances · From Very Far Away · The Atrium Doors · Main Character · The Shade · Costume Change | (working) Ồ, Lấp Lánh · Chói Lòa · Vườn Gương · Ánh Đèn Sân Khấu · Giáo Lăng Kính · Từ Thật Xa · Cửa Sân Mặt Trời · Nhân Vật Chính · Bóng Râm · Thay Đồ | stage names       | "Main Character" is the chapter's Gen Z joke (main-character energy): keep the idea, not the words |
| Madame Sunny, Waltz, Gilt, Trinket, Flash, Sir Gleam, Fern                                                                                                  | Bà Sunny, Waltz, Gilt, Trinket, Flash, Hiệp Sĩ Gleam, Fern                                                                                              | residents         | each is a Shop look's name or pun on it (`pets.ts`); keep the pun's idea                           |
| rainbow drop                                                                                                                                                | giọt cầu vồng                                                                                                                                           | item              |                                                                                                    |
| monocle                                                                                                                                                     | kính một mắt                                                                                                                                            | item              | Halcyra's polishing lens                                                                           |
| Notebook pages: Lights Down, Night-Light, Fan Mail, The Kingfisher Pane, Rainbow Drops                                                                      | (working) Giờ Tắt Đèn, Đèn Ngủ, Thư Fan, Ô Kính Bói Cá, Giọt Cầu Vồng                                                                                   | Notebook pages    | "Lights Down" is the old bedtime hour on the Promenade                                             |
| Prismell's Bestie                                                                                                                                           | Bestie của Prismell                                                                                                                                     | title             | settled pattern                                                                                    |
| Promenade (frame)                                                                                                                                           | (working) Đại Lộ                                                                                                                                        | frame             |                                                                                                    |
| Shining (Prismell's bar)                                                                                                                                    | Đang Chói                                                                                                                                               | status            | one word on the boss bar                                                                           |
| "Prismell dims."                                                                                                                                            | "Prismell dịu lại."                                                                                                                                     | stage end         | replaces "defeated!" for this stage                                                                |
| darling                                                                                                                                                     | cưng                                                                                                                                                    | term of address   | Prismell's, to everyone; a star's warmth, never mocking                                            |
| the wrong note                                                                                                                                              | nốt sai                                                                                                                                                 | term              | settled (from chapter 4); never green, new or young                                                |
| Glare, Look away, Prism Lance, Dawn, High Noon, Solar Crown                                                                                                 | Chói Lòa, Quay mặt, Giáo Lăng Kính, Bình Minh, Chính Ngọ, Vương Miện Mặt Trời                                                                           | raid words        | the raid's attack, button and chapters as the game names them (`raid/data-vi.ts`, `ui-vi.ts`)      |
| SOL                                                                                                                                                         | SON                                                                                                                                                     | lettered note     | the scale in each language's own spelling (es SOL; zh-Hans, ja, ko not checked)                    |
| Chapter 6 · out <day> · Coming soon                                                                                                                         | Chương 6 · ra <ngày> · Sắp ra mắt                                                                                                                       | next-chapter card | plain                                                                                              |
| clik clik clik, bonk, TA-DAA, SHIIIING, plip                                                                                                                | the same                                                                                                                                                | lettered sound    | never translated                                                                                   |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`: US English, "you",
  contractions; no chat abbreviations, no memes, nothing rude; slang at
  most once a line ("iconic" and "main character" are on the voice's list
  of slang that lasts, and each line has one at most). Buttons stay plain
  ("Skip", "Next": vi "Bỏ qua", "Tiếp"). Vietnamese: "bạn" to the player;
  the champions "mình"; Prismell "ta" and "cưng"; Madame Sunny "con" to the
  kids; particles _nè, nha, ha, hông, hổng, xíu, luôn_; no chat
  abbreviations. Halcyra's "Đỉnh" is the Vietnamese of its own "Iconic"
  (`quips.halcyra.reach`: "Biết mà, đỉnh ghê").
- **Lengths** (counted by script on this file, each bubble on its own):
  the three longest in Vietnamese are panel 6's first bubble (66), panel
  1's caption (65) and panel 5a's reply (58); in English, panel 3's first
  bubble (75), panel 6's first (66) and panel 4's first (62). All under
  80; panels 1, 3 and 6 take the wide panel. The clue (panel 18) is two
  bubbles.
- **Puns to carry by meaning:** "Main Character" (main-character energy),
  "the palms have a tan", "Nobody told the light", "Same polish?" (two
  vain friends finding they're the same), "It had your face" (it is an
  Echo of you: say exactly that).
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in
  Spanish and Vietnamese, with the clearance and font-fallback checks
  (CLAUDE.md, rules 6, 8, 9). The story has no legal wording.

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                             |
| ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                         |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                                 |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **Prismell's Bestie** (vi: Bestie của Prismell); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                            |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                 |
| All eight rainbow drops                  | 60        | the page "Rainbow Drops"                                                                         |
| Star chest, 10 stars                     | 80        |                                                                                                  |
| Star chest, 20 stars                     | 120       | the portrait frame **Promenade** (Epic)                                                          |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                   |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, a stamp, five Notebook pages                              |
| Friendship: Lumoth, Sunbara and Halcyra  |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                    |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars. Encores pay no coins and no extra XP. In the
stage-list form, the side quests' 120 coins and the drops' 60 wait for the
region.

## 14. What was checked, and what was not

Checked, in the code at `29cdd54` and unchanged at origin/main `758ede8`
(every file below diffed, 18 Dec, about 12:40 PM PT):

- Champions, elements, skills and descriptions (`packages/shared/src/characters.ts`):
  Lumoth (Light; Eyespot Flash stuns "those aiming at you"; Radiant
  Flare), Sunbara (Light; "a glowing yuzu on its head"; heals), Halcyra
  (Aura; "Longest reach in the arena, frailest body"; Focus Shot, Skyline
  Lance).
- The Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`):
  `quips.lumoth.lamp`, `quips.sunbara.friend`, `quips.halcyra.reach`.
- Prismell: name, color `#ffe27a`, signature and blurb (`raid-roster.ts`);
  its raid's numbers (`PRISMATAIL`, `prismRelayHold`, `PRISM_COLORS`,
  `prismatailPattern`: lances, fan, Glare, halo, refraction) in
  `packages/shared/src/raid-prismatail.ts`; the stand-ins' `botHint` in
  `apps/server/src/raid-prismatail.ts`; its chapter names and lines in
  `raid/data-en.ts`, `data-vi.ts`; the how-to lines in `raid/ui-en.ts`;
  the tricks in `RAID_BOSS_PERKS.prismatail` (`raid.ts`): Lumoth, Halcyra,
  Cindrake, Mystowl, Duskveil, Glacelle, Shadopus; Sunbara has none.
- The Spire's zone 5: kin `lumoth, sunbara, halcyra`; floor 45 "The
  Lancer's Ring", Echo Captain Halcyra with an Echo of Sunbara as escort
  and the lances mechanic; the lances' hint (`packages/shared/src/spire.ts`);
  the zone 5 court's look (`apps/client/src/spire-court-art.ts`).
- Courts (`ARENAS`): Bamboo Dojo (`classic`), Lily Marsh (`tide-pools`, its
  ponds' surge), Sun Atrium (`sun-atrium`); the Sun Atrium's art text
  (`world-art/sun-atrium.ts`).
- Rules (`MUTATORS`, `packages/shared/src/index.ts`): Glass cannon, Orb
  rain, Fighter roulette, with their lines.
- Pet looks and Shop lines (`pets.ts`): Sunflower Sovereign, Rose Waltz,
  Golden Fortress, Treasure Shell, Party Pup, Sky Paladin, Mossy.
- The Plaza's bounce pad and fishing (`packages/shared/src/plaza.ts`).
- With the chapters 2–4 session (its messages, 18 Dec, 12:11 and 12:33 PM
  PT): no resident clashes after Waltz and Fern replaced the Lemon Zest
  and Ash looks, which its chapters 4 and 3 use; its chapter 4's last
  panels (the party, Wombolder and Tidefin in it, named the wrong note;
  Auralynx: "Start where nobody's slept in weeks."; the Plaza's fountain
  dipping), which panels 2–4 pick up; its Plaza travelers Wick (chapter 3) and Skye (chapter 4), in panel 22; Tidefin's arc ("now it waits for
  others"), in panel 4. Read from its messages, not from its branches.
- Rig poses and moods (`animation/controller.ts`, `creature-design.ts`).
- Bubble lengths, by script on this file.

Not checked:

- How long each stage takes (pars are starting points); whether the party
  rule's numbers balance at Prismell (no raid simulation run).
- That the window, as the relay's end, fits the Sun Atrium's court: the
  raid's court is 1600 × 900 and its stained glass is drawn on the back
  wall outside the court rectangle; the third ring may need to stand
  inside the court's top edge with the beam's end on the wall (a court-data
  question for the build).
- The other four languages' spelling of the note.
