import type { GaitSpec } from "./gait";
import type { Pt } from "./limb";

/**
 * The way a Plaza animal faces, and where its joints come in the picture
 * then. A body is measured once, along it (`f`, forward), across it (`l`,
 * toward its near side: its right, facing right) and up; each heading puts
 * those on the page, on ground seen a little from above.
 */
export type Heading = "side" | "frontSide" | "front" | "backSide" | "back";

/** How far round from the side each is: + toward us. */
const ROUND: Record<Heading, number> = {
  side: 0,
  frontSide: Math.PI / 4,
  front: Math.PI / 2,
  backSide: -Math.PI / 4,
  back: -Math.PI / 2,
};
/** How much of a length along the ground toward us is seen. */
export const TILT = 0.34;

/** A point of the body on the page: x to the right, y down. */
export function place(h: Heading, f: number, l: number, up: number): Pt {
  const c = Math.cos(ROUND[h]),
    s = Math.sin(ROUND[h]);
  return [f * c - l * s, (f * s + l * c) * TILT - up];
}

/** A walk drawn for the side, walked at this heading: the feet stand where
 *  this heading shows them, and steps toward or from us look shorter. */
export function gaitAt(
  h: Heading,
  spec: GaitSpec,
  feet: readonly (readonly [f: number, l: number])[],
): GaitSpec {
  if (h === "side") return spec;
  const seen = Math.hypot(
    Math.cos(ROUND[h]),
    Math.sin(ROUND[h]) * (TILT + 0.2),
  );
  return {
    ...spec,
    home: feet.map(([f, l]) => place(h, f, l, 0)),
    stride: spec.stride * seen,
  };
}
