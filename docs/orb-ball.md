# Orb Ball: the Plaza's pitch

Two against two on the Plaza's pitch: you and a bot against two bots. Blue
defends the left goal, red the right one. Owner, 25 Dec 2026: make the ball
more responsive and precise, three bots instead of four, and bots in football
kits.

## One match, stepped twice

The ball used to be stepped by the server at 20 steps a second and guessed by
the browser with rules of its own, so a kick went one way on your screen and
another on the server. Now both run the same function:

- `packages/shared/src/plaza-pitch.ts`, `stepPitch`: the ball, the bots and
  the people, 10 ms at a time (`PLAZA_STEP_MS`). Nothing in it is random.
- `packages/shared/src/plaza-ball.ts`: one touch, one shot, the dribble and
  the light pull to the goal's mouth, with their numbers.
- `apps/server/src/plaza-pitch.ts`: the match that counts, who plays on which
  side, and what an app is told.
- `apps/client/src/plaza/plaza-ball-view.ts`: the browser's copy. Your screen
  runs a network trip ahead of the server, so on each snapshot it starts from
  the server's ball and runs on to your moment, with the path you walked and
  the shots you took. What is left over glides in over 0.09 s.
- `apps/client/src/plaza/orb-ball.ts`: the few calls `plaza-scene.ts` makes.

Away from the pitch no news of the ball comes and none of this runs.

## Playing

- Run into the ball to dribble: it stays in front of you, the way you push.
- With the ball at your feet **Dash is KICK** (the same button and the same
  Shift key). It shoots the way you push; standing, straight at the ball. A
  shot aimed up to 3 degrees beside the goal you attack is turned into its
  mouth; anything wider is yours. Only the shot's first direction turns, never
  the ball in flight.
- The button is KICK from 84 px and Dash again from 98 px, so it doesn't
  flicker at the edge. What a press does is decided as it is pressed, by the
  same check as the word. One exception: in the first 150 ms of KICK, with the
  ball rolling in behind your run, a press is the dash it was meant for.
- A dash through the ball still shoots.

## Sides, bots and people

- Three bots. Stay on the pitch for 0.7 s and you play, on the shorter side;
  2.5 s off it and your place goes back to a bot. A bot is swapped at the
  touchline, never with the ball at its feet. More than four people may play;
  with nobody there the three play on.
- A bot whose place is taken waits south of the pitch in its kit, facing the
  game; it stretches now and then and hops at a goal
  (`apps/client/src/plaza/pitch-bench.ts`). You walk through it.
- A small shirt by your name (stripes blue, hoops red) says which side you
  are on, and three arrows on the grass run into the goal you attack
  (`plaza-side-mark.ts`): shape, not colour alone. Both are painted once.
- The bots' kits (`apps/client/src/skins/football-kit.ts`) are cut from each
  champion's own body shapes, so a redrawn body needs no new kit. The kit is
  not a skin: `PlazaProfile.kit` carries it and `skin` stays null, so an app
  that doesn't know kits draws the bot in its own look.

## Apps already in the stores

A browser says which ball rules it knows when it joins (`ball: 2`). One that
says nothing gets the first touch, the old message, and no KICK.
`tests/unit/plaza-ball-link.test.ts` plays an app 1.1, kept as it shipped
(`tests/fixtures/plaza-ball-app-1-1.ts`), against today's server, and holds
its ball to what it was.

## Measured

`npx tsx scripts/perf/plaza-ball-sim.ts` (about a minute): the real
`PlazaWorld` and the browser's own code over a modelled link, 200 shots and
180 s of play each. The gap is how far the ball you see is from the server's,
both at the moment the server plays your inputs. Before is main at 0bd82044
(four bots, its own server), seed 7; after is seed 7 for the shots and the
mean of seeds 7 to 10 for the play.

| Round trip | Gap after a shot, P95 | Gap in play, P95 | Shots at an empty goal that go in |
| ---------- | --------------------- | ---------------- | --------------------------------- |
| 0 ms       | 107 → 5 px            | 112 → 5 px       | 24 → 94%                          |
| 80 ms      | 120 → 8 px            | 138 → 7 px       | 24 → 93%                          |
| 200 ms     | 143 → 14 px           | 196 → 5 px       | 22 → 94%                          |

The modelled player aims with a person's hand (5 degrees off, a run-up 8 px to
a side). The ball leaves your foot 20 to 24 ms after you reach it, one or two
frames, as before. After a shot it is never more than 24 px out; the largest
gap in play is the ball going back to the centre a frame apart. An app 1.1 on
today's server: P95 32, 39 and 51 px after a shot, 30 to 34% in.

A shot still on its way when a snapshot leaves the server isn't in it, even
when its moment has passed there. The browser knows by the last input the
server has heard (`ack`) and plays the shot again from there; otherwise the
ball slid back toward your feet for a moment (3 shots in 200 at 200 ms).

### Aim

`npx tsx scripts/perf/plaza-goal-rates.ts`: a shot off the middle of the goal
by exactly so much. Empty goal, from all along the pitch's width:

| Off the middle          | 0°   | 5°   | 10° | 15° | 20° |
| ----------------------- | ---- | ---- | --- | --- | --- |
| Near (150 px), no pull  | 100% | 100% | 87% | 56% | 33% |
| Near, with the pull     | 100% | 100% | 87% | 56% | 38% |
| Half the pitch, no pull | 100% | 100% | 59% | 0%  | 0%  |
| Half the pitch, with it | 100% | 100% | 82% | 0%  | 0%  |
| Bots in, under 200 px   | 14%  | 13%  | 10% | 0%  | 2%  |
| Bots in, 200 to 340 px  | 3%   | 7%   | 1%  | 0%  | 0%  |

The goal is 130 px wide: from half the pitch its posts are 12 degrees off its
middle, so 5 degrees off goes in without any help. A pull of 8 degrees, tried
first, put 82% of the shots 15 degrees off in from there.

One person and a bot against two bots, five minutes, 80 ms, eight matches:

| Aim off by (sd) | You–them                        |
| --------------- | ------------------------------- |
| 5°              | 6-3 5-3 9-3 7-3 5-3 5-3 8-2 9-3 |
| 10°             | 6-3 2-3 2-2 2-2 6-3 8-1 3-4 8-1 |
| 15°             | 4-1 2-3 1-4 2-1 0-4 2-5 4-5 1-4 |

(The pitch has no clock: a match is as long as you stay.)

### What it costs

In a cloud container, not on a phone. The server's Plaza step, of its 50 ms
tick, mean: 0.14 → 0.08 ms with one person on the pitch, 1.09 → 0.24 ms with 4
there and 30 elsewhere, 1.27 → 0.27 ms with 10 and 30. Walking got cheaper for
everybody: a body looks only at the obstacles and hurdles near it.

Your own walk and the ball in the browser, script a second: 0.55 ms before;
0.45 on a fast link, 0.71 with the ball 150 ms ahead of the news, 1.11 with
270 ms (a 200 ms round trip and its jitter; one snapshot's replay is about
0.1 ms). The goals' nets, laid out once instead of in every frame, save more
than that. Painting the net's slices as pictures was tried and dropped: a
frame's script went from about 7.5 to 13.5 ms at 4x CPU slowdown.

Away from the pitch none of it runs.

## "GOAL!" is always whole

The sign stands at the goal the ball went into, on the pitch's side of its
mouth. When it is scored, `plaza-goal-sign.ts` finds the nearest place to that
where no HUD box, nor the toast that says you scored, touches the words at any
point of their rise, always under the top row; with the goal off the screen,
that is the edge on its side. It is worked out once, from the boxes the name
tags already use, and kept in screen pixels while it shows. News of a goal
reaches everyone in the Plaza: only those within 200 px of the pitch see the
sign.
