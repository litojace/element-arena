# Chapter 7 in full: "Two Hearts, One Storm"

vi: "Hai Trái Tim, Một Cơn Bão" · Electric · Keepers: the Storm Twins,
Fizz and Crackle (id `storm-twins`) · leads: Coilemur (arc) and Voltkit;
Auralynx listens · 45–55 minutes on a first pass.

Checked against origin/main `758ede8` (18 Dec, 11:44 AM PT). The facts
were read at `29cdd54`, then every source file named in section 14 was
diffed against `758ede8`: none had changed.

Design only. Reward numbers are [05-rewards.md](05-rewards.md)'s; fight
numbers (health, pars) are starting points, to be measured with the
balance bots before the chapter ships. The title is the Ascendant Twins'
own line ("Two hearts, one storm.", `packages/shared/src/raid-ascendant.ts`).

## 1. The chapter as a stage list

The form that ships first ([04-systems.md](04-systems.md), "Order"): ten
stops on the world map, the comic between them (panel numbers from
section 10). What a main quest does in the region (throw a switch, follow
the tram line) is a panel here.

| After    | Comic                                                      | Then | Opens  |
| -------- | ---------------------------------------------------------- | ---- | ------ |
| the card | panels 1–4a                                                | T1   |        |
| T1       | panel 5                                                    | T2   |        |
| T2       | panel 6                                                    | T3   | S1     |
| T3       | panel 7                                                    | T4   |        |
| T4       | panel 8                                                    | T5   | S2     |
| T5       | panel 9                                                    | T6   |        |
| T6       | panel 10                                                   | T7   |        |
| T7       | panels 11–12 (the Keepers)                                 | T8   |        |
| T8       | panels 13–19, the cliffhanger 20–22, the next-chapter card |      | finale |

S1 and S2 open as side stops, each with a one-panel set-up: Old Ampere
on the stopped tram's roof, stuck to it by its crown (S1); DJ Spike's
band on the works floor, one chair empty (S2). The side quests' errands,
the collectibles and their pages wait for the region.

## 2. The region: Coilworks

vi: Xưởng Cuộn Dây. A works town round the foot of the Conductor Ring:
steel deck plate, copper, cable runs, tesla coils, and a sky that is
never quite done thundering. It is what the Ring's own art puts past its
barrier: "riveted steel deck plates with blue conductive seams inside a
copper-capped barrier; beyond it a works floor of steel panels with hazard
stripes, cable runs, glowing conduits and tesla coils crackling at the
corners" (`apps/client/src/world-art/conductor-ring.ts`). The Spire's zone 7
look is the same storm from above: "a storm-wrapped summit … a
thundercloud sky with forked lightning and rain curtains"
(`apps/client/src/spire-court-art.ts`).

Size: 2400 × 1500 world px. You come in at the south-west, at the tram
terminus; the Ring is on the north-east rise. The town is split down the
middle by the storm: **the west half is charged minus, the east half
plus**. Doors take a charge too, and a door only opens to its own sign.
**Switches** (big copper levers on posts) swap a district's charge, and
that is how the road opens, a district at a time.

```
 0                600               1200              1800             2400
 +-----------------+-----------------+-----------------+-----------------+
 |  THE MAGNET YARD (−)              :  THE SWITCHYARD (+)    THE RING   |
 |  everything metal stuck to       :  signal posts, levers    on its   |
 |  everything else  (c3)           :  [T3]  (c5)              rise     |
 |  ball pitch, Superpup            :        S2 ====S3=====  [T7] [T8]  |
 |         \                        :       //                  (c8)    |
 |  SPARKSIDE (−)  ===S1=== the main street (the storm line) ===  (+)   |
 |  houses, lit    :   the laundry [Rinse]       :   houses, dark       |
 |  [T1] the roof  :   (c2)                     :   the works floor     |
 |  of the depot   :                            :   [S2] the band (c6)  |
 |                 :     THE TRAM LINE (stopped) [T4]  (c7)             |
 |  TRAM TERMINUS  =======================================  [S1] tram  |
 |  (c1)  the Volt Boba truck                    (c4, on the catenary) |
 +-----------------+-----------------+-----------------+-----------------+
   ==  the main road      : the storm line (− west, + east)
   S1 S2 S3  switches (thrown by main quests 2, 4, 6)
   [T1]–[T8], [S1], [S2]  stage doors      (c1)–(c8)  fuses
```

| Area                | What is there                                                                                                                       | Opens                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **Tram Terminus**   | Where you come in: the last tram stop, a Volt Boba truck (the Plaza's own, run by Buzz), the timetable, blank                       | at once                  |
| **Sparkside**       | The town, both halves: minus houses lit and plus houses dark, then the other way round after a surge; the laundry; the depot's roof | after main quest 1       |
| **The Tram Line**   | The stopped tram, half-way down the line, its pole off the wire                                                                     | main quest 2 (switch S1) |
| **The Magnet Yard** | Where everything metal is stuck to everything else: carts on carts, a lamp post with Superpup on it                                 | main quest 3             |
| **The Switchyard**  | Signal posts and the district levers; off-key Echoes drawn to every spark                                                           | main quest 3             |
| **The works floor** | Steel panels with hazard stripes, the night-shift band's stage and its big screen                                                   | main quest 4 (switch S2) |
| **The Ring**        | The Conductor Ring on its rise: the copper-capped barrier, the tesla coils, the Twins above it                                      | main quest 6 (switch S3) |

How Coilworks shows the trouble: every minute or so a surge runs along
the storm line; lights on one side of town die and lights on the other
come up; any loose metal (a bucket, a key, a resident's hat badge) jumps
and sticks to the nearest thing of the other sign. The sky is yellow
lightning on one side and blue on the other, never crossing. After the
chapter the whole town is lit at once, the tram runs, the sky's two
colors cross and plait above the Ring, and every evening the band plays
with the Twins conducting, badly, together.

## 3. Who lives here

The small residents are the pets' kin, in looks the Shop already sells
(`packages/shared/src/pets.ts`), none used by another chapter (claimed
with the chapters 2–4 session; see section 14).

| Who              | Drawn as                    | Where                                   | Personality (the Shop's line for that look, where there is one)                                                                                      |
| ---------------- | --------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Coilemur**     | the champion                | the depot, then you                     | "Once I grab you, I don't let go. Clingy." Its tail "is a living electromagnet" (`characters.ts`). Charged by the storm, it can't let go. vi: "mình" |
| **Voltkit**      | the champion                | stuck to Coilemur's tail                | "Fastest in the arena. Probably. Don't check." Impatient, like Fizz. The game's first face. vi: "mình"                                               |
| **Auralynx**     | the champion                | on a transformer, meditating            | "My ear tufts can hear your plans." Listens. Says little, and it lands. vi: "mình"                                                                   |
| **Old Ampere**   | Shellkin, Abyssal Emperor   | the stopped tram's roof                 | "Rose from the deep, lit by a crown of anglerfish lures." The tram driver: its lures are the tram's headlamps. Stuck to the roof by its crown        |
| **Auntie Rinse** | Shellkin, Lagoon            | the laundry                             | "The color of a still lagoon." Runs the laundry, calmly; every sock in town is stuck to a sock of the other sign                                     |
| **DJ Spike**     | Quillpup, DJ Spike          | the works floor                         | "Drops the beat. Also drops snacks." Leads the night-shift band. Can't keep a beat when the power keeps changing sides                               |
| **Amp**          | Quillpup, Rockstar          | the works floor                         | "Every bark is a power chord." The band's guitar. Every power chord is now two power chords, a second apart                                          |
| **Superpup**     | Quillpup, Superpup          | stuck to a lamp post in the Magnet Yard | "Cape out. Stars everywhere." Its cape's clasp is metal. It is being very brave about it                                                             |
| **Buzz**         | Sproutling, Honeybee        | the Volt Boba truck, the Switchyard     | "Buzzes flower to flower, leaving pollen sparkles." Runs signals and boba. Buzzes either way                                                         |
| **Fizz**         | the raid boss (yellow twin) | over the Ring                           | "Yellow and impatient" (01-world-bible.md, from the raid's design). Speaks in exclamation marks. vi: "ta", and calls its twin by name                |
| **Crackle**      | the raid boss (blue twin)   | over the Ring                           | "Blue, sleepy and grumpy". Speaks in sighs. vi: "ta"                                                                                                 |

## 4. Main quests

| #   | Quest                     | Steps                                                                                                                                                                                   | Stage | Opens                       |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------- |
| 1   | **Attached**              | Step off at the terminus (`reach`). Auntie Rinse tells you the storm is two people (`talk`). Something very fast hits something very clingy on the depot roof. Tussle the fast one (T1) | T1    | Sparkside                   |
| 2   | **The Surge**             | A surge runs down the storm line and every Echo in town goes with it, all at once, all ultimates (T2). Throw switch S1 in the quiet after                                               | T2    | the Tram Line               |
| 3   | **The Switchyard**        | The district levers are in the Switchyard, and so are the Echoes that the sparks drew (T3). Meet Auralynx on its transformer                                                            | T3    | the Magnet Yard             |
| 4   | **Power's Back**          | Get the tram's pole back on the wire with Coilemur, while two Echoes argue about it with you (T4). Throw switch S2                                                                      | T4    | the works floor             |
| 5   | **Polarity**              | An Echo Captain of Coilemur holds the yard with the Twins' own marks. The marks spring Voltkit off Coilemur's tail: go with Voltkit (T5)                                                | T5    | the yard's far gate         |
| 6   | **Two Captains**          | Two Echo Captains guard switch S3, and they fall together or not at all (T6). Throw it                                                                                                  | T6    | the Ring's rise             |
| 7   | **The Ring**              | Echoes pour off the barrier every time the Twins surge. Climb through them (T7)                                                                                                         | T7    | the Ring                    |
| 8   | **Two Hearts, One Storm** | The Twins (T8), then the closing comic                                                                                                                                                  | T8    | the finale on the world map |

## 5. Side quests

Four. Each tells one piece of Coilworks' past and pays 30 coins and 20 XP
once, plus its page and, where it has one, its side stage's first clear.

### 1. Odd Socks (errand) · from Auntie Rinse

- **Starts:** after main quest 1. Forty odd socks, every one stuck to a
  sock from the other half of town, and the laundry's dryer has a timer.
- **Steps:** (1) Drink a Volt Boba at the terminus truck (the Plaza's
  boba: you run faster for 30 s, `packages/shared/src/plaza.ts`). (2) In
  the boba's 30 s, unstick the sock piles on three washing lines by
  walking each pile across the storm line (a plus sock lets go on the
  minus side). (3) Pair them: plus with minus, never two of a kind.
- **Tells:** everything in Coilworks comes in pairs, one of each sign.
  Doors, tram rails, socks, the Twins. A pair is how anything works here:
  "One of each, and the current goes round."
- **Pays:** 30 coins, 20 XP, the page **"Pairs"**.

### 2. The Tram Race (side stage S1) · from Old Ampere

- **Starts:** after main quest 2. Old Ampere is stuck to its own tram's
  roof by its crown of lures. It will be unstuck when the tram runs, and the
  tram will run when someone wins the right to drive the first trip.
- **Steps:** (1) Find Old Ampere (on the tram, lures dark, stuck). (2)
  The town's fastest have all turned up for the drive, and so have their
  Echoes. (3) Race for it, quickly (S1).
- **Tells:** the tram has run on the Twins' storm since before the
  Ring was built: Fizz's charge on the outbound rail, Crackle's on the
  return. It has never once been late. It has been stopped for weeks.
- **Pays:** 30 coins, 20 XP, the page **"The Tram"**, and S1's first
  clear.

### 3. Superpup (errand) · from Superpup

- **Starts:** after main quest 3. Superpup is stuck to a lamp post in the
  Magnet Yard by its cape's clasp, and won't ask for help.
- **Steps:** (1) Talk to it ("I'm fine. I'm guarding this lamp."). (2) The
  yard's big lever is out of reach across a pile of stuck carts. Kick the
  copper ball from the yard's pitch into the lever (the Plaza's ball
  pitch, `plaza.ts`). (3) The yard's charge flips; Superpup falls off the
  post and lands, cape out.
- **Tells:** the Magnet Yard is where the Twins used to play catch with
  lightning, every evening, Fizz throwing and Crackle catching; the yard
  stayed charged from all that catching. They haven't played since the
  Hum slipped.
- **Pays:** 30 coins, 20 XP, the page **"Catch"**, and the yard's fuse
  (c3).

### 4. Sound Check (side stage S2) · from DJ Spike

- **Starts:** after main quest 4. The night-shift band can't play: every
  surge flips the power and its amps cut out on one side of the stage.
  DJ Spike wants a sound check, and a crowd.
- **Steps:** (1) Help Amp plug the amps into both halves of the floor, one
  plus and one minus (`find` ×2). (2) The big screen comes on, and shows
  everyone on it huge. (3) The band's Echoes, shaken loose by weeks of
  surges, crowd the stage for the show. Win the room (S2).
- **Tells:** the band has played the works' night shift for as long as
  anyone remembers, with the Twins keeping time from above. It has eight
  chairs and seven players. Nobody remembers why; they keep the chair.
- **Pays:** 30 coins, 20 XP, the page **"Night Shift"**, and S2's first
  clear.

## 6. Collectibles: eight fuses

Little glass fuses with a coiled filament, blown out of the works by the
surges. Found by eye: as you come near, the filament glows warm and fades
as you go (no blink), with a soft hum that rises as you get closer. All
eight give the page **"Fuses"** and 60 coins.

| #   | Where                                                                              |
| --- | ---------------------------------------------------------------------------------- |
| c1  | In the terminus's timetable box                                                    |
| c2  | In the laundry, in a sock (side quest 1)                                           |
| c3  | In the Magnet Yard, stuck to the lamp post Superpup was on (side quest 3)          |
| c4  | On the tram's overhead wire, reached by a dash-jump from the tram's roof           |
| c5  | On a signal post in the Switchyard, only when its district is plus                 |
| c6  | Under the band's eighth chair                                                      |
| c7  | Halfway down the Tram Line, between the rails                                      |
| c8  | On the Ring's copper-capped barrier, the post the Twins' ribbon always swings past |

## 7. The stages

Ten, thirty stars. Courts are the game's own (`ARENAS`,
`packages/shared/src/index.ts`); waves and the elite use the Spire's
court in its zone 7 look. This chapter has **one** one-on-one stage (T1):
T6, the partner's stage, is a pair (02-chapters.md). Its rules from the
budget: **Ultimates 4×** and **Double time** (together, T2), **Turbo**,
**Quick match** and **Giants**.

| Stage | Name                  | Kind   | Court                    | The fight                                                                                                                                                                   | Rule                                                                                                                                  | ★ 2 (skill)                       | ★ 3 (story)                                                     |
| ----- | --------------------- | ------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------------- |
| T1    | Attached              | duel   | Neon Rooftop             | Voltkit (Normal), first to two rounds. Coilemur is "attached" in the comic only: the fight is one on one                                                                    | none                                                                                                                                  | Win a round above half health     | Win a round without being paralysed by a rail                   |
| T2    | The Surge             | ffa    | Conductor Ring           | Four-way, each for itself: you and Echoes of Voltkit, Coilemur and Auralynx (Normal), first to two rounds                                                                   | **Ultimates 4×** (Ultimate Overload: "Ultimates charge four times faster") and **Double time** (`speed`: "Everyone runs 60% faster.") | Win both rounds                   | Land three ultimates in one round                               |
| T3    | The Switchyard        | waves  | the Spire's zone 7 court | Three waves of Echoes (2, 3, 3) in the Spire's roles (Normal)                                                                                                               | none                                                                                                                                  | Never go down                     | Knock out an Echo with each of your three skills                |
| T4    | Power's Back          | teams  | Neon Rooftop             | You and Coilemur against Echoes of Voltkit and Auralynx (Normal), first to two rounds                                                                                       | **Turbo** (`turbo`: "Skills recharge twice as fast; ultimates charge 50% faster.")                                                    | Coilemur never goes down          | Win a round in which a rail's zap hits both Echoes              |
| T5    | Polarity              | elite  | the Spire's zone 7 court | You and Voltkit against Echo Captain Coilemur, who borrows the Twins' polarity; an Echo of Voltkit joins it at half health (Normal): the Spire's floor 65, "The Polar Ring" | the elite's polarity                                                                                                                  | Never take Polarity damage        | Cancel every mark beside Voltkit, never on the pad              |
| T6    | Two Captains (lesson) | teams  | Conductor Ring           | You and Coilemur against Echo Captains of Auralynx and Voltkit (Hard), first to two rounds                                                                                  | an ally                                                                                                                               | Coilemur never goes down          | Finish both captains within five seconds of each other          |
| T7    | The Ring              | waves  | the Spire's zone 7 court | Three waves (3, 3, 4), the last at Hard                                                                                                                                     | none                                                                                                                                  | Never go down                     | In the last wave, knock out two Echoes within 1 s of each other |
| T8    | Two Hearts, One Storm | keeper | Conductor Ring           | Fizz and Crackle, with Coilemur and Voltkit beside you, then "One Beat" (section 8)                                                                                         | the raid, `story` variant                                                                                                             | Nobody goes down, allies included | Never let a fallen twin stand back up                           |
| S1    | The Tram Race         | ffa    | Neon Rooftop             | Four-way: you and Echoes of Voltkit, Tidefin and Lumoth, the town's fastest (Normal), first to two rounds                                                                   | **Quick match** (`quick`: "First to 2 round wins instead of 3.")                                                                      | Win both rounds                   | Win a round knocking out the Voltkit Echo first                 |
| S2    | Sound Check           | ffa    | Conductor Ring           | Four-way: you and three Echoes of the band's favorite fighters, Coilemur, Voltkit and Cindrake (Normal), first to two rounds, all of you on the big screen                  | **Giants** (`giants`: "Fighters look huge (looks only: hits are unchanged).")                                                         | Win both rounds                   | Hit all three Echoes within one second (a chord)                |

Notes:

- **Star goals** are facts the game server knows or counts: rounds won,
  health, statuses applied and by what (a rail's paralysis), ultimates
  cast, knockouts by skill, a hazard's hits on enemies (Neon Rooftop's
  rails: "Two electric rails take turns zapping every 4 seconds"), Polarity
  damage taken and how each mark was cancelled (by a raider of the other
  sign, or by the pad: `apps/server/src/spire.ts`, `spirePolarityPlan`),
  the time between two knockouts, a twin's revive, knockout order, and
  hit times. None depends on the client.
- **The lesson stage is T6.** Two captains, one window: finish both within
  five seconds of each other. The raid asks it of the Twins ("When one
  twin falls, finish the other within 7 seconds. Solo gets 3 more
  seconds.", `raid/data-en.ts`, Supercell), and the phase asks for the
  same window three times, as one strike each.
- **T2 carries two rules,** which the budget allows (02-chapters.md).
  Ultimate Overload is an arcade event: the stage takes its ×4 charge
  only (02-chapters.md's budget), with Double time, not the event's own
  Quick match and Orb rain
  (`ARCADE_EVENTS["ultimate-overload"].mutators`, `packages/shared/src/arcade.ts`),
  and its court is the Conductor Ring, where `ArcadeArena.start` already
  puts it (`apps/server/src/arcade.ts`). Not checked: that `ArcadeArena`
  plays a match rule beside its event's; it keeps its rules in the
  arena's `mutators` set, as `Arena` does, so it should.
- **T5's captain** is the Spire's own: "Echo Captain Coilemur ·
  reinforcements and polarity marks", escort an Echo of Voltkit
  (`packages/shared/src/spire.ts`, floor 65). Its hint: "everyone is
  marked + or −: stand by an opposite sign (alone, step on the opposite
  pad) before it discharges" (`SPIRE_ELITE_MECHANICS.polarity`). Here the
  real Voltkit is your opposite sign, which is why the third star asks you
  to answer every mark beside it.
- **T6's captains** are Echoes at captain strength (as the Spire's
  elites' captains are) without a borrowed mechanic: a teams stage, not an
  elite. They are at Hard: 02-chapters.md puts the partner stages at Hard
  from chapter 5.
- **Mirror matches.** Walking in as Voltkit into T1 gets the twin line:
  "Nice antennae. Familiar. I'm faster." (Coilemur's, for T4 and T6:
  "Nice tail. Familiar. Don't touch mine, it sticks.")
- **Encore:** every bot at Hard; the Twins at the party rule's Encore
  setting (a party of two people's health and rhythm, and the finishing
  window without the solo rule's 3 extra seconds). T6 and T7's last wave
  are already Hard; their Encores make every wave and round Hard.
- Picking a fighter: the pick room. Pets come along and their powers
  work (docs/pets.md).

## 8. T8: the Storm Twins, and "One Beat"

### The fight before it

The Twins' raid as players know it ("Beat both twins together"; "Pair up
with opposite charges and bring both down before either can revive the
other", `packages/shared/src/raid-roster.ts`), made a story stage.

- **Its three chapters keep their names and lessons**, with less health so
  the stage runs three to four minutes: **Spark** (vi Tia Lửa), "Watch
  both health bars. Jump the link and spread from chains."; **Storm** (Bão
  Tố), "Pair opposite signs. Follow the beam around copper posts.";
  **Supercell** (Siêu Bão), "Bring both low, then defeat them within the
  countdown." (`apps/client/src/i18n/areas/raid/data-en.ts`, `data-vi.ts`).
  No rites; a chapter change is a line in the callout row.
- **The party rule** (04-systems.md, section 3a): the Twins' health,
  rhythm and pressure are a party of one person's; they target an ally
  about a third as often as you; an ally at 0 health sits dizzy for 6 s
  and stands up at half health; the allies' damage is scaled down. The
  finishing window is the solo one (`twinKillWindow`: the chapter's
  seconds plus 3 for a party of one, `packages/shared/src/raid-storm-twins.ts`),
  because it reads people and the party is one person. Polarity works as
  a party's (the allies carry signs), so the solo pad is not laid while an
  ally of the other sign stands.
- **The allies: Coilemur and Voltkit.** Both have a trick against the
  Twins (`RAID_BOSS_PERKS["storm-twins"]`, `packages/shared/src/raid.ts`),
  cast on cue with one callout line each:
  - Coilemur, **Electromagnet**: "Twins in its pull drift toward you,
    shortening the Link Beam." Cue: a Link Beam drawn longer than half the
    court. Line: "Electromagnet! Everybody, group hug!" † (its own Lobby
    line, `quips.coilemur.electromagnet`; vi "Nam Châm Điện! Mọi người, ôm
    tập thể!", word for word).
  - Voltkit, **Electric affinity**: "Absorb Chain Lightning: it stops on
    you and grants 15 ultimate charge." Cue: a Chain Lightning aimed at
    you. Voltkit steps into it first. Line: "Zzt! Mine!" (vi: "Xẹt! Của
    mình!").
  - Auralynx also has a trick (Facet Guard, "Reflect Link Beam into a twin
    for 20 extra stagger"), but it is the chapter's kin and listener, not
    an ally: it is in the comic.
- **Voltkit is stuck to Coilemur's tail,** and the fight keeps the joke:
  Voltkit keeps within a body's width behind Coilemur, except when
  Polarity marks them both with one sign. Then they spring apart (lettered
  **SPROING** over them, once) and Voltkit runs to stand by you if you
  carry the other sign; when the marks settle it snaps back (**THWACK**).
- **What the fight teaches, and keeps:** split your damage between two
  health bars ("Don't leave one healthy while the other is nearly down");
  jump the Link Beam; spread from Chain Lightning; leave Twin Rush lanes;
  pair + with −; and in Supercell, **finish the second twin inside the
  window**, or the fallen one stands back up at half health. The phase
  asks for that window, made into one beat.

**The Keepers' story AI** (04-systems.md, section 3a). On main the
stand-ins go to an opposite sign or the pad when marked, move away from
allies on Chain Lightning (except Voltkit), leave Twin Rush lanes, jump
the Link Beam and the Thunderclap, cross Static Fields jumping, revive a
downed raider, and aim at the healthier twin to keep the bars level
(`botHint`, `apps/server/src/raid-storm-twins.ts`). New for the story:

| Behavior                                                                                               | Exists on main?       |
| ------------------------------------------------------------------------------------------------------ | --------------------- |
| Opposite sign or pad; spread from chains; leave rush lanes; jump the beam; keep the bars level         | yes (`botHint`)       |
| **Opposite charge to the player:** a marked ally of the other sign walks to you, not to the pad        | new (an order change) |
| Voltkit keeps to Coilemur's tail; springs apart on a shared sign; snaps back after                     | new                   |
| Coilemur's Electromagnet and Voltkit's Electric affinity on their cues, with their lines               | new (scripted casts)  |
| Phase: Coilemur winds up on Crackle as the ribbon brightens and strikes at its fullest; Voltkit cheers | new                   |

### The story phase: "One Beat" (keep time)

vi, working: "Cùng Một Nhịp". Not "In Sync", which is already the Storm
Twins' raid trait (`RAID_TRAITS["in-sync"]`, `packages/shared/src/raid.ts`).

They can't finish together. Whenever one tires, the other surges, and the
ribbon between them swings.

1. **They won't fall together.** When both twins' health reaches 5%
   (damage stops there for each), they stop attacking you and turn on
   each other: Fizz pulls one way, Crackle the other, and the ribbon
   between them goes taut and starts to swing across the Ring like a
   skipping rope. Their bars read **Out of Sync** (vi: **Lệch Nhịp**).
   The callout line: "Strike them together. Same moment." (vi: "Đánh hai
   đứa cùng một lúc nha!")
2. **The beat.** The ribbon brightens from dim to full over 2 s, an alpha
   ramp anyone can read, with a rising hum. At its fullest, Coilemur
   strikes Crackle; it winds up as the ribbon brightens, so you can see
   the beat coming. **You strike Fizz in the same moment**: a hit that
   lands within half a second of Coilemur's counts. A strike in sync
   lights one of three pips over the ribbon.
3. **What pushes back.** Between beats the Twins keep bickering:
   - the **swing**: the ribbon sweeps the Ring as the Link Beam does
     (jump it, as the raid teaches);
   - a **Twin Rush** lane from the twin who is "winning" that moment;
   - and their own drift: they pull apart, so you and Coilemur have to
     follow your twin across the Ring to stay in reach.
     Voltkit can't strike on the beat (it's stuck to Coilemur's tail, which
     is busy) and does the only thing left: it counts. "Three, two, one,
     zap!" (vi: "Ba, hai, một, xẹt!"), on every beat, a little ahead.
4. **How it is lost.** A beat with no strike from you, or a strike outside
   the half second, is a miss, and a miss makes the next swing wider and
   faster. A third miss in one try and the ribbon snaps: the phase starts
   again at once from step 2, never the fight's start, the pips dark,
   with Voltkit's line: "Zzt! Again!" (vi: "Xẹt! Lại nào!"). After a third
   snap it eases: the window grows to a full second either side and the
   swing slows to the first one's speed.
5. **How it ends.** The third strike in sync. Both twins ring at once, the
   same note from two throats, once, and the ribbon goes slack between
   them for the first time in the chapter. The stage ends on **"The Twins
   ring together."** (vi: **"Hai Song Sinh ngân cùng lúc."**), not
   "defeated!".

**Why it works.** All fight the window has been about defeat: let one
twin fall and you must finish the other before it revives it. At the end
the same window means the opposite: nobody falls; you and a friend strike
two besties in the same moment, and they hear each other for the first
time. It is the raid's "beat both twins together", kept, and the move the
chapter's lesson drilled (two captains, five seconds) shrunk to half a
second and made a beat. You don't lead it: Coilemur sets the beat and you
match it, which is the one thing Coilemur, who never lets go, has to learn
to trust you with.

**What it needs.** The Twins' separate health and both bars' 5% stops
(exist as two twins in `RaidState`); a phase in which they can't be hurt
except by a strike that lands on the beat; the ribbon's brightness as a
2 s clock (data); the half-second window, measured on the server against
Coilemur's scripted strike; three pips; a miss counter that widens the
Link Beam's sweep (its seconds and width are data: `STORM_TWINS.link`).
Coilemur's scripted wind-up and strike on Crackle, Voltkit's count in the
callout row.

**Effects.** The raid's own: the Link Beam's sweep, the Twin Rush lanes,
the ribbon. The ribbon's brightening is a ramp over 2 s, then a fade back
after the beat, never a blink; one beat every 4 s at the slowest, about
3 s at the fastest: well under three flashes a second. The ring at the
end is a wash of both colors over 1 s that holds and fades. Reduce
motion: the ribbon's sweep is shown as its warning band without the
swing's motion, the beat is the brightness alone (no shake), and the
ring is a still frame with a fade.

**Encore:** the fight at the health and rhythm of a party of two people,
the finishing window without the solo rule's 3 seconds; the phase's
window stays half a second even after snaps.

## 9. The hunt, the mystery and the cliffhanger

- **The Keepers' fear:** each twin is sure the other is the off-key one.
  They pull opposite ways and neither dares let go of the ribbon in case
  it snaps. Theirs is the last of seven notes, the one that most wants the
  note after it; neither knows that's what the pulling is.
- **The questions** ([02-chapters.md](02-chapters.md), "The mystery
  thread"):
  - **Answered:** chapter 6's short loop, _the storm_. Panel 2, Auntie Rinse:
    "That's not weather, hon. That's Fizz and Crackle." / "Arguing. Since
    the Hum slipped." (vi: "Đâu phải thời tiết đâu cưng. Là Fizz với
    Crackle đó." / "Cãi nhau. Từ hồi Tiếng Ngân trật nhịp.")
  - **M2 points the way** (02's table: "ch7's cliffhanger points there"):
    panel 20, Crackle: "From under the Coliseum." (vi: "Từ dưới Đấu
    Trường.").
  - **Kept alive:** M1 (panel 7, Auralynx: "Still a sentence missing its
    last word.", its own chapter 4 line, "The Hum sounds like a sentence
    missing its last word.", heard again; panels 19–20, TI hangs); M5 (panel 17, "something keeps
    answering us"); **M6** (panel 21: Cindrake walking ahead to snuff it,
    Pyranda hurrying after it, Lumiwick's warning in its face); **M4**
    (panel 21: Mystowl at the back of the gathering, looking into its tea,
    saying nothing; no line).
  - **Opened:** the short loop to the finale, _what is down there?_
    (panels 20–22).
- **The clue,** said once, by Fizz (panel 17): "We're the last note, and
  something keeps answering us. Off." (vi: "Bọn ta là nốt cuối, mà có gì
  đó cứ đáp lại bọn ta. Lạc giọng."). Then, in the cliffhanger, Crackle:
  "From under the Coliseum." and Auralynx: "Then that's where we go." (vi:
  "Vậy thì tụi mình tới đó."). The Notebook's "Clues" page keeps them. It
  fits the culprit reading: something below is answering the scale wrong,
  on purpose or not.
- **What the party believes at the end:** the wrong note is under the
  Coliseum, back where it all started, and it has been answering the
  Keepers' notes, off. **Who wants to fight it:** Cindrake is already
  walking; Tidefin, Wombolder and Halcyra are with it. Pyranda goes too,
  because of what Lumiwick asked of it. Auralynx goes to listen. Mystowl goes and says
  nothing.
- **Left for hindsight, never pointed at:** the band's eighth chair (side
  quest 4), and the scale hanging on TI (panel 19), which every chapter
  has lettered and nobody has remarked on.
- **The moment:** three strikes in the same moment, and the Twins ring
  together, once ("One Beat", step 5; panel 13, drawn as one split panel
  in which all three blows land at once).
- **The rise:** at the start, seven notes and one storm left to calm. At
  the end, seven notes are back and the scale still doesn't finish; the
  last note's silence is answered, wrong, from under the place the story
  began, and the whole party is going there to snuff it.
- **The Plaza after** ([02-chapters.md](02-chapters.md), "The hunt"): the
  fountain gets the Twins' yellow jet back, and stops for a beat each
  minute (every jet, a full second, then back); when it does, the Plaza's
  townsfolk look down at their feet. Buzz parks a Volt Boba cart by the
  fountain.
- **The cliffhanger:** panels 20–22, after TI rings and hangs at the
  closing's end (panel 19). Silence, where
  the next note should be. Then from far below, an answer, off. Crackle:
  "From under the Coliseum." The hunt gathers; Cindrake is already
  walking. On the world map the Spire flickers and Stonewool Vale's
  medallion lights in no Keeper's color. What is down there is the
  finale. Then the finale's card.

## 10. The comic, panel by panel

A **motion comic** with the game's real rigs ([07-chapter-template.md](07-chapter-template.md),
section 10; [04-systems.md](04-systems.md), section 4). Poses and moods are
the rig's own (`AnimationState`, `apps/client/src/animation/controller.ts`;
`Mood`, `apps/client/src/creature-design.ts`). "You" is your own champion
in your own skin. Lines marked † are the champion's own Lobby lines, word
for word (`apps/client/src/i18n/areas/quips/en.ts`, `vi.ts`), with their
keys. Depth layers come from the Conductor Ring's art
(`world-art/conductor-ring.ts`: deck plate, copper barrier, cable runs,
conduits, tesla coils) and the Neon Rooftop's for the depot roof. Night,
always, lit by the storm: yellow lightning on the town's east side and
blue on its west, never crossing until the quiet panel (14).

**The Twins' lettering:** Fizz's bubbles have a yellow name tag and end in
exclamation marks; Crackle's a blue one and begin with a sigh. When they
speak together (panels 12, 14) one bubble has both tags.

### Opening (before T1)

#### Panel 1 · establishing · high angle, over the town · 5 s

Draw: Coilworks at night from above the tram terminus. Far: the Conductor
Ring on its rise, its tesla coils crackling, and above it two round
shapes in the storm, one yellow and one blue, a crackling ribbon taut
between them. Middle: Sparkside split down the middle: the west half's
windows lit, the east half's dark; the stopped tram on its line. Near: the
terminus's overhead wire, crossing the top of the frame, sparking.
Lightning: yellow forks on the east, blue on the west.
Motion: camera pushes slowly over the town toward the Ring (5 s). 2.0 s:
a surge runs along the storm line; the west windows go dark and the east
come up (a 0.6 s cross-fade, not a cut). 3.0 s: a yellow fork, then a
blue one, each a fade up and down over 0.4 s. Caption at 1.0 s. Shake:
none. Sound: a hum of current; thunder that argues with itself.
EN: _Caption:_ Coilworks. Half the town is plus. Half is minus. Nobody's talking.
VI: _Chú thích:_ Xưởng Cuộn Dây. Nửa thị trấn mang điện dương. Nửa âm. Chẳng ai nói với ai.

#### Panel 2 · medium · eye level · 4 s

Draw: the laundry by the storm line. Auntie Rinse (a Lagoon Shellkin)
hangs socks on a line; each sock it pegs jumps across to stick to a sock
of the other half's color. You at the gate, left, looking up at the
sky. Far: the Ring and the twins; middle: Auntie Rinse and the line; near: a
laundry basket, bottom right.
Motion: camera holds, pans slightly to follow a sock (4 s). 0.5 s: a
sock jumps (a small hop, lettered **tk!**, tiny). Bubbles at 1.0 s and
2.4 s. Shake: none. Sound: a sock's tiny click; distant thunder.
EN: **Auntie Rinse:** That's not weather, hon. That's Fizz and Crackle. <br>
**Auntie Rinse:** Arguing. Since the Hum slipped.
VI: **Dì Rinse:** Đâu phải thời tiết đâu cưng. Là Fizz với Crackle đó. <br>
**Dì Rinse:** Cãi nhau. Từ hồi Tiếng Ngân trật nhịp.

#### Panel 3 · wide · eye level, tracking · 3 s

Draw: the depot's roof, the Neon Rooftop's rails and signs. Voltkit
streaks across the frame left to right at full speed (dash), antennae
back, a trail of static. Coilemur at the right, sitting on the roof's
edge, its ringed tail held up behind it like a lightning rod. You at the
left on the roof's hatch. Far: the Ring and the storm; middle: the roof's rails and signs; near: a neon sign's edge, top right. Light: neon pink and blue, lightning; faces: Voltkit focus (speed), Coilemur focus (deadpan), you hurt (surprised).
Motion: camera tracks Voltkit fast (0.8 s), then holds as it reaches
Coilemur. 0.2 s: Voltkit's bubble, flying past. 0.9 s: Voltkit hits the
tail and sticks: lettered **THWACK**, cream with a yellow shadow,
ramped; strong shake. 1.4 s: Voltkit plays hurt, dangling. Sound: a
whoosh; a magnetic clang.
EN: **Voltkit:** Fastest in the arena. Probably. Don't check. † (`quips.voltkit.fastest`)
VI: **Voltkit:** Nhanh nhất đấu trường. Chắc vậy. Đừng check. †

#### Panel 4 · close · eye level · 4 s

Draw: Coilemur's face, focus mood, deadpan; over its shoulder, stuck to
the tip of its tail, Voltkit, upside down, dizzy. Far: the Ring and the
storm; middle: Coilemur; near: the tail's rings, framing the right edge.
Motion: camera holds close (4 s). 0.5 s: Voltkit spins slowly on the
tail. Bubbles at 0.8 s (Coilemur), 2.0 s and 3.0 s (Voltkit). Shake:
none. Sound: a magnetic buzz.
EN: **Coilemur:** Bestie? You mean the one I'm stuck to? † (`quips.coilemur.stuckTogether`)
<br> **Voltkit:** We're not besties. We're stuck. <br> **Voltkit:** …Tussle
me anyway. I'm still fast.
VI: **Coilemur:** Bạn thân hả? Là người mình dính chặt đó hả? † <br>
**Voltkit:** Tụi mình hổng phải bạn thân. Tụi mình bị dính. <br>
**Voltkit:** …Mà vờn với mình đi. Mình vẫn nhanh nha.

#### Panel 4a · your reply · medium, over your shoulder · waits

Draw: from behind your shoulder, the two of them on the roof's edge,
Voltkit dangling, Coilemur not apologizing.
Motion: camera holds. The two choices fade in one after the other as ink
blocks; the chosen one turns cream. Then Coilemur's bubble. Sound: none.
EN: ▸ Can you let go? <br> ▸ You two are kind of cute. <br> **Coilemur:**
Once I grab you, I don't let go. Clingy. † (`quips.coilemur.dontLetGo`)
VI: ▸ Bạn buông ra được hông? <br> ▸ Hai bạn nhìn cũng dễ thương ghê. <br>
**Coilemur:** Đã nắm là hổng buông. Bám dính chính hiệu. †

### Along the way

#### Panel 5 · medium · eye level · 4 s (after T1)

Draw: the roof after the duel. Voltkit dizzy (stars, a grin) on its back
in the middle of the roof; a long, long stretch of Coilemur's tail runs
from Voltkit across the roof to Coilemur, still sitting on the edge, which
starts reeling it back in, paw over paw. You beside Voltkit. Far: the town's dark east half; middle: the long tail across the roof; near: a rail, bottom. Light: rain, the rails' glow; faces: Voltkit dizzy then happy, Coilemur focus.
Motion: camera holds, then pans along the tail from Voltkit to Coilemur
(4 s). 0.4 s: Voltkit mood dizzy → happy. 1.5 s: the tail starts to
reel. Bubbles at 1.0 s (Coilemur), 2.4 s and 3.2 s (Voltkit). Shake:
none. Sound: the tail sliding on the roof; rain starting.
EN: **Coilemur:** It's not me. The storm charged my tail. I can't let go.
<br> **Voltkit:** Fine. Then we go together. <br> **Voltkit:** Fast.
VI: **Coilemur:** Hổng phải tại mình. Bão sạc điện cái đuôi rồi. Hổng buông
được. <br> **Voltkit:** Thôi được. Vậy đi chung. <br> **Voltkit:** Lẹ lên.

#### Panel 6 · establishing · very low angle · 5 s (after T2)

Draw: from the main street, looking straight up at the Ring's sky. The
twins high above, small and huge at once: Fizz, yellow and fizzing,
pulling one way; Crackle, blue and drooping, pulling the other; the
ribbon between them taut as a tug-of-war rope. Below, the whole town's
lights go out at once. Far: the twins; middle: the dark town's rooftops
framing the sky; near: you, Coilemur and Voltkit, tiny heads at the
bottom edge, looking up.
Motion: camera holds, then tilts up from the town to the twins (2 s).
0.5 s: every light in town fades out (0.5 s). 2.4 s: Fizz's bubble;
3.6 s: Crackle's. Lettered **BZZRT** at 0.5 s, cream with a blue shadow.
Shake: light, at 0.5 s. Sound: a power-down whine; two voices, far.
EN: **Fizz:** IT'S YOU! You're the one that's off! <br> **Crackle:** …Sigh.
It's you.
VI: **Fizz:** LÀ CRACKLE ĐÓ! Crackle lệch tông! <br> **Crackle:** …Haizz. Là
Fizz thì có.

#### Panel 7 · close · eye level · 5 s (after T3)

Draw: Auralynx sitting cross-legged on top of a humming transformer in
the Switchyard, eyes shut, ear tufts up and turning slowly, like
antennae. Rain around it, not on it. You, Coilemur and Voltkit below,
looking up. Far: the signal posts; middle: Auralynx; near: the
transformer's warning stripes, bottom.
Motion: camera pushes in slowly on Auralynx's ear tufts (5 s). 1.0 s: one
tuft turns toward the Ring, then the other. Bubbles at 0.8 s, 2.4 s and
3.6 s. Shake: none. Sound: a transformer's hum, and over it, faint, the
twins' thunder, the two claps not quite together.
EN: **Auralynx:** My ear tufts can hear your plans. † (`quips.auralynx.earTufts`)
<br> **Auralynx:** Theirs is the last note of seven. Listen. <br>
**Auralynx:** Still a sentence missing its last word.
VI: **Auralynx:** Lông tai mình nghe được hết kế của bạn. † <br>
**Auralynx:** Nốt của hai đứa nó là nốt cuối trong bảy. Nghe đi. <br>
**Auralynx:** Vẫn là một câu thiếu chữ cuối.

#### Panel 8 · medium · slightly low · 4.5 s (after T4)

Draw: the tram lurching back to life on its line, its pole on the wire,
sparks. Coilemur on the tram's step (Voltkit on its tail), not looking at
the tram but up at the twins, quiet (focus mood). Voltkit, behind it,
looking at Coilemur. You at right on the platform. Far: the twins pulling;
middle: Coilemur on the step; near: the tram's rail, bottom.
Motion: camera holds, then pushes in on Coilemur (4.5 s). 0.3 s: the tram
lights fade up; lettered **ding-ding**, small. Bubbles at 1.4 s
(Coilemur), 3.0 s (Voltkit, small). Shake: light, at 0.3 s. Sound: a
tram bell; the motor's whine.
EN: **Coilemur:** They're holding on so hard they can't see each other. <br>
**Voltkit:** …Yeah. Weird. Who does that.
VI: **Coilemur:** Hai đứa nó níu chặt quá, tới mức hổng thấy nhau luôn. <br>
**Voltkit:** …Ừ. Kỳ ghê. Ai lại làm vậy.

#### Panel 9 · wide · eye level · 4.5 s (after T5)

Draw: the Magnet Yard's far gate after the elite. Voltkit, free for the
whole stage, dashing back toward Coilemur across the yard, and snapping
onto its tail mid-air as the marks wear off. Coilemur at the right,
braced. You at the left, watching. Far: the stuck carts; middle: the
snap; near: a stuck bucket, bottom left.
Motion: camera holds wide. 0.6 s: Voltkit plays dash. 1.2 s: it snaps on:
lettered **THWACK**, cream with a yellow shadow, ramped; light shake.
Bubbles at 1.8 s (Voltkit), 2.8 s (Coilemur), 3.6 s (Voltkit). Sound: a
magnetic clang; then rain.
EN: **Voltkit:** Zzt! I was free for two whole minutes. <br> **Coilemur:**
…Did you like it? <br> **Voltkit:** …Shush.
VI: **Voltkit:** Xẹt! Mình được tự do nguyên hai phút. <br> **Coilemur:** …Bạn
có thích hông? <br> **Voltkit:** …Suỵt.

#### Panel 10 · medium · eye level · 4 s (after T6)

Draw: the Ring's lower deck. The two Echo Captains' soap-bubble rings
fading side by side on the deck plate. Coilemur and you back to back,
idle, breathing hard; Voltkit on the tail, giving a thumbs-up. Far: the
Ring's barrier and the twins above; middle: you two; near: the switch
S3's lever, thrown, left.
Motion: camera holds, then pulls back a little (4 s). 0.3 s: the two
rings fade (0.8 s, together). Bubbles at 1.0 s and 2.4 s (Coilemur).
Shake: none. Sound: two soft pops, close together; the lever's clunk.
EN: **Coilemur:** Together, or not at all. <br> **Coilemur:** That's what
they need. Not a winner. A beat.
VI: **Coilemur:** Cùng nhau, hoặc khỏi luôn. <br> **Coilemur:** Hai đứa nó cần
cái đó. Hổng phải người thắng. Mà là một nhịp.

### The Keepers

#### Panel 11 · wide, full-width panel · low angle · 5 s (after T7)

Draw: the top of the Conductor Ring, its copper-capped barrier and tesla
coils. Fizz and Crackle above the ring, full size for the first time: two
floating thunder-jelly besties in their roster color (the raid's
`#ffd65b`, Fizz's yellow, Crackle's blue), the crackling ribbon taut
between them; Fizz fizzing, Crackle drooping, each pulling away from the
other. You, Coilemur and Voltkit on the deck below, small. Far: the storm;
middle: the twins and the ribbon; near: a tesla coil, left, crackling.
Motion: camera pulls back from the ribbon's middle to show both twins
(2 s), then holds. 1.0 s: lettered **KRZZZT**, cream with a yellow
shadow, ramped; light shake. Bubbles at 2.2 s (Fizz) and 3.4 s
(Crackle). Sound: the ribbon's crackle; thunder from both sides.
EN: **Fizz:** Visitors! Tell Crackle it's off-key! <br> **Crackle:** …Haaah.
Tell Fizz.
VI: **Fizz:** Có khách! Nói với Crackle là nó lệch tông đi! <br> **Crackle:**
…Haizz. Nói với Fizz kìa.

#### Panel 12 · close · eye level · 4.5 s

Draw: the middle of the ribbon, close: it is fraying, strands of light
snapping and re-knitting. Coilemur half in frame at the bottom edge,
reaching up towards it, not touching it (a rig has no separate paw to
draw alone). Then the twins' faces at either edge of the frame, both
furious, both turned to Coilemur. Far: the storm sky; middle: the fraying ribbon; near: Coilemur, half in frame. Light: the ribbon's own crackle, yellow and blue; faces: Coilemur focus, both twins hurt (furious).
Motion: camera holds close on the ribbon (2 s), then pulls back to show
the two faces at the edges (1 s). Bubbles at 0.8 s (Coilemur) and 3.0 s
(both, one bubble, two tags). Lettered at 3.0 s: none (the words are
loud enough). Shake: light, at 3.0 s. Sound: the ribbon fraying.
EN: **Coilemur:** If either of you lets go, it snaps. <br> **Fizz and
Crackle:** WE KNOW.
VI: **Coilemur:** Một trong hai buông ra là nó đứt đó. <br> **Fizz và
Crackle:** BIẾT RỒI.

### After the Keepers

#### Panel 13 · split in three · eye level · 4 s · the moment

Draw: one panel, split into three tall frames side by side, drawn as one
instant: left, your strike landing on Fizz (your champion's basic, at
the contact frame); middle, Coilemur's strike landing on Crackle, Voltkit
on its tail, eyes squeezed shut; right, the ribbon between the twins at
its fullest light. One lettered word runs across all three frames. Far, middle, near in each frame: the Ring's sky; the strike; your champion, Coilemur, the ribbon. Light: the ribbon at its fullest, white-gold; faces: you focus, Coilemur focus, Voltkit eyes shut.
Motion: camera holds. 0.0 s: the three frames fade in together. 0.3 s:
all three strikes land in the same frame; lettered **DING**, very large,
across all three, cream with a yellow shadow on its left half and a blue
one on its right, ramped. No shake. Sound: one note, from two throats,
together.
EN: _(no words)_
VI: _(không lời)_

#### Panel 14 · wide · eye level · 6 s · the quiet panel

**No joke here, and no lettered sound.**
Draw: the Ring after the ring has faded. Fizz and Crackle side by side
over the deck, close, for the first time in the chapter, the ribbon slack
between them in a loose loop. The storm above them has stopped arguing:
its yellow and blue lightning, far off, cross. You, Coilemur and Voltkit
below. Far: the clearing sky; middle: the twins; near: the barrier's
copper cap.
Motion: camera holds wide and still, then very slowly pushes in on the
twins (6 s). Bubbles at 1.2 s (Fizz) and 3.0 s (Crackle). No shake.
Sound: rain stopping.
EN: **Fizz:** We weren't pulling apart. <br> **Crackle:** We were both pulling
toward the next note.
VI: **Fizz:** Bọn ta đâu có kéo nhau ra. <br> **Crackle:** Bọn ta cùng kéo về
phía nốt kế tiếp.

#### Panel 15 · close · over Coilemur's shoulder · 4.5 s

Draw: Coilemur's tail, and on it Voltkit. Coilemur looks down at the
tail; its tail's charge fades (the rings stop glowing); Voltkit is free.
Voltkit doesn't move. Far: the twins, soft focus; middle: Voltkit on the
tail; near: Coilemur's shoulder.
Motion: camera holds (4.5 s). 0.5 s: the tail's glow fades (1 s). Bubbles
at 1.6 s (Coilemur) and 3.2 s (Voltkit). Shake: none. Sound: a hum
dying away.
EN: **Coilemur:** You can go. <br> **Voltkit:** …I'm good here.
VI: **Coilemur:** Bạn đi được rồi đó. <br> **Voltkit:** …Mình ở đây được rồi.

#### Panel 16 · medium · eye level · 4.5 s

Draw: the twins, a little sheepish, turning to each other, then to you.
Fizz bobbing, Crackle rubbing its eye. Far: the town below, its lights
coming back on, both halves; middle: the twins; near: the ribbon's slack
loop, crossing the bottom.
Motion: camera holds, then pans from Fizz to Crackle (4.5 s). Bubbles at
0.5 s (Fizz), 1.8 s (Crackle), 3.2 s (both, one bubble). Shake: none.
Sound: the town's hum, even.
EN: **Fizz:** I thought Crackle was off! <br> **Crackle:** …Sigh. I thought
Fizz was. <br> **Fizz and Crackle:** It was neither of us.
VI: **Fizz:** Ta tưởng Crackle lệch! <br> **Crackle:** …Haizz. Ta tưởng Fizz
lệch. <br> **Fizz và Crackle:** Hóa ra chẳng phải ai trong hai đứa.

#### Panel 17 · close · eye level · 5 s

Draw: Fizz, close, no exclamation in its face for once: focus mood. Behind
it, out of focus, Crackle, eyes open properly. Far: dark sky; middle:
Fizz; near: the ribbon.
Motion: camera pushes in slowly on Fizz (5 s). Bubbles at 0.6 s and
2.6 s. Shake: none. Sound: from very far below, so faint it might be the
town's hum, a flat note, once.
EN: **Fizz:** We're the last note, and something keeps answering us. <br>
**Fizz:** Off.
VI: **Fizz:** Bọn ta là nốt cuối, mà có gì đó cứ đáp lại bọn ta. <br>
**Fizz:** Lạc giọng.

### Closing

#### Panel 18 · establishing · high angle · 5 s

Draw: Coilworks from above, as in panel 1, now whole: both halves of
town lit at once, the tram running its loop, the band playing on the
works floor (DJ Spike, Amp and the others; the eighth chair empty), the
big screen showing the twins. Above the Ring, Fizz and Crackle side by
side, the ribbon loose, conducting the band, badly, together. The storm's
yellow and blue lightning, far off, crossing and plaiting. Far: the sky;
middle: the town; near: the terminus's wire.
Motion: camera pulls back over the town (5 s). 1.0 s: the last dark
windows fade up. 2.5 s: the caption. Shake: none. Sound: the band, a
little out of time, then in time.
EN: _Caption:_ Sparkside lit both halves at once, for the first time in weeks.
VI: _Chú thích:_ Lần đầu sau mấy tuần, Sparkside sáng đèn cả hai nửa cùng lúc.

#### Panel 19 · wide · low angle · 5.5 s · the note

Draw: the Ring. The twins ring, together, once more, for the town. The
note rises out of the Ring over everyone's heads. Far: the night sky, clearing; middle: the twins over the Ring; near: the barrier's copper cap. Light: the twins' glow, yellow and blue together, warm on everyone's faces; faces: the twins happy, everyone below happy, looking up.
Motion: 0.5 s: the twins' glow swells together (an alpha ramp, 0.6 s).
0.8 s: out of them rings, clean, lettered **TI~** (vi **SI~**), large,
cream with a yellow shadow, and **holds**: it doesn't fade. Camera tilts
up after it (3 s). 3.5 s: the caption. 4.5 s: a small cream **…** after
the note, as if the line goes on. Sound: one clean note, held, and held. Shake: none.
EN: _Caption:_ Seven notes back in tune.
VI: _Chú thích:_ Bảy nốt đã chuẩn tông.

### The cliffhanger

#### Panel 20 · wide, then extreme close · eye level, then high · 8 s

Draw: the same Ring, seconds after the note. Everyone on the deck and in
the air has stopped, faces turned up, waiting for the next note: you,
Coilemur, Voltkit, the twins, the band on its screen. The **TI~** still
hangs over them. Nothing follows it. Then, in the same panel, Crackle's
face, extreme close, eyes wide open for the first time in the chapter,
looking down through the floor, far past it. Far: the clear sky; middle:
everyone looking up; near: a silent tesla coil, left. Light: starlight
and the town's lamps from below, cool and still; faces: everyone focus,
Crackle focus (wide awake).
Motion: camera holds wide and still (4 s); the TI lettering fades slowly
over those 4 s. 2.0 s: the caption. 4.2 s: from under the deck, small and
flat, lettered **hmmm…**, cream with a gray shadow, rising and fading (as
chapter 1's panel 16 letters it). 4.6 s: Auralynx's ear tufts, at the
edge of the group, turn down toward the floor before anyone else moves:
it hears it first. 5.2 s: the camera cuts in to Crackle (the panel's
second keyframe). 5.8 s: Crackle's bubble; 7.0 s: Auralynx's, from
off-panel (its name tag at the edge). Shake: none. Sound: the held note
fading into nothing; a whole second of silence; then a flat hum from far
below, once.
EN: _Caption:_ Everyone waited for the next note. <br> **Crackle:** From under
the Coliseum. <br> **Auralynx:** Then that's where we go.
VI: _Chú thích:_ Ai cũng chờ nốt tiếp theo. <br> **Crackle:** Từ dưới Đấu
Trường. <br> **Auralynx:** Vậy thì tụi mình tới đó.

#### Panel 21 · establishing · eye level · 6 s

Draw: the Ring's south stair at dawn, the whole hunt gathered: Tidefin and
Wombolder arriving up the stair, Halcyra on the barrier's cap, Lumoth, Coilemur with Voltkit (not stuck, standing beside it),
Auralynx. Cindrake is already halfway down the stair, walking south,
fists ready, not looking back. Pyranda hurries after it, tail tight, the
way Lumiwick looked at it (hurt mood: worried). At the very back, by the
band's empty chair, Mystowl, holding a teacup, looking into it, saying
nothing. You at the top of the stair, center. Far: the south, the long
road down toward the Vale, the Coliseum a dot on the horizon; middle:
the stair and everyone; near: the barrier's copper cap, framing the
bottom.
Motion: camera holds wide, then pans slowly from Mystowl (left, 0 s) to
Cindrake going (right, 4 s). 0.5 s: Cindrake plays walk, away. Bubbles at
1.6 s (Cindrake) and 3.2 s (Tidefin). Shake: none. Sound: footsteps on
steel; wind from the south.
EN: **Cindrake:** Then let's go snuff it. <br> **Tidefin:** Fast. …All of us.
VI: **Cindrake:** Vậy thì đi dập tắt nó thôi. <br> **Tidefin:** Lẹ. …Đi đủ hết nha.

#### Panel 22 · establishing · top-down, the world map · 5 s

Draw: the world map as the player knows it, at night. The Spire in the
middle flickers (a slow alpha dip, twice, never a blink). On the map's
western edge, Stonewool Vale's medallion, chapter 1's, done and stamped
long ago, lights up again from underneath: a pale cream light, in no
Keeper's color. A dotted line runs from Coilworks to it: the way the
hunt is going. Far: the map's western edge and the Vale; middle: the Spire; near: the map's own frame. Light: the map's night palette, the medallion's cream glow; no faces.
Motion: camera pulls back from the Spire to show the whole map (2 s),
then pushes toward the Vale's medallion (3 s). 1.0 s and 2.6 s: the
Spire's two dips. 3.0 s: the medallion's light fades up from beneath it.
Caption at 3.6 s. Shake: none. Sound: a low, flat hum, once, from the
map's west.
EN: _Caption:_ Back where it all started.
VI: _Chú thích:_ Trở về nơi mọi chuyện bắt đầu.

**The next-chapter card:** the finale's title, "The Eighth Note" (vi:
"Nốt Thứ Tám"), with a **"?"** in cream with an ink edge where a Keeper's
silhouette would be (in no Keeper's color, and never green: the wrong
note has no color yet), and its release date when one is set: "Finale ·
The Eighth Note · out <day>" (vi: "Chương cuối · Nốt Thứ Tám · ra
<ngày>"), or "Coming soon" (vi: "Sắp ra mắt").

**Needs for the rigs:** the twins' "sheepish" in panel 16 is the boss
rig's idle with its eyes; the split panel (13) is the comic player's
split layout (04-systems.md, section 4: "a layout (wide, close, split,
full-color)"). Voltkit "stuck" on Coilemur's tail is two rigs placed
together, Voltkit's rotated. Nothing else is new.

## 11. Vocabulary (từ vựng)

| English                                                                                                                                         | Tiếng Việt                                                                                                                                                                | Kind              | Note for translators                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| Coilworks                                                                                                                                       | Xưởng Cuộn Dây                                                                                                                                                            | place             | settled (02-chapters.md)                                                                              |
| Sparkside                                                                                                                                       | (working) Xóm Tia Lửa                                                                                                                                                     | place             | the town; spark + side (the two sides of town)                                                        |
| Conductor Ring                                                                                                                                  | Vòng Dẫn Điện                                                                                                                                                             | place             | as the Spire names it (`i18n/areas/spire/vi.ts`)                                                      |
| Tram Terminus, the Tram Line, the Magnet Yard, the Switchyard, the works floor, the Ring                                                        | (working) Bến Cuối, Đường Tàu Điện, Bãi Nam Châm, Bãi Chuyển Mạch, Sàn Xưởng, Vòng Dẫn Điện                                                                               | places            | plain descriptions                                                                                    |
| the storm line; plus, minus                                                                                                                     | đường ranh bão; dương, âm                                                                                                                                                 | term              | the town's two halves; the game's raid says "dấu" for a sign (`raid/ui-vi.ts`)                        |
| switch                                                                                                                                          | cần gạt                                                                                                                                                                   | term              | a big copper lever                                                                                    |
| Attached · The Surge · The Switchyard · Power's Back · Polarity · Two Captains · The Ring · Two Hearts, One Storm · The Tram Race · Sound Check | (working) Dính Chặt · Đợt Sóng Điện · Bãi Chuyển Mạch · Có Điện Rồi · Phân Cực · Hai Đội Trưởng · Vòng Dẫn Điện · Hai Trái Tim, Một Cơn Bão · Đua Tàu Điện · Thử Âm Thanh | stage names       | "Two Hearts, One Storm" is the Ascendant Twins' own line: keep it as the game has it in each language |
| Old Ampere, Auntie Rinse, DJ Spike, Amp, Superpup, Buzz                                                                                         | Lão Ampere, Dì Rinse, DJ Spike, Amp, Superpup, Buzz                                                                                                                       | residents         | each is a Shop look's name or pun on it (`pets.ts`)                                                   |
| fuse                                                                                                                                            | cầu chì                                                                                                                                                                   | item              |                                                                                                       |
| Notebook pages: Pairs, The Tram, Catch, Night Shift, Fuses                                                                                      | (working) Từng Cặp, Tàu Điện, Chụp Sét, Ca Đêm, Cầu Chì                                                                                                                   | Notebook pages    |                                                                                                       |
| The Twins' Bestie                                                                                                                               | (working) Bestie của Song Sinh                                                                                                                                            | title             | the settled pattern; the twins together                                                               |
| Coilworks (frame)                                                                                                                               | (working) Cuộn Dây                                                                                                                                                        | frame             |                                                                                                       |
| One Beat (the phase)                                                                                                                            | Cùng Một Nhịp                                                                                                                                                             | phase name        | 02-chapters.md's name since `9f220ac`; not "In Sync", a raid trait                                    |
| Out of Sync (the Twins' bars)                                                                                                                   | Lệch Nhịp                                                                                                                                                                 | status            | on both bars                                                                                          |
| "The Twins ring together."                                                                                                                      | "Hai Song Sinh ngân cùng lúc."                                                                                                                                            | stage end         | replaces "defeated!" for this stage                                                                   |
| the wrong note; to snuff                                                                                                                        | nốt sai; dập tắt                                                                                                                                                          | terms             | settled; never green, new or young                                                                    |
| Spark, Storm, Supercell; Link Beam, Chain Lightning, Twin Rush, Thunderclap, Polarity, Static Field                                             | Tia Lửa, Bão Tố, Siêu Bão; Dải Sét Nối, Sét Chuyền, Song Sinh Lao Tới, Sấm Vỗ, Phân Cực, Vùng Tĩnh Điện                                                                   | raid words        | the raid's chapters and attacks as the game names them (`raid/data-vi.ts`)                            |
| TI                                                                                                                                              | SI                                                                                                                                                                        | lettered note     | es SI; zh-Hans, ja, ko not checked. Held, not faded (panel 19)                                        |
| Finale · out <day> · Coming soon                                                                                                                | Chương cuối · ra <ngày> · Sắp ra mắt                                                                                                                                      | next-chapter card | plain                                                                                                 |
| tk!, THWACK, BZZRT, ding-ding, KRZZZT, DING, SPROING, hmmm…                                                                                     | the same                                                                                                                                                                  | lettered sound    | never translated                                                                                      |

## 12. Six languages: the check

- English and Vietnamese are written here for the owner to judge the
  voice. Spanish, Simplified Chinese, Japanese and Korean are written at
  build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`: US English, "you",
  contractions; no chat abbreviations, no memes, nothing rude; slang at
  most once a line ("besties" is on the voice's list; "hon" is Auntie Rinse's
  warmth). Fizz's capitals are shouting at its twin, never at the player.
  Buttons stay plain. Vietnamese: "bạn" to the player; champions "mình";
  the twins "ta" and "bọn ta", and each other by name ("Crackle lệch
  tông!"); Auntie Rinse "dì" and "cưng" (a laundry auntie's warmth); particles _nè,
  nha, ha, hông, hổng, xíu, luôn_; no chat abbreviations. "Check" in
  Voltkit's line is the game's own Vietnamese (`quips.voltkit.fastest`:
  "Đừng check").
- **Lengths:** measured below; no bubble or caption over 80 characters in
  either language.
- **Puns to carry by meaning:** "Attached" (stuck, and fond), "Who does
  that" (Voltkit, about the thing it is doing), "Power's Back", the twins'
  "WE KNOW" (finally in sync, to be annoyed together), "Two Hearts, One
  Storm" (the game's own line).
- **For the build:** every line through `t()` in the `story` area, six
  languages in the same change; the language specs at 667 × 375 in
  Spanish and Vietnamese, with the clearance and font-fallback checks
  (CLAUDE.md, rules 6, 8, 9).

## 13. What the chapter pays

From [05-rewards.md](05-rewards.md), unchanged:

| For                                      | Coins     | Also                                                                                                       |
| ---------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| First clear of T1–T5 and T7 (six stages) | 50 each   | 100 XP each; 2 Void Shards for the champion you won with                                                   |
| First clear of T6                        | 70        | 100 XP; 2 shards                                                                                           |
| First clear of T8                        | 150       | 200 XP; 8 shards; the title **The Twins' Bestie** (vi, working: Bestie của Song Sinh); the chapter's stamp |
| First clear of S1 and S2                 | 50 each   | 100 XP each; 2 shards                                                                                      |
| The four side quests                     | 30 each   | 20 XP each; a Notebook page each                                                                           |
| All eight fuses                          | 60        | the page "Fuses"                                                                                           |
| Star chest, 10 stars                     | 80        |                                                                                                            |
| Star chest, 20 stars                     | 120       | the portrait frame **Coilworks** (Epic)                                                                    |
| Star chest, 30 stars                     | 200       | the chapter's stamp turns gold                                                                             |
| **The chapter, everything done**         | **1,200** | 1,180 XP, 26 shards, a title, a frame, a stamp, five Notebook pages                                        |
| Friendship: Coilemur and Voltkit         |           | new Lobby lines, then a comic portrait, then 30 shards each for that champion                              |

Each is paid once per account, ever. A replay pays what a bot match pays
(25 XP) and can add stars. Encores pay no coins and no extra XP. In the
stage-list form, the side quests' 120 coins and the fuses' 60 wait for the
region.

## 14. What was checked, and what was not

Checked, in the code at `29cdd54` and unchanged at origin/main `758ede8`
(every file below diffed, 18 Dec, about 12:40 PM PT):

- Champions (`packages/shared/src/characters.ts`): Coilemur (Electric,
  Grappler; "a living electromagnet. Yanks runners back in and won't let
  go. Clingy."; Electromagnet), Voltkit (Electric, Ranged speedster),
  Auralynx (Aura; Facet Guard).
- The Lobby lines marked † (`i18n/areas/quips/en.ts`, `vi.ts`):
  `quips.voltkit.fastest`, `quips.coilemur.stuckTogether`,
  `quips.coilemur.dontLetGo`, `quips.coilemur.electromagnet`,
  `quips.auralynx.earTufts`.
- The Storm Twins: name, epithet "Fizz & Crackle", color `#ffd65b`,
  signature and blurb (`raid-roster.ts`); `STORM_TWINS` (link, chain,
  field, rush, polarity, clap), `twinKillWindow`, `stormTwinsPattern`
  (`packages/shared/src/raid-storm-twins.ts`); the traits "Bickering" and
  "In Sync" (`RAID_TRAITS`, `raid.ts`); the Ascendant's "Two hearts, one
  storm." (`raid-ascendant.ts`); the stand-ins' `botHint`
  (`apps/server/src/raid-storm-twins.ts`); the chapter and attack names,
  English and Vietnamese (`raid/data-en.ts`, `data-vi.ts`); the tricks in
  `RAID_BOSS_PERKS["storm-twins"]` (`raid.ts`): Voltkit, Auralynx,
  Terradon, Duskveil, Coilemur, Halcyra, Wombolder, Pangrove.
- The Spire's zone 7: kin `voltkit, coilemur, auralynx`; floor 65 "The
  Polar Ring", Echo Captain Coilemur, escort an Echo of Voltkit; the
  polarity mechanic's hint (`spire.ts`); the zone 7 look
  (`spire-court-art.ts`); its Vietnamese name, Vòng Dẫn Điện
  (`spire/vi.ts`).
- Courts (`ARENAS`): Neon Rooftop (its rails), Conductor Ring; the Ring's
  art text (`world-art/conductor-ring.ts`).
- Rules: Ultimate Overload (`arcade.ts`, `chargeUlt` × 4 in
  `apps/server/src/arcade.ts`, and its event mutators Quick match and Orb
  rain), Double time, Turbo, Quick match, Giants (`MUTATORS`).
- Pet looks and Shop lines (`pets.ts`): Abyssal Emperor, Lagoon, DJ Spike,
  Rockstar, Superpup, Honeybee. The Plaza's boba and ball pitch
  (`plaza.ts`).
- With the chapters 2–4 session (its messages, 18 Dec, 12:11 and 12:33 PM
  PT): its residents (none of mine clash after the swaps: Old Ampere and
  Auntie Rinse replace Captain and Blueberry, which its chapters 2 and 3
  use); its chapter 4, panel 4, Auralynx: "The Hum sounds like a sentence
  missing its last word.", echoed in panel 7; Tidefin's arc ("now it waits
  for others"), paid in panel 21. Read from its message, not from its
  branch.
- Rig poses and moods; the comic's split layout (04-systems.md, section 4);
  bubble lengths, by script on this file.

Not checked:

- That `ArcadeArena` plays Double time beside Ultimate Overload (T2):
  likely, since both live in the arena's `mutators` set; the build tests
  it.
- How long each stage takes; whether the party rule's numbers balance at
  the Twins (no raid simulation run); whether a half-second window is
  fair on a phone's touch controls (to measure; the eased window is a
  full second either side).
- The other four languages' spelling of the note.
