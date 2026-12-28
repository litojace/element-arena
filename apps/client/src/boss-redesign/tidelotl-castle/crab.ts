// The crab itself, as solids: a wide low body, eyes on stalks, legs that carry
// it, and arms in two halves with a claw that shuts on what it holds.
import { smooth } from "../kit/color";
import { blend } from "../kit/solid";
import { vec, type Vec } from "../kit/view";
import {
  ball,
  curve,
  flow,
  limb,
  mirrored,
  tube,
  type Bead,
  type Field,
} from "../solids/field";
import { any, rolled } from "../solids/placed";
import type { Part } from "../solids/scene";
import { creamOf, shellOf } from "./materials";
import type { Materials } from "./palette";
import { CRAB, FORE, HIND, HIP, UPPER } from "./shape";

export const BODY: Field = flow([
  [ball(CRAB.at, CRAB.size), 0.1],
  [ball(vec(0, 38, 62), vec(60, 28, 40)), 12],
]);
const inShell = (m: Materials, name: string, field: Field, lift = 0): Part => {
  const shell = shellOf(m);
  return { name, field, ink: m.ink.shell, paint: (_, lit) => shell(lit, lift) };
};
/** Its body: coral above, a cream belly under it. */
export function body(m: Materials): Part {
  const [shell, cream] = [shellOf(m, true), creamOf(m)];
  return {
    name: "crab",
    field: BODY,
    ink: m.ink.shell,
    paint: ({ p }, lit) =>
      blend(
        shell(lit, 0.04),
        cream(lit),
        smooth(34, 26, p.y + Math.abs(p.x) * 0.12),
      ),
  };
}

// ── its eyes ──
/** The middle of an eye's ball, from between the stalks, on its left. */
export const EYE = vec(31, 26, 10);
export const EYEBALL = vec(27, 25, 20);
/** They sit so low on it that only the balls show of the stalks. */
export const eyeballs = (m: Materials): Part => {
  const one = ball(EYE, EYEBALL);
  return inShell(m, "eyeballs", any(one, mirrored(one)), 0.05);
};

// ── its legs, on its left, from the hip ──
type Bend = [x: number, y: number, z: number, r: number];
const bent = (joints: Bend[]) =>
  tube(
    curve(
      joints.map(([x, y, z, r]): Bead => ({ x, y, z, r })),
      6,
    ),
  ).field;
const FRONT_LEG: Bend[] = [
  [0, 0, 0, 13],
  [42, 12, 4, 11.5],
  [57, -10, 14, 8.5],
  [62, -HIP.y + 3, 20, 3.4],
];
/** Its knee and the tip of its foot, from the hip. */
export const KNEE = vec(42, 12, 4),
  FOOT = vec(62, -HIP.y, 20);
/** Low, so the castle's skirt hides its hips from every side. */
const HIND_LEG: Bend[] = [
  [0, 0, 0, 11],
  [40, 1, -4, 10],
  [62, -4, -8, 8],
  [74, -HIND.y + 3, -12, 3.4],
];
const leg = (m: Materials, field: Field, foot: number): Part => {
  const [shell, cream] = [shellOf(m), creamOf(m)];
  return {
    name: "leg",
    field,
    ink: m.ink.shell,
    paint: ({ p }, lit) =>
      blend(shell(lit, 0.02), cream(lit), smooth(foot + 20, foot + 10, p.y)),
  };
};
export const frontLeg = (m: Materials) => leg(m, bent(FRONT_LEG), -HIP.y);
/** The hind pair, about the middle between their hips. */
export function hindLegs(m: Materials) {
  const one = bent(HIND_LEG),
    left: Field = (x, y, z) => one(x - HIND.x, y, z);
  return leg(m, any(left, mirrored(left)), -HIND.y);
}

// ── its arms ──
/** The halves of an arm lie along x, from joint to joint. */
export const ARM_PARTS = { upper: UPPER, fore: FORE } as const;
export type ArmPart = keyof typeof ARM_PARTS;
const THICK: Record<ArmPart, [number, number]> = {
  upper: [14.5, 14],
  fore: [14, 12],
};
/** `shown`: how much of its length we see, the rest of it coming at us. */
export const armPart = (m: Materials, part: ArmPart, shown: number) => {
  const long = ARM_PARTS[part];
  return inShell(
    m,
    part,
    limb(
      vec(0, 0, 0),
      vec(long * shown, 0, long * Math.sqrt(1 - shown * shown)),
      ...THICK[part],
    ),
  );
};

/** Cream from here on: its claws' tips. */
const TIPS: [number, number] = [50, 60];
const clawed = (m: Materials, name: string, field: Field): Part => {
  const [shell, cream] = [shellOf(m), creamOf(m)];
  return {
    name,
    field,
    ink: m.ink.shell,
    paint: ({ p }, lit) =>
      blend(
        shell(lit, 0.04),
        cream(lit, 0.05),
        smooth(...TIPS, p.y + Math.sin(p.x * 0.5) * 2),
      ),
  };
};
/** Its right claw from the wrist, pointing up: the palm and the outer finger. */
const PALM = flow([
  [ball(vec(0, 20, 0), vec(27, 25, 20)), 0.1],
  [limb(vec(0, -4, 0), vec(0, 10, 0), 13, 17), 8],
  [
    bent([
      [-14, 26, 0, 16],
      [-26, 48, 2, 12.5],
      [-18, 68, 4, 4.5],
    ]),
    6,
  ],
]);
export const palm = (m: Materials) => clawed(m, "claw", PALM);
/** The joint the thumb opens at, from the wrist, and the thumb from the wrist. */
export const HINGE = vec(12, 28, 4);
const THUMB = bent([
  [0, 0, 0, 12],
  [9, 18, 2, 9],
  [0, 33, 3, 3.6],
]);
/** `shut`: how far it has turned in from half open. */
export const thumb = (m: Materials, shut = 0) =>
  clawed(m, "thumb", rolled(HINGE, shut).field(THUMB));
/** How far the thumb shuts on what it holds, and where that is held. */
export const HOLD = 0.42;
export const GRIP: Vec = vec(-8, 57, 4);
