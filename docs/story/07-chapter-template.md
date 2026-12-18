# Story mode: how to write a chapter

The template every chapter document follows, written so a session can
write one of chapters 2–7 or the finale without asking. Chapter 1,
[03-chapter-1.md](03-chapter-1.md), is the worked example: when this page
and chapter 1 disagree, this page wins and chapter 1 is fixed.

Design only: a chapter document changes no game code and draws no new
picture for the owner to approve.

## Before you write

Read, in this order:

1. `CLAUDE.md` on origin/main, all of it ("Six languages", "Rewards",
   "Check before you report", "Balancing champions").
2. [README.md](README.md): the owner's decisions. **They are settled; don't
   reopen them**: you play as yourself, in your own champion and skin; the
   tone is funny with heart; Fawnfare's name; the Vietnamese names (Nốt
   Thứ Tám, Thú Giữ Nốt, Tiếng Ngân, lệch tông, vờn) and the seven region
   names; 9,440 coins; the Mythical-tier aura and entrance as the prize;
   `--mode-story` green; level 7.
3. [01-world-bible.md](01-world-bible.md): the world, your Keeper, your
   champions' arcs.
4. Your chapter's page in [02-chapters.md](02-chapters.md): its region,
   leads, the Keeper's fear, its ten stages, its story phase, its place in
   the hunt and its clue. That page is the brief. Keep its stage kinds and
   rules; you may rename, re-court or re-tune a stage.
5. [03-chapter-1.md](03-chapter-1.md), to see the sections filled in.
6. [04-systems.md](04-systems.md), sections 3 and 3a (what a stage room,
   the party rule and the Keeper AI can do) and the rule budget in 02.
7. [05-rewards.md](05-rewards.md): the chapter's rewards are fixed there.
8. `docs/localization.md` on origin/main: the voice, the Vietnamese
   register, the glossary.

**Where to write.** One file, `docs/story/chapter-<n>.md` (the finale:
`docs/story/finale.md`), on a branch of its own off `claude/story-design`
(`claude/story-ch<n>`). Change no other file: if your chapter needs a
change elsewhere (a rule swapped in the budget, a reward, a fact in the
world bible), say so in your report to the lead, who makes it in the
shared documents. That keeps chapters written in parallel from colliding.
Never merge into `main`.

**Check every game fact at its source** (owner, 8 Dec), on `origin/main`,
and name the file each time: a champion's line, a court's name, a pet
look's Shop line, a raid's mechanic, a number. Quote the game's own words
where you lean on them. What you could not check, write "not checked".
Write the commit you checked against at the top.

## The document, section by section

Use these headings, in this order. Lengths are what chapter 1 needed.

### 0. Header

```
# Chapter <n> in full: "<English title>"

vi: "<Vietnamese title>" · <Element> · Keeper: <name> (id `<raid id>`) ·
leads: <arc lead> and <other lead> · <n>–<n> minutes on a first pass.

Checked against origin/main `<sha>` (<date>, <time> PT).
```

The Keeper's raid id is the old name (`tidewyrm` is Tidelotl: CLAUDE.md,
"Raid boss ids are the old names").

### 1. The chapter as a stage list

The form that ships first. A short table: the ten stages in trail order,
the comic between each pair (panel numbers from section 10), and which
trail stage opens each side stage.

| After      | Comic       | Then | Opens |
| ---------- | ----------- | ---- | ----- |
| (the card) | panels 1–3a | T1   |       |
| T1         | panels 4–5  | T2   |       |
| T2         | panel 6     | T3   | S1    |

Nothing in this form needs walking: what a main quest does in the region
(poke the boulder, follow Wombolder into the tunnel) is a panel here.

### 2. The region

- Its name in English and Vietnamese, and what it is drawn from: quote
  the court's own art description (`apps/client/src/world-art/<court>.ts`).
- Size in world px (no bigger than the Plaza's 2700 × 1700; chapter 1 is
  2400 × 1500).
- An ASCII map: areas, the main road, what blocks it (opened by which main
  quest), each stage's door (`[T1]`…), each collectible (`(c1)`…), the
  hidden corners.
- An area table: **Area · What is there · Opens** (as chapter 1's).
- How the region shows the trouble while it lasts, and what it looks like
  after.

### 3. Who lives here

A table: **Who · Drawn as · Where · Personality**.

- Champions are the game's own, in their own voice (their Lobby lines are
  in `apps/client/src/i18n/areas/quips/en.ts` and `vi.ts`).
- Small residents are the pets' kin, in looks the Shop already sells
  (`packages/shared/src/pets.ts`), so a region's cast needs no new art.
  Quote each look's own Shop line as its personality. Don't reuse a
  resident from another chapter.
- The Keeper, with its voice (01-world-bible.md, "The seven Keepers").
- In Vietnamese, give each speaker's pronoun: "bạn" to the player, "tui"
  is Wombolder's alone, "ta" is a Keeper's, an elder says "con" or "nhóc".

### 4. Main quests

Eight, one per trail stage: **# · Quest · Steps · Stage · Opens**. A main
quest pays through its stage; talking and walking steps pay nothing.
Steps are of the kinds `quests.ts` will hold: `talk`, `reach`, `find`,
`carry`, `stage` (04-systems.md, section 1).

### 5. Side quests

Four: two errands, two that end in S1 and S2. For each: **Starts** (after
which main quest), **Steps**, **Tells** (the piece of the region's past or
of a champion it gives), **Pays** (30 coins, 20 XP, a Notebook page, and
the side stage's first clear where it has one).

- Give each errand one Plaza toy where it fits (from chapter 2 on: the
  dash track and hurdles, bounce pads, the jump, the ball pitch, fishing,
  boba; `packages/shared/src/plaza.ts`): a hurdle race, fishing up a
  bottle, a pad to reach a ledge. Not only "find three and bring them".
- An errand that pays an item must also need the stage it follows
  (04-systems.md, section 2: client-reported steps).

### 6. Collectibles

Eight, with one name and one Notebook page for all eight: **# · Where**.
Each has a reason to be where it is. Each is found by eye: a glint that
fades in and out as you come near, as well as a chime (many phones play
muted). Two or three need a Plaza toy (a dash-jump, a pad) to reach.

### 7. The stages

Ten rows, the 02 page's stages filled in:

| Stage | Name | Kind | Court | The fight | Rule | ★ 2 (skill) | ★ 3 (story) |
| ----- | ---- | ---- | ----- | --------- | ---- | ----------- | ----------- |

- **The fight:** who you face (champions as Echoes, a lead as itself, a
  captain and its escorts), at which bot level (Easy, Normal, Hard), who
  is beside you, and how it is won (first to two rounds, three waves,
  hold for 12 s).
- **Kinds:** `duel`, `teams`, `ffa`, `waves`, `elite`, `keeper`
  (02-chapters.md). At most two one-on-one stages (T1 and T6).
- **Rules:** only from the budget in 02-chapters.md, and no rule twice in
  one chapter. Orb Rush and Crown Hill stages say that their bots take the
  objective hint (04-systems.md, section 3); arcade rules off the
  Conductor Ring say which court data they need.
- **The lesson stage** (named in 02): say in a line what it teaches and how
  the story phase asks it again.
- **Courts:** only courts that exist (`ARENAS`, `packages/shared/src/index.ts`)
  and the Spire's zone court for waves and elites. No new court art.
- **Star goals** are facts the game server knows or counts in the fight,
  never what the client says: time, health, downs (allies' dizzy spells
  count), ultimates and skills cast, hazard hits on you and on the enemy,
  seconds in a ring, gems banked, pillars broken, the champion picked, the
  element picked. A third star should make a skilled player think
  ("finish in under 2:00" alone is too easy for the owner's players): use
  the stage's rule or story ("lead the Echo under a rock", "win a round
  as two different elements").
- **Pars** (times, health lines) are starting points, to be measured with
  the balance bots before the chapter ships; say so once.
- **Encore:** one line for the chapter: every bot at Hard, the Keeper at
  its Encore setting. Name anything that can't simply be made harder
  (a stage that would become unwinnable at Hard says what changes
  instead).
- Notes under the table, as chapter 1 has: mirror matches and their twin
  line, what the pick room and pets do.

### 8. T8: the Keeper, and its story phase

The longest section. Two parts.

**The fight before it.** The Keeper's raid as players know it
(`packages/shared/src/raid-roster.ts`: signature and blurb; its file in
`apps/server/src/`), made a story stage:

- The raid's chapters by their names, with less health, so the stage runs
  three to four minutes.
- **The party rule** (04-systems.md, section 3a): the boss is tuned to one
  person; the two allies are companions it targets less, who sit dizzy and
  stand up instead of going down. Don't write "solo raid" numbers.
- **The allies:** who, their raid tricks (quoted from
  `packages/shared/src/raid.ts`: `RAID_PERKS` holds Cragmuff's,
  `RAID_BOSS_PERKS` the other Keepers'), and when each fires on cue with
  its callout line. A lead with no trick against this Keeper just fights.
- **The Keeper's story AI:** list every behaviour the allies need in this
  raid, from 04-systems.md section 3a's table for your Keeper, and add any
  your phase needs. Each is one scripted behaviour, not a smarter bot.
  Say which already exist on origin/main (the stand-ins' `botInput` in the
  raid's file) and which are new.
- Everything the raid teaches stays, and the fight sets up the phase: the
  move it will ask for is seen during the fight first.

**The story phase.** Numbered steps, as chapter 1's "Hold the Mountain":

1. What starts it (the Keeper's health at 5%; damage stops there).
2. What changes on the court, what the Keeper does, what the callout line
   says (one short line, six languages).
3. The move the player makes (the one in 02's phase table), and what the
   allies do.
4. **What pushes back,** and **how it is lost.** Every phase after
   chapter 1 can be lost, and then restarts at once from the phase's own
   start, never the fight's, with an ally's line. After a third miss it
   gets easier (more time, a slower hazard): say how.
5. How it ends, and the line that ends it (the stage ends on
   "<Keeper> <does something>.", not "defeated!").

Then:

- **Why it works:** a paragraph. What the raid's mechanic has meant all
  fight, and what it means now.
- **What it needs:** the code and data, by name, beside what exists.
- **Effects:** nothing new where the raid's own will do. Everything fades
  in and out; nothing blinks; nothing flashes more than three times a
  second (CLAUDE.md, "Effects fade in and out"). Reduce motion: what
  stops (shake, slides) and what becomes a still frame.
- **Encore:** the Keeper's harder setting for this stage.

### 9. The hunt, in this chapter

A short section. The Keeper's fear (02's page). The chapter's one clue,
word for word in English and Vietnamese, and who says it. From chapter 4:
what the party believes about the wrong note by the end of this chapter,
who wants to fight it, and the Plaza change the player sees after (02,
"The hunt"). The clue must fit the "culprit" reading; **never** call the
wrong note green, new, newborn, young, a baby, a seed or a sprout, and
never colour its lettering green. Hindsight clues stay small and are
never pointed at.

### 10. Sample panels: the comic's frame

The comic is the chapter's spine in the stage-list form, so write it in
full: an **opening** of four to eight panels before T1, **two or three
single panels** between stages, **the Keeper** (before and after T8,
with one quiet panel and no joke in it), and a **closing** that letters
the Keeper's note. Chapter 1 has fifteen; aim for fifteen to twenty.

One table per part: **# · Picture · English · Tiếng Việt**.

- **Picture** names who is drawn, in the rig's real poses (`AnimationState` in
  `apps/client/src/animation/controller.ts`: idle, walk, run, wave, hurt,
  victory, defeat, dash, jump, basic, skill0–3) and moods (`Mood` in
  `apps/client/src/creature-design.ts`: happy, hurt, dizzy, focus), the layout (wide, close, split, full width), and
  any lettered sound (the same in every language). "You" is the player's
  own champion in its own skin, and says nothing except in reply choices.
- **Reply choices** (▸): two at most, each short; one may open a one-panel
  aside.
- **Lengths:** no bubble or caption over 80 characters in any language;
  about 40 in a narrow panel. A longer thought is two bubbles. Count the
  Vietnamese, which runs longer.
- **†** marks a champion's own Lobby line, word for word, with its key.
- **The last panel** letters the Keeper's note (DO, RE, MI, FA, SOL, LA,
  TI; vi ĐÔ, RÊ, MI, FA, SON, LA, SI), and nobody remarks on it.

### 11. Vocabulary (từ vựng)

A table of every name and term the chapter adds or leans on, so the other
four languages are written from one list:

| English | Tiếng Việt | Kind | Note for translators |
| ------- | ---------- | ---- | -------------------- |

- Kinds: a place, a stage name, a resident, an item, a Notebook page, a
  term. The region and village names are settled in 02; the rest are
  working names.
- The story's own terms, used as written: Tiếng Ngân (the Hum), lệch tông
  (off-key), vờn (tussle), Thú Giữ Nốt (Keeper), Echo lệch tông (off-key
  Echo), **nốt sai** (the wrong note, from chapter 4), Sổ Tay Thế Giới (the
  World Notebook).
- The game's own words from the glossary (`docs/localization.md`): Tướng
  (fighter), Chiêu (skill), **Tuyệt chiêu** (ultimate: a stage card says
  "Không tuyệt chiêu", not "no ult").
- Mark every pun or line that won't survive a word-for-word translation,
  with what it should do in the other languages ("a joke about being
  slow"), as the voice asks: translate the meaning.

### 12. Six languages: the check

- English and Vietnamese are written in this document, for the owner to
  judge the voice. Spanish, Simplified Chinese, Japanese and Korean are
  written at build time, before the chapter merges, from section 11.
- **Voice check** against `docs/localization.md`, a paragraph as chapter 1
  has: US English, "you", contractions, no chat abbreviations, no memes,
  nothing rude, slang at most once a line; buttons plain ("Skip", "Next":
  vi "Bỏ qua", "Tiếp"); warnings exact. Vietnamese: "bạn", the speakers'
  pronouns of section 3, the particles of the register (_nè, nha, ha,
  hông, hổng, xíu, luôn_), no chat abbreviations.
- **Lengths:** list the three longest lines in Vietnamese, with their
  character counts.
- **For the build:** every line goes through `t()` in the `story` area
  (`apps/client/src/i18n/areas/story/`), all six languages in the same
  change; the language specs run at 667 × 375 in Spanish and Vietnamese,
  with the clearance and font-fallback checks (CLAUDE.md, rules 6, 8, 9).
  Legal wording stays English; the story has none.

### 13. What the chapter pays

Copy the chapter's table from [05-rewards.md](05-rewards.md), with your
chapter's title, frame and stamp names. **Don't change a number.** A
reward you think is wrong goes in your report to the lead.

### 14. What was checked, and what was not

Two short lists: the facts you checked, with their files, and what you
could not check.

## Before you hand it in

- [ ] Every section above, in order.
- [ ] The ten stages match 02's page in kind and rule, and the rule
      budget holds; at most two one-on-one stages.
- [ ] Every star goal is a fact the server counts.
- [ ] The story phase can be lost (except chapter 1's), restarts at the
      phase, and gets easier after a third miss.
- [ ] The Keeper's AI list is complete for the fight and the phase.
- [ ] The clue fits the hunt, and nothing names the wrong note green, new
      or young.
- [ ] No bubble over 80 characters in English or Vietnamese.
- [ ] Every game fact names its file on origin/main, with the commit at
      the top; "not checked" where you couldn't.
- [ ] The rewards table is 05's, unchanged.
- [ ] Prettier on your file only (`npx prettier --write docs/story/chapter-<n>.md`).
- [ ] Pushed to your branch; the lead told, with what you changed, what
      you'd change elsewhere, and what you couldn't check.
