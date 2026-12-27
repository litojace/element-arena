# The next five bosses

## Orders and state (27 Dec, 10 AM PT)

- The owner said yes to all five, as the lead passed it on: "Làm reel năm boss". One at a time, after
  roster-8, in this order: **Inkpurr, Storm Twins, Lumiwick, Snoozaku, Prismell**. No hurry: quality first.
  Each film goes to the lead, then to the owner for its own yes. None is posted before 2.0.
- **Before filming each:** four lines to the lead (idea, first second, turn, last picture), checked against the
  raid's rules in the newest `claude/game-2-0`. Lumiwick (three fires lit at the same moment), Snoozaku (only one
  player sees the code) and Prismell (passing the sunbeam on): check first that the rule is true and can be SEEN.
- **Inkpurr is mended** in `claude/game-2-0` (#1947), checked in the game: the simple idea holds, see below.
- **Storm Twins:** "One down!" then "...oh."; the first falls in the opening's window; something new every 2 to 3 s.
- **Camera:** the wider distance from the start, steady zoom, whole boss and party in frame (the owner on Pick
  yours: too near is "rối").
- The five differ from each other and from Cragmuff's and Tidelotl's: stake, turn, party, ending picture, song.
- Standing rules: real rules, health bars and damage numbers, one thing at a time, ultimates 1.5 s or more
  apart, no words over faces, American English, no prices, no "2.0".
- State (27 Dec, 12:35 PM PT): **Inkpurr's second version** is `inkpurr-2/` (the lead's four points are in it),
  for the lead, then the owner. **Storm Twins**: the lead said yes to the four lines and the open cut. Both tries
  are built (`storm-twins-reel.ts`), Focus Shot goes through the two in the game, and they are being filmed.
  Then Lumiwick, Snoozaku, Prismell.

What follows was written before that yes, and before the mend. Rules read in `claude/game-2-0` at 294ce8074
(`apps/server/src/raid-gloomshade.ts`, `raid-storm-twins.ts`, `packages/shared/src/raid.ts`).

## Inkpurr: five cats, one shadow

`inkpurr-five-cats.jpg` is a still from the game's own raid, in `claude/game-2-0` at 874471830 (the mend is in it).
The friends in it are stand-ins.

- **The shadow can be seen.** It is cat-shaped, ears and all, and falls away from the lantern. A copy in the
  other lantern's light has none.
- **Five cats, not four.** A live raid is always peril 3, and there a party of four meets the real one and
  four copies (`copyCount`). An earlier table here said three copies: that was wrong.
- **They all fit one upright picture** on some nights: the run's seed decides who drifts where. On seed 480
  the real one stands in the upper lantern's light for seven seconds, a copy in the lower one's just as long.
- A hit on a copy pops it and curses whoever hit it. Six hits on the real one with no gap over 1 s, and the
  copies vanish and its core is open for at most 3.6 s. Copies lunge too.

| Line         | What                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Idea         | Five cats, one real. The viewer can find it before the friends do: it has the only shadow        |
| First second | One ink cat bursts, and five land round the friends (in the opening's window)                    |
| Turn         | They hit the wrong one: pop, a curse. Then "Only one has a shadow." and all four go for that one |
| Last picture | The copies gone, one cat left in the lantern light; it melts into its own puddle in a warm glow  |

Party: Lumoth, Pyranda, Tidefin, Auralynx (none of them is in Cragmuff's or Tidelotl's film; none is purple).
Song: `spire`, which no Reel of the set uses. The rod is no longer needed.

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

**Changed after reading the rules again (27 Dec):** a twin that gets up has half its health, over a thousand
points: no party wears that down in a few honest seconds. So two shots with one open cut: they lose the
first try ("...oh."), then "Take two." with both worn down. The finisher is Halcyra's Focus Shot, which goes
through the first twin and hits the one behind it (`raid-storm-twins.ts`, `cast`): line them up, one shot, both
down. Not tried in the game yet.

To build: `health` for a boss that is two (`boss.ts` refuses it today), each with its own share; the big
move that takes both is Wombolder's Landslide or Astrabun's Full Moon, whichever reaches
both. Cragmuff's film ends on one of these two champions' teams already, so look for a third first.

## For both

Real rules, no staged hits; only where they start, when they attack and how worn they are is set, as in
Cragmuff's and Tidelotl's films. The camera is "Góc xa A". No words in the way of a face. About 15 to 17 s,
a 2 s end card. The song: one the two approved boss films don't use.
