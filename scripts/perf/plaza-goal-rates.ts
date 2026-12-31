/**
 * How much of a goal in Orb Ball is the player's aim, and how much the pull
 * to the goal's mouth (PLAZA_KICK.pull)? And how is it to play among bots?
 *
 *   npx tsx scripts/perf/plaza-goal-rates.ts           # an empty goal
 *   npx tsx scripts/perf/plaza-goal-rates.ts bots 10   # bots defending, 10°
 *   npx tsx scripts/perf/plaza-goal-rates.ts play      # five-minute visits:
 *                                                      # goals, crowd, ball
 *
 * The aim is off from the goal's middle by exactly so many degrees, half the
 * shots each way. Empty: from 150 and 300 px (half the pitch) out, all along
 * its width. Bots: the modelled player of plaza-ball-sim.ts, on an 80 ms
 * link, one person with four bots.
 */
import {
  PLAZA_PITCH,
  plazaBallRoll,
  plazaBallStart,
} from "../../packages/shared/src/plaza.js";
import { PLAZA_KICK, plazaKick } from "../../packages/shared/src/plaza-ball.js";
import {
  BALL_LINKS,
  playBall,
  type BallOptions,
  type BallResult,
} from "./plaza-ball-sim.js";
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
      plazaKick(ball, { x: Math.cos(a), y: Math.sin(a) });
      let side: 0 | 1 | undefined;
      for (let i = 0; i < 200 && side === undefined; i++)
        side = plazaBallRoll(ball, 0.01);
      shots++;
      if (side === 0) goals++;
    }
  return (100 * goals) / shots;
}

/** Means over some visits: a goal of yours every so many seconds, the bots'
 * goals a minute, and how crowded it was (PitchCrowd). */
function visits(results: readonly BallResult[]) {
  const mean = (of: (r: BallResult) => number) =>
    results.reduce((a, r) => a + of(r), 0) / results.length;
  return {
    "a goal every (s)": Math.round(60 / mean((r) => r.perMinute[0])),
    "bots' a minute": +mean((r) => r.perMinute[1]).toFixed(2),
    "bots near the ball": +mean((r) => r.crowd).toFixed(2),
    "two or more (%)": Math.round(mean((r) => r.crowded)),
    "you have it (%)": Math.round(mean((r) => r.held)),
    "over 2 s (%)": +mean((r) => r.heldLong).toFixed(1),
    "gap P95 (px)": +mean((r) => r.gapP95).toFixed(1),
  };
}

if (process.argv[1]?.endsWith("plaza-goal-rates.ts")) {
  const [what, deg] = process.argv.slice(2),
    seeds = [1, 2, 3, 4, 5, 6, 7, 8],
    { name: _, ...link } = BALL_LINKS[1],
    play = (
      seed: number,
      aim: Pick<BallOptions, "aimOff" | "aimError" | "style">,
    ) =>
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
  } else if (what === "play") {
    const all = [...seeds, ...seeds.map((n) => n + seeds.length)];
    for (const style of ["shoots", "careful"] as const)
      for (const aimOff of [5, 10, 15])
        console.log(
          `${style}, aim ${aimOff}° (sd):`,
          visits(all.map((s) => play(s, { aimOff, style }))),
        );
    console.log("keeps:", visits(all.map((s) => play(s, { style: "keeps" }))));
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
