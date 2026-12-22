// How Prismell's shell is wound: seen from either side one spiral runs out
// from its eye, and swept ribs part each turn of it into chambers.
import { clamp } from "../kit/color";
import { unit, vec, type Vec, type View } from "../kit/view";
import { ROUND } from "./shape";

/** The middle of the coil: from the side, right round the heart inside. */
const EYE = unit(vec(0.95, 22.5 / ROUND.y, -6 / ROUND.z));
/** Each turn is this much wider than the one inside it. */
const GROWS = 2.35;
/** How far round from the eye the coil's innermost turn begins (radians). */
const FIRST = 0.3;
/** A chamber's share of a turn, and how far its rib sweeps on across it. */
const CHAMBER = 0.25,
  SWEEP = 0.42;
/** The shell's radius near enough, to turn angles into units. */
const R = 73;

/** Where a point of the shell lies on the coil. */
export interface Wound {
  /** Round from the eye (radians). */
  round: number;
  /** From its turn's inner seam, 0, to its outer one, 1. */
  across: number;
  /** Units along the coil, swept as its ribs are. */
  along: number;
  /** Which chamber, counted down the whole coil, and units to its nearer rib and seam. */
  chamber: number;
  rib: number;
  toRib: number;
  toSeam: number;
}
const LN = Math.log(GROWS);

/**
 * The spiral runs to the heart in every view that shows its side: from the
 * ¾ the shell is drawn turned to us, as the heart is, so it always reads.
 * From the front and the back its edge is what one sees.
 */
export function faced(p: Vec, view: View): Vec {
  if (view.index < 1 || view.index > 3) return p;
  const [s, c] = [Math.sin(view.yaw), Math.cos(view.yaw)];
  return vec(p.x * s - p.z * c, p.y, p.x * c + p.z * s);
}

/** For a point as `faced` turns it. */
export function woundAt(p: Vec): Wound {
  const side = p.x < 0 ? -1 : 1,
    s = unit(vec((side * p.x) / ROUND.x, p.y / ROUND.y, p.z / ROUND.z)),
    d = clamp(s.x * EYE.x + s.y * EYE.y + s.z * EYE.z, -1, 1),
    round = Math.max(0.004, Math.acos(d)),
    // The way round the eye: 0 forward, growing over the top and back.
    y = s.y - EYE.y * d,
    z = s.z - EYE.z * d,
    way = ((Math.atan2(y, z) / (Math.PI * 2)) % 1) + 1,
    w = Math.log(round / FIRST) / LN + way + 0.36,
    turn = Math.floor(w),
    across = w - turn,
    long = way - turn + SWEEP * across * across,
    c = long / CHAMBER,
    near = Math.round(c);
  return {
    round,
    across,
    along: long * Math.PI * 2 * Math.sin(round) * R,
    chamber: Math.floor(c),
    rib: near,
    toRib: Math.abs(c - near) * CHAMBER * Math.PI * 2 * Math.sin(round) * R,
    toSeam: Math.min(across, 1 - across) * LN * round * R,
  };
}
/** The coil is whole out from here: inside it lies the eye's own gem. */
export const INNERMOST = FIRST * 0.86;
