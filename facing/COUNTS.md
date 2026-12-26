# Steady facing: turns a second, as drawn

Main edbdff807 against the same build with `battle/steady-facing.ts`.
Each cell is turns / jerks a second (a jerk: turned back to the view it had
within 0.35 s). The game's own server code in the page, chance seeded, 844x390,
Low graphics, 30 pictures a second; 20 s a fight.

| Fight | Fighter | Main | Mended |
| --- | --- | --- | --- |
| Duel, Hard, seed 1 | Pyranda | 6.9 / 2.3 | 0.3 / 0.1 |
| Duel, Hard, seed 1 | Mystowl | 7.9 / 3.0 | 0.4 / 0.1 |
| Duel, Hard, seed 2 | Mossloth | 4.5 / 2.5 | 1.5 / 0.8 |
| Duel, Hard, seed 2 | Voltkit | 8.3 / 2.9 | 1.8 / 0.9 |
| Duel, Normal, seed 3 | Sunbara | 5.7 / 2.4 | 1.6 / 0.5 |
| Duel, Normal, seed 3 | Cindrake | 2.4 / 1.0 | 1.4 / 0.4 |
| 2v2, Hard, seed 1 | Pyranda | 5.7 / 2.5 | 2.1 / 0.6 |
| 2v2, Hard, seed 1 | Mystowl | 1.1 / 0.7 | 0.5 / 0.1 |
| 2v2, Hard, seed 1 | Astrabun | 3.9 / 1.9 | 1.9 / 0.7 |
| 2v2, Hard, seed 1 | Pangrove | 3.2 / 1.4 | 1.2 / 0.3 |
| 2v2, Hard, seed 2 | Mossloth | 4.7 / 2.6 | 2.2 / 1.2 |
| 2v2, Hard, seed 2 | Voltkit | 4.0 / 2.4 | 1.6 / 0.4 |
| 2v2, Hard, seed 2 | Terradon | 3.8 / 1.2 | 1.8 / 0.2 |
| 2v2, Hard, seed 2 | Lumoth | 9.4 / 3.8 | 2.2 / 1.3 |
| Mean, bots, duel | 6 fighters | 6.0 / 2.4 | 1.2 / 0.5 |
| Mean, bots, teams | 8 fighters | 4.5 / 2.1 | 1.7 / 0.6 |

## Second round: you, a runaway, a raid (turns / jerks a second)

The first round's person row (2.8 / 2.6 to 0.1 / 0.0) is withdrawn: the tool
applied your inputs late. Below, the server takes them before each tick, as it
does in a match. Bots never went through that path; their rows stand.

| Fight | Fighter | Main | Watches 0.55 s | Watches 0.35 s |
| --- | --- | --- | --- | --- |
| You walk to and fro, attack held, 16 s | Pyranda | 4.4 / 3.2 | 1.0 / 0.0 | 1.0 / 0.0 |
| The same | Terradon | 3.1 / 1.4 | 1.0 / 0.0 | 2.8 / 0.8 |
| You run away and tap every 0.9 s, 5 s | Pyranda | 2.4 / 1.2 | 2.2 / 1.0 | 2.2 / 0.0 |
| Raid, Cragmuff, Hard bots, 20 s | Pyranda | 4.9 / 3.1 | 0.8 / 0.4 | 1.0 / 0.4 |
| The same | Astrabun | 6.3 / 3.1 | 2.4 / 0.3 | 2.2 / 0.3 |
| The same | Mystowl | 6.6 / 3.1 | 0.6 / 0.4 | 0.6 / 0.3 |
| The same | Pangrove | 5.3 / 2.3 | 2.0 / 0.5 | 1.9 / 0.4 |

The runaway's 3 s in the film: backwards 14% of the time on main (0.17 s at the
longest), 77% with 0.55 s (0.67 s), 57% with 0.35 s (0.47 s).

With the attack held, 0.35 s is too short for the slowest attacks: replayed
through the rule, your own Cindrake, Wombolder and Terradon turn 3 to 4 times a
second again. Terradon's row shows it in the game.

## Trails, walking backwards

Specks a fighter sheds in 4.5 s of a real fight on High, thrown clearly behind
(or ahead of) the walk. "Facing": opposite the face, as on main.

| Trail | Facing: behind / ahead | Mended: behind / ahead |
| --- | --- | --- |
| leaf | 4 / 20 | 15 / 2 |
| petal | 0 / 20 | 28 / 0 |
| star | 0 / 25 | 15 / 0 |
| bubble | 0 / 17 | 15 / 0 |
| confetti | 0 / 10 | 17 / 0 |
| dust | 0 / 28 | 24 / 0 |
| snow | 0 / 15 | 18 / 0 |
| pixel | 4 / 17 | 13 / 1 |
| jet | 0 / 30 | 18 / 0 |
| void | 0 / 18 | 11 / 2 |
| spice | 0 / 19 | 24 / 0 |
| ember | 0 / 11 | 15 / 0 |
| lily | 0 / 16 | 11 / 0 |
| coin | 0 / 17 | 20 / 0 |
| page | 0 / 14 | 15 / 0 |
| nova-vanguard | sheds only in a dash | sheds only in a dash |
| sky-pirates | 0 / 23 | 26 / 1 |
| hon-viet | 0 / 22 | 18 / 0 |
| stars-stripes | 0 / 11 | 5 / 0 |
| sun-dynasty | 0 / 7 | 8 / 0 |
| wa-no-kokoro | 0 / 16 | 18 / 0 |
| arirang | 0 / 16 | 20 / 0 |
| hua-yun | 0 / 11 | 9 / 0 |
| alma-mexicana | 0 / 10 | 16 / 0 |

The few ahead in the mended column are a champion's own sparks or random spread.
`tests/unit/trail-back.test.ts` holds every skin that has a trail to this.
