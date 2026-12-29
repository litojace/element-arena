// The cat in the ink pot, as solids: what of it has swelled up out of a pot
// far too small for it, on its elbows over the rim; and what moves on it by
// itself. The pot is vessel.ts.
import type { InkPaw, InkSide } from "../inkpurr/skeleton";
import type { Tongue } from "../inkpurr/boil";
import type { Mass } from "../kit/mass";
import { VIEWS, add, vec, type Vec } from "../kit/view";
import { ball, flow, limb, mirrored, type Field } from "../solids/field";
import { HOVER, SIZE, facingUs } from "./seat";

export const mirrorX = (p: Vec): Vec => vec(-p.x, p.y, p.z);
export const onSide = (p: Vec, side: InkSide) =>
  side === "L" ? p : mirrorX(p);
const sided = (field: Field, side: InkSide) =>
  side === "L" ? field : mirrored(field);

/** Its large round parts, from which the rest is measured. */
const CHEST = { at: vec(0, 124, 4), size: vec(62, 32, 50) },
  SKULL = { at: vec(0, 164, 12), size: vec(76, 46, 54) },
  /** The pot, as round as the boss's measures need it. */
  POT = { at: vec(0, 48, 0), size: vec(90, 46, 90) };
/** Ink that has run over the rim and hangs down the glaze. */
const run = (turn: number, down: number, r: number): [Field, number][] => {
  const at = (out: number, y: number) =>
    vec(Math.sin(turn) * out, y, Math.cos(turn) * out);
  return [
    [limb(at(54, 104), at(67, down), r + 2.4, r), 9],
    [ball(at(67, down), vec(r * 1.3, r * 1.7, r * 1.3)), 4],
  ];
};
const cheek: Field = flow([
  [ball(vec(48, 147, 18), vec(32, 25, 28)), 0.1],
  // A tuft of fluff, to a point.
  [limb(vec(62, 144, 14), vec(95, 134, 4), 13, 1.6), 12],
]);
/** All of him but the ink that runs down his pot. */
export const TRUNK: Field = flow([
  // Swelled out over the rim, as dough does.
  [ball(vec(0, 112, 1), vec(72, 17, 62)), 0.1],
  [ball(CHEST.at, CHEST.size), 14],
  [ball(SKULL.at, SKULL.size), 14],
  [cheek, 12],
  [mirrored(cheek), 12],
  [ball(vec(0, 141, 60), vec(24, 14, 12)), 14],
]);
export const BODY: Field = flow([
  [TRUNK, 0.1],
  // Runs all the way round, no two alike.
  ...run(0.1, 80, 4.6),
  ...run(-0.22, 88, 3.4),
  ...run(1.75, 82, 4.4),
  ...run(-1.9, 78, 4.6),
  ...run(2.7, 84, 4),
  ...run(-2.95, 74, 4.8),
]);
/** Straight up the screen, seen a little from above. */
const UP = -VIEWS[0].at(vec(0, 1, 0)).y;
/** Those round parts in the battle's units, for what is measured on them. */
export const MASSES: Mass[] = [SKULL, CHEST, POT].map(({ at, size }) => ({
  at: vec(at.x * SIZE, at.y * SIZE - HOVER / UP, at.z * SIZE),
  size: vec(size.x * SIZE, size.y * SIZE, size.z * SIZE),
}));

export const EAR = { root: vec(47, 190, 6), tip: vec(29, 49, -8), half: 25 };
const EAR_IN = vec(45, 184, 7);
/** The seam: where the left ear leaves the skull, all round it. */
export const EAR_SEAM = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2,
    tip = add(EAR.root, EAR.tip),
    // Round the ear's foot, a little wide of it: the ink flows out there.
    foot = add(
      EAR_IN,
      vec(Math.cos(a) * 26, -Math.cos(a) * 15, Math.sin(a) * 30),
    );
  let up = 0;
  const at = () =>
    vec(
      foot.x + (tip.x - foot.x) * up,
      foot.y + (tip.y - foot.y) * up,
      foot.z + (tip.z - foot.z) * up,
    );
  for (let p = at(); up < 1 && BODY(p.x, p.y, p.z) < 0.5; p = at()) up += 0.01;
  return at();
});
/** An ear, out of the head it grows from. */
export const earField = (side: InkSide): Field =>
  sided(
    flow([
      [limb(EAR_IN, add(EAR.root, EAR.tip), EAR.half, 1.6), 0.1],
      // Ink runs down it.
      [limb(vec(72, 218, 2), vec(80, 197, 10), 2, 2.9), 5],
      [ball(vec(80, 194, 10), vec(4.6, 5.8, 4.4)), 4],
    ]),
    side,
  );

export const SHOULDER = vec(60, 108, 20);
/**
 * Each pose of a left arm (x is outward): its elbow, and its paw. One arm in
 * every pose, 40 to the elbow and 46 on: folded, some of it is still in the pot.
 */
const ARMS: Record<InkPaw, { elbow: Vec; paw: Vec }> = {
  // On its elbows, the paws hanging over the rim.
  rest: { elbow: vec(65, 104, 42), paw: vec(48, 81, 66) },
  up: { elbow: vec(94, 128, 20), paw: vec(110, 168, 22) },
  sweep: { elbow: vec(78, 105, 55), paw: vec(69, 106, 100) },
  point: { elbow: vec(90, 110, 50), paw: vec(106, 122, 90) },
  // Hugging its pot.
  wrap: { elbow: vec(76, 102, 56), paw: vec(38, 82, 80) },
  slump: { elbow: vec(80, 104, 26), paw: vec(90, 76, 34) },
};
export const POSES = Object.keys(ARMS) as InkPaw[];
/** From the shoulder by the elbow to the paw. */
export function armLength(pose: InkPaw) {
  const { elbow, paw } = ARMS[pose],
    apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  return apart(SHOULDER, elbow) + apart(elbow, paw);
}
export const pawAt = (pose: InkPaw, side: InkSide) =>
  onSide(ARMS[pose].paw, side);
export const armField = (pose: InkPaw, side: InkSide): Field => {
  const { elbow, paw } = ARMS[pose];
  return sided(
    flow([
      [limb(SHOULDER, elbow, 16, 14.5), 0.1],
      [limb(elbow, paw, 14.5, 14), 12],
      // A round mitt.
      [ball(paw, vec(19, 18, 17.5)), 12],
    ]),
    side,
  );
};

type Knot = [out: number, up: number, thick: number];
/** Its tail, out of the pot's mouth behind it, over the rim, and up: ink running the wrong way. */
const KNOTS: Knot[] = [
  [56, 116, 16],
  [84, 112, 16],
  [116, 96, 15],
  [144, 99, 13],
  [156, 123, 10.4],
  [147, 149, 8.2],
  [131, 170, 6.4],
  [129, 188, 4.9],
  [140, 201, 3.4],
  [156, 205, 2.4],
];
const MOON = [159, 232] as const;
/**
 * Drops that fall: one still pulling off the moon, one straight below it, and one from
 * the tail's outer bend. Each keeps clear air to the tail and to the others, outlines counted.
 */
const FALLING: Knot[] = [
  [171, 166, 4.2],
  [165, 66, 3.4],
  [173, 194, 2.6],
];
/** How far it swings from straight across our view, away from us (from behind: towards us). */
const SWING = [0.28, 0.32, 0.42, -0.5, -0.36];
/** His tail as a view shows it: always out to our left. */
export function tailIn(view: number) {
  const across = -Math.cos(SWING[view]),
    deep = -Math.sin(SWING[view]),
    at = (out: number, up: number) =>
      facingUs(view, out * across, up, out * deep);
  return {
    stream: KNOTS.map(([out, up, r]) => ({ ...at(out, up), r })),
    root: at(KNOTS[0][0], KNOTS[0][1]),
    moon: at(...MOON),
    falling: FALLING.map(([out, up, r]) => ({ at: at(out, up), r })),
    /** Which way it is out along the floor: 0 is screen right, a quarter turn is toward us. */
    way: Math.atan2(deep, across),
    /** Where a drop gathers under it. */
    drips: at(124, 82),
    lands: at(124, 0),
  };
}

/** The ink that boils up out of the pot behind it in the later chapters, in the battle's units. */
export const BOIL: Tongue[] = [
  [2, "a", vec(-46, 40, -34), 56],
  [2, "b", vec(48, 40, -30), 60],
  [2, "a", vec(10, 30, -50), 62],
  [3, "a", vec(58, 30, -44), 64],
  [3, "b", vec(-30, 30, -40), 78],
  [3, "b", vec(18, 14, -60), 84],
];
