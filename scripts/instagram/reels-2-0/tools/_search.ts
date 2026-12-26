import { playTake, type Take, type P } from "./orb-play-search";
const side = process.argv[2] === "left" ? 1 : 0;
const N = Number(process.argv[3] ?? 3000);
let seed = Number(process.argv[4] ?? 7);
const rnd = () =>
  (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const hits: { s: Take; p: any }[] = [];
for (let i = 0; i < N; i++) {
  const right = side === 0;
  const s: Take = {
    ball: [r(2180, 2380), r(720, 1080)],
    roll: [r(-250, 250), r(-250, 250)],
    keeper0: [2016, r(860, 940)],
    field0: [r(2120, 2420), r(700, 1100)],
    keeper1: [2544, r(860, 940)],
    field1: [r(2140, 2440), r(700, 1100)],
    from: right ? [r(2080, 2300), 1235] : [r(2260, 2480), 1235],
    path: right
      ? [r(2120, 2320), r(1080, 1160)]
      : [r(2240, 2440), r(1080, 1160)],
    go: r(20, 32) / 10,
    aim: right ? [2610, r(860, 945)] : [1950, r(860, 945)],
    close: Number(process.env.CLOSE ?? 70),
    carry: Number(process.env.CARRY ?? 0.4),
  };
  const p = playTake(s, 8);
  if (
    p.goal === side &&
    p.scorer === 1 &&
    p.kickT! >= 2.4 &&
    p.t <= 6 &&
    p.touchT! >= s.go &&
    (!process.env.TAKE || (p.tookFrom ?? 0) < 0)
  )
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
console.log(hits.length, "of", N);

// Robustness: nudged starts that still score the same way.
const ok = (s: Take) => {
  const p = playTake(s, 8);
  return p.goal === side && p.scorer === 1;
};
const nudges = (s: Take): Take[] => {
  const out: Take[] = [];
  for (const d of [-4, 4]) {
    out.push({ ...s, from: [s.from[0] + d, s.from[1]] });
    out.push({ ...s, ball: [s.ball[0] + d, s.ball[1]] });
    out.push({ ...s, ball: [s.ball[0], s.ball[1] + d] });
    out.push({ ...s, field1: [s.field1[0] + d, s.field1[1]] });
    out.push({ ...s, field0: [s.field0[0], s.field0[1] + d] });
    out.push({ ...s, keeper1: [s.keeper1[0], s.keeper1[1] + d] });
    out.push({ ...s, keeper0: [s.keeper0[0], s.keeper0[1] + d] });
  }
  for (const g of [-0.034, 0.034]) out.push({ ...s, go: s.go + g });
  return out;
};
const ranked = hits
  .filter((h) => h.p.touchT >= 2.6 && h.p.touchT <= 4)
  .map((h) => ({ ...h, rob: nudges(h.s).filter(ok).length }))
  .sort((a, b) => b.rob - a.rob);
console.log("--- robust (of 16) ---");
for (const h of ranked.slice(0, 6)) console.log(h.rob, JSON.stringify(h));
