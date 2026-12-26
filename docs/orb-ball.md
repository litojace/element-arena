# Orb Ball: the Plaza's pitch

Four bots play two against two on the Plaza's pitch, and people join in on
nobody's side, free to shoot at either goal. Blue defends the left goal, red
the right one. Owner, 25 Dec 2026: make the ball more responsive and precise,
and put the bots in football kits; then, after a few hours with three bots and
people on a side: "đội đá banh bot 4 người trở lại cho cân, người chơi đi vào
tham gia thì chỉ là trung lập thôi đá vô khung thành nào cũng được".

## One match, stepped twice

The ball used to be stepped by the server at 20 steps a second and guessed by
the browser with rules of its own, so a kick went one way on your screen and
another on the server. Now both run the same function:

- `packages/shared/src/plaza-pitch.ts`, `stepPitch`: the ball, the bots and
  the people, 10 ms at a time (`PLAZA_STEP_MS`). Nothing in it is random: what
  makes each match another one is drawn by the server ("Even sides").
- `packages/shared/src/plaza-ball.ts`: one touch, one shot, the dribble and
  the light pull to the goal's mouth, with their numbers.
- `apps/server/src/plaza-pitch.ts`: the match that counts, its four bots, how
  many goals each person has, and what an app is told.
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
  shot aimed up to 3 degrees beside the goal it heads for, either one, is
  turned into its mouth; anything wider is yours. Only the shot's first direction turns, never
  the ball in flight.
- The button is KICK from 84 px and Dash again from 98 px, so it doesn't
  flicker at the edge. What a press does is decided as it is pressed, by the
  same check as the word. One exception: in the first 150 ms of KICK, with the
  ball rolling in behind your run, a press is the dash it was meant for.
- A dash through the ball still shoots.

## Bots and people

- Four bots, always: a keeper and one in the field on each side, never swapped
  or benched (`PITCH_BOTS` in `packages/shared/src/plaza-cast.ts`). A person needs no place: step on and play.
- A person's goal counts for the side whose goal was not hit, so blue against
  red stays honest, and for the person. Their goals this visit stand beside
  their name, a small ball and a number, for everybody at the pitch
  (`plaza-goal-tally.ts`); nothing shows before the first. No coins: it is for
  two friends to race. "GOAL!" has the scorer's name under it when a person
  scored.
- **One bot at a time goes at a person.** The ball is a person's while they
  were the last to touch it and are near, or will clearly be first to it
  (`ballPerson`). The field bot of the side whose goal they run at
  (`sideRunAt`) comes at them; the other one goes along behind, out on the
  flank, never nearer than about 150 px on purpose; both keepers stay home.
  Which goal is judged 150 px ahead of the ball, so a turn on it doesn't swap
  the defender.
- With the ball loose and a person on the pitch, one field bot goes for it and
  the other stands off, beside the lane to its goal. A keeper comes out only
  to a ball no person has, near its goal. With nobody on the pitch both field
  bots play for the ball.
- A bot shoots at the part of the mouth with the most room, and not at all
  while somebody stands in every lane (`openShot`). Two bots shooting at the mouth's middle hit each other for up to
  8 minutes on end with a person looking on; `plaza-pitch.test.ts` plays 15
  minutes of it, three ways.
- People may take the ball off each other as off a bot.
- The bots' kits (`apps/client/src/skins/football-kit.ts`) are cut from each
  champion's own body shapes, so a redrawn body needs no new kit. The kit is
  not a skin: `PlazaProfile.kit` carries it and `skin` stays null, so an app
  that doesn't know kits draws the bot in its own look.

## Apps already out there

A browser says which ball rules it knows when it joins: `ball: 3` since the
bots have weight ("Bots with weight"), 2 in app 1.2. What changed in the
message was only added at the ends of its lists, and what it no longer needs is
still sent, saying "nobody".

- **Apps 1.0 and 1.1** say nothing: they get the first touch, the old message,
  and no KICK. They never knew sides, so they see four bots and play as before.
- **A page open since three bots** is told it is on no side, which it knows
  from the moment before one joined: no shirt, no arrows, KICK pulls to
  whichever goal the shot heads for. It guesses the bots' next steps by the
  old rules between two messages, so they glide a little more.
- **A new page on a server not yet replaced** (a deploy's couple of minutes)
  leaves the benched bot out of the game and shows no count.

`tests/unit/plaza-ball-link.test.ts` plays an app 1.1, kept as it shipped
(`tests/fixtures/plaza-ball-app-1-1.ts`), against today's server, and holds
its ball to what it was.

## Measured

`npx tsx scripts/perf/plaza-ball-sim.ts` (about a minute): the real
`PlazaWorld` and the browser's own code over a modelled link, 200 shots and
180 s of play each. The gap is how far the ball you see is from the server's,
both at the moment the server plays your inputs. Before is main at 0bd82044
(its own server), seed 7; after is seed 7 with today's bots and free people,
whose shots are to the pixel those of the three-bot game.

| Round trip | Gap after a shot, P95 | Gap in play, P95 | Shots at an empty goal that go in |
| ---------- | --------------------- | ---------------- | --------------------------------- |
| 0 ms       | 107 → 5 px            | 112 → 5 px       | 24 → 97%                          |
| 80 ms      | 120 → 9 px            | 138 → 7 px       | 24 → 92%                          |
| 200 ms     | 143 → 18 px           | 196 → 7 px       | 22 → 91%                          |

The modelled player aims with a person's hand (5 degrees off, a run-up 8 px to
a side). The ball leaves your foot 20 to 24 ms after you reach it, one or two
frames, as before. After a shot it is never more than 26 px out; the largest
gap in play is the ball going back to the centre a frame apart. An app 1.1 on
today's server: P95 31, 39 and 50 px after a shot, 25 to 37% in.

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
| Bots in, under 200 px   | 16%  | 19%  | 11% | 3%  | 1%  |
| Bots in, 200 to 340 px  | 5%   | 19%  | 1%  | 0%  | 0%  |

The goal is 130 px wide: from half the pitch its posts are 12 degrees off its
middle, so 5 degrees off goes in without any help. A pull of 8 degrees, tried
first, put 82% of the shots 15 degrees off in from there.

(Straight at the middle is at the keeper: 5 degrees off beats it.)

### One person among the bots

`npx tsx scripts/perf/plaza-goal-rates.ts play`: five-minute visits on an
80 ms link, 16 seeds (three bots' careful player: 12). Three modelled people:
one who shoots or boots the ball as soon as they can, a careful one who walks
it into the open and shoots only from near, and one who only keeps it.
"Near the ball" is within 90 px.

| Aim off by (sd)                          | Four bots, once | Three bots | Now       |
| ---------------------------------------- | --------------- | ---------- | --------- |
| Shoots, 5°: a goal of yours every        | 75 s            | 47 s       | 23 s      |
| Shoots, 10°                              | 72 s            | 67 s       | 31 s      |
| Shoots, 15°                              | 80 s            | 91 s       | 47 s      |
| Careful, 5°                              | not measured    | 162 s      | 23 s      |
| Careful, 10°                             | not measured    | 125 s      | 35 s      |
| Careful, 15°                             | not measured    | 188 s      | 47 s      |
| Bots near the ball, mean (shoots, 10°)   | 1.17            | 0.83       | 0.80      |
| Two or more there, of the time           | 39%             | 18%        | 14%       |
| You have the ball, of the time           | 5%              | 17%        | 24%       |
| … in spells of over 2 s                  | 0.1%            | 2.5%       | 3.1%      |
| … by one who only keeps it, spells > 2 s | not measured    | 20%        | 30%       |
| The bots' own goals                      | not measured    | 0.5 / min  | 0.2 / min |

A person's shot is what moves the score now.

### Even sides

`npx tsx scripts/perf/plaza-bots-alone.ts 200` plays the four bots alone, so
many half-hours, each with its own dice. On main at 2d25b27d there was one
match, the same each time (8–3 in half an hour); "before" is that code from 60
different starts.

| The bots alone            | Before      | Now           |
| ------------------------- | ----------- | ------------- |
| Blue's share of the goals | 57% (± 3.4) | 49.6% (± 1.2) |
| A goal every              | 133 s       | 53 s          |

Four things lean on a side if nobody watches them:

- **Who comes first.** Two bots at the ball in the same step were played in
  the order they are listed, blue first. Now the nearest goes first
  (`inTurn`), and of two field bots as near to a loose ball the one attacking
  goes for it (`second`). A match turned half round, blue where red stood, is
  now the same match turned half round: `plaza-pitch.test.ts` plays both.
- **The misses.** Each shot of a bot goes wrong by its number (`shots`), and
  one more turns the next miss on the same way round. That is no matter with
  the bots alone, but one side won 59% with a person standing at the pitch's
  edge. Now it is counted up or down, as the server draws at each kick-off,
  and from a number it draws: that also makes every match another one. (Drawing each miss
  by itself was tried: a person scored 5% less.)
- **A shot's corner.** With both corners as open it was always the lower one;
  now it is the far one.
- **One match says little.** Even sides end 8–3 often enough: measure many.

The bots alone booted the ball from end to end. Now that side's bots rest for
0.42 s when it comes into their end (`ALONE`), so more of it is played. Only
then: with somebody at the ball it has to come loose for them, and booting
less cost them 11 to 20% of their goals. "At the ball" is a person within
150 px of it (`ALONE.near`). While it was anybody on the pitch, somebody who
only stood at its edge saw one goal in about nine minutes; now one in 80 s.

### Bots with weight

Owner, 25 Dec 2026: "tránh bot đá banh bị giật giật nhé, kiểu như di chuyển
nhanh hoặc đổi vị trí nhanh quá". `npx tsx scripts/perf/plaza-bot-jerks.ts`
counts it as a 60 fps browser draws it on an 80 ms link, each bot a minute,
eight matches of two minutes. "Before" is the even sides without the rest of
this section:

| Each bot, a minute                      | Nobody playing | One person | Two people |
| --------------------------------------- | -------------- | ---------- | ---------- |
| Turns back on its way                   | 54 → 13        | 74 → 26    | 63 → 25    |
| … and again within 0.75 s (to and fro)  | 36 → 1.9       | 56 → 5.3   | 42 → 6.7   |
| Speed jumps (over 100 px/s in a frame)  | 193 → 1.4      | 194 → 1.2  | 147 → 0.8  |
| Frames drawn faster than it can run     | 5.2 → 1.0      | 5.3 → 0.5  | 83 → 1.4   |
| Changes of its picture (front, side, …) | 126 → 35       | 169 → 59   | 141 → 54   |
| … and back within 0.3 s                 | 84 → 0.3       | 121 → 0.8  | 92 → 0.5   |

- **A body turns and gathers speed** (`PITCH_WEIGHT`, `steer`): the stick a
  bot pushes turns and grows by so much a second, eases off as it arrives, and
  a bot that is where it wants to be stands still until that is 60 px off.
- **A job is kept** (`PITCH_JOB`, `jobFor`): guard, go for the ball, stand off
  above or below it. Another one has to be clearly better, or this one 0.8 s
  old.
- **It faces one way:** only a clear push to a side turns it.
- **On your screen** the glide to the server's news has a speed of its own that
  never jumps (`glideOn`), and a bot's picture follows its drawn way, with a
  margin and a short wait (`stepBotView`).

`tests/unit/plaza-bot-jerks.test.ts` holds the numbers.

With a person on the pitch, 144 visits of five minutes in each of the six
styles above: a goal of theirs every 30.9 s (31.2 before; each style ± 5 to
6%). The bots' own goals with somebody who shoots are as many as before, 0.21
to 0.26 a minute; with a careful one about half, 0.12 to 0.13, for the keepers
read a shot better.

**Apps that don't know this** (1.2 says `ball: 2`, this one 3) would guess the
bots' next steps by their old thinking and jerk more. So the server looks
ahead for them (`plaza-pitch-ahead.ts`): the way it sends for a bot is the mean
of its next 200 ms, and its next thought is when it next shoots. App 1.2 with
one person playing: to and fro 56 → 34 a minute, speed jumps 194 → 93, flips
of the picture 121 → 76; worse are the frames over full speed, 5 → 41, and its
ball's gap, P95 5.3 → 5.7 px at 0 ms, 7.8 → 10.8 at 80 ms, 6 → 32 at 200 ms.
So the 1.2 that goes to
the stores is one built after this change, not build 587. Apps 1.0 and 1.1 draw the bots as walkers: speed jumps 124 → 15, to and fro
28 → 3.

### What it costs

In a cloud container, not on a phone, with three bots. The server's Plaza step, of its 50 ms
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
where no HUD box, nor a toast up at the time, touches the words at any point of
their rise, always under the top row; with the goal off the screen,
that is the edge on its side. The keeper always stands there, and often the
scorer: the sign steps aside for them, by at most 180 px of the screen more
than it needs for the HUD. It is worked out once, from the boxes the name
tags already use, and kept in screen pixels while it shows. News of a goal
reaches everyone in the Plaza: only those within 200 px of the pitch see the
sign. There it is all that tells a goal: no toast and no news line stand over
the match (a hidden line says it to a screen reader). Any other toast, such as
the day's first goal's coins, shows under the header there on a phone, not in
the pitch's middle.
