# The Keepers' notes

A story prize (owner, 21 Dec 2026): each chapter gives one note of the scale
to play at the Plaza's fountain, and the eight together wake it. It is the
story's own idea ("The Eighth Note"), and a reason to bring friends. No coins.

## The scale

`KEEPER_NOTES` in `packages/shared/src/keeper-notes.ts`: DO to TI for chapters
1 to 7, the high DO for the finale. Each wears its Keeper's element
(`ELEMENT_TONES` in `packages/shared/src/element-tones.ts`, held to the
`--el-*` tokens by a test), as the story's own pages do; the finale's wears
Nature's green and names nobody, so nothing is told before the story tells it.
SOL's (Light) is nearly cream: its shaded side deepens in its own hue
(`shadeOf`, `plaza/notes/note-mark.ts`), or its ring is lost on the paving.

A note is yours once its chapter's last stage is won. Nothing is granted or
stored: the server reads the won stages (`notesOf`, `story/service.ts`), so
there is no migration, and a chapter won before its note existed counts. The
stage's card and its results show the note with the other prizes
(`story/notes/prize.ts`).

## Playing

Within `NOTE_RULES.reach` of the fountain, a player with a note gets the
Plaza's blue button, **Play notes**. It opens the keys, eight orbs of
magic along the bottom ("The keys", below); 1 to 8 play them on a keyboard and
Esc puts them away, as does walking off. A locked key says whose note it is.
A player without a note sees no button. They still see the others', and hear
those meant for everyone.

## Who hears them

On the tray's top edge you pick who hears you: **Party** or **Whole Plaza**
(`plaza/notes/hearers.ts`). Party comes first, and the device remembers. With
no party, Party is you alone, and the game says so once a visit: a place to
practice.

**The server decides who is sent the sound** (`handlers/plaza-notes.ts`). Who
may hear a note gets `plaza-note`; everyone else in that copy of the Plaza gets
`plaza-note-seen`: the note to draw, in silence. An app never has to mute
anything, and a blocked player's sound is never sent.

The party's eight notes wake the fountain for all to see, and only the party
hears it.

Settings → Sound → **Other players' notes** silences what others play on your
device (`plaza/notes/others-heard.ts`; on by default). Your own notes, and a
show you played in, still sound.

### How loud

Measured with the sliders where a new player has them, from what three real
clients played (`scripts/plaza-party-clip`, 1 Jan 2027):

| What is heard                   | Loudness   | Highest peak |
| ------------------------------- | ---------- | ------------ |
| The Plaza's song alone          | -44.6 LUFS | -24.2 dB     |
| Two of a party playing together | -26.0 LUFS | -13.6 dB     |
| Whole Plaza, heard beside it    | -26.7 LUFS | -12.7 dB     |
| The fountain's whole show       | -29.5 LUFS | -11.8 dB     |

So two at once stay far from clipping, and a tune stands about 18 LU over the
song, as in the clip the owner approved (22 Dec).

On a phone's own speaker (the loudest 50 ms from 300 Hz to 9 kHz, before the
effects bus, as `game-audio/` measures) all eight keys are at -16.7 to -16.9 dB:
with the Plaza's other happy sounds, a rare catch (-17) and a goal (-16), under
any skill (-14.6), and 11 dB over a button's tick (-27.5), which is meant to be
hardly there.

## How fast

Each choice has its own pace on the server (`NOTE_PACE`). The whole Plaza keeps
the slow one: nobody there asked for a concert. A party plays as fast as two
thumbs do, with no gap, since a chord's two notes arrive together.

Its cap, 40 notes in 3 seconds, was chosen by playing real tunes: the ones in
`tests/helpers/note-tunes.ts`, each twice in a row, over a network that stalls
for half a second in the middle and then delivers everything at once.
"Chopsticks" still lost a note at 36. `tests/unit/note-pace.test.ts` plays them
all again.

Those who only see a party's tune get about three of its notes a second
(`seenEveryMs`), and always the ones that change the fountain. More marks over
one head would flicker.

## The fountain's rules

`apps/server/src/plaza-notes.ts`, one `FountainNotes` for each Plaza copy. The
server checks that the player holds the note and stands by the fountain.

| Rule                            | Value                                     |
| ------------------------------- | ----------------------------------------- |
| Between two of a player's notes | 0.3 s; none for a party                   |
| At most, for one player         | 8 notes in 8 s; for a party 40 in 3 s     |
| A note rings on at the fountain | 20 s                                      |
| The fountain answers            | at 3, 5 and all 8 different notes ringing |
| A party's notes                 | only all 8, 2 s after their tune ends     |
| After the whole scale           | it rests 18 s; notes still sound          |

Few players are online at once, so nothing asks for eight people: one player
with all eight can wake it. With two or more, the show is longer (the scale, a
tune of the game's own, the chord), about 14 s against 5 s alone. Three or five
notes get a short answer, so it is fun from the first chapters on.

An account counts once in the crew, even if it comes back as a new walker.
Blocked players' notes aren't heard, drawn or named to the one who blocked
them. (Their note still counts at the fountain, which everyone shares.)

## What you see

A note is one drawing everywhere (the owner's pick, 1 Jan 2027), of one family
with the keys: a crystal ball with its Keeper's element in it, a bronze stem, a
flag of the same crystal and a star on top, in the Plaza's own pen. Its shapes
are in one place, `plaza/notes/note-mark.ts` (the element's from
`orb-magic.ts`, the colors from `note-tones.ts`), as a list that
`picture-parts.ts` paints on a canvas or writes as markup: the Plaza paints
them once (`note-glyphs.ts`), Octave's floor too
(`story/octave/note-pictures.ts`), and `noteMarkSvg(id)` is the same note for
the stage's card, its results and any other page, with a cream edge for dark
panels. Draw it from there, never again by hand.

On the Plaza each note has its name under it in the player's language (Do, Rê,
ミ), since color alone doesn't tell everyone two notes apart.

- **Sounding one:** a ring in the note's color at the player's feet, one soft
  band with no line round it (the owner, 22 Dec 2026), and the note over their
  head, clear of their name. The next one takes its place.
- **Round the rim** (`note-places.ts`): eight notes, each on a small round
  bronze foot with a little night sky in it (`note-stand.ts`), in the middle of
  the stone. What rings is there in color, and its light falls on the stone;
  what is missing is the same note in clouded crystal, its element just to be
  made out and its star not out yet, so friends see which to add. The two DOs
  stand at the basin's ends, the other six an equal walk apart in front, so
  that no note, foot or name touches another (`rimBoxes`, tested). The Plaza's
  view is parallel (the camera looks down by 39.4°, measured on a model of the
  basin), so a note further back is as large as one in front. While a walker's
  name plate lies over a name there or touches it, that name fades out and the
  note stays (`rim-names.ts`; "Do" beside "Nova" read "DoNova").
- **The answer** (`note-jets.ts`): water, drawn as the fountain's own streams
  are, with the note's color as a light in it. One gravity holds for all of it:
  a jet leaps, holds and falls back, and its drops arc down and ring the water.
  The jets stand even steps apart across the screen (`jetPlace`), so no
  neighbour covers a name. After the whole scale the top jet bursts, and its
  drops land in the basin.
- **The notes the jets carry** (`note-riders.ts`) float just over the crest,
  always whole: each grows and fades in once its jet has lifted it clear of the
  notes on the rim (`rimClear`), and shrinks and fades out before it would come
  down on them.

**The notes stand over all the water** (the owner, 22 Dec 2026).
`fountain-picture.ts` holds the one order: every jet with its light, foam and
drops, and the splash; then the notes on the rim; then the ones riding.

**And over the birds that fly there.** A pigeon off the square or the flock of
sparrows passes behind every ringing note and its name (`birds-behind.ts`): a
bird that crosses one is drawn on a small layer, and the note is cut out of it.
Nothing else in the Plaza's order moves. A bird passes over a note that doesn't
ring. So it does over a note someone stands in front
of. How a bird on the wing is drawn is in `plaza/plaza-birds.ts`.

While notes ring the camera leans toward the fountain (`lean`), so a phone's
buttons on the right don't cover the missing marks. While your keys are open it
also keeps you and the names on the rim clear of them, and during an answer the
jets clear of a phone's tabs: it looks up or down (`notesLift`) and, where that
isn't enough (you stand behind the fountain, or the jets leap), steps back just
as far as it takes, 0.6 of the usual zoom at most for the names and 0.7 for the
jets (`notesZoom`). It eases both ways. The time to the next Orb Shower fades out until the answer is over; a live
shower's pill stays.

After dark, ringing notes light the ground round the fountain (`light`), so
rings, marks and jets keep their colors, and each ringing note shines: it lifts
the night round itself (`plaza/notes/night-shine.ts`) and throws a small soft
light of its color on the stone, under the stands. A missing one stays clouded.
Graphics Low has no light map: there the flat night over the Plaza lifts a
little instead, and a note's colors are laid over it once more (`nightLift`), so
it keeps its color without a glow.

Graphics Low drops the glow and the mist, and has fewer drops. With Reduce
motion nothing leaps: each note stands over its light and fades, and the
camera neither leans nor follows the answer.

## The keys

Eight crystal orbs on bronze stands under a small night sky, low to high from
the left (the owner chose it over the water glasses, 1 Jan 2027). Drawn once as
markup by `plaza/notes/star-orbs.ts`, what each holds by `orb-magic.ts`;
`notes-bar.ts` puts the keys over them, `themes/poster/star-orbs.css` colors
them. The bigger the orb, the lower the note. Each holds its Keeper's element:
crystals, a wave, a moon, a dream's spiral, a star, a flame, bolts, and a sprout
for the high DO, so a key is known by its picture and its name, not only by its
color. Two notes you have side by side are joined by a line; all eight make one
constellation. Everything is lit from above and a little from the left.

What a key says:

| State                  | How it looks                                                             |
| ---------------------- | ------------------------------------------------------------------------ |
| At rest                | The orb in its note's color                                              |
| You play it            | It dips, glows and throws rays while it rings at the fountain            |
| Somebody else plays it | It glows, with a ring and a spark round it                               |
| Not won yet            | A clouded orb with a lock, its color only in its edge                    |
| Resting                | Your orbs go dim while the server lets no more through (`press-pace.ts`) |

A few stars twinkle four times as the keys open, then stand still. They are
three pictures that each fade as a whole, so the phone redraws nothing; on Low
and with Reduce motion they don't twinkle, and nothing else is left out.

Each key is 44 px wide to a finger and 48 tall. A finger on a key plays it, so
it can't also start to walk. The keys leave the left thumb its corner, at least
150 px at the bottom left past the safe area, and Dash its room on the right.
The stick works there, and anywhere above the keys, while they are open. A
phone's toast moves up meanwhile (`plaza-notes-open`, `plaza/plaza.css`), to
the row of the time to the next Orb Shower: over the keys it would cover your
fighter, on the header row the Lobby / Plaza switch. That time steps aside
while the keys are up.

## The sound

Each key plays the note its Keeper gives back in the story's comics (the cues
`givesDo` to `givesTi`, `story/comic/cues/keepers.ts`), so what you won is what
you ring (the owner approved it here, 2 Jan 2027). It is a struck metal bar
computed by `scripts/sounds/struck_bar.py` over that Keeper's own voice an
octave under it. The eighth key is yours: the same bar at C6 over the player's
voice (`highDo`, `cues/finale.ts`). The finale's `eighthNote` can't stand in
for it: it has the other seven held under it for seven seconds.
`scripts/sounds/cut-last-note.py` makes all eight; nothing in them is recorded.

At the fountain a note is about twice as loud as in a comic (each key's `over`,
`note-sounds.ts`), to ring over the Plaza's song. All are on the effects slider,
load as the Plaza opens with story mode on (`prepareNotes`; recipes play until
they are in), and are softer the farther you stand from the fountain (`FADES`).

**The Plaza's song makes room** (`plaza/notes/song-rest.ts`). It fades down while
your keys are open, while your party plays and you hear it (and four seconds
on, so a tune may breathe), and during the whole show where you hear it. Then it
comes back slowly, over about four seconds. Someone who only sees the notes
keeps the song. The story's comics hold the same song for themselves
(`AudioManager.holdMusic`, `MusicHolder`): it is back once nobody holds it.

## Tests

`tests/unit/keeper-notes.test.ts` (the scale, the rules, the score),
`tests/unit/keeper-notes-show.test.ts` (the keys, the marks' places,
the camera),
`tests/unit/note-pace.test.ts` (a party's cap against real tunes),
`tests/unit/notes-heard.test.ts` (what sounds on your device, and the song),
`tests/multiplayer/plaza-notes-network.test.ts` (who may play, over the real
server), `tests/visual/keeper-notes.spec.ts` (the keys at each size, the show,
the light at night, walking beside the keys, you and every mark clear of them
from all round the fountain, what is said clear of every control),
`tests/visual/keeper-notes-over-water.spec.ts` (no water over a note, to the
pixel).
