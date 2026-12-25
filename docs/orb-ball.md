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
  shot aimed up to 8 degrees beside the goal you attack is turned into its
  mouth; anything wider is yours.
- A dash through the ball still shoots.

## Sides, bots and people

- Three bots. Stay on the pitch for 0.7 s and you play, on the shorter side;
  2.5 s off it and your place goes back to a bot. A bot is swapped at the
  touchline, never with the ball at its feet. More than four people may play;
  with nobody there the three play on.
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
(four bots, its own server); after is the mean of seeds 7 to 10 for the play.

| Round trip | Gap after a shot, P95 | Gap in play, P95 | Shots at an empty goal that go in |
| ---------- | --------------------- | ---------------- | --------------------------------- |
| 0 ms       | 107 → 4 px            | 112 → 4 px       | 24 → 98%                          |
| 80 ms      | 120 → 8 px            | 138 → 7 px       | 24 → 94%                          |
| 200 ms     | 143 → 14 px           | 196 → 5 px       | 22 → 96%                          |

The modelled player aims with a person's hand (5 degrees off, a run-up 8 px to
a side). The ball leaves your foot 20 to 26 ms after you reach it, one or two
frames, as before. After a shot it is never more than 24 px out; the largest
gap in play is the ball going back to the centre a frame apart. An app 1.1 on
today's server: P95 32, 39 and 51 px after a shot, 30 to 34% in.

A shot still on its way when a snapshot leaves the server isn't in it, even
when its moment has passed there. The browser knows by the last input the
server has heard (`ack`) and plays the shot again from there; otherwise the
ball slid back toward your feet for a moment (3 shots in 200 at 200 ms).

Cost: with 1 or 4 people on the pitch the server's step takes 0.1 ms more of its
50 ms tick than main's; the browser spends 8 to 10 ms of script a second beside
the pitch and none away from it (cloud container, not a phone).
