# The direction: no music, one sound a panel

**In one line:** the sounds matter more than music, so let each be heard.

## No music in the story

The owner, 31 Dec 2026, after hearing chapter 1 with a tune of its own: "t nghĩ là bỏ nhạc nền đi như m đề xuất từ ngay ban đầu viết truyện. tại vì vừa có nhạc nền vừa có âm thanh thì khó mà nghe được âm thanh vì nó quan trọng hơn. với lại nếu người chơi bấm next thì sao đúng ko? nhạc nó sẽ ko được mạch lạc."

- **A comic has no music:** none from the start and none at the KRUMP (one of the fight songs came in there from 21 Dec). The scene's song fades out as a comic opens and comes back as it closes.
- **The map keeps the Lobby's song,** and a story fight its fight song. Courts still have no background sound.
- **Don't write or buy any for it.** `tests/unit/no-comic-music.test.ts` fails if a comic reaches for a song.

## What is cut

The owner, the same day: "hiện tại âm thanh tùm lum quá rối".

- **Every speech pop, page turn and stray** (birds, gusts, drips nobody asked for): about two thirds of all sounds.
- **Steps,** unless the step is what happens.
- **Effects the lettering already says,** unless it is a blow (KRUMP, BONK).

What is left is at most one sound a panel, about four a comic, up to eight in an action comic. A blow and the note it rings count as one. Two sounds want the same second: one is deleted, not turned down. Chapters 5 and 7 are still to be cut this way.

## The mix

Loudest 50 ms in a phone's range at the default sliders; a place's is its median:

| Sound                  | Level                   | What the place behind does |
| ---------------------- | ----------------------- | -------------------------- |
| The one big hit        | −29 dB                  | Goes on                    |
| A Keeper's note        | −30 dB                  | Down 24 dB                 |
| The Hum, the sour note | −34 dB                  | Down 24 dB                 |
| The "mm"               | As before, about −49 dB | Down 24 dB                 |
| An effect              | −36 dB                  | Goes on                    |
| What goes on and on    | −40 dB                  | Goes on                    |
| A place                | −47 to −43 dB           |                            |

- **The "mm"** keeps the level the owner chose by ear (22 Dec): it is for a player who listens.
- **The Hum and the sour note** (21 Dec, by ear, about −42 dB) came up to −34. A page may set one further off, never over it. Their pitches are the owner's.
- **A place** is 4 dB under the level the owner approved on 27 Dec, so that an effect stands over its loudest moments.
