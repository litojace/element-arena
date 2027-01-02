# How the game tells of its story mode

Players must be told the story is there (owner, 26 Dec 2026: only a small
tile in PLAY's corner "thì ko ổn"). Four things tell them, and none of them
interrupts a fight, repeats or blocks play:

| What                                          | Where                                                                                | How often                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------- |
| The premiere: 36 s of film, then 6 s of title | `story/premiere/`, played by `app/story-intro-wiring.ts`                             | once an account                                 |
| The poster over the Journey's star            | `story/intro/lobby-card.ts`, `lobby-poster.ts`, `themes/poster/story-lobby-card.css` | always                                          |
| The story's card on PLAY, first of five equal | `story/intro/play-card.ts`                                                           | always                                          |
| The fighter's line, the results' line         | `story/intro/my-moment.ts`                                                           | once each, only before the first stage or visit |

## Who sees it

`storyShown()` in `story/world/story-entry.ts` is the one gate: the server has
said the story is open to this account ([story-server.md](story-server.md),
"What the game asks"). Everything outside the story asks `myStoryNow()`
(`story/intro/my-moment.ts`), which is undefined while the story doesn't
show to this player, below its level (`feature-unlocks.ts`), and until
the server has sent the story's state. Until then nothing is drawn or
fetched (`tests/unit/story-intro-off.test.ts`).

The story opens at level 2, with the first win (owner, 1 Jan 2027: "Mở ở cấp
2"). The premiere says so, in place of the "Unlocked" sheet (`ownFilm` in
`feature-unlocks.ts`): one of them, never both. It comes at the next free
Lobby, and waits for a visit without a lesson: after the training or the tour
a player wants to play (`app/lobby-visit.ts`). It is kept as seen at its end,
or when it is skipped to there, so a game closed in the middle shows it
again, three times at most (`PREMIERE_TRIES`).

**It never jumps in front of somebody.** It starts only as the Lobby comes
free (they come in, or close a screen of it), within 10 s and before they have
pressed anything there (`app/lobby-moment.ts`). "Start chapter 1" stands at its
end, so it also waits until what that leads to is on the device
(`story/story-ahead.ts`). On a slow line that can come while they play about in
the Lobby: then the film waits for the next time the Lobby comes free. After
five minutes it waits for the downloads no longer. The story's card never
waits for any of this: it opens the map at once, and who went there first finds
the film behind the map's INTRO button.

While the player is in the story, on its map, in a comic or between two
stages, nothing of the Lobby's comes up by itself
(`story/story-in-front.ts`). What the story's XP opened meanwhile stands on
one sheet when they are back on the Lobby ([onboarding.md](onboarding.md),
"Side systems open by level").

## The Lobby's card: the chapter's poster

The owner chose it of three designs (31 Dec 2026: "chọn B, đặt lên trên tab
journey"): the chapter's place, its two leads, its title, and a foot that
says where you are (`lobby-poster.ts`). Before the first stage it says
"Start chapter 1", in a chapter its next stage and your stars, for a new
chapter that it is open, and with all of it done the whole island and the
stars still out there. Nothing on it moves by itself.

**The largest card stands first in the corner** (owner, 31 Dec 2026): a new
player's guide, the poster, the star. Where the poster has no room, in a party
or under the guide, the small card stands in: the Journey card's own size
(`watchStar` in `lobby-screen.ts`, `--star-box-w` and `--star-box-h`) with the
place, the faces and the story's name. A party's row stands clear of both
cards (`--corner-h`, `lobby-party.css`).

The poster's width is `--panel-w` (124 px, 160 from 800 px wide, 196 on a
desktop) and everything on it is drawn in units of that width. Golden Hour's
tag hangs by the coins, not over PLAY, so the corner is the cards' alone
(`lobby/golden-tag.ts`). `tests/visual/story-lobby-card.spec.ts` checks it:
every state, six languages, every chapter's title, contrast, a party, the
guide, Golden Hour, and a dark and a bright den.

The Lobby's card is the short way: it opens the trail of the next stage.
PLAY's opens the world map.

What the cards say comes from one place, `storyNow` in
`story/intro/story-now.ts`: before the first stage, the next stage, a new
chapter waiting, or all of it done. The NEW mark shows when a chapter has
opened since the player last opened the world map.

## The premiere

The owner asked for a new one, slower (31 Dec 2026: "làm lại mới luôn đi, cho
nhịp phim đừng rush quá nha"). Show them a change to its pictures or sound
before it goes in.

It is a comic with seven pictures (`story/premiere/film.ts`, 36 s)
played by the comic's own engine; `film-player.ts` only turns them by itself:

With Reduce motion and on Low graphics nobody walks, and faces and poses still
change in their time (`castActs` in `comic/comic-stage.ts`). A comic on Low
shows each panel as it ends; in a film that had you startled before the wrong
note came.

Making it takes a few seconds (its pictures, rigs and sounds): that is done
behind the Lobby, which stays the player's own until the film is ready.

| #   | Picture                                                                       | What a new player learns               |
| --- | ----------------------------------------------------------------------------- | -------------------------------------- |
| 1   | You come along the meadow humming; a sheep joins in with all its heart        | this world is yours, and hums one song |
| 2   | Four low swells break on the song's notes, the last up to two villagers' feet | the sea hums it                        |
| 3   | A pot over Hearthhollow's fire toots it, a puff of steam a note               | so does the soup                       |
| 4   | Seven lights catch, each with its note and the faint shape of its Keeper      | seven Keepers hold a note each         |
| 5   | The same hum again; then one note, far off, comes out wrong                   | something is wrong                     |
| 6   | You look at the sheep. It looks at you                                        | (it wasn't the sheep)                  |
| 7   | You go off through the open gate, your snack on a stick, to the mountains     | you set out to see                     |

**Its time** is in one place, `premiere/timing.ts`: a beat every half second,
with every sung note on one and every change of picture too. The waves and the
pot's puffs are drawn to the same notes (`song_wash/stage.py`,
`soup_hearth/steam.py`), so after moving one there, pack its sheet again.

One thing happens at a time. Each line stands long enough to read twice, and
the camera makes one slow move a picture at most.

The sheep is of the cast, drawn in code at a champion's finish and line (owner,
1 Jan 2027: "t thấy nó còn đơn giản hơn cả tướng", then "Chọn cừu A"): cream
curls, a honey face, hazel eyes and a brass bell. Its colours are in
`comic/cast/sheep/look.ts`, each part in a file beside it, its pieces and their
boxes in `sheep-art.ts`, and how it holds its head in `sheep-pose.ts`. The
turtles are the game's own pets, as players know them.

The places are modeled in Blender (`scripts/comic-blender/`: `sheep_gate`,
`sheep_road`, `soup_hearth`, `shallows_song`, and `song_wash` for the sea that
moves, as the hearth's fire and steam do: [story-scenery.md](story-scenery.md), "Water that moves"; backdrops in
`comic/backdrops/premiere-places.ts` and `sheep-gate.ts`).

Its sound goes through the comics' (`ComicCues`), so the player's sliders and
the Lobby song's pause hold.

**It has a song of its own** (owner, 1 Jan 2027: "chọn A cũng được, nhưng t
cần m làm những lúc chuyển to nhỏ mượt hơn", then "nhạc nền to hơn 1 tí xíu
nữa"), the only music in the story: a comic has none, as a tap on Next would
cut it about, and a film turns its pictures by itself. It lies 8 to 19 dB
under the voices and notes, is gone at the wrong note, comes back as you look
at the sheep and lands on its last chord with the title. One recording, cut to
the film's times (`premiere/song.ts`, `music/film-song.ts`), so move a picture
and it has to be cut again: [music.md](music.md), "The premiere's". To the
Settings it is music; skipped, it fades within a second. The film's two
gestures make no sound, unlike a comic's.

**The story's own places are behind it** (`ComicSoundscape`, at the comics'
level: [audio/story-soundscapes.md](audio/story-soundscapes.md)): the meadow's
leaves, the shore, the fire. A bobwhite, far off, answers your hum once. In
the fifth picture the wrong note comes where its "WHITE" would, and takes the
meadow with it: for a good second after it nothing is heard at all. Then a
little wind goes through the leaves, alone (`leavesPass` at `WRONG.windAgain`),
or the silence would sound like a fault; the bird is back as you walk off. Put
nothing else there. (It is a cue, not the place's bed: that is single stirs with
ten seconds between them, and the film would often fall in a rest.)

**Your walk is the road's** (owner, 1 Jan 2027: "bước đi chưa match với đường
và vận tốc"). One pace in `OFF_YOU_GO` (`goesFar`: your own heights a second,
and how long a step takes) says how far you have gone over the ground; your
size, your place on the lane, your feet and the sound of each step
(`FOOTFALLS`) all follow from it. `tests/unit/story-premiere-walk.test.ts`
walks it with every champion's own gait.

**Your snack is seen from behind**, so it is nearer than you: the stick lies
over your head's side, gills and ears too, from the shoulder out to the bundle,
and swings with your steps (`swings`, in `comic/cast/thing-in-hand.ts`). You go
through the gate without touching either post: its leaf stands open past a
right angle (`ajar` in `scripts/comic-blender/sheep_road/mid.py`), or it would
stand nearer than you and be drawn under you. Look at all 18 after moving any
of it.

**Only buttons answer** (owner, 31 Dec: "chỉ bấm nút được thôi"). A tap on
the film does nothing. Skip, held until its ring is full (`hold-skip.ts`, the
comics' own), goes to the title, and so does Esc.

It opens when all its pictures are painted, unlike a comic, which opens at its
first page ([story-comics.md](story-comics.md), "It opens at its first page"):
they turn by themselves, so nobody could wait for one. `story-intro.spec.ts`
checks, as it begins, that whoever stands in a picture is in it.

**You are in four of them**: the champion you play, in the costume they wear
(no aura, no skin effect).

**Everybody is as sharp as the screen** (owner, 1 Jan 2027: "make sure là các
nhân vật được vẽ rõ nét"). A film's figures are few and near, so each is
painted for the size it stands at, villagers and sheep too, and the picture
that plays has every pixel of a 3× phone (`FILM_SHARPNESS` in
`comic/sharpness.ts`). Low graphics keeps a comic's. A phone that draws the
first picture at under 26 frames a second gets two pixels to a CSS pixel from
the next cut to the end, never within a picture (`premiere/film-ease.ts`).

**The words** stand in the middle at the top, on one line in every
language, cream with an even black outline. Skip is at the foot on the
right, so it never meets them (`tests/visual/story-intro.spec.ts`).

**How loud.** As loud as the comics: each cue stands on their rungs
(`comic/cues/rungs.ts`), and `LOUD` in `film.ts` moves it a little from there.
The hums are louder than a comic's, as here they are the story. They, the
sheep's and the one that comes out wrong are made for it, exactly on the song's
notes (`scripts/sounds/voices/song.py`; cues in `comic/cues/song.ts`), and the
pot has a small whistle of steam on them (`make-pot-toot.py`).
The seven Keepers' notes, and the title's three, are each in its own Keeper's
voice (`comic/cues/keepers.ts`). They fade by their picture's end (`RINGS_TO`),
or TI would grate on the DO you hum in the next.

Before the wrong note everything falls silent, so it is left alone. It is the
hum's own voice gone sour, twice, the second a little sharp and a moment late:
the two grate on each other. It is never a Keeper's note, which would say
whose it is. Under the title the hum is back in tune and SOL, MI, DO come to
rest (`TITLE_CUES`); they play after a skip too, and a button pressed drops
what has not rung yet. Never the DO above the seven: the eighth note is the
story's to ring.

It waits its turn: after the unlock sheet and the gift, on a Lobby with
nothing over it, never in a party, a queue or a room, nor on a visit that
began on a link. It asks again right before it shows, as its pictures take a
moment. The game remembers what it told in the browser's storage, per account
(`story/intro/told.ts`); another phone may play it again, unless the player
has begun the story.

**To see it again** there is a small button on the world map's masthead
(`filmButton` in `world/world-map-view.ts`, `premiere/replay.ts`). It plays the
same film and comes back to the map as it was: its title has one button, back
to the map. Without the net a toast says it didn't work, and the map stays
(`tests/visual/story-film-again.spec.ts`).

It gives nothing away: never who the wrong note is, or why.

## A new chapter

PLAY's card shows the chapter's own leads (`leads` in the shared catalog) over
its own scenery, painted from the comic's; the Lobby's poster shows its place,
cut from its trail:

```bash
python3 scripts/story-windows/paint.py
python3 scripts/story-windows/places.py
```

then commit `story/intro/painted/`. `tests/unit/story-now.test.ts` fails for
a chapter without them.
