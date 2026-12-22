# The Keepers' notes

A story prize (owner, 21 Dec 2026): each chapter gives one note of the scale
to play at the Plaza's fountain, and the eight together wake it. It is the
story's own idea ("The Eighth Note"), and a reason to bring friends. No coins.

## The scale

`KEEPER_NOTES` in `packages/shared/src/keeper-notes.ts`: DO to TI for chapters
1 to 7, the high DO for the finale. Each wears its Keeper's color from the raid
roster; the finale's wears Nature's green and names nobody, so nothing is told
before the story tells it.

A note is yours once its chapter's last stage is won. Nothing is granted or
stored: the server reads the won stages (`notesOf`, `story/service.ts`), so
there is no migration, and a chapter won before its note existed counts. The
stage's card and its results show the note with the other prizes
(`story/notes/prize.ts`).

## Playing

Within `NOTE_RULES.reach` of the fountain, a player with a note gets the
Plaza's blue button, **Play notes**. It opens the keys, a small xylophone along
the bottom (`plaza/notes/notes-bar.ts`); 1 to 8 play them on a keyboard and Esc
puts them away, as does walking off. A locked key says whose note it is.
A player without a note sees no button. They still hear and see the others'.

## The fountain's rules

`apps/server/src/plaza-notes.ts`, one `FountainNotes` for each Plaza copy. The
server checks that the player holds the note and stands by the fountain.

| Rule                            | Value                                     |
| ------------------------------- | ----------------------------------------- |
| Between two of a player's notes | 0.3 s                                     |
| At most, for one player         | 8 notes in 8 s                            |
| A note rings on at the fountain | 20 s                                      |
| The fountain answers            | at 3, 5 and all 8 different notes ringing |
| After the whole scale           | it rests 18 s; notes still sound          |

Few players are online at once, so nothing asks for eight people: one player
with all eight can wake it. With two or more, the show is longer (the scale, a
tune of the game's own, the chord), about 14 s against 5 s alone. Three or five
notes get a short answer, so it is fun from the first chapters on.

An account counts once in the crew, even if it comes back as a new walker.
Blocked players' notes aren't heard, drawn or named to the one who blocked
them. (Their note still counts at the fountain, which everyone shares.)

## What you see

A note is one mark everywhere: an eighth note whose head carries its name in
the player's language (DO, RÊ, ミ), on its Keeper's color. Two notes can share a
color, so the name tells them apart (`plaza/notes/notes-art.ts`).

- **Sounding one:** a ring in the Keeper's color at the player's feet and the
  note over their head.
- **Round the rim** (`note-places.ts`): eight marks an equal walk apart. What
  rings is in color, what is missing an empty mark with its name, so friends
  see which to add.
- **The answer** (`note-jets.ts`): water, drawn as the fountain's own streams
  are, with the note's color as a light in it. One gravity holds for all of it:
  a jet leaps, holds and falls back, its drops arc down and ring the water, and
  the note rides its crest up out of the water and down into it. The jets stand
  even steps apart across the screen (`jetPlace`) and the notes are drawn over
  the water, so neither a neighbour nor a drop covers a name. After the whole scale the top
  jet bursts, and its drops land in the basin.

While notes ring the camera leans toward the fountain (`lean`), so a phone's
buttons on the right don't cover the missing marks. During an answer it also
looks up just enough for the jets to clear a phone's tabs, never so far that you
end up behind the keys (`showLift`), and the time to the next Orb Shower fades
out until it is over. A live shower's pill stays.

After dark, ringing notes light the ground round the fountain (`light`), so
rings, marks and jets keep their colors.

Graphics Low drops the glow and the mist, and has fewer drops. With Reduce motion nothing
leaps: each note's mark lights in its place and fades, and the camera stays.

## The keys on a phone

A finger on a key plays it, so it can't also start to walk. The keys leave the
left thumb its corner, at least 150 px at the bottom left past the safe area:
two rows of four on a phone up to 900 px wide, one row on a wider screen. The
stick works there, and anywhere above the keys, while they are open.

## The sound

`sounds/story-note-*.m4a`, C5 to C6: a struck metal bar computed by
`scripts/sounds/make-keeper-notes.py`, so there is no one's recording in it. It
is on the effects slider, softer the farther you stand from the fountain
(`FADES`, `note-sounds.ts`). The Plaza's song steps back during the whole
show.

## Tests

`tests/unit/keeper-notes.test.ts` (the scale, the rules, the score),
`tests/unit/keeper-notes-show.test.ts` (the water, the marks' places, the
camera),
`tests/multiplayer/plaza-notes-network.test.ts` (who may play, over the real
server), `tests/visual/keeper-notes.spec.ts` (the keys at each size, the show,
the light at night, walking beside the keys).
