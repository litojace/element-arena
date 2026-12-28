import type { EyeStyle } from "../creature-design";

/** An eye's middle, half width and half height, and which way its nose is. */
export interface FightingEye {
  x: number;
  y: number;
  w: number;
  h: number;
  toNose: number;
}
/**
 * How far a fighting lid comes down on one eye: its outer end and its end by
 * the nose, over the eye's middle (of its half height), and how much of its
 * height the eye keeps, so its star sinks with the lid and stays whole.
 * `ends`: where the lid meets the eye's edge (of its half width, out to the
 * nose), when the eye is not an oval. `box`: where the eye itself is, when it
 * is not the whole of its place.
 */
export interface LidCut {
  out: number;
  inward: number;
  squash: number;
  ends?: readonly [number, number];
  box?: { dy: number; w: number; h: number };
}
const OPEN: LidCut = { out: 0.68, inward: 0.26, squash: 0.82 };
/** Eyes that are not a whole oval; null: closed, with no lid to lower. */
const LIDS: Partial<Record<EyeStyle, LidCut | null>> = {
  // Half lowered already: the lid tips toward the nose.
  sleepy: { out: 0.24, inward: 0.1, squash: 0.95, ends: [-0.56, 0.84] },
  lazy: { out: 0.08, inward: -0.1, squash: 0.95, ends: [-0.98, 0.97] },
  bead: {
    out: 0.6,
    inward: 0.16,
    squash: 0.85,
    box: { dy: -6, w: 0.72, h: 0.62 },
  },
  content: null,
};
/** The lid's edge: its weight, and how much it bows up in the middle. */
export const LID_EDGE = { weight: 2.6, bow: 0.12 };
/** How far past the eye the cut runs, for its lashes. */
const PAST = 8;

/** How much of an extra drop of the lid the eye's own height gives up. */
const SINK = 0.6;

const n = (v: number) => +v.toFixed(2);

/**
 * Where the lid's line crosses an oval 1 wide that keeps `squash` of its
 * height and stands on its old foot.
 */
function onOval(mid: number, slope: number, squash: number) {
  const m = (mid + 1 - squash) / squash,
    k = slope / squash,
    root = Math.sqrt(1 + k * k - m * m);
  const end = (s: number) => (k * m + s * root) / (1 + k * k);
  return [end(-1), end(1)] as const;
}

/**
 * An open eye under a lid that comes down toward the nose: the eye is cut
 * along the lid, so the face itself shows over it (its own coat, markings
 * and skin), and the eye's outline follows the edge. `low`: how much lower it
 * comes (art units), under a strap. Null for a closed eye.
 */
export function fightingLid(
  open: string,
  eye: FightingEye,
  style: EyeStyle,
  low = 0,
) {
  const cut = LIDS[style] === undefined ? OPEN : LIDS[style];
  return cut && cutLid(open, eye, cut, low);
}

/** Where an eye of this style is, when it is smaller than its place. */
export const eyeBox = (style: EyeStyle) => LIDS[style]?.box;

/** Whether an eye of this style is an oval, open: no lid of its own to clear. */
export const isOpenOval = (style: EyeStyle) =>
  LIDS[style] === undefined || !!eyeBox(style);

/** The same eye under a lid lowered as `cut` says. */
export function cutLid(open: string, eye: FightingEye, cut: LidCut, low = 0) {
  const { x, toNose } = eye,
    y = eye.y + (cut.box?.dy ?? 0),
    w = eye.w * (cut.box?.w ?? 1),
    h = eye.h * (cut.box?.h ?? 1);
  const squash = cut.squash - (low / h) * SINK;
  // On the eye as a circle of 1: the lid is the line v = slope·u − mid.
  const mid = (cut.out + cut.inward) / 2 - low / h,
    slope = (cut.out - cut.inward) / 2;
  const [a, b] = cut.ends ?? onOval(mid, slope, squash);
  const at = (u: number, bow = 0) =>
    `${n(x + toNose * w * u)} ${n(y + h * (slope * u - mid - bow))}`;
  const edge = `${at(a)}Q${at((a + b) / 2, LID_EDGE.bow)} ${at(b)}`;
  // Past the ends the cut runs on along the lid, clear of ring and lashes.
  const far = 1 + PAST / w,
    foot = n(y + h + PAST);
  const id = `lid${[x, y, w, h, toNose, mid].map(n).join("_")}`.replace(
    /\./g,
    "-",
  );
  const base = n((y + h) * (1 - squash));
  return {
    art:
      `<clipPath id="${id}"><path d="M${at(-far)}L${edge}L${at(far)}V${foot}H${n(x - toNose * w * far)}Z"/></clipPath>` +
      `<g clip-path="url(#${id})"><g transform="translate(0 ${base}) scale(1 ${n(squash)})">${open}</g><!--/lid--></g>`,
    /** Drawn in the color of the outlines round it, as the eye's ring is. */
    edge: `<path d="M${edge}" stroke-width="${LID_EDGE.weight}" stroke-linecap="round" fill="none"/>`,
    /** The lid's height at `u` of the eye's half width, out (−1) to the nose. */
    heightAt: (u: number) => y + h * (slope * u - mid - LID_EDGE.bow / 2),
    /** Where the lid meets the eye's edge, at its outer end. */
    outerEnd: { x: x + toNose * w * a, y: y + h * (slope * a - mid) },
  };
}
