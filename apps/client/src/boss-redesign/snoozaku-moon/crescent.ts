// The moon itself: one round body with a hollow cut through its top, its two
// horns running on up and in. The same solid from every side.
import { smooth } from "../kit/color";
import { vec, type Vec } from "../kit/view";
import { ball, outOf, tube, type Field } from "../sculpt/field";
import type { Part } from "../sculpt/scene";
import { hoop, near, posed } from "../sculpt/shapes";
import { ARM, BELLY, HOLLOW, HORN, hornAt, TIED } from "./measures";
import { finishes, type Stuff } from "./palette";

const whole = ball(BELLY.at, BELLY.size),
  spine = tube(HORN).field;
/** One horn; far from it, only that it is far. */
const horn: Field = (x, y, z) => {
  const far = Math.hypot(x - 82, y - 196, z) - 92;
  return far > MELT * 1.5 ? far : spine(x, y, z);
};
/** Over how many units belly, hollow and horns run together. */
const MELT = 26;
/** Two solids as one (or one less the other), rounded where they meet. */
const round = (a: number, b: number) => {
  const h = Math.max(MELT - Math.abs(a - b), 0) / MELT;
  return h * h * MELT * 0.25;
};
export const crescent: Field = (x, y, z) => {
  const belly = whole(x, y, z),
    hollow = HOLLOW.r - Math.hypot(x, y - HOLLOW.y),
    cut = Math.max(belly, hollow) + round(belly, hollow),
    spike = horn(Math.abs(x), y, z);
  return (Math.min(cut, spike) - round(cut, spike)) * 0.9;
};

/** Which way a crater lies from the middle of its belly, and how wide it is. */
const CRATERS: [toward: Vec, r: number][] = [
  // Its face's side: clear of the eyes, the cheeks and the mouth.
  [vec(-88, 0, 44), 14],
  [vec(-90, 36, 26), 8],
  [vec(-62, -80, 36), 15],
  [vec(86, -2, 46), 12],
  [vec(66, -82, 34), 11],
  [vec(98, 40, 20), 9],
  [vec(28, -96, 34), 8],
  // Its two ends.
  [vec(-108, -28, -14), 12],
  [vec(108, -36, -8), 13],
  // Its back, where nothing else is.
  [vec(-34, -8, -60), 21],
  [vec(26, -48, -52), 15],
  [vec(50, 4, -52), 11],
  [vec(-2, -30, -64), 8],
  [vec(-74, -44, -40), 12],
  [vec(-80, 18, -40), 9],
  [vec(82, -30, -40), 10],
  [vec(-18, -74, -46), 10],
];
/** The skin's own point out from the belly's middle. */
function skinToward(d: Vec): Vec {
  const l = Math.hypot(d.x, d.y, d.z),
    at = (t: number) =>
      vec(
        BELLY.at.x + (d.x / l) * t,
        BELLY.at.y + (d.y / l) * t,
        BELLY.at.z + (d.z / l) * t,
      );
  let [inner, outer] = [20, 170];
  for (let i = 0; i < 18; i++) {
    const mid = (inner + outer) / 2,
      p = at(mid);
    if (crescent(p.x, p.y, p.z) < 0) inner = mid;
    else outer = mid;
  }
  return at(inner);
}
const PITS = CRATERS.map(([toward, r]) => ({ at: skinToward(toward), r }));
/** How far out from the nearest crater's middle, of its radius. */
function pitOut(x: number, y: number, z: number) {
  let out = 9;
  for (const { at, r } of PITS)
    out = Math.min(out, Math.hypot(x - at.x, y - at.y, z - at.z) / r);
  return out;
}
const DEEP = 4,
  LIP = 1.5;
const pitted: Field = (x, y, z) => {
  const d = crescent(x, y, z);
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
    ring = hoop({ x: TIED.r + 2, y: TIED.r + 2 }, 2.6),
    knot = ball(vec(-(TIED.r + 3) * side, 0, 0), vec(6, 6, 5.4));
  const coil = turned.field((x, y, z) =>
    Math.min(ring(x, y, z - 2.7), ring(x, y, z + 2.7), knot(x, y, z)),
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
  field: near(vec(-114, 256, -12), 62, tube(ARM).field),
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
