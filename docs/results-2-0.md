# Results 2.0: the end of every match

The win and lose screens drawn again (owner, 25 Dec 2026), for version 2.0.
Direction A, on the court, with a podium for a free-for-all (owner, 25 Dec
2026: "Mẫu A có bục"). The mock-ups: branch
`claude/results-2-0-pictures`, `directions/` and `a-2/`.
Pictures of every end as it was: `scripts/results-2-0/today.spec.ts`.

## The ends

| End                    | Kinds                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| 1v1                    | win, loss, with a level, with a rank, still saving, the opponent left |
| Against a bot          | win, loss, three losses in a row, played by a guest                   |
| 2v2                    | win, loss                                                             |
| Free-for-all, Roulette | first, any other place                                                |
| Weekly arcade          | as a 1v1, a 2v2 or a bot match, with the arcade's own note            |
| Boss raid              | clear, wipe, one to four raiders                                      |
| The Spire              | the climb ends, a floor cleared, a zone conquered, the summit         |
| Story                  | a stage won, a stage lost, a Keeper's stage                           |
| Watching               | a match, a raid                                                       |

Solo test has no results.

## Where each thing goes

Every reward, note and button of the screens before. ☑: built, and seen on
the screens of `scripts/results-2-0/ends.ts` (all 39, front and Details,
25 Dec 2026). T: built, and held by a unit test (`tests/unit/results-*.test.ts`)
but on none of those screens; its slot is one
they do show. A ticked row's rarer parts are held the same way: the last
level, the highest rank, the shield, the first rank, the summit, an Encore. **Front** is the screen itself,
**Details** the sheet one tap away.

The places on the front: the mode line, the title, the line under it, the
cast on the court, the medals (two at most, the biggest first), the rewards
row, the status under it (saving, not saved), the note (what to reach next,
a tip or an offer) and the foot (leave, Details, the main button with who is
ready).

### Matches (1v1, bots, 2v2, free-for-all, Roulette, arcade)

| Built | Today                                                               | Goes to                                               |
| ----- | ------------------------------------------------------------------- | ----------------------------------------------------- |
| ☑     | The mode and the court ("1v1 · Bamboo Dojo")                        | mode line; Roulette and the arcade say their own name |
| ☑     | "Victory!" / "Good fight"                                           | title                                                 |
| ☑     | Free-for-all: who won                                               | your place is the title, the winner the line          |
| ☑     | The score, your side first                                          | line                                                  |
| ☑     | (new) The opponent left                                             | line                                                  |
| ☑     | Your fighter's portrait, hopping                                    | your fighter on the court, in its own victory         |
| ☑     | Standings: places and round wins                                    | podium; round wins in Details                         |
| ☑     | Level up: its coins, title or cosmetic, what it opened              | medal; the whole list in Details                      |
| ☑     | XP gained, level, bar, "Max level"                                  | rewards                                               |
| ☑     | Where the XP came from                                              | Details                                               |
| ☑     | Rank: change, name, bar                                             | rewards                                               |
| ☑     | Rank: the rating's number, placement matches left                   | rewards (placement), Details (the number)             |
| ☑     | Rank: the next rank, "the highest rank"                             | note                                                  |
| ☑     | Rank up, a new tier and its coins, the first rank, the shield held  | medal (and no toast saying it again)                  |
| ☑     | Season: tier, XP to the next, bar                                   | Details                                               |
| T     | A new season tier                                                   | medal                                                 |
| ☑     | Mastery: tier, matches, the next one's coins, Easy bots don't count | Details                                               |
| T     | A new mastery tier and its coins                                    | medal                                                 |
| ☑     | Coins                                                               | rewards                                               |
| ☑     | "Updating your XP…", "no XP this time", "couldn't save"             | status                                                |
| T     | The daily gift: tomorrow's, or today's still waiting                | note when nothing is nearer; always in Details        |
| ☑     | Dealt, taken, KOs, combos, MVP                                      | Details                                               |
| ☑     | Your record against each opponent, wins together                    | Details                                               |
| ☑     | Saving, not saved, not confirmed records                            | Details                                               |
| ☑     | Rating in the records line when it has no tile                      | rewards (the rating always has its place there)       |
| ☑     | Add friend, for each stranger                                       | Details                                               |
| T     | Achievements (a toast)                                              | medal; Details                                        |
| ☑     | The arcade doesn't move your rank                                   | Details                                               |
| ☑     | Three losses in a row: practice, an easier bot                      | note, with its two buttons                            |
| ☑     | "0/2 ready for a rematch"                                           | over the main button                                  |
| ☑     | Rematch / Play again / Waiting                                      | main button                                           |
| ☑     | Change fighter (bots)                                               | Details                                               |
| ☑     | Share result                                                        | Details                                               |
| ☑     | Lobby / Room                                                        | leave                                                 |
| ☑     | A cosmetic won: the reveal over the screen                          | unchanged                                             |

### Boss raids

| Built | Today                                                           | Goes to                             |
| ----- | --------------------------------------------------------------- | ----------------------------------- |
| ☑     | "Boss raid"                                                     | mode line, with how many raiders    |
| ☑     | The boss defeated / still standing                              | title                               |
| ☑     | The boss's picture                                              | the boss itself, beaten or standing |
| ☑     | Clear time / survived                                           | line                                |
| ☑     | Revives, downs                                                  | Details                             |
| ☑     | The table: damage, share, revives, the boss's chore, best marks | Details                             |
| T     | Each raider's role, "left", "stand-in"                          | Details                             |
| ☑     | What the chore column counts                                    | Details                             |
| ☑     | Saved, saving, not saved                                        | status                              |
| ☑     | XP, where it came from, level up                                | rewards, Details, medal             |
| ☑     | Win with a friend: coins, or why none (on main)                 | rewards when paid; else the note    |
| ☑     | A loss's tip                                                    | note                                |
| T     | Somebody disconnected                                           | status                              |
| ☑     | "2/4 ready"                                                     | over the main button                |
| ☑     | Run again / Waiting                                             | main button                         |
| ☑     | Change setup                                                    | Details                             |
| ☑     | Exit                                                            | leave                               |

### The Spire

| Built | Today                                                   | Goes to                                                          |
| ----- | ------------------------------------------------------- | ---------------------------------------------------------------- |
| ☑     | The floor                                               | mode line                                                        |
| ☑     | Summit, conquered, cleared, held                        | title                                                            |
| ☑     | Boss defeated, the zone yours, the next zone            | line and note                                                    |
| ☑     | Best floor                                              | rewards                                                          |
| ☑     | Checkpoint, climb time, downs                           | Details                                                          |
| ☑     | First clears: coins, titles                             | rewards; a title is a medal                                      |
| ☑     | Blessings held                                          | Details                                                          |
| ☑     | Saving, saved, some not saved                           | status                                                           |
| ☑     | The tip under a climb that ended                        | note after a cleared floor; a loss's said no more than its title |
| ☑     | "A new climb from floor 1", blessings owed, who's ready | over the main button; Details                                    |
| ☑     | Climb again / Waiting, Change setup, Lobby              | main, Details, leave                                             |
| T     | (new) How much of the boss was left                     | the line under a loss; the climb time is in Details              |
| T     | (new) The Spire's next prize; a tap shows it large      | its own row, always on the front (`EndView.prize`)               |
| T     | (new) A prize won: the "It's yours!" popup, Equip now   | `spire/prize/reveal.ts`                                          |

### Story

| Built | Today                                                                       | Goes to                   |
| ----- | --------------------------------------------------------------------------- | ------------------------- |
| ☑     | Chapter and stage, Encore                                                   | mode line                 |
| ☑     | Stage cleared / Not this time                                               | title                     |
| ☑     | The Keeper's own line                                                       | note                      |
| ☑     | Three stars, lit one by one                                                 | over the rewards          |
| ☑     | The three goals, met, NEW                                                   | beside the stars          |
| ☑     | Time                                                                        | line                      |
| ☑     | First clear: coins, shards, XP with your level, titles, items               | rewards                   |
| ☑     | A level the first clear reached                                             | Details                   |
| ☑     | A star chest opening, and what was in it                                    | a moment of its own       |
| ☑     | Saving, saved, not saved                                                    | status                    |
| ☑     | "Nothing's lost"                                                            | note                      |
| ☑     | Won: Continue (the map after the save), Play again. Lost: Play again, Leave | main, second; main, leave |

#### A row for friendships (not built yet)

The friendships a won stage raised (PR #1552, `friend-ups.ts`) will be the
last line of what was paid: in `prizesMarkup` (`screen/story-markup.ts`),
after the star chests and before "Stars saved.", from a list of its own in
`StoryPart` (`end/view.ts`) that `end/story-end.ts` fills from the server's
payout. Only a story stage pays them, so no other match has the row.

- **One row, 22 px at most,** its champions side by side: face, name, hearts,
  shards. Measured on 25 Dec 2026 at 667×375 in Vietnamese and Spanish: a
  Keeper's stage with its title and a star chest open has room for it, once
  the words close up (`fit-words.ts`, `is-tightest`).
- A Keeper's win can raise two at once (chapter 1: Wombolder and Terradon),
  and a third by the champion it was won with: past two, faces and hearts
  only, their names in Details.
- That is all the room there is: no heading of its own, and never a line for
  each champion. With a title, items and a chest at once the words already
  scroll in Vietnamese (`story-chest` in `ends.ts`), and the row would add to
  that in both languages.

### Watching

| Built | Today                          | Goes to         |
| ----- | ------------------------------ | --------------- |
| ☑     | "Watching" and the room's code | mode line       |
| ☑     | Who won                        | title           |
| ☑     | Raid: names, time, revives     | the cast, line  |
| ☑     | Standings, the table           | podium, Details |
| ☑     | Stop watching                  | leave           |

## The rules it is built by

- One data shape for every end (`apps/client/src/results/end/`): each kind
  of match says what happened, one screen draws it and never asks which
  mode it is.
- The buttons are there at once. The show never holds them up, and a tap
  finishes it.
- Nothing is fetched or painted in view: the court's picture and the cast
  are made behind the loading screen
  ([match-preload.md](match-preload.md)).
- Low and Reduce motion keep the champion, its victory and the court,
  lighter or still.
- The match report and what the server sends are unchanged: "the opponent
  left" is read from the first finished snapshot (a duel waits, paused,
  while somebody is away, so a match that ends with them away was given up).
- A move that goes aside takes its shadow, aura and skin rings along
  (`FighterRig.groundFollows`), on this stage only: the Lobby's shadow
  stays on its line.
- A Spire zone's ground has no inlay: the picture shows the floor's far
  edge and would cut a channel or a trace into a stray piece
  (`paintSpireFloor` without its `runeRing`).
- A title is always read through `titleName`, as in the Wardrobe.

## Celebrate once, then wave

A finished match's champion celebrates once, whole, and then stands still and
only waves (owner, 31 Dec 2026: "ăn mừng xong rồi đứng yên vãy tay thôi"). It
used to hold the end of its victory in a loop for as long as the screen was
open, feet tapping. `apps/client/src/animation/calm-ending.ts`, asked for with
`AnimationPose.settles`, the same in every mode:

- **A win:** its victory (a worn or a skin's own scene to its last moment),
  0.8 s back to standing, a breath, then three slow strokes of one arm and
  3.4 s of rest, again and again. It smiles as it waves; between waves it has
  the story's gentle face (`AT_REST`), eyes open and blinking, for the
  everyday brows of a Wombolder or a Halcyra are stern. Its pictures are made
  with the stage (`endingAssets`), never in a fight.
- **A loss:** as it was. Its beaten moment is still by itself, and it doesn't
  wave (owner, 31 Dec 2026: "thua nhìn được rồi mà đâu cần vẫy tay chào").
- **A team** waves one after another, 0.4 s apart by place, not in step.
- **A raid's win:** the team celebrates in the fight while the boss falls, so
  it comes on standing and waves. A victory scene still plays here, in full.
- **A round's break** (4 s) and a match's last moment in the fight: the same
  celebration once, then it only stands (`settles: { then: "stands" }`).
- **What it waves with** (`FighterRig.wavesWith`): an arm that holds nothing
  up, better one drawn raised; a fin or a tentacle beats where it is; Mystowl,
  who has no arms, opens its wings.
- Nothing moves the feet, the body or the shadow: only the breathing, the
  blink and the tail of every day. Low and Reduce motion keep their stills.

Approved by the owner on 31 Dec 2026: the win at 3:44 PM PT, typed in the lead
session ("Duyệt cả hai", to "Bạn duyệt màn kết mới và sân Neon Rooftop
không?"); the loss at 3:42 PM PT, typed in this change's own session (above).

`tests/unit/calm-ending.test.ts` (every champion),
`tests/visual/results-calm.spec.ts`; filmed with `scripts/results-clip/`.

## The shade behind the words

The words stand in shade, not on a black panel (owner, 25 Dec 2026: "phần
ombre màu đen hơi gắt"; of two directions the owner chose "mẫu B", pictures on
`claude/results-2-0-pictures`, `shade-1/`). `themes/poster/results-shade.css`:

- One long eased fade, from far out on the court to 0.89 behind the words, in
  the light of the end: `--rx-shade-win` (a warm brown) or `--rx-shade-loss`
  (the dusk's indigo), in `results.css`. Lighter than that, the Spire's violet
  doesn't read over the palest skies and courts a climb ends on (at 0.83 a
  contrast of 3.94, at 0.89 of 4.63; it needs 4.5).
- Under it the court goes out of focus, so none of its lines cuts a letter: a
  small copy of the stage's still picture (`results/stage/soft-ground.ts`),
  painted once with it behind the loading screen, and again only for another
  screen size. Never a `backdrop-filter` or a filter on anything live.
- Its faint fixed grain, half a color level once shaded, breaks up the steps a
  slow fade shows on a dark court.
- Whoever stands there, the podium and the names are drawn over the shade. Low
  and Reduce motion have the same one.

It costs 0.32 MB beside the picture's 5.11 MB (852×393, scale 2) and about
55 to 70 ms on a CPU slowed six times, in the 7 to 13 s the stage takes there.
`tests/visual/results-shade.spec.ts`; the words' contrast,
`results-contrast.spec.ts`, which swaps every court, raid and Spire zone in
under an end on the screen (`tests/visual/results-grounds.ts`).

## Nothing made in view, nothing drawn unseen

The stage is made in the round's countdown and asleep through the fight.
From the moment the results are on the page nothing is fetched, painted or
read back, but an aura's still rings, painted once at the size they settle
at (about 2 ms), and a story prize's thumbnail, a file the app already keeps.
Once the ground has faded in over the court, the fight under it rests: its
loop sleeps until another round, a rematch or the way out, and every name
plate goes with it (`restUnderResults`, battle-renderer.ts; `clear-plates.ts`). `tests/visual/results-opens.spec.ts`.
What loads in the background goes on once they have all come in
(`screen/entrance.ts`), never in the middle of the stars or the bars.

On Low and with Reduce motion each fighter is a still (`stage/actor.ts`):
its victory scene whole, past its own box, then its aura in the row. All its
stills are painted while the match loads: a picture is painted only for a
still on the page, so one kept aside had no aura.
