import { playTake, readable, type Take } from "./orb-play-search";
const which = process.argv[2]; // "in" (right net) | "back" (left net)
const N = Number(process.argv[3] ?? 20000);
let seed = Number(process.argv[4] ?? 5);
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const side = which === "in" ? 0 : 1;
const make = (): Take => {
  // Mystowl comes from behind the play, toward the goal it will shoot at:
  // off the pitch in take 1, on it in take 2. Mirrored for the left net.
  const right = which === "in";
  const X = (x: number) => (right ? x : 4560 - x);
  const ball: [number, number] = [X(r(2060, 2170)), r(790, 1060)];
  // A run-up of 130 to 330 px from behind the ball.
  const from: [number, number] = right
    ? rnd() < 0.7
      ? [ball[0] - r(40, 260), r(1175, 1210)]
      : [r(1930, 1955), r(780, 1020)]
    : [ball[0] + r(110, 300), ball[1] + r(-120, 120)];
  // Field bots in play, but not on the ball yet.
  const away = (): [number, number] => {
    for (;;) {
      const p: [number, number] = [r(2080, 2480), r(690, 1110)];
      if (Math.hypot(p[0] - ball[0], p[1] - ball[1]) > 140) return p;
    }
  };
  return {
    ball,
    roll: [r(-60, 130) * (right ? 1 : -1), r(-90, 90)],
    keeper0: [2016, r(853, 947)],
    field0: away(),
    keeper1: [2544, r(853, 947)],
    field1: away(),
    from,
    path: from,
    go: r(0, 2) / 10,
    aim: [right ? 2610 : 1950, r(850, 950)],
    close: 70,
    carry: r(9, 13) / 10,
  };
};
const good = (s: Take) => {
  const p = playTake(s, 8);
  return p.goal === side && p.scorer === 1 && readable(s, p).ok ? p : null;
};
const hits: { s: Take; p: any }[] = [];
const why: Record<string, number> = {};
for (let i = 0; i < N; i++) {
  const s = make();
  const p = playTake(s, 8);
  if (!(p.goal === side && p.scorer === 1)) continue;
  const rd = readable(s, p);
  if (!rd.ok) {
    {
      const w = rd.why.replace(/[0-9.]+/, "");
      why[w] = (why[w] ?? 0) + 1;
    }
    continue;
  }
  if (p.kickT! < 1.0 || p.t > 3.6) continue;
  // The goal frame fits one picture, the scorer whole: this near the line.
  const last = p.frames.at(-1)!;
  const line = side === 0 ? 2580 : 1980;
  if (Math.abs(last.me[0] - line) > 290 || Math.abs(last.me[1] - 900) > 260) {
    why.far = (why.far ?? 0) + 1;
    continue;
  }
  // Mystowl and the ball share the picture from the first frame.
  if (
    p.frames.some(
      (f) =>
        f.t >= 0.3 &&
        f.t < p.kickT! &&
        (Math.abs(f.me[0] - f.ball[0]) > 290 ||
          Math.abs(f.me[1] - f.ball[1]) > 480),
    )
  ) {
    why.apart = (why.apart ?? 0) + 1;
    continue;
  }
  let near = 999;
  for (const f of p.frames)
    if (f.t < p.kickT!)
      for (const b of f.bots)
        near = Math.min(near, Math.hypot(b[0] - f.me[0], b[1] - f.me[1]));
  if (near < 75) {
    why.crowded = (why.crowded ?? 0) + 1;
    continue;
  }
  hits.push({
    s,
    p: {
      t: p.t,
      kickT: p.kickT,
      kickD: p.kickD?.toFixed(0),
      touchT: p.touchT,
      took: p.tookFrom,
    },
  });
}
console.log(hits.length, "readable of", N, JSON.stringify(why));
const nudges = (s: Take): Take[] => {
  const out: Take[] = [];
  for (const d of [-4, 4])
    out.push(
      {
        ...s,
        from: [s.from[0] + d, s.from[1]],
        path: [s.path[0] + d, s.path[1]],
      },
      { ...s, ball: [s.ball[0] + d, s.ball[1]] },
      { ...s, ball: [s.ball[0], s.ball[1] + d] },
      { ...s, field1: [s.field1[0] + d, s.field1[1]] },
      { ...s, field0: [s.field0[0], s.field0[1] + d] },
      { ...s, keeper1: [s.keeper1[0], s.keeper1[1] + d] },
      { ...s, keeper0: [s.keeper0[0], s.keeper0[1] + d] },
    );
  for (const g of [-0.034, 0.034]) out.push({ ...s, go: s.go + g });
  return out;
};
const ranked = hits
  .map((h) => ({ ...h, rob: nudges(h.s).filter((x) => good(x)).length }))
  .sort((a, b) => b.rob - a.rob);
for (const h of ranked.slice(0, 5)) console.log(h.rob, JSON.stringify(h));
