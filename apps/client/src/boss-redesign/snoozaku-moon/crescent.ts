// The moon itself: a crescent on its back, thick below, its two horns running
// up and in to their points. The same solid from every side.
import { smooth } from "../kit/color";
import { vec, type Vec } from "../kit/view";
import { ball, outOf, tube, type Field } from "../sculpt/field";
import type { Part } from "../sculpt/scene";
import { hoop, near, posed } from "../sculpt/shapes";
import { ARM, BRIM, HOLLOW, hornAt, OUTER, SPINE, TIED } from "./measures";
import { finishes, type Stuff } from "./palette";

/** How far its points are rounded off. */
const BLUNT = 2.8;
/**
 * Between the two rounds, and round through and through: from the side, a slice
 * of melon. `off` is how far a place is outside its middle line, `thick` how
 * far the skin is from that line there.
 */
export const crescent: Field = (x, y, z) => {
  const out = Math.hypot(x, y - OUTER.y),
    within = Math.hypot(x, y - HOLLOW.y),
    off = (out + within - OUTER.r - HOLLOW.r) / 2,
    thick = (OUTER.r - out + within - HOLLOW.r) / 2;
  return (Math.hypot(off, z) - thick - BLUNT) * 0.72;
};

/** About where each crater's middle is on its skin, and how wide it is. */
const CRATERS: [about: Vec, r: number][] = [
  // Its face's side: clear of the eyes, the cheeks and the mouth.
  [vec(-94, 146, 24), 12],
  [vec(-94, 176, 12), 6.5],
  [vec(-86, 66, 30), 13],
  [vec(97, 134, 26), 11],
  [vec(82, 62, 34), 10],
  [vec(92, 174, 12), 7],
  // Its two ends.
  [vec(-116, 110, -14), 11],
  [vec(114, 104, -8), 12],
  // Its back, where nothing else is.
  [vec(-34, 96, -60), 20],
  [vec(28, 64, -58), 15],
  [vec(52, 104, -50), 11],
  [vec(2, 108, -54), 8],
  [vec(-74, 70, -44), 12],
  [vec(-92, 128, -30), 9],
  [vec(90, 128, -30), 10],
  [vec(-22, 36, -44), 10],
];
/** The skin's own point nearest to one about it: straight out from its middle line. */
function skinAt(p: Vec): Vec {
  const side = Math.sign(p.x) || 1,
    from = SPINE.reduce((best, b) =>
      Math.hypot(b.x * side - p.x, b.y - p.y) - b.r <
      Math.hypot(best.x * side - p.x, best.y - p.y) - best.r
        ? b
        : best,
    ),
    [x, y] = [p.x - from.x * side, p.y - from.y],
    k = from.r / Math.hypot(x, y, p.z);
  return vec(from.x * side + x * k, from.y + y * k, p.z * k);
}
const PITS = CRATERS.map(([about, r]) => ({ at: skinAt(about), r }));
/** How far out from the nearest crater's middle, of its radius. */
function pitOut(x: number, y: number, z: number) {
  let out = 9;
  for (const { at, r } of PITS)
    out = Math.min(out, Math.hypot(x - at.x, y - at.y, z - at.z) / r);
  return out;
}
const DEEP = 3.6,
  LIP = 1.5;
/** The horn in the cap ends inside it: its point would come out of the cloth. */
const inCap = (x: number, y: number) => (x > 20 ? y - BRIM.y - 8 : -99);
const pitted: Field = (x, y, z) => {
  const d = Math.max(crescent(x, y, z), inCap(x, y));
  if (d > 8) return d;
  const out = pitOut(x, y, z);
  return (
    (d +
      DEEP * smooth(1, 0.55, out) -
      LIP * smooth(0.8, 1.05, out) * smooth(1.5, 1.1, out)) *
    0.8
  );
};
const moonBody = (m: Stuff): Part => {
  const finish = finishes(m).moon;
  return {
    name: "moon",
    field: pitted,
    feel: 1.6,
    paint: (h) =>
      finish(h, 0.05 - 0.17 * smooth(1, 0.72, pitOut(h.p.x, h.p.y, h.p.z))),
    ink: m.moonPen,
  };
};

/** The way a horn runs where the hammock is tied to it. */
const LEAN = (() => {
  const [a, b] = [hornAt(TIED.y - 6), hornAt(TIED.y + 6)];
  return Math.atan2(b.x - a.x, b.y - a.y);
})();
/** Two turns of rope round a horn, and the knot they are tied with. */
function lashing(side: 1 | -1, m: Stuff): Part {
  const rope = finishes(m).rope,
    at = vec(TIED.x * side, TIED.y, TIED.z),
    turned = posed(at, { roll: -LEAN * side, tip: Math.PI / 2 }),
    ring = hoop({ x: TIED.r + 2, y: TIED.r + 2 }, 2.4),
    knot = ball(vec(-(TIED.r + 3) * side, 0, 0), vec(5.4, 5.4, 5));
  const coil = turned.field((x, y, z) =>
    Math.min(ring(x, y, z - 2.5), ring(x, y, z + 2.5), knot(x, y, z)),
  );
  return {
    name: `lashing${side}`,
    field: near(at, TIED.r + 6, coil),
    paint: (h) => {
      const p = turned.own(h.p.x, h.p.y, h.p.z);
      return rope(h, 0.07 * Math.sin(Math.atan2(p.y, p.x) * 22 + p.z * 1.4));
    },
    ink: m.ropePen,
  };
}
const arm = (m: Stuff): Part => ({
  name: "arm",
  field: near(vec(-106, 248, -12), 62, tube(ARM).field),
  paint: (h) => finishes(m).gold(h),
  ink: m.goldPen,
});

/** The moon and what is fixed to it: it all rocks as one. */
export const moonParts = (m: Stuff): Part[] => [
  moonBody(m),
  lashing(1, m),
  lashing(-1, m),
  arm(m),
];
export const wayOut = (p: Vec) => outOf(crescent, p.x, p.y, p.z, 1);
