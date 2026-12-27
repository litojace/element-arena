/**
 * Finds the walk that leads into the "home" take of orb-tale-search.ts (its
 * scene "orb-home"): the same way at the same pace, everybody and the ball
 * out of the close picture as it gets there, so the two are cut as one.
 *
 *   npx tsx scripts/instagram/reels-2-0/tools/orb-walk-search.ts
 */
import { ORB_SCENES } from "../orb-scenes";
import type { P } from "./orb-player";
import { tell, type Story } from "./orb-story-search";

const home = ORB_SCENES["orb-home"].people[0],
  deed = home.deeds!.find((d) => "orb" in d)!;
if (!("orb" in deed) || !deed.orb.trudge) throw new Error("orb-home: no walk");
const { to, pace } = deed.orb.trudge,
  /** Where they are as that take opens. */
  AT: P = [2259, 893];
/** How far (px) a body or the ball is out of the close picture, which trails
 *  them a little (move-camera.ts): 97 before them, 183 behind, 250 up and
 *  down; under 0, in it. */
const out = (q: P, me: P) =>
  Math.max(q[0] - me[0] - 183, me[0] - q[0] - 97, Math.abs(q[1] - me[1]) - 250);
const START = 2485;
const from: P = [
  START,
  Math.round(AT[1] + ((AT[1] - to[1]) / (AT[0] - to[0])) * (START - AT[0])),
];
let best: { s: Story; when: number; room: number } | null = null;
for (let i = 0; i < 15000; i++) {
  const r = (a: number, b: number) => Math.round(a + (b - a) * Math.random());
  const s: Story = {
    ball: [r(2380, 2560), Math.random() < 0.5 ? r(670, 780) : r(1010, 1130)],
    roll: [r(-60, 60), r(-60, 60)],
    keeper0: [2016, 943],
    field0: [r(2200, 2560), r(690, 1110)],
    keeper1: [2544, r(853, 947)],
    field1: [r(2300, 2560), r(690, 1110)],
    from,
    go: 0,
    pace: 0.5,
    shots: [{ aim: [1950, 900], carry: 99 }],
    trudge: { to, pace },
  };
  const p = tell(s, 3),
    k = p.frames.findIndex((f) => f.me[0] <= AT[0]);
  // (No goal behind them: the board says 0:0 to the end.)
  if (k < 0 || p.goal !== null) continue;
  // From a little before the cut till it.
  const room = Math.min(
    ...p.frames
      .slice(k - 9, k + 1)
      .flatMap((f) => [f.ball, ...f.bots.slice(1)].map((q) => out(q, f.me))),
  );
  const near = Math.min(
    ...p.frames
      .slice(0, k)
      .flatMap((f) =>
        [f.ball, ...f.bots.slice(1)].map((q) =>
          Math.hypot(q[0] - f.me[0], q[1] - f.me[1]),
        ),
      ),
  );
  if (near < 55 || p.had.some(([w]) => w === 1)) continue;
  if (!best || room > best.room) best = { s, when: p.frames[k].t, room };
}
if (!best) throw new Error("orb walk: none");
console.log(
  best.room >= 20 ? "clear" : "NOT CLEAR",
  best.room,
  `there at ${best.when} s`,
  JSON.stringify(best.s),
);
