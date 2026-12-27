/**
 * Finds an Orb Ball take where a field bot takes the ball off our player, who
 * runs after it and wins it back, offline, by the pitch's own rules
 * (orb-story-search.ts `tell`):
 *
 *   MINUTES=3 npx tsx scripts/instagram/reels-2-0/tools/orb-steal-search.ts [seed]
 *
 * It opens the Reel: they watch from the touchline while the opening
 * (opening.ts) holds, with whoever its window shows shown whole, then run in.
 */
import type { P } from "./orb-player";
import { tell, type Story } from "./orb-story-search";

/** Never kicks: the take ends with the ball back at their feet. */
const KEEPS = 99;
const SECONDS = 8;
type Told = ReturnType<typeof tell>;

/** What the opening's window shows of the Plaza to each side (px), and for
 *  how long it holds (s). */
const WINDOW_HALF = [262, 232],
  HOLDS = 2.1;
/** The window shows everybody whole or not at all while it holds: how far
 *  (px) its middle is from the camera's for that, or null. */
export function windowOff({ frames }: Told): number | null {
  const held = frames.filter((f) => f.t <= HOLDS);
  for (let off = -160; off <= 60; off += 10) {
    const fits = held.every(({ me, ball, bots }) => {
      const x0 = (me[0] + ball[0]) / 2,
        y0 = (me[1] + ball[1]) / 2 + 10 + off;
      // 1 whole, 0 out of the picture, -1 cut (a head is 50 over the spot).
      const seen = ([x, y]: P) => {
        const dx = Math.abs(x - x0) - WINDOW_HALF[0],
          top = y - 52 - (y0 - WINDOW_HALF[1]),
          low = y0 + WINDOW_HALF[1] - (y + 16);
        if (dx < -34 && top > 0 && low > 0) return 1;
        return dx > 34 || top < -68 || low < -68 ? 0 : -1;
      };
      const them = bots.map(seen);
      return (
        seen(me) === 1 &&
        seen(ball) === 1 &&
        !them.includes(-1) &&
        them.filter((n) => n === 1).length >= 2
      );
    });
    if (fits) return off;
  }
  return null;
}

/** When they had it, lost it and won it back, or why it doesn't read. */
export function steal(s: Story, p: Told): string | [number, number, number] {
  const at = p.had.findIndex(([w]) => w === 1);
  if (at < 0) return "never had it";
  const [mine, theirs, back, more] = p.had.slice(at);
  if (!theirs || (theirs[0] !== -2 && theirs[0] !== -4)) return "not robbed";
  if (!back || back[0] !== 1) return "not won back";
  const lost = theirs[1],
    won = back[1];
  if (mine[1] > s.go + 1.4 || lost - mine[1] < 0.8) return "had it too short";
  if (won - lost < 0.6 || won - lost > 1.7) return "chase";
  const until = more ? more[1] : p.t;
  if (until - won < 1.1) return "lost again";
  if (won > 6) return "too late";
  if (windowOff(p) === null) return "cut by the window";
  let face = "",
    since = s.go,
    turns = 0;
  for (let i = 1; i < p.frames.length; i++) {
    const { t, me, ball } = p.frames[i],
      was = p.frames[i - 1].me,
      dx = me[0] - was[0],
      dy = me[1] - was[1];
    if (t > won + 1) break;
    if (t > s.go + 0.3)
      if (Math.abs(me[0] - ball[0]) > 280 || Math.abs(me[1] - ball[1]) > 420)
        return "ball out of the picture";
    if (Math.hypot(dx, dy) < 1) continue;
    const now =
      Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy < 0 ? "U" : "D";
    if (now === face) continue;
    if (face && t - since < 0.25) return "facing flicks";
    face = now;
    since = t;
    turns++;
  }
  if (turns > 5) return "turns about";
  // It is theirs to see: the thief gets clear of them with the ball.
  const thief = theirs[0] === -2 ? 1 : 3;
  let far = 0;
  for (const f of p.frames)
    if (f.t > lost && f.t < won)
      far = Math.max(far, Math.hypot(f.ball[0] - f.me[0], f.ball[1] - f.me[1]));
  if (far < 110) return "the ball never left them";
  const end = p.frames.filter((f) => f.t <= won + 1).at(-1)!;
  if (
    Math.hypot(end.bots[thief][0] - end.me[0], end.bots[thief][1] - end.me[1]) <
    90
  )
    return "still on them";
  return [mine[1], lost, won];
}

let seed = Number(process.argv[2] ?? 1);
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const make = (): Story => {
  const ball: P = [r(2150, 2450), r(760, 1060)];
  const away = (): P => {
    for (;;) {
      const p: P = [r(2080, 2500), r(690, 1110)];
      if (Math.hypot(p[0] - ball[0], p[1] - ball[1]) > 130) return p;
    }
  };
  return {
    ball,
    roll: [r(-60, 60), r(-60, 60)],
    keeper0: [2016, r(853, 947)],
    field0: away(),
    keeper1: [2544, r(853, 947)],
    field1: away(),
    from: [ball[0] + r(-150, 200), r(1185, 1225)],
    go: r(20, 23) / 10,
    pace: r(60, 85) / 100,
    shots: [{ aim: [1950, r(850, 950)], carry: KEEPS }],
  };
};
const near = (s: Story): Story[] =>
  [-4, 4].flatMap((d) =>
    (["ball", "from", "field0", "field1"] as const).flatMap((k) =>
      [0, 1].map((i) => {
        const p = [...s[k]] as P;
        p[i] += d;
        return { ...s, [k]: p };
      }),
    ),
  );
const why: Record<string, number> = {},
  hits: { s: Story; at: number[]; rob: number }[] = [],
  until = Date.now() + Number(process.env.MINUTES ?? 3) * 60_000;
while (Date.now() < until) {
  const s = make(),
    at = steal(s, tell(s, SECONDS));
  if (typeof at === "string") {
    why[at] = (why[at] ?? 0) + 1;
    continue;
  }
  hits.push({
    s,
    at,
    rob: near(s).filter((x) => typeof steal(x, tell(x, SECONDS)) !== "string")
      .length,
  });
}
console.log(hits.length, JSON.stringify(why));
hits.sort((a, b) => b.rob - a.rob);
for (const { s, at, rob } of hits.slice(0, 5))
  console.log(
    `${rob}/16`,
    JSON.stringify(s),
    at.join(" "),
    windowOff(tell(s, SECONDS)),
  );
