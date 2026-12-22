import { mixHex } from "../champion-markings";
import type { Redesign } from "../champion-redesign/registry";
import type { Palette } from "../creature-palette";

/** An eye's middle, half width and half height, and which way its nose is. */
interface BrowedEye {
  x: number;
  w: number;
  h: number;
  toNose: number;
}
/**
 * How far a brow goes out and toward the nose (of the eye's half), how high
 * its outer end is over the middle, how far down it sits, and its weight.
 */
interface BrowCut {
  out: number;
  inward: number;
  rise: number;
  down: number;
  weight: number;
}
const BROW: BrowCut = { out: 1, inward: 0.85, rise: 5, down: 0, weight: 4.4 };
/** On a redesigned face, short of its ears, its horns and what sits on its brow. */
const PLUSH_BROW: BrowCut = {
  out: 0.42,
  inward: 0.72,
  rise: 2,
  down: 0.2,
  weight: 3.4,
};
/** In profile a gem or a moon hangs nearer to it. */
const PLUSH_BROW_SIDE: BrowCut = { ...PLUSH_BROW, out: 0.3, down: 3.2 };
/** How far under the brow's middle the bare lid shows, and how thick. */
const LID = { under: 2.9, weight: 3.8 };

const stroke = (
  { x, w, h, toNose }: BrowedEye,
  { out, inward, rise, down }: BrowCut,
  ink: string,
  weight: number,
  under = 0,
) => {
  const y = 93 - h - 3 + down + under;
  return `<path d="M${x - toNose * w * out} ${y - rise}L${x + toNose * w * inward} ${y + 2}" stroke="${ink}" stroke-width="${weight}" stroke-linecap="round" fill="none"/>`;
};
/** What a brow has to know of the face it is on. */
interface BrowedFace {
  /** The champion's new design, if it wears one. */
  redesign?: Pick<Redesign, "lowBrow">;
  side: boolean;
  /** Its colors; none for a brow that glows. */
  coat?: Pick<Palette, "mid" | "light">;
}
/**
 * A determined brow over an eye (the "focus" expression). On a redesigned
 * face a line of the coat lies under it, so brow and eye ring, both dark,
 * never run into one bump.
 */
export function focusBrow(
  eye: BrowedEye,
  ink: string,
  { redesign, side, coat }: BrowedFace,
) {
  if (!redesign) return stroke(eye, BROW, ink, BROW.weight);
  const own = side ? PLUSH_BROW_SIDE : PLUSH_BROW,
    cut = { ...own, down: own.down + (redesign.lowBrow ?? 0) };
  const lid = coat && mixHex(coat.mid, coat.light, 0.36);
  return (
    (lid ? stroke(eye, cut, lid, LID.weight, LID.under) : "") +
    stroke(eye, cut, ink, cut.weight)
  );
}
