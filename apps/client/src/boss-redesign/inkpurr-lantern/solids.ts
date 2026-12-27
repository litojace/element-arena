// The cat that swallowed a lantern, as solids: one drop of ink, fat at the
// foot, its full belly round between two paws; and what moves on it by itself.
import type { InkPaw, InkSide } from "../inkpurr/skeleton";
import type { Tongue } from "../inkpurr/boil";
import type { Mass } from "../kit/mass";
import { VIEWS, add, vec, type Vec } from "../kit/view";
import { ball, flow, limb, mirrored, type Field } from "./field";
import { HOVER, SIZE, facingUs, fromBehind } from "./seat";

export const mirrorX = (p: Vec): Vec => vec(-p.x, p.y, p.z);
export const onSide = (p: Vec, side: InkSide) =>
  side === "L" ? p : mirrorX(p);
const sided = (field: Field, side: InkSide) =>
  side === "L" ? field : mirrored(field);

/** Its large round parts, from which the rest is measured. */
const BELLY = { at: vec(0, 60, 0), size: vec(98, 63, 84) },
  FULL = { at: vec(0, 56, 38), size: vec(74, 55, 71) },
  CHEST = { at: vec(0, 116, 4), size: vec(60, 40, 52) },
  SKULL = { at: vec(0, 164, 12), size: vec(76, 46, 54) };
const cheek: Field = flow([
  [ball(vec(48, 147, 18), vec(32, 25, 28)), 0.1],
  // A tuft of fluff, to a point.
  [limb(vec(62, 144, 14), vec(95, 134, 4), 13, 1.6), 12],
]);
export const BODY: Field = flow([
  [ball(BELLY.at, BELLY.size), 0.1],
  [ball(FULL.at, FULL.size), 22],
  [ball(CHEST.at, CHEST.size), 24],
  [ball(SKULL.at, SKULL.size), 16],
  [cheek, 12],
  [mirrored(cheek), 12],
  [ball(vec(0, 141, 60), vec(24, 14, 12)), 14],
]);
/** Straight up the screen, seen a little from above. */
const UP = -VIEWS[0].at(vec(0, 1, 0)).y;
/** Those round parts in the battle's units, for what is measured on them. */
export const MASSES: Mass[] = [SKULL, CHEST, BELLY].map(({ at, size }) => ({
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

export const FOOT_AT = vec(48, 4, 76);
export const footField = (side: InkSide): Field =>
  sided(ball(vec(49, 13, 76), vec(26, 16, 24)), side);

export const SHOULDER = vec(66, 114, 20);
/** Each pose of a left arm (x is outward): its elbow, and its paw. */
const ARMS: Record<InkPaw, { elbow: Vec; paw: Vec }> = {
  // Laid on the sides of its full belly, which stands out between them.
  rest: { elbow: vec(93, 88, 34), paw: vec(88, 64, 58) },
  up: { elbow: vec(94, 128, 20), paw: vec(112, 166, 22) },
  sweep: { elbow: vec(84, 100, 66), paw: vec(66, 98, 116) },
  point: { elbow: vec(92, 108, 54), paw: vec(108, 118, 92) },
  // Hugging the belly.
  wrap: { elbow: vec(82, 84, 72), paw: vec(43, 64, 104) },
  slump: { elbow: vec(88, 82, 30), paw: vec(103, 48, 40) },
};
/** In profile the near paw rests farther back: the lantern shows past it. */
const PROFILE: Partial<typeof ARMS> = {
  rest: { elbow: vec(92, 84, 8), paw: vec(96, 62, 28) },
  slump: { elbow: vec(94, 82, -6), paw: vec(103, 48, -8) },
};
const armIn = (view: number, pose: InkPaw) =>
  (view === 2 && PROFILE[pose]) || ARMS[pose];
export const POSES = Object.keys(ARMS) as InkPaw[];
export const pawAt = (view: number, pose: InkPaw, side: InkSide) =>
  onSide(armIn(view, pose).paw, side);
export const armField = (view: number, pose: InkPaw, side: InkSide): Field => {
  const { elbow, paw } = armIn(view, pose);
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

/** The stolen lantern: in the middle of him, low, tipped as it went down. */
export const LAMP = { turn: -0.16, size: 1.08 };
const IN = { y: 56, z: 50 };
/**
 * Where it burns for a view. Ink is only clear so deep, so from the ¾ and the
 * side it lies nearer to us; from behind only its glow comes through.
 */
export function lampAt(view: number): Vec {
  const turned = [0, 0.66, 1, 0.7, 0][view];
  return facingUs(
    view,
    (fromBehind(view) ? 26 : 58) * turned,
    fromBehind(view) ? 50 : IN.y,
    [IN.z, 46, 50, 38, 32][view],
  );
}

type Knot = [out: number, up: number, thick: number];
/** His tail, out behind him and up: ink running the wrong way. */
const KNOTS: Knot[] = [
  [52, 24, 19],
  [100, 24, 18.5],
  [141, 43, 16],
  [156, 80, 12.6],
  [142, 116, 9.6],
  [124, 145, 7.6],
  [123, 174, 5.4],
  [138, 195, 3.6],
  [156, 200, 2.4],
];
const MOON = [159, 227] as const;
/** Drops that have torn off and rise beside it. */
const RISING: Knot[] = [
  [149, 166, 4.6],
  [106, 180, 3.4],
  [168, 186, 2.6],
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
    rising: RISING.map(([out, up, r]) => ({ at: at(out, up), r })),
    /** Where a drop gathers under it. */
    drips: at(128, 20),
    lands: at(128, 0),
  };
}

/** The ink that boils up off him in the later chapters, in the battle's units. */
export const BOIL: Tongue[] = [
  [2, "a", vec(-46, 40, -34), 40],
  [2, "b", vec(48, 40, -30), 44],
  [2, "a", vec(10, 30, -50), 34],
  [3, "a", vec(58, 30, -44), 36],
  [3, "b", vec(-30, 30, -40), 40],
  [3, "b", vec(18, 14, -60), 37],
];
