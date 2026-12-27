/**
 * The Treehouse's roof, in numbers (docs/lobby-dens.md, "The Treehouse's
 * roof"): where every beam, board and the trunk's opening lies, seen from
 * the same eye as the floor. The floor's boards run to (800, 369)
 * (dens/tree.ts X), so the roof's do too.
 *
 * A point is (X, h, z): X across from the middle, h above the eye, both in
 * drawing units at the back wall, and z how far it is, 1 at the wall and
 * less toward us. Everything that runs toward us points at the eye's point.
 */
import { X0, X1, Y0, type PaintRect } from "../kit";

export const EYE = { x: 800, y: 369 } as const;
export type Point = [number, number];
/** Where (X, h, z) lands in the drawing. */
export const at = (X: number, h: number, z: number): Point => [
  EYE.x + X / z,
  EYE.y - h / z,
];
/** The z at which height h crosses the drawing's y. */
export const depthAt = (h: number, y: number) => h / (EYE.y - y);
/** How deep one unit of z is, in the wall's units (for round things). */
export const DEEP = 1200;

/** The top beam: it stands out from the wall; the rafters rest on it. */
export const BEAM = { z: 0.95, top: 270.75, bottom: 246 } as const;
export const BEAM_TOP = at(0, BEAM.top, BEAM.z)[1];
export const BEAM_BOTTOM = at(0, BEAM.bottom, BEAM.z)[1];
/** Where the beam's underside meets the wall. */
export const BEAM_FOOT = at(0, BEAM.bottom, 1)[1];
/** The boards' (or the thatch's) underside. */
export const ROOF = 300.75;
/** The rafters: they stand on the beam and hold the roof up. The trunk's
 * opening lies whole between two of them. */
export const RAFTER = { half: 24, bottom: BEAM.top } as const;
export const RAFTERS = [-1343, -1008, -673, -338, -3, 332, 667, 1002, 1337];
/** The tie beam under the rafters, nearer us: a party's view shows it. */
export const TIE = { far: 0.56, near: 0.525, bottom: 244 } as const;

/** The trunk's opening: a round hole in the roof, over the trunk's foot. */
const HOLE = { X: 537.5, z: 0.86, r: 96, thick: 16 } as const;
/** A flat circle of the hole at height h, as it is seen. */
const ring = (h: number, r: number) => {
  const far = at(0, h, HOLE.z + r / DEEP)[1],
    near = at(0, h, HOLE.z - r / DEEP)[1];
  return {
    cx: EYE.x + HOLE.X / HOLE.z,
    cy: (far + near) / 2,
    rx: r / HOLE.z,
    ry: (far - near) / 2,
  };
};
export type Ring = ReturnType<typeof ring>;
/** The hole's edge on our side, on the sky's side, and its rim's outside. */
export const OPENING = {
  under: ring(ROOF, HOLE.r),
  over: ring(ROOF + HOLE.thick, HOLE.r),
  rim: ring(ROOF, HOLE.r + 11),
};
/** Where the roof's near edge hides the trunk, at x. */
export const trunkTop = (x: number) => {
  const { cx, cy, rx, ry } = OPENING.under;
  return cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
};

/** The roof's picture, and the one laid over the trunk's top. */
export const ROOF_RECT: PaintRect = { x: X0, y: Y0, w: X1 - X0, h: 150 - Y0 };
export const COLLAR_RECT: PaintRect = { x: 1290, y: -30, w: 270, h: 160 };
