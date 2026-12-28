// The two umbrellas' solids, in the units the owner's chosen sheet was drawn
// in (docs/bosses-own-design/storm-twins-1.webp): y up from the floor their
// crooks stand on, z to their front. `standing` lays them on the rig.
import type { Ctx } from "../kit/brush";
import { clamp, smooth } from "../kit/color";
import { DEG, vec, viewAt, type Pt, type Vec, type View } from "../kit/view";
import type { Field } from "../sculpt/field";
import { near } from "../sculpt/shapes";
import type { Pre } from "../twins/shape";

/** A sheet's unit on the rig: as large on the court as the sheet showed them. */
export const SIZE = 0.626;
export const FRONT = viewAt(0, 0);
/**
 * Which way its cloth is turned in each view: front, three-quarter, side, then
 * from behind. Side on, the face stays a little turned to us, or it is a line;
 * and an eighth of a turn has its wires where they are in front (`clothView`).
 */
export const VIEWS: View[] = [0, 31, 45, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i),
);
/** The height that is the rig's own middle: its crook just reaches the floor. */
export const MIDDLE = 161;
const middle = FRONT.at(vec(0, MIDDLE, 0)).y;
/** Where a point on the sheet's screen is on the rig, from its middle. */
export const onRig = ({ x, y }: Pt): Pt => ({
  x: x * SIZE,
  y: (y - middle) * SIZE,
});
/** Draw in the sheet's units, `joint` (a point on its screen) at the origin. */
export function standing(ctx: Ctx, joint: Pt) {
  ctx.scale(SIZE, SIZE);
  ctx.translate(-joint.x, -joint.y);
}

/** Its wires, one between each two panels; its face is in a panel's middle. */
export const RIBS = 8;
export const ribAt = (i: number) => ((i + 0.5) / RIBS) * Math.PI * 2;
/** 0 on a wire, 1 half way between two. */
export const between = (a: number) => Math.abs(Math.cos((a * RIBS) / 2));

/**
 * How it holds its cloth: its own way (Fizz flung open, Crackle half shut),
 * wide open, folded up, or blown inside out by the wind.
 */
export const HOLDS = ["own", "open", "folded", "blown"] as const;
export type Hold = (typeof HOLDS)[number];
export interface Canopy {
  /** From its hem (at a wire's end) to its crown; blown out, the crown is below. */
  hem: number;
  crown: number;
  /** Half its width, `t` 0 at the hem and 1 at the crown. */
  wide: (t: number) => number;
  /** How far the hem lifts between two wires, and how deep its pleats are. */
  scallop: number;
  pleat: number;
  blown?: boolean;
  /** Where in it the hem is torn: degrees round, and how high. */
  torn?: [around: number, up: number][];
}
/** The top of the pole, under its rod: every way of holding it hangs from there. */
export const CROWN: Record<Pre, number> = { fz: 198, ck: 214 };
/** The tip of the rod over that. */
export const ROD = 29;
/** Where the ring that slides on the pole is: its light, and its weak point. */
export const RING = 91;

const dome =
  (wide: number, power = 2.1) =>
  (t: number) =>
    wide * Math.sqrt(Math.max(0, 1 - (t * 0.995) ** power));
const slack = (wide: number) => (t: number) => 9 + wide * (1 - t) ** 0.62;
const rolled = (wide: number) => (t: number) =>
  4 + wide * Math.sin(Math.PI * (0.02 + 0.87 * (1 - t))) ** 0.7;
/**
 * A wire has one length, however the cloth is held: about 150 for Fizz, 170
 * for Crackle (tests/unit/boss-redesign-twins-umbrella.test.ts).
 */
export const CANOPIES: Record<Pre, Record<Hold, Canopy>> = {
  fz: {
    own: { hem: 95, crown: 198, wide: dome(87), scallop: 13, pleat: 0.045 },
    open: { hem: 112, crown: 198, wide: dome(104), scallop: 13, pleat: 0.03 },
    folded: { hem: 62, crown: 198, wide: rolled(33), scallop: 12, pleat: 0.13 },
    blown: {
      hem: 226,
      crown: 100,
      wide: slack(58),
      scallop: 15,
      pleat: 0.05,
      blown: true,
    },
  },
  ck: {
    own: { hem: 58, crown: 214, wide: slack(55), scallop: 16, pleat: 0.13 },
    open: { hem: 70, crown: 214, wide: dome(74), scallop: 15, pleat: 0.06 },
    folded: { hem: 58, crown: 214, wide: rolled(36), scallop: 12, pleat: 0.13 },
    blown: {
      hem: 248,
      crown: 100,
      wide: slack(58),
      scallop: 15,
      pleat: 0.05,
      blown: true,
    },
  },
};
/** Torn where the storm got at it, once it rages. */
const TORN: NonNullable<Canopy["torn"]> = [
  [-62, 30],
  [62, 25],
  [138, 32],
  [-150, 28],
];
export const tornUp = (c: Canopy): Canopy => ({ ...c, torn: TORN });

/** How far up a canopy a height is: 0 its hem, 1 its crown. */
const upward = (c: Canopy, y: number) => clamp((y - c.hem) / (c.crown - c.hem));
/** How far out the cloth is at a height and an angle: pleated less over its face. */
export function reach(c: Canopy, y: number, a: number) {
  const t = upward(c, y),
    face =
      smooth(0.75, 0.25, Math.abs(a)) * (c.blown ? 1 : smooth(0.05, 0.3, t));
  return (
    c.wide(t) * (1 - c.pleat * between(a) * (1 - 0.85 * face) * (1 - t * 0.6))
  );
}
/** How high its hem is at an angle. */
export function hemAt(c: Canopy, a: number) {
  let lift = c.scallop * between(a);
  for (const [around, up] of c.torn ?? [])
    lift += up * smooth(17 * DEG, 4 * DEG, Math.abs(a - around * DEG));
  return c.hem + (c.blown ? -lift : lift);
}
/** An angle brought within half a turn of its front. */
export const within = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** A point on the cloth, `a` round from its front. */
export function onCloth(c: Canopy, a: number, y: number): Vec {
  const r = reach(c, y, within(a));
  return vec(Math.sin(a) * r, y, Math.cos(a) * r);
}
/** The end of one of its wires, at the hem. */
export const wireEnd = (c: Canopy, i: number) =>
  onCloth(c, ribAt(i), hemAt(c, within(ribAt(i))) + (c.blown ? -1 : 2));

export function clothField(c: Canopy): Field {
  const [low, high] = [Math.min(c.hem, c.crown), Math.max(c.hem, c.crown)];
  return near(vec(0, (low + high) / 2, 0), 132, (x, y, z) => {
    const a = Math.atan2(x, z),
      out = Math.hypot(x, z) - reach(c, y, a),
      hem = hemAt(c, a);
    if (c.blown) return Math.max(out, -(out + 5), y - hem, low - y) * 0.5;
    return Math.max(out, hem - y, y - high) * 0.42;
  });
}

/** Its crook: down from the pole and round to one side. */
export const CROOK = { x: 17, y: 25, r: 17 };
/** Which side of its front that is: each reaches for the other's. */
export const HAND: Record<Pre, 1 | -1> = { fz: 1, ck: -1 };
