/**
 * How much of a goal in Orb Ball is the player's aim, and how much the pull
 * to the goal's mouth (PLAZA_KICK.pull)? And who wins?
 *
 *   npx tsx scripts/perf/plaza-goal-rates.ts           # an empty goal
 *   npx tsx scripts/perf/plaza-goal-rates.ts bots 10   # bots defending, 10°
 *   npx tsx scripts/perf/plaza-goal-rates.ts score 5   # five-minute matches,
 *                                                      # an aim 5° off (sd)
 *
 * The aim is off from the goal's middle by exactly so many degrees, half the
 * shots each way. Empty: from 150 and 300 px (half the pitch) out, all along
 * its width. Bots: the modelled player of plaza-ball-sim.ts, on an 80 ms
 * link, one person with three bots.
 */
import {
  PLAZA_PITCH,
  plazaBallRoll,
  plazaBallStart,
} from "../../packages/shared/src/plaza.js";
import { PLAZA_KICK, plazaKick } from "../../packages/shared/src/plaza-ball.js";
import { BALL_LINKS, playBall } from "./plaza-ball-sim.js";
import { newBallClient } from "./plaza-ball-clients.js";

const P = PLAZA_PITCH,
  MIDDLE = (P.gy0 + P.gy1) / 2,
  share = (n: number, of: number) => `${Math.round((100 * n) / (of || 1))}%`;

/** The share of shots `error` degrees off, `far` px out, that go in (%). */
export function emptyGoalRate(far: number, error: number) {
  let shots = 0,
    goals = 0;
  for (let y = P.y0 + 60; y <= P.y1 - 60; y += 10)
    for (const way of [-1, 1]) {
      const ball = { ...plazaBallStart(), x: P.x1 - far, y },
        a = Math.atan2(MIDDLE - y, far) + (way * error * Math.PI) / 180;
      plazaKick(ball, { x: Math.cos(a), y: Math.sin(a) }, 0);
      let side: 0 | 1 | undefined;
      for (let i = 0; i < 200 && side === undefined; i++)
        side = plazaBallRoll(ball, 0.01);
      shots++;
      if (side === 0) goals++;
    }
  return (100 * goals) / shots;
}

if (process.argv[1]?.endsWith("plaza-goal-rates.ts")) {
  const [what, deg] = process.argv.slice(2),
    seeds = [1, 2, 3, 4, 5, 6, 7, 8],
    { name: _, ...link } = BALL_LINKS[1],
    play = (seed: number, aim: { aimOff?: number; aimError?: number }) =>
      playBall({
        drill: "play",
        client: newBallClient,
        ...link,
        ...aim,
        seed,
        count: 300,
      });
  if (what === "bots") {
    const taken = seeds.flatMap((s) => play(s, { aimError: +deg }).taken),
      row = (from: number, to: number) => {
        const of = taken.filter((k) => k.far >= from && k.far < to);
        return `${share(of.filter((k) => k.in).length, of.length)} of ${of.length}`;
      };
    console.log(`${deg}° off, bots in:`, {
      "under 200 px": row(0, 200),
      "200 to 340 px": row(200, 340),
    });
  } else if (what === "score") {
    const scores = seeds.map((s) =>
      play(s, { aimOff: +deg }).perMinute.map((n) => Math.round(n * 5)),
    );
    console.log(
      `aim ${deg}° (sd), five minutes, you-them:`,
      scores.map((s) => s.join("-")).join(" "),
    );
  } else {
    const errors = [0, 5, 10, 15, 20];
    for (const pull of [0, PLAZA_KICK.pull]) {
      (PLAZA_KICK as { pull: number }).pull = pull;
      for (const far of [150, 300])
        console.log(
          `pull ${pull}°, ${far} px out:`,
          errors
            .map((e) => `${e}° ${Math.round(emptyGoalRate(far, e))}%`)
            .join("  "),
        );
    }
  }
}
