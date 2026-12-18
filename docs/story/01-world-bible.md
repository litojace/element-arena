# Story mode: the world bible

Design only (step 0, 17–18 Dec 2026). Nothing here is in the game yet.
Title: **The Eighth Note** (vi: **Nốt Thứ Tám**), accepted by the owner
("Decided", below).

Words marked **NEW** are invented for the story. Everything else is quoted
from the game as it is on main (`29cdd54`), with its source, and the story
never contradicts it ("What the game already says", below).

## The pitch

Under everything in this world runs a song, the **Hum**. Seven great
creatures each hold one note of it. This season the Hum has gone out of
tune, and each of the seven has reacted the way it knows: the mountain ram
won't let anyone near, the axolotl floods the town at tea time, the ink cat
puts every lantern out. You and the champions walk the seven regions and
tussle with each of them, because here a tussle is how you listen to
someone. None of them is a villain, and each is scared of something of its
own. Halfway through, the party is sure of one thing: something out there
is a **wrong note** (vi: nốt sai), and it has to be found and silenced.
You lead the hunt.

It isn't any of them, and it isn't a monster. The song isn't broken. It is unfinished: a scale
that stops one step short. The eighth note has just been born, under the
roots of the Spire, and it thinks it is ruining everything.

Theme: fighting as play and friendship, as the name TussleTails says.
Tone: cute, funny, Gen Z, never rude, with one quiet beat a chapter.

## What the game already says (and the story keeps)

| Fact                                                                                                                                                                                              | Source                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 18 champions, two for each of nine elements: Electric, Fire, Water, Aura, Light, Psychic, Earth, Shadow, Nature                                                                                   | `packages/shared/src/characters.ts`                                                    |
| Seven raid bosses, one each for Earth, Water, Shadow, Psychic, Light, Fire, Electric. **No boss for Aura or Nature**                                                                              | `packages/shared/src/raid-roster.ts`                                                   |
| The Spire's seven zones run in that order, bottom to top; the Conductor Ring is "the Spire's summit"                                                                                              | `packages/shared/src/spire.ts`                                                         |
| The Spire's enemies are Echoes: "shadow copies of the champions, whole kits included"                                                                                                             | `apps/client/src/i18n/areas/spire/en.ts`                                               |
| Spire floor names already sing: Echo Choir, Pearl Choir, Midnight Choir, Dreamer's Choir, Choir of Glass, Choir of Flame, Choir of Thunder; the arena on top is the **Conductor** Ring            | `packages/shared/src/spire.ts`                                                         |
| Each boss "teaches a different kind of teamwork" (table in "The seven Keepers")                                                                                                                   | `docs/raid-roster-design.md`, §1                                                       |
| The Sproutling pet is "A seedling sprite that **hums** you back to health."                                                                                                                       | `packages/shared/src/pets.ts`                                                          |
| The hub is the "Elemental Plaza": "A cozy town to roam"                                                                                                                                           | `i18n/areas/welcome/en.ts`, `lobby/en.ts`                                              |
| The player's default name is "Trainer" (and the sign-up mail greets "Trainer")                                                                                                                    | `supabase/migrations/001_arena_accounts.sql`, `supabase/templates/confirm-signup.html` |
| Bosses have no spoken lines, intro lines or backstory today; champions have bios and Lobby quips only. There is no world name, no origin for the elements, the Echoes, the Ascendants or the Void | sweep of `docs/` and `i18n/areas/*/en.ts` for lore and story text, 18 Dec: none found  |
| Champions are "it" in every bio                                                                                                                                                                   | `characters.ts`                                                                        |
| Terradon is "two hundred"; Astrabun is "from the moon" and likes "Earth snacks"; Glacelle is "from the ice shelf"; Mossloth has a snail in its moss garden                                        | `i18n/areas/quips/en.ts` (lines 168, 285, 357), `characters.ts`                        |
| Fizz is yellow and impatient, Crackle blue, sleepy and grumpy; their traits are "Bickering" and "In Sync"; the Ascendant line is "Two hearts, one storm."                                         | `docs/raid-roster-design.md` §5.4, `packages/shared/src/raid.ts`, `raid-ascendant.ts`  |

So the story has a free hand with the past, and three gifts already in the
game: music words all over the Spire, two elements with no boss, and a pet
that hums.

What the story must not do:

- Name the world or the planet (Astrabun's "Earth snacks" is the only hint,
  and a joke is a poor foundation). The story says "the Plaza", "the Vale",
  "the Spire".
- Give a champion a gender in English. Lines use names and "I"/"you".
  Vietnamese keeps what the game uses: "mình", Wombolder's "tui", "Cụ"
  Terradon, "Chàng" Tidefin.
- Explain the Void, Void Shards, the Void Knights or Goldmend. They are
  skins and a currency; the story leaves them alone.
- Make a boss evil, or "defeat" one for good: players raid all seven every
  day. In the story a Keeper is tussled, sits down dizzy, and talks.

## How the world works (NEW)

**The Hum** (vi: **Tiếng Ngân**). A song under everything. You don't hear
it so much as feel it: fountains keep time with it, lanterns flicker on its
beat, Sproutlings hum along. When it is in tune, the elements behave. When
it slips, they act up: rocks fall, tides forget the clock, lights go out.
Out of tune is **lệch tông** in Vietnamese, a word Gen Z players already
use.

**Notes and Keepers** (vi: **Thú Giữ Nốt**). Seven elements each have a
note, low to high in the Spire's order, and a great creature that holds it:
the raid bosses. A Keeper doesn't own its element. It keeps the note
steady, the way one stubborn singer keeps a choir on pitch.

| Note | Element  | Keeper      | Home (the arena, as in the game) |
| ---- | -------- | ----------- | -------------------------------- |
| 1    | Earth    | Cragmuff    | Raid Coliseum                    |
| 2    | Water    | Tidelotl    | Lagoon                           |
| 3    | Shadow   | Inkpurr     | Lantern Yard                     |
| 4    | Psychic  | Snoozaku    | Cloud Deck                       |
| 5    | Light    | Prismell    | Sun Atrium                       |
| 6    | Fire     | Lumiwick    | Sky Terrace                      |
| 7    | Electric | Storm Twins | Conductor Ring                   |

**Tussling** (vi: **vờn**, as kittens do). In this world a tussle is not a
war. It is how two creatures ring their notes against each other, like
striking a tuning fork: you can't hear someone's note until you've bumped
into it. Nobody is hurt; the loser sits down dizzy and the winner helps
them up. Champions tussle to say hello, to settle who pays for boba, and to
keep the Hum in tune. This is why the whole world play-fights, and why the
story's answer to an upset Keeper is "tussle first, talk after".

**The Spire and its Echoes.** The Spire is the world's tuning fork: every
tussle rings in it, and the ring it leaves behind is an Echo. That is all
the story says about it. Who built it, and what an Ascendant is, stay
unexplained (a Keeper heard from the Spire's own floor, "evolved", is
enough). The story never climbs the Spire. It ends at its roots.

**Aura** (vi: Hào quang) has no Keeper and never did. Aura is not a note.
It is the ring you hear when two notes meet: what happens between two who
tussle. Nobody keeps it; everyone who tussles makes it. Auralynx, the monk
whose "ear tufts can hear your plans", is the one who can explain this, and
does, in the finale. It is also why the journey works: the party carrying
each Keeper's retuned note to the next region is doing the job a Keeper of
Aura would do, if there were one.

**Nature** (vi: Tự nhiên) has no Keeper **yet**. Green things have always
grown quietly, with no note of their own. That is about to change.

## Why the Hum is out of tune (the truth)

Seven notes make a scale that never arrives. Sing "do re mi fa sol la ti"
and stop: that itch is what the whole world has been feeling. The top note,
the Storm Twins', is the most restless of all, pulling toward a note that
isn't there.

The eighth note finishes the scale. It is the first note again, one octave
up: Earth's note, grown. And it has just been born. A long time ago
Mossloth, the time gardener who "plants seeds that grow", planted a seed at
the foot of the Spire, under what is now the Raid Coliseum, and (lazily, of
course) forgot. This season it sprouted: **Fawnfare** (NEW),
a newborn creature of bark and new leaves, the first Keeper of Nature.

Fawnfare tries to hum along with the song it hears. Its voice is new and
wobbly, so every time it joins in, the seven notes wobble with it. It has
worked out that the world shakes whenever it sings, decided it is the
problem, and hidden under the roots, trying very hard to be quiet. A
newborn can't stay quiet.

Why now? Because the world grew. There are eighteen champions where there
were eight, a living Plaza, more tussles than ever. The song got too big
for seven notes. Songs grow like everything else.

**What everyone believes instead.** Each Keeper feels the wobble in its own
note and covers for it in the way its character already suggests, and
that cover is what troubles its region. Their fears differ, so their
chapters do (the review's point 4): Cragmuff holds the ground still;
Tidelotl blames the party's tussling; Inkpurr can't tell which copy is
itself; Snoozaku is afraid to wake its nightmares; Prismell is afraid of
being seen grey; Lumiwick has seen where the wobble comes from and won't
say; the Twins each blame the other. From chapter 4 the party believes
the wobble is a **wrong note** out there, and hunts it
([02-chapters.md](02-chapters.md), "The hunt"). Nobody is to blame, not
even the one making the noise.

**The clue players already own.** Every Sproutling hums the same single
note. It is the eighth one. They have been trying to teach it to everybody
all along ("A seedling sprite that hums you back to health"). The story
never points at it: it is for hindsight, with Pangrove's sprout and
Acorn's hum, and none of them is coloured or called new on the page.

## The seven Keepers

The "teamwork" column is the raid design's own (docs/raid-roster-design.md,
§1). Each Keeper's story is built on it, so the fight a player already
knows turns out to have meant something. Each chapter's boss stage is that
raid, solo with two champion allies, with one story-only phase at the end
in which the raid's signature mechanic changes meaning (described per
chapter in [02-chapters.md](02-chapters.md)).

| Keeper (as the game describes it)                                    | Teamwork its raid asks for                   | What it believes, and hides                                                                                                                                                                           | What that does to the region                                                      | How it is put right                                                                                                                                                    | Its clue                                                                                                       |
| -------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Cragmuff**, "grumpy, stubborn mountain ram"                        | Baiting and stacking                         | The ground under its Coliseum hums wrong. A mountain can't be out of tune, so it holds the whole Vale still by itself and lets nobody near                                                            | Rockfalls, shut gates, tremors; it charges anyone on the road                     | It is shown the weight can be shared: the party stands **with** it under the falling weight it has carried alone                                                       | "It's under me. It was never me."                                                                              |
| **Tidelotl**, "mischievous", "decided it rules the tides"            | Sharing safe ground, rescuing a trapped ally | The tides stopped obeying, and it blames the party: "You lot and your tussling shook my sea." Every flood is a royal decree. When the tide goes out, everyone leaves                                  | Tides at any hour, boats on roofs, townsfolk floating about in bubbles            | Its own bubble drifts out to sea, and the party pops it out the way it pops a friend; then nobody leaves, and they share its island until the water comes back         | "It's not from the sea. The sea would've told me."                                                             |
| **Inkpurr**, "living ink", lost in "the crowd of copies"             | Reading tells, spreading out                 | Its copies have started to smudge, and it has lost track of which one is itself. Lights out, so nobody sees                                                                                           | Lanterns out across the gardens, grinning copies everywhere, nobody can find home | The party carries the only lantern through copies that try to knock it away, finds the one with a shadow, and doesn't hit it: they stand beside it in the light        | "Whatever it is, it hides better than us. And we're very good."                                                |
| **Snoozaku**, "sleepy", "favorite snack is dreams"                   | Calling out what only one of you can see     | Everyone sleeps badly since the Hum slipped, so it has been eating all the bad dreams. Now it is full of nightmares and can't wake                                                                    | The whole cloud town nods off mid-sentence; dreams leak into the day              | Someone finally looks at **its** dream, walks it through, and brings it a snack that isn't a nightmare                                                                 | "A dream that's nobody's. Loud. Wrong. It hid when I chewed." (the hunt begins)                                |
| **Prismell**, "sparkly, main-character snail", heart behind a shield | Forming a relay chain                        | For one moment its rainbows came out grey, and it is terrified of being seen grey. It turned the brightness up so far that nobody can look closely                                                    | Glare day and night, nobody sleeps, the whole promenade in sunglasses             | The party carries its light for it, friend to friend, onto the stained glass, and the grey rainbow it hid is the prettiest one                                         | "I turned my light on it, darling, and it went quiet. Something that hides from a spotlight is up to no good." |
| **Lumiwick**, "smug", "just won't come down"                         | Being in several places at once              | Its flame flickered. A lantern that lands is a lantern that has gone out, so it stays up and laughs. From up there it has seen where the wrong note hides, and won't say: the party means to snuff it | No hearth stays lit: cold soup, cold forge, the lantern festival called off       | Three braziers held together make a place to land. It comes down, and learns it can go up again when someone holds the string                                          | "I saw where it hides. I'm not telling you. You'll snuff it." Then: "…Under where you started."                |
| **Storm Twins**, "besties tied by a crackling ribbon"                | Pairing up, timing two kills                 | Each is sure the other is the off-key one. They pull opposite ways and neither dares let go of the ribbon                                                                                             | Blackouts and surges, half the town plus and half minus, things stuck to things   | The party strikes both twins in the same moment, three times, in time with each other. They were never pulling apart: both were pulling toward a note that isn't there | "We're the last note, and something keeps answering us. Off." "From under the Coliseum."                       |

Voices (NEW; bosses have none today):

- **Cragmuff:** few words, gruff, snorts ("Hmph."). Never jokes; funny
  because it won't. vi: xưng "ta".
- **Tidelotl:** a kid who made itself king. Announces everything.
  "By royal order." vi: xưng "trẫm" for laughs, slipping to "em" when scared.
- **Inkpurr:** smug cat, speaks in chorus with its copies, each finishing
  the last one's sentence. The real one is the quiet one.
- **Snoozaku:** talks in its sleep, half a sentence at a time. Polite. Offers
  snacks.
- **Prismell:** a star giving an interview. "Darling." Refers to itself as
  the main character and means it kindly.
- **Lumiwick:** cackles, heckles from above, shouts because it is far away.
  Quiet when it lands.
- **Fizz and Crackle:** finish each other's sentences when in sync, talk over
  each other when not. Fizz in exclamation marks, Crackle in sighs.

## The champions' arcs

Two champions of the chapter's element lead it, with a third from the
Spire's own "kin" list for that zone (`SPIRE_ZONES[n].kin`), so the story's
cast matches the game's. One has the arc; the other is the comic partner.
The four champions of the two Keeper-less elements lead the finale. Every
arc starts from a line the champion already says in the Lobby
(`i18n/areas/quips/en.ts`).

| Ch.    | Champion       | Starts from (existing line)                    | Arc                                                                                                                                                                            |
| ------ | -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1      | **Wombolder**  | "I'm not stubborn. I'm just right."            | Tries to out-stubborn a mountain. Sees itself in Cragmuff, and for once stops pushing: sits down and holds the wall with it                                                    |
| 1      | Terradon       | "I'm two hundred. Naps keep me young."         | The elder who has seen the Hum slip before and slept through it. Keeps almost remembering something about a seed (paid off in the finale)                                      |
| 1      | Pangrove (kin) | "Want to see me dig? I'm very good at it."     | Cameo. The sprout on its head leans toward the Coliseum whenever the ground hums. Nobody asks why                                                                              |
| 2      | **Tidefin**    | "Duel me. Fair and square. And fast."          | Does everything alone and first. Everyone asks if it is related to Tidelotl ("We're not related." "…We might be related."). Learns to wait for someone slower                  |
| 2      | Glacelle       | "Summer is just a rumor. Stay icy."            | Deadpan. Freezes the flood into a slide for the town's kids. Cool about everything, until someone needs warming up                                                             |
| 2      | Mossloth (kin) | "Time's a suggestion. I suggest slower."       | Cameo. "It'll sort itself out. Things grow." Says it three times. It is a confession, and nobody notices                                                                       |
| 3      | **Duskveil**   | "Boo! …Did that work? Be honest."              | Wants to be scary, is "spooky on the outside, soft on the inside". Finds its lantern is for finding people, not frightening them                                               |
| 3      | Shadopus       | "Was I that rock? Maybe. Maybe not."           | Hides for fun, and is the first to notice Inkpurr is hiding for real. "Eight arms, zero witnesses" becomes eight arms holding eight lanterns                                   |
| 3      | Mystowl (kin)  | "No spoilers, but this match ends well."       | Has foreseen the ending and refuses to spoil it, to everyone's fury. Returns in chapter 4                                                                                      |
| 4      | **Astrabun**   | "Blink and you'll miss me. Literally."         | Hops away from every hard feeling. From the moon, far from home, and never says so. Stays put for once, and makes Snoozaku mochi that "doesn't mean anything. It's just nice." |
| 4      | Mystowl        | "I foresee a win. Also snacks. Mostly snacks." | Knowing the ending isn't the same as helping. The one thing it didn't foresee is falling asleep itself                                                                         |
| 4      | Auralynx (kin) | "Patience. Patience. Then pounce."             | Cameo. Meditating on the Cloud Deck, the only one awake. Says the Hum sounds "like a sentence missing its last word"                                                           |
| 5      | **Lumoth**     | "Ooh, a lamp! No. Focus. …Ooh, a lamp."        | Drawn to every light and can't look away from Prismell. "Scared of the dark? I've got you": realises the brightest thing in the room is the one scared of the dark             |
| 5      | Sunbara        | "Hi friend! You're my friend now. No refunds." | Sits beside Prismell in the full Glare and sunbathes. Never looks away, never asks for anything. The quiet beat is Sunbara's                                                   |
| 5      | Halcyra (kin)  | "Longest reach in the arena. Iconic, I know."  | A second main character walks in. A vanity duel, then respect: "Crystal beak, polished daily" recognises a prism                                                               |
| 6      | **Pyranda**    | "I was brave! Did you see? Was I brave?"       | Shy, hides in its tail. The one who sees through Lumiwick: "You're not smug. I hide in my tail. You hide in the sky." Holds the third brazier alone                            |
| 6      | Cindrake       | "Small but spicy. Mostly spicy."               | Big-sibling energy for Pyranda, reheats everyone's tea, wants to fight the sky. Learns that cheering is also a job                                                             |
| 6      | Lumoth (kin)   | "Porch light vibes. Cozy and very bright."     | Cameo. Flies up to keep Lumiwick company at night. Nobody asked it to                                                                                                          |
| 7      | **Coilemur**   | "Once I grab you, I don't let go. Clingy."     | Watches two besties who can't let go of each other and sees itself. Holding on isn't the same as being close                                                                   |
| 7      | Voltkit        | "Fastest in the arena. Probably. Don't check." | The game's first face, as impatient as Fizz. Gets stuck to Coilemur's tail for most of the chapter, and is fine by the end                                                     |
| 7      | Auralynx (kin) | "My ear tufts can hear your plans."            | Hears it at last, when the Twins fall quiet: "There. Below us. Someone is singing, badly."                                                                                     |
| Finale | **Mossloth**   | "Patience grows the best gardens. And wins."   | "Oh. That. Is it up already? What year is it?" Planted the seed and forgot. Has to be, for once, on time                                                                       |
| Finale | Terradon       | "Slow and steady."                             | Remembers: "You planted it the day we met." The two slowest champions are the only ones who knew                                                                               |
| Finale | Pangrove       | "Scales full of sun. Charged and green."       | Its sprout was pointing the way the whole time. Digs the party down to the roots                                                                                               |
| Finale | **Auralynx**   | "Calm mind, sharp claws, clean W."             | Explains Aura: not a note, the ring between two. Gives the party its name                                                                                                      |
| Finale | Halcyra        | "Sniper rule one: be very, very far away."     | The one who stays far away comes close: shows Fawnfare how to aim a note, beak to antlers                                                                                      |

Every champion appears; all eighteen gather for the last page.

## The finale's twist

Told to the player in this order, each a beat of the last chapter:

1. **The hunt reaches the bottom.** The Twins and Lumiwick have pointed
   the party under the Coliseum, back in chapter 1's Vale, where Cragmuff
   wouldn't leave. The party goes down to find the wrong note and silence
   it, Cindrake and Tidefin in front, and the player leading.
2. **It is a someone, and it is afraid of you.** Pangrove digs down. Among
   the roots: Fawnfare, a wobbly newborn with two antler buds shaped like a
   tuning fork, humming with its hooves over its mouth. It thinks the party
   has come to make it stop. They have. Mystowl, who foresaw it and said
   nothing all along: "I didn't say. You wouldn't have listened. You're
   listening now."
3. **Mossloth planted it, and forgot.** Terradon remembers. Nobody is the
   villain, including the gardener.
4. **Nothing was broken.** The scale was one note short. "Do re mi fa sol
   la ti…" Everyone has felt that itch all season.
5. **A note is learned by tussling.** Fawnfare has never tussled, so it has
   never heard its own note against anyone's. The seven Keepers arrive, and
   each plays its note once, fast, the way its raid taught (the Octave, a
   medley under a minute). Then the newborn's first tussle, with you: its
   one attack is a tiny headbutt. The stage ends when it lands one.
   Terradon: "Same note as mine. Higher. That's what a seed does to a
   mountain." Lettered across the page: **DO!** (vi: **ĐÔ!**): the first
   note again, an octave up.
6. **And Aura?** Seven Keepers, eight now, nine elements. "Aura was never a
   note. It's what you hear when two notes meet. No one keeps it. You lot
   have been making it since the Plaza gate."

After the story: Fawnfare follows champions round the Plaza fountain (only
for players who have finished, so nobody is spoiled), the fountain plays
all eight jets, and every Sproutling's hum is finally in tune with
everything else. A door stays open, and nothing depends on it: one day the
newborn grows up, and that could be an eighth raid.

**Why this twist.** It needs no villain, so it is true to "tussle to
understand, not to destroy". It explains two real gaps in the game (no
Aura boss, no Nature boss) instead of ignoring them. Its clue has been in
every player's pocket since pets shipped. And its last stage is a fight
you win by letting a baby land a hit, which is the whole theme in one
button press.

**If the owner wants a different twist.** One alternative, darker and more
ordinary: a Keeper of Aura once existed and left, and the finale is finding
it. It makes a stronger "boss", and a weaker point: someone is then at
fault. Not recommended.

## Fawnfare (NEW; the name is decided, the look is not)

- A fawn the height of a champion, of pale bark with new leaves for a coat,
  legs that don't quite work yet, two antler buds that fork like a tuning
  fork and ring when it is startled. Green of the Nature champions
  (Pangrove `#7fcf6a`, Mossloth `#9bd36a`).
- It hums instead of talking. Its "lines" are lettered sound: _mmm_, _hm?_,
  _HMMM!_, and at the end, _DO!_
- Name: fawn + fanfare, in the pattern of Lumiwick, Prismell and Inkpurr.
  A name stays a name in every language. Accepted by the owner (below).
- Its look is a note, not a design. It needs art that doesn't exist, and
  its design goes to the owner for approval as pictures of the game's own
  rig, like any skin or pet (CLAUDE.md, "Pictures for the owner to approve
  look like the game"). It is its own work item in
  [04-systems.md](04-systems.md), section 10. Until then it is shown only
  as a silhouette or a "?": no mock here draws it. It is original: no
  likeness to another game's creature.

## Decided

The owner accepted the recommendations on 17 Dec, in two answers in the
lead's session (`session_01DkYiJp9uLGw2TgND57cubm`), as the lead relayed
them; I did not read the owner's messages myself:

- about 8:20 PM PT, "Làm theo đề xuất": the protagonist, the tone, and the
  name Fawnfare (1 to 3 below);
- 9:17 PM PT, "Theo đề xuất": the Vietnamese names and the seven region
  names (4 below), 9,440 coins and the Mythical-tier aura and entrance in
  place of a skin ([05-rewards.md](05-rewards.md)), the mode's colour and
  level 7 ([04-systems.md](04-systems.md), sections 7 and 8).

They are the design from here on. The four mock pictures were seen by the
owner, in Vietnamese, and no change was asked; that is not an approval of
screens, which the build brings back as real ones.

### 1. The protagonist is you, as the champion you walk in with

In the Plaza a player already is their champion, in their skin, with their
pet at their heel, and that is how they enter a region. The story never
draws a human. You are the quiet one in the party: your lines are two or
three short replies to pick from (they change a joke and a little
friendship, never the plot). The eighteen champions of the story are
characters you meet, in their own looks, and they do the talking.

- Why: skins and pets are what players earn and buy, and a story that hides
  them throws away its best stage. It needs no new art for a hero. It is
  how the Plaza already works. And it avoids a "trainer and their monsters"
  frame that belongs to other games.
- The awkward case, walking in as Terradon and meeting Terradon: the world
  already holds many of each kind (the Plaza is full of Voltkits), so the
  story treats it as a running joke. Each champion gets one "twin" line
  for it ("Nice shell. Familiar."). Eighteen short lines.
- In comic panels "you" is drawn from your own rig and skin, in the same
  slot whoever you are.

Not chosen: a fixed lead champion per chapter whom you walk as (your own
main and its skin would stay home for most of the story), and a drawn
human "Trainer" (the word exists as the default player name, but no human
is drawn anywhere in the game).

### 2. The tone is funny with heart

It is the voice the game already has in six languages
(docs/localization.md), and jokes are what make the one quiet beat of each
chapter land. A rule for writers: at most one quiet beat a chapter, never
undercut by a joke in the same panel, and the next panel may be funny
again.

Not chosen: a gentler, more serious fable. For the record, the same moment
both ways (chapter 1, after the tussle); the left column is the story's
voice:

| Funny with heart (the story's voice)                                                               | More serious                                                                    |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Wombolder:** So you've been holding up a whole mountain. Alone. With your face.                  | **Wombolder:** You have carried this mountain alone.                            |
| **Cragmuff:** …Hmph.                                                                               | **Cragmuff:** A mountain does not ask.                                          |
| **Wombolder:** That's the most stubborn thing I've ever heard. _(sits down beside it)_ Scoot over. | **Wombolder:** Then do not ask. _(sits down beside it)_ I am here all the same. |

### 3. The eighth Keeper is called Fawnfare

The name is decided. Its look is not: see "Fawnfare" above and its work
item in [04-systems.md](04-systems.md), section 10.

### 4. The names

The campaign is **The Eighth Note** (vi: **Nốt Thứ Tám**). The new words
are Keeper (Thú Giữ Nốt), the Hum (Tiếng Ngân), out of tune (lệch tông)
and to tussle (vờn). The seven regions keep the names in
[02-chapters.md](02-chapters.md), in English and Vietnamese. The table at
the end of this page has them all.

## Still open

- **Fawnfare's look.** Not drawn. It is designed later and comes to the
  owner as pictures of the game's own rig (04-systems.md, section 10).
- The mode's button says **Story** (vi: **Cốt truyện**), as on the mocks
  the owner saw; "The Eighth Note" is the campaign's title on its own
  screen.

Two calls of mine inside the story, which nobody has been asked about; say
if either is wrong:

- Tidefin and Tidelotl are "probably not related". It stays a joke; the
  story never settles it.
- The Spire stays a mystery. The story ends at its roots, not its top.

## Names: English and Vietnamese

| English                | Vietnamese             | Note                                                       |
| ---------------------- | ---------------------- | ---------------------------------------------------------- |
| Story (the mode)       | Cốt truyện             | plain, as buttons are                                      |
| The Eighth Note        | Nốt Thứ Tám            | campaign title                                             |
| the Hum                | Tiếng Ngân             |                                                            |
| out of tune / in tune  | lệch tông / chuẩn tông |                                                            |
| Keeper                 | Thú Giữ Nốt            |                                                            |
| to tussle / a tussle   | vờn / một trận vờn     | the game has no Vietnamese word for it yet                 |
| Trailhead (Plaza gate) | Cổng Lên Đường         |                                                            |
| World Notebook         | Sổ Tay Thế Giới        |                                                            |
| Fawnfare               | Fawnfare               | names stay names (docs/localization.md)                    |
| the wrong note         | nốt sai                | what the party hunts from chapter 4 (second pass, 18 Dec)  |
| the seven region names | see 02-chapters.md     | places are translated, as the courts are ("Võ Đường Trúc") |
