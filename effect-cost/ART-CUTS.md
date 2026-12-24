# Cuts in the art at Low, ranked by what the browser saves

None is on any branch. A cloud container with a software painter, not a phone. 2.0 is 096965e59 with every saving.
"Saved" is ms a frame over the whole test fight at Low, by the paint model (12.3 ms a million pixels covered, 48 a million
of edge across, 8.6 down; R2 0.95), in the squads that have the move. Nothing changes at High: these are Low's alone.
Warnings, true edges and hits stay as they are in every one. Each picture: battle size, and the part that changed most at 3x.
Every picture but the first has the other cuts on too.

| | Move | What goes | Saved at Low | At High | Picture | What it looks like |
|---|---|---|---|---|---|---|
| 1 | Every ultimate | The view no longer dims and tints for 0.75 s | 2.0 (6 in a frame that shows it) | 0 | [low-veil](art-cuts/low-veil.png) | The view stays bright; the move itself is the same |
| 2 | Crystal Cage | One shade under each crystal, not two | 0.25 | 0 | [low-cage](art-cuts/low-cage.png) | Hard to see at battle size |
| 3 | Riptide | The foot's foam in two tones, not three | 0.18 - 0.21 | 0 | [low-riptide](art-cuts/low-riptide.png) | Hard to see at battle size |
| 4 | Sunfire Pillar | One burn left at each spot, not two | 0.21 | 0 | [low-burns](art-cuts/low-burns.png) | A thinner trail |
| 5 | Moth wings (Lumoth) | Two tones, not three | 0.19 - 0.21 | 0 | [low-wings](art-cuts/low-wings.png) | Worse: the brown rim looks thick |
| 6 | Whiteout | 14 drifts, not 19; 5 ice flowers, not 7 | 0.18 | 0 | [low-whiteout](art-cuts/low-whiteout.png) | A plainer ring |
| 7 | Riptide | Every other line of foam on wet floor | 0.11 - 0.12 | 0 | [low-riptide](art-cuts/low-riptide.png) | Worse: the net falls apart into loose lines |
| 8 | Thunderstorm | Four arms to a burn, not five, no white heart | 0.11 | 0 | [low-thunderstorm](art-cuts/low-thunderstorm.png) | A plainer burn |
| 9 | Riptide | One bead of foam on the lip where two were | 0.06 - 0.11 | 0 | [low-riptide](art-cuts/low-riptide.png) | Worse: reads as a string of beads |
| 10 | Riptide | 24 flecks in the surge, not 40 | 0.04 | 0 | [low-riptide](art-cuts/low-riptide.png) | Hard to see |

Tried and dropped: Overgrowth's hedge in 30 bigger clumps, not 40: no saving (+0.08), the bigger clumps cover more.

## Together, live (six rounds, all but the hedge)

They take 4.2 ms off the time between frames (95% range 2.4 - 6.2) and 0.27 ms off our script (0 - 0.55).

| Against main c05b28971, Low, p50 | Between frames | Our script |
|---|---|---|
| No cut | +5.8% (-0.2 to +5.1 ms) | +21% |
| All but the hedge | -4.5% (-4.0 to +0.3 ms) | +15% |

- **Reaches +5% between frames at Low:** cut 1 by itself should (it is 2.0 of the ms; not measured live by itself).
- **Reaches +10% at High:** no cut needed, +3.1%.
- **Reaches the limit on script:** none of these, nor all of them.
