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
- **On hold (27 Dec, 1:05 PM PT, the lead):** no boss is filmed until its look for 2.0 is final. The owner chose new
  looks for Inkpurr, Prismell, Cragmuff and Lumiwick; Tidelotl, Snoozaku and the Storm Twins are still being drawn.
  The fights and timings stay, so fights, cameras and cuts are kept as data.

| Boss        | State                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------- |
| Inkpurr     | `inkpurr-3/` is held; film the same fight again on the new look                                     |
| Storm Twins | `storm-twins-1/`, the story cut only; film again with the mend of the twin's rise (it blinked up)   |
| Lumiwick    | Plan approved by the lead (27 Dec); its width is tried in stills, `width/`                          |
| Snoozaku    | Plan approved by the lead (27 Dec); both views built and tried in stills, `width/`                  |
| Prismell    | Plan approved by the lead (27 Dec); its width is tried in stills, `width/`                          |
| Cragmuff    | `cragmuff-11/` to be filmed again on the new look: same fight, camera and cut, then the owner's yes |
| Tidelotl    | `tidelotl-5/` probably too                                                                          |

## The picture's width, tried in stills (27 Dec)

With the looks of today, for the camera only: nothing in `width/` is a film. Each fight is the game's own; only
where they start, when the boss begins its riddle and when somebody moves is set. Scenes: `snoozaku-reel.ts`,
`prismell-reel.ts` and `lumiwick-reel.ts` on the code branch.

| Boss     | Picture                                                              | Height (units)          | What the stills say                                                                           |
| -------- | -------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------- |
| Snoozaku | `snoozaku-two-views.jpg`: a friend's view above, the Dreamer's below | 1020, still             | Holds the sleeper and both signs. At 930 the friend by the star stands under the Reel's words |
| Prismell | `prismell-follows.jpg`                                               | 1000, follows the light | Best: lamp, first friend, then the shield bursts                                              |
| Prismell | `prismell-heart.jpg`                                                 | 1240, still             | Both friends and the boss, but the lamp is out of sight. Even 1420 cuts the lamp in half      |
| Lumiwick | `lumiwick-fires.jpg`                                                 | 1240, still             | All three fires and the whole boss, ribbons too. At 1100 it is cut at the right               |

The two Snoozaku films are the same fight, tick for tick, but for the code over the Dreamer (a test holds that).
The game's own plate for the code has two paler upright bands where its ends overlap its middle
(`snoozaku-plate-zoomed.jpg`, four times its size): a fault of the game's picture, not of the film.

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

## Lumiwick: three fires, or it never comes down

| Line         | What                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| Idea         | It flies and will not land. Only three fires burning together bring it down                                       |
| First second | What they need: three dead fires and the boss out of reach. Then it dives through them, a road of fire behind it  |
| Turn         | Two fires burn. It turns on the friend at the last one: embers fall on half the ring, they step to the other half |
| Last picture | The third fire catches, it drops between them, one last ultimate; it settles in the middle of the three fires     |

Checked in 2.0's code (`raid-emberwing.ts`, 538db4ec3):

- **True, with one word changed:** the fires need not be lit at the same moment. All three must BURN together. A
  friend stands 2 s in a ring to light it, and stepping out loses it. It burns 5 s, 3.5 s in the last chapter.
- When the second fire catches it turns on whoever is nearest the third, within 0.4 s. The far half of that ring stays
  safe, so "step across and keep lighting" is a real way out.
- While it flies, close blows and ground skills do nothing and most others do half.
- **It can be seen:** ring, flame and fall need no words. Words: "It won't land." then "Light all three."
- The last blow must land within 5 s of the third fire (3.5 s in the last chapter), or a fire is out in the last picture.
- The fires' count is the game's own: the ring that fills round each, and the lines that join them when all three burn.
  We add no counter (the lead).
- **The picture's width:** 1240 units, tried above.
- Not Pyranda or Cindrake: each can light a fire from afar, which spoils the rule for a new viewer.

Party: Shadopus (the last lighter), Mossloth, Mystowl, Glacelle; no Overgrowth. Song: `raid`.

## Snoozaku: only one of them can see the code

| Line         | What                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| Idea         | A code of three signs, and only one friend can see it. The others step where they are told                        |
| First second | A sleeping giant, and a friend steps on the wrong sign: the nightmare hits all four at once                       |
| Turn         | One second shown twice: "What three of them see" (nothing), "What one of them sees" (three signs over their head) |
| Last picture | The third sign lights, Snoozaku wakes, the last ultimate lands; the camera rests on it, awake, over the lit signs |

Checked (`raid-somnara.ts`, `raid-somnara-art.ts`, 538db4ec3):

- **True:** the server sends the code to the Dreamer alone, or to everybody until the dream ends through one skill (Mind Maze, Mystowl's), so Mystowl stays out of the party. One rite,
  Lucid, shows its first sign to others: leave it out.
- **It can be seen:** the signs stand over the Dreamer's head, in the Dreamer's own view only. When the Dreamer calls
  one, everybody sees it beside them and its pad lights up.
- Three signs in the first chapter, five later: film the first. A party has 10 s. A wrong sign costs everybody 26, and
  the next code is new AND goes to another friend. Solved, it is open for 6 s.
- **Built:** a fight can be filmed through any one player's eyes (`sees` in `scene.ts`, `dream.ts`), and the Dreamer
  calls when the film says. Each view needs one line that says whose eyes we look through (the lead).
- The code comes from the fight's seed, so a short, clear one can be looked for: moon, star, moon uses the two pads on
  the right, 360 apart, one above the other, which suits an upright picture. All four pads need about 1290 units.
  With this party in this order seed 8 gives it, and the first of them (Auralynx) dreams.
- The first chapter's end cannot be the raid's end. Either the film stops as it wakes and the big move lands, or the
  fight starts worn down in the last chapter, with five signs. The first it is (the lead).

Party: Coilemur (steps wrong), Auralynx (the Dreamer), Tidefin, Terradon. Not Astrabun: its hop lights a pad from beside it. Song: `lobby`, the slowest one.

## Prismell: pass the sun along

| Line         | What                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Idea         | Their hardest blow does almost nothing, until they pass a sunbeam from friend to friend into its heart |
| First second | An ultimate lands on it, huge, with a tiny number. "That's it?"                                        |
| Turn         | One friend steps into the sunbeam, and it runs on through the next one into its heart                  |
| Last picture | The light reaches the heart, the shield breaks, and the same ultimate lands again with a real number   |

Checked (`raid-prismatail.ts`, 538db4ec3; the light traced with the game's own function):

- **True:** with the shield up it takes 12% of a blow. The beam goes to the nearest friend within 300, then to anyone
  within 300, and into the heart from 260. **Corrected (27 Dec):** one friend is enough. The mirrors stand turned the
  right way as a raid begins, and take the light on from the first friend; an earlier line here said two were needed.
  The light goes through a friend by the boss if one stands there, and that straight line is the better picture.
- So the words must not say that it takes two, or everybody. "Somebody has to stand in the light" is true.
- It must hold for 1.2 s. Then it is open for 5 s. Whoever carries it loses about 6 health a second, and lances
  are aimed at carriers: holding still costs something, and it shows on the health bars.
- **It can be seen:** the beam is drawn from friend to friend. Film the first two chapters: the last has two beams.
- **The picture's width:** the lamp is 650 to the left of the boss: a camera that follows the light, tried above.
- The same ultimate twice, a tiny number and then a real one, is the whole film; everything else is short (the lead).
- The same ultimate twice needs a long wait for its charge. Two friends' big moves are the honest way if it is too long.

Party: Lumoth, Halcyra, Voltkit, Duskveil. Song: `spire`, or `pvp` if it comes out right after Inkpurr's.

## Side by side

| Film        | What is at stake          | What the friends do         | It ends on                        |
| ----------- | ------------------------- | --------------------------- | --------------------------------- |
| Cragmuff    | Its charge                | Hide behind the pillars     | as filmed                         |
| Tidelotl    | The water                 | Stand on the island         | as filmed                         |
| Inkpurr     | Which cat is real         | Look for the shadow         | One cat asleep, one shadow        |
| Storm Twins | The second one waits      | Fell both at once           | Both down                         |
| Lumiwick    | It will not land          | Stand still in three places | The bird between three fires      |
| Snoozaku    | A secret only one can see | Trust the one who knows     | It wakes, over the lit signs      |
| Prismell    | Blows do nothing          | Hold a line and pass light  | The real number, the light inside |

## For both

Real rules, no staged hits; only where they start, when they attack and how worn they are is set, as in
Cragmuff's and Tidelotl's films. The camera is "Góc xa A". No words in the way of a face. About 15 to 17 s,
a 2 s end card. The song: one the two approved boss films don't use.
