/**
 * A deck you stand on, drawn by true perspective: points in metres (across,
 * up from the deck, away from the eye) land in the picture by one camera,
 * so planks, rail and a crate agree on the horizon the backdrop has.
 */
import { FRAME, HORIZON } from "../vale-frame";

/** Metres: across (0 is the vanishing point), up from the deck, away. */
export type Point3 = readonly [number, number, number];

export interface View {
  /** Where straight-away lines meet, across the picture. */
  x: number;
  /** The eye's height over the deck, in metres. */
  eye: number;
  /** Picture units a metre covers, one metre away. */
  focal: number;
}

const HORIZON_Y = FRAME.h * HORIZON;

/** Units a metre covers at `away` metres. */
export const scaleAt = (v: View, away: number) => v.focal / away;

export const seen = (v: View, [across, up, away]: Point3): [number, number] => [
  v.x + across * scaleAt(v, away),
  HORIZON_Y + (v.eye - up) * scaleAt(v, away),
];
