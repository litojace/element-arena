# The direction: one tune, one sound a panel

The council's proposal, decided by its chair. It waits for the owner's ears on [the film](ab-chapter-1.mp4). PvP, the Lobby, the Plaza and the PvP songs don't change.

**In one line:** the story is about a song, so let players hear it, and take away everything that talks over it.

## What is cut

- **Every speech pop, page turn and stray** (birds, gusts, drips nobody asked for): about two thirds of all sounds.
- **Steps,** unless the step is what happens.
- **Effects the lettering already says,** unless it is a blow (KRUMP, BONK).
- **Place sounds under music.** A place is heard alone on a comic's first page and leaves as the music comes in. About one comic in four keeps its place and has no music.
- **The Lobby's song on the story's map,** and the C minor victory jingle after a story fight.

What is left is at most one sound a panel, about four a comic, up to eight in an action comic. A blow and the note it rings count as one.

## What is made

- **One melody,** a rocking lullaby in 3/4. Bar N starts on Keeper N's note, DO to TI. The eighth bar is empty, and the high DO is never played before the finale.
- **Two loops a chapter,** about 60–70 s, the same length: calm, with the tune, and trouble, tense and without it. A page picks one; it changes at the next bar line.
- **An ending a chapter:** the tune stops on that chapter's Keeper's note. And one short C major win sting.
- In all: 14 chapter loops, 7 endings, 1 sting, the finale's piece. Chapter 1's two loops are written.

No ElevenLabs credits are needed. If the owner likes the direction but finds these instruments cheap, that is when to ask about paid music, with exact pieces and lengths; its credit price has not been checked, and the Starter plan's terms leave out films ([../music.md](../music.md)).

## Each chapter's own color

| Chapter | Leans on          | Beats a minute | Instruments                       |
| ------- | ----------------- | -------------- | --------------------------------- |
| 1       | DO, C major       | 84             | Guitar, kalimba, plucked strings  |
| 2       | RE, D Dorian      | 92             | Accordion, marimba                |
| 3       | MI, E Phrygian    | 69             | Celesta, plucked strings          |
| 4       | FA, F Lydian      | 63             | Vibraphone, harp                  |
| 5       | SOL, G Mixolydian | 100            | Glockenspiel, piano, flute        |
| 6       | LA, A minor       | 88             | Dulcimer, recorder, taiko         |
| 7       | TI, over G7       | 112            | Electric piano, muted trumpet     |
| Finale  | C major           | 60             | A music box, then each one's lead |

All use the same seven white notes, so no chapter clashes with a Keeper's note.

## The mix

Loudest 50 ms in a phone's range at the default sliders; a place's median, the music's average:

| Sound                  | Level       | What the music and place do               |
| ---------------------- | ----------- | ----------------------------------------- |
| The one big hit        | −29 dB      | Down 8 dB, back in 1 s                    |
| A Keeper's note        | −30 dB      | Down 24 dB, just before it, back in 1.5 s |
| The Hum, the sour note | −34 dB      | The same                                  |
| An effect              | −36 dB      | Down 4 dB, back in 0.5 s                  |
| Music, calm; trouble   | −40; −42 dB | (The Lobby's song averages −37)           |
| A place, alone         | −42 dB      | Never under music                         |

The "mm" keeps the level the owner chose by ear (22 Dec), and ducks the rest like a note.

Two sounds want the same second: one is deleted, not turned down.

## The plot's sounds stay, and get in tune with the story

Same recordings, a new pitch; each stays recognizable:

- **The Hum** moves from 27 cents over A flat to 35 cents under G: still a little flat, as chapter 1's script asks. Only the finale plays it true.
- **The sour note** moves to 50 cents under DO: a rub anyone hears, on purpose.
- **The "mm"** goes to the same place an octave up, beside the "answer", which was made a little flat on purpose and stays.
- Some pages already shift these by semitones. Those are set again in the same change, or they land wrong.

## What the owner already chose, and this would change

Each needs the owner's own yes, on hearing the film:

- **The place sounds** were approved by ear on 27 Dec ("Duyệt âm thanh truyện"), after asking for a sea that sounds like a sea and effects that fit. The sea stays, but alone on a comic's first page, not under everything; the stray birds and gusts go.
- **"Nhạc từ lúc KRUMP"** (21 Dec) stays: no music before the KRUMP. But the song that comes out of it is the story's, not a PvP one.
- **The "mm"** keeps its level; its pitch would move.

## The joins

- The chapter's loop runs from its map through its comics, so a comic no longer restarts anything.
- Into a fight: 0.6 s of fade, 0.3 s of nothing, then the fight's song from its top. One existing fight song is pinned to each chapter. Courts still have no background sound.
- After a win: the story's sting, then the chapter's loop.

## Size and memory

The two loops are 0.84 MB each (AAC, 96 kbit/s), about 1.7 MB a chapter, fetched when its map opens. Decoded they take about 35 MB, less than one fight song (41–46 MB), and are dropped for the fight's. Nothing is fetched or decoded in a fight. Mute, the sliders and Reduce motion work as now.

## The work, and how long it takes me

| Step                                                                    | My time    | With whom                                           |
| ----------------------------------------------------------------------- | ---------- | --------------------------------------------------- |
| 1. Cut and level: pops, turns, strays, steps, the ladder above          | about 1 h  | After the faster-comics branch (PR #2155) merges    |
| 2. The player: a chapter's loops, the bar-line change, the joins, tests | about 1 h  | Alone                                               |
| 3. Chapter 1 in the game, for the owner's phone                         | about ½ h  | After 1 and 2                                       |
| 4. Chapters 2–7 and the finale: scores                                  | about 2 h  | Beside 5, in a second session                       |
| 5. Chapters 2–7 and the finale: each page's one sound and mood          | about 1½ h | By chapter, where no other session edits the comics |

About six hours of one session, or about four with two, plus the test runs' waiting time and the owner's listening. The estimate comes from this sample: chapter 1's two loops, their checks and fixes, the mix and the film's cut took under half an hour, and filming its two comics nine minutes.

**The order is the safety net.** Step 1 alone removes most of the mess and needs no music. Step 3 is the owner's second chance to say no, before anything else is written.
