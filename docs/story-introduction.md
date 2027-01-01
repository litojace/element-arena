# How the game tells of its story mode

Players must be told the story is there (owner, 26 Dec 2026: only a small
tile in PLAY's corner "thì ko ổn"). Four things tell them, and none of them
interrupts a fight, repeats or blocks play:

| What                                          | Where                                                       | How often                                       |
| --------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| The premiere: 9 s of film, then its title     | `story/premiere/`, played by `app/story-intro-wiring.ts`    | once an account                                 |
| The card under the Journey's star             | `story/intro/lobby-card.ts`, `themes/poster/story-card.css` | always                                          |
| The story's card on PLAY, first of five equal | `story/intro/play-card.ts`                                  | always                                          |
| The fighter's line, the results' line         | `story/intro/my-moment.ts`                                  | once each, only before the first stage or visit |

## Who sees it

`storyShown()` in `story/world/story-entry.ts` is the one gate: the server has
said the story is open to this account ([story-server.md](story-server.md),
"What the game asks"). Everything outside the story asks `myStoryNow()`
(`story/intro/my-moment.ts`), which is undefined while the story doesn't
show to this player, below its level (`feature-unlocks.ts`), and until
the server has sent the story's state. Until then nothing is drawn or
fetched (`tests/unit/story-intro-off.test.ts`).

At level 7 the "Unlocked" sheet comes first. Its Open begins with the
premiere; Later does too, as the next thing on a free Lobby.

## The card's size

It is the Journey card's, at every screen size and in every state (owner,
27 Dec: "kích cỡ bằng journey đi cho gọn đẹp"): the Lobby measures the star
(`watchStar` in `lobby-screen.ts`, `--star-box-w` and `--star-box-h`) and the
card takes that size, 12 px under it. A party's row stands clear of both
(`--corner-h`, `lobby-party.css`).

It is the premiere's night (owner, 27 Dec: "uh làm theo C đi"): seven lamps
on a string, one a chapter (`night-lamps.ts`), lit for each chapter finished.
The next one fades in and out; with Reduce motion or on Low it stays lit. Under them,
the story's name, then where you are and your stars. The NEW mark grows
outward from its top left corner, clear of the first lamp.

The Lobby's card is the short way: it opens the trail of the next stage.
PLAY's opens the world map.

What the cards say comes from one place, `storyNow` in
`story/intro/story-now.ts`: before the first stage, the next stage, a new
chapter waiting, or all of it done. The NEW mark shows when a chapter has
opened since the player last opened the world map.

## The premiere

The owner approved the film as it stands (27 Dec 2026: "Duyệt phim mở màn";
#1954, #1956). Show them a change to its pictures or sound before it goes in.

It is a comic with three panels (`story/premiere/film.ts`) played by the
comic's own engine; `film-player.ts` only turns the panels by itself. Its
sound goes through the comics' (`ComicCues`), so the player's sliders and
the song's pause hold. A tap, Space, Enter or Esc goes to the title.

It opens when all three panels are painted, unlike a comic, which opens at its
first page ([story-comics.md](story-comics.md), "It opens at its first page"):
its panels turn by themselves, so nobody could wait for one. `story-intro.spec.ts`
checks, as it begins, that whoever stands in a panel is in it.

**Your champion reacts.** In the last panel the champion you play, in the
costume they wear, hears the wrong note: "surprised", facing you, then
"worried" as they turn to where it came from. The turn falls while their
eyes are shut on the change of face (`animation/face-change.ts`), and
`armsLow` keeps what they hold pointing at the ground
([story-comics.md](story-comics.md)). Seated for the tallest costumes: at
667 and 852 px wide, a crest, halo or chimney stays under the words.

**The words** stand in the middle at the top, on one line in every
language, cream with an even black outline. Skip is at the foot on the
right, so it never meets them (`tests/visual/story-intro.spec.ts`).

**How loud.** It plays once, alone, often from a phone's speaker, so its
sounds are louder than a comic's (`LOUD` in `film.ts`). Measured on a film
of the real game with the sliders where they start:

| Part                | Loudest 0.4 s |
| ------------------- | ------------- |
| The hum             | -34 LUFS      |
| The seven notes     | -30 LUFS      |
| The wrong note      | -26 LUFS      |
| The title's last DO | -32 LUFS      |
| The film as a whole | -33 LUFS      |

The seven notes fall silent as their lights dull, so the wrong one is left
alone. It is the hum's own voice gone sour, twice, the second a little
sharp and a moment late: the two grate on each other. It is never a Keeper's
note, which would say whose it is. Under the title the hum is back in tune
and SOL, MI, DO come to rest (`TITLE_CUES`); they play after a skip too, and
a button pressed drops what has not rung yet. Never the DO above the seven:
the eighth note is the story's to ring.

It waits its turn: after the unlock sheet and the gift, on a Lobby with
nothing over it, never in a party, a queue or a room, nor on a visit that
began on a link. It asks again right before it shows, as its pictures take a
moment. The game remembers what it told in the browser's storage, per account
(`story/intro/told.ts`); another phone may play it again, unless the player
has begun the story.

It gives nothing away: never who the wrong note is, or why.

## A new chapter

PLAY's card shows the chapter's own leads (`leads` in the shared catalog) over
its own scenery. Paint that picture from the comic's:

```bash
python3 scripts/story-windows/paint.py
```

then commit `story/intro/painted/`. `tests/unit/story-now.test.ts` fails for
a chapter without it.
