import { playTake, type Take } from "./orb-play-search";
const N = Number(process.argv[2] ?? 6000);
let seed = Number(process.argv[3] ?? 11);
const rnd = () =>
  (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
// Mystowl on the right half, a field bot with the ball; Mystowl wins it and
// shoots into the LEFT net (side 1 scores).
const hits: any[] = [];
for (let i = 0; i < N; i++) {
  const bx = r(2180, 2400),
    by = r(760, 1060);
  const s: Take = {
    ball: [bx, by],
    roll: [r(-150, 150), r(-150, 150)],
    keeper0: [2016, r(860, 940)],
    field0: [bx + r(-60, 60), by + r(-60, 60)],
    keeper1: [2544, r(860, 940)],
    field1: [r(2140, 2440), r(700, 1100)],
    from: [r(2300, 2500), r(760, 1060)],
    path: [r(2300, 2500), r(760, 1060)],
    go: r(1, 8) / 10,
    aim: [1950, r(860, 945)],
    close: Number(process.env.CLOSE ?? 70),
    carry: 0.4,
  };
  const p = playTake(s, 7);
  if (
    p.goal === 1 &&
    p.scorer === 1 &&
    (p.tookFrom === -2 || p.tookFrom === -4) &&
    p.touchT! <= 2.5 &&
    p.t <= 5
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
const ok = (s: Take) => {
  const p = playTake(s, 7);
  return p.goal === 1 && p.scorer === 1;
};
const nudges = (s: Take): Take[] => {
  const out: Take[] = [];
  for (const d of [-4, 4]) {
    out.push(
      { ...s, from: [s.from[0] + d, s.from[1]] },
      { ...s, ball: [s.ball[0] + d, s.ball[1]] },
      { ...s, ball: [s.ball[0], s.ball[1] + d] },
      { ...s, field1: [s.field1[0] + d, s.field1[1]] },
      { ...s, field0: [s.field0[0], s.field0[1] + d] },
      { ...s, keeper1: [s.keeper1[0], s.keeper1[1] + d] },
      { ...s, keeper0: [s.keeper0[0], s.keeper0[1] + d] },
    );
  }
  for (const g of [-0.034, 0.034]) out.push({ ...s, go: s.go + g });
  return out;
};
console.log(hits.length, "of", N);
const ranked = hits
  .map((h) => ({ ...h, rob: nudges(h.s).filter(ok).length }))
  .sort((a, b) => b.rob - a.rob);
for (const h of ranked.slice(0, 6)) console.log(h.rob, JSON.stringify(h));
