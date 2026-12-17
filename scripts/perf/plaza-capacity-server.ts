/**
 * Server cost of one Plaza at N visitors: the real PlazaWorld, everyone
 * standing round the fountain (most in each other's view, the worst case)
 * and walking with a wandering stick.
 *
 *   npx tsx scripts/perf/plaza-capacity-server.ts            # 40, 60, 80
 *   COUNTS=40,100 SECONDS=30 npx tsx scripts/perf/plaza-capacity-server.ts
 *
 * Per tick (20 Hz): `step` time. Per send (every 2nd tick, 10 Hz): `view`
 * for every visitor plus JSON bytes of what the server emits (plaza-state
 * and any new plaza-profiles). Prints one JSON document.
 */
import { performance } from "node:perf_hooks";
import { PlazaWorld } from "../../apps/server/src/plaza.js";
import { PLAZA, PLAZA_SQUARE } from "../../packages/shared/src/plaza.js";

const counts = (process.env.COUNTS ?? "40,60,80").split(",").map(Number);
const seconds = Number(process.env.SECONDS ?? 20);

const pct = (xs: number[], p: number) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0;
};
const round = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

function run(n: number) {
  // The capacity is a type-level constant; the script raises it to hold n.
  (PLAZA as { capacity: number }).capacity = Math.max(n, PLAZA.capacity);
  let seed = 12345;
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  let t = 1_000_000;
  const world = new PlazaWorld(random, () => t);
  const keys: string[] = [];
  for (let i = 0; i < n; i++) {
    const key = `v${i}`;
    keys.push(key);
    world.join(
      key,
      `acct${i}`,
      {
        name: `Visitor ${i}`,
        title: null,
        titleColor: null,
        level: 10,
        character: "auralynx",
        skin: null,
      },
      t,
    );
    // Spread round the fountain's square so most are in view of each other.
    const a = (i / n) * Math.PI * 2;
    const b = world.bodyOf(key)!;
    b.x = PLAZA_SQUARE.x + Math.cos(a) * 160;
    b.y = PLAZA_SQUARE.y + Math.sin(a) * 100;
  }
  const dt = 1 / PLAZA.tick,
    ticks = Math.round(seconds * PLAZA.tick),
    stepMs: number[] = [],
    sendMs: number[] = [],
    bytes: number[] = [],
    walkers: number[] = [];
  let profileBytes = 0;
  const heap0 = process.memoryUsage().heapUsed;
  for (let k = 0; k < ticks; k++) {
    t += dt * 1000;
    if (k % 10 === 0)
      for (const key of keys) {
        const a = random() * Math.PI * 2;
        world.input(key, Math.cos(a), Math.sin(a), undefined);
      }
    const s0 = performance.now();
    world.step(dt, t);
    stepMs.push(performance.now() - s0);
    if (k % 2) continue;
    const v0 = performance.now();
    let sent = 0;
    for (const key of keys) {
      const view = world.view(key)!;
      const state = JSON.stringify(view.state).length;
      const prof = view.profiles.length
        ? JSON.stringify(view.profiles).length
        : 0;
      sent += state + prof;
      profileBytes += prof;
      walkers.push(view.state.walkers.length);
    }
    sendMs.push(performance.now() - v0);
    bytes.push(sent / n);
  }
  const perPlayerBps = bytes.reduce((a, b) => a + b, 0) / seconds;
  return {
    visitors: n,
    plazaPopulation: world.population(1),
    seconds,
    stepMs: {
      mean: round(stepMs.reduce((a, b) => a + b, 0) / stepMs.length),
      p95: round(pct(stepMs, 0.95)),
      max: round(Math.max(...stepMs)),
    },
    sendMs: {
      mean: round(sendMs.reduce((a, b) => a + b, 0) / sendMs.length),
      p95: round(pct(sendMs, 0.95)),
      max: round(Math.max(...sendMs)),
    },
    // step runs every tick, send work every 2nd: share of the 50 ms budget
    busyMsPerSecond: round(
      (stepMs.reduce((a, b) => a + b, 0) + sendMs.reduce((a, b) => a + b, 0)) /
        seconds,
      2,
    ),
    walkersInViewMean: round(
      walkers.reduce((a, b) => a + b, 0) / walkers.length,
      1,
    ),
    bytesPerSecondPerPlayer: Math.round(perPlayerBps),
    profileBytesTotalPerPlayer: Math.round(profileBytes / n),
    heapDeltaMB: round((process.memoryUsage().heapUsed - heap0) / 1e6, 1),
  };
}

const out = counts.map(run);
console.log(
  JSON.stringify(
    {
      node: process.version,
      tickHz: PLAZA.tick,
      sendHz: PLAZA.send,
      results: out,
    },
    null,
    2,
  ),
);
