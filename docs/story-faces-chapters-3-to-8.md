# The story's faces, chapters 3 to 7 and the finale

Which face each figure wears on each page, for the sessions that own these
chapters to place on their own branches. Chapters 1 and 2 are placed already
(`apps/client/src/story/comic/chapters/chapter-1-*` and `chapter-2-*`): look
there for how it is written. The owner approved the faces for the whole story
on 27 December.

Written from the script of every page (who speaks, when, who hears it) on
`claude/story-all-trial`, **not from pictures**. So place a chapter, then look
at each page before and after:

```bash
npx tsx scripts/story-faces/page-pairs.ts <before folder> <after folder> ch4. <out folder>
```

(the folders are filled by `scripts/comic-clip/page-moments.spec.ts`). If a
page reads wrong in the picture, the picture decides, not this table.

## How to read it

- `normal → gentle (2300)`: normal from the start, gentle from 2.3 s. In the
  data: `mood: "normal", moods: [{ at: 2300, mood: "gentle" }]`. The first
  face replaces the page's old `mood` and `moods`.
- `eyes left`: `gaze: "left"`, in the reader's left. No eyes given: leave the
  gaze out. A figure in profile already looks ahead of itself.
- A figure that isn't listed keeps the face it has. So does an Echo.
- `you#1` is the second figure of that name on the page.
- Times follow the bubbles as they are today. If a bubble moves, move its
  faces with it.

## Rules it follows

- **Restrained.** Normal and listening are what most faces do. A big laugh
  (`happy`) or a big surprise only where the page earns it.
- **Nobody looks as if they know what they don't, or shows what they hide.**
  - You know where the wrong note is after `ch6.landing`, and keep silent:
    listening or normal, never worried or guilty, when the others say "we stop
    it".
  - Mystowl knows more than it says: calm in chapters 3 and 4, heavy or eyes
    down when they speak of snuffing it, never a knowing smile.
  - Mossloth and Terradon have no idea what they once did. Calm and sleepy.
  - Lumiwick hides worry behind its laugh until `ch6.landing`.
  - Nothing hints at Fawnfare before `c8.reveal`.
- **No figure, bubble or word moves.** A comic sizes a figure by its outline,
  so a face that changes the outline moves its bubbles. "dizzy" does (the stars
  over the head count): where it goes or comes, compare the page before and
  after.
- Wombolder's normal brows are thick and flat and read as stern: use gentle or
  listening for its kind lines, and determined only when it is truly resolved.
- "happy" shuts the eyes (^^). Someone who looks at a friend, or speaks a kind
  line, is gentle.

## The Keepers and the residents

The residents (Plod, Ash, Glim, Zest, Trinket, Maple, Ribbon and the others)
only have open, laughing and sleeping eyes. They keep their everyday faces.

Cragmuff and Tidelotl have the story's faces. The other Keepers don't yet, so
the table leaves them out: they keep the five everyday faces the chapters give
them now. Joined with this branch, a face table typed `Record<Mood, …>` needs
the seven new names (`Record<AnyMood, …>`, as `TIDELOTL_FACES` in
`cast/tidelotl-rig.ts`). These use only eyes and mouths each rig already
draws. They are **suggestions: not drawn, not looked at**.

| Story face | Inkpurr      | Snoozaku     | Prismell                    | Lumiwick    |
| ---------- | ------------ | ------------ | --------------------------- | ----------- |
| sad        | idle, wavy   | idle, flat   | wide, wavy, antennae hung   | wide, flat  |
| worried    | wide, wavy   | wide, flat   | wide, wavy                  | wide, wavy  |
| gentle     | idle, smirk  | idle, smile  | idle, smile                 | idle, smirk |
| surprised  | wide, o      | wide, o      | wide, flat                  | wide, grin  |
| ashamed    | closed, wavy | closed, flat | closed, wavy, antennae hung | idle, wavy  |
| listening  | idle, flat   | idle, flat   | idle, flat                  | idle, flat  |
| determined | glare, flat  | wide, flat   | idle, flat                  | idle, flat  |

| Story face | Fizz and Crackle      | Fawnfare (`Expression`) |
| ---------- | --------------------- | ----------------------- |
| sad        | idle, flat, droop 0.6 | scared                  |
| worried    | wide, flat, droop 0.3 | scared                  |
| gentle     | idle, smile           | calm                    |
| surprised  | wide, o               | curious                 |
| ashamed    | idle, flat, droop 0.8 | scared                  |
| listening  | idle, flat            | curious                 |
| determined | glare, flat           | determined              |

Fawnfare has one face for sad, worried and ashamed. If a page needs them
apart, its rig needs a new face first.

## Chapter 3

### `ch3.opening`

| Page               | Figure   | Face                        | Why                                     |
| ------------------ | -------- | --------------------------- | --------------------------------------- |
| `previously`       | you      | listening                   | the story so far is being told          |
| `gardens`          | tidefin  | normal → ashamed (4900)     | it hates waiting and knows it           |
|                    | you      | normal → gentle (4000)      | fond of Tidefin's promise               |
| `boo`              | duskveil | normal → gentle (2300)      | a proud "Boo!", then an honest question |
|                    | you      | surprised → gentle (2400)   | the boo lands; then it is only sweet    |
| `well`             | duskveil | gentle, eyes left           | it waits, hopeful, for your answer      |
| `after-terrifying` | duskveil | gentle → determined (1100)  | touched, then ready to tussle           |
| `after-aww`        | duskveil | ashamed → determined (1700) | "aww" stings; it rallies                |

### `ch3.row`

| Page            | Figure     | Face                                            | Why                               |
| --------------- | ---------- | ----------------------------------------------- | --------------------------------- |
| `okay`          | duskveil   | dizzy → gentle, eyes right (1100)               | beaten and friendly               |
|                 | you        | gentle                                          | hello                             |
| `just-one-cat`  | duskveil   | listening → worried (1000)                      | it explains what is wrong at home |
|                 | you        | listening                                       | Duskveil is talking               |
| `wrong-door`    | duskveil   | dizzy → worried, eyes right (300)               | nobody finds their door           |
|                 | you        | listening → surprised (1800) → listening (2600) | hit by a moved door's knock       |
| `swapped-faces` | shadopus   | gentle, eyes right                              | a sly, warm hello                 |
| `win-them-back` | shadopus#0 | normal                                          | a dare, not a fight               |
|                 | you        | listening                                       | the rules                         |

### `ch3.gardener`

| Page               | Figure   | Face                   | Why                                     |
| ------------------ | -------- | ---------------------- | --------------------------------------- |
| `one-in-the-maze`  | duskveil | gentle                 | relief, its own face back               |
|                    | you      | listening              | a clue                                  |
| `stay-in-my-light` | duskveil | gentle, eyes left      | it likes being the one with the light   |
| `under-a-cat`      | shadopus | listening              | it asks politely                        |
|                    | you      | listening              | the question the whole journey hangs on |
| `its-favorite`     | you      | listening → sad (2200) | Inkpurr can't tell its favorite anymore |

### `ch3.maze`

| Page                 | Figure   | Face                   | Why                                         |
| -------------------- | -------- | ---------------------- | ------------------------------------------- |
| `smudging`           | shadopus | listening → sad (2000) | "I hide for fun. Inkpurr isn't having fun." |
| `up-on-the-roofs`    | shadopus | normal → gentle (3000) | a plan, kindly meant                        |
|                      | you      | listening              | the plan                                    |
|                      | duskveil | listening              | the plan                                    |
| `echoes-on-the-roof` | shadopus | determined             | first the Echoes                            |
|                      | you      | listening              | the plan                                    |

### `ch3.wick`

| Page          | Figure | Face                      | Why                                    |
| ------------- | ------ | ------------------------- | -------------------------------------- |
| `lamplighter` | you    | listening → gentle (2400) | a scared lamplighter: sweet, not funny |
| `lit-window`  | you    | gentle                    | of course you will                     |

### `ch3.wick-lit`

| Page      | Figure | Face                  | Why                           |
| --------- | ------ | --------------------- | ----------------------------- |
| `catches` | you    | gentle → happy (2300) | it's lit (this page earns it) |

### `ch3.teahouse`

| Page        | Figure   | Face                                         | Why                                                                                                                                     |
| ----------- | -------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `no-luck`   | shadopus | normal                                       | tired of grins; it doesn't grin itself                                                                                                  |
|             | you      | listening                                    | where next                                                                                                                              |
| `lost-ones` | duskveil | listening → surprised (2200) → gentle (3600) | the page is this face: "so lost ones can find me" is its own secret (told in ch3.roof). Touched, never sad, or it gives the secret away |
| `spoilers`  | duskveil | normal → listening (2300)                    | it asks, then waits                                                                                                                     |
|             | mystowl  | listening, eyes left → gentle (2200)         | it knows and won't say                                                                                                                  |
| `hush`      | duskveil | normal → listening (2100)                    | cross for a word only                                                                                                                   |
|             | mystowl  | gentle                                       | hush, kindly                                                                                                                            |
| `quietly`   | mystowl  | normal, eyes left → gentle (2600)            | it explains, then asks a favor                                                                                                          |
|             | duskveil | listening                                    | it learns                                                                                                                               |

### `ch3.hint`

| Page            | Figure   | Face                                         | Why                                |
| --------------- | -------- | -------------------------------------------- | ---------------------------------- |
| `bring-a-light` | mystowl  | gentle, eyes left → normal, eyes left (2600) | thanks, then the hint said plainly |
|                 | duskveil | gentle → listening (2600)                    | bring a light: that is its job     |

### `ch3.workshop`

| Page          | Figure   | Face                       | Why                      |
| ------------- | -------- | -------------------------- | ------------------------ |
| `left-behind` | shadopus | surprised → gentle (2000)  | your shadow, left behind |
|               | you      | normal → surprised (900)   | you hadn't noticed       |
| `a-tussle`    | shadopus | gentle                     | amused                   |
|               | you      | normal → determined (1300) | it wants a tussle        |

### `ch3.back-on`

| Page                        | Figure   | Face                                           | Why                |
| --------------------------- | -------- | ---------------------------------------------- | ------------------ |
| `a-little-crooked`, panel 2 | shadopus | gentle                                         | it sews and teases |
|                             | you      | normal, eyes right → gentle, eyes right (1600) | whole again        |

### `ch3.roof`

| Page           | Figure   | Face                           | Why                                                           |
| -------------- | -------- | ------------------------------ | ------------------------------------------------------------- |
| `properly`     | duskveil | worried                        | a shy, real wish: no fierce face                              |
|                | you      | listening                      | it matters to Duskveil                                        |
| `its-best-boo` | duskveil | determined                     | its best boo                                                  |
| `after-aaah`   | duskveil | happy → gentle (1300)          | very kind, very bad acting                                    |
| `after-aah`    | duskveil | ashamed → gentle (1500)        | the same, braver                                              |
| `lost-once`    | duskveil | gentle → sad, eyes down (2600) | the lamps, then the night it was lost                         |
|                | you      | listening                      | the secret                                                    |
| `the-lost-one` | duskveil | sad → ashamed (2600)           | "Not the lost one." The chapter's softest line: hold it still |
|                | you      | sad, eyes left                 | for it, not for yourself                                      |
| `after-found`  | duskveil | surprised → gentle (1000)      | found                                                         |
| `after-scary`  | duskveil | surprised → happy (1500)       | "A bit?!"                                                     |

### `ch3.gate`

| Page                   | Figure     | Face                          | Why                                  |
| ---------------------- | ---------- | ----------------------------- | ------------------------------------ |
| `where-it-began`       | shadopus   | normal                        | plainly                              |
|                        | duskveil   | listening → determined (2700) | "I'll go first."                     |
|                        | you        | listening                     | the way there                        |
| `it-is-scary`          | duskveil#1 | surprised → worried (1000)    | an Echo that is what it wished to be |
|                        | you        | worried                       | it does look scary                   |
|                        | shadopus   | worried                       | so does it think                     |
| `it-grew-hands`        | duskveil#1 | worried → ashamed (3500)      | "And it never asks if it worked."    |
|                        | you        | worried                       | the same Echo                        |
|                        | shadopus   | listening                     | it explains                          |
| `ill-hold-the-lantern` | duskveil#1 | worried → determined (1100)   | afraid, and it goes anyway           |
|                        | you        | worried → determined (1300)   | you follow its light                 |

### `ch3.gate-held`

| Page             | Figure   | Face   | Why            |
| ---------------- | -------- | ------ | -------------- |
| `the-whole-time` | duskveil | gentle | proud, quietly |
|                  | shadopus | gentle | it saw         |
|                  | you      | gentle | so did you     |

### `ch3.yard`

| Page              | Figure   | Face                        | Why                  |
| ----------------- | -------- | --------------------------- | -------------------- |
| `shine-the-light` | shadopus | listening                   | a whisper            |
|                   | duskveil | worried                     | its light won't hold |
|                   | you      | normal → listening (700)    | don't answer         |
| `boo`             | duskveil | determined → ashamed (2300) | "Aww" again          |
|                   | shadopus | listening → gentle (2200)   | kindly               |

### `ch3.shadow`

| Page              | Figure   | Face                   | Why                   |
| ----------------- | -------- | ---------------------- | --------------------- |
| `which-one`       | duskveil | surprised → sad (1200) | the real one, small   |
|                   | you      | sad                    | nobody grins here     |
|                   | shadopus | sad                    | nobody grins here     |
| `thats-you`       | duskveil | gentle                 | "You do. That's you." |
|                   | you      | gentle                 | it found itself       |
| `eyes-everywhere` | shadopus | listening              | it asks               |
|                   | you      | listening              | the clue              |
|                   | duskveil | listening              | the clue              |
| `hides-better`    | shadopus | listening              | the clue              |
|                   | you      | listening              | the clue              |
|                   | duskveil | listening              | the clue              |
| `no-need-to-hide` | shadopus | gentle                 | they needn't hide     |
|                   | you      | gentle                 | they needn't hide     |
|                   | duskveil | gentle                 | they needn't hide     |

### `ch3.boat`

| Page            | Figure   | Face                      | Why                                        |
| --------------- | -------- | ------------------------- | ------------------------------------------ |
| `it-waited`     | tidefin  | normal → ashamed (900)    | nobody saw it wait                         |
| `the-other-oar` | shadopus | gentle                    | it did                                     |
|                 | tidefin  | normal → surprised (1300) | the oar!                                   |
| `a-gardener`    | tidefin  | listening                 | the question                               |
|                 | duskveil | gentle                    | a gardener, not THE gardener               |
|                 | you      | listening                 | not found                                  |
| `keep-looking`  | tidefin  | gentle                    | it offers to wait: that is growth, no grin |
|                 | you      | gentle                    | thanks                                     |
|                 | duskveil | gentle                    | goodbye for now                            |
|                 | shadopus | gentle                    | goodbye for now                            |

### `ch3.yawn`

| Page                  | Figure  | Face                     | Why                                        |
| --------------------- | ------- | ------------------------ | ------------------------------------------ |
| `in-its-cup`, panel 2 | mystowl | gentle                   | it means you, reader                       |
| `not-yet`, panel 2    | mystowl | gentle → listening (900) | it knows more than it says: calm, no worry |

## Chapter 4

### `ch4.opening`

| Page           | Figure   | Face                                         | Why                                                            |
| -------------- | -------- | -------------------------------------------- | -------------------------------------------------------------- |
| `deck`         | astrabun | happy → gentle, eyes left (1700)             | someone awake at last                                          |
|                | you      | dizzy → surprised (2600) → gentle (3400)     | you just woke                                                  |
| `thats-skye`   | astrabun | gentle                                       | how you got here                                               |
|                | you      | listening → surprised (2600)                 | Skye carried you                                               |
| `not-asleep`   | auralynx | gentle                                       | it greets, eyes open                                           |
|                | you      | listening                                    | who is this                                                    |
| `it-yawned`    | auralynx | worried, eyes left                           | the Keeper is too full to wake                                 |
|                | you      | listening → worried (2600)                   | why nobody wakes                                               |
|                | astrabun | worried                                      | it knows already                                               |
| `go-up`        | auralynx | normal, eyes left → gentle, eyes left (2200) | what to do                                                     |
|                | you      | listening                                    | what to do                                                     |
| `last-word`    | auralynx | listening                                    | it hears a gap and doesn't know why: thoughtful, never knowing |
|                | you      | listening                                    | a riddle                                                       |
| `know-the-way` | astrabun | normal → gentle (2400)                       | it hides a long story lightly                                  |
| `catch-me`     | astrabun | normal → happy (1400)                        | a game                                                         |
|                | you      | gentle                                       | game on                                                        |

### `ch4.roof`

| Page            | Figure   | Face                                                | Why                            |
| --------------- | -------- | --------------------------------------------------- | ------------------------------ |
| `it-leaked`     | astrabun | gentle                                              | "I'll explain later. Promise." |
|                 | mystowl  | gentle, eyes left → surprised (3100) → happy (4600) | "Except—my nap"                |
|                 | you      | gentle → listening (2300)                           | it promised                    |
| `its-dream`     | astrabun | listening                                           | Zest is dreaming aloud         |
|                 | you      | listening                                           | the same                       |
|                 | mystowl  | listening                                           | the same                       |
| `on-the-bridge` | mystowl  | normal                                              | it explains, plainly           |
|                 | astrabun | listening                                           | the dream is in the way        |
|                 | you      | normal → determined (2700)                          | through it, then               |

### `ch4.field`

| Page         | Figure   | Face      | Why                 |
| ------------ | -------- | --------- | ------------------- |
| `zest-won`   | astrabun | gentle    | pleased for Zest    |
|              | you      | gentle    | pleased for Zest    |
| `lost-count` | astrabun | listening | Lavender's counting |
|              | you      | listening | Lavender's counting |
| `in-we-go`   | astrabun | gentle    | a child's dream     |
|              | you      | normal    | in you go           |

### `ch4.captain`

| Page              | Figure   | Face                                   | Why                  |
| ----------------- | -------- | -------------------------------------- | -------------------- |
| `small-again`     | astrabun | gentle → worried (900) → normal (3000) | the thud; then on    |
|                   | you      | listening                              | it couldn't hop      |
| `on-you-in-three` | astrabun | listening                              | an awake Mystowl?    |
|                   | you      | listening                              | the same             |
| `keep-moving`     | astrabun | surprised → determined (4600)          | an Echo: keep moving |
|                   | you      | listening → worried (4600)             | falling stars        |

### `ch4.edge`

| Page              | Figure   | Face                                  | Why                    |
| ----------------- | -------- | ------------------------------------- | ---------------------- |
| `dont-look-down`  | you      | listening                             | Dew's job              |
|                   | astrabun | listening                             | Dew's job              |
| `bring-them-back` | you      | listening → determined (3600)         | you'll bring them back |
|                   | astrabun | listening → worried, eyes down (5300) | "I always look down."  |

### `ch4.back-again`

| Page       | Figure   | Face   | Why      |
| ---------- | -------- | ------ | -------- |
| `all-five` | astrabun | gentle | all five |
|            | you      | gentle | all five |

### `ch4.dome`

| Page             | Figure   | Face                            | Why                                           |
| ---------------- | -------- | ------------------------------- | --------------------------------------------- |
| `nebula-slept`   | astrabun | gentle                          | up at the glass                               |
| `nice-view`      | astrabun | gentle → sad, eyes right (1100) | it sees home; it does not say so              |
|                  | you      | listening                       | something is off                              |
| `anyway`         | astrabun | sad → gentle (600)              | "Anyway!" is a cover: a small smile, no laugh |
|                  | you      | listening                       | you noticed; you let it be                    |
| `prove-me-wrong` | mystowl  | ashamed → gentle (2300)         | annoyed at itself, then a real wish           |
|                  | you      | listening → gentle (1400)       | a wish you can grant                          |

### `ch4.bridge`

| Page              | Figure   | Face                       | Why                                                                             |
| ----------------- | -------- | -------------------------- | ------------------------------------------------------------------------------- |
| `didnt-see`       | mystowl  | dizzy → gentle (1500)      | "Annoying. Wonderful."                                                          |
|                   | you      | gentle                     | you surprised it                                                                |
| `do-it-wrong`     | mystowl  | listening → sad (1200)     | it carries what it can't say: heavy, never frightened, or it gives away the end |
|                   | you      | listening                  | you ask                                                                         |
| `go-and-ask`      | mystowl  | worried, eyes right        | it can't see why                                                                |
|                   | you      | listening                  | Astrabun                                                                        |
| `home`            | astrabun | listening                  | it keeps its word                                                               |
|                   | you      | listening                  | home, up there                                                                  |
| `sit-still`       | astrabun | sad                        | "If I sit still, I miss it."                                                    |
|                   | you      | sad                        | you understand                                                                  |
| `to-make-mochi`   | astrabun | worried → gentle (2300)    | nobody was nice to Snoozaku                                                     |
|                   | you      | listening → gentle (2500)  | mochi                                                                           |
| `guard-my-mortar` | astrabun | gentle, eyes left          | it asks for help                                                                |
|                   | you      | gentle                     | yes                                                                             |
| `they-smelled-it` | mystowl  | normal → determined (400)  | nightmares, all of them                                                         |
|                   | astrabun | surprised → worried (1700) | its mortar                                                                      |
|                   | you      | determined                 | you'll guard it                                                                 |

### `ch4.nest`

| Page              | Figure   | Face                             | Why                             |
| ----------------- | -------- | -------------------------------- | ------------------------------- |
| `done`            | astrabun | happy → gentle, eyes left (1900) | ALL NIGHT. "Don't tell anyone." |
|                   | you      | gentle                           | you won't                       |
| `the-dreamer`     | you      | listening → surprised (2000)     | the Dreamer is you              |
|                   | astrabun | listening → happy (2700)         | mochi!                          |
| `just-keep-going` | you      | listening → determined (2400)    | you lead                        |
|                   | mystowl  | gentle                           | lost without spoilers, and glad |
|                   | astrabun | gentle                           | true                            |

### `ch4.morning`

| Page            | Figure    | Face                                   | Why                                             |
| --------------- | --------- | -------------------------------------- | ----------------------------------------------- |
| `first-light`   | you       | gentle                                 | it wakes                                        |
|                 | astrabun  | happy → gentle (2400)                  | it wakes                                        |
|                 | mystowl   | gentle                                 | it wakes                                        |
| `got-out`       | you       | listening                              | they were small                                 |
|                 | astrabun  | listening                              | they were small                                 |
|                 | mystowl   | gentle                                 | it could have told you                          |
| `try-this`      | astrabun  | gentle, eyes right                     | "It's just nice."                               |
| `just-nice`     | astrabun  | worried, eyes right → happy (2300)     | does it like it? It does                        |
| `cant-shake`    | astrabun  | listening → worried (2200)             | Loud. Wrong.                                    |
|                 | you       | listening → worried (2200)             | Loud. Wrong.                                    |
|                 | mystowl   | listening                              | it knows; it only listens                       |
| `it-hid`        | astrabun  | worried                                | it hid                                          |
|                 | you       | listening                              | it hid                                          |
|                 | mystowl   | listening, eyes down                   | it says nothing: eyes away once                 |
| `smelled-mochi` | wombolder | normal → gentle (1000)                 | it flew for mochi                               |
|                 | tidefin   | gentle                                 | it is back                                      |
| `in-shifts`     | tidefin   | ashamed → gentle (1300)                | it did not wait                                 |
|                 | wombolder | listening → gentle (2200)              | the wobbly bit is looked after                  |
| `the-note`      | you       | gentle                                 | everyone awake; let Snoozaku and Astrabun laugh |
|                 | wombolder | gentle                                 | everyone awake                                  |
|                 | mystowl   | gentle                                 | everyone awake                                  |
| `finished-boo`  | duskveil  | normal → surprised (2200) → sad (3300) | "Boo", to nobody                                |

### `ch4.evening`

| Page               | Figure    | Face                              | Why                                                   |
| ------------------ | --------- | --------------------------------- | ----------------------------------------------------- |
| `not-the-mountain` | wombolder | listening → normal (2600)         | the first clue                                        |
|                    | tidefin   | listening                         | round the fire everyone listens                       |
|                    | astrabun  | listening                         | everyone listens                                      |
|                    | auralynx  | listening                         | everyone listens                                      |
|                    | mystowl   | listening                         | everyone listens                                      |
|                    | you       | listening                         | everyone listens                                      |
| `not-the-sea`      | tidefin   | normal                            | the second clue                                       |
|                    | wombolder | listening                         | the second clue                                       |
|                    | astrabun  | listening                         | the second clue                                       |
|                    | auralynx  | listening                         | the second clue                                       |
|                    | mystowl   | listening                         | the second clue                                       |
|                    | you       | listening                         | the second clue                                       |
| `hides-better`     | mystowl   | normal                            | it hands over a clue, no more                         |
|                    | wombolder | listening                         | the third clue                                        |
|                    | tidefin   | listening                         | the third clue                                        |
|                    | astrabun  | listening                         | the third clue                                        |
|                    | auralynx  | listening                         | the third clue                                        |
|                    | you       | listening                         | the third clue                                        |
| `in-my-mouth`      | wombolder | listening → worried (1700)        | in its mouth, then gone                               |
|                    | tidefin   | listening → worried (1700)        | in its mouth, then gone                               |
|                    | astrabun  | listening                         | in its mouth, then gone                               |
|                    | auralynx  | listening                         | in its mouth, then gone                               |
|                    | mystowl   | listening                         | it knows: no worry shown                              |
|                    | you       | listening                         | in its mouth, then gone                               |
| `not-a-keeper`     | wombolder | normal → determined (2000)        | something else, then                                  |
|                    | tidefin   | listening                         | something else                                        |
|                    | astrabun  | listening                         | something else                                        |
|                    | auralynx  | listening                         | something else                                        |
|                    | mystowl   | listening                         | something else                                        |
|                    | you       | listening                         | something else                                        |
| `hear-nothing`     | tidefin   | worried                           | what if it gets worse                                 |
|                    | auralynx  | listening → sad (2600)            | "…and hear nothing."                                  |
|                    | wombolder | listening → worried (3300)        | nothing                                               |
|                    | astrabun  | listening → worried (3300)        | nothing                                               |
|                    | mystowl   | listening → sad, eyes down (3300) | nothing                                               |
|                    | you       | listening → worried (3300)        | nothing                                               |
| `nothing-at-all`   | wombolder | worried                           | "At all?"                                             |
|                    | tidefin   | worried                           | a silent beat for all                                 |
|                    | astrabun  | worried                           | a silent beat for all                                 |
|                    | auralynx  | sad                               | a silent beat for all                                 |
|                    | mystowl   | sad                               | a silent beat for all                                 |
|                    | you       | worried                           | a silent beat for all                                 |
| `we-find-it`       | wombolder | determined                        | "So we find it."                                      |
|                    | tidefin   | listening → determined (2300)     | "And we stop it."                                     |
|                    | astrabun  | listening                         | they mean it                                          |
|                    | auralynx  | listening                         | they mean it                                          |
|                    | mystowl   | worried                           | it alone knows what "stop it" would do                |
|                    | you       | listening                         | they mean it                                          |
| `every-song`       | auralynx  | normal                            | it only says how songs work                           |
|                    | wombolder | listening                         | a wrong one                                           |
|                    | tidefin   | listening                         | a wrong one                                           |
|                    | astrabun  | listening                         | a wrong one                                           |
|                    | mystowl   | listening, eyes down              | never a smile here                                    |
|                    | you       | listening                         | a wrong one                                           |
| `the-wrong-note`   | astrabun  | worried                           | a whisper: the name is given                          |
|                    | wombolder | determined                        | the name is given                                     |
|                    | tidefin   | determined                        | the name is given                                     |
|                    | auralynx  | listening                         | the name is given                                     |
|                    | mystowl   | sad, eyes down                    | it hears a baby called wrong; quiet, half turned away |
|                    | you       | listening                         | the name is given                                     |
| `are-you-in`       | tidefin   | gentle                            | "Are you in?"                                         |
|                    | wombolder | gentle                            | on their way                                          |
|                    | astrabun  | gentle                            | on their way                                          |
|                    | auralynx  | listening                         | it waits for Mystowl                                  |
|                    | mystowl   | worried → gentle (3400)           | "Somebody should."                                    |
|                    | you       | listening, eyes right             | it waits for Mystowl                                  |
| `nobodys-slept`    | wombolder | listening                         | where to                                              |
|                    | auralynx  | gentle                            | where to                                              |
| `midnight-sun`     | wombolder | surprised → worried (1500)        | sunny at midnight                                     |
|                    | auralynx  | listening                         | sunny at midnight                                     |
| `missed-a-beat`    | coilemur  | gentle → surprised (3300)         | the fountain skips                                    |
|                    | mossloth  | happy                             | it notices nothing: that is the joke, and a clue      |
|                    | voltkit   | happy → surprised (3300)          | the fountain skips                                    |

## Chapter 5

### `ch5.opening`

| Page               | Figure    | Face                              | Why                                               |
| ------------------ | --------- | --------------------------------- | ------------------------------------------------- |
| `previously`       | coilemur  | gentle → surprised (1800)         | the fountain, last time                           |
|                    | voltkit   | normal → surprised (1800)         | the fountain, last time                           |
| `welcome`          | wombolder | worried                           | squinting: too bright                             |
|                    | you       | worried                           | squinting: too bright                             |
|                    | tidefin   | worried → gentle (2900)           | squinting; then breakfast news                    |
| `sunglasses`       | wombolder | normal, eyes right                | glasses on, all business                          |
|                    | tidefin   | normal, eyes left                 | glasses on: a face of the mouth mostly            |
|                    | you       | normal, eyes left                 | glasses on                                        |
| `at-your-speed`    | wombolder | worried                           | the fountain at home                              |
|                    | tidefin   | listening → gentle (2600)         | "At your speed."                                  |
|                    | you       | listening → gentle (3000)         | goodbye for now                                   |
| `madame-sunny`     | you       | listening                         | Madame Sunny                                      |
| `nobody-knows-why` | you       | listening                         | Madame Sunny says "nobody knows": you believe her |
| `a-lamp`           | lumoth    | determined → happy (2200)         | "Focus. …Ooh, a lamp."                            |
|                    | you       | normal → gentle (2200)            | a new friend                                      |
| `your-reply`       | lumoth    | gentle, eyes right                | it waits for your answer                          |
| `shiny-too`        | lumoth    | happy → gentle, eyes right (2000) | you're shiny too                                  |
| `a-tussle-first`   | lumoth    | gentle, eyes right                | a tussle first                                    |

### `ch5.dojo`

| Page          | Figure  | Face                                                          | Why                             |
| ------------- | ------- | ------------------------------------------------------------- | ------------------------------- |
| `fly-with-me` | lumoth  | dizzy → gentle, eyes right (1100) → normal, eyes right (2700) | beaten and glad, then the light |
|               | you     | listening                                                     | the light                       |
| `night-light` | lumoth  | gentle → sad (2700)                                           | nobody needs a night-light      |
|               | you     | listening → sad (3000)                                        | nobody needs it                 |
| `so-pretty`   | lumoth  | gentle, eyes right                                            | a lamp is a comfort, not a joke |
|               | you     | gentle                                                        | let it look                     |
| `not-worried` | sunbara | gentle                                                        | awake, not worried              |
|               | lumoth  | worried                                                       | every hit stings more           |

### `ch5.pond`

| Page            | Figure  | Face                                  | Why                                   |
| --------------- | ------- | ------------------------------------- | ------------------------------------- |
| `friend`        | sunbara | gentle, eyes left → happy (800)       | "No refunds."                         |
|                 | lumoth  | gentle, eyes right                    | a new friend                          |
|                 | you     | gentle, eyes left                     | a new friend                          |
| `lonely`        | sunbara | gentle → sad, eyes up (3500)          | the light is lonely: it alone sees it |
|                 | lumoth  | listening                             | the light is lonely                   |
|                 | you     | listening, eyes left                  | the light is lonely                   |
| `the-plan`      | sunbara | gentle                                | a plan and a yuzu                     |
|                 | lumoth  | surprised → listening (2700)          | "That's your whole plan?"             |
|                 | you     | gentle                                | it is a good plan                     |
| `wall-of-light` | lumoth  | normal → ashamed (3300)               | its own Echoes                        |
|                 | you     | listening                             | the mirrors                           |
|                 | sunbara | gentle                                | no hurry                              |
| `your-question` | lumoth  | normal                                | it waits                              |
| `ooh-a-mirror`  | lumoth  | determined → gentle, eyes right (500) | "…Ooh, a mirror."                     |

### `ch5.mirrors`

| Page             | Figure  | Face                         | Why                         |
| ---------------- | ------- | ---------------------------- | --------------------------- |
| `rainbow`        | you     | gentle → listening (4900)    | one stripe is gray          |
| `hush`           | you     | listening                    | "We don't talk about that." |
| `being-kind`     | you     | sad                          | they meant to be kind       |
| `street-is-full` | sunbara | gentle                       | the way is open             |
|                  | lumoth  | listening → surprised (3100) | a photo booth               |
|                  | you     | listening                    | the way is open             |

### `ch5.photo`

| Page                | Figure    | Face                                  | Why                           |
| ------------------- | --------- | ------------------------------------- | ----------------------------- |
| `autograph`         | you       | surprised → gentle (1500)             | an autograph?                 |
|                     | lumoth    | gentle                                | proud of you                  |
|                     | sunbara   | gentle                                | glad for you, calmly          |
| `ta-daa`            | halcyra   | happy → gentle (1500) → normal (5400) | a star arriving, not laughing |
|                     | lumoth    | surprised                             | Halcyra!                      |
|                     | you       | surprised → listening (3500)          | Halcyra!                      |
| `one-photo`         | halcyra   | normal                                | "That would be me."           |
|                     | lumoth    | listening → happy (1500)              | one photo left                |
| `the-flash`         | lumoth    | happy                                 | a lamp!                       |
| `last-one-standing` | sunbara#0 | gentle                                | "I'm over here."              |
|                     | halcyra   | surprised → determined (4400)         | all in its shot               |
|                     | lumoth    | happy → gentle (4500)                 | last one standing             |
|                     | you       | gentle → determined (4600)            | last one standing             |

### `ch5.picture`

| Page                  | Figure  | Face                          | Why                                          |
| --------------------- | ------- | ----------------------------- | -------------------------------------------- |
| `all-white`           | lumoth  | listening → happy (3500)      | "I look great."                              |
|                       | halcyra | listening → surprised (2600)  | all white                                    |
|                       | you     | listening → surprised (2600)  | all white                                    |
|                       | sunbara | gentle                        | all white is fine too                        |
| `thats-once`          | halcyra | normal → determined (3700)    | "That's once."                               |
|                       | you     | listening → ashamed (4300)    | in the middle of its scene                   |
|                       | lumoth  | listening                     | counting                                     |
|                       | sunbara | gentle                        | calm while the lens is cross: no laugh at it |
| `doing-you`           | sunbara | gentle                        | said kindly                                  |
|                       | halcyra | normal → surprised (2300)     | somebody is doing it                         |
|                       | you     | listening → worried (2400)    | bigger lights                                |
|                       | lumoth  | listening → worried (2400)    | bigger lights                                |
| `an-echo-of-me`       | halcyra | surprised → determined (1100) | "Without asking?!"                           |
|                       | you     | listening                     | an Echo                                      |
| `they-pick-things-up` | sunbara | listening                     | they pick things up                          |
|                       | halcyra | worried → normal (4200)       | from over there                              |
|                       | you     | listening → determined (4500) | on you go                                    |

### `ch5.court`

| Page        | Figure  | Face                          | Why                                      |
| ----------- | ------- | ----------------------------- | ---------------------------------------- |
| `yuzu`      | sunbara | sad → gentle (2700)           | the yuzu, then it's fine                 |
| `twice-now` | halcyra | normal → gentle (3900)        | "you're the main character": it costs it |
|             | you     | listening → gentle (3900)     | a compliment                             |
|             | lumoth  | gentle                        | a compliment                             |
|             | sunbara | gentle                        | calm                                     |
| `me-a-bit`  | lumoth  | gentle                        | "It was me, a bit."                      |
|             | halcyra | gentle → normal (1900)        | "It was not."                            |
|             | you     | gentle                        | both, a bit                              |
|             | sunbara | gentle                        | calm                                     |
| `duel-me`   | halcyra | normal → determined (3500)    | duel me                                  |
|             | you     | listening → determined (3500) | very far away                            |

### `ch5.shade`

| Page             | Figure  | Face                        | Why                                    |
| ---------------- | ------- | --------------------------- | -------------------------------------- |
| `bench`          | halcyra | dizzy → ashamed (2300)      | "Don't tell Gilt."                     |
|                  | you     | gentle                      | you won't                              |
|                  | sunbara | gentle                      | kind to the beaten one: no laugh at it |
| `polished-daily` | halcyra | gentle                      | who taught it                          |
|                  | you     | listening                   | Prismell polishes every day            |
|                  | sunbara | listening                   | Halcyra opens up                       |
| `a-smudge`       | halcyra | worried                     | scared of a smudge: said with care     |
|                  | you     | listening                   | scared of a smudge                     |
| `you-saw-it`     | halcyra | listening, eyes left        | it waits for your answer               |
| `a-gray-one`     | lumoth  | surprised                   | a gray one!                            |
|                  | halcyra | surprised → sad (3600)      | it isn't showing off                   |
|                  | you     | surprised → sad (4100)      | it isn't showing off                   |
| `come-on`        | halcyra | ashamed → determined (4300) | "And I let it do that alone."          |
|                  | sunbara | sad → gentle (4300)         | "Come on."                             |
|                  | lumoth  | sad → determined (4300)     | "Come on."                             |
|                  | you     | sad → determined (4300)     | "Come on."                             |

### `ch5.doorstep`

| Page       | Figure  | Face                      | Why               |
| ---------- | ------- | ------------------------- | ----------------- |
| `my-lens`  | halcyra | normal → worried (2100)   | its lens, a gift  |
|            | you     | listening                 | whose is it       |
| `how-many` | halcyra | surprised                 | how many costumes |
|            | you     | gentle → surprised (3500) | ALL of them       |

### `ch5.window`

| Page             | Figure  | Face    | Why                     |
| ---------------- | ------- | ------- | ----------------------- |
| `a-deal`         | halcyra | gentle  | the lens back           |
|                  | you     | gentle  | the lens back           |
| `the-kingfisher` | halcyra | gentle  | a memory it is proud of |
| `obviously`      | halcyra | ashamed | "I said 'obviously'."   |

### `ch5.atrium`

| Page             | Figure  | Face                      | Why                                      |
| ---------------- | ------- | ------------------------- | ---------------------------------------- |
| `sir-gleam`      | halcyra | normal → surprised (2300) | "And spots."                             |
|                  | sunbara | gentle                    | here                                     |
|                  | lumoth  | gentle                    | "We're over here."                       |
|                  | you     | gentle                    | here                                     |
| `it-sounded-sad` | halcyra | worried → gentle (4300)   | it sounded sad; Sir Gleam lets them by   |
|                  | lumoth  | listening → sad (2500)    | it sounded sad                           |
|                  | you     | listening → sad (2500)    | it sounded sad                           |
|                  | sunbara | listening → sad (2500)    | it sounded sad                           |
| `no-shadows`     | halcyra | worried                   | blinded                                  |
|                  | lumoth  | happy                     | best day of its life                     |
|                  | you     | worried                   | blinded                                  |
|                  | sunbara | gentle                    | it only walks on                         |
| `very-warm`      | sunbara | gentle                    | the heart of the page: calm, no grin     |
| `no-photos`      | lumoth  | gentle                    | in the light                             |
|                  | halcyra | worried                   | a friend it left alone                   |
|                  | sunbara | gentle                    | it stays                                 |
|                  | you     | listening                 | MY light                                 |
| `turn-it-down`   | sunbara | gentle → listening (4600) | it asks, then hears why                  |
| `see-what`       | halcyra | worried → sad (3900)      | "See what, Prismell?" It guessed already |

### `ch5.gray`

| Page             | Figure  | Face                          | Why                                                         |
| ---------------- | ------- | ----------------------------- | ----------------------------------------------------------- |
| `dont-look`      | lumoth  | listening → gentle (6300)     | "That's the prettiest one."                                 |
|                  | sunbara | listening → gentle (6500)     | nobody gasps at the gray                                    |
|                  | you     | listening                     | nobody gasps at the gray                                    |
|                  | halcyra | sad                           | nobody gasps at the gray                                    |
| `if-anyone-saw`  | you     | sad                           | nobody will ever look again                                 |
| `turned-it-up`   | you     | listening                     | one never did come back                                     |
| `favorite-rock`  | sunbara | gentle                        | a very good rock. Not a joke to it                          |
| `still-here`     | sunbara | gentle                        | they all saw it                                             |
|                  | lumoth  | gentle                        | "Yes."                                                      |
|                  | you     | gentle                        | they all saw it                                             |
|                  | halcyra | gentle                        | they all saw it                                             |
| `no-refunds`     | sunbara | gentle → happy (4800)         | "No refunds."                                               |
|                  | lumoth  | gentle                        | still here                                                  |
|                  | you     | gentle                        | still here                                                  |
|                  | halcyra | gentle                        | still here                                                  |
| `something-sang` | you     | listening → worried (4100)    | something sang, off-key                                     |
| `up-to-no-good`  | you     | listening                     | up to no good, it says                                      |
| `you-hid-too`    | sunbara | gentle                        | "You weren't up to no good.": the line that turns out right |
| `find-it`        | halcyra | listening → determined (4000) | find it                                                     |
|                  | you     | listening                     | find it: you don't promise                                  |

### `ch5.dusk`

| Page          | Figure  | Face                                    | Why                               |
| ------------- | ------- | --------------------------------------- | --------------------------------- |
| `bedtime`     | you     | gentle                                  | the party ends                    |
| `ive-got-you` | lumoth  | gentle                                  | its line, meant at last: no laugh |
| `same-polish` | halcyra | gentle                                  | same polish                       |
| `thank-you`   | halcyra | normal → ashamed (1700) → gentle (3400) | the thank-you it owed             |
| `the-photo`   | halcyra | normal                                  | a pose                            |
|               | sunbara | gentle                                  | not everyone laughs in a photo    |
|               | you     | happy                                   | the photo                         |

### `ch5.night`

| Page            | Figure    | Face                         | Why                           |
| --------------- | --------- | ---------------------------- | ----------------------------- |
| `didnt-see`     | you       | listening                    | it didn't see                 |
| `go-to-bed`     | you       | sad                          | tired before it nods off      |
| `see-you`       | sunbara   | gentle                       | "Still no refunds."           |
|                 | halcyra   | gentle, eyes right           | it stays with Prismell        |
|                 | you       | gentle                       | goodbye for now               |
| `call-me`       | halcyra   | gentle                       | "I have the reach."           |
|                 | you       | gentle                       | thanks                        |
| `all-by-itself` | lumoth    | sad → gentle (4400)          | somebody should sit with it   |
| `home`          | you#1     | surprised → listening (1600) | your own Echo, in your street |
| `your-face`     | you#0     | listening                    | it had your face              |
|                 | tidefin   | worried                      | it walked in                  |
|                 | wombolder | worried                      | it had your face              |
| `listening`     | tidefin   | listening → worried (6700)   | "To what?"                    |
|                 | wombolder | listening                    | it was listening              |
|                 | you       | listening                    | it was listening              |
| `looked-sad`    | wombolder | sad                          | it looked sad                 |
|                 | tidefin   | worried                      | it's getting worse            |
|                 | you       | listening → worried (4400)   | it's getting worse            |

## Chapter 6

### `ch6.opening`

| Page            | Figure   | Face                                                      | Why                                    |
| --------------- | -------- | --------------------------------------------------------- | -------------------------------------- |
| `soup-kitchen`  | cindrake | gentle → listening (2400)                                 | a favor, small but kind                |
|                 | you      | gentle                                                    | tea                                    |
| `keeper-person` | you      | listening                                                 | hungry? yes                            |
| `our-keeper`    | cindrake | determined, eyes up → listening (1800)                    | it glares at the sky, then hears Ladle |
|                 | you      | listening                                                 | the Keeper up there                    |
| `no-fire`       | cindrake | listening → determined (2600)                             | "I've got a list."                     |
|                 | you      | listening → sad (1200)                                    | not one fire lit                       |
| `waxed-shut`    | cindrake | listening → determined (2900) → gentle, eyes right (5200) | the sky; then the bravest tail in town |
|                 | you      | listening                                                 | the road is waxed shut                 |
| `woodpile`      | cindrake | gentle                                                    | fond of Pyranda                        |
|                 | pyranda  | normal → ashamed (2600)                                   | "You saw nothing."                     |
|                 | you      | gentle                                                    | you saw nothing                        |
| `it-loves-that` | pyranda  | worried → ashamed (2600)                                  | sorry in advance                       |
|                 | cindrake | gentle                                                    | "It loves that."                       |
|                 | you      | gentle                                                    | hello                                  |

### `ch6.canyon`

| Page         | Figure   | Face                                     | Why                                    |
| ------------ | -------- | ---------------------------------------- | -------------------------------------- |
| `brave`      | pyranda  | dizzy → surprised (1000) → gentle (2200) | "Was I brave?" It hopes, it isn't sure |
|              | you      | gentle                                   | it was                                 |
| `very-brave` | pyranda  | gentle → happy (1700)                    | say it again                           |
| `twelve`     | pyranda  | ashamed                                  | twelve sorries                         |
| `ember-rain` | pyranda  | worried                                  | hot embers                             |
|              | you      | listening → worried (2700)               | hot embers                             |
|              | cindrake | determined                               | the sky, again                         |
| `two-echoes` | cindrake | determined                               | the Echoes first                       |
|              | pyranda  | worried                                  | its own Echo plays                     |
|              | you      | listening → determined (2500)            | you'll help                            |

### `ch6.wall`

| Page           | Figure   | Face                          | Why                                |
| -------------- | -------- | ----------------------------- | ---------------------------------- |
| `nice-dodging` | pyranda  | worried                       | dodging                            |
|                | you      | worried                       | dodging                            |
|                | cindrake | determined                    | it means the sky                   |
| `say-that`     | pyranda  | listening                     | it watches the laugh               |
|                | cindrake | determined                    | "Come down and say that!"          |
|                | you      | listening                     | the shouting                       |
| `past-us`      | cindrake | determined → listening (1300) | rude; then Pyranda sees something  |
|                | pyranda  | listening → worried (1300)    | past us, not at us                 |
|                | you      | listening                     | past us                            |
| `still-warm`   | cindrake | normal → surprised (3000)     | an ember that stays lit            |
|                | pyranda  | listening → gentle (2700)     | "This one likes my tail."          |
| `company`      | lumoth   | gentle                        | it goes to sit with Lumiwick       |
|                | cindrake | surprised                     | who flies up there?                |
| `so-i-came`    | lumoth   | dizzy → gentle (1500)         | "But somebody was up there alone." |
|                | pyranda  | gentle                        | somebody kind                      |
|                | you      | gentle                        | hello again                        |
| `one-spot`     | lumoth   | worried                       | it hummed till I left              |
|                | pyranda  | worried                       | it guesses                         |
|                | you      | listening                     | one spot                           |
| `it-knows`     | cindrake | determined                    | then it knows                      |
|                | pyranda  | worried                       | or it's worried                    |
|                | lumoth   | listening                     | both guesses                       |
| `five-embers`  | cindrake | determined                    | up                                 |
|                | pyranda  | listening → worried (2600)    | "I can c-carry them."              |
|                | you      | listening → gentle (3000)     | it offered                         |
| `walk-with-me` | pyranda  | worried                       | walk with me?                      |
|                | you      | gentle                        | yes                                |

### `ch6.wishes`

| Page           | Figure | Face                      | Why         |
| -------------- | ------ | ------------------------- | ----------- |
| `granny-maple` | you    | listening → gentle (2100) | you'll help |
| `gently-now`   | you    | listening                 | gently      |

### `ch6.wishesSafe`

| Page          | Figure | Face                      | Why                   |
| ------------- | ------ | ------------------------- | --------------------- |
| `all-safe`    | you    | gentle → listening (2300) | an old wish           |
| `whose-it-is` | you    | listening → gentle (1200) | you can keep that too |

### `ch6.square`

| Page           | Figure   | Face                                       | Why                              |
| -------------- | -------- | ------------------------------------------ | -------------------------------- |
| `first-hearth` | cindrake | gentle                                     | iconic                           |
|                | pyranda  | gentle                                     | handy, and proud of it           |
|                | you      | gentle                                     | a hearth is lit                  |
| `first-bowl`   | pyranda  | surprised → happy (1400)                   | the first bowl is its            |
| `wax-melts`    | cindrake | happy                                      | the road's open                  |
|                | pyranda  | surprised → worried (2300)                 | up there, then                   |
|                | you      | gentle                                     | the road's open                  |
| `with-me`      | pyranda  | worried → surprised (3600) → gentle (4300) | "You're the one with the light." |
|                | cindrake | gentle                                     | it means it                      |
|                | you      | gentle                                     | it means it                      |

### `ch6.grove`

| Page            | Figure  | Face                                                     | Why                 |
| --------------- | ------- | -------------------------------------------------------- | ------------------- |
| `one-a-day`     | pyranda | gentle → listening, eyes down (2500)                     | forty-seven, always |
| `forty-six`     | pyranda | listening, eyes down → surprised (1700) → worried (2400) | F-forty-six?        |
| `playing-catch` | pyranda | surprised → worried (2700)                               | "Those are m-me."   |

### `ch6.fortySeven`

| Page           | Figure  | Face                      | Why                     |
| -------------- | ------- | ------------------------- | ----------------------- |
| `the-last-one` | pyranda | gentle → listening (2500) | safe; then Puff owns up |
| `you-just-did` | pyranda | gentle                    | forgiven                |

### `ch6.oldRing`

| Page              | Figure   | Face                       | Why                 |
| ----------------- | -------- | -------------------------- | ------------------- |
| `festival-fire`   | pyranda  | gentle                     | a warm memory       |
|                   | cindrake | gentle                     | the same memory     |
|                   | you      | listening                  | the festival        |
| `held-the-string` | pyranda  | happy                      | the string          |
|                   | cindrake | gentle                     | the string          |
|                   | you      | gentle                     | the string          |
| `this-year`       | cindrake | sad                        | "it just… didn't"   |
|                   | pyranda  | sad                        | "it just… didn't"   |
| `one-warm-spot`   | pyranda  | listening, eyes down       | one warm spot       |
|                   | cindrake | listening, eyes down       | one warm spot       |
|                   | you      | listening                  | one warm spot       |
| `only-fits-one`   | cindrake | determined                 | hold it             |
|                   | pyranda  | listening                  | it only fits one    |
|                   | you      | listening                  | it only fits one    |
| `not-it`          | pyranda  | worried → ashamed (1900)   | "N-not it! …Sorry." |
|                   | cindrake | determined                 | the Echoes          |
|                   | you      | normal → determined (2300) | you, then           |

### `ch6.ring`

| Page            | Figure   | Face                                                        | Why                             |
| --------------- | -------- | ----------------------------------------------------------- | ------------------------------- |
| `nine`          | pyranda  | worried → ashamed (2400)                                    | nine, and it liked none of them |
|                 | cindrake | listening                                                   | it watched                      |
|                 | you      | gentle                                                      | nine!                           |
| `did-nine`      | cindrake | gentle                                                      | "But you did nine."             |
|                 | pyranda  | ashamed → surprised (1300) → worried (2700) → gentle (4900) | "Is nine brave?"                |
|                 | you      | gentle                                                      | it is                           |
| `nine-more`     | cindrake | gentle                                                      | nine more than yesterday        |
|                 | pyranda  | worried → gentle (2100)                                     | it was brave                    |
| `on-the-stair`  | cindrake | normal, eyes right → surprised (1600)                       | "Great hair."                   |
|                 | pyranda  | listening → gentle (2400)                                   | "Cindrake. That's your Echo."   |
| `got-the-dive`  | pyranda  | worried                                                     | it dives at people too          |
|                 | cindrake | listening                                                   | its own trick                   |
| `you-take-this` | cindrake | gentle, eyes right                                          | an excuse, politely             |
|                 | you      | normal                                                      | all right                       |

### `ch6.steps`

| Page            | Figure   | Face                                          | Why                           |
| --------------- | -------- | --------------------------------------------- | ----------------------------- |
| `proper-tussle` | cindrake | gentle                                        | admiring its Echo             |
|                 | pyranda  | listening                                     | the laugh again               |
|                 | you      | gentle                                        | thanks for nothing            |
| `that-laugh`    | cindrake | normal → listening (2300)                     | smug, it says                 |
|                 | pyranda  | listening → worried (2300) → sad (4000)       | "so nobody asks"              |
|                 | you      | listening → sad (4000)                        | so nobody asks                |
| `so-we-ask`     | pyranda  | sad, eyes left                                | "If you're okay."             |
|                 | cindrake | listening → surprised (2500) → ashamed (3300) | it never asked. No smile here |
| `ask-first`     | cindrake | ashamed → gentle (1200)                       | "We ask first."               |
|                 | pyranda  | gentle                                        | thank you                     |

### `ch6.terrace`

| Page              | Figure   | Face                          | Why                    |
| ----------------- | -------- | ----------------------------- | ---------------------- |
| `all-the-way-up`  | cindrake | determined                    | soup?!                 |
|                   | pyranda  | worried                       | it has come this far   |
|                   | you      | normal                        | up here at last        |
| `where-it-hides`  | pyranda  | listening → worried (1700)    | "You'll snuff it."     |
|                   | cindrake | determined                    | it will, it thinks     |
|                   | you      | listening → worried (1700)    | "You'll snuff it."     |
| `make-you`        | cindrake | determined                    | make it                |
|                   | pyranda  | worried                       | not like that          |
| `hide-in-the-sky` | pyranda  | worried → sad (900)           | it knows hiding        |
| `your-flame`      | pyranda  | worried → sad (2800)          | "Are you okay?"        |
| `somewhere-warm`  | pyranda  | gentle                        | somewhere warm to land |
|                   | cindrake | listening                     | it lets Pyranda speak  |
|                   | you      | listening                     | somewhere warm         |
| `three-braziers`  | cindrake | determined                    | to help it, now        |
|                   | pyranda  | listening → worried (3400)    | one each: alone        |
|                   | you      | listening → determined (3400) | one each               |
| `i-can-do-nine`   | pyranda  | worried → determined (2500)   | "I can do nine."       |

### `ch6.landing`

| Page             | Figure   | Face                                       | Why                              |
| ---------------- | -------- | ------------------------------------------ | -------------------------------- |
| `t-twelve`       | pyranda  | worried                                    | it counts, eyes shut if it can   |
|                  | cindrake | surprised → gentle (1600)                  | twelve!                          |
| `open-your-eyes` | cindrake | gentle                                     | "Open your eyes."                |
|                  | pyranda  | worried → surprised (2000) → gentle (2700) | it held                          |
| `nobody-move`    | cindrake | determined → listening (2500)              | one hit and I win; then it looks |
|                  | pyranda  | worried                                    | it shakes                        |
|                  | you      | listening                                  | it shakes                        |
| `its-shaking`    | cindrake | worried                                    | "Nobody even sneeze."            |
|                  | you      | worried                                    | shaking                          |
| `comes-down`     | pyranda  | listening → gentle (1500)                  | come and sit                     |
|                  | cindrake | listening                                  | hush                             |
|                  | you      | listening → gentle (4400)                  | it lands                         |
| `didnt-go-out`   | pyranda  | gentle                                     | it didn't go out                 |
| `no`             | pyranda  | gentle                                     | "No."                            |
| `up-again`       | pyranda  | gentle                                     | the string                       |
| `warm-here-now`  | pyranda  | gentle                                     | it's warm here now               |
| `the-string`     | cindrake | gentle                                     | it yelled for you two            |
|                  | you      | gentle                                     | it did                           |
| `a-job-too`      | cindrake | listening → ashamed (2200)                 | "Cheering's a job too, huh."     |
|                  | you      | gentle                                     | it is                            |
| `not-telling`    | cindrake | normal → surprised (2300)                  | not telling                      |
|                  | you      | listening                                  | not telling                      |
| `more-string`    | cindrake | determined → normal (2900)                 | after more string                |
|                  | you      | listening, eyes right                      | you say nothing: no worry shows  |

### `ch6.festival`

| Page           | Figure   | Face                                      | Why                                              |
| -------------- | -------- | ----------------------------------------- | ------------------------------------------------ |
| `youre-late`   | cindrake | gentle                                    | late, and welcome                                |
| `forty-eight`  | pyranda  | gentle → determined (2600) → happy (4500) | "I didn't even have to ask!" (the page earns it) |
| `oldest-wish`  | pyranda  | gentle                                    | its old wish                                     |
|                | cindrake | listening → gentle (1800)                 | its old wish                                     |
|                | you      | gentle                                    | its old wish                                     |
| `done-with-it` | cindrake | gentle                                    | want it back?                                    |
|                | pyranda  | gentle → gentle, eyes up-right (2300)     | let it go up                                     |
|                | you      | gentle                                    | up it goes                                       |

### `ch6.promise`

| Page            | Figure   | Face                                         | Why                                   |
| --------------- | -------- | -------------------------------------------- | ------------------------------------- |
| `ride-home`     | cindrake | happy                                        | every wish up                         |
|                 | you      | gentle                                       | every wish up                         |
| `dont-let-them` | pyranda  | gentle → listening (1000) → surprised (3000) | "Don't let them snuff it."            |
| `what-is-it`    | pyranda  | worried                                      | "What is it?" It asks; it is not told |
| `go-be-brave`   | cindrake | determined                                   | trouble up north                      |
|                 | pyranda  | worried → gentle (5400)                      | "Go be brave, little one."            |

## Chapter 7

### `ch7.opening`

| Page              | Figure   | Face                          | Why                                                    |
| ----------------- | -------- | ----------------------------- | ------------------------------------------------------ |
| `rinse-hello`     | you      | listening → gentle (3300)     | socks                                                  |
| `laundry`         | you      | listening                     | the Twins                                              |
| `off-key`         | you      | listening                     | since the Hum slipped                                  |
| `way-up`          | you      | listening → gentle (2600)     | hold on to your socks                                  |
| `thwack`          | coilemur | normal → ashamed (700)        | holding on, and sorry                                  |
|                   | voltkit  | happy → surprised (950)       | something holds its tail                               |
|                   | you      | listening → surprised (1200)  | something holds its tail                               |
| `let-go`          | voltkit  | surprised → worried (1600)    | "Let GO, bestie!"                                      |
|                   | coilemur | ashamed                       | stuck                                                  |
| `let-go`, panel 2 | coilemur | normal                        | flat, on purpose                                       |
| `stuck`           | voltkit  | normal → worried (1700)       | "We're stuck."                                         |
|                   | coilemur | listening → sad (1800)        | a small sting: not besties. Quiet; Voltkit doesn't see |
| `who-leads`       | voltkit  | normal → happy (3000)         | winner leads                                           |
|                   | coilemur | listening                     | it comes along, like it or not                         |
|                   | you      | listening → determined (3000) | a tussle                                               |
| `reply`           | voltkit  | determined                    | ready                                                  |
|                   | coilemur | normal                        | ready                                                  |
| `clingy`          | coilemur | gentle                        | "Clingy."                                              |
|                   | voltkit  | worried                       | clingy, yes                                            |

### `ch7.roof`

| Page           | Figure   | Face                                      | Why                      |
| -------------- | -------- | ----------------------------------------- | ------------------------ |
| `good-tussle`  | voltkit  | dizzy → gentle, eyes left (2400)          | "You're fast too."       |
|                | coilemur | gentle                                    | it had a good view       |
|                | you      | gentle                                    | you lead                 |
| `attached`     | coilemur | ashamed                                   | it can't let go          |
|                | voltkit  | listening → normal (2600) → gentle (4600) | "Fine. The three of us." |
|                | you      | listening → gentle (4800)                 | the three of you         |
| `surge-coming` | voltkit  | worried                                   | its fur stands up        |
|                | coilemur | listening → determined (3200)             | a surge                  |
|                | you      | listening → worried (3200)                | every one for itself     |

### `ch7.listen`

| Page                          | Figure   | Face                       | Why                                                |
| ----------------------------- | -------- | -------------------------- | -------------------------------------------------- |
| `holding-on`                  | coilemur | listening → sad (600)      | holding on so hard. It means the Twins, and itself |
|                               | voltkit  | listening → ashamed (2700) | "Who does that."                                   |
| `no-idea`                     | coilemur | ashamed                    | "…No idea."                                        |
|                               | voltkit  | ashamed                    | it looks away too                                  |
| `on-the-transformer`          | voltkit  | surprised                  | on a transformer?!                                 |
|                               | coilemur | listening                  | Auralynx                                           |
| `on-the-transformer`, panel 2 | auralynx | gentle                     | best seat in town                                  |
| `tufts`                       | auralynx | gentle, eyes right         | it hears your plans                                |
|                               | you      | normal                     | plans? You keep your secret: no start, no worry    |
|                               | coilemur | surprised                  | its plans                                          |
|                               | voltkit  | surprised                  | its plans                                          |
| `last-of-seven`               | auralynx | listening                  | it only listens; it doesn't know                   |
| `two-short`                   | auralynx | listening                  | nine elements, seven notes                         |
|                               | voltkit  | listening, eyes left       | a real question, not a joke                        |
| `missing-word`                | auralynx | listening                  | the missing last word, a real riddle to it         |
|                               | voltkit  | surprised                  | "So what's the word?!"                             |
| `missing-word`, panel 2       | auralynx | ashamed, eyes left         | "I was hoping you'd know." Honest and small        |
| `to-the-tram`                 | auralynx | normal                     | the tram                                           |
|                               | coilemur | normal                     | the pole                                           |
|                               | voltkit  | listening                  | the tram                                           |
|                               | you      | listening                  | the tram                                           |
| `one-is-mine`                 | auralynx | ashamed                    | "One of them's mine. Sorry."                       |

### `ch7.tram`

| Page               | Figure    | Face                       | Why                                                               |
| ------------------ | --------- | -------------------------- | ----------------------------------------------------------------- |
| `back-on-the-wire` | voltkit   | determined → happy (1300)  | power                                                             |
|                    | coilemur  | gentle                     | power                                                             |
|                    | you       | gentle                     | power                                                             |
| `never-late`       | voltkit   | normal → surprised (2000)  | early for the next one                                            |
|                    | coilemur  | listening                  | the conductor                                                     |
|                    | you       | listening                  | the conductor                                                     |
| `arrives`          | wombolder | worried                    | too fast for it                                                   |
|                    | tidefin   | gentle                     | a snail passed them                                               |
|                    | you       | surprised → gentle (1500)  | friends                                                           |
| `why-they-came`    | wombolder | worried                    | the fountain                                                      |
|                    | tidefin   | sad                        | nobody fixed any Hum                                              |
|                    | you       | listening → worried (1200) | home                                                              |
| `asleep`           | wombolder | gentle                     | it let the gardener sleep. It has no idea: keep it light, no hint |
|                    | tidefin   | gentle                     | they came to help                                                 |
|                    | you       | gentle                     | glad of them                                                      |
| `find-it`          | wombolder | determined                 | "We stop it."                                                     |
|                    | tidefin   | determined                 | "We stop it."                                                     |
|                    | you       | listening                  | you say nothing: no worry shows                                   |
| `secret`           | tidefin   | normal → listening (1200)  | "…Right?"                                                         |
| `being-weird`      | tidefin   | worried → gentle (1300)    | you're being weird; it lets it go                                 |

### `ch7.marks`

| Page              | Figure   | Face                                  | Why                                            |
| ----------------- | -------- | ------------------------------------- | ---------------------------------------------- |
| `end-of-the-line` | voltkit  | listening → gentle (5000)             | "I know the feeling."                          |
|                   | coilemur | listening                             | stuck metal                                    |
|                   | you      | listening                             | careful                                        |
| `captain`         | coilemur | worried                               | its own tail and the Twins' trick              |
|                   | voltkit  | listening                             | the trick                                      |
|                   | you      | listening                             | the trick                                      |
| `the-marks`       | coilemur | listening → surprised (3200)          | "We match."                                    |
|                   | voltkit  | worried → surprised (3400)            | "We match."                                    |
|                   | you      | listening                             | marks                                          |
| `sproing`         | voltkit  | surprised → happy (1500)              | FREE!                                          |
|                   | coilemur | surprised → gentle (900) → sad (2300) | it goes at once: a small loss, glad for it too |
|                   | you      | surprised → determined (2500)         | before it wears off                            |

### `ch7.band`

| Page         | Figure | Face                     | Why  |
| ------------ | ------ | ------------------------ | ---- |
| `big-screen` | you#0  | surprised → happy (1500) | huge |

### `ch7.bandAfter`

| Page        | Figure | Face   | Why       |
| ----------- | ------ | ------ | --------- |
| `one-chord` | you    | gentle | ONE chord |

### `ch7.yard`

| Page          | Figure   | Face                                      | Why                                    |
| ------------- | -------- | ----------------------------------------- | -------------------------------------- |
| `two-minutes` | voltkit  | gentle → surprised (1200) → normal (1800) | two whole minutes                      |
|               | coilemur | surprised → gentle (1500)                 | back                                   |
|               | you      | gentle                                    | back                                   |
| `shush`       | coilemur | worried                                   | "Did you like it?" It fears the answer |
|               | voltkit  | listening → ashamed (1900)                | "Shush."                               |
| `superpup`    | you      | gentle → listening (2700)                 | the lamp's guard                       |
| `last-switch` | coilemur | determined                                | you and me                             |
|               | voltkit  | listening                                 | the lever                              |
|               | you      | listening → determined (2900)             | at the same time                       |
| `right-here`  | voltkit  | gentle                                    | "Obviously."                           |
|               | coilemur | determined                                | ready                                  |
|               | you      | determined                                | ready                                  |

### `ch7.beat`

| Page     | Figure   | Face                      | Why                        |
| -------- | -------- | ------------------------- | -------------------------- |
| `a-beat` | coilemur | listening → gentle (3900) | "Not a winner. A beat."    |
|          | voltkit  | gentle                    | that was the three of them |
|          | you      | listening                 | a beat                     |
| `plan`   | voltkit  | listening                 | on the same beat           |
|          | coilemur | normal → worried (2900)   | "I hope."                  |
|          | you      | listening                 | on the same beat           |

### `ch7.ring`

| Page             | Figure   | Face                                     | Why                     |
| ---------------- | -------- | ---------------------------------------- | ----------------------- |
| `top`            | voltkit  | gentle                                   | so many stairs          |
|                  | coilemur | normal                                   | "You were carried."     |
|                  | you      | gentle                                   | true                    |
| `why-not-let-go` | coilemur | worried                                  | they're so tired        |
| `we-know`        | coilemur | listening → surprised (500) → sad (1800) | it snaps if one lets go |
| `tussle-first`   | coilemur | determined                               | talking won't do it     |
|                  | voltkit  | listening → determined (4900)            | "And I'll count!"       |
|                  | you      | listening → determined (3000)            | you take Fizz           |

### `ch7.answer`

| Page          | Figure   | Face                                   | Why                                     |
| ------------- | -------- | -------------------------------------- | --------------------------------------- |
| `same-moment` | you      | determined                             | the same beat                           |
|               | coilemur | determined                             | the same beat                           |
|               | voltkit  | determined, eyes down                  | it counts, hard at work                 |
| `good-here`   | coilemur | gentle → sad (2500) → surprised (5000) | "You can go now." It doesn't want it to |
|               | voltkit  | listening → gentle (4100)              | "I'm good here."                        |
| `a-pair`      | you      | gentle                                 | a pair holds                            |

### `ch7.lastNote`

| Page                | Figure    | Face                           | Why                                   |
| ------------------- | --------- | ------------------------------ | ------------------------------------- |
| `listen-now`        | auralynx  | listening                      | it came to hear this                  |
| `wasnt-it`          | you       | surprised                      | the wrong note: every face at once    |
|                     | coilemur  | surprised                      | the wrong note                        |
|                     | voltkit   | surprised                      | the wrong note                        |
|                     | auralynx  | surprised → listening (1500)   | it listens first                      |
| `the-wrong-note`    | voltkit   | surprised → worried (1500)     | "WHAT was THAT?!"                     |
|                     | auralynx  | worried                        | "The wrong note."                     |
| `by-dawn`           | mystowl   | sad                            | it alone knows what they go to snuff  |
|                     | auralynx  | listening                      | on the way                            |
|                     | halcyra   | determined                     | on the way                            |
|                     | lumoth    | gentle                         | on the way                            |
|                     | tidefin   | determined                     | on the way                            |
|                     | you       | listening                      | you know where, not what              |
|                     | wombolder | determined                     | on the way                            |
|                     | coilemur  | listening                      | on the way                            |
|                     | voltkit   | listening                      | on the way                            |
|                     | pyranda   | worried                        | what Lumiwick asked of it             |
|                     | cindrake  | determined                     | on the way                            |
| `so-where`          | wombolder | determined → surprised (2000)  | the road you all came by              |
|                     | auralynx  | listening                      | down there                            |
|                     | you       | listening                      | down there                            |
| `the-hunt`          | cindrake  | determined                     | "Let's go snuff it."                  |
| `the-hunt`, panel 2 | tidefin   | normal → gentle (2400)         | it used to race; "We all go."         |
|                     | you       | gentle                         | all of you                            |
| `promise`           | pyranda   | worried                        | wait!                                 |
|                     | cindrake  | determined                     | it doesn't listen                     |
| `promise`, panel 2  | pyranda   | worried → sad, eyes down (700) | said to nobody                        |
| `the-owl`           | voltkit   | worried                        | "We're doing the right thing, right?" |
|                     | mystowl   | worried                        | it can't answer                       |
| `the-owl`, panel 2  | mystowl   | sad, eyes down                 | no answer: eyes down                  |
|                     | voltkit   | listening → worried (1800)     | "That's a yes. Right?"                |

## The finale

### `c8.opening`

| Page          | Figure    | Face                              | Why                                                 |
| ------------- | --------- | --------------------------------- | --------------------------------------------------- |
| `road`        | cindrake  | determined → surprised (3400)     | "WE'RE SNEAKING!"                                   |
|               | voltkit   | gentle                            | the quietest                                        |
|               | you       | listening → worried (2900)        | shh                                                 |
| `hello`       | wombolder | gentle                            | with its whole face                                 |
| `boulder`     | wombolder | listening → gentle (500)          | on the road again                                   |
|               | terradon  | happy → gentle, eyes left (1900)  | it hums it to sleep. It has no idea what: calm only |
|               | pangrove  | listening                         | it hums?                                            |
|               | you       | listening                         | it hums?                                            |
| `sprout-down` | pangrove  | worried, eyes up → ashamed (2600) | "Maybe mind it."                                    |
|               | wombolder | listening → worried (1500)        | down                                                |
|               | you       | listening → worried (1500)        | down                                                |
|               | terradon  | normal                            | still sleepy                                        |
| `echoes`      | shadopus  | normal                            | sneaking, all eighteen                              |
|               | cindrake  | listening → determined (4100)     | "I WAS WHISPERING!"                                 |
|               | you       | listening → gentle (2200)         | sneaking                                            |

### `c8.tunnel`

| Page                | Figure    | Face                       | Why                    |
| ------------------- | --------- | -------------------------- | ---------------------- |
| `whispering`        | cindrake  | ashamed                    | whispering now         |
|                     | you       | gentle                     | thank you              |
| `dig`               | pangrove  | gentle                     | it digs very well      |
|                     | wombolder | normal → surprised (1200)  | dug                    |
|                     | cindrake  | happy                      | first!                 |
|                     | you       | normal → surprised (480)   | the floor goes         |
| `old-ones`          | cindrake  | surprised                  | moss?                  |
|                     | auralynx  | listening                  | old ones               |
|                     | you       | listening                  | long before us         |
| `guarding`          | auralynx  | listening → sad (1500)     | they've forgotten what |
|                     | cindrake  | listening                  | they've forgotten what |
| `guarding`, panel 2 | cindrake  | normal → determined (1300) | politely               |

### `c8.reveal`

| Page           | Figure     | Face                                           | Why                                              |
| -------------- | ---------- | ---------------------------------------------- | ------------------------------------------------ |
| `first-tussle` | cindrake   | surprised → listening (2000)                   | they helped each other up                        |
|                | auralynx   | listening                                      | a first tussle: gentle, no knowing smile         |
|                | you        | listening                                      | a first tussle                                   |
| `come-out`     | cindrake   | determined                                     | not scared                                       |
|                | you        | normal                                         | everyone else is ready to fight; you aren't sure |
| `everybody`    | astrabun   | surprised                                      | a baby                                           |
|                | tidefin    | surprised → ashamed (2500)                     | a baby                                           |
|                | lumoth     | surprised → sad (2000)                         | a small light alone                              |
|                | auralynx   | surprised → sad (2500)                         | a baby                                           |
|                | glacelle   | surprised                                      | a baby                                           |
|                | wombolder  | surprised → ashamed (2500)                     | a baby                                           |
|                | mystowl    | sad                                            | not surprised: it knew                           |
|                | halcyra    | surprised                                      | a baby                                           |
|                | pangrove   | surprised                                      | a baby                                           |
|                | voltkit    | surprised                                      | a baby                                           |
|                | sunbara    | sad                                            | it felt this already: not surprised              |
|                | duskveil   | surprised → worried (1500)                     | a baby                                           |
|                | coilemur   | surprised → sad (2500)                         | a baby                                           |
|                | shadopus   | surprised                                      | a baby                                           |
|                | pyranda    | surprised → sad (2400)                         | "It's a baby."                                   |
|                | you        | surprised → sad (2600)                         | a baby                                           |
|                | cindrake   | determined → surprised (1800) → ashamed (4000) | "I brought everybody."                           |
| `scared-of-me` | duskveil   | worried → sad (1500)                           | scared at last, and it hates it                  |
| `wrong-note`   | auralynx   | listening → sad (1900)                         | "That's all it ever was."                        |
| `dont-snuff`   | pyranda    | worried → sad (1500)                           | now it understands                               |
|                | cindrake   | ashamed → gentle (3600)                        | "Nobody's snuffing anything."                    |
| `mystowl`      | mystowl    | ashamed → sad (4600) → gentle (7800)           | "You're listening now."                          |
|                | you        | sad → gentle (7800)                            | you listen                                       |
| `i-was-wrong`  | wombolder  | ashamed, eyes down                             | "Loudly, too."                                   |
|                | tidefin    | ashamed                                        | "All of us."                                     |
| `one-hoof`     | you        | gentle                                         | you sit down: small and still, no grin           |
| `this-side`    | lumoth#0   | worried                                        | around the baby, facing out                      |
|                | coilemur#0 | worried                                        | facing out                                       |
|                | astrabun#0 | determined                                     | facing out                                       |
|                | halcyra#0  | determined                                     | facing out                                       |
|                | wombolder  | worried                                        | every Echo hears it                              |
|                | you        | worried                                        | you hold on to it                                |
|                | tidefin    | worried → determined (6300)                    | half right                                       |
|                | cindrake   | worried → determined (5200)                    | "I've got this side."                            |
|                | pangrove   | determined                                     | once it turns to the front                       |
|                | pyranda    | determined                                     | it stands in front, unhidden (once it turns)     |
|                | glacelle   | determined                                     | once it turns to the front                       |

### `c8.seed`

| Page               | Figure     | Face                                       | Why                                         |
| ------------------ | ---------- | ------------------------------------------ | ------------------------------------------- |
| `sat-down`         | you        | gentle                                     | they sit down                               |
|                    | voltkit    | surprised                                  | "Mine NEVER sits down."                     |
|                    | auralynx   | gentle                                     | they wanted the song's end                  |
| `up-already`       | sunbara    | gentle                                     | the baby sleeps                             |
|                    | you        | gentle → listening (4400)                  | "Is it up already?"                         |
|                    | wombolder  | listening → surprised (4400)               | what?                                       |
|                    | terradon   | listening                                  | it begins to remember                       |
|                    | mossloth   | happy → gentle (4200)                      | a hundred years' nap                        |
| `you-planted-it`   | wombolder  | surprised → dizzy (500) → surprised (1600) | "YOU planted it?!"                          |
|                    | mossloth   | gentle                                     | yes                                         |
|                    | terradon   | surprised                                  | oh!                                         |
|                    | you        | surprised                                  | Mossloth!                                   |
|                    | sunbara    | gentle                                     | hush, it sleeps                             |
| `day-we-met`       | terradon#1 | gentle                                     | the day they met                            |
|                    | mossloth#1 | gentle                                     | the day they met                            |
| `wobble-stopped`   | terradon   | gentle → listening (3200)                  | the wobble stopped                          |
|                    | mossloth   | gentle → ashamed (6000)                    | "Then I sat down."                          |
| `ask-the-gardener` | terradon   | gentle → ashamed (3300)                    | "I forgot to write who."                    |
|                    | mossloth   | gentle                                     | no hard feelings                            |
| `very-polite`      | tidefin    | surprised → ashamed (2200)                 | right PAST you                              |
|                    | mossloth   | gentle → happy (3400)                      | "very polite"                               |
| `seven-names`      | auralynx   | happy → gentle (1500)                      | it has the last word at last, and enjoys it |
|                    | voltkit    | listening → surprised (5400)               | "AND?!"                                     |
|                    | tidefin    | listening                                  | the answer comes                            |
|                    | halcyra    | listening                                  | the answer comes                            |
|                    | shadopus   | listening                                  | the answer comes                            |
|                    | pyranda    | listening                                  | the answer comes                            |
|                    | wombolder  | listening                                  | the answer comes                            |
|                    | coilemur   | listening                                  | the answer comes                            |
|                    | you        | listening                                  | the answer comes                            |
| `sang-along`       | pyranda    | worried → listening (2600)                 | was it the baby?                            |
|                    | auralynx   | gentle                                     | "So it sang along."                         |
|                    | you        | listening → gentle (5800)                  | it only sang along                          |
| `just-new`         | auralynx   | gentle                                     | one note short                              |
|                    | wombolder  | listening → gentle (4000)                  | "It's just new."                            |
| `seven-land`       | you        | gentle                                     | the Keepers land                            |
|                    | lumoth     | gentle                                     | with Lumiwick                               |
| `holding-its-roof` | wombolder  | listening → surprised (4000)               | the wobbly bit we all sat on                |
|                    | you        | listening                                  | holding its roof                            |
| `was-kicking`      | wombolder  | surprised → happy (1700)                   | kicking!                                    |
|                    | you        | gentle                                     | kicking                                     |
| `small-light`      | pyranda    | gentle                                     | "We didn't snuff it."                       |
|                    | you        | gentle                                     | a small light                               |
| `one-each`         | you        | listening → gentle (5600)                  | leave a gap                                 |
| `walk-it-through`  | you        | listening → determined (2500)              | walk it through                             |

### `c8.shy`

| Page             | Figure    | Face                                                 | Why                              |
| ---------------- | --------- | ---------------------------------------------------- | -------------------------------- |
| `deep-breath`    | cindrake  | gentle → surprised (3700)                            | it stops                         |
|                  | glacelle  | gentle                                               | waiting for it                   |
|                  | voltkit   | gentle → surprised (3700)                            | it stops                         |
|                  | mystowl   | gentle                                               | it is shy                        |
|                  | sunbara   | gentle                                               | it is shy                        |
|                  | duskveil  | gentle → sad (3900)                                  | it knows the feeling             |
|                  | astrabun  | gentle                                               | waiting for it                   |
|                  | you       | gentle                                               | you're with it                   |
| `nobody-look`    | you       | gentle                                               | nobody look                      |
| `scared-to-sing` | voltkit   | listening                                            | how, then                        |
|                  | pyranda   | listening → gentle (3000)                            | bumped into, and there it is     |
|                  | auralynx  | listening → gentle (5900)                            | never bumped into anybody        |
|                  | you       | listening → gentle (6500)                            | you know what to do              |
| `sniper-rule`    | tidefin   | listening                                            | the sniper, for once, up close   |
|                  | wombolder | listening                                            | the sniper, up close             |
|                  | shadopus  | listening                                            | the sniper, up close             |
|                  | halcyra   | gentle                                               | "Rule two: not today."           |
|                  | you       | gentle                                               | with it                          |
| `ting`           | halcyra   | gentle → listening (2900)                            | aim, breathe, wait               |
| `your-line`      | wombolder | surprised → worried (900) → gentle, eyes left (2800) | "…": everyone holds their breath |

### `c8.bump`

| Page                 | Figure    | Face                      | Why                                                                                          |
| -------------------- | --------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| `note`               | you       | normal → gentle (2150)    | hello: the story's whole point, small and warm. Test both; happy as drawn today is right too |
| `dirt-in-my-eye`     | terradon  | gentle                    | "Same note as mine. Higher."                                                                 |
|                      | pangrove  | gentle                    | hello heard                                                                                  |
|                      | you       | happy → gentle (2800)     | hello heard                                                                                  |
| `what-do-we-call-it` | wombolder | normal → gentle (1500)    | what to call it                                                                              |
|                      | cindrake  | gentle → happy (2700)     | Cindrake Two                                                                                 |
|                      | you       | gentle                    | a name                                                                                       |
| `fan-fawn-fawnfare`  | you       | gentle                    | a name                                                                                       |
| `nobody-move`        | astrabun  | gentle                    | asleep on its foot: it sits still, gladly                                                    |
|                      | you       | gentle                    | hush                                                                                         |
|                      | voltkit   | listening                 | who keeps Aura?                                                                              |
|                      | auralynx  | listening                 | the riddle is asked                                                                          |
| `two-notes-meet`     | auralynx  | gentle, eyes right        | "what you hear when two notes meet"                                                          |
|                      | voltkit   | listening                 | the answer                                                                                   |
|                      | you       | listening → gentle (3200) | the answer                                                                                   |
|                      | astrabun  | listening → gentle (3200) | the answer                                                                                   |
| `since-hello`        | auralynx  | gentle, eyes right        | "since your first hello"                                                                     |
|                      | voltkit   | gentle                    | oh                                                                                           |
|                      | you       | gentle                    | since your first hello                                                                       |
|                      | astrabun  | gentle                    | oh                                                                                           |

### `c8.evening`

| Page              | Figure    | Face                  | Why                                    |
| ----------------- | --------- | --------------------- | -------------------------------------- |
| `eight-jets`      | mystowl   | gentle                | not one face twenty times              |
|                   | auralynx  | gentle                | not one face twenty times              |
|                   | sunbara   | gentle                | not one face twenty times              |
|                   | shadopus  | gentle                | not one face twenty times              |
|                   | glacelle  | gentle                | not one face twenty times              |
|                   | you       | gentle                | beside Fawnfare                        |
| `the-bench`       | mossloth  | gentle → happy (2100) | "Told you."                            |
|                   | terradon  | gentle                | a hundred years ago                    |
|                   | mystowl   | gentle                | the same calm few as on the first page |
|                   | auralynx  | gentle                | the same calm few as on the first page |
|                   | sunbara   | gentle                | the same calm few as on the first page |
|                   | shadopus  | gentle                | the same calm few as on the first page |
|                   | glacelle  | gentle                | the same calm few as on the first page |
| `was-i-wrong`     | mossloth  | gentle                | and was I wrong?                       |
|                   | mystowl   | gentle                | the same calm few as on the first page |
|                   | auralynx  | gentle                | the same calm few as on the first page |
|                   | sunbara   | gentle                | the same calm few as on the first page |
|                   | shadopus  | gentle                | the same calm few as on the first page |
|                   | glacelle  | gentle                | the same calm few as on the first page |
| `how-big`         | mystowl   | gentle                | the same calm few as on the first page |
|                   | auralynx  | gentle                | the same calm few as on the first page |
|                   | sunbara   | gentle                | the same calm few as on the first page |
|                   | glacelle  | gentle                | the same calm few as on the first page |
| `wake-me`         | mossloth  | gentle                | wake me for that one                   |
|                   | mystowl   | gentle                | the same calm few as on the first page |
|                   | auralynx  | gentle                | the same calm few as on the first page |
|                   | sunbara   | gentle                | the same calm few as on the first page |
|                   | shadopus  | gentle                | the same calm few as on the first page |
|                   | glacelle  | gentle                | the same calm few as on the first page |
| `roads-open`      | wombolder | gentle                | goodbye; "ONE match"                   |
|                   | you       | gentle                | thanks for all of it                   |
| `good-at-waiting` | wombolder | gentle                | off you go                             |
|                   | you       | gentle                | off you go                             |
|                   | tidefin   | gentle                | "I'm good at it now."                  |
| `its-manners`     | you       | gentle → happy (4200) | Fawnfare says hello first              |
