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
  if (which === "in") {
    // In from below the pitch or off its sides (clear of the scoreboard
    // above it), on it within about 0.8 s.
    const k = rnd();
    const from: [number, number] =
      k < 0.5
        ? [r(2120, 2420), r(1190, 1215)]
        : k < 0.75
          ? [r(1935, 1955), r(780, 1020)]
          : [r(2605, 2625), r(780, 1020)];
    return {
      ball: [r(2180, 2420), r(740, 1060)],
      roll: [r(-250, 250), r(-250, 250)],
      keeper0: [2016, r(860, 940)],
      field0: [r(2120, 2440), r(700, 1100)],
      keeper1: [2544, r(860, 940)],
      field1: [r(2140, 2440), r(700, 1100)],
      from,
      path: from,
      go: r(0, 5) / 10,
      aim: [2610, r(870, 935)],
      close: 70,
      carry: r(2, 4) / 10,
    };
  }
  const bx = r(2160, 2420),
    by = r(760, 1060);
  const from: [number, number] = [r(2300, 2520), r(760, 1060)];
  return {
    ball: [bx, by],
    roll: [r(-150, 150), r(-150, 150)],
    keeper0: [2016, r(860, 940)],
    field0: [r(2120, 2440), r(700, 1100)],
    keeper1: [2544, r(860, 940)],
    field1: [bx + r(-60, 60), by + r(-60, 60)],
    from,
    path: from,
    go: r(1, 6) / 10,
    aim: [1950, r(870, 935)],
    close: 70,
    carry: r(2, 4) / 10,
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
  if (which === "in" && (p.touchT! < 1.0 || p.touchT! > 2.8 || p.t > 3.8))
    continue;
  if (which === "back" && (p.touchT! > 2.0 || p.t > 3.4)) continue;
  // The goal frame fits one picture: the scorer this near the goal line.
  const last = p.frames.at(-1)!;
  const line = side === 0 ? 2580 : 1980;
  if (Math.abs(last.me[0] - line) > 330 || Math.abs(last.me[1] - 900) > 260) {
    why.far = (why.far ?? 0) + 1;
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
