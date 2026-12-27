# The next five bosses

## Orders and state (27 Dec, 10 AM PT)

- The owner said yes to all five, as the lead passed it on: "Làm reel năm boss". One at a time, after
  roster-8, in this order: **Inkpurr, Storm Twins, Lumiwick, Snoozaku, Prismell**. No hurry: quality first.
  Each film goes to the lead, then to the owner for its own yes. None is posted before 2.0.
- **Before filming each:** four lines to the lead (idea, first second, turn, last picture), checked against the
  raid's rules in the newest `claude/game-2-0`. Lumiwick (three fires lit at the same moment), Snoozaku (only one
  player sees the code) and Prismell (passing the sunbeam on): check first that the rule is true and can be SEEN.
- **Inkpurr is mended** in `claude/game-2-0`, the lead says (#1947: the bodies stand in the lantern light). Join the
  newest 2.0, measure it again as below, and if it holds film the simple idea: four cats, one shadow. The rod is
  the fallback.
- **Storm Twins:** "One down!" then "...oh."; the first falls in the opening's window; something new every 2 to 3 s.
- **Camera:** the wider distance from the start, steady zoom, whole boss and party in frame (the owner on Pick
  yours: too near is "rối").
- The five differ from each other and from Cragmuff's and Tidelotl's: stake, turn, party, ending picture, song.
- Standing rules: real rules, health bars and damage numbers, one thing at a time, ultimates 1.5 s or more
  apart, no words over faces, American English, no prices, no "2.0".
- State: nothing filmed yet.

What follows was written before that yes, and before the mend. Rules read in `claude/game-2-0` at 294ce8074
(`apps/server/src/raid-gloomshade.ts`, `raid-storm-twins.ts`, `packages/shared/src/raid.ts`).

## Inkpurr: which cat is real?

**A game fault to know first.** The game teaches "only the real one casts a shadow in lantern
light". That can't happen by a lantern today: every spot it drifts between is 247 world units or more
from a lantern, and the light reaches 150 (185 on a Moonlit run). Measured by playing the server's
raid for 24 minutes with four bots: with copies out, the real one stood in light for 0 of 41,208
ticks. The same numbers are on main. The Spire's Ascendant Inkpurr is not checked.

What does tell them apart in a real fight:

- Voltkit's Lightning Rod lights the ground round it (160 units, 3 s): the real one there has a shadow.
- The real one's moon tail flickers (small: too fine for a phone).
- Mystowl's Third-Eye Ray and Duskveil's Haunted Lantern mark the real one.
- Every copy sends a pulse, but only the real one's hurts.

**So the film uses the rod**, which is also the better picture: lightning, then one shadow.

| When (s) | What is seen                                                                         | The rule behind it                                          |
| -------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| 0 to 2   | The opening's window: one ink cat splits into four                                   | Peril 3 and a party of four: three copies and the real one  |
| 2 to 5   | "One of these is real." Four alike; a friend picks one, it pops, a curse sticks      | A hit on a copy pops it and curses you                      |
| 5 to 8   | Another pops. "Wrong one." The copies lunge; somebody only just gets out             | At peril 3 up to two copies lunge too                       |
| 8 to 10  | Voltkit plants the rod between the last two: one of them has a shadow                | `sparkLight`, 160 units                                     |
| 10 to 12 | Everybody at that one: six hits in a row, the last copy vanishes, its core is open   | Six hits, no gap over 1 s; then open for at most 3.6 s      |
| 12 to 15 | One ultimate, then another, one at a time; the last picture is it melting into light | The usual ending: worn down to its last bit before the film |

To build: a cue for where the copies stand (`boss.ts`; the spots are the game's own seven, by its seed),
and a party with Voltkit in it (Voltkit is
in Tidelotl's film too; the other three can be faces neither boss film has).

## Storm Twins: beat one, and its bestie brings it back

| When (s) | What is seen                                                                   | The rule behind it                                                 |
| -------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| 0 to 2   | The opening's window: two thunder jellies sweep a lightning ribbon at the team | Link Beam: 1.15 s of warning, 2.4 s of beam                        |
| 2 to 4   | Fizz falls. "One down!" Everybody turns to the other                           | Neither can fall before the last chapter                           |
| 4 to 9   | Crackle alone: a clap, a rush, one friend nearly out. It won't fall in time    | Seven seconds at peril 3 (12 at peril 2, 15 below)                 |
| 9 to 10  | Fizz gets up again. "...oh."                                                   | It returns with half its health                                    |
| 10 to 14 | Both worn down side by side, then one big move takes both                      | Both down together wins, and within 2 s it is also the raid's feat |
| 14 to 15 | The ribbon goes out                                                            |                                                                    |

Seven seconds is long in a Reel. Either the first one falls in the opening's window, or the film cuts
once, honestly, at a new shot. Nothing is sped up.

To build: `health` for a boss that is two (`boss.ts` refuses it today), each with its own share; the big
move that takes both is Wombolder's Landslide or Astrabun's Full Moon, whichever reaches
both. Cragmuff's film ends on one of these two champions' teams already, so look for a third first.

## For both

Real rules, no staged hits; only where they start, when they attack and how worn they are is set, as in
Cragmuff's and Tidelotl's films. The camera is "Góc xa A". No words in the way of a face. About 15 to 17 s,
a 2 s end card. The song: one the two approved boss films don't use.
