# Steady facing: turns a second, as drawn

Main edbdff807 against the same build with `battle/steady-facing.ts`, one tool
for all: the game's own server code in the page, your inputs through the
server's queue as in a match, chance seeded, 844x390, Low graphics, 30 pictures
a second. Cells are turns / jerks a second (a jerk: turned back to the view it
had within 0.35 s). A fighter now faces its aim until its own next basic can
come (the server's `basicAt`) plus 0.09 s, 0.35 to 0.6 s after the attack's pose.

## The attack held, walking to and fro past a foe, 12 s

"Flips": of the gaps between two shots, how many showed the fighter turned to its walk.

| Champion | Main | Mended | Flips, main | Flips, mended |
| --- | --- | --- | --- | --- |
| Astrabun | 4.4 / 3.3 | 0.9 / 0.0 | 17 of 29 | 0 of 29 |
| Auralynx | 5.1 / 3.9 | 0.9 / 0.0 | 17 of 35 | 0 of 35 |
| Cindrake | 3.6 / 1.8 | 1.0 / 0.0 | 14 of 23 | 0 of 23 |
| Coilemur | 5.2 / 3.8 | 1.0 / 0.0 | 20 of 33 | 0 of 33 |
| Duskveil | 5.2 / 3.9 | 0.9 / 0.0 | 17 of 35 | 0 of 35 |
| Glacelle | 5.2 / 4.1 | 1.0 / 0.0 | 20 of 37 | 0 of 37 |
| Halcyra | 4.7 / 3.6 | 0.9 / 0.0 | 14 of 32 | 0 of 32 |
| Lumoth | 5.5 / 4.4 | 1.0 / 0.1 | 20 of 39 | 0 of 39 |
| Mossloth | 5.8 / 4.6 | 1.0 / 0.0 | 17 of 39 | 0 of 39 |
| Mystowl | 4.6 / 3.5 | 1.0 / 0.0 | 17 of 31 | 0 of 31 |
| Pangrove | 3.4 / 2.3 | 1.0 / 0.0 | 16 of 26 | 0 of 26 |
| Pyranda | 4.2 / 3.2 | 1.0 / 0.0 | 12 of 28 | 0 of 28 |
| Shadopus | 5.8 / 4.5 | 1.0 / 0.0 | 22 of 39 | 0 of 39 |
| Sunbara | 5.4 / 4.1 | 1.0 / 0.0 | 19 of 35 | 0 of 35 |
| Terradon | 3.2 / 1.5 | 1.0 / 0.0 | 12 of 20 | 0 of 20 |
| Tidefin | 6.9 / 5.7 | 1.0 / 0.0 | 21 of 51 | 0 of 51 |
| Voltkit | 6.1 / 5.0 | 1.0 / 0.0 | 19 of 44 | 0 of 44 |
| Wombolder | 3.6 / 1.7 | 0.9 / 0.0 | 12 of 22 | 0 of 22 |

## Running from a foe, a tap every 0.9 s

Counts over 5 s; walking backwards over the 3 s in the film.

| Champion | Main | Mended | Backwards, main | Backwards, mended |
| --- | --- | --- | --- | --- |
| Pyranda | 2.4 / 1.2 | 2.2 / 0.6 | 14%, at most 0.17 s | 69%, at most 0.60 s |
| Terradon | 2.4 / 1.2 | 2.2 / 1.0 | 13%, at most 0.13 s | 82%, at most 0.73 s |
| Cindrake | 2.4 / 1.2 | 2.2 / 1.0 | 13%, at most 0.13 s | 78%, at most 0.70 s |
| Wombolder | 2.4 / 1.2 | 2.2 / 1.0 | 13%, at most 0.13 s | 79%, at most 0.70 s |

Trials with one hold for everyone, Pyranda: 0.55 s 77% (0.67 s), 0.35 s 57%
(0.47 s); but at 0.35 s Terradon flips again with the button held.

## Bots, 20 s

| Fight | Fighter | Main | Mended |
| --- | --- | --- | --- |
| Duel, Hard, seed 1 | Pyranda | 6.9 / 2.3 | 0.3 / 0.1 |
| Duel, Hard, seed 1 | Mystowl | 7.8 / 3.0 | 0.4 / 0.1 |
| Duel, Hard, seed 2 | Mossloth | 4.5 / 2.5 | 1.6 / 0.9 |
| Duel, Hard, seed 2 | Voltkit | 8.1 / 2.6 | 1.8 / 0.8 |
| Duel, Normal, seed 3 | Sunbara | 5.8 / 2.3 | 1.6 / 0.4 |
| Duel, Normal, seed 3 | Cindrake | 2.2 / 0.9 | 1.6 / 0.5 |
| 2v2, Hard, seed 1 | Pyranda | 6.1 / 2.4 | 1.4 / 0.4 |
| 2v2, Hard, seed 1 | Mystowl | 1.4 / 0.9 | 0.6 / 0.1 |
| 2v2, Hard, seed 1 | Astrabun | 4.8 / 2.5 | 1.1 / 0.1 |
| 2v2, Hard, seed 1 | Pangrove | 4.0 / 2.4 | 1.0 / 0.1 |
| 2v2, Hard, seed 2 | Mossloth | 4.2 / 1.9 | 1.4 / 0.1 |
| 2v2, Hard, seed 2 | Voltkit | 1.1 / 0.3 | 0.6 / 0.1 |
| 2v2, Hard, seed 2 | Terradon | 5.2 / 2.3 | 1.6 / 0.2 |
| 2v2, Hard, seed 2 | Lumoth | 6.9 / 3.9 | 1.4 / 0.8 |
| Raid, Cragmuff, Hard bots | Pyranda | 5.3 / 3.5 | 1.0 / 0.4 |
| Raid, Cragmuff, Hard bots | Mystowl | 5.5 / 3.5 | 0.6 / 0.2 |
| Raid, Cragmuff, Hard bots | Astrabun | 6.8 / 3.6 | 2.1 / 0.4 |
| Raid, Cragmuff, Hard bots | Pangrove | 5.0 / 2.5 | 1.8 / 0.1 |
| Mean, duels | 6 fighters | 5.9 / 2.3 | 1.2 / 0.5 |
| Mean, 2v2 | 8 fighters | 4.2 / 2.1 | 1.1 / 0.2 |
| Mean, raid | 4 fighters | 5.7 / 3.3 | 1.4 / 0.3 |

The two raids are not the same fight step by step (why was not looked into);
the duels and 2v2s are, but for at most 2 of 600 pictures.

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
