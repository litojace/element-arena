/**
 * Searches Orb Ball set-ups for a Reel shot offline, by the pitch's own
 * rules (packages/shared/src/plaza-pitch.ts): bots laid where the scene lays
 * them, one person running onto a loose ball and shooting as the recorder's
 * `shoot` deed does (plaza-direct.ts). Prints the set-ups that score.
 *
 *   npx tsx scripts/instagram/reels-2-0/tools/orb-shot-search.ts
 */
import {
  pitchMatch,
  stepPitch,
  type PitchBot,
  type PitchKick,
  type PitchPerson,
} from "../../../../packages/shared/src/plaza-pitch";
import {
  plazaBody,
  plazaStep,
  PLAZA_STEP_MS,
  type PlazaBody,
} from "../../../../packages/shared/src/plaza";

type P = [number, number];
interface Setup {
  ball: P;
  from: P;
  aim: P;
  keeper1: P;
  field1: P;
  keeper0: P;
  field0: P;
  cone: number;
}

const bot = (
  id: number,
  side: 0 | 1,
  keeper: boolean,
  [x, y]: P,
): PitchBot => ({
  id,
  side,
  keeper,
  body: plazaBody(x, y),
  stick: { x: 0, y: 0 },
  aim: { x: side === 0 ? 1 : -1, y: 0 },
  rest: 0,
  job: 0,
  kept: 0,
});

export function play(s: Setup, seconds = 3.5) {
  const m = pitchMatch(0);
  Object.assign(m.ball, { x: s.ball[0], y: s.ball[1], vx: 0, vy: 0, lock: 0 });
  m.bots = [
    bot(-1, 0, true, s.keeper0),
    bot(-2, 0, false, s.field0),
    bot(-3, 1, true, s.keeper1),
    bot(-4, 1, false, s.field1),
  ];
  const me: PlazaBody = plazaBody(s.from[0], s.from[1]);
  const log: { t: number; x: number; y: number; stick: P }[] = [
    { t: 0, x: me.x, y: me.y, stick: [0, 0] },
  ];
  const kicks: PitchKick[] = [];
  let shot = false,
    stick: P = [0, 0];
  const person: PitchPerson = {
    id: 1,
    rules: 3,
    at(t) {
      let a = log[0];
      for (const e of log) if (e.t <= t) a = e;
      return {
        x: a.x,
        y: a.y,
        z: 0,
        speed: 200,
        dash: 0,
        stick: { x: a.stick[0], y: a.stick[1] },
      };
    },
    kicks: (from, to) => kicks.filter((k) => k.t >= from && k.t < to),
  };
  const BEHIND = 34;
  for (let t = 0; t < seconds * 1000; t += PLAZA_STEP_MS) {
    // The person decides once a frame (30/s), as the recorder does.
    if (t % 30 < PLAZA_STEP_MS && !shot) {
      const b = m.ball,
        gx = s.aim[0] - b.x,
        gy = s.aim[1] - b.y,
        g = Math.hypot(gx, gy),
        spot: P = [b.x - (gx / g) * BEHIND, b.y - (gy / g) * BEHIND],
        off = Math.hypot(spot[0] - me.x, spot[1] - me.y);
      stick =
        off < 22
          ? [gx / g, gy / g]
          : [(spot[0] - me.x) / off, (spot[1] - me.y) / off];
      const bx = b.x - me.x,
        by = b.y - me.y,
        d = Math.hypot(bx, by);
      if (t > 0 && d < 70 && (bx * gx + by * gy) / (d * g) > s.cone) {
        kicks.push({ t, aim: { x: gx / g, y: gy / g } });
        shot = true;
      }
    }
    if (shot) stick = [0, 0];
    plazaStep(me, { x: stick[0], y: stick[1] }, PLAZA_STEP_MS / 1000);
    log.push({ t: t + PLAZA_STEP_MS, x: me.x, y: me.y, stick });
    const goal = stepPitch(m, [person], PLAZA_STEP_MS);
    if (goal)
      return {
        goal: goal.side,
        t: (t + PLAZA_STEP_MS) / 1000,
        shot,
        scorer: goal.scorer,
      };
  }
  return { goal: null, t: seconds, shot, scorer: null };
}

if (process.argv[1]?.endsWith("orb-shot-search.ts")) {
  const hits: string[] = [];
  for (const bx of [2300, 2340, 2380, 2420])
    for (const by of [960, 1000, 1040])
      for (const ay of [860, 870, 880, 920, 930, 940])
        for (const k1 of [900, 947]) {
          const s: Setup = {
            ball: [bx, by],
            from: [bx - 70, 1215],
            aim: [2600, ay],
            keeper1: [2544, k1],
            field1: [2240, 720],
            keeper0: [2016, 900],
            field0: [2120, 800],
            cone: 0.6,
          };
          const r = play(s);
          if (r.goal === 0 && r.scorer === 1)
            hits.push(
              `${JSON.stringify(s.ball)} aim ${ay} k1 ${k1} -> goal at ${r.t}s`,
            );
        }
  console.log(hits.length ? hits.join("\n") : "none");
}
