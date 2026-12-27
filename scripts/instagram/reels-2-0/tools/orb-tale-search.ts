/**
 * Finds the three takes of the Orb Ball Reel's story, offline, by the pitch's
 * own rules (orb-story-search.ts `tell`):
 *
 *   MINUTES=4 npx tsx scripts/instagram/reels-2-0/tools/orb-tale-search.ts save|tries|home [seed]
 *
 * save: a bot's shot that would go in the LEFT net is stopped on the line by
 * our player, who sets off with it. tries: shot after shot at the RIGHT goal,
 * none in. home: walking home, fed up, a ball in the back; it rolls into the
 * LEFT net off them.
 */
import type { P } from "./orb-player";
import { tell, type Story } from "./orb-story-search";

type Told = ReturnType<typeof tell>;
const [kind, first] = process.argv.slice(2);
let seed = Number(first ?? 1);
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const near = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Ball speed (px/s) at each frame. */
const speeds = (p: Told) =>
  p.frames.map((f, i) =>
    i ? near(f.ball, p.frames[i - 1].ball) / (f.t - p.frames[i - 1].t) : 0,
  );
/** Shortest time (s) they face one way while walking, up to `end`. */
function flicks(p: Told, end: number) {
  let face = "",
    since = 0,
    least = 9;
  for (let i = 1; i < p.frames.length; i++) {
    const { t, me } = p.frames[i],
      dx = me[0] - p.frames[i - 1].me[0],
      dy = me[1] - p.frames[i - 1].me[1];
    if (t > end) break;
    if (Math.hypot(dx, dy) < 1) continue;
    const now =
      Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy < 0 ? "U" : "D";
    if (now === face) continue;
    if (face) least = Math.min(least, t - since);
    face = now;
    since = t;
  }
  return least;
}

interface Tale {
  seconds: number;
  make(): Story;
  /** What it is worth, and its moments; or why it isn't one. */
  judge(s: Story, p: Told): string | { at: number[]; worth: number };
}
const TALES: Record<string, Tale> = {
  save: {
    seconds: 5.5,
    // The shot is on its way as the film opens, from where a bot took it.
    make() {
      const shot: P = [r(2210, 2330), r(760, 1040)],
        at: P = [1980, r(858, 942)],
        k = r(560, 620) / near(shot, at);
      const low = shot[1] > 900;
      return {
        ball: shot,
        roll: [
          Math.round((at[0] - shot[0]) * k),
          Math.round((at[1] - shot[1]) * k),
        ],
        keeper0: [r(2010, 2060), low ? r(850, 885) : r(915, 950)],
        field0: [r(2150, 2350), low ? r(700, 820) : r(980, 1100)],
        keeper1: [2544, r(853, 947)],
        field1: [shot[0] + r(36, 60), shot[1] + r(-8, 8)],
        from: [r(1994, 2016), at[1] + (rnd() < 0.5 ? -1 : 1) * r(20, 75)],
        go: r(15, 60) / 100,
        pace: r(70, 88) / 100,
        shots: [{ aim: [2610, r(850, 950)], carry: 99 }],
      };
    },
    judge(s, p) {
      const fast = speeds(p);
      const i = p.had.findIndex(([w]) => w === 1);
      if (i < 0) return "never touched it";
      const [, at, speed] = p.had[i];
      if (at < 0.35 || at > 1.5) return "when";
      if (speed < 250) return "no shot";
      const f = p.frames.find((f) => f.t >= at);
      if (!f) return "in at once";
      if (f.me[0] > 2066) return "not on the line";
      if (p.had[i + 1] && p.had[i + 1][1] < at + 1.9) return "lost it";
      if (p.goal !== null) return "a goal";
      const later = p.frames.find((f) => f.t >= at + 1.9);
      if (!later) return "too short";
      if (later.me[0] < 2150) return "goes nowhere";
      // Without them it goes in.
      const alone = tell({ ...s, from: [2280, 1290], go: 99 }, 2.6);
      if (alone.goal !== 1 || alone.t > at + 0.5) return "wide anyway";
      if (flicks(p, at + 1.9) < 0.25) return "flicks";
      if (
        p.frames.some(
          (f) => f.t < 2.1 && f.bots.some((b) => near(b, f.me) < 45),
        )
      )
        return "a bot on them";
      return { at: [at, speed], worth: 1 + Math.max(...fast) / 1000 };
    },
  },
  tries: {
    seconds: 6,
    make() {
      const ball: P = [r(2330, 2440), r(790, 1010)];
      const away = (): P => {
        for (;;) {
          const q: P = [r(2150, 2520), r(690, 1110)];
          if (near(q, ball) > 130) return q;
        }
      };
      return {
        ball,
        roll: [r(40, 120), r(-40, 40)],
        keeper0: [2016, r(853, 947)],
        field0: away(),
        keeper1: [2544, r(853, 947)],
        field1: away(),
        from: [ball[0] - r(40, 90), ball[1] + r(-50, 50)],
        go: 0.1,
        pace: r(68, 85) / 100,
        shots: Array.from({ length: 5 }, () => ({
          aim: [2610, r(850, 950)] as P,
          carry: r(0, 7) / 10,
        })),
      };
    },
    judge(_, p) {
      if (p.goal !== null) return "a goal";
      const kicks = p.kicks.filter((k) => k < 5.2);
      if (kicks.length < 3) return `${kicks.length} tries`;
      if (kicks[0] > 1.6) return "slow to start";
      const gaps = kicks.slice(1).map((k, i) => k - kicks[i]);
      if (Math.min(...gaps) < 0.6) return "too quick";
      // Each one stopped near the line or gone wide of it.
      let close = 0;
      for (const k of kicks) {
        const f = p.frames.filter((f) => f.t >= k && f.t <= k + 0.7);
        if (
          f.some(({ ball }) => ball[0] > 2520 && Math.abs(ball[1] - 900) < 90)
        )
          close++;
      }
      if (close < 3) return "not close";
      if (flicks(p, kicks[2]) < 0.2) return "flicks";
      if (p.frames.some((f) => f.me[0] > 2535)) return "into the net";
      const on = p.frames.filter((f) =>
        f.bots.some((b) => near(b, f.me) < 45),
      ).length;
      if (on > 6) return "crowded";
      return { at: kicks, worth: close + kicks.length / 10 };
    },
  },
  // The save and the tries in one take, from the save's own start.
  both: {
    seconds: 8,
    make: () => ({
      ball: [2311 + r(-12, 12), 1026 + r(-8, 8)],
      roll: [-589, -169],
      keeper0: [2059, 857],
      field0: [r(2200, 2340), r(700, 820)],
      keeper1: [2544, r(853, 947)],
      field1: [2359, 1027],
      from: [2013, 981],
      go: r(40, 52) / 100,
      pace: r(78, 95) / 100,
      shots: Array.from({ length: 5 }, (_, i) => ({
        aim: [2610, r(850, 950)] as P,
        carry: i ? r(0, 7) / 10 : r(13, 22) / 10,
      })),
    }),
    judge(_, p) {
      if (p.goal !== null) return "a goal";
      const [first] = p.had.filter(([w]) => w === 1);
      if (!first || first[1] > 1) return "no save";
      const k = p.kicks.filter((k) => k < 7);
      if (k.length < 3) return `${k.length} tries`;
      if (k[0] < 2.2 || k[0] > 3.8) return "when";
      const gaps = k.slice(1).map((t, i) => t - k[i]);
      if (Math.min(...gaps.slice(0, 2)) < 0.6 || k[2] - k[0] > 3.4)
        return "pace";
      let close = 0;
      for (const at of k.slice(0, 3)) {
        const f = p.frames.filter((f) => f.t >= at && f.t <= at + 0.8);
        if (
          f.some(({ ball }) => ball[0] > 2505 && Math.abs(ball[1] - 900) < 100)
        )
          close++;
      }
      if (close < 3) return "not close";
      if (p.frames.some((f) => f.t < k[2] + 0.5 && f.me[0] > 2545))
        return "into the net";
      if (flicks(p, k[2]) < 0.2) return "flicks";
      return { at: k, worth: -k[2] };
    },
  },
  home: {
    seconds: 5.5,
    // A field bot of the red side boots it long, in plain sight; it hits
    // them square in the back, and trickles in with nobody in front.
    make() {
      const y = r(846, 892),
        to: P = [r(2030, 2080), y + r(-8, 8)],
        pace = r(38, 50) / 100,
        meet = to[0] + r(8, 70),
        ball: P = [r(2380, 2500), y + r(-110, 110)],
        flight = r(80, 130) / 100,
        from: P = [
          Math.round(meet + 210 * pace * flight),
          Math.round(y + r(-6, 6)),
        ],
        at: P = [
          meet - 200,
          y + (y - ball[1]) * (200 / (ball[0] - meet)) + r(-10, 10),
        ],
        k = r(560, 600) / near(ball, at);
      return {
        ball,
        roll: [
          Math.round((at[0] - ball[0]) * k),
          Math.round((at[1] - ball[1]) * k),
        ],
        keeper0: [r(2010, 2140), r(680, 740)],
        field0: [r(2300, 2520), r(1020, 1110)],
        keeper1: [2544, r(853, 947)],
        field1: [ball[0] + r(36, 44), ball[1] + r(-4, 4)],
        from,
        go: 0,
        pace: 0.5,
        shots: [{ aim: [1950, 900], carry: 99 }],
        trudge: { to, pace },
      };
    },
    judge(_, p) {
      if (p.goal !== 1) return "no goal";
      if (!p.mine) return "not theirs";
      const i = p.had.findIndex(([w]) => w === 1);
      if (i < 0) return "in at once";
      const [, at, speed] = p.had[i];
      if (at < 0.7) return "when";
      if (speed < 220) return "no bump";
      const f = p.frames.filter((f) => f.t <= at).at(-1)!;
      if (Math.abs(f.ball[1] - f.me[1]) > 20 || f.ball[0] < f.me[0] + 28)
        return "not square";
      if (p.t - at < 0.4 || p.t - at > 2.8) return "trickle";
      if (p.had.length > i + 1) return "others too";
      // The floodlight's head hides the goal line from about y 940 down.
      if (p.frames.at(-1)!.ball[1] > 922) return "behind the lamp";
      for (const g of p.frames) {
        const [b] = g.bots;
        // The keeper is off them, and never drawn over them or the ball.
        for (const q of [g.me, g.ball])
          if (
            near(b, q) < 62 ||
            (b[1] > q[1] && b[1] < q[1] + 95 && Math.abs(b[0] - q[0]) < 50)
          )
            return "keeper";
        if (g.t > at - 0.4 && g.bots.slice(1).some((q) => near(q, g.me) < 130))
          return "crowded";
      }
      return { at: [at, speed, p.t, f.ball[1] - f.me[1]], worth: at };
    },
  },
};
const tale = TALES[kind];
if (!tale) throw new Error(`orb tale: ${Object.keys(TALES).join("|")}`);
const nudged = (s: Story): Story[] =>
  [-3, 3].flatMap((d) =>
    (
      ["ball", "from", "field0", "field1", "keeper0", "keeper1"] as const
    ).flatMap((k) =>
      [0, 1].map((i) => {
        const q = [...s[k]] as P;
        q[i] += d;
        return { ...s, [k]: q };
      }),
    ),
  );
const why: Record<string, number> = {},
  hits: { s: Story; at: number[]; worth: number; rob: number }[] = [],
  until = Date.now() + Number(process.env.MINUTES ?? 3) * 60_000;
while (Date.now() < until) {
  const s = tale.make(),
    got = tale.judge(s, tell(s, tale.seconds));
  if (typeof got === "string") {
    why[got] = (why[got] ?? 0) + 1;
    continue;
  }
  const all = nudged(s);
  hits.push({
    s,
    ...got,
    rob: all.filter(
      (x) => typeof tale.judge(x, tell(x, tale.seconds)) !== "string",
    ).length,
  });
}
console.log(kind, hits.length, JSON.stringify(why));
hits.sort((a, b) => b.rob - a.rob || b.worth - a.worth);
for (const { s, at, rob } of hits.slice(0, 6))
  console.log(
    `${rob}/24`,
    JSON.stringify(s),
    at.map((x) => x.toFixed(2)).join(" "),
  );
